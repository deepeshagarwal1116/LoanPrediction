import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { formatCurrency, formatPercentage } from "../utils/formatters";

function Home() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/stats`);
        setStats(response.data.data);
      } catch (err) {
        console.error("Failed to fetch stats:", err);
        setError("Could not load dashboard statistics.");
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="page-container">
      <div className="card hero-card">
        <h1 className="hero-title">
          Hybrid Loan Eligibility, Sanction Amount, and Interest Rate Prediction System
        </h1>

        <p className="hero-text">
          This system combines machine learning with rule-based financial analysis
          to predict loan approval status, eligible sanction amount, interest rate,
          and applicant risk level in a more realistic banking-style workflow.
        </p>

        <div
          style={{
            marginTop: "28px",
            display: "flex",
            justifyContent: "center",
            gap: "14px",
            flexWrap: "wrap"
          }}
        >
          <Link to="/apply" className="primary-btn">
            Apply for Loan Prediction
          </Link>

          <Link to="/history" className="secondary-btn">
            View Prediction History
          </Link>
        </div>
      </div>

      <h2 className="section-title">Dashboard Overview</h2>

      {error && <div className="status-box status-error">{error}</div>}

      {!stats ? (
        <div className="card">
          <div className="status-box status-loading">
            Loading dashboard statistics...
          </div>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Predictions</div>
            <div className="stat-value">{stats.totalPredictions}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Approved</div>
            <div className="stat-value">{stats.approvedCount}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Partially Approved</div>
            <div className="stat-value">{stats.partialCount}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Rejected</div>
            <div className="stat-value">{stats.rejectedCount}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Average Interest Rate</div>
            <div className="stat-value">
              {formatPercentage(stats.averageInterestRate)}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Average Eligible Amount</div>
            <div className="stat-value">
              {formatCurrency(stats.averageEligibleAmount)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;