# %% [markdown]
# # Wind Energy Forecast Error Analysis
# 
# This notebook analyzes the wind generation forecasts compared to the actual generation for January 2024 in the UK.
# 
# The goals of this analysis are to:
# 1. Understand the error characteristics of the model (mean, median, p99).
# 2. Analyze the variation in error as the forecast horizon changes.
# 3. Analyze the variation in error at different times of the day.
# 4. Recommend a reliable wind generation capacity based on historical actuals.

# %%
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

sns.set_theme(style="whitegrid")
import warnings
warnings.filterwarnings('ignore')

# %%
# Load the datasets
# We assume the datasets are placed one directory above (in the project root)
actual_df = pd.read_csv("../actual_generation.csv", parse_dates=["startTime"])
forecast_df = pd.read_csv("../forecast_generation.csv", parse_dates=["publishTime", "startTime"])

print(f"Loaded {len(actual_df)} actual generation records.")
print(f"Loaded {len(forecast_df)} forecasted generation records.")

# %% [markdown]
# ### Merging Actuals and Forecasts
# 
# We'll merge the two datasets on the target time (`startTime`). Since there are multiple forecasts for the same target time (different horizons), the resulting DataFrame will have multiple rows per target time.
# We define Error as `Actual - Forecast`.
# - A positive error means the model UNDER-forecasted (actual was higher).
# - A negative error means the model OVER-forecasted (actual was lower).

# %%
# Merge the dataframes
merged_df = pd.merge(forecast_df, actual_df, on="startTime", suffixes=('_forecast', '_actual'))

# Define Error
merged_df['error'] = merged_df['generation_actual'] - merged_df['generation_forecast']
merged_df['abs_error'] = merged_df['error'].abs()

merged_df.head()

# %% [markdown]
# ## 1. Overall Error Characteristics
# 
# We'll compute the Mean Error, Median Error, Mean Absolute Error (MAE), and the 99th percentile of the absolute error.

# %%
mean_error = merged_df['error'].mean()
median_error = merged_df['error'].median()
mae = merged_df['abs_error'].mean()
p99_abs_error = merged_df['abs_error'].quantile(0.99)

print(f"Mean Error: {mean_error:.2f} MW")
print(f"Median Error: {median_error:.2f} MW")
print(f"Mean Absolute Error (MAE): {mae:.2f} MW")
print(f"99th Percentile Absolute Error: {p99_abs_error:.2f} MW")

plt.figure(figsize=(10, 5))
sns.histplot(merged_df['error'], bins=50, kde=True)
plt.title("Distribution of Forecast Errors (Actual - Forecast)")
plt.xlabel("Error (MW)")
plt.ylabel("Frequency")
plt.axvline(x=0, color='r', linestyle='--')
plt.show()

# %% [markdown]
# **Observation:**
# The error distribution shows how the model tends to perform overall. A mean close to 0 implies the model is relatively unbiased. The p99 absolute error tells us the magnitude of the largest expected misses (1% of the time, the error will exceed this value).

# %% [markdown]
# ## 2. Variation in Error vs. Forecast Horizon
# 
# We expect the error to increase as the forecast horizon increases (i.e. forecasting further into the future is harder).
# Let's bin the horizons into 6-hour windows and look at the Mean Absolute Error (MAE) and the spread of errors.

# %%
# Create bins for horizon hours: 0-6, 6-12, ..., 42-48
bins = np.arange(0, 50, 6)
labels = [f"{b}-{b+6}h" for b in bins[:-1]]
merged_df['horizon_bin'] = pd.cut(merged_df['horizon_hours'], bins=bins, labels=labels, right=False)

plt.figure(figsize=(12, 6))
sns.boxplot(data=merged_df, x='horizon_bin', y='error')
plt.title("Forecast Error Distribution by Horizon Bin")
plt.xlabel("Forecast Horizon (Hours)")
plt.ylabel("Error (MW)")
plt.axhline(0, color='r', linestyle='--')
plt.show()

horizon_mae = merged_df.groupby('horizon_bin')['abs_error'].mean().reset_index()

plt.figure(figsize=(12, 5))
sns.lineplot(data=horizon_mae, x='horizon_bin', y='abs_error', marker='o')
plt.title("Mean Absolute Error (MAE) vs Forecast Horizon")
plt.xlabel("Forecast Horizon Bin")
plt.ylabel("Mean Absolute Error (MW)")
plt.grid(True)
plt.show()

# %% [markdown]
# **Observation:**
# The MAE generally increases as the forecast horizon gets longer, confirming the intuition that predicting near-term weather is easier than long-term.

# %% [markdown]
# ## 3. Variation in Error vs. Time of the Day
# 
# Is the model worse at certain times of the day? Let's check the error based on the hour of the `startTime`.

# %%
merged_df['hour'] = merged_df['startTime'].dt.hour

hourly_mae = merged_df.groupby('hour')['abs_error'].mean().reset_index()

plt.figure(figsize=(12, 5))
sns.barplot(data=hourly_mae, x='hour', y='abs_error', color='skyblue')
plt.title("Mean Absolute Error (MAE) by Time of Day")
plt.xlabel("Hour of Day (UTC)")
plt.ylabel("MAE (MW)")
plt.show()

plt.figure(figsize=(12, 5))
sns.boxplot(data=merged_df, x='hour', y='error')
plt.title("Error Distribution by Time of Day")
plt.xlabel("Hour of Day (UTC)")
plt.ylabel("Error (MW)")
plt.axhline(0, color='r', linestyle='--')
plt.show()

# %% [markdown]
# **Observation:**
# This reveals any diurnal patterns in the forecasting capability. For instance, temperature inversions or transitional periods (dawn/dusk) might make wind harder to predict.

# %% [markdown]
# ## 4. Reliable Wind Generation Recommendation
# 
# Wind power generation is highly dependent on weather, and can drop to very low levels. To understand how many MW of wind power we can *reliably* expect, we must look at the bottom percentiles of the historical actual generation. 
# 
# "Reliably" is subjective. If we need to guarantee baseload capacity 95% of the time, we look at the 5th percentile. If we need 99% reliability, we look at the 1st percentile.

# %%
p1 = actual_df['generation'].quantile(0.01)
p5 = actual_df['generation'].quantile(0.05)
p10 = actual_df['generation'].quantile(0.10)
median_gen = actual_df['generation'].median()

print(f"Median Generation: {median_gen:.2f} MW")
print(f"90% Reliable Capacity (10th percentile): {p10:.2f} MW")
print(f"95% Reliable Capacity (5th percentile): {p5:.2f} MW")
print(f"99% Reliable Capacity (1st percentile): {p1:.2f} MW")

plt.figure(figsize=(12, 6))
sns.histplot(actual_df['generation'], bins=50, kde=True, color='green')
plt.axvline(p5, color='red', linestyle='--', label=f'5th Percentile: {p5:.0f} MW')
plt.axvline(median_gen, color='blue', linestyle='--', label=f'Median: {median_gen:.0f} MW')
plt.title("Distribution of Actual Wind Generation")
plt.xlabel("Wind Generation (MW)")
plt.ylabel("Frequency")
plt.legend()
plt.show()

# %% [markdown]
# ### Conclusion & Recommendation
# 
# Based on the historical actual generation for January 2024:
# - Wind generation is highly variable. 
# - While the median output is much higher, there are periods of very low wind (dull days).
# - A **95% reliability target** gives us a reliable capacity of **approx `{p5:.0f}` MW**. This means 95% of the time, the wind generates at least this much power.
# - If the grid operations can tolerate a 5% risk of shortfall (which would be backed up by gas peaker plants or storage), this is a reasonable "baseload-equivalent" figure to commit.
# - For a stricter baseload requirement without storage, the reliable capacity is significantly lower (the 1st percentile).
# 
# **Recommendation:** We can reliably expect around ** `{p5:.0f}` MW ** of wind power to be available to meet electricity demand for most critical planning purposes (95% confidence).
