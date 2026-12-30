def test_integration_1_auth_et_creation_lien_protege(client):
    # 1. Création d'un lien sans token -> 401 Unauthorized
    res_unauth = client.post("/links", json={"url": "https://example.com"})
    assert res_unauth.status_code == 401

    # 2. Inscription et connexion
    res_reg = client.post(
        "/auth/register",
        json={"email": "creator@linkpulse.dz", "password": "Password123!"},
    )
    assert res_reg.status_code == 201

    res_login = client.post(
        "/auth/login",
        json={"email": "creator@linkpulse.dz", "password": "Password123!"},
    )
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 3. Création d'un lien court authentifié -> 201 Created
    res_create = client.post(
        "/links",
        json={"url": "https://github.com", "alias": "ghRepo"},
        headers=headers,
    )
    assert res_create.status_code == 201
    data = res_create.json()
    assert data["code"] == "ghRepo"
    assert data["target_url"] == "https://github.com/"

    # 4. Vérification que le lien apparaît dans GET /links
    res_list = client.get("/links", headers=headers)
    assert res_list.status_code == 200
    assert len(res_list.json()) == 1


def test_integration_2_redirection_302_puis_expiration_410(client):
    # 1. Créer un compte et obtenir le token
    client.post(
        "/auth/register",
        json={"email": "campaign@linkpulse.dz", "password": "Password123!"},
    )
    token = client.post(
        "/auth/login",
        json={"email": "campaign@linkpulse.dz", "password": "Password123!"},
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Créer un lien limité à 1 clic maximum
    res_create = client.post(
        "/links",
        json={"url": "https://tiangolo.com", "max_clicks": 1},
        headers=headers,
    )
    assert res_create.status_code == 201
    code = res_create.json()["code"]

    # 3. Premier accès GET /{code} -> Redirection HTTP 302
    res_first = client.get(f"/{code}", follow_redirects=False)
    assert res_first.status_code == 302
    assert res_first.headers["location"] == "https://tiangolo.com/"

    # 4. Deuxième accès GET /{code} -> Quota épuisé (HTTP 410 Gone)
    res_second = client.get(f"/{code}", follow_redirects=False)
    assert res_second.status_code == 410


def test_cors_allows_local_vite_origins(client):
    origins = (
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    )
    for origin in origins:
        response = client.options(
            "/health",
            headers={"Origin": origin, "Access-Control-Request-Method": "GET"},
        )
        assert response.status_code == 200
        assert response.headers["access-control-allow-origin"] == origin


def test_cors_rejects_unlisted_origin(client):
    response = client.options(
        "/health",
        headers={
            "Origin": "https://example.org",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers
