"""Optional CloudWatch reader. Never invoked during simulation."""
from datetime import datetime, timedelta, timezone


def cpu(client, instance):
    end = datetime.now(timezone.utc)
    result = client.get_metric_statistics(
        Namespace="AWS/EC2",
        MetricName="CPUUtilization",
        Dimensions=[{"Name": "InstanceId", "Value": instance}],
        StartTime=end - timedelta(hours=24),
        EndTime=end,
        Period=3600,
        Statistics=["Average"],
    )
    points = result.get("Datapoints", [])
    if not points:
        return None
    return round(sum(p["Average"] for p in points) / len(points), 2)


def costs(client):
    end = datetime.now(timezone.utc).date()
    args = dict(
        TimePeriod={"Start": str(end - timedelta(days=30)), "End": str(end)},
        Granularity="DAILY",
        Metrics=["UnblendedCost"],
    )
    days = {}
    while True:
        result = client.get_cost_and_usage(**args)
        for row in result["ResultsByTime"]:
            days[row["TimePeriod"]["Start"]] = row["Total"]["UnblendedCost"]
        if not result.get("NextPageToken"):
            return days
        args["NextPageToken"] = result["NextPageToken"]
