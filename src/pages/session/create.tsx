import { useState } from "react";
import type { KeyboardEvent } from "react";

import AppLayout from "../../layouts/AppLayout";
import { createSession } from "../../lib/sessions";

export default function CreateSessionPage() {


  const [sessionName, setSessionName] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("45");
  const [durationUnit, setDurationUnit] = useState("Mins");
  const [description, setDescription] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(["Review", "Finals"]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();

    if (!trimmed) return;
    if (tags.includes(trimmed)) {
      setTagInput("");
      return;
    }

    setTags([...tags, trimmed]);
    setTagInput("");
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag();
    }

    if (e.key === "Backspace" && !tagInput.trim() && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleCancel = () => {
    setSessionName("");
    setCategory("");
    setDuration("45");
    setDurationUnit("Mins");
    setDescription("");
    setTagInput("");
    setTags(["Review", "Finals"]);
  };

  const handleSubmit = async () => {
    if (!sessionName.trim()) {
      alert("Please enter a session name.");
      return;
    }

    if (!category) {
      alert("Please select a category.");
      return;
    }

    const durationNumber = Number(duration);

    if (!durationNumber || durationNumber <= 0) {
      alert("Please enter a valid duration.");
      return;
    }

    const durationInMinutes =
      durationUnit === "Hours" ? durationNumber * 60 : durationNumber;

    try {
      setIsSubmitting(true);

      await createSession({
        title: sessionName.trim(),
        category,
        duration: durationInMinutes,
        status: "planned",
        description: description.trim(),
        tags,
        goals: description.trim() ? [description.trim()] : [],
      });

      alert("Session created successfully!");

      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Create session error:", error);
      alert("Failed to create session. Please check console.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <section className="create-session-page">
        <div className="create-session-container">
          <div className="create-session-header">
            <h1>Create New Session</h1>
            <p>
              Plan your next study block. Set your goals and time commitment.
            </p>
          </div>

          <div className="create-session-card">
            <div className="form-section">
              <h2>Session Details</h2>

              <div className="form-group">
                <label htmlFor="sessionName">Session Name</label>
                <input
                  id="sessionName"
                  type="text"
                  placeholder="e.g. Calculus Midterm Prep"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Select a subject</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Python">Python</option>
                    <option value="SQL">SQL</option>
                    <option value="English">English</option>
                    <option value="History">History</option>
                  </select>
                </div>

                <div className="form-group duration-group">
                  <label htmlFor="duration">Duration</label>
                  <div className="duration-controls">
                    <input
                      id="duration"
                      type="number"
                      min="1"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="45"
                    />

                    <select
                      value={durationUnit}
                      onChange={(e) => setDurationUnit(e.target.value)}
                    >
                      <option value="Mins">Mins</option>
                      <option value="Hours">Hours</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-divider" />

            <div className="form-section">
              <h2>Additional Context</h2>

              <div className="form-group">
                <label htmlFor="tagInput">Tags</label>

                <div className="tag-input-wrapper">
                  <div className="tag-list">
                    {tags.map((tag) => (
                      <span key={tag} className="tag-chip">
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                        >
                          ×
                        </button>
                      </span>
                    ))}

                    <input
                      id="tagInput"
                      type="text"
                      placeholder="Add tag..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      onBlur={handleAddTag}
                      className="tag-text-input"
                    />
                  </div>
                </div>

                <p className="field-hint">Press enter to add a tag.</p>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description & Goals</label>
                <textarea
                  id="description"
                  placeholder="What do you want to achieve in this session?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="card-footer">
              <button
                className="cancel-btn"
                type="button"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                className="submit-btn"
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating..." : "Create Session"}
              </button>
            </div>
          </div>

          <div className="focus-tip-card">
            <div className="focus-tip-icon">💡</div>
            <div>
              <h3>Pro Tip for Focus</h3>
              <p>
                Research shows that 45-50 minute study blocks followed by a
                10-minute break maximize retention. Try setting your duration to
                45 minutes and clearly defining your goal in the description.
              </p>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}