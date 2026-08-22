def test_create_assessment_success(client, staff_headers):
    # 1. Create Patient
    p_res = client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-ASSESS-01",
            "full_name": "Assessment Patient",
            "date_of_birth": "1985-05-05",
            "gender": "Female"
        }
    )
    patient_id = p_res.json()["id"]

    # 2. Submit Assessment (Critical vitals -> High risk)
    a_res = client.post(
        f"/patients/{patient_id}/assessments",
        headers=staff_headers,
        json={
            "age": 65,
            "heart_rate": 135,
            "systolic_bp": 175,
            "diastolic_bp": 105,
            "temperature": 39.1,
            "oxygen_saturation": 88.0,
            "respiratory_rate": 32,
            "chest_pain": True,
            "shortness_of_breath": True,
            "dizziness": True,
            "confusion": False,
            "fatigue": True
        }
    )
    assert a_res.status_code == 201
    data = a_res.json()
    assert data["patient_id"] == patient_id
    assert data["predicted_risk"] in ["HIGH", "MEDIUM", "LOW"]
    assert "prediction_probability" in data
    assert "disclaimer" in data


def test_assessment_physiological_validation_errors(client, staff_headers):
    p_res = client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-ASSESS-02",
            "full_name": "Validation Patient",
            "date_of_birth": "1992-02-02",
            "gender": "Male"
        }
    )
    patient_id = p_res.json()["id"]

    # Test Invalid Heart Rate (300 bpm out of bounds)
    res_hr = client.post(
        f"/patients/{patient_id}/assessments",
        headers=staff_headers,
        json={
            "age": 30,
            "heart_rate": 300,
            "systolic_bp": 120,
            "diastolic_bp": 80,
            "temperature": 37.0,
            "oxygen_saturation": 98.0,
            "respiratory_rate": 16
        }
    )
    assert res_hr.status_code == 422

    # Test Invalid BP (systolic <= diastolic)
    res_bp = client.post(
        f"/patients/{patient_id}/assessments",
        headers=staff_headers,
        json={
            "age": 30,
            "heart_rate": 70,
            "systolic_bp": 80,
            "diastolic_bp": 120,
            "temperature": 37.0,
            "oxygen_saturation": 98.0,
            "respiratory_rate": 16
        }
    )
    assert res_bp.status_code == 422
