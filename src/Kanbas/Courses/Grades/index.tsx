import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as attemptClient from "../Quizzes/Attempts/client";
import * as quizClient from "../Quizzes/client";
import "../../styles.css";

export default function Grades() {
  const { cid } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state: any) => state.accountReducer);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isFaculty = currentUser?.role === "FACULTY";
  const isAdmin = currentUser?.role === "ADMIN";
  const hasFacultyPermissions = isFaculty || isAdmin;

  useEffect(() => {
    const fetchData = async () => {
      if (!cid) return;

      try {
        const [attemptsData, quizzesData] = await Promise.all([
          attemptClient.getCourseAttempts(cid),
          quizClient.findQuizzesForCourse(cid),
        ]);
        setAttempts(attemptsData);
        setQuizzes(quizzesData);
      } catch (err) {
        console.error("Error loading quiz attempts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [cid]);

  const handleViewResults = (quizId: string, attemptId: string) => {
    navigate(`/Kanbas/Courses/${cid}/Quizzes/${quizId}/results`, {
      state: { attemptId },
    });
  };

  // Check if quiz due date has passed
  const isDueDatePassed = (quiz: any) => {
    if (!quiz.dueDate) return true;
    return new Date(quiz.dueDate) < new Date();
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  // Student view: List their quiz attempts
  if (!hasFacultyPermissions) {
    return (
      <div className="container">
        <h2>Quiz Results</h2>
        {attempts.length === 0 ? (
          <div className="alert alert-info">No quiz attempts yet</div>
        ) : (
          <table className="table table-striped table-bordered">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Attempt</th>
                <th>Score</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((attempt: any) => {
                const quiz = quizzes.find((q) => q._id === attempt.quiz._id || q._id === attempt.quiz);
                const quizId = attempt.quiz._id || attempt.quiz;
                const canViewAnswers = quiz && isDueDatePassed(quiz);

                return (
                  <tr key={attempt._id}>
                    <td>{attempt.quiz?.title || "Unknown Quiz"}</td>
                    <td>{attempt.attemptNumber}</td>
                    <td>
                      {attempt.score} / {attempt.quiz?.points || 0}
                    </td>
                    <td>{new Date(attempt.submittedAt).toLocaleString()}</td>
                    <td>
                      {canViewAnswers && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleViewResults(quizId, attempt._id)}
                        >
                          View Answers
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  // Faculty view: List of students with their quiz attempts
  const studentAttemptsMap = new Map<string, any[]>();

  attempts.forEach((attempt: any) => {
    const userId = attempt.user?._id || attempt.user;
    if (!studentAttemptsMap.has(userId)) {
      studentAttemptsMap.set(userId, []);
    }
    studentAttemptsMap.get(userId)?.push(attempt);
  });

  const students = Array.from(studentAttemptsMap.keys()).map((userId) => {
    const firstAttempt = attempts.find((a) => (a.user?._id || a.user) === userId);
    return firstAttempt?.user;
  }).filter(Boolean);

  return (
    <div className="container">
      <h2>Quiz Results - All Students</h2>
      {attempts.length === 0 ? (
        <div className="alert alert-info">No quiz attempts yet</div>
      ) : (
        <div>
          {students.map((student: any) => {
            const studentId = student._id || student;
            const studentAttempts = studentAttemptsMap.get(studentId) || [];

            return (
              <div key={studentId} className="card mb-3">
                <div className="card-header">
                  <h5>{student.firstName} {student.lastName}</h5>
                </div>
                <div className="card-body p-0">
                  {studentAttempts.length === 0 ? (
                    <p className="text-muted p-3">No quiz attempts</p>
                  ) : (
                    <ul className="list-group list-group-flush">
                      {studentAttempts.map((attempt: any, index: number) => {
                        const quiz = attempt.quiz;
                        const quizId = quiz?._id || quiz;
                        const quizTitle = quiz?.title || "Unknown Quiz";
                        const quizPoints = quiz?.points || 0;
                        const isLatest = index === 0;

                        return (
                          <li key={attempt._id} className="list-group-item">
                            <strong>{quizTitle}:</strong> {attempt.score} / {quizPoints}
                            <span className="text-muted ms-2">
                              (Attempt {attempt.attemptNumber}, {new Date(attempt.submittedAt).toLocaleDateString()})
                            </span>
                            {isLatest && (
                              <button
                                className="btn btn-sm btn-link ms-2"
                                onClick={() => handleViewResults(quizId, attempt._id)}
                              >
                                View Results
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

