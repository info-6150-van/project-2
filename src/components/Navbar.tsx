import { Link, useLocation } from "react-router-dom";

const navItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Create Session", to: "/session/create" },
  { label: "Session Room", to: "/session/1" },
  { label: "Edit Session", to: "/session/1/edit" },
  { label: "Profile", to: "/profile" },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/dashboard" className="navbar__brand">
          <div className="navbar__logo">✦</div>
          <span>StudySession</span>
        </Link>

        <nav className="navbar__nav">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`navbar__link ${isActive ? "is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="navbar__actions">
          <button className="navbar__iconBtn" aria-label="Notifications">
            🔔
          </button>
          <div className="navbar__avatar">L</div>
        </div>
      </div>
    </header>
  );
}