"""
MediScan AI — Model Training Pipeline
Trains XGBoost classifier to predict cancer_stage (Stage I/II/III/IV)
"""

import os, json, numpy as np, pandas as pd, joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
import xgboost as xgb
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score, confusion_matrix

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "..", "data", "processed", "patients_clean.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

TARGET = "cancer_stage"
FEATURE_COLS = [
    "age", "bmi", "comorbidities_count", "family_history",
    "smoking_history", "lymph_node_involvement", "metastasis_present",
    "biomarker_cea", "biomarker_ca125", "biomarker_psa",
    "dicom_slice_thickness", "dicom_pixel_spacing", "dicom_kvp", "dicom_exposure_time",
    "radiomic_tumor_size_cm", "radiomic_sphericity", "radiomic_surface_area_cm2",
    "radiomic_compactness", "radiomic_elongation", "radiomic_edge_irregularity",
    "radiomic_texture_entropy", "radiomic_texture_contrast",
    "radiomic_texture_homogeneity", "radiomic_texture_correlation",
    "radiomic_mean_intensity", "radiomic_intensity_variance",
    "radiomic_density_score", "radiomic_necrosis_ratio",
    "radiomic_vascular_invasion", "radiomic_enhancement_ratio",
]

def main():
    print("=" * 60)
    print("  MediScan AI — XGBoost Cancer Stage Classifier")
    print("=" * 60)
    df = pd.read_csv(DATA_PATH)
    print(f"\n[1] Loaded {len(df)} patients, {len(df.columns)} columns")
    df_encoded = pd.get_dummies(df[["cancer_type", "prior_treatment"]], drop_first=True)
    all_feature_cols = FEATURE_COLS + list(df_encoded.columns)
    X = pd.concat([df[FEATURE_COLS], df_encoded], axis=1)
    y = df[TARGET]
    print(f"[2] Features: {X.shape[1]} | Target: {TARGET} ({y.nunique()} classes)")
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded)
    print(f"[3] Train: {len(X_train)} | Test: {len(X_test)}")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    print("[4] Training XGBoost...")
    model = xgb.XGBClassifier(n_estimators=300, max_depth=6, learning_rate=0.05, subsample=0.8, colsample_bytree=0.8, use_label_encoder=False, eval_metric="mlogloss", random_state=42)
    model.fit(X_train_scaled, y_train, eval_set=[(X_test_scaled, y_test)], verbose=False)
    y_pred = model.predict(X_test_scaled)
    y_proba = model.predict_proba(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n[5] Accuracy: {acc:.4f}")
    try:
        roc_auc = roc_auc_score(y_test, y_proba, multi_class="ovr", average="macro")
        print(f"    ROC-AUC (macro): {roc_auc:.4f}")
    except Exception:
        pass
    print(f"\n    Classification Report:\n{classification_report(y_test, y_pred, target_names=le.classes_)}")
    print(f"    Confusion Matrix:\n{confusion_matrix(y_test, y_pred)}")
    joblib.dump(model, os.path.join(MODELS_DIR, "cancer_classifier.pkl"))
    joblib.dump(scaler, os.path.join(MODELS_DIR, "scaler.pkl"))
    joblib.dump(le, os.path.join(MODELS_DIR, "label_encoder.pkl"))
    with open(os.path.join(MODELS_DIR, "feature_names.json"), "w") as f:
        json.dump(all_feature_cols, f, indent=2)
    print(f"\n[6] Model artifacts saved to {MODELS_DIR}/")
    print(f"{'=' * 60}\n  Training complete! Accuracy={acc:.2%}\n{'=' * 60}")

if __name__ == "__main__":
    main()
