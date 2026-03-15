import requests
import pandas as pd
import datetime
import time

def fetch_chunked(endpoint, start_date, end_date, extra_params=None):
    base_url = f"https://data.elexon.co.uk/bmrs/api/v1/datasets/{endpoint}"
    dates = pd.date_range(start=start_date, end=end_date, freq='7D').tolist()
    if pd.to_datetime(end_date) not in dates:
        dates.append(pd.to_datetime(end_date))
        
    all_data = []
    
    for i in range(len(dates)-1):
        d_from = dates[i].strftime('%Y-%m-%d')
        # to make it exclusive if needed, but the API says 'inclusive'.
        d_to = (dates[i+1] - pd.Timedelta(days=1)).strftime('%Y-%m-%d')
        
        # for the last chunk, make sure d_to goes exactly to end_date
        if i == len(dates) - 2:
            d_to = dates[i+1].strftime('%Y-%m-%d')
            
        print(f"Fetching {endpoint} from {d_from} to {d_to}...")
        
        params = {
            "settlementDateFrom": d_from,
            "settlementDateTo": d_to
        }
        if extra_params:
            params.update(extra_params)
            
        url = base_url
        while True:
            try:
                response = requests.get(url, params=params)
                response.raise_for_status()
                data = response.json()
                items = data.get("data", [])
                all_data.extend(items)
                
                # Check pagination
                if "meta" in data and "links" in data["meta"]:
                    links = data["meta"]["links"]
                    next_url = next((link["href"] for link in links if link["rel"] == "next"), None)
                    if next_url:
                        url = "https://data.elexon.co.uk" + next_url
                        params = {} # params already contained in next_url
                        time.sleep(0.5)
                    else:
                        break
                else:
                    break
            except Exception as e:
                print(f"Error fetching {endpoint}:", e)
                try:
                    print(response.text)
                except:
                    pass
                break
                
        time.sleep(1) # wait between chunks
        
    return pd.DataFrame(all_data)

if __name__ == "__main__":
    df_actual = fetch_chunked("FUELHH", "2024-01-01", "2024-01-31", extra_params={"fuelType": "WIND"})
    print(f"Total FUELHH records: {len(df_actual)}")
    
    if not df_actual.empty:
        df_actual = df_actual[['startTime', 'generation']]
        df_actual['startTime'] = pd.to_datetime(df_actual['startTime'])
        df_actual = df_actual.sort_values('startTime')
        df_actual.to_csv("actual_generation.csv", index=False)
        print("Saved actual_generation.csv")

    df_forecast = fetch_chunked("WINDFOR", "2024-01-01", "2024-01-31")
    print(f"Total WINDFOR records: {len(df_forecast)}")
    
    if not df_forecast.empty:
        if 'startTime' in df_forecast.columns and 'publishTime' in df_forecast.columns:
            df_forecast['startTime'] = pd.to_datetime(df_forecast['startTime'])
            df_forecast['publishTime'] = pd.to_datetime(df_forecast['publishTime'])
            
            df_forecast['horizon_hours'] = (df_forecast['startTime'] - df_forecast['publishTime']).dt.total_seconds() / 3600.0
            
            df_forecast = df_forecast[(df_forecast['horizon_hours'] >= 0) & (df_forecast['horizon_hours'] <= 48)]
            
            df_forecast = df_forecast[['publishTime', 'startTime', 'generation', 'horizon_hours']]
            df_forecast = df_forecast.sort_values(['startTime', 'publishTime'])
            df_forecast.to_csv("forecast_generation.csv", index=False)
            print("Saved forecast_generation.csv")
        else:
            print("Required columns missing in WINDFOR")
            print(df_forecast.columns)
