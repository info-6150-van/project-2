import AppLayout from "../layouts/AppLayout";

const recentSessions = [
  {
    id: 1,
    title: "Calculus Midterm Prep",
    subject: "Mathematics",
    time: "Today, 2:30 PM",
    duration: "50m 00s",
    status: "Completed",
    icon: "check",
  },
  {
    id: 2,
    title: "Literature Essay Draft",
    subject: "Literature",
    time: "Yesterday, 10:00 AM",
    duration: "1h 15m",
    status: "In Progress",
    icon: "spark",
  },
  {
    id: 3,
    title: "Physics Lab Report",
    subject: "Physics",
    time: "Oct 24, 4:15 PM",
    duration: "45m 30s",
    status: "Completed",
    icon: "check",
  },
  {
    id: 4,
    title: "Computer Science Project",
    subject: "Computer Science",
    time: "Oct 22, 1:00 PM",
    duration: "2h 00m",
    status: "Paused",
    icon: "pause",
  },
];

export default function ProfilePage() {
  return (
    <AppLayout>
      <section className="profile-page">
        <div className="profile-container">
          <div className="profile-grid">
            <aside className="profile-sidebar">
              <div className="profile-card user-card">
                <div className="avatar-wrap">
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80"
                    alt="Profile avatar"
                    className="profile-avatar"
                  />
                  <button className="avatar-edit-btn" type="button">
                    ▣
                  </button>
                </div>

                <h2>Alex Morgan</h2>
                <p className="profile-email">alex.morgan@university.edu</p>

                <button className="edit-profile-btn" type="button">
                  ✎ Edit Profile
                </button>
              </div>

              <div className="profile-card settings-card">
                <h3>Account Settings</h3>

                <div className="settings-list">
                  <button className="settings-item" type="button">
                    <span className="settings-icon">🛡</span>
                    <span>Security</span>
                  </button>

                  <button className="settings-item" type="button">
                    <span className="settings-icon">🔑</span>
                    <span>Change Password</span>
                  </button>

                  <button className="settings-item" type="button">
                    <span className="settings-icon">🔔</span>
                    <span>Notifications</span>
                  </button>
                </div>

                <div className="settings-divider" />

                <button className="settings-item signout" type="button">
                  <span className="settings-icon">↪</span>
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>

            <main className="profile-main">
              <section className="insights-section">
                <h1>Study Insights</h1>

                <div className="insights-grid">
                  <div className="insight-card">
                    <div className="insight-top">
                      <div className="insight-icon purple">⏱</div>
                      <span className="insight-trend">↗ 12%</span>
                    </div>
                    <p className="insight-label">Total Time</p>
                    <h2>142h 30m</h2>
                  </div>

                  <div className="insight-card">
                    <div className="insight-top">
                      <div className="insight-icon blue">📘</div>
                    </div>
                    <p className="insight-label">Top Category</p>
                    <h2>Mathematics</h2>
                    <span className="insight-subtext">45% of total time</span>
                  </div>

                  <div className="insight-card">
                    <div className="insight-top">
                      <div className="insight-icon gray">🏷</div>
                    </div>
                    <p className="insight-label">Most Used Tags</p>

                    <div className="tag-pills">
                      <span>#midterm</span>
                      <span>#deepwork</span>
                      <span>#review</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="recent-card">
                <div className="recent-header">
                  <h2>Recent Sessions</h2>
                  <button className="view-all-link" type="button">
                    View All
                  </button>
                </div>

                <div className="recent-list">
                  {recentSessions.map((session) => (
                    <div key={session.id} className="recent-item">
                      <div className={`session-icon ${session.icon}`}>
                        {session.icon === "check" && "✓"}
                        {session.icon === "spark" && "✦"}
                        {session.icon === "pause" && "❚❚"}
                      </div>

                      <div className="recent-info">
                        <h3>{session.title}</h3>
                        <p>
                          {session.subject}
                          <span className="dot-sep">•</span>
                          {session.time}
                        </p>
                      </div>

                      <div className="recent-meta">
                        <div className="recent-duration">{session.duration}</div>
                        <span
                          className={`status-pill ${session.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {session.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </main>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}