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

  // Student view: List their quiz attempts grouped by quiz
  if (!hasFacultyPermissions) {
    const quizAttemptsMap = new Map<string, any[]>();

    attempts.forEach((attempt: any) => {
      const quizId = attempt.quiz?._id || attempt.quiz;
      if (!quizAttemptsMap.has(quizId)) {
        quizAttemptsMap.set(quizId, []);
      }
      quizAttemptsMap.get(quizId)?.push(attempt);
    });

    return (
      <div className="container">
        <h2>Quiz Results</h2>
        {attempts.length === 0 ? (
          <div className="alert alert-info">No quiz attempts yet</div>
        ) : (
          <div>
            {Array.from(quizAttemptsMap.entries()).map(([quizId, quizAttempts]) => {
              const quiz = quizAttempts[0]?.quiz;
              const quizTitle = quiz?.title || "Unknown Quiz";
              const quizPoints = quiz?.points || 0;
              const canViewAnswers = quiz && isDueDatePassed(quiz);

              return (
                <div key={quizId} className="card mb-3">
                  <div className="card-header">
                    <h5>{quizTitle}</h5>
                  </div>
                  <div className="card-body p-0">
                    <ul className="list-group list-group-flush">
                      {quizAttempts.map((attempt: any, index: number) => {
                        const isLatest = index === 0;

                        return (
                          <li key={attempt._id} className="list-group-item">
                            <strong>Attempt {attempt.attemptNumber}:</strong> {attempt.score} / {quizPoints}
                            <span className="text-muted ms-2">
                              ({new Date(attempt.submittedAt).toLocaleDateString()})
                            </span>
                            {isLatest && canViewAnswers && (
                              <button
                                className="btn btn-sm btn-link ms-2"
                                onClick={() => handleViewResults(quizId, attempt._id)}
                              >
                                View Answers
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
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

