def test_register_user(client):
    response = client.post(
        "/auth/register",
        json={
            "email": "newuser@carepredict.org",
            "full_name": "New Nurse",
            "password": "Password123!",
            "role": "STAFF"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "newuser@carepredict.org"
    assert data["full_name"] == "New Nurse"
    assert data["role"] == "STAFF"
    assert "password" not in data
    assert "hashed_password" not in data


def test_register_duplicate_email(client, staff_user):
    response = client.post(
        "/auth/register",
        json={
            "email": staff_user.email,
            "full_name": "Duplicate User",
            "password": "Password123!",
            "role": "STAFF"
        }
    )
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]


def test_login_success(client, staff_user):
    response = client.post(
        "/auth/login",
        data={
            "username": staff_user.email,
            "password": "StaffPass123!"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password(client, staff_user):
    response = client.post(
        "/auth/login",
        data={
            "username": staff_user.email,
            "password": "WrongPassword!"
        }
    )
    assert response.status_code == 401


def test_get_current_user_me(client, staff_headers, staff_user):
    response = client.get("/auth/me", headers=staff_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == staff_user.email
    assert data["id"] == staff_user.id
