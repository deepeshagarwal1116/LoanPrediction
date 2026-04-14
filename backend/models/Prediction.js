const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    applicantData: {
      age: { type: Number, required: true },
      annual_income: { type: Number, required: true },
      monthly_expenses: { type: Number, required: true },
      employment_years: { type: Number, required: true },
      employment_type: { type: String, required: true },
      credit_score: { type: Number, required: true },
      existing_debt: { type: Number, required: true },
      loan_term_years: { type: Number, required: true },
      property_value: { type: Number, required: true },
      requested_loan_amount: { type: Number, required: true },
      repayment_history_score: { type: Number, required: true }
    },
    predictionResult: {
      approval_status: { type: String, required: true },
      eligible_amount: { type: Number, required: true },
      interest_rate: { type: Number, required: true },
      risk_score: { type: Number, required: true },
      risk_category: { type: String, required: true },
      derived_metrics: {
        monthly_income: Number,
        disposable_income: Number,
        dti: Number,
        lti: Number,
        ltv: Number
      },
      reasons: [String]
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Prediction", predictionSchema);