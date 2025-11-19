import { useState } from "react";
import { FaTrash } from "react-icons/fa";

interface Choice {
  text: string;
  isCorrect: boolean;
}

interface MultipleChoiceEditorProps {
  question?: any;
  onSave: (question: any) => void;
  onCancel: () => void;
}

export default function MultipleChoiceEditor({
  question,
  onSave,
  onCancel,
}: MultipleChoiceEditorProps) {
  const [title, setTitle] = useState(question?.title || "");
  const [points, setPoints] = useState(question?.points || 1);
  const [questionText, setQuestionText] = useState(question?.questionText || "");
  const [choices, setChoices] = useState<Choice[]>(
    question?.choices || [
      { text: "", isCorrect: true },
      { text: "", isCorrect: false },
    ]
  );

  const handleAddChoice = () => {
    setChoices([...choices, { text: "", isCorrect: false }]);
  };

  const handleRemoveChoice = (index: number) => {
    if (choices.length > 2) {
      setChoices(choices.filter((_, i) => i !== index));
    }
  };

  const handleChoiceChange = (index: number, text: string) => {
    const newChoices = [...choices];
    newChoices[index].text = text;
    setChoices(newChoices);
  };

  const handleCorrectChange = (index: number) => {
    const newChoices = choices.map((choice, i) => ({
      ...choice,
      isCorrect: i === index,
    }));
    setChoices(newChoices);
  };

  const handleSave = () => {
    const questionData = {
      ...(question?._id && { _id: question._id }),
      title,
      points,
      questionText,
      type: "MULTIPLE_CHOICE",
      choices,
    };
    onSave(questionData);
  };

  return (
    <div className="multiple-choice-editor border p-3 mb-3">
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
        <label className="form-label fw-bold">Answers</label>
        {choices.map((choice, index) => (
          <div key={index} className="input-group mb-2">
            <div className="input-group-text">
              <input
                type="radio"
                name="correctAnswer"
                checked={choice.isCorrect}
                onChange={() => handleCorrectChange(index)}
              />
            </div>
            <input
              type="text"
              className="form-control"
              placeholder={`Answer ${index + 1}`}
              value={choice.text}
              onChange={(e) => handleChoiceChange(index, e.target.value)}
            />
            {choices.length > 2 && (
              <button
                className="btn btn-outline-danger"
                onClick={() => handleRemoveChoice(index)}
              >
                <FaTrash />
              </button>
            )}
          </div>
        ))}
        <button className="btn btn-sm btn-link text-danger" onClick={handleAddChoice}>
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
