import boto3
from botocore.stub import Stubber
from cloud import forecast,discover
from main import app
from fastapi.testclient import TestClient
import secrets,os
c=TestClient(app)
def test_forecast():
    assert forecast(list(range(30)))=={"mae":0,"next30":1335}
def test_sts():
    session=boto3.Session(aws_access_key_id="test",aws_secret_access_key="test",region_name="us-east-1")
    client=session.client("sts")
    with Stubber(client) as stub:
        stub.add_client_error("get_caller_identity","AccessDenied")
        session.client=lambda *a,**k:client
        import pytest
        with pytest.raises(client.exceptions.ClientError): discover("us-east-1",session=session)
def test_auth():
    assert c.get("/api/state").status_code==401
    d=dict(name=secrets.token_hex(8),password=secrets.token_hex(16))
    assert c.post("/api/register",json=d).is_success
    h={"Authorization":"Bearer "+c.post("/api/login",json=d).json()}
    assert c.get("/api/live",headers=h).status_code==403
    assert c.post("/api/events",headers=h,json=dict(kind="Budget",target="global",value="900")).status_code==403
    c.post("/api/logout",headers=h)
    assert c.get("/api/state",headers=h).status_code==401
def test_admin():
    h={"Authorization":"Bearer "+c.post("/api/login",json=dict(name="admin",password=os.environ["ADMIN"])).json()}
    assert len(c.get("/api/state",headers=h).json()["rows"])==72
    assert c.post("/api/events",headers=h,json=dict(kind="Threshold",target="global",value="101")).status_code==400
