import { useEffect, useMemo, useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { getSessionById, type StudySession } from "../../lib/sessions";

type GoalItem = {
  id: number;
  text: string;
  completed: boolean;
};

export default function SessionDetailPage() {
  const [session, setSession] = useState<StudySession | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [notes, setNotes] = useState("");
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const id = window.location.pathname.split("/").pop();

        if (!id) {
          throw new Error("Missing session id");
        }

        const data = await getSessionById(id);

        setSession(data);
        setSecondsLeft(data.duration * 60);
        setGoals(
          (data.goals || []).map((goal, index) => ({
            id: index + 1,
            text: goal,
            completed: false,
          }))
        );
      } catch (error) {
        console.error("Load session detail error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, []);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;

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
  }, [isRunning, secondsLeft]);

  const totalSeconds = useMemo(() => {
    return session ? session.duration * 60 : 1;
  }, [session]);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  }, [secondsLeft]);

  const progress = useMemo(() => {
    if (!totalSeconds) return 0;
    return secondsLeft / totalSeconds;
  }, [secondsLeft, totalSeconds]);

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
    setSecondsLeft(totalSeconds);
  };

  const handleSkip = () => {
    setSecondsLeft(0);
    setIsRunning(false);
  };

  const handleClearNotes = () => {
    setNotes("");
  };

  if (loading) {
    return (
      <AppLayout>
        <section className="focus-session-page">
          <div className="focus-session-container">
            <p>Loading session...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  if (!session) {
    return (
      <AppLayout>
        <section className="focus-session-page">
          <div className="focus-session-container">
            <p>Session not found.</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <section className="focus-session-page">
        <div className="focus-session-container">
          <div className="focus-session-grid">
            <div className="focus-session-main">
              <div className="focus-session-breadcrumb">
                <span className="focus-subject-badge">
                  {session.category.toUpperCase()}
                </span>
                <span className="focus-breadcrumb-separator">•</span>
                <span className="focus-breadcrumb-text">{session.title}</span>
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
                    <div className="focus-timer-meta">
                      ◔ Planned: {session.duration} min
                    </div>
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
                  {goals.length === 0 ? (
                    <p>No goals for this session.</p>
                  ) : (
                    goals.map((goal) => (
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
                    ))
                  )}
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