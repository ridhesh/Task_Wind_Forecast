# Wind Forecast Monitoring App & Error Analysis

This repository contains the solution for the Full Stack SWE challenge involving the extraction of Actual and Forecast generation data from the UK BMRS API, performing extensive error analysis in a Jupyter Notebook, and presenting the insights via a responsive React web dashboard.

## 📁 Directory Structure

- `actual_generation.csv` / `forecast_generation.csv`: The scraped datasets from the BMRS API.
- `/analysis`: Contains `analysis.ipynb`, the Jupyter Notebook with the end-to-end data evaluation, graphs, and the reliable baseload recommendation.
- `/app`: The Vite + React + Tailwind + Recharts frontend application.

## 🚀 How to Start the Application Locally

1. Ensure you have Node.js installed.
2. Navigate into the `app` directory:
   ```bash
   cd app
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser at the Local URL provided (usually `http://localhost:5173/`).

## 📊 Running the Analysis Notebook

To view or re-run the analysis:
1. Ensure Python 3.9+ and pip are installed.
2. Install the required libraries:
   ```bash
   pip install jupyter pandas numpy matplotlib seaborn
   ```
3. Open Jupyter Notebook in the project root:
   ```bash
   jupyter notebook
   ```
4. Navigate to `analysis/analysis.ipynb` within the Jupyter UI.

## ☁️ Deployment

The frontend `app` directory is pre-configured and can be deployed directly to [Vercel](https://vercel.com/) or [Heroku](https://heroku.com/):
- **Vercel**: Import this Git repository, select `app` as the Root Directory. Vercel automatically detects Vite and builds the site beautifully.

## 🤖 AI Usage Disclosure

AI tools (specifically an integrated autonomous coding agent, LLM-based) and generic conversational assistants were utilized to iterate on error resolutions, scaffold the Vite app configuration, write python scripts and document the reasoning processes.
