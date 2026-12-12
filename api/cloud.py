import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

def forecast(values):
    y=pd.Series(values).to_numpy()
    x=np.arange(len(y)).reshape(-1,1)
    model=LinearRegression().fit(x[:-7],y[:-7])
    error=mean_absolute_error(y[-7:],model.predict(x[-7:]))
    model.fit(x,y)
    return dict(mae=round(float(error),2),next30=round(float(model.predict(np.arange(len(y),len(y)+30).reshape(-1,1)).clip(0).sum()),2))

def discover(region,role=None,session=None,include_metrics=False,include_costs=False):
    session=session or boto3.Session(region_name=region)
    if role:
        c=session.client("sts").assume_role(RoleArn=role,RoleSessionName="NephoraRead")["Credentials"]
        session=boto3.Session(c["AccessKeyId"],c["SecretAccessKey"],c["SessionToken"],region_name=region)
    account=session.client("sts").get_caller_identity()["Account"]
    items=[]
    errors={}
    for service,op,key,field in [
    ("ec2","describe_instances","Reservations","InstanceId"),("ec2","describe_volumes","Volumes","VolumeId"),("ec2","describe_vpcs","Vpcs","VpcId"),("rds","describe_db_instances","DBInstances","DBInstanceIdentifier"),("s3","list_buckets","Buckets","Name"),("lambda","list_functions","Functions","FunctionName"),("iam","list_roles","Roles","RoleName"),("sns","list_topics","Topics","TopicArn"),("cloudtrail","list_trails","Trails","Name")]:
        try:
            client=session.client(service,config=Config(retries={"mode":"standard","max_attempts":4}))
            pages=client.get_paginator(op).paginate() if client.can_paginate(op) else [getattr(client,op)()]
            for page in pages:
                for group in page[key]:
                    for row in group["Instances"] if key=="Reservations" else [group]:
                        items.append(dict(service=key,id=row[field],cpu=None))
        except (ClientError,BotoCoreError) as exc:
            errors[op]=type(exc).__name__
    from metrics import cpu, costs
    if include_metrics:
        client=session.client("cloudwatch")
        for item in items:
            if item["service"] == "Reservations":
                try:
                    item["cpu"]=cpu(client,item["id"])
                except (ClientError,BotoCoreError) as exc:
                    errors[item["id"]]=type(exc).__name__
    billing=None
    if include_costs:
        try:
            billing=costs(session.client("ce",region_name="us-east-1"))
        except (ClientError,BotoCoreError) as exc:
            errors["costs"]=type(exc).__name__
    return dict(account=account,items=items,errors=errors,billing=billing)
