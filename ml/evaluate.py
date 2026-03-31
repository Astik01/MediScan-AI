"""
MediScan AI — Model Evaluation & Metrics Visualization
"""

import os, json, numpy as np, pandas as pd, joblib
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score, confusion_matrix

plt.rcParams.update({"figure.facecolor": "#0a0f1e", "axes.facecolor": "#111827", "axes.edgecolor": "#1f2937", "axes.labelcolor": "#e5e7eb", "text.color": "#e5e7eb", "xtick.color": "#9ca3af", "ytick.color": "#9ca3af", "grid.color": "#1f2937", "font.size": 11})
ACCENT = "#00d4aa"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "..", "data", "processed", "patients_clean.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
FEATURE_COLS = ["age","bmi","comorbidities_count","family_history","smoking_history","lymph_node_involvement","metastasis_present","biomarker_cea","biomarker_ca125","biomarker_psa","dicom_slice_thickness","dicom_pixel_spacing","dicom_kvp","dicom_exposure_time","radiomic_tumor_size_cm","radiomic_sphericity","radiomic_surface_area_cm2","radiomic_compactness","radiomic_elongation","radiomic_edge_irregularity","radiomic_texture_entropy","radiomic_texture_contrast","radiomic_texture_homogeneity","radiomic_texture_correlation","radiomic_mean_intensity","radiomic_intensity_variance","radiomic_density_score","radiomic_necrosis_ratio","radiomic_vascular_invasion","radiomic_enhancement_ratio"]

def main():
    df = pd.read_csv(DATA_PATH)
    df_encoded = pd.get_dummies(df[["cancer_type", "prior_treatment"]], drop_first=True)
    all_feature_cols = FEATURE_COLS + list(df_encoded.columns)
    X = pd.concat([df[FEATURE_COLS], df_encoded], axis=1); y = df["cancer_stage"]
    le = LabelEncoder(); y_encoded = le.fit_transform(y)
    X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded)
    scaler = StandardScaler(); X_train_scaled = scaler.fit_transform(X_train); X_test_scaled = scaler.transform(X_test)
    model = joblib.load(os.path.join(MODELS_DIR, "cancer_classifier.pkl"))
    y_pred = model.predict(X_test_scaled); y_proba = model.predict_proba(X_test_scaled)
    acc = accuracy_score(y_test, y_pred); print(f"Accuracy: {acc:.4f}")
    try: roc_auc = roc_auc_score(y_test, y_proba, multi_class="ovr", average="macro"); print(f"ROC-AUC: {roc_auc:.4f}")
    except: pass
    print(classification_report(y_test, y_pred, target_names=le.classes_))
    fig, ax = plt.subplots(figsize=(8, 7)); cm = confusion_matrix(y_test, y_pred)
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", ax=ax, xticklabels=le.classes_, yticklabels=le.classes_)
    ax.set_title("Confusion Matrix", fontsize=16, fontweight="bold", color=ACCENT); ax.set_xlabel("Predicted"); ax.set_ylabel("True")
    fig.savefig(os.path.join(MODELS_DIR, "confusion_matrix.png"), dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor()); plt.close(fig)
    importance = model.feature_importances_; feat_imp = pd.DataFrame({"feature": all_feature_cols, "importance": importance}).sort_values("importance", ascending=True).tail(15)
    fig, ax = plt.subplots(figsize=(10, 8)); ax.barh(feat_imp["feature"], feat_imp["importance"], color=ACCENT, edgecolor="#1f2937")
    ax.set_title("Top 15 Feature Importance", fontsize=16, fontweight="bold", color=ACCENT)
    fig.savefig(os.path.join(MODELS_DIR, "feature_importance.png"), dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor()); plt.close(fig)
    print("[✓] Evaluation complete!")

if __name__ == "__main__":
    main()
