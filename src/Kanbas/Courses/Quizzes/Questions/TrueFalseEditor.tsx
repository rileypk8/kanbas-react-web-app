import { useState } from "react";

interface TrueFalseEditorProps {
  question?: any;
  onSave: (question: any) => void;
  onCancel: () => void;
}

export default function TrueFalseEditor({
  question,
  onSave,
  onCancel,
}: TrueFalseEditorProps) {
  const [title, setTitle] = useState(question?.title || "");
  const [points, setPoints] = useState(question?.points || 1);
  const [questionText, setQuestionText] = useState(question?.questionText || "");
  const [correctAnswer, setCorrectAnswer] = useState(
    question?.correctAnswer !== undefined ? question.correctAnswer : true
  );

  const handleSave = () => {
    const questionData = {
      ...(question?._id && { _id: question._id }),
      title,
      points,
      questionText,
      type: "TRUE_FALSE",
      correctAnswer,
    };
    onSave(questionData);
  };

  return (
    <div className="true-false-editor border p-3 mb-3">
      <div className="row mb-3">
        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            placeholder="Question Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <div className="input-group">
            <span className="input-group-text">Points</span>
            <input
              type="number"
              className="form-control"
              value={points}
              onChange={(e) => setPoints(parseInt(e.target.value) || 0)}
              min="0"
            />
          </div>
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label fw-bold">Question</label>
        <textarea
          className="form-control"
          rows={3}
          placeholder="Enter your question text"
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <label className="form-label fw-bold">Correct Answer</label>
        <div className="form-check">
          <input
            type="radio"
            className="form-check-input"
            id="answerTrue"
            name="correctAnswer"
            checked={correctAnswer === true}
            onChange={() => setCorrectAnswer(true)}
          />
          <label className="form-check-label" htmlFor="answerTrue">
            True
          </label>
        </div>
        <div className="form-check">
          <input
            type="radio"
            className="form-check-input"
            id="answerFalse"
            name="correctAnswer"
            checked={correctAnswer === false}
            onChange={() => setCorrectAnswer(false)}
          />
          <label className="form-check-label" htmlFor="answerFalse">
            False
          </label>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-danger" onClick={handleSave}>
          {question?._id ? "Update Question" : "Save Question"}
        </button>
      </div>
    </div>
  );
}
