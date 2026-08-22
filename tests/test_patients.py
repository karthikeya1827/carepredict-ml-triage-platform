def test_create_patient(client, staff_headers):
    response = client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-99001",
            "full_name": "Jane Smith",
            "date_of_birth": "1990-06-20",
            "gender": "Female",
            "phone": "+1-555-9988"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["patient_code"] == "PAT-99001"
    assert data["full_name"] == "Jane Smith"
    assert "id" in data


def test_create_patient_unauthorized(client):
    response = client.post(
        "/patients",
        json={
            "patient_code": "PAT-99002",
            "full_name": "No Auth",
            "date_of_birth": "1990-06-20",
            "gender": "Male"
        }
    )
    assert response.status_code == 401


def test_get_patients_list_and_search(client, staff_headers):
    client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-11111",
            "full_name": "Alice Cooper",
            "date_of_birth": "1970-01-01",
            "gender": "Female"
        }
    )
    client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-22222",
            "full_name": "Bob Marley",
            "date_of_birth": "1975-02-02",
            "gender": "Male"
        }
    )

    response = client.get("/patients?search=Alice", headers=staff_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["full_name"] == "Alice Cooper"


def test_update_and_delete_patient(client, doctor_headers, staff_headers):
    res_create = client.post(
        "/patients",
        headers=staff_headers,
        json={
            "patient_code": "PAT-33333",
            "full_name": "Charlie Brown",
            "date_of_birth": "2000-03-03",
            "gender": "Male"
        }
    )
    patient_id = res_create.json()["id"]

    # Update
    res_update = client.put(
        f"/patients/{patient_id}",
        headers=staff_headers,
        json={"full_name": "Charles Brown Senior"}
    )
    assert res_update.status_code == 200
    assert res_update.json()["full_name"] == "Charles Brown Senior"

    # Delete
    res_del = client.delete(f"/patients/{patient_id}", headers=doctor_headers)
    assert res_del.status_code == 204

    # Verify 404
    res_get = client.get(f"/patients/{patient_id}", headers=staff_headers)
    assert res_get.status_code == 404
