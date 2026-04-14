import os
import joblib
import pandas as pd


# ----------------------------
# Path setup
# ----------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

APPROVAL_MODEL_PATH = os.path.join(MODELS_DIR, "approval_model.joblib")
AMOUNT_MODEL_PATH = os.path.join(MODELS_DIR, "amount_model.joblib")
RATE_MODEL_PATH = os.path.join(MODELS_DIR, "rate_model.joblib")


# ----------------------------
# Load models once
# ----------------------------
approval_model = joblib.load(APPROVAL_MODEL_PATH)
amount_model = joblib.load(AMOUNT_MODEL_PATH)
rate_model = joblib.load(RATE_MODEL_PATH)


# ----------------------------
# Helper functions
# ----------------------------
def clamp(value, low, high):
    return max(low, min(value, high))


def get_risk_category(risk_score):
    if risk_score >= 70:
        return "Low Risk"
    elif risk_score >= 45:
        return "Medium Risk"
    else:
        return "High Risk"


def calculate_risk_score(
    credit_score,
    repayment_history_score,
    dti,
    ltv,
    employment_years,
    disposable_income
):
    credit_component = clamp((credit_score - 300) / 600, 0, 1)
    repayment_component = clamp(repayment_history_score / 100, 0, 1)
    dti_component = clamp(1 - (dti / 0.7), 0, 1)
    ltv_component = clamp(1 - ltv, 0, 1)
    employment_component = clamp(employment_years / 10, 0, 1)
    income_component = clamp(disposable_income / 100000, 0, 1)

    risk_score = (
        credit_component * 0.30 +
        repayment_component * 0.20 +
        dti_component * 0.20 +
        employment_component * 0.10 +
        ltv_component * 0.10 +
        income_component * 0.10
    ) * 100

    return round(risk_score, 2)


def generate_reasons(data, hard_reject=False):
    reasons = []

    if hard_reject:
        reasons.append("Application failed mandatory policy checks")

    if data["credit_score"] < 600:
        reasons.append("Low credit score")
    elif data["credit_score"] < 700:
        reasons.append("Moderate credit score")
    else:
        reasons.append("Good credit score")

    if data["dti"] > 0.50:
        reasons.append("High debt-to-income ratio")
    elif data["dti"] > 0.35:
        reasons.append("Moderate debt obligations")
    else:
        reasons.append("Manageable debt obligations")

    if data["ltv"] > 0.80:
        reasons.append("Requested loan is high relative to property value")

    if data["repayment_history_score"] < 50:
        reasons.append("Weak repayment history")
    elif data["repayment_history_score"] >= 75:
        reasons.append("Strong repayment history")

    if data["employment_years"] < 2:
        reasons.append("Limited employment stability")
    elif data["employment_years"] >= 5:
        reasons.append("Stable employment profile")

    if data["disposable_income"] <= 20000:
        reasons.append("Low disposable income")
    elif data["disposable_income"] >= 50000:
        reasons.append("Healthy disposable income")

    return reasons


# ----------------------------
# Main prediction function
# ----------------------------
def predict_loan(data: dict):
    """
    Expected input keys:
    age
    annual_income
    monthly_expenses
    employment_years
    employment_type
    credit_score
    existing_debt
    loan_term_years
    property_value
    requested_loan_amount
    repayment_history_score
    """

    # ----------------------------
    # 1. Extract input
    # ----------------------------
    age = int(data["age"])
    annual_income = float(data["annual_income"])
    monthly_expenses = float(data["monthly_expenses"])
    employment_years = float(data["employment_years"])
    employment_type = str(data["employment_type"])
    credit_score = float(data["credit_score"])
    existing_debt = float(data["existing_debt"])
    loan_term_years = float(data["loan_term_years"])
    property_value = float(data["property_value"])
    requested_loan_amount = float(data["requested_loan_amount"])
    repayment_history_score = float(data["repayment_history_score"])

    # ----------------------------
    # 2. Derived features
    # ----------------------------
    monthly_income = annual_income / 12
    disposable_income = monthly_income - monthly_expenses
    dti = existing_debt / annual_income if annual_income > 0 else 1
    lti = requested_loan_amount / annual_income if annual_income > 0 else 10
    ltv = requested_loan_amount / property_value if property_value > 0 else 1

    risk_score = calculate_risk_score(
        credit_score=credit_score,
        repayment_history_score=repayment_history_score,
        dti=dti,
        ltv=ltv,
        employment_years=employment_years,
        disposable_income=disposable_income
    )

    risk_category = get_risk_category(risk_score)

    # ----------------------------
    # 3. Hard business rules
    # ----------------------------
    hard_reject = False

    if age < 21 or age > 60:
        hard_reject = True
    if credit_score < 550:
        hard_reject = True
    if disposable_income <= 0:
        hard_reject = True
    if dti > 0.65:
        hard_reject = True
    if ltv > 0.90:
        hard_reject = True

    # ----------------------------
    # 4. Prepare model input
    # ----------------------------
    input_df = pd.DataFrame([{
        "age": age,
        "annual_income": annual_income,
        "monthly_expenses": monthly_expenses,
        "employment_years": employment_years,
        "employment_type": employment_type,
        "credit_score": credit_score,
        "existing_debt": existing_debt,
        "loan_term_years": loan_term_years,
        "property_value": property_value,
        "requested_loan_amount": requested_loan_amount,
        "repayment_history_score": repayment_history_score,
        "monthly_income": monthly_income,
        "disposable_income": disposable_income,
        "dti": round(dti, 4),
        "lti": round(lti, 4),
        "ltv": round(ltv, 4),
        "risk_score": risk_score
    }])

    # ----------------------------
    # 5. Model predictions
    # ----------------------------
    eligible_prediction = int(approval_model.predict(input_df)[0])
    predicted_amount = float(amount_model.predict(input_df)[0])
    predicted_rate = float(rate_model.predict(input_df)[0])

    predicted_amount = max(0, round(predicted_amount, 2))
    predicted_rate = round(clamp(predicted_rate, 8.0, 16.0), 2)

    # ----------------------------
    # 6. Safe caps using rules
    # ----------------------------
    property_limit = property_value * 0.80
    affordability_limit = max(0, disposable_income * 12 * loan_term_years * 0.55)

    if risk_score >= 70:
        income_multiplier = 5.5
    elif risk_score >= 45:
        income_multiplier = 4.0
    else:
        income_multiplier = 2.0

    income_limit = annual_income * income_multiplier

    final_cap_amount = min(property_limit, affordability_limit, income_limit)
    final_approved_amount = min(predicted_amount, final_cap_amount)
    final_approved_amount = max(0, round(final_approved_amount, 2))

    # ----------------------------
    # 7. Final status decision
    # ----------------------------
    if hard_reject or eligible_prediction == 0:
        approval_status = "Rejected"
        final_approved_amount = 0
    elif final_approved_amount >= requested_loan_amount:
        approval_status = "Approved"
    elif final_approved_amount >= 0.35 * requested_loan_amount:
        approval_status = "Partially Approved"
    else:
        approval_status = "Rejected"
        final_approved_amount = 0

    # ----------------------------
    # 8. Explanation
    # ----------------------------
    reason_input = {
        "credit_score": credit_score,
        "dti": dti,
        "ltv": ltv,
        "repayment_history_score": repayment_history_score,
        "employment_years": employment_years,
        "disposable_income": disposable_income
    }

    reasons = generate_reasons(reason_input, hard_reject=hard_reject)

    # ----------------------------
    # 9. Final response
    # ----------------------------
    result = {
        "approval_status": approval_status,
        "eligible_amount": final_approved_amount,
        "interest_rate": predicted_rate,
        "risk_score": risk_score,
        "risk_category": risk_category,
        "derived_metrics": {
            "monthly_income": round(monthly_income, 2),
            "disposable_income": round(disposable_income, 2),
            "dti": round(dti, 4),
            "lti": round(lti, 4),
            "ltv": round(ltv, 4)
        },
        "reasons": reasons
    }

    return result