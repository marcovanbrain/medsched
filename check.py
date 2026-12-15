from fastapi.testclient import TestClient
from server import app

with TestClient(app, base_url="https://testserver") as a, TestClient(app, base_url="https://testserver") as b:
    assert a.get("/health").json()["ok"]
    assert a.get("/").status_code == 200
    path = "/api/agenda"
    slot = a.get(path).json()[0]["id"]
    def change(book, code):
        r = a.post(path, headers={"x-medsched":"demo"}, json={"id":slot,"book":book})
        assert r.status_code == code, r.text
    change(True, 200)
    change(True, 409)
    assert a.get(path).json()[0]["booked"]
    assert not b.get(path).json()[0]["booked"]
    change(False, 200)
    assert not a.get(path).json()[0]["booked"]
    assert a.post(path,json={"id":slot,"book":True}).status_code == 403
print("OK health, web, booking, duplicate, isolation, cancellation, header")
