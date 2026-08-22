import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support

from app.ml.preprocessing import FEATURE_NAMES, RISK_LABELS
from app.core.config import settings
from data.generate_dataset import generate_triage_dataset


def run_training():
    print("=" * 60)
    print("CarePredict ML Model Training Pipeline")
    print("=" * 60)

    dataset_path = os.path.join("data", "triage_dataset.csv")
    if not os.path.exists(dataset_path):
        print(f"Dataset not found at {dataset_path}. Generating synthetic triage dataset...")
        os.makedirs("data", exist_ok=True)
        df = generate_triage_dataset(num_samples=3000, random_seed=42)
        df.to_csv(dataset_path, index=False)
    else:
        print(f"Loading dataset from {dataset_path}...")
        df = pd.read_csv(dataset_path)

    print(f"Dataset shape: {df.shape}")
    print("Class distribution:")
    print(df["risk_level"].value_counts())

    # Features and Target
    X = df[FEATURE_NAMES]
    y = df["risk_level"]

    # 80/20 Train-Test Split with Stratification
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # Scaling features (fit only on training set to avoid data leakage)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 1. Baseline Model: Logistic Regression
    print("\n--- Training Model 1: Logistic Regression ---")
    log_reg = LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)
    log_reg.fit(X_train_scaled, y_train)
    y_pred_lr = log_reg.predict(X_test_scaled)
    acc_lr = accuracy_score(y_test, y_pred_lr)
    print(f"Logistic Regression Accuracy: {acc_lr:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, y_pred_lr, target_names=RISK_LABELS))

    # 2. Candidate Model: Random Forest Classifier
    print("\n--- Training Model 2: Random Forest Classifier ---")
    rf_clf = RandomForestClassifier(n_estimators=150, max_depth=12, class_weight="balanced", random_state=42)
    rf_clf.fit(X_train_scaled, y_train)
    y_pred_rf = rf_clf.predict(X_test_scaled)
    acc_rf = accuracy_score(y_test, y_pred_rf)
    print(f"Random Forest Accuracy: {acc_rf:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, y_pred_rf, target_names=RISK_LABELS))

    # Calculate High Risk Recall (CRITICAL metric for medical triage)
    precision_lr, recall_lr, f1_lr, _ = precision_recall_fscore_support(y_test, y_pred_lr, labels=RISK_LABELS)
    precision_rf, recall_rf, f1_rf, _ = precision_recall_fscore_support(y_test, y_pred_rf, labels=RISK_LABELS)

    high_risk_index = RISK_LABELS.index("HIGH")
    high_recall_lr = recall_lr[high_risk_index]
    high_recall_rf = recall_rf[high_risk_index]

    print("\n" + "=" * 60)
    print("MODEL SELECTION BENCHMARKS")
    print("=" * 60)
    print(f"Logistic Regression -> Overall Acc: {acc_lr:.4f} | HIGH Risk Recall: {high_recall_lr:.4f} | Macro F1: {np.mean(f1_lr):.4f}")
    print(f"Random Forest       -> Overall Acc: {acc_rf:.4f} | HIGH Risk Recall: {high_recall_rf:.4f} | Macro F1: {np.mean(f1_rf):.4f}")

    # Prioritize HIGH risk recall to minimize false negatives in triage
    if high_recall_rf >= high_recall_lr and acc_rf >= acc_lr:
        best_model = rf_clf
        best_model_name = "RandomForestClassifier"
        best_acc = acc_rf
        best_y_pred = y_pred_rf
        best_high_recall = high_recall_rf
    else:
        best_model = log_reg
        best_model_name = "LogisticRegression"
        best_acc = acc_lr
        best_y_pred = y_pred_lr
        best_high_recall = high_recall_lr

    print(f"\nSELECTED MODEL: {best_model_name}")
    print("Rationale: High recall on HIGH-risk cases is critical to prevent false negative triage classifications where a severe patient would otherwise be categorized as low/medium risk.")

    # Save artifacts
    os.makedirs(os.path.dirname(settings.MODEL_PATH), exist_ok=True)
    joblib.dump(best_model, settings.MODEL_PATH)
    joblib.dump(scaler, settings.SCALER_PATH)

    cm = confusion_matrix(y_test, best_y_pred, labels=RISK_LABELS).tolist()
    metadata = {
        "model_type": best_model_name,
        "model_version": settings.MODEL_VERSION,
        "accuracy": float(best_acc),
        "high_risk_recall": float(best_high_recall),
        "classes": RISK_LABELS,
        "confusion_matrix": cm,
        "features": FEATURE_NAMES
    }

    meta_path = os.path.join(os.path.dirname(settings.MODEL_PATH), "model_metadata.json")
    with open(meta_path, "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"Model artifact saved to: {settings.MODEL_PATH}")
    print(f"Scaler artifact saved to: {settings.SCALER_PATH}")
    print(f"Metadata saved to: {meta_path}")
    print("Training successfully completed.")


if __name__ == "__main__":
    run_training()
