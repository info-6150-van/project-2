import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import AppLayout from "../../layouts/AppLayout";
import {
  getSessionById,
  updateSession,
  deleteSession,
  type StudySession,
} from "../../lib/sessions";

export default function SessionEditPage() {
  const [sessionId, setSessionId] = useState("");
  const [sessionName, setSessionName] = useState("");
  const [category, setCategory] = useState("Mathematics");
  const [duration, setDuration] = useState("50");
  const [goalInput, setGoalInput] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [originalSession, setOriginalSession] = useState<StudySession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const params = new URLSearchParams(window.location.search);
        const queryId = params.get("id");

        const pathParts = window.location.pathname.split("/").filter(Boolean);
        const pathId = pathParts.length >= 3 ? pathParts[1] : "";

        const id = queryId || pathId;

        if (!id) {
          throw new Error("Missing session id");
        }

        const data = await getSessionById(id);

        setSessionId(data.id);
        setOriginalSession(data);
        setSessionName(data.title);
        setCategory(data.category);
        setDuration(String(data.duration));
        setGoals(data.goals || []);
        setTags((data.tags || []).map((tag) => (tag.startsWith("#") ? tag : `#${tag}`)));
      } catch (error) {
        console.error("Load edit session error:", error);
        alert("Failed to load session.");
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, []);

  const addGoal = () => {
    const trimmed = goalInput.trim();
    if (!trimmed) return;
    setGoals((prev) => [...prev, trimmed]);
    setGoalInput("");
  };

  const removeGoal = (goalToRemove: string) => {
    setGoals((prev) => prev.filter((goal) => goal !== goalToRemove));
  };

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;

    const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;

    if (tags.includes(normalized)) {
      setTagInput("");
      return;
    }

    setTags((prev) => [...prev, normalized]);
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  const handleGoalKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addGoal();
    }
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }

    if (e.key === "Backspace" && !tagInput.trim() && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleCancel = () => {
    if (!originalSession) return;

    setSessionName(originalSession.title);
    setCategory(originalSession.category);
    setDuration(String(originalSession.duration));
    setGoals(originalSession.goals || []);
    setTags((originalSession.tags || []).map((tag) => (tag.startsWith("#") ? tag : `#${tag}`)));
    setGoalInput("");
    setTagInput("");
  };

  const handleUpdate = async () => {
    if (!sessionId) return;

    if (!sessionName.trim()) {
      alert("Please enter a session name.");
      return;
    }

    const durationNumber = Number(duration);

    if (!durationNumber || durationNumber <= 0) {
      alert("Please enter a valid duration.");
      return;
    }

    try {
      await updateSession(sessionId, {
        title: sessionName.trim(),
        category,
        duration: durationNumber,
        goals: goals.filter((goal) => goal.trim()),
        tags: tags.map((tag) => tag.replace(/^#/, "")),
      });

      alert("Session updated successfully!");
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Update session error:", error);
      alert("Failed to update session.");
    }
  };

  const handleDelete = async () => {
    if (!sessionId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this session?"
    );

    if (!confirmed) return;

    try {
      await deleteSession(sessionId);
      alert("Session deleted!");
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Delete session error:", error);
      alert("Failed to delete session.");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <section className="edit-session-page">
          <div className="edit-session-container">
            <p>Loading session...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <section className="edit-session-page">
        <div className="edit-session-container">
          <div className="edit-session-card">
            <div className="edit-session-header">
              <div>
                <h1>Edit Session</h1>
                <p>Update details for "{sessionName}"</p>
              </div>

              <span className="updated-time">Last updated recently</span>
            </div>

            <div className="edit-session-body">
              <div className="form-group">
                <label htmlFor="editSessionName">Session Name</label>
                <input
                  id="editSessionName"
                  type="text"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="editCategory">Category</label>
                  <select
                    id="editCategory"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Python">Python</option>
                    <option value="SQL">SQL</option>
                    <option value="English">English</option>
                    <option value="History">History</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="editDuration">
                    Planned Duration (minutes)
                  </label>
                  <input
                    id="editDuration"
                    type="number"
                    min="1"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-divider" />

              <div className="form-group">
                <div className="section-row">
                  <label>Session Goals</label>
                  <button
                    type="button"
                    className="text-action-btn"
                    onClick={addGoal}
                  >
                    Add Goal
                  </button>
                </div>

                <div className="goal-list">
                  {goals.map((goal, index) => (
                    <div key={`${goal}-${index}`} className="goal-item">
                      <span className="goal-drag">⋮⋮</span>

                      <input
                        type="text"
                        value={goal}
                        onChange={(e) => {
                          const newGoals = [...goals];
                          newGoals[index] = e.target.value;
                          setGoals(newGoals);
                        }}
                      />

                      <button
                        type="button"
                        className="goal-remove-btn"
                        onClick={() => removeGoal(goal)}
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  <div className="goal-item goal-item-new">
                    <span className="goal-drag">⋮⋮</span>
                    <input
                      type="text"
                      placeholder="Add a new goal..."
                      value={goalInput}
                      onChange={(e) => setGoalInput(e.target.value)}
                      onKeyDown={handleGoalKeyDown}
                    />
                    <button
                      type="button"
                      className="goal-add-btn"
                      onClick={addGoal}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="editTagInput">Tags</label>

                <div className="tag-input-wrapper">
                  <div className="tag-list">
                    {tags.map((tag) => (
                      <span key={tag} className="tag-chip neutral">
                        {tag}
                        <button type="button" onClick={() => removeTag(tag)}>
                          ×
                        </button>
                      </span>
                    ))}

                    <input
                      id="editTagInput"
                      type="text"
                      placeholder="Add tag..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      onBlur={addTag}
                      className="tag-text-input"
                    />
                  </div>
                </div>
              </div>

              <div className="edit-session-footer">
                <button
                  type="button"
                  className="delete-text-btn"
                  onClick={handleDelete}
                >
                  🗑 Delete Session
                </button>

                <div className="footer-right-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="submit-btn"
                    onClick={handleUpdate}
                  >
                    ✓ Update Session
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}