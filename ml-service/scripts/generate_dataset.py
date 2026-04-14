import os
import random
import numpy as np
import pandas as pd

# Reproducibility
random.seed(42)
np.random.seed(42)


def clamp(value, low, high):
    return max(low, min(value, high))


def get_risk_category(risk_score):
    if risk_score >= 70:
        return "Low Risk"
    elif risk_score >= 45:
        return "Medium Risk"
    else:
        return "High Risk"


def generate_row():
    # ----------------------------
    # 1. Raw applicant features
    # ----------------------------
    age = random.randint(21, 60)

    annual_income = random.randint(250000, 3000000)  # ₹2.5L to ₹30L
    monthly_income = annual_income / 12

    monthly_expenses = random.randint(8000, min(150000, int(monthly_income * 0.8)))
    employment_years = random.randint(0, 35)
    employment_type = random.choice(["salaried", "self-employed", "business"])

    credit_score = random.randint(300, 900)
    existing_debt = random.randint(0, 2000000)

    loan_term_years = random.randint(1, 30)
    property_value = random.randint(500000, 15000000)  # ₹5L to ₹1.5Cr
    requested_loan_amount = random.randint(50000, min(12000000, property_value))

    repayment_history_score = random.randint(0, 100)

    # ----------------------------
    # 2. Derived financial features
    # ----------------------------
    disposable_income = monthly_income - monthly_expenses
    dti = existing_debt / annual_income if annual_income > 0 else 1
    lti = requested_loan_amount / annual_income if annual_income > 0 else 10
    ltv = requested_loan_amount / property_value if property_value > 0 else 1

    # ----------------------------
    # 3. Risk score components
    # Higher score = safer applicant
    # ----------------------------
    credit_component = clamp((credit_score - 300) / 600, 0, 1)
    repayment_component = clamp(repayment_history_score / 100, 0, 1)
    dti_component = clamp(1 - (dti / 0.7), 0, 1)
    ltv_component = clamp(1 - (ltv / 1.0), 0, 1)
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

    risk_score = round(risk_score, 2)
    risk_category = get_risk_category(risk_score)

    # ----------------------------
    # 4. Hard rejection rules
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
    # 5. Approved amount logic
    # ----------------------------
    # Income-based multiplier depends on risk
    if risk_score >= 70:
        income_multiplier = random.uniform(4.5, 6.0)
    elif risk_score >= 45:
        income_multiplier = random.uniform(3.0, 4.5)
    else:
        income_multiplier = random.uniform(1.0, 2.5)

    income_limit = annual_income * income_multiplier
    property_limit = property_value * 0.80
    affordability_limit = disposable_income * 12 * loan_term_years * 0.55

    approved_amount = min(income_limit, property_limit, affordability_limit)

    # Additional reductions for weaker cases
    if credit_score < 650:
        approved_amount *= 0.85
    if dti > 0.45:
        approved_amount *= 0.80
    if repayment_history_score < 50:
        approved_amount *= 0.85
    if employment_years < 2:
        approved_amount *= 0.90

    approved_amount = max(0, round(approved_amount, 2))

    # ----------------------------
    # 6. Interest rate logic
    # ----------------------------
    interest_rate = 8.5

    # Credit score adjustment
    if credit_score >= 800:
        interest_rate += 0.0
    elif credit_score >= 750:
        interest_rate += 0.5
    elif credit_score >= 700:
        interest_rate += 1.0
    elif credit_score >= 650:
        interest_rate += 2.0
    elif credit_score >= 600:
        interest_rate += 3.0
    else:
        interest_rate += 4.5

    # DTI adjustment
    if dti > 0.50:
        interest_rate += 1.5
    elif dti > 0.35:
        interest_rate += 0.8

    # Repayment history adjustment
    if repayment_history_score < 40:
        interest_rate += 1.5
    elif repayment_history_score < 60:
        interest_rate += 0.8

    # Employment type adjustment
    if employment_type == "self-employed":
        interest_rate += 0.4
    elif employment_type == "business":
        interest_rate += 0.6

    interest_rate = round(clamp(interest_rate, 8.0, 16.0), 2)

    # ----------------------------
    # 7. Final loan status
    # ----------------------------
    if hard_reject:
        loan_status = "Rejected"
        approved_amount = 0
    elif approved_amount >= requested_loan_amount:
        loan_status = "Approved"
    elif approved_amount >= 0.35 * requested_loan_amount:
        loan_status = "Partially Approved"
    else:
        loan_status = "Rejected"
        approved_amount = 0

    return {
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
        "monthly_income": round(monthly_income, 2),
        "disposable_income": round(disposable_income, 2),
        "dti": round(dti, 4),
        "lti": round(lti, 4),
        "ltv": round(ltv, 4),
        "risk_score": risk_score,
        "risk_category": risk_category,
        "approved_amount": approved_amount,
        "interest_rate": interest_rate,
        "loan_status": loan_status
    }


def generate_dataset(num_rows=100000):
    rows = [generate_row() for _ in range(num_rows)]
    return pd.DataFrame(rows)


if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)

    df = generate_dataset(100000)
    output_path = os.path.join("ml-service/data", "loan_dataset.csv")
    df.to_csv(output_path, index=False)

    print(f"Dataset saved to: {output_path}")
    print(df.head())
    print("\nLoan status distribution:")
    print(df["loan_status"].value_counts())