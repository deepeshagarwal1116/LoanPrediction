from predict_utils import predict_loan

sample_input = {
    "age": 30,
    "annual_income": 1200000,
    "monthly_expenses": 30000,
    "employment_years": 6,
    "employment_type": "salaried",
    "credit_score": 760,
    "existing_debt": 150000,
    "loan_term_years": 15,
    "property_value": 5000000,
    "requested_loan_amount": 1800000,
    "repayment_history_score": 82
}

result = predict_loan(sample_input)

print("Prediction Result:")
for key, value in result.items():
    print(f"{key}: {value}")