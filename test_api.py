import urllib.request
import urllib.parse
import json

BASE_URL = "http://localhost:8000"

def get(path):
    req = urllib.request.Request(f"{BASE_URL}{path}")
    try:
        with urllib.request.urlopen(req) as response:
            return json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        return {"error": e.code, "msg": e.read().decode()}

def post(path, data):
    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=json.dumps(data).encode(),
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req) as response:
            return json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        return {"error": e.code, "msg": e.read().decode()}

print("1. Health Check:", get("/health"))

email = "testuser_api@example.com"
pwd = "password123"

res_reg = post("/api/auth/register", {
    "email": email,
    "password": pwd,
    "confirm_password": pwd,
    "short_term_goal": "Sleep better",
    "long_term_goal": "Reduce stress"
})
print("2. Register:", res_reg)

res_login = post("/api/auth/login", {
    "email": email,
    "password": pwd
})
print("3. Login:", res_login)

user_id = res_login.get("user_id") if "user_id" in res_login else 1

res_dash = get(f"/api/dashboard/{user_id}/metrics")
print("4. Dashboard:", res_dash)

res_submit = post("/api/assessments/submit", {
    "user_id": user_id,
    "phq9": [1, 2, 1, 0, 3, 2, 1, 0, 1],
    "gad7": [1, 1, 2, 0, 1, 1, 0],
    "pss": [2, 3, 1, 2],
    "mbi": [3, 4, 2, 1]
})
print("5. Assessments Submit:", res_submit)

res_journal = post("/api/analysis/journal", {
    "user_id": user_id,
    "text": "I feel okay today, but a bit tired from work.",
    "typing_speed": 40.5,
    "backspace_count": 5
})
print("6. Journal Analysis:", res_journal)
