import { useEffect, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import { supabase } from "../lib/supabase";
import { getSessions, type StudySession } from "../lib/sessions";

export default function ProfilePage() {
  const [userEmail, setUserEmail] = useState("");
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        setUserEmail(user?.email || "");

        const sessionData = await getSessions();
        setSessions(sessionData);
      } catch (error) {
        console.error("Profile load error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const totalMinutes = sessions.reduce(
    (sum, session) => sum + session.duration,
    0
  );

  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const categoryMap = sessions.reduce<Record<string, number>>((acc, session) => {
    acc[session.category] = (acc[session.category] || 0) + session.duration;
    return acc;
  }, {});

  const topCategory =
    Object.entries(categoryMap).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";

  const allTags = sessions.flatMap((session) => session.tags || []);
  const tagCounts = allTags.reduce<Record<string, number>>((acc, tag) => {
    acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {});

  const mostUsedTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tag]) => tag);

  const displayName = userEmail ? userEmail.split("@")[0] : "User";

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/auth";
  };

  if (loading) {
    return (
      <AppLayout>
        <section className="profile-page">
          <div className="profile-container">
            <p>Loading profile...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <section className="profile-page">
        <div className="profile-container">
          <div className="profile-grid">
            <aside className="profile-sidebar">
              <div className="profile-card user-card">
                <div className="avatar-wrap">
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${displayName}`}
                    alt="Profile avatar"
                    className="profile-avatar"
                  />
                  <button className="avatar-edit-btn" type="button">
                    ▣
                  </button>
                </div>

                <h2>{displayName}</h2>
                <p className="profile-email">{userEmail}</p>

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

                <button
                  className="settings-item signout"
                  type="button"
                  onClick={handleSignOut}
                >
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
                    <h2>
                      {totalHours}h {remainingMinutes}m
                    </h2>
                  </div>

                  <div className="insight-card">
                    <div className="insight-top">
                      <div className="insight-icon blue">📘</div>
                    </div>
                    <p className="insight-label">Top Category</p>
                    <h2>{topCategory}</h2>
                    <span className="insight-subtext">
                      Based on your session duration
                    </span>
                  </div>

                  <div className="insight-card">
                    <div className="insight-top">
                      <div className="insight-icon gray">🏷</div>
                    </div>
                    <p className="insight-label">Most Used Tags</p>

                    <div className="tag-pills">
                      {mostUsedTags.length === 0 ? (
                        <span>No tags yet</span>
                      ) : (
                        mostUsedTags.map((tag) => (
                          <span key={tag}>
                            #{tag.replace(/^#/, "")}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <section className="recent-card">
                <div className="recent-header">
                  <h2>Recent Sessions</h2>
                  <button
                    className="view-all-link"
                    type="button"
                    onClick={() => {
                      window.location.href = "/dashboard";
                    }}
                  >
                    View All
                  </button>
                </div>

                <div className="recent-list">
                  {sessions.length === 0 ? (
                    <p>No recent sessions yet.</p>
                  ) : (
                    sessions.slice(0, 5).map((session) => (
                      <div key={session.id} className="recent-item">
                        <div className={`session-icon ${session.status}`}>
                          {session.status === "completed" && "✓"}
                          {session.status === "in_progress" && "✦"}
                          {session.status === "planned" && "○"}
                        </div>

                        <div className="recent-info">
                          <h3>{session.title}</h3>
                          <p>
                            {session.category}
                            <span className="dot-sep">•</span>
                            {new Date(session.created_at).toLocaleString()}
                          </p>
                        </div>

                        <div className="recent-meta">
                          <div className="recent-duration">
                            {Math.floor(session.duration / 60)}h{" "}
                            {session.duration % 60}m
                          </div>
                          <span
                            className={`status-pill ${session.status
                              .toLowerCase()
                              .replace("_", "-")}`}
                          >
                            {session.status.replace("_", " ").toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </main>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}