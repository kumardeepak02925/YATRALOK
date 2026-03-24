# ==============================
# SMART TOURIST DISASTER RISK SYSTEM
# ==============================

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.ensemble import IsolationForest

print("Starting Program...\n")

# ==============================
# 1. Load Dataset (Fix Encoding Error)
# ==============================

file_path = "Distribution_of_accidental_deaths_by_natural_causes_state_2014.csv"

try:
    data = pd.read_csv(file_path, encoding="latin1")
    print("✅ Dataset loaded successfully\n")
except Exception as e:
    print("❌ Error loading file:", e)
    exit()

# Preview
print("Dataset Preview:")
print(data.head())


# ==============================
# 2. Remove Total Rows (Important Cleaning)
# ==============================

data = data[~data['States/UTs'].str.contains("Total", case=False, na=False)]


# ==============================
# 3. State-wise Disaster Risk Calculation
# ==============================

risk_data = data.groupby("States/UTs")["Grand Total"].sum().reset_index()

# sort highest risk
risk_data = risk_data.sort_values(by="Grand Total", ascending=False)

print("\nState-wise Disaster Risk:")
print(risk_data)


# ==============================
# 4. Risk Zone Classification
# ==============================

threshold = risk_data["Grand Total"].mean()

risk_data["Zone"] = risk_data["Grand Total"].apply(
    lambda x: "High Risk" if x > threshold else "Safe Zone"
)

print("\nRisk Classification:")
print(risk_data)


# ==============================
# 5. Anomaly Detection (Unusual Risk States)
# ==============================

model = IsolationForest(contamination=0.1, random_state=42)

risk_data["anomaly"] = model.fit_predict(risk_data[["Grand Total"]])

risk_data["anomaly"] = risk_data["anomaly"].map({
    1: "Normal",
    -1: "Unusual Risk"
})

print("\nAnomaly Detection Result:")
print(risk_data)


# ==============================
# 6. Visualization — Risk Graph
# ==============================

plt.figure(figsize=(12,6))

sns.barplot(
    x="States/UTs",
    y="Grand Total",
    data=risk_data
)

plt.xticks(rotation=90)
plt.title("State-wise Disaster Risk Analysis")
plt.xlabel("States")
plt.ylabel("Total Disaster Deaths")

plt.tight_layout()
plt.show()


# ==============================
# 7. Save Output File
# ==============================

risk_data.to_csv("state_risk_output.csv", index=False)

print("\n✅ Output saved as state_risk_output.csv")
print("Program Finished 🚀")