import requests
url = "https://data.elexon.co.uk/bmrs/api/v1/swagger.json"
res = requests.get(url)
sw = res.json()

if '/datasets/FUELHH' in sw['paths']:
    print("FUELHH parameters:")
    for p in sw['paths']['/datasets/FUELHH']['get'].get('parameters', []):
        print(f" - {p['name']}: {p.get('description', '')}")

if '/datasets/WINDFOR' in sw['paths']:
    print("WINDFOR parameters:")
    for p in sw['paths']['/datasets/WINDFOR']['get'].get('parameters', []):
        print(f" - {p['name']}: {p.get('description', '')}")
