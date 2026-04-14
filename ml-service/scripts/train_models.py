import os
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import accuracy_score, classification_report, mean_absolute_error, mean_squared_error, r2_score


# ----------------------------
# 1. Load dataset
# ----------------------------

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")
DATA_PATH = os.path.join(BASE_DIR, "data", "loan_dataset.csv")

os.makedirs(MODELS_DIR, exist_ok=True)

df = pd.read_csv(DATA_PATH)

print("Dataset loaded successfully.")
print("Shape:", df.shape)
print(df.head())


# ----------------------------
# 2. Create target for approval model
# Approved + Partially Approved => eligible (1)
# Rejected => not eligible (0)
# ----------------------------
df["eligible"] = df["loan_status"].apply(
    lambda x: 1 if x in ["Approved", "Partially Approved"] else 0
)


# ----------------------------
# 3. Define input features
# ----------------------------
feature_columns = [
    "age",
    "annual_income",
    "monthly_expenses",
    "employment_years",
    "employment_type",
    "credit_score",
    "existing_debt",
    "loan_term_years",
    "property_value",
    "requested_loan_amount",
    "repayment_history_score",
    "monthly_income",
    "disposable_income",
    "dti",
    "lti",
    "ltv",
    "risk_score"
]

X = df[feature_columns]

y_approval = df["eligible"]
y_amount = df["approved_amount"]
y_rate = df["interest_rate"]


# ----------------------------
# 4. Preprocessing
# One categorical column: employment_type
# ----------------------------
categorical_features = ["employment_type"]
numeric_features = [col for col in feature_columns if col not in categorical_features]

preprocessor = ColumnTransformer(
    transformers=[
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
        ("num", "passthrough", numeric_features)
    ]
)


# ----------------------------
# 5. Split data
# ----------------------------
X_train, X_test, y_approval_train, y_approval_test = train_test_split(
    X, y_approval, test_size=0.2, random_state=42, stratify=y_approval
)

_, _, y_amount_train, y_amount_test = train_test_split(
    X, y_amount, test_size=0.2, random_state=42
)

_, _, y_rate_train, y_rate_test = train_test_split(
    X, y_rate, test_size=0.2, random_state=42
)


# ----------------------------
# 6. Approval model
# ----------------------------
approval_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        random_state=42,
        n_jobs=-1
    ))
])

approval_pipeline.fit(X_train, y_approval_train)
approval_pred = approval_pipeline.predict(X_test)

approval_accuracy = accuracy_score(y_approval_test, approval_pred)

print("\n================ APPROVAL MODEL ================")
print("Accuracy:", round(approval_accuracy, 4))
print(classification_report(y_approval_test, approval_pred))


# ----------------------------
# 7. Amount model
# ----------------------------
amount_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestRegressor(
        n_estimators=150,
        max_depth=12,
        random_state=42,
        n_jobs=-1
    ))
])

amount_pipeline.fit(X_train, y_amount_train)
amount_pred = amount_pipeline.predict(X_test)

amount_mae = mean_absolute_error(y_amount_test, amount_pred)
amount_rmse = mean_squared_error(y_amount_test, amount_pred) ** 0.5
amount_r2 = r2_score(y_amount_test, amount_pred)

print("\n================ AMOUNT MODEL ================")
print("MAE:", round(amount_mae, 2))
print("RMSE:", round(amount_rmse, 2))
print("R2 Score:", round(amount_r2, 4))


# ----------------------------
# 8. Interest rate model
# ----------------------------
rate_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestRegressor(
        n_estimators=150,
        max_depth=12,
        random_state=42,
        n_jobs=-1
    ))
])

rate_pipeline.fit(X_train, y_rate_train)
rate_pred = rate_pipeline.predict(X_test)

rate_mae = mean_absolute_error(y_rate_test, rate_pred)
rate_rmse = mean_squared_error(y_rate_test, rate_pred) ** 0.5
rate_r2 = r2_score(y_rate_test, rate_pred)

print("\n================ INTEREST RATE MODEL ================")
print("MAE:", round(rate_mae, 4))
print("RMSE:", round(rate_rmse, 4))
print("R2 Score:", round(rate_r2, 4))


# ----------------------------
# 9. Save models
# ----------------------------

joblib.dump(amount_pipeline, os.path.join(MODELS_DIR, "amount_model.joblib"))
joblib.dump(rate_pipeline, os.path.join(MODELS_DIR, "rate_model.joblib"))

print("\nModels saved successfully in 'models/' folder.")