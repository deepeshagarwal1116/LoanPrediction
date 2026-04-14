from typing import Literal
from fastapi import FastAPI
from pydantic import BaseModel, Field
from scripts.predict_utils import predict_loan
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Hybrid Loan Eligibility API",
    description="Loan eligibility, sanction amount, and interest rate prediction system",
    version="1.0.0"
    
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------
# Input schema with validation
# ----------------------------
class LoanRequest(BaseModel):
    age: int = Field(..., ge=18, le=100, description="Applicant age")
    annual_income: float = Field(..., gt=0, description="Annual income in INR")
    monthly_expenses: float = Field(..., ge=0, description="Monthly expenses in INR")
    employment_years: float = Field(..., ge=0, le=50, description="Years of employment")
    employment_type: Literal["salaried", "self-employed", "business"]
    credit_score: float = Field(..., ge=300, le=900, description="Credit score")
    existing_debt: float = Field(..., ge=0, description="Existing debt in INR")
    loan_term_years: float = Field(..., gt=0, le=40, description="Loan term in years")
    property_value: float = Field(..., gt=0, description="Property value in INR")
    requested_loan_amount: float = Field(..., gt=0, description="Requested loan amount in INR")
    repayment_history_score: float = Field(..., ge=0, le=100, description="Repayment history score")


# ----------------------------
# Routes
# ----------------------------
@app.get("/")
def home():
    return {
        "message": "Hybrid Loan Eligibility, Sanction Amount, and Interest Rate Prediction System API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "ok"
    }


@app.post("/predict")
def predict(request: LoanRequest):
    input_data = request.model_dump()
    result = predict_loan(input_data)

    return {
        "success": True,
        "prediction": result
    }