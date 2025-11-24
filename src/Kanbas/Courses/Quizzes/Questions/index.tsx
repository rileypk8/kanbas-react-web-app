import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { setQuestions, addQuestion as addQuestionAction, deleteQuestion as deleteQuestionAction, updateQuestion as updateQuestionAction } from "./reducer";
import * as client from "./client";
import { updateQuiz } from "../reducer";
import * as quizClient from "../client";
import MultipleChoiceEditor from "./MultipleChoiceEditor";
import TrueFalseEditor from "./TrueFalseEditor";
import FillBlankEditor from "./FillBlankEditor";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";

export default function QuestionsEditor() {
  const { qid } = useParams();
  const dispatch = useDispatch();
  const { questions } = useSelector((state: any) => state.questionsReducer);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [questionType, setQuestionType] = useState("MULTIPLE_CHOICE");

  useEffect(() => {
    if (qid) {
      client.findQuestionsForQuiz(qid).then((questions) => {
        dispatch(setQuestions(questions));
      });
    }
  }, [qid, dispatch]);

  const totalPoints = questions.reduce((sum: number, q: any) => sum + (q.points || 0), 0);

  const handleAddQuestion = (type: string) => {
    setQuestionType(type);
    setEditingQuestion({ type });
  };

  const handleSaveQuestion = async (questionData: any) => {
    if (!qid) return;

    if (questionData._id) {
      // Update existing question
      await client.updateQuestion(questionData._id, questionData);
      dispatch(updateQuestionAction(questionData));
    } else {
      // Create new question
      const newQuestion = await client.createQuestion(qid, questionData);
      dispatch(addQuestionAction(newQuestion));
    }

    // Update quiz total points
    const newTotalPoints = totalPoints - (editingQuestion?.points || 0) + questionData.points;
    await quizClient.updateQuiz(qid, { points: newTotalPoints });
    dispatch(updateQuiz({ _id: qid, points: newTotalPoints }));

    setEditingQuestion(null);
  };

  const handleDeleteQuestion = async (questionId: string, points: number) => {
    if (!qid) return;
    if (window.confirm("Are you sure you want to delete this question?")) {
      await client.deleteQuestion(questionId);
      dispatch(deleteQuestionAction(questionId));

      // Update quiz total points
      const newTotalPoints = totalPoints - points;
      await quizClient.updateQuiz(qid, { points: newTotalPoints });
      dispatch(updateQuiz({ _id: qid, points: newTotalPoints }));
    }
  };

  const handleEditQuestion = (question: any) => {
    setEditingQuestion(question);
    setQuestionType(question.type);
  };

  const renderQuestionEditor = () => {
    if (!editingQuestion) return null;

    const props = {
      question: editingQuestion._id ? editingQuestion : undefined,
      onSave: handleSaveQuestion,
      onCancel: () => setEditingQuestion(null),
    };

    switch (questionType) {
      case "MULTIPLE_CHOICE":
        return <MultipleChoiceEditor {...props} />;
      case "TRUE_FALSE":
        return <TrueFalseEditor {...props} />;
      case "FILL_BLANK":
        return <FillBlankEditor {...props} />;
      default:
        return null;
    }
  };

  const renderQuestionPreview = (question: any) => {
    return (
      <div className="card mb-3">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div className="flex-grow-1">
              <h6 className="mb-1">{question.title || "Untitled Question"}</h6>
              <small className="text-muted">
                {question.type.replace(/_/g, " ")} • {question.points} pts
              </small>
            </div>
            <div>
              <button
                className="btn btn-sm btn-outline-secondary me-2"
                onClick={() => handleEditQuestion(question)}
              >
                <FaEdit />
              </button>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => handleDeleteQuestion(question._id, question.points)}
              >
                <FaTrash />
              </button>
            </div>
          </div>
          <p className="mb-2">{question.questionText}</p>
          {question.type === "MULTIPLE_CHOICE" && (
            <div className="ms-3">
              {question.choices?.map((choice: any, index: number) => (
                <div key={index} className={choice.isCorrect ? "text-success fw-bold" : ""}>
                  {choice.isCorrect && "✓ "}
                  {choice.text}
                </div>
              ))}
            </div>
          )}
          {question.type === "TRUE_FALSE" && (
            <div className="ms-3">
              <div className={question.correctAnswer ? "text-success fw-bold" : ""}>
                {question.correctAnswer && "✓ "}True
              </div>
              <div className={!question.correctAnswer ? "text-success fw-bold" : ""}>
                {!question.correctAnswer && "✓ "}False
              </div>
            </div>
          )}
          {question.type === "FILL_BLANK" && (
            <div className="ms-3">
              <small className="text-muted">
                Possible answers: {question.possibleAnswers?.join(", ")}
              </small>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="questions-editor">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>Total Points: {totalPoints}</h5>
        {!editingQuestion && (
          <div className="dropdown">
            <button
              className="btn btn-danger dropdown-toggle"
              type="button"
              id="newQuestionDropdown"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <FaPlus className="me-2" />
              New Question
            </button>
            <ul className="dropdown-menu" aria-labelledby="newQuestionDropdown">
              <li>
                <button className="dropdown-item" onClick={() => handleAddQuestion("MULTIPLE_CHOICE")}>
                  Multiple Choice
                </button>
              </li>
              <li>
                <button className="dropdown-item" onClick={() => handleAddQuestion("TRUE_FALSE")}>
                  True/False
                </button>
              </li>
              <li>
                <button className="dropdown-item" onClick={() => handleAddQuestion("FILL_BLANK")}>
                  Fill in the Blank
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>

      {editingQuestion && renderQuestionEditor()}

      {!editingQuestion && questions.length === 0 && (
        <div className="alert alert-info">
          No questions yet. Click "+ New Question" to add your first question.
        </div>
      )}

      {!editingQuestion && questions.map((question: any) => (
        <div key={question._id}>{renderQuestionPreview(question)}</div>
      ))}
    </div>
  );
}
