import { useState } from "react";
import AuthLayout from "../layouts/AuthLayout";
import { signIn, signUp } from "../lib/auth";

export default function AuthPage() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  const handleLogin = async () => {
    try {
      const data = await signIn(loginEmail, loginPassword);
      console.log("Login success:", data);
      alert("登录成功");
    } catch (error) {
      console.error("Login error:", error);
      alert("登录失败");
    }
  };

  const handleRegister = async () => {
    try {
      const data = await signUp(registerEmail, registerPassword);
      console.log("Register success:", data);
      alert("注册成功");
    } catch (error) {
      console.error("Register error:", error);
      alert("注册失败");
    }
  };

  return (
    <AuthLayout>
      <section className="auth-page">
        <div className="auth-shell">
          <div className="auth-left-panel">
            <div className="auth-brand">
              <div className="auth-brand-icon">⬢</div>
              <span>StudySession</span>
            </div>

            <div className="auth-hero">
              <h1>Master your study flow.</h1>
              <p>
                Track time, manage tasks, and visualize your learning journey in
                one unified workspace.
              </p>
            </div>

            <div className="auth-progress-card">
              <div className="auth-progress-top">
                <div>
                  <p className="progress-label">Weekly Progress</p>
                  <h2>34h 15m</h2>
                </div>
                <span className="progress-badge">+12h</span>
              </div>

              <div className="progress-bar">
                <div className="progress-bar-fill" />
              </div>

              <div className="progress-footer">
                <div className="avatar-group">
                  <span className="mini-avatar avatar-1" />
                  <span className="mini-avatar avatar-2" />
                  <span className="mini-avatar avatar-3" />
                  <span className="mini-avatar avatar-more">+2k</span>
                </div>
                <span className="active-students-text">Active students</span>
              </div>
            </div>
          </div>

          <div className="auth-right-panel">
            <div className="auth-form-wrap">
              <div className="auth-tabs">
                <button
                  type="button"
                  className={tab === "login" ? "active" : ""}
                  onClick={() => setTab("login")}
                >
                  Log In
                </button>
                <button
                  type="button"
                  className={tab === "register" ? "active" : ""}
                  onClick={() => setTab("register")}
                >
                  Register
                </button>
              </div>

              {tab === "login" ? (
                <div className="auth-form-panel">
                  <div className="auth-heading">
                    <h2>Welcome back</h2>
                    <p>Enter your details to access your dashboard.</p>
                  </div>

                  <div className="auth-form">
                    <div className="auth-field">
                      <label>Email address</label>
                      <div className="input-shell">
                        <span className="input-icon">✉</span>
                        <input
                          type="email"
                          placeholder="name@example.com"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <div className="label-row">
                        <label>Password</label>
                        <button type="button" className="text-link">
                          Forgot password?
                        </button>
                      </div>

                      <div className="input-shell">
                        <span className="input-icon">◌</span>
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                        />
                        <span className="input-icon right">◉</span>
                      </div>
                    </div>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Remember me for 30 days</span>
                    </label>

                    <button
                      type="button"
                      className="auth-submit-btn"
                      onClick={handleLogin}
                    >
                      Sign In
                    </button>

                    <div className="auth-divider">
                      <span>OR CONTINUE WITH</span>
                    </div>

                    <div className="social-row">
                      <button type="button" className="social-btn">
                        <span className="social-icon google">G</span>
                        Google
                      </button>
                      <button type="button" className="social-btn">
                        <span className="social-icon github">◔</span>
                        GitHub
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="auth-form-panel">
                  <div className="auth-heading">
                    <h2>Create account</h2>
                    <p>Sign up to start organizing your study sessions.</p>
                  </div>

                  <div className="auth-form">
                    <div className="auth-field">
                      <label>Full name</label>
                      <div className="input-shell">
                        <span className="input-icon">◯</span>
                        <input
                          type="text"
                          placeholder="Alex Morgan"
                          value={registerName}
                          onChange={(e) => setRegisterName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <label>Email address</label>
                      <div className="input-shell">
                        <span className="input-icon">✉</span>
                        <input
                          type="email"
                          placeholder="name@example.com"
                          value={registerEmail}
                          onChange={(e) => setRegisterEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <label>Password</label>
                      <div className="input-shell">
                        <span className="input-icon">◌</span>
                        <input
                          type="password"
                          placeholder="Create a password"
                          value={registerPassword}
                          onChange={(e) => setRegisterPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      className="auth-submit-btn"
                      onClick={handleRegister}
                    >
                      Create Account
                    </button>

                    <div className="auth-divider">
                      <span>OR CONTINUE WITH</span>
                    </div>

                    <div className="social-row">
                      <button type="button" className="social-btn">
                        <span className="social-icon google">G</span>
                        Google
                      </button>
                      <button type="button" className="social-btn">
                        <span className="social-icon github">◔</span>
                        GitHub
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </AuthLayout>
  );
}