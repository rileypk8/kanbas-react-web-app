import { useParams, useNavigate } from "react-router";
import { useEffect, useState, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import * as quizClient from "./client";
import * as questionClient from "./Questions/client";
import * as attemptClient from "./Attempts/client";

// Fisher-Yates shuffle
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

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
  const [showAccessCodeModal, setShowAccessCodeModal] = useState(false);
  const [accessCodeInput, setAccessCodeInput] = useState("");
  const [accessCodeError, setAccessCodeError] = useState("");
  const hasSubmittedRef = useRef(false);

  const isPreview = window.location.pathname.includes("/preview");
  const isFaculty = currentUser?.role === "FACULTY";

  // Shuffle questions/answers if enabled
  const processedQuestions = useMemo(() => {
    if (!quiz || !quiz.shuffleAnswers || questions.length === 0) {
      return questions;
    }

    return questions.map((q: any) => {
      if (q.type === "MULTIPLE_CHOICE" && q.choices) {
        return { ...q, choices: shuffleArray(q.choices) };
      }
      if (q.type === "TRUE_FALSE") {
        // Shuffle True/False order
        const order = Math.random() < 0.5 ? ["true", "false"] : ["false", "true"];
        return { ...q, tfOrder: order };
      }
      return q;
    });
  }, [quiz, questions]);

  const startQuizAttempt = () => {
    if (!isPreview) {
      attemptClient.startAttempt(qid!).then((attempt) => {
        setAttemptId(attempt._id);
      });
    }
  };

  const handleAccessCodeSubmit = () => {
    if (accessCodeInput === quiz.accessCode) {
      setShowAccessCodeModal(false);
      setAccessCodeError("");
      startQuizAttempt();
    } else {
      setAccessCodeError("Incorrect access code. Please try again.");
    }
  };

  useEffect(() => {
    if (qid) {
      // Load quiz and questions
      quizClient.findQuizById(qid).then(async (loadedQuiz) => {
        setQuiz(loadedQuiz);

        // Check date restrictions (students only)
        if (!isFaculty) {
          const now = new Date();
          if (loadedQuiz.availableDate && new Date(loadedQuiz.availableDate) > now) {
            alert("This quiz is not yet available.");
            navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}`);
            return;
          }
          if (loadedQuiz.untilDate && new Date(loadedQuiz.untilDate) < now) {
            alert("This quiz is no longer available.");
            navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}`);
            return;
          }
        }

        // Check webcam requirement (students only, not preview)
        if (loadedQuiz.webcamRequired && !isFaculty && !isPreview) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            // Got permission, stop the stream immediately (we just needed to verify)
            stream.getTracks().forEach(track => track.stop());
          } catch (err) {
            alert("This quiz requires webcam access. Please grant camera permission and try again.");
            navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}`);
            return;
          }
        }

        // Check if access code is required (students only, not preview)
        if (loadedQuiz.accessCode && !isPreview && !isFaculty) {
          setShowAccessCodeModal(true);
        } else {
          // No access code needed, start immediately
          if (!isPreview) {
            attemptClient.startAttempt(qid).then((attempt) => {
              setAttemptId(attempt._id);
            });
          }
        }
      });

      questionClient.findQuestionsForQuiz(qid).then((qs) => {
        setQuestions(qs);
        // Initialize answers array
        setAnswers(qs.map((q: any) => ({ question: q._id, answer: null })));
      });
    }
  }, [qid, isPreview, isFaculty, navigate, cid]);

  // Time limit enforcement
  useEffect(() => {
    if (!quiz || quiz.timeLimit <= 0 || isPreview || !attemptId) return;

    const interval = setInterval(() => {
      if (hasSubmittedRef.current) {
        clearInterval(interval);
        return;
      }

      const now = new Date();
      const elapsed = (now.getTime() - startTime.getTime()) / 1000 / 60; // minutes
      if (elapsed >= quiz.timeLimit) {
        clearInterval(interval);
        hasSubmittedRef.current = true;
        alert("Time's up! Your quiz will be submitted automatically.");
        // Get current answers from state
        setAnswers((currentAnswers) => {
          attemptClient.submitAttempt(attemptId, currentAnswers).then(() => {
            navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/results`, {
              state: { attemptId },
            });
          });
          return currentAnswers;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [quiz, startTime, isPreview, attemptId, navigate, cid, qid]);

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers((prev) =>
      prev.map((a) => (a.question === questionId ? { ...a, answer } : a))
    );
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (!attemptId && !isPreview) return;
    if (hasSubmittedRef.current) return; // Prevent double submit

    const confirmMessage = autoSubmit
      ? null
      : "Are you sure you want to submit your quiz? You will not be able to change your answers.";

    if (!confirmMessage || window.confirm(confirmMessage)) {
      hasSubmittedRef.current = true;
      if (isPreview) {
        // For preview, just navigate to results with current answers
        navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/preview/results`, {
          state: { answers, questions, quiz },
        });
      } else {
        // Submit actual attempt
        await attemptClient.submitAttempt(attemptId!, answers);
        navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}/results`, {
          state: { attemptId },
        });
      }
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < processedQuestions.length - 1) {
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
        const tfOrder = question.tfOrder || ["true", "false"];
        return (
          <div className="mb-3">
            {tfOrder.map((option: string) => {
              const value = option === "true";
              return (
                <div key={option} className="form-check mb-2">
                  <input
                    type="radio"
                    className="form-check-input"
                    id={`${option}-${question._id}`}
                    name={`question-${question._id}`}
                    checked={answer?.answer === value}
                    onChange={() => handleAnswerChange(question._id, value)}
                  />
                  <label className="form-check-label" htmlFor={`${option}-${question._id}`}>
                    {option === "true" ? "True" : "False"}
                  </label>
                </div>
              );
            })}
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

  if (!quiz || processedQuestions.length === 0) {
    return <div>Loading...</div>;
  }

  const currentQuestion = processedQuestions[currentQuestionIndex];
  const showOneAtTime = quiz.oneQuestionAtATime;

  // Check if current question has an answer
  const currentAnswer = answers.find((a) => a.question === currentQuestion._id);
  const hasAnswer = currentAnswer && currentAnswer.answer !== null && currentAnswer.answer !== undefined && currentAnswer.answer !== "";

  // Check if we should show Previous button (not if locked and one-at-a-time)
  const showPrevious = !(quiz.lockQuestionsAfterAnswering && showOneAtTime);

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
              Question {currentQuestionIndex + 1} of {processedQuestions.length}
            </span>
            <span>{currentQuestion.points} pts</span>
          </div>
          <div className="card-body">
            <h5>{currentQuestion.title}</h5>
            <p>{currentQuestion.questionText}</p>
            {renderQuestion(currentQuestion)}
          </div>
          <div className="card-footer d-flex justify-content-between">
            {showPrevious && (
              <button
                className="btn btn-secondary"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </button>
            )}
            {!showPrevious && <div />}
            {currentQuestionIndex < processedQuestions.length - 1 ? (
              <button
                className="btn btn-primary"
                onClick={handleNext}
                disabled={quiz.lockQuestionsAfterAnswering && !hasAnswer}
              >
                Next
              </button>
            ) : (
              <button className="btn btn-success" onClick={() => handleSubmit()}>
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      ) : (
        // All questions at once
        <div>
          {processedQuestions.map((question: any, index: number) => (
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
            <button className="btn btn-success btn-lg" onClick={() => handleSubmit()}>
              Submit Quiz
            </button>
          </div>
        </div>
      )}

      {!showOneAtTime && (
        <div className="card">
          <div className="card-header">Questions</div>
          <div className="card-body">
            {processedQuestions.map((q: any, index: number) => {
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

      {/* Access Code Modal */}
      {showAccessCodeModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Access Code Required</h5>
              </div>
              <div className="modal-body">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter access code"
                  value={accessCodeInput}
                  onChange={(e) => setAccessCodeInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAccessCodeSubmit()}
                />
                {accessCodeError && (
                  <div className="text-danger mt-2">{accessCodeError}</div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}`)}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleAccessCodeSubmit}>
                  Start Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
