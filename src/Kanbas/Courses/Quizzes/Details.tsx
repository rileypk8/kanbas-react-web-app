import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as client from "./client";
import * as attemptClient from "./Attempts/client";

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<any>(null);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const { currentUser } = useSelector((state: any) => state.accountReducer);

  const isFaculty = currentUser?.role === "FACULTY";

  useEffect(() => {
    if (qid) {
      client.findQuizById(qid).then(setQuiz);
      if (!isFaculty && currentUser) {
        attemptClient.findAttemptsForQuiz(qid).then((attempts: any[]) => {
          setAttemptCount(attempts.length);
        });
      }
    }
  }, [qid, isFaculty, currentUser]);

  if (!quiz) {
    return <div>Loading...</div>;
  }

  const formatDate = (date: string) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const isQuizAvailable = () => {
    const now = new Date();
    if (quiz.availableDate && new Date(quiz.availableDate) > now) {
      return { available: false, reason: "not yet available" };
    }
    if (quiz.untilDate && new Date(quiz.untilDate) < now) {
      return { available: false, reason: "no longer available" };
    }
    return { available: true, reason: "" };
  };

  const availability = isQuizAvailable();

  return (
    <div id="wd-quiz-details">
      <div className="d-flex justify-content-end mb-3">
        {isFaculty ? (
          <>
            <button
              className="btn btn-secondary me-2"
              onClick={() => navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/preview`)}
            >
              Preview
            </button>
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/edit`)}
            >
              Edit
            </button>
          </>
        ) : (
          quiz.published && (
            <>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (!availability.available) {
                    alert(`This quiz is ${availability.reason}.`);
                    return;
                  }
                  const limit = quiz.howManyAttempts || 1;
                  if (quiz.multipleAttempts && attemptCount >= limit) {
                    alert(`You have reached the maximum number of attempts (${limit}).`);
                    return;
                  }
                  navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/take`);
                }}
                disabled={
                  !availability.available ||
                  (quiz.multipleAttempts && attemptCount >= (quiz.howManyAttempts || 1))
                }
              >
                Take Quiz
              </button>
              {!availability.available && (
                <div className="text-danger ms-3">
                  Quiz is {availability.reason}
                </div>
              )}
              {availability.available && quiz.multipleAttempts && attemptCount >= (quiz.howManyAttempts || 1) && (
                <div className="text-danger ms-3">
                  Maximum attempts reached ({quiz.howManyAttempts})
                </div>
              )}
            </>
          )
        )}
      </div>

      <hr />

      <div className="card">
        <div className="card-body">
          <h2>{quiz.title}</h2>
          {quiz.description && (
            <div className="mb-4" dangerouslySetInnerHTML={{ __html: quiz.description }} />
          )}

          <table className="table">
            <tbody>
              <tr>
                <td className="fw-bold">Quiz Type</td>
                <td>{quiz.quizType?.replace(/_/g, " ")}</td>
              </tr>
              <tr>
                <td className="fw-bold">Points</td>
                <td>{quiz.points}</td>
              </tr>
              <tr>
                <td className="fw-bold">Assignment Group</td>
                <td>{quiz.assignmentGroup}</td>
              </tr>
              <tr>
                <td className="fw-bold">Shuffle Answers</td>
                <td>{quiz.shuffleAnswers ? "Yes" : "No"}</td>
              </tr>
              <tr>
                <td className="fw-bold">Time Limit</td>
                <td>{quiz.timeLimit} Minutes</td>
              </tr>
              <tr>
                <td className="fw-bold">Multiple Attempts</td>
                <td>{quiz.multipleAttempts ? "Yes" : "No"}</td>
              </tr>
              {quiz.multipleAttempts && (
                <tr>
                  <td className="fw-bold">How Many Attempts</td>
                  <td>{quiz.howManyAttempts}</td>
                </tr>
              )}
              <tr>
                <td className="fw-bold">Show Correct Answers</td>
                <td>{quiz.showCorrectAnswers || "Immediately"}</td>
              </tr>
              <tr>
                <td className="fw-bold">Access Code</td>
                <td>{quiz.accessCode || "None"}</td>
              </tr>
              <tr>
                <td className="fw-bold">One Question at a Time</td>
                <td>{quiz.oneQuestionAtATime ? "Yes" : "No"}</td>
              </tr>
              <tr>
                <td className="fw-bold">Webcam Required</td>
                <td>{quiz.webcamRequired ? "Yes" : "No"}</td>
              </tr>
              <tr>
                <td className="fw-bold">Lock Questions After Answering</td>
                <td>{quiz.lockQuestionsAfterAnswering ? "Yes" : "No"}</td>
              </tr>
            </tbody>
          </table>

          <hr />

          <table className="table">
            <thead>
              <tr>
                <th>Due</th>
                <th>For</th>
                <th>Available from</th>
                <th>Until</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{formatDate(quiz.dueDate)}</td>
                <td>Everyone</td>
                <td>{formatDate(quiz.availableDate)}</td>
                <td>{formatDate(quiz.untilDate)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
