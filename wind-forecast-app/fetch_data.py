import requests
import pandas as pd
import datetime
import time

def fetch_chunked(endpoint, start_date, end_date, from_param="settlementDateFrom", to_param="settlementDateTo", date_format="%Y-%m-%d", extra_params=None):
    base_url = f"https://data.elexon.co.uk/bmrs/api/v1/datasets/{endpoint}"
    dates = pd.date_range(start=start_date, end=end_date, freq='7D').tolist()
    if pd.to_datetime(end_date) not in dates:
        dates.append(pd.to_datetime(end_date))
        
    all_data = []
    
    for i in range(len(dates)-1):
        # Calculate d_to as 7 days after d_from, but minus 1 second to avoid inclusive 8-day error
        d_val_from = dates[i]
        d_val_to = dates[i+1] - pd.Timedelta(seconds=1)
        
        # Ensure we don't go past the global end_date
        if d_val_to > pd.to_datetime(end_date) + pd.Timedelta(days=1):
             d_val_to = pd.to_datetime(end_date) + pd.Timedelta(days=1) - pd.Timedelta(seconds=1)

        d_from = d_val_from.strftime(date_format)
        d_to = d_val_to.strftime(date_format)
        
        print(f"Fetching {endpoint} from {d_from} to {d_to}...")
        
        params = {
            from_param: d_from,
            to_param: d_to
        }
        if extra_params:
            params.update(extra_params)
            
        url = base_url
        while True:
            try:
                response = requests.get(url, params=params)
                if response.status_code == 400:
                    print(f"Bad Request for {endpoint}. Params: {params}")
                    print(response.text)
                    break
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
                break
                
        time.sleep(1) # wait between chunks
        
    return pd.DataFrame(all_data)

if __name__ == "__main__":
    # Fetching Jan 2024 (Inclusive of the full month)
    df_actual = fetch_chunked("FUELHH", "2024-01-01", "2024-02-01", extra_params={"fuelType": "WIND"})
    print(f"Total FUELHH records: {len(df_actual)}")
    
    if not df_actual.empty:
        df_actual = df_actual[['startTime', 'generation']]
        df_actual['startTime'] = pd.to_datetime(df_actual['startTime'])
        df_actual = df_actual.sort_values('startTime')
        df_actual.to_csv("actual_generation.csv", index=False)
        print("Saved actual_generation.csv")

    df_forecast = fetch_chunked("WINDFOR", "2023-12-30", "2024-02-01", 
                                from_param="publishDateTimeFrom", 
                                to_param="publishDateTimeTo",
                                date_format="%Y-%m-%dT%H:%M:%SZ")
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
