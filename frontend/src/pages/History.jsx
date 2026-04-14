import { useEffect, useState } from "react";
import axios from "axios";
import { formatCurrency, formatPercentage } from "../utils/formatters";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/history`);
        setHistory(response.data.data || []);
      } catch (err) {
        console.error("Failed to fetch history:", err);
        setError("Failed to load prediction history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getBadgeClass = (status) => {
    if (status === "Approved") return "badge badge-approved";
    if (status === "Partially Approved") return "badge badge-partial";
    return "badge badge-rejected";
  };

  const formatDateTime = (value) => {
    if (!value) return "N/A";
    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  // Sorting and filtering logic
  let filteredHistory = history.filter((item) => {
    const applicant = item.applicantData || {};
    const prediction = item.predictionResult || {};
    return (
      (!filter ||
        (applicant.employment_type && applicant.employment_type.toLowerCase().includes(filter.toLowerCase())) ||
        (prediction.approval_status && prediction.approval_status.toLowerCase().includes(filter.toLowerCase()))
      )
    );
  });

  filteredHistory.sort((a, b) => {
    if (sortBy === "date-desc") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === "date-asc") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else if (sortBy === "amount-desc") {
      return (b.predictionResult?.eligible_amount || 0) - (a.predictionResult?.eligible_amount || 0);
    } else if (sortBy === "amount-asc") {
      return (a.predictionResult?.eligible_amount || 0) - (b.predictionResult?.eligible_amount || 0);
    }
    return 0;
  });

  if (loading) {
    return (
      <div className="page-container">
        <h2 className="section-title">Prediction History</h2>
        <div className="card">
          <div className="status-box status-loading">
            Loading prediction history...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <h2 className="section-title">Prediction History</h2>
        <div className="card">
          <div className="status-box status-error">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h2 className="section-title">Prediction History</h2>
      <div className="history-sort-bar">
        <input
          type="text"
          placeholder="Filter by status or employment type..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>
      {filteredHistory.length === 0 ? (
        <div className="card">
          <div className="status-box status-empty">
            No prediction history found yet.
          </div>
        </div>
      ) : (
        filteredHistory.map((item) => {
          const prediction = item.predictionResult || {};
          const applicant = item.applicantData || {};
          return (
            <div
              key={item._id}
              className="card history-card-row"
              style={{ maxWidth: "980px", margin: "0 auto 22px" }}
              tabIndex={0}
            >
              <div className="history-top">
                <span className={getBadgeClass(prediction.approval_status)}>
                  {prediction.approval_status || "Unknown Status"}
                </span>
                <div className="history-date">
                  {formatDateTime(item.createdAt)}
                </div>
              </div>
              <div className="meta-grid" style={{ marginBottom: "18px" }}>
                <div className="meta-item">
                  <div className="meta-label">Eligible Amount</div>
                  <div className="meta-value">
                    {formatCurrency(prediction.eligible_amount)}
                  </div>
                </div>
                <div className="meta-item">
                  <div className="meta-label">Interest Rate</div>
                  <div className="meta-value">
                    {formatPercentage(prediction.interest_rate)} p.a.
                  </div>
                </div>
                <div className="meta-item">
                  <div className="meta-label">Risk Category</div>
                  <div className="meta-value">
                    {prediction.risk_category || "N/A"}
                  </div>
                </div>
                <div className="meta-item">
                  <div className="meta-label">Requested Loan</div>
                  <div className="meta-value">
                    {formatCurrency(applicant.requested_loan_amount)}
                  </div>
                </div>
                <div className="meta-item">
                  <div className="meta-label">Annual Income</div>
                  <div className="meta-value">
                    {formatCurrency(applicant.annual_income)}
                  </div>
                </div>
                <div className="meta-item">
                  <div className="meta-label">Employment Type</div>
                  <div className="meta-value">
                    {applicant.employment_type || "N/A"}
                  </div>
                </div>
              </div>
              <div>
                <h3 style={{ marginBottom: "10px" }}>Reasons</h3>
                <ul className="list">
                  {(prediction.reasons || []).map((reason, index) => (
                    <li key={index} style={{ marginBottom: "8px" }}>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default History;