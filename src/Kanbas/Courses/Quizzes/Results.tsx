import { useParams, useNavigate, useLocation } from "react-router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as quizClient from "./client";
import * as questionClient from "./Questions/client";
import * as attemptClient from "./Attempts/client";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export default function QuizResults() {
  const { cid, qid } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useSelector((state: any) => state.accountReducer);
  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [attempt, setAttempt] = useState<any>(null);
  const [userAttempts, setUserAttempts] = useState<any[]>([]);
  const [score, setScore] = useState<number>(0);

  const isPreview = window.location.pathname.includes("/preview");
  const isFaculty = currentUser?.role === "FACULTY";

  useEffect(() => {
    if (qid) {
      quizClient.findQuizById(qid).then(setQuiz);
      questionClient.findQuestionsForQuiz(qid).then(setQuestions);

      if (isPreview && location.state) {
        // Preview mode - calculate score locally
        const { answers, questions: qs, quiz: q } = location.state;
        calculateScore(answers, qs);
        setAttempt({ answers, isComplete: true });
      } else if (location.state?.attemptId) {
        // Load actual attempt
        attemptClient.getUserAttempts(qid).then((attempts) => {
          const currentAttempt = attempts.find(
            (a: any) => a._id === location.state.attemptId
          );
          setAttempt(currentAttempt);
          setScore(currentAttempt?.score || 0);
          setUserAttempts(attempts);
        });
      } else {
        // Load latest attempt
        attemptClient.getUserAttempts(qid).then((attempts) => {
          if (attempts.length > 0) {
            const latest = attempts[0];
            setAttempt(latest);
            setScore(latest.score || 0);
            setUserAttempts(attempts);
          }
        });
      }
    }
  }, [qid, isPreview, location.state]);

  const calculateScore = (answers: any[], qs: any[]) => {
    let totalScore = 0;
    answers.forEach((answer) => {
      const question = qs.find((q) => q._id === answer.question);
      if (!question) return;

      let isCorrect = false;
      if (question.type === "MULTIPLE_CHOICE") {
        const correctChoice = question.choices?.find((c: any) => c.isCorrect);
        isCorrect = answer.answer === correctChoice?.text;
      } else if (question.type === "TRUE_FALSE") {
        isCorrect = answer.answer === question.correctAnswer;
      } else if (question.type === "FILL_BLANK") {
        const answerLower = answer.answer?.toLowerCase().trim();
        isCorrect = question.possibleAnswers?.some(
          (possible: string) => possible.toLowerCase().trim() === answerLower
        );
      }

      if (isCorrect) {
        totalScore += question.points;
      }
    });
    setScore(totalScore);
  };

  const checkAnswer = (question: any, userAnswer: any) => {
    if (question.type === "MULTIPLE_CHOICE") {
      const correctChoice = question.choices?.find((c: any) => c.isCorrect);
      return userAnswer === correctChoice?.text;
    } else if (question.type === "TRUE_FALSE") {
      return userAnswer === question.correctAnswer;
    } else if (question.type === "FILL_BLANK") {
      const answerLower = userAnswer?.toLowerCase().trim();
      return question.possibleAnswers?.some(
        (possible: string) => possible.toLowerCase().trim() === answerLower
      );
    }
    return false;
  };

  const canRetake = () => {
    if (isPreview || isFaculty) return false;
    if (!quiz?.multipleAttempts) return false;
    const completedAttempts = userAttempts.filter((a: any) => a.isComplete).length;
    return completedAttempts < quiz.howManyAttempts;
  };

  const handleRetake = () => {
    navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/take`);
  };

  const handleBackToQuiz = () => {
    navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}`);
  };

  const canShowCorrectAnswers = () => {
    // Faculty and preview always see details
    if (isFaculty || isPreview) return true;
    // If showCorrectAnswers is empty, show immediately
    if (!quiz.showCorrectAnswers) return true;
    // Otherwise check if the date has passed
    const now = new Date();
    const showDate = new Date(quiz.showCorrectAnswers);
    return now > showDate;
  };

  if (!quiz || !attempt) {
    return <div>Loading...</div>;
  }

  const percentage = quiz.points > 0 ? ((score / quiz.points) * 100).toFixed(1) : 0;
  const showDetails = canShowCorrectAnswers();

  return (
    <div id="wd-quiz-results">
      {isPreview && (
        <div className="alert alert-info mb-3">
          This is a preview - results are not saved
        </div>
      )}

      <div className="card mb-4">
        <div className="card-header bg-success text-white">
          <h4 className="mb-0">Quiz Results: {quiz.title}</h4>
        </div>
        <div className="card-body">
          <div className="row text-center">
            <div className="col-md-4">
              <h5>Score</h5>
              <h2>
                {score} / {quiz.points}
              </h2>
            </div>
            <div className="col-md-4">
              <h5>Percentage</h5>
              <h2>{percentage}%</h2>
            </div>
            <div className="col-md-4">
              <h5>Attempt</h5>
              <h2>
                {userAttempts.filter((a: any) => a.isComplete).length} /{" "}
                {quiz.multipleAttempts ? quiz.howManyAttempts : 1}
              </h2>
            </div>
          </div>
          {attempt.submittedAt && (
            <div className="text-center mt-3 text-muted">
              Submitted: {new Date(attempt.submittedAt).toLocaleString()}
            </div>
          )}
        </div>
      </div>

      {showDetails ? (
        <>
          <div className="mb-3">
            <h4>Your Answers</h4>
          </div>

          {questions.map((question: any, index: number) => {
        const userAnswer = attempt.answers?.find((a: any) => a.question.toString() === question._id.toString());
        const isCorrect = userAnswer ? checkAnswer(question, userAnswer.answer) : false;

        return (
          <div key={question._id} className="card mb-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span>
                Question {index + 1}: {question.title}
              </span>
              <div className="d-flex align-items-center gap-3">
                <span>{question.points} pts</span>
                {isCorrect ? (
                  <FaCheckCircle className="text-success" size={24} />
                ) : (
                  <FaTimesCircle className="text-danger" size={24} />
                )}
              </div>
            </div>
            <div className="card-body">
              <p className="fw-bold">{question.questionText}</p>

              {question.type === "MULTIPLE_CHOICE" && (
                <div>
                  {question.choices?.map((choice: any, idx: number) => {
                    const isUserAnswer = userAnswer?.answer === choice.text;
                    const isCorrectChoice = choice.isCorrect;
                    return (
                      <div
                        key={idx}
                        className={`p-2 mb-2 rounded ${
                          isCorrectChoice
                            ? "bg-success bg-opacity-10 border border-success"
                            : isUserAnswer
                            ? "bg-danger bg-opacity-10 border border-danger"
                            : ""
                        }`}
                      >
                        {isUserAnswer && "➜ "}
                        {isCorrectChoice && "✓ "}
                        {choice.text}
                      </div>
                    );
                  })}
                </div>
              )}

              {question.type === "TRUE_FALSE" && (
                <div>
                  <div
                    className={`p-2 mb-2 rounded ${
                      question.correctAnswer === true
                        ? "bg-success bg-opacity-10 border border-success"
                        : userAnswer?.answer === true
                        ? "bg-danger bg-opacity-10 border border-danger"
                        : ""
                    }`}
                  >
                    {userAnswer?.answer === true && "➜ "}
                    {question.correctAnswer === true && "✓ "}
                    True
                  </div>
                  <div
                    className={`p-2 mb-2 rounded ${
                      question.correctAnswer === false
                        ? "bg-success bg-opacity-10 border border-success"
                        : userAnswer?.answer === false
                        ? "bg-danger bg-opacity-10 border border-danger"
                        : ""
                    }`}
                  >
                    {userAnswer?.answer === false && "➜ "}
                    {question.correctAnswer === false && "✓ "}
                    False
                  </div>
                </div>
              )}

              {question.type === "FILL_BLANK" && (
                <div>
                  <div
                    className={`p-2 mb-2 rounded ${
                      isCorrect
                        ? "bg-success bg-opacity-10 border border-success"
                        : "bg-danger bg-opacity-10 border border-danger"
                    }`}
                  >
                    <strong>Your answer:</strong> {userAnswer?.answer || "(no answer)"}
                  </div>
                  <div className="p-2 bg-light rounded">
                    <strong>Correct answers:</strong> {question.possibleAnswers?.join(", ")}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
        </>
      ) : (
        <div className="alert alert-info mt-4">
          Correct answers will be available after {new Date(quiz.showCorrectAnswers).toLocaleString()}.
        </div>
      )}

      <div className="d-flex justify-content-between mt-4">
        <button className="btn btn-secondary" onClick={handleBackToQuiz}>
          Back to Quiz
        </button>
        {canRetake() && (
          <button className="btn btn-primary" onClick={handleRetake}>
            Retake Quiz
          </button>
        )}
      </div>
    </div>
  );
}
