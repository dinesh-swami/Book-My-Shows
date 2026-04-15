import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/use-auth.js";

export function Layout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    navigate("/auth");
  }

  return (
    <div className="shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">BMT</span>
          <div>
            <p>Book My Ticket</p>
            <span>Secure seat booking with role-based access</span>
          </div>
        </Link>

        <nav className="nav">
          <NavLink to="/">Home</NavLink>
          {user?.role === "admin" ? <NavLink to="/admin">Admin Panel</NavLink> : null}
          {user ? (
            <button className="ghost-button" type="button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <NavLink to="/auth">Login</NavLink>
          )}
        </nav>
      </header>

      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
