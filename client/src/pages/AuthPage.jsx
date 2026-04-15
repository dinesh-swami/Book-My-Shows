import { useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { AuthForm } from "../components/AuthForm.jsx";
import { useAuth } from "../hooks/use-auth.js";

export function AuthPage() {
  const location = useLocation();
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = useMemo(() => location.state?.from ?? "/", [location.state]);

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(form) {
    setPending(true);
    setError("");

    try {
      if (mode === "login") {
        await login(form);
      } else {
        await register(form);
      }
    } catch (authError) {
      setError(authError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-copy">
        <p className="eyebrow">Backend Ninja track</p>
        <h1>Secure login, role-based panels, and conflict-safe seat booking.</h1>
        <p>
          Login is required to book your seat.Please sign in to your account to proceed with the booking.
          This ensures a secure and seamless booking experience.
        </p>

        <div className="auth-switch">
          <button
            className={mode === "login" ? "tab active" : "tab"}
            type="button"
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            className={mode === "register" ? "tab active" : "tab"}
            type="button"
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        <div className="helper-block">
          <strong>Seeded admin login</strong>
          <span>
            {/* <code>admin@Example.local</code> / <code>Admin@123</code> */}
          </span>
        </div>

        <Link className="ghost-link" to="/" style={{ marginTop: "15px" }}>
          Back to booking overview
        </Link>
      </div>

      <div className="auth-card-wrap">
        {error ? <div className="feedback error">{error}</div> : null}
        <AuthForm mode={mode} onSubmit={handleSubmit} pending={pending} />
      </div>
    </section>
  );
}
