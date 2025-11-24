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

  // Faculty view: Table of students x quizzes
  const students = Array.from(
    new Set(attempts.map((a) => a.user._id))
  ).map((userId) => attempts.find((a) => a.user._id === userId)?.user);

  const getStudentQuizScore = (studentId: string, quizId: string) => {
    const studentAttempts = attempts.filter(
      (a) => a.user._id === studentId && (a.quiz._id === quizId || a.quiz === quizId)
    );
    if (studentAttempts.length === 0) return null;
    return Math.max(...studentAttempts.map((a) => a.score));
  };

  return (
    <div className="container">
      <h2>Quiz Results - All Students</h2>
      {attempts.length === 0 ? (
        <div className="alert alert-info">No quiz attempts yet</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="table table-striped table-bordered">
            <thead>
              <tr>
                <th>Student</th>
                {quizzes.map((quiz) => (
                  <th key={quiz._id}>{quiz.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((student: any) => (
                <tr key={student._id}>
                  <td>
                    {student.firstName} {student.lastName}
                  </td>
                  {quizzes.map((quiz) => {
                    const score = getStudentQuizScore(student._id, quiz._id);
                    return (
                      <td key={quiz._id} align="center">
                        {score !== null ? `${score} / ${quiz.points}` : "-"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

