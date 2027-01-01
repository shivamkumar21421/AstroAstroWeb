import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";

function AdminPrompt({
  open,
  title,
  placeholder = "Enter name",
  onCancel,
  onSubmit,
}) {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setValue("");
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <div className="admin-modal-overlay admin-prompt-overlay" onClick={onCancel}>
      <form
        className="admin-prompt"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}>
        <div className="admin-prompt-head">
          <h3>{title}</h3>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onCancel}
            aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <input
          ref={inputRef}
          type="text"
          className="admin-prompt-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
        />

        <div className="admin-prompt-actions">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            disabled={!value.trim()}>
            Add
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminPrompt;
