import os
import numpy as np
import pandas as pd


def generate_triage_dataset(num_samples: int = 2500, random_seed: int = 42) -> pd.DataFrame:
    np.random.seed(random_seed)
    
    ages = np.random.randint(18, 92, size=num_samples)
    
    # Generate semi-correlated physiological metrics
    heart_rates = np.random.normal(loc=82, scale=22, size=num_samples).astype(int)
    heart_rates = np.clip(heart_rates, 40, 180)
    
    systolic_bps = np.random.normal(loc=128, scale=24, size=num_samples).astype(int)
    systolic_bps = np.clip(systolic_bps, 80, 210)
    
    # Diastolic BP correlated with Systolic
    diastolic_bps = (systolic_bps * 0.6 + np.random.normal(loc=5, scale=8, size=num_samples)).astype(int)
    diastolic_bps = np.clip(diastolic_bps, 50, systolic_bps - 10)
    
    temperatures = np.round(np.random.normal(loc=37.0, scale=0.9, size=num_samples), 1)
    temperatures = np.clip(temperatures, 35.0, 41.0)
    
    oxygen_sats = np.round(np.random.normal(loc=96.5, scale=3.5, size=num_samples), 1)
    oxygen_sats = np.clip(oxygen_sats, 75.0, 100.0)
    
    respiratory_rates = np.random.normal(loc=17, scale=5, size=num_samples).astype(int)
    respiratory_rates = np.clip(respiratory_rates, 8, 45)
    
    # Symptoms probabilities influenced by vitals
    chest_pains = (np.random.rand(num_samples) < np.where(systolic_bps > 150, 0.35, 0.10)).astype(int)
    shortness_of_breaths = (np.random.rand(num_samples) < np.where(oxygen_sats < 94, 0.55, 0.12)).astype(int)
    dizzinesses = (np.random.rand(num_samples) < np.where(systolic_bps < 100, 0.45, 0.08)).astype(int)
    confusions = (np.random.rand(num_samples) < np.where((oxygen_sats < 90) | (ages > 75), 0.40, 0.05)).astype(int)
    fatigues = (np.random.rand(num_samples) < np.where(temperatures > 38.5, 0.50, 0.20)).astype(int)
    
    # Target risk classification logic
    target_risk = []
    
    for i in range(num_samples):
        # Criteria evaluation
        is_high = (
            oxygen_sats[i] < 90.0 or
            confusions[i] == 1 or
            systolic_bps[i] >= 180 or systolic_bps[i] <= 85 or
            heart_rates[i] >= 140 or heart_rates[i] <= 42 or
            (chest_pains[i] == 1 and shortness_of_breaths[i] == 1 and ages[i] > 55) or
            (temperatures[i] >= 39.5 and oxygen_sats[i] <= 93.0) or
            respiratory_rates[i] >= 35
        )
        
        is_medium = (
            (90.0 <= oxygen_sats[i] < 95.0) or
            (140 <= systolic_bps[i] < 180) or
            (85 < systolic_bps[i] <= 95) or
            (105 <= heart_rates[i] < 140) or
            (temperatures[i] >= 38.2) or
            (22 <= respiratory_rates[i] < 35) or
            chest_pains[i] == 1 or
            shortness_of_breaths[i] == 1 or
            dizzinesses[i] == 1
        )
        
        if is_high:
            risk = "HIGH"
        elif is_medium:
            risk = "MEDIUM"
        else:
            risk = "LOW"
            
        # Add 3% realistic label noise to mimic clinical variation
        if np.random.rand() < 0.03:
            risk = np.random.choice(["LOW", "MEDIUM", "HIGH"])
            
        target_risk.append(risk)
        
    df = pd.DataFrame({
        "age": ages,
        "heart_rate": heart_rates,
        "systolic_bp": systolic_bps,
        "diastolic_bp": diastolic_bps,
        "temperature": temperatures,
        "oxygen_saturation": oxygen_sats,
        "respiratory_rate": respiratory_rates,
        "chest_pain": chest_pains,
        "shortness_of_breath": shortness_of_breaths,
        "dizziness": dizzinesses,
        "confusion": confusions,
        "fatigue": fatigues,
        "risk_level": target_risk
    })
    
    return df


if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)
    dataset_path = os.path.join("data", "triage_dataset.csv")
    df = generate_triage_dataset(num_samples=3000)
    df.to_csv(dataset_path, index=False)
    print(f"Generated synthetic triage dataset with {len(df)} samples at: {dataset_path}")
    print("Class distribution:")
    print(df["risk_level"].value_counts())
