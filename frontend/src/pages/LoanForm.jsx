import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function LoanForm() {
  const navigate = useNavigate();

  const initialFormData = {
    age: "",
    annual_income: "",
    monthly_expenses: "",
    employment_years: "",
    employment_type: "salaried",
    credit_score: "",
    existing_debt: "",
    loan_term_years: "",
    property_value: "",
    requested_loan_amount: "",
    repayment_history_score: ""
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const hasErrors = Object.values(fieldErrors).some((err) => err !== "");
  const validateField = (name, value) => {
    let error = "";

    if (name === "age") {
      if (value !== "" && (value < 18 || value > 100)) {
        error = "Age must be between 18 and 100.";
      }
    }

    if (name === "annual_income") {
      if (value !== "" && value <= 0) {
        error = "Annual income must be greater than 0.";
      }
    }

    if (name === "monthly_expenses") {
      if (value !== "" && value < 0) {
        error = "Monthly expenses cannot be negative.";
      }
    }

    if (name === "employment_years") {
      if (value !== "" && (value < 0 || value > 50)) {
        error = "Employment years must be between 0 and 50.";
      }
    }

    if (name === "credit_score") {
      if (value !== "" && (value < 300 || value > 900)) {
        error = "Credit score must be between 300 and 900.";
      }
    }

    if (name === "existing_debt") {
      if (value !== "" && value < 0) {
        error = "Existing debt cannot be negative.";
      }
    }

    if (name === "loan_term_years") {
      if (value !== "" && (value <= 0 || value > 40)) {
        error = "Loan term must be between 1 and 40 years.";
      }
    }

    if (name === "property_value") {
      if (value !== "" && value <= 0) {
        error = "Property value must be greater than 0.";
      }
    }

    if (name === "requested_loan_amount") {
      if (value !== "" && value <= 0) {
        error = "Requested loan amount must be greater than 0.";
      }
    }

    if (name === "repayment_history_score") {
      if (value !== "" && (value < 0 || value > 100)) {
        error = "Repayment history score must be between 0 and 100.";
      }
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    const numericFields = [
      "age",
      "annual_income",
      "monthly_expenses",
      "employment_years",
      "credit_score",
      "existing_debt",
      "loan_term_years",
      "property_value",
      "requested_loan_amount",
      "repayment_history_score"
    ];

    const processedValue = numericFields.includes(name)
      ? value === ""
        ? ""
        : Number(value)
      : value;

    const validationError = validateField(name, processedValue);

    setFieldErrors((prev) => ({
      ...prev,
      [name]: validationError
    }));
  };

  const handleFillSample = () => {
    setFormData({
      age: "30",
      annual_income: "1200000",
      monthly_expenses: "30000",
      employment_years: "6",
      employment_type: "salaried",
      credit_score: "760",
      existing_debt: "150000",
      loan_term_years: "15",
      property_value: "5000000",
      requested_loan_amount: "1800000",
      repayment_history_score: "82"
    });

    setFieldErrors({});
    setError("");
  };

  const handleResetForm = () => {
    setFormData(initialFormData);
    setFieldErrors({});
    setError("");
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.age || Number(formData.age) < 18 || Number(formData.age) > 100) {
      errors.age = "Age must be between 18 and 100.";
    }

    if (!formData.annual_income || Number(formData.annual_income) <= 0) {
      errors.annual_income = "Annual income must be greater than 0.";
    }

    if (formData.monthly_expenses === "" || Number(formData.monthly_expenses) < 0) {
      errors.monthly_expenses = "Monthly expenses cannot be negative.";
    }

    if (
      formData.employment_years === "" ||
      Number(formData.employment_years) < 0 ||
      Number(formData.employment_years) > 50
    ) {
      errors.employment_years = "Employment years must be between 0 and 50.";
    }

    if (
      !formData.credit_score ||
      Number(formData.credit_score) < 300 ||
      Number(formData.credit_score) > 900
    ) {
      errors.credit_score = "Credit score must be between 300 and 900.";
    }

    if (formData.existing_debt === "" || Number(formData.existing_debt) < 0) {
      errors.existing_debt = "Existing debt cannot be negative.";
    }

    if (
      !formData.loan_term_years ||
      Number(formData.loan_term_years) <= 0 ||
      Number(formData.loan_term_years) > 40
    ) {
      errors.loan_term_years = "Loan term must be between 1 and 40 years.";
    }

    if (!formData.property_value || Number(formData.property_value) <= 0) {
      errors.property_value = "Property value must be greater than 0.";
    }

    if (
      !formData.requested_loan_amount ||
      Number(formData.requested_loan_amount) <= 0
    ) {
      errors.requested_loan_amount =
        "Requested loan amount must be greater than 0.";
    }

    if (
      formData.repayment_history_score === "" ||
      Number(formData.repayment_history_score) < 0 ||
      Number(formData.repayment_history_score) > 100
    ) {
      errors.repayment_history_score =
        "Repayment history score must be between 0 and 100.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const isValid = validateForm();
    if (!isValid) return;

    setLoading(true);

    try {
      const payload = {
        age: Number(formData.age),
        annual_income: Number(formData.annual_income),
        monthly_expenses: Number(formData.monthly_expenses),
        employment_years: Number(formData.employment_years),
        employment_type: formData.employment_type,
        credit_score: Number(formData.credit_score),
        existing_debt: Number(formData.existing_debt),
        loan_term_years: Number(formData.loan_term_years),
        property_value: Number(formData.property_value),
        requested_loan_amount: Number(formData.requested_loan_amount),
        repayment_history_score: Number(formData.repayment_history_score)
      };

      const response =await axios.post(`${import.meta.env.VITE_API_URL}/api/predict`, payload);
      navigate("/result", {
        state: response.data.data
      });
    } catch (err) {
      console.error("Prediction request failed:", err);
      setError("Failed to fetch prediction. Please check backend and input values.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card" style={{ maxWidth: "980px", margin: "0 auto" }}>
        <h2 className="section-title">Loan Application Form</h2>

        <p className="info-text" style={{ marginBottom: "24px" }}>
          Enter the applicant’s financial and profile details below to predict
          loan eligibility, likely sanction amount, interest rate, and risk category.
        </p>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label">Age</label>
            <input
              type="number"
              name="age"
              placeholder="Enter applicant age"
              value={formData.age}
              onChange={handleChange}
              required
            />
            {fieldErrors.age && <p className="error-text">{fieldErrors.age}</p>}
          </div>

          <div className="form-field">
            <label className="form-label">Annual Income (INR)</label>
            <input
              type="number"
              name="annual_income"
              placeholder="Enter annual income"
              value={formData.annual_income}
              onChange={handleChange}
              required
            />
            {fieldErrors.annual_income && (
              <p className="error-text">{fieldErrors.annual_income}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Monthly Expenses (INR)</label>
            <input
              type="number"
              name="monthly_expenses"
              placeholder="Enter monthly expenses"
              value={formData.monthly_expenses}
              onChange={handleChange}
              required
            />
            {fieldErrors.monthly_expenses && (
              <p className="error-text">{fieldErrors.monthly_expenses}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Employment Years</label>
            <input
              type="number"
              name="employment_years"
              placeholder="Enter years of employment"
              value={formData.employment_years}
              onChange={handleChange}
              required
            />
            {fieldErrors.employment_years && (
              <p className="error-text">{fieldErrors.employment_years}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Employment Type</label>
            <select
              name="employment_type"
              value={formData.employment_type}
              onChange={handleChange}
              required
            >
              <option value="salaried">Salaried</option>
              <option value="self-employed">Self-employed</option>
              <option value="business">Business</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Credit Score</label>
            <input
              type="number"
              name="credit_score"
              placeholder="Enter credit score"
              value={formData.credit_score}
              onChange={handleChange}
              required
            />
            {fieldErrors.credit_score && (
              <p className="error-text">{fieldErrors.credit_score}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Existing Debt (INR)</label>
            <input
              type="number"
              name="existing_debt"
              placeholder="Enter existing debt"
              value={formData.existing_debt}
              onChange={handleChange}
              required
            />
            {fieldErrors.existing_debt && (
              <p className="error-text">{fieldErrors.existing_debt}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Loan Term (Years)</label>
            <input
              type="number"
              name="loan_term_years"
              placeholder="Enter loan term"
              value={formData.loan_term_years}
              onChange={handleChange}
              required
            />
            {fieldErrors.loan_term_years && (
              <p className="error-text">{fieldErrors.loan_term_years}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Property Value (INR)</label>
            <input
              type="number"
              name="property_value"
              placeholder="Enter property value"
              value={formData.property_value}
              onChange={handleChange}
              required
            />
            {fieldErrors.property_value && (
              <p className="error-text">{fieldErrors.property_value}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Requested Loan Amount (INR)</label>
            <input
              type="number"
              name="requested_loan_amount"
              placeholder="Enter requested loan amount"
              value={formData.requested_loan_amount}
              onChange={handleChange}
              required
            />
            {fieldErrors.requested_loan_amount && (
              <p className="error-text">{fieldErrors.requested_loan_amount}</p>
            )}
          </div>

          <div className="form-field" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label">Repayment History Score (0–100)</label>
            <input
              type="number"
              name="repayment_history_score"
              placeholder="Enter repayment history score"
              value={formData.repayment_history_score}
              onChange={handleChange}
              required
            />
            {fieldErrors.repayment_history_score && (
              <p className="error-text">{fieldErrors.repayment_history_score}</p>
            )}
          </div>

          <div className="actions-row" style={{ gridColumn: "1 / -1" }}>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleFillSample}
              disabled={loading}
            >
              Fill Sample Data
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={handleResetForm}
              disabled={loading}
            >
              Reset Form
            </button>
          </div>

          <div style={{ gridColumn: "1 / -1" }}>
          {hasErrors && (
  <p className="error-text">
    Please fix all errors before submitting the form.
  </p>
)}
          <button
              type="submit"
              className="primary-btn"
              disabled={loading || hasErrors}
              style={{
                width: "100%",
                opacity: loading || hasErrors ? 0.6 : 1,
                cursor: loading || hasErrors ? "not-allowed" : "pointer"
              }}
            >
              {loading ? "Checking eligibility..." : "Check Eligibility"}
            </button>
          </div>
        </form>

        {error && <div className="status-box status-error">{error}</div>}
      </div>
    </div>
  );
}

export default LoanForm;