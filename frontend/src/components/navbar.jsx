import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-wrapper">
        <h2 className="navbar-logo">Hybrid Loan System</h2>

        <div className="navbar-links">
          <Link
            to="/"
            className={`nav-link ${isActive("/") ? "active-link" : ""}`}
          >
            Home
          </Link>

          <Link
            to="/apply"
            className={`nav-link ${isActive("/apply") ? "active-link" : ""}`}
          >
            Apply
          </Link>

          <Link
            to="/history"
            className={`nav-link ${isActive("/history") ? "active-link" : ""}`}
          >
            History
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;