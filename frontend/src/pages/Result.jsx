import { useLocation, Link } from "react-router-dom";
import {
  formatCurrency,
  formatPercentage,
  formatNumber
} from "../utils/formatters";
import { useRef, useState } from "react";

function Result() {
  const location = useLocation();
  const result = location.state;
  const [copied, setCopied] = useState(false);
  const resultRef = useRef();

  if (!result) {
    return (
      <div className="page-container">
        <div className="card" style={{ maxWidth: "900px", margin: "0 auto" }}>
          <h2 className="section-title">No Prediction Data Found</h2>
          <div className="status-box status-empty">
            Please submit the loan application form first to see results here.
          </div>
          <div style={{ marginTop: "20px" }}>
            <Link to="/apply" className="primary-btn">
              Go to Apply Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const prediction = result.predictionResult || result;

  const getBadgeClass = (status) => {
    if (status === "Approved") return "badge badge-approved";
    if (status === "Partially Approved") return "badge badge-partial";
    return "badge badge-rejected";
  };

  const handleCopy = () => {
    if (!resultRef.current) return;
    const text = resultRef.current.innerText;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="page-container result-animate">
      <h2 className="section-title">Prediction Result</h2>

      <div className="card" style={{ maxWidth: "980px", margin: "0 auto 22px" }} ref={resultRef}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "18px",
            flexWrap: "wrap",
            marginBottom: "18px"
          }}
        >
          <div>
            <span className={getBadgeClass(prediction.approval_status)}>
              {prediction.approval_status}
            </span>
            <h3 style={{ fontSize: "1.7rem", marginTop: "6px", marginBottom: "8px" }}>
              {formatCurrency(prediction.eligible_amount)}
            </h3>
            <div style={{ marginTop: "10px" }}>
              <p className="info-text">
                <strong>Requested Amount:</strong>{" "}
                {formatCurrency(result.applicantData?.requested_loan_amount)}
              </p>
              <p className="info-text">
                <strong>Recommended Amount:</strong>{" "}
                {formatCurrency(prediction.eligible_amount)}
              </p>
              <p className="info-text">
                <strong>Difference:</strong>{" "}
                {formatCurrency(
                  prediction.eligible_amount -
                  (result.applicantData?.requested_loan_amount || 0)
                )}
              </p>
            </div>
            <p className="info-text" style={{ marginTop: "6px" }}>
              {prediction.eligible_amount >= result.applicantData?.requested_loan_amount
                ? "The requested loan amount is within eligible limits."
                : "Requested amount exceeds eligibility. Recommended lower sanction based on financial profile."}
            </p>
            <button className="copy-btn" onClick={handleCopy} type="button">
              Copy Result
            </button>
            {copied && <span className="copy-tooltip">Copied!</span>}
          </div>

          <div style={{ minWidth: "220px" }}>
            <p className="result-highlight">
              <strong>Interest Rate:</strong>{" "}
              {formatPercentage(prediction.interest_rate)} p.a.
            </p>
            <p className="result-highlight">
              <strong>Risk Score:</strong> {formatNumber(prediction.risk_score)}
            </p>
            <p className="result-highlight">
              <strong>Risk Category:</strong> {prediction.risk_category}
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ maxWidth: "980px", margin: "0 auto 22px" }}>
        <h3 style={{ marginBottom: "16px" }}>Derived Metrics</h3>
        <div className="meta-grid">
          <div className="meta-item">
            <div className="meta-label">Monthly Income</div>
            <div className="meta-value">
              {formatCurrency(prediction.derived_metrics?.monthly_income)}
            </div>
          </div>
          <div className="meta-item">
            <div className="meta-label">Disposable Income</div>
            <div className="meta-value">
              {formatCurrency(prediction.derived_metrics?.disposable_income)}
            </div>
          </div>
          <div className="meta-item">
            <div className="meta-label">Debt-to-Income Ratio (DTI)</div>
            <div className="meta-value">
              {formatNumber(prediction.derived_metrics?.dti)}
            </div>
          </div>
          <div className="meta-item">
            <div className="meta-label">Loan-to-Income Ratio (LTI)</div>
            <div className="meta-value">
              {formatNumber(prediction.derived_metrics?.lti)}
            </div>
          </div>
          <div className="meta-item">
            <div className="meta-label">Loan-to-Value Ratio (LTV)</div>
            <div className="meta-value">
              {formatNumber(prediction.derived_metrics?.ltv)}
            </div>
          </div>
          <div className="meta-item">
            <div className="meta-label">Decision Summary</div>
            <div className="meta-value">{prediction.risk_category}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ maxWidth: "980px", margin: "0 auto 22px" }}>
        <h3 style={{ marginBottom: "14px" }}>Reasons</h3>
        <p className="info-text" style={{ marginBottom: "10px" }}>
          These factors influenced the system’s final recommendation.
        </p>
        <ul className="list">
          {(prediction.reasons || []).map((reason, index) => (
            <li key={index} style={{ marginBottom: "8px" }}>
              {reason}
            </li>
          ))}
        </ul>
      </div>

      <div
        style={{
          maxWidth: "980px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "flex-start"
        }}
      >
        <Link to="/apply" className="primary-btn">
          Try Another Prediction
        </Link>
      </div>
    </div>
  );
}

export default Result;