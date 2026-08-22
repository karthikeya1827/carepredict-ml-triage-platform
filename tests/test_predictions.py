def test_stateless_prediction_endpoint(client, staff_headers):
    payload = {
        "age": 45,
        "heart_rate": 72,
        "systolic_bp": 115,
        "diastolic_bp": 75,
        "temperature": 36.6,
        "oxygen_saturation": 99.0,
        "respiratory_rate": 14,
        "chest_pain": False,
        "shortness_of_breath": False,
        "dizziness": False,
        "confusion": False,
        "fatigue": False
    }

    response = client.post("/predictions", headers=staff_headers, json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["predicted_risk"] == "LOW"
    assert "prediction_probability" in data
    assert "model_version" in data
    assert "disclaimer" in data


def test_stateless_prediction_high_risk(client, staff_headers):
    payload = {
        "age": 78,
        "heart_rate": 145,
        "systolic_bp": 195,
        "diastolic_bp": 115,
        "temperature": 39.8,
        "oxygen_saturation": 84.0,
        "respiratory_rate": 36,
        "chest_pain": True,
        "shortness_of_breath": True,
        "dizziness": True,
        "confusion": True,
        "fatigue": True
    }

    response = client.post("/predictions", headers=staff_headers, json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["predicted_risk"] == "HIGH"
    assert data["prediction_probability"] >= 0.5
