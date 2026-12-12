import boto3
from botocore.stub import Stubber
from metrics import cpu, costs


def fake(service):
    return boto3.client(service, region_name="us-east-1",
                        aws_access_key_id="test", aws_secret_access_key="test")


def test_unknown_cpu():
    client = fake("cloudwatch")
    with Stubber(client) as stub:
        stub.add_response("get_metric_statistics", {"Datapoints": []})
        assert cpu(client, "i-test") is None


def test_average_cpu():
    client = fake("cloudwatch")
    with Stubber(client) as stub:
        stub.add_response("get_metric_statistics", {"Datapoints": [{"Average": 20.0}, {"Average": 30.0}]})
        assert cpu(client, "i-test") == 25


def test_paginated_costs():
    client = fake("ce")
    with Stubber(client) as stub:
        stub.add_response("get_cost_and_usage", {"NextPageToken": "next", "ResultsByTime": []})
        stub.add_response("get_cost_and_usage", {"ResultsByTime": [{
            "TimePeriod": {"Start": "2026-01-01", "End": "2026-01-02"},
            "Total": {"UnblendedCost": {"Amount": "1.50", "Unit": "USD"}}
        }]})
        assert costs(client)["2026-01-01"]["Amount"] == "1.50"
        stub.assert_no_pending_responses()
