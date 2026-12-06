import json
import pandas as pd
import xml.etree.ElementTree as ET

from io import BytesIO


def process_json(file):

    content = file.read().decode("utf-8-sig")
    data = json.loads(content)

    if not isinstance(data, dict):
        raise ValueError("JSON must contain an object.")

    orders = data.get("orders")

    if not isinstance(orders, list):
        raise ValueError("JSON must contain an orders list.")

    return data


def process_csv(file):

    data = pd.read_csv(BytesIO(file.read()))

    required_columns = [
        "ProductID",
        "ProductName",
        "Category"
    ]

    missing_columns = [
        column for column in required_columns
        if column not in data.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing CSV columns: {missing_columns}"
        )

    data = data.fillna("")

    return data.to_dict(orient="records")


def process_xml(file):

    content = file.read()

    root = ET.fromstring(content)

    if root.tag != "shipments":
        raise ValueError("Invalid XML root element.")

    shipments = []

    for shipment in root.findall("shipment"):

        record = {
            "shipment_id": shipment.findtext("shipment_id"),
            "order_id": shipment.findtext("order_id"),
            "delivery_days": shipment.findtext("delivery_days"),
            "status": shipment.findtext("status")
        }

        if not record["shipment_id"] or not record["order_id"]:
            raise ValueError("Shipment ID and order ID are required.")

        try:
            record["delivery_days"] = int(record["delivery_days"])
        except (ValueError, TypeError):
            raise ValueError("Invalid delivery_days value.")

        shipments.append(record)

    return shipments
