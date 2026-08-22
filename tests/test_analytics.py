def test_analytics_endpoints(client, doctor_headers, staff_headers):
    # Create patient and assessment
    p_res = client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-ANALYTICS-01",
            "full_name": "Analytics Patient",
            "date_of_birth": "1960-10-10",
            "gender": "Male"
        }
    )
    patient_id = p_res.json()["id"]

    client.post(
        f"/patients/{patient_id}/assessments",
        headers=staff_headers,
        json={
            "age": 64,
            "heart_rate": 130,
            "systolic_bp": 180,
            "diastolic_bp": 110,
            "temperature": 39.5,
            "oxygen_saturation": 85.0,
            "respiratory_rate": 32,
            "chest_pain": True,
            "shortness_of_breath": True,
            "dizziness": True,
            "confusion": True,
            "fatigue": True
        }
    )

    # Risk distribution
    res_dist = client.get("/analytics/risk-distribution", headers=doctor_headers)
    assert res_dist.status_code == 200
    dist_data = res_dist.json()
    assert "HIGH" in dist_data
    assert "MEDIUM" in dist_data
    assert "LOW" in dist_data

    # High risk patients
    res_high = client.get("/analytics/high-risk-patients", headers=doctor_headers)
    assert res_high.status_code == 200
    high_data = res_high.json()
    assert len(high_data) >= 1
    assert high_data[0]["patient_code"] == "PAT-ANALYTICS-01"

    # Assessment summary
    res_sum = client.get("/analytics/assessment-summary", headers=doctor_headers)
    assert res_sum.status_code == 200
    sum_data = res_sum.json()
    assert sum_data["total_assessments"] >= 1
    assert sum_data["high_risk_count"] >= 1


def test_analytics_forbidden_for_staff(client, staff_headers):
    response = client.get("/analytics/risk-distribution", headers=staff_headers)
    assert response.status_code == 403
