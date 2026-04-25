import { useEffect, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import {
  getSessions,
  deleteSession,
  type StudySession,
} from "../lib/sessions";

const activitySummary = [
  { day: "Mon", hours: 2 },
  { day: "Tue", hours: 4 },
  { day: "Wed", hours: 3 },
  { day: "Thu", hours: 5 },
  { day: "Fri", hours: 2.5 },
  { day: "Sat", hours: 6 },
  { day: "Sun", hours: 1 },
];

export default function DashboardPage() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    async function loadSessions() {
      try {
        const data = await getSessions();
        setSessions(data);
      } catch (error) {
        console.error("Load sessions error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSessions();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmed = confirm("Are you sure you want to delete this session?");
    if (!confirmed) return;

    try {
      await deleteSession(id);
      setSessions((prev) => prev.filter((session) => session.id !== id));
      alert("Session deleted successfully.");
    } catch (error) {
      console.error("Delete session error:", error);
      alert("Failed to delete session.");
    }
  };

  const categories = ["All", "Mathematics", "Python", "SQL", "English"];

  const filteredSessions =
    activeCategory === "All"
      ? sessions
      : sessions.filter((session) => session.category === activeCategory);

  const totalSessions = sessions.length;

  const totalStudyMinutes = sessions.reduce(
    (sum, session) => sum + session.duration,
    0
  );

  const hours = Math.floor(totalStudyMinutes / 60);
  const minutes = totalStudyMinutes % 60;

  const categoriesUsed = new Set(sessions.map((session) => session.category))
    .size;

  const maxValue = Math.max(...activitySummary.map((item) => item.hours));
  const upcomingSessions = sessions.slice(0, 3);

  return (
    <AppLayout>
      <div className="dashboard-page">
        <div className="dashboard-container">
          <section className="dashboard-hero">
            <div className="dashboard-hero-text">
              <p className="dashboard-subtitle">Study Session Dashboard</p>
              <h1>Welcome back, Lingfeng</h1>
              <p className="dashboard-description">
                Track your sessions, manage your categories, and keep your study
                progress organized.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={() => {
                window.location.href = "/session/create";
              }}
            >
              + Create New Session
            </button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-chip">+2 this week</span>
              </div>
              <p className="stat-label">Total Sessions</p>
              <h2 className="stat-value">{totalSessions}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-chip">+18% this month</span>
              </div>
              <p className="stat-label">Total Study Time</p>
              <h2 className="stat-value">
                {hours}h {minutes}m
              </h2>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-chip">Math, Python, SQL...</span>
              </div>
              <p className="stat-label">Categories Used</p>
              <h2 className="stat-value">{categoriesUsed}</h2>
            </div>
          </section>

          <section className="dashboard-main">
            <div className="dashboard-left">
              <div className="section-title-row">
                <h2>Your Sessions</h2>
                <button className="ghost-btn">View All</button>
              </div>

              <div className="category-filters">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={
                      activeCategory === category
                        ? "filter-btn active"
                        : "filter-btn"
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="session-list">
                {loading ? (
                  <p>Loading sessions...</p>
                ) : filteredSessions.length === 0 ? (
                  <p>No sessions yet. Create your first study session.</p>
                ) : (
                  filteredSessions.map((session) => (
                    <div key={session.id} className="session-card">
                      <div className="session-card-left">
                        <div className="session-meta">
                          <span
                            className={`status-badge ${session.status
                              .toLowerCase()
                              .replace("_", "-")}`}
                          >
                            {session.status.replace("_", " ").toUpperCase()}
                          </span>
                          <span className="session-duration">
                            {session.duration} min
                          </span>
                        </div>

                        <h3>{session.title}</h3>

                        <p className="session-subject">
                          {session.category} · Practice
                        </p>

                        <div className="session-tags">
                          {session.tags?.map((tag) => (
                            <span key={tag}>#{tag}</span>
                          ))}
                        </div>
                      </div>

                      <div className="session-card-actions">
                        <button
                          className="small-btn"
                          onClick={() => {
                            window.location.href = `/session/${session.id}`;
                          }}
                        >
                          View
                        </button>

                        <button
                          className="small-btn"
                          onClick={() => {
                            window.location.href = `/session/${session.id}/edit`;
                          }}
                        >
                          Edit
                        </button>

                        <button
                          className="small-btn danger"
                          onClick={() => handleDelete(session.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="dashboard-right">
              <div className="panel-card">
                <h3>Activity Summary</h3>
                <div className="chart-box">
                  {activitySummary.map((item) => (
                    <div key={item.day} className="bar-item">
                      <div
                        className="bar"
                        style={{
                          height: `${(item.hours / maxValue) * 140}px`,
                        }}
                      />
                      <span>{item.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel-card">
                <div className="section-title-row small">
                  <h3>Up Next</h3>
                  <a href="/">View All</a>
                </div>

                <div className="upcoming-list">
                  {upcomingSessions.length === 0 ? (
                    <p>No upcoming sessions.</p>
                  ) : (
                    upcomingSessions.map((item) => (
                      <div key={item.id} className="upcoming-item">
                        <div className="dot" />
                        <div>
                          <p className="upcoming-title">{item.title}</p>
                          <p className="upcoming-time">
                            {item.category} · {item.duration} min
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}