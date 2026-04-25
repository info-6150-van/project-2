import { useEffect, useMemo, useState } from "react";
import AppLayout from "../../layouts/AppLayout";

const TOTAL_SECONDS = 50 * 60;

export default function SessionDetailPage() {
  const [secondsLeft, setSecondsLeft] = useState(32 * 60 + 45);
  const [isRunning, setIsRunning] = useState(true);
  const [notes, setNotes] = useState("");
  const [goals, setGoals] = useState([
    { id: 1, text: "Review Chapters 4-5 on derivatives", completed: false },
    { id: 2, text: "Complete practice problems 1-15", completed: false },
  ]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  }, [secondsLeft]);

  const progress = useMemo(() => {
    return secondsLeft / TOTAL_SECONDS;
  }, [secondsLeft]);

  const radius = 136;
  const normalizedRadius = radius;
  const circumference = 2 * Math.PI * normalizedRadius;
  const dashOffset = circumference * (1 - progress);

  const toggleGoal = (id: number) => {
    setGoals((prev) =>
      prev.map((goal) =>
        goal.id === id ? { ...goal, completed: !goal.completed } : goal
      )
    );
  };

  const handlePauseResume = () => {
    setIsRunning((prev) => !prev);
  };

  const handleStop = () => {
    setIsRunning(false);
    setSecondsLeft(TOTAL_SECONDS);
  };

  const handleSkip = () => {
    setSecondsLeft(0);
    setIsRunning(false);
  };

  const handleClearNotes = () => {
    setNotes("");
  };

  return (
    <AppLayout>
      <section className="focus-session-page">
        <div className="focus-session-container">
          <div className="focus-session-grid">
            <div className="focus-session-main">
              <div className="focus-session-breadcrumb">
                <span className="focus-subject-badge">MATHEMATICS</span>
                <span className="focus-breadcrumb-separator">•</span>
                <span className="focus-breadcrumb-text">
                  Calculus Midterm Prep
                </span>
              </div>

              <h1 className="focus-session-title">Focus Session</h1>

              <div className="focus-timer-section">
                <div className="focus-timer-ring">
                  <svg
                    viewBox="0 0 320 320"
                    className="focus-timer-svg"
                    aria-hidden="true"
                  >
                    <circle
                      cx="160"
                      cy="160"
                      r={normalizedRadius}
                      className="focus-timer-track"
                    />
                    <circle
                      cx="160"
                      cy="160"
                      r={normalizedRadius}
                      className="focus-timer-progress"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>

                  <div className="focus-timer-content">
                    <div className="focus-timer-value">{formattedTime}</div>
                    <div className="focus-timer-meta">◔ Planned: 50 min</div>
                  </div>
                </div>
              </div>

              <div className="focus-controls-panel">
                <button
                  type="button"
                  className="focus-control-btn secondary"
                  onClick={handleStop}
                  aria-label="Stop session"
                >
                  <span className="focus-icon stop-icon" />
                </button>

                <button
                  type="button"
                  className="focus-control-btn primary"
                  onClick={handlePauseResume}
                  aria-label={isRunning ? "Pause session" : "Resume session"}
                >
                  {isRunning ? (
                    <span className="focus-icon pause-icon" />
                  ) : (
                    <span className="focus-icon play-icon" />
                  )}
                </button>

                <button
                  type="button"
                  className="focus-control-btn secondary"
                  onClick={handleSkip}
                  aria-label="Skip session"
                >
                  <span className="focus-icon next-icon" />
                </button>
              </div>
            </div>

            <div className="focus-session-side">
              <div className="focus-side-card goals-card">
                <div className="focus-side-card-header">
                  <h3>◎ Session Goals</h3>
                </div>

                <div className="focus-goal-list">
                  {goals.map((goal) => (
                    <label key={goal.id} className="focus-goal-item">
                      <input
                        type="checkbox"
                        checked={goal.completed}
                        onChange={() => toggleGoal(goal.id)}
                      />
                      <span className={goal.completed ? "completed" : ""}>
                        {goal.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="focus-side-card notes-card">
                <div className="focus-side-card-header">
                  <h3>✎ Quick Notes</h3>
                  <button
                    type="button"
                    className="focus-clear-btn"
                    onClick={handleClearNotes}
                  >
                    Clear
                  </button>
                </div>

                <textarea
                  className="focus-notes-textarea"
                  placeholder="Jot down any thoughts, questions, or formulas here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}