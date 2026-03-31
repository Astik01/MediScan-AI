"""
MediScan AI — Exploratory Data Analysis
Generates 9 publication-quality visualizations from patients_clean.csv
"""

import os, pandas as pd, numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, matplotlib.ticker as mticker
import seaborn as sns

sns.set_theme(style="darkgrid")
plt.rcParams.update({"figure.facecolor": "#0a0f1e", "axes.facecolor": "#111827", "axes.edgecolor": "#1f2937", "axes.labelcolor": "#e5e7eb", "text.color": "#e5e7eb", "xtick.color": "#9ca3af", "ytick.color": "#9ca3af", "grid.color": "#1f2937", "font.size": 11})
ACCENT = "#00d4aa"
RISK_COLORS = {"Low": "#10b981", "Moderate": "#f59e0b", "High": "#f97316", "Critical": "#ef4444"}
STAGE_COLORS = {"Stage I": "#10b981", "Stage II": "#3b82f6", "Stage III": "#f59e0b", "Stage IV": "#ef4444"}
CANCER_COLORS = {"Lung": "#3b82f6", "Breast": "#ec4899", "Colon": "#8b5cf6", "Prostate": "#f59e0b", "Liver": "#ef4444"}

def save_fig(fig, name, d):
    fig.savefig(os.path.join(d, name), dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor()); plt.close(fig); print(f"  [✓] {name}")

def main():
    base = os.path.dirname(os.path.abspath(__file__))
    df = pd.read_csv(os.path.join(base, "..", "data", "processed", "patients_clean.csv"))
    d = os.path.join(base, "eda_plots"); os.makedirs(d, exist_ok=True)
    print(f"Loaded {len(df)} patients × {len(df.columns)} columns\n")
    stage_order = ["Stage I", "Stage II", "Stage III", "Stage IV"]
    risk_order = ["Low", "Moderate", "High", "Critical"]

    fig, ax = plt.subplots(figsize=(8, 5)); counts = df["cancer_type"].value_counts(); bars = ax.bar(counts.index, counts.values, color=[CANCER_COLORS[c] for c in counts.index], edgecolor="#1f2937")
    for b, v in zip(bars, counts.values): ax.text(b.get_x()+b.get_width()/2, b.get_height()+3, str(v), ha="center", fontweight="bold", color="#e5e7eb")
    ax.set_title("Cancer Type Distribution", fontsize=16, fontweight="bold", color=ACCENT); save_fig(fig, "01_cancer_type_dist.png", d)

    fig, ax = plt.subplots(figsize=(10, 6)); ct = pd.crosstab(df["cancer_type"], df["cancer_stage"])[stage_order]; ct.plot(kind="bar", ax=ax, color=[STAGE_COLORS[s] for s in stage_order], edgecolor="#1f2937"); ax.set_title("Stage by Cancer Type", fontsize=16, fontweight="bold", color=ACCENT); ax.tick_params(axis="x", rotation=0); ax.legend(facecolor="#111827", edgecolor="#1f2937", labelcolor="#e5e7eb"); save_fig(fig, "02_stage_by_cancer.png", d)

    fig, ax = plt.subplots(figsize=(7, 7)); rc = df["risk_level"].value_counts().reindex(risk_order).fillna(0).astype(int); ax.pie(rc.values, labels=rc.index, autopct="%1.1f%%", colors=[RISK_COLORS[r] for r in risk_order], startangle=90, textprops={"color":"#e5e7eb"}, wedgeprops={"edgecolor":"#0a0f1e","linewidth":2}); ax.set_title("Risk Level Distribution", fontsize=16, fontweight="bold", color=ACCENT); save_fig(fig, "03_risk_pie.png", d)

    fig, ax = plt.subplots(figsize=(10, 6))
    for s in stage_order: ax.hist(df[df["cancer_stage"]==s]["age"], bins=20, alpha=0.5, label=s, color=STAGE_COLORS[s])
    ax.set_title("Age by Stage", fontsize=16, fontweight="bold", color=ACCENT); ax.legend(facecolor="#111827", edgecolor="#1f2937", labelcolor="#e5e7eb"); save_fig(fig, "04_age_by_stage.png", d)

    fig, ax = plt.subplots(figsize=(10, 7))
    for s in stage_order: sub = df[df["cancer_stage"]==s]; ax.scatter(sub["radiomic_tumor_size_cm"], sub["radiomic_edge_irregularity"], c=STAGE_COLORS[s], label=s, alpha=0.6, s=30)
    ax.set_title("Tumor Size vs Edge Irregularity", fontsize=16, fontweight="bold", color=ACCENT); ax.legend(facecolor="#111827", edgecolor="#1f2937", labelcolor="#e5e7eb"); save_fig(fig, "05_size_vs_irregularity.png", d)

    rc2 = [c for c in df.columns if c.startswith("radiomic_")]; fig, ax = plt.subplots(figsize=(12, 10)); corr = df[rc2].corr(); mask = np.triu(np.ones_like(corr, dtype=bool), k=1)
    sns.heatmap(corr, mask=mask, annot=True, fmt=".2f", cmap="coolwarm", ax=ax, xticklabels=[c.replace("radiomic_","") for c in rc2], yticklabels=[c.replace("radiomic_","") for c in rc2], annot_kws={"size":8}); ax.set_title("Radiomic Correlation", fontsize=16, fontweight="bold", color=ACCENT); save_fig(fig, "06_radiomic_heatmap.png", d)

    fig, ax = plt.subplots(figsize=(10, 6)); ax.hist(df["ai_confidence"], bins=30, color=ACCENT, edgecolor="#0a0f1e", alpha=0.85); ax.axvline(df["ai_confidence"].mean(), color="#ef4444", linestyle="--", linewidth=2, label=f'Mean: {df["ai_confidence"].mean():.3f}'); ax.set_title("AI Confidence Distribution", fontsize=16, fontweight="bold", color=ACCENT); ax.legend(facecolor="#111827", edgecolor="#1f2937", labelcolor="#e5e7eb"); save_fig(fig, "07_ai_confidence.png", d)

    fig, ax = plt.subplots(figsize=(12, 5)); df["admission_month"] = pd.to_datetime(df["admission_date"]).dt.to_period("M"); monthly = df.groupby("admission_month").size(); ax.plot(monthly.index.astype(str), monthly.values, color=ACCENT, linewidth=2, marker="o", markersize=4); ax.fill_between(monthly.index.astype(str), monthly.values, alpha=0.15, color=ACCENT); ax.set_title("Monthly Admissions", fontsize=16, fontweight="bold", color=ACCENT); ax.tick_params(axis="x", rotation=45); ax.xaxis.set_major_locator(mticker.MaxNLocator(nbins=15)); save_fig(fig, "08_monthly_trend.png", d)

    fig, axes = plt.subplots(1, 2, figsize=(14, 6)); pd.crosstab(df["cancer_type"], df["gender"]).plot(kind="bar", ax=axes[0], color=["#3b82f6","#ec4899"], edgecolor="#1f2937"); axes[0].set_title("Gender by Cancer Type", fontweight="bold", color=ACCENT); axes[0].tick_params(axis="x", rotation=0); axes[0].legend(facecolor="#111827", edgecolor="#1f2937", labelcolor="#e5e7eb"); pd.crosstab(df["risk_level"], df["gender"]).reindex(risk_order).plot(kind="barh", ax=axes[1], color=["#3b82f6","#ec4899"], edgecolor="#1f2937"); axes[1].set_title("Gender by Risk", fontweight="bold", color=ACCENT); axes[1].legend(facecolor="#111827", edgecolor="#1f2937", labelcolor="#e5e7eb"); save_fig(fig, "09_gender_analysis.png", d)

    print(f"\n[✓] All 9 EDA plots saved to {d}")

if __name__ == "__main__":
    main()
