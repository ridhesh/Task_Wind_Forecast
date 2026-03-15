import requests

print("Testing FUELHH with settlementDateFrom...")
url = "https://data.elexon.co.uk/bmrs/api/v1/datasets/FUELHH"
params = {
    "settlementDateFrom": "2024-01-01",
    "settlementDateTo": "2024-01-02",
    "fuelType": "WIND"
}
res = requests.get(url, params=params)
if res.status_code == 200:
    data = res.json().get("data", [])
    print(f"FUELHH records: {len(data)}")
else:
    print(f"Error {res.status_code} FUELHH: {res.text}")

print("Testing WINDFOR with settlementDateFrom...")
url2 = "https://data.elexon.co.uk/bmrs/api/v1/datasets/WINDFOR"
params2 = {
    "publishTimeFrom": "2024-01-01T00:00:00Z",
    "publishTimeTo": "2024-01-02T00:00:00Z"
}
res2 = requests.get(url2, params=params2)
if res2.status_code == 200:
    data2 = res2.json().get("data", [])
    print(f"WINDFOR publishTimeFrom records: {len(data2)}")
else:
    print(f"Error {res2.status_code} WINDFOR: {res2.text}")

params3 = {
    "settlementDateFrom": "2024-01-01",
    "settlementDateTo": "2024-01-02"
}
res3 = requests.get(url2, params=params3)
if res3.status_code == 200:
    data3 = res3.json().get("data", [])
    print(f"WINDFOR settlementDateFrom records: {len(data3)}")
else:
    print(f"Error {res3.status_code} WINDFOR: {res3.text}")
