import pandas as pd
import json

actual_df = pd.read_csv("actual_generation.csv")
forecast_df = pd.read_csv("forecast_generation.csv")

# We want a JSON structure that the frontend can easily filter and graph.
# {
#   "actuals": [ { "time": "2024-01-01T00:00:00Z", "generation": 1000 }, ... ],
#   "forecasts": [ { "time": "2024-01-01T00:00:00Z", "publishTime": "...", "generation": 1000, "horizon_hours": 2.5 }, ... ]
# }

output = {
    "actuals": actual_df.to_dict(orient="records"),
    "forecasts": forecast_df.to_dict(orient="records")
}

with open("app/src/data.json", "w") as f:
    json.dump(output, f)

print("Saved app/src/data.json")
