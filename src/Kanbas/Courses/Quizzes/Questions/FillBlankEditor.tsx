import { useState } from "react";
import { FaTrash } from "react-icons/fa";

interface FillBlankEditorProps {
  question?: any;
  onSave: (question: any) => void;
  onCancel: () => void;
}

export default function FillBlankEditor({
  question,
  onSave,
  onCancel,
}: FillBlankEditorProps) {
  const [title, setTitle] = useState(question?.title || "");
  const [points, setPoints] = useState(question?.points || 1);
  const [questionText, setQuestionText] = useState(question?.questionText || "");
  const [possibleAnswers, setPossibleAnswers] = useState<string[]>(
    question?.possibleAnswers || [""]
  );

  const handleAddAnswer = () => {
    setPossibleAnswers([...possibleAnswers, ""]);
  };

  const handleRemoveAnswer = (index: number) => {
    if (possibleAnswers.length > 1) {
      setPossibleAnswers(possibleAnswers.filter((_, i) => i !== index));
    }
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...possibleAnswers];
    newAnswers[index] = value;
    setPossibleAnswers(newAnswers);
  };

  const handleSave = () => {
    const questionData = {
      ...(question?._id && { _id: question._id }),
      title,
      points,
      questionText,
      type: "FILL_BLANK",
      possibleAnswers: possibleAnswers.filter((a) => a.trim() !== ""),
    };
    onSave(questionData);
  };

  return (
    <div className="fill-blank-editor border p-3 mb-3">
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
          placeholder="Enter your question text (e.g., 'What is 2 + 2 = _______?')"
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
        />
        <small className="text-muted">
          Use underscores (___) or brackets [blank] to indicate where students should fill in the answer
        </small>
      </div>

      <div className="mb-3">
        <label className="form-label fw-bold">Possible Correct Answers</label>
        <small className="text-muted d-block mb-2">
          Answers are case-insensitive. Add multiple variations if needed.
        </small>
        {possibleAnswers.map((answer, index) => (
          <div key={index} className="input-group mb-2">
            <input
              type="text"
              className="form-control"
              placeholder={`Possible Answer ${index + 1}`}
              value={answer}
              onChange={(e) => handleAnswerChange(index, e.target.value)}
            />
            {possibleAnswers.length > 1 && (
              <button
                className="btn btn-outline-danger"
                onClick={() => handleRemoveAnswer(index)}
              >
                <FaTrash />
              </button>
            )}
          </div>
        ))}
        <button className="btn btn-sm btn-link text-danger" onClick={handleAddAnswer}>
          + Add Another Answer
        </button>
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
