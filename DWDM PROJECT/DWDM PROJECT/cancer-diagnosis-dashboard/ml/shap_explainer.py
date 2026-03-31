"""
MediScan AI — SHAP Explainability Module
"""

import os, json, numpy as np, joblib, shap

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")

def load_model_artifacts():
    model = joblib.load(os.path.join(MODELS_DIR, "cancer_classifier.pkl"))
    scaler = joblib.load(os.path.join(MODELS_DIR, "scaler.pkl"))
    le = joblib.load(os.path.join(MODELS_DIR, "label_encoder.pkl"))
    with open(os.path.join(MODELS_DIR, "feature_names.json")) as f:
        feature_names = json.load(f)
    return model, scaler, le, feature_names

def get_shap_explainer(model):
    return shap.TreeExplainer(model)

def explain_prediction(explainer, model, scaler, feature_names, le, input_features, top_n=5):
    import pandas as pd
    X = pd.DataFrame([input_features])[feature_names]
    X_scaled = scaler.transform(X)
    proba = model.predict_proba(X_scaled)[0]
    pred_idx = int(np.argmax(proba))
    predicted_stage = le.inverse_transform([pred_idx])[0]
    confidence = float(proba[pred_idx])
    shap_values = explainer.shap_values(X_scaled)
    if isinstance(shap_values, list):
        sv = shap_values[pred_idx][0]
    else:
        sv = shap_values[0, :, pred_idx] if shap_values.ndim == 3 else shap_values[0]
    explanations = [{"feature": fname, "value": float(X.iloc[0, i]), "shap_impact": float(abs(sv[i])), "direction": "positive" if sv[i] > 0 else "negative"} for i, fname in enumerate(feature_names)]
    explanations.sort(key=lambda x: x["shap_impact"], reverse=True)
    probabilities = {cls: round(float(proba[idx]), 4) for idx, cls in enumerate(le.classes_)}
    risk = "Critical" if predicted_stage == "Stage IV" else "High" if predicted_stage == "Stage III" else "Moderate" if predicted_stage == "Stage II" else "Low"
    return {"predicted_stage": predicted_stage, "confidence": round(confidence, 4), "risk_level": risk, "probabilities": probabilities, "shap_explanation": explanations[:top_n]}

if __name__ == "__main__":
    model, scaler, le, feature_names = load_model_artifacts()
    explainer = get_shap_explainer(model)
    print(f"SHAP TreeExplainer ready. Features: {len(feature_names)}, Classes: {list(le.classes_)}")
