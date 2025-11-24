import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { updateQuiz } from "./reducer";
import * as client from "./client";
import QuestionsEditor from "./Questions";

export default function QuizEditor() {
  const { cid, qid } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("details");
  const [quiz, setQuiz] = useState<any>({
    title: "",
    description: "",
    quizType: "GRADED_QUIZ",
    points: 0,
    assignmentGroup: "QUIZZES",
    shuffleAnswers: true,
    timeLimit: 20,
    multipleAttempts: false,
    howManyAttempts: 1,
    showCorrectAnswers: "",
    accessCode: "",
    oneQuestionAtATime: true,
    webcamRequired: false,
    lockQuestionsAfterAnswering: false,
    dueDate: "",
    availableDate: "",
    untilDate: "",
  });

  useEffect(() => {
    if (qid) {
      client.findQuizById(qid).then((fetchedQuiz) => {
        const formattedQuiz = {
          ...fetchedQuiz,
          title: fetchedQuiz.title || "",
          description: fetchedQuiz.description || "",
          dueDate: fetchedQuiz.dueDate ? new Date(fetchedQuiz.dueDate).toISOString().slice(0, 10) : "",
          availableDate: fetchedQuiz.availableDate ? new Date(fetchedQuiz.availableDate).toISOString().slice(0, 10) : "",
          untilDate: fetchedQuiz.untilDate ? new Date(fetchedQuiz.untilDate).toISOString().slice(0, 10) : "",
        };
        setQuiz(formattedQuiz);
      });
    }
  }, [qid]);

  const handleSave = async () => {
    if (qid) {
      await client.updateQuiz(qid, quiz);
      dispatch(updateQuiz(quiz));
      navigate(`/Kanbas/Courses/${cid}/Quizzes/${qid}`);
    }
  };

  const handleSaveAndPublish = async () => {
    if (qid) {
      const updatedQuiz = { ...quiz, published: true };
      await client.updateQuiz(qid, updatedQuiz);
      dispatch(updateQuiz(updatedQuiz));
      navigate(`/Kanbas/Courses/${cid}/Quizzes`);
    }
  };

  const handleCancel = () => {
    navigate(`/Kanbas/Courses/${cid}/Quizzes`);
  };

  return (
    <div id="wd-quiz-editor">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>{quiz.title || "Unnamed Quiz"}</h3>
        <div>
          <span className="me-3">Points: {quiz.points}</span>
          <span className={quiz.published ? "text-success" : "text-secondary"}>
            {quiz.published ? "Published" : "Not Published"}
          </span>
        </div>
      </div>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "details" ? "active" : ""}`}
            onClick={() => setActiveTab("details")}
          >
            Details
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "questions" ? "active" : ""}`}
            onClick={() => setActiveTab("questions")}
          >
            Questions
          </button>
        </li>
      </ul>

      {activeTab === "details" && (
        <div className="quiz-details-editor">
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-control"
              value={quiz.title}
              onChange={(e) => setQuiz((prev: any) => ({ ...prev, title: e.target.value }))}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Quiz Instructions</label>
            <textarea
              className="form-control"
              rows={4}
              value={quiz.description}
              onChange={(e) => setQuiz((prev: any) => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="row mb-3">
            <div className="col-auto">
              <label className="form-label">Quiz Type</label>
              <select
                className="form-control"
                value={quiz.quizType}
                onChange={(e) => setQuiz((prev: any) => ({ ...prev, quizType: e.target.value }))}
              >
                <option value="GRADED_QUIZ">Graded Quiz</option>
                <option value="PRACTICE_QUIZ">Practice Quiz</option>
                <option value="GRADED_SURVEY">Graded Survey</option>
                <option value="UNGRADED_SURVEY">Ungraded Survey</option>
              </select>
            </div>

            <div className="col-auto">
              <label className="form-label">Assignment Group</label>
              <select
                className="form-control"
                value={quiz.assignmentGroup}
                onChange={(e) => setQuiz((prev: any) => ({ ...prev, assignmentGroup: e.target.value }))}
              >
                <option value="QUIZZES">Quizzes</option>
                <option value="EXAMS">Exams</option>
                <option value="ASSIGNMENTS">Assignments</option>
                <option value="PROJECT">Project</option>
              </select>
            </div>
          </div>

          <div className="card mb-3">
            <div className="card-header">Options</div>
            <div className="card-body">
              <div className="form-check mb-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="shuffleAnswers"
                  checked={quiz.shuffleAnswers}
                  onChange={(e) => setQuiz((prev: any) => ({ ...prev, shuffleAnswers: e.target.checked }))}
                />
                <label className="form-check-label" htmlFor="shuffleAnswers">
                  Shuffle Answers
                </label>
              </div>

              <div className="mb-2">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="timeLimit"
                    checked={!!quiz.timeLimit}
                    onChange={(e) => setQuiz((prev: any) => ({ ...prev, timeLimit: e.target.checked ? 20 : 0 }))}
                  />
                  <label className="form-check-label" htmlFor="timeLimit">
                    Time Limit
                  </label>
                </div>
                {quiz.timeLimit > 0 && (
                  <input
                    type="number"
                    className="form-control mt-2"
                    value={quiz.timeLimit}
                    onChange={(e) => setQuiz((prev: any) => ({ ...prev, timeLimit: parseInt(e.target.value) }))}
                    placeholder="Minutes"
                  />
                )}
              </div>

              <div className="mb-2">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="multipleAttempts"
                    checked={quiz.multipleAttempts}
                    onChange={(e) => setQuiz((prev: any) => ({ ...prev, multipleAttempts: e.target.checked }))}
                  />
                  <label className="form-check-label" htmlFor="multipleAttempts">
                    Allow Multiple Attempts
                  </label>
                </div>
                {quiz.multipleAttempts && (
                  <input
                    type="number"
                    className="form-control mt-2"
                    value={quiz.howManyAttempts}
                    onChange={(e) => setQuiz((prev: any) => ({ ...prev, howManyAttempts: parseInt(e.target.value) }))}
                    placeholder="How many attempts"
                  />
                )}
              </div>

              <div className="form-check mb-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="oneQuestionAtATime"
                  checked={quiz.oneQuestionAtATime}
                  onChange={(e) => setQuiz((prev: any) => ({ ...prev, oneQuestionAtATime: e.target.checked }))}
                />
                <label className="form-check-label" htmlFor="oneQuestionAtATime">
                  One Question at a Time
                </label>
              </div>

              <div className="form-check mb-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="webcamRequired"
                  checked={quiz.webcamRequired}
                  onChange={(e) => setQuiz((prev: any) => ({ ...prev, webcamRequired: e.target.checked }))}
                />
                <label className="form-check-label" htmlFor="webcamRequired">
                  Webcam Required
                </label>
              </div>

              <div className="form-check mb-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="lockQuestions"
                  checked={quiz.lockQuestionsAfterAnswering}
                  onChange={(e) => setQuiz((prev: any) => ({ ...prev, lockQuestionsAfterAnswering: e.target.checked }))}
                />
                <label className="form-check-label" htmlFor="lockQuestions">
                  Lock Questions After Answering
                </label>
              </div>

              <div className="mb-2">
                <label className="form-label">Access Code</label>
                <input
                  type="text"
                  className="form-control"
                  value={quiz.accessCode}
                  onChange={(e) => setQuiz((prev: any) => ({ ...prev, accessCode: e.target.value }))}
                  placeholder="Optional access code"
                />
              </div>
            </div>
          </div>

          <div className="card mb-3">
            <div className="card-header">Assign</div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Assign to</label>
                <input type="text" className="form-control" value="Everyone" disabled />
              </div>

              <div className="mb-3">
                <label className="form-label">Due</label>
                <input
                  type="date"
                  className="form-control"
                  value={quiz.dueDate}
                  onChange={(e) => setQuiz((prev: any) => ({ ...prev, dueDate: e.target.value }))}
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Available from</label>
                  <input
                    type="date"
                    className="form-control"
                    value={quiz.availableDate}
                    onChange={(e) => setQuiz((prev: any) => ({ ...prev, availableDate: e.target.value }))}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Until</label>
                  <input
                    type="date"
                    className="form-control"
                    value={quiz.untilDate}
                    onChange={(e) => setQuiz((prev: any) => ({ ...prev, untilDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button className="btn btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave}>
              Save
            </button>
            <button className="btn btn-success" onClick={handleSaveAndPublish}>
              Save & Publish
            </button>
          </div>
        </div>
      )}

      {activeTab === "questions" && <QuestionsEditor />}
    </div>
  );
}
