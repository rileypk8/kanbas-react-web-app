import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as quizClient from "./client";
import * as questionClient from "./Questions/client";
import * as attemptClient from "./Attempts/client";

export default function QuizTake() {
  const { cid, qid } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state: any) => state.accountReducer);
  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [startTime] = useState(new Date());

  const isPreview = window.location.pathname.includes("/preview");

  useEffect(() => {
    if (qid) {
      // Load quiz and questions
      quizClient.findQuizById(qid).then(setQuiz);
      questionClient.findQuestionsForQuiz(qid).then((qs) => {
        setQuestions(qs);
        // Initialize answers array
        setAnswers(qs.map((q: any) => ({ question: q._id, answer: null })));
      });

      // Start attempt
      if (!isPreview) {
        attemptClient.startAttempt(qid).then((attempt) => {
          setAttemptId(attempt._id);
        });
      }
    }
  }, [qid, isPreview]);

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers((prev) =>
      prev.map((a) => (a.question === questionId ? { ...a, answer } : a))
    );
  };

  const handleSubmit = async () => {
    if (!attemptId && !isPreview) return;

    if (
      window.confirm(
        "Are you sure you want to submit your quiz? You will not be able to change your answers."
      )
    ) {
      if (isPreview) {
        // For preview, just navigate to results with current answers
        navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/preview/results`, {
          state: { answers, questions, quiz },
        });
      } else {
        // Submit actual attempt
        const result = await attemptClient.submitAttempt(attemptId!, answers);
        navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/results`, {
          state: { attemptId },
        });
      }
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const renderQuestion = (question: any) => {
    const answer = answers.find((a) => a.question === question._id);

    switch (question.type) {
      case "MULTIPLE_CHOICE":
        return (
          <div className="mb-3">
            {question.choices?.map((choice: any, index: number) => (
              <div key={index} className="form-check mb-2">
                <input
                  type="radio"
                  className="form-check-input"
                  id={`choice-${question._id}-${index}`}
                  name={`question-${question._id}`}
                  checked={answer?.answer === choice.text}
                  onChange={() => handleAnswerChange(question._id, choice.text)}
                />
                <label
                  className="form-check-label"
                  htmlFor={`choice-${question._id}-${index}`}
                >
                  {choice.text}
                </label>
              </div>
            ))}
          </div>
        );

      case "TRUE_FALSE":
        return (
          <div className="mb-3">
            <div className="form-check mb-2">
              <input
                type="radio"
                className="form-check-input"
                id={`true-${question._id}`}
                name={`question-${question._id}`}
                checked={answer?.answer === true}
                onChange={() => handleAnswerChange(question._id, true)}
              />
              <label className="form-check-label" htmlFor={`true-${question._id}`}>
                True
              </label>
            </div>
            <div className="form-check mb-2">
              <input
                type="radio"
                className="form-check-input"
                id={`false-${question._id}`}
                name={`question-${question._id}`}
                checked={answer?.answer === false}
                onChange={() => handleAnswerChange(question._id, false)}
              />
              <label className="form-check-label" htmlFor={`false-${question._id}`}>
                False
              </label>
            </div>
          </div>
        );

      case "FILL_BLANK":
        return (
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Enter your answer"
              value={answer?.answer || ""}
              onChange={(e) => handleAnswerChange(question._id, e.target.value)}
            />
          </div>
        );

      default:
        return null;
    }
  };

  if (!quiz || questions.length === 0) {
    return <div>Loading...</div>;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const showOneAtTime = quiz.oneQuestionAtATime;

  return (
    <div id="wd-quiz-take">
      {isPreview && (
        <div className="alert alert-warning mb-3">
          This is a preview of the published version of the quiz
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>{quiz.title}</h3>
        <div>
          Started: {startTime.toLocaleTimeString()}
          {quiz.timeLimit > 0 && <span className="ms-3">Time Limit: {quiz.timeLimit} min</span>}
        </div>
      </div>

      {quiz.description && (
        <div className="card mb-3">
          <div className="card-header">Quiz Instructions</div>
          <div className="card-body">
            <div dangerouslySetInnerHTML={{ __html: quiz.description }} />
          </div>
        </div>
      )}

      {showOneAtTime ? (
        // One question at a time
        <div className="card mb-3">
          <div className="card-header d-flex justify-content-between">
            <span>
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span>{currentQuestion.points} pts</span>
          </div>
          <div className="card-body">
            <h5>{currentQuestion.title}</h5>
            <p>{currentQuestion.questionText}</p>
            {renderQuestion(currentQuestion)}
          </div>
          <div className="card-footer d-flex justify-content-between">
            <button
              className="btn btn-secondary"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              Previous
            </button>
            {currentQuestionIndex < questions.length - 1 ? (
              <button className="btn btn-primary" onClick={handleNext}>
                Next
              </button>
            ) : (
              <button className="btn btn-success" onClick={handleSubmit}>
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      ) : (
        // All questions at once
        <div>
          {questions.map((question: any, index: number) => (
            <div key={question._id} className="card mb-3">
              <div className="card-header d-flex justify-content-between">
                <span>Question {index + 1}</span>
                <span>{question.points} pts</span>
              </div>
              <div className="card-body">
                <h5>{question.title}</h5>
                <p>{question.questionText}</p>
                {renderQuestion(question)}
              </div>
            </div>
          ))}
          <div className="d-flex justify-content-end mb-3">
            <button className="btn btn-success btn-lg" onClick={handleSubmit}>
              Submit Quiz
            </button>
          </div>
        </div>
      )}

      {!showOneAtTime && (
        <div className="card">
          <div className="card-header">Questions</div>
          <div className="card-body">
            {questions.map((q: any, index: number) => {
              const ans = answers.find((a) => a.question === q._id);
              const answered = ans?.answer !== null && ans?.answer !== undefined && ans?.answer !== "";
              return (
                <button
                  key={q._id}
                  className={`btn btn-sm me-2 mb-2 ${
                    answered ? "btn-success" : "btn-outline-secondary"
                  }`}
                  onClick={() => {
                    document.getElementById(`question-${index}`)?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
