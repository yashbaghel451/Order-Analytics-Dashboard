import requests

BASE_URL = "http://127.0.0.1:5000"

test_files = [
    ("json", "data/Orders.json"),
    ("csv", "data/Products.csv"),
    ("xml", "data/Shipment.xml")
]

for file_type, file_path in test_files:

    url = f"{BASE_URL}/ingest/{file_type}"

    with open(file_path, "rb") as file:

        response = requests.post(
            url,
            files={"file": file}
        )

    print(f"\n{file_type.upper()} RESPONSE")
    print("HTTP Status:", response.status_code)
    print("Response:", response.json())
