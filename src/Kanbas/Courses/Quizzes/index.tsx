import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setQuizzes, addQuiz, deleteQuiz as deleteQuizAction, publishQuiz as publishQuizAction } from "./reducer";
import * as client from "./client";
import { FaPlus, FaEllipsisV, FaCheckCircle, FaBan } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function Quizzes() {
  const { cid } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { quizzes } = useSelector((state: any) => state.quizzesReducer);
  const { currentUser } = useSelector((state: any) => state.accountReducer);
  const [contextMenu, setContextMenu] = useState<string | null>(null);

  console.log('[QUIZZES] Current user from Redux:', currentUser);
  console.log('[QUIZZES] User role:', currentUser?.role);
  const isFaculty = currentUser?.role === "FACULTY";
  console.log('[QUIZZES] Is faculty?', isFaculty);

  useEffect(() => {
    if (cid) {
      client.findQuizzesForCourse(cid).then((quizzes) => {
        dispatch(setQuizzes(quizzes));
      });
    }
  }, [cid, dispatch]);

  const handleAddQuiz = async () => {
    if (!cid) return;
    const newQuiz = {
      title: "Unnamed Quiz",
      course: cid,
      published: false,
      quizType: "GRADED_QUIZ",
      points: 0,
      assignmentGroup: "QUIZZES",
      shuffleAnswers: true,
      timeLimit: 20,
      multipleAttempts: false,
      howManyAttempts: 1,
      oneQuestionAtATime: true,
      webcamRequired: false,
      lockQuestionsAfterAnswering: false,
    };
    const quiz = await client.createQuiz(cid, newQuiz);
    dispatch(addQuiz(quiz));
    navigate(`/Kanbas/Courses/${cid}/Quizzes/${quiz._id}`);
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (window.confirm("Are you sure you want to delete this quiz?")) {
      await client.deleteQuiz(quizId);
      dispatch(deleteQuizAction(quizId));
    }
    setContextMenu(null);
  };

  const handlePublishToggle = async (quizId: string, currentStatus: boolean) => {
    await client.publishQuiz(quizId, !currentStatus);
    dispatch(publishQuizAction({ quizId, published: !currentStatus }));
    setContextMenu(null);
  };

  const getAvailabilityStatus = (quiz: any) => {
    const now = new Date();
    const availableDate = quiz.availableDate ? new Date(quiz.availableDate) : null;
    const untilDate = quiz.untilDate ? new Date(quiz.untilDate) : null;

    if (availableDate && now < availableDate) {
      return `Not available until ${availableDate.toLocaleDateString()}`;
    }
    if (untilDate && now > untilDate) {
      return "Closed";
    }
    if (availableDate && untilDate && now >= availableDate && now <= untilDate) {
      return "Available";
    }
    return "Available";
  };

  return (
    <div id="wd-quizzes">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          type="text"
          className="form-control w-25"
          placeholder="Search for Quiz"
        />
        {isFaculty && (
          <button className="btn btn-danger" onClick={handleAddQuiz}>
            <FaPlus className="me-2" />
            Quiz
          </button>
        )}
      </div>

      {quizzes.length === 0 ? (
        <div className="alert alert-info">
          No quizzes available. {isFaculty && "Click the '+ Quiz' button to create one."}
        </div>
      ) : (
        <ul className="list-group">
          {quizzes.map((quiz: any) => (
            <li key={quiz._id} className="list-group-item">
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center mb-2">
                    {quiz.published ? (
                      <FaCheckCircle className="text-success me-2" />
                    ) : (
                      <FaBan className="text-secondary me-2" />
                    )}
                    <h5
                      className="mb-0"
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/Kanbas/Courses/${cid}/Quizzes/${quiz._id}`)}
                    >
                      {quiz.title}
                    </h5>
                  </div>
                  <div className="text-muted small">
                    <span>{getAvailabilityStatus(quiz)}</span>
                    {quiz.dueDate && (
                      <span> | Due: {new Date(quiz.dueDate).toLocaleDateString()}</span>
                    )}
                    <span> | {quiz.points} pts</span>
                    <span> | {quiz.questionCount || 0} questions</span>
                    {quiz.bestScore !== undefined && (
                      <span> | Score: {quiz.bestScore}</span>
                    )}
                  </div>
                </div>
                {isFaculty && (
                  <div className="position-relative">
                    <button
                      className="btn btn-sm"
                      onClick={() => setContextMenu(contextMenu === quiz._id ? null : quiz._id)}
                    >
                      <FaEllipsisV />
                    </button>
                    {contextMenu === quiz._id && (
                      <div
                        className="position-absolute bg-white border rounded shadow-sm p-2"
                        style={{ right: 0, zIndex: 1000, minWidth: "150px" }}
                      >
                        <button
                          className="btn btn-sm btn-light w-100 text-start mb-1"
                          onClick={() => navigate(`/Kanbas/Courses/${cid}/Quizzes/${quiz._id}`)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-light w-100 text-start mb-1"
                          onClick={() => handleDeleteQuiz(quiz._id)}
                        >
                          Delete
                        </button>
                        <button
                          className="btn btn-sm btn-light w-100 text-start"
                          onClick={() => handlePublishToggle(quiz._id, quiz.published)}
                        >
                          {quiz.published ? "Unpublish" : "Publish"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
