# Wind Power Forecast Monitoring & Analysis

This project is a submission for the SWE Challenge. It consists of a React-based wind forecast monitoring dashboard and a detailed statistical analysis of forecast accuracy and grid reliability.

## 🚀 Components

### 1. Forecast Monitoring App (`/app`)
A real-time dashboard to visualize actual vs. forecasted wind power generation.
- **Features**:
  - Interactive date/time range selection.
  - Configurable forecast horizon (H-hours ahead).
  - Premium, responsive UI with mobile support (hamburger menu).
  - Built with React, Recharts, and Tailwind CSS.

### 2. Data Analysis (`analysis.ipynb`)
A Jupyter Notebook containing:
- **Error Metrics**: Calculation of MAE, Median, and P99 error.
- **Horizon Analysis**: How forecast accuracy varies with look-ahead time.
- **Diurnal Analysis**: Error patterns by hour of day.
- **Reliability Recommendation**: Statistical determination of a reliable MW capacity (P90) for grid planning.

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python 3.10+ with `pandas`, `numpy`, `matplotlib`, and `seaborn`

### Running the App
1. Navigate to the `app` directory:
   ```bash
   cd app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Running the Analysis
1. Open the `analysis.ipynb` file in any Jupyter environment (JupyterLab, VS Code, etc.).
2. Ensure `actual_generation.csv` and `app/src/data.json` are present in their respective paths.
3. Run all cells to see the results and visualizations.

## 📊 Key Findings
- **Forecast Accuracy**: The overall Mean Absolute Error (MAE) is approximately **2,069 MW**.
- **Reliability Floor**: Based on the P90 metric (generation exceeded 90% of the time), a reliable capacity of **5,088 MW** is recommended for grid planning.

## 🤖 AI Tool Usage
This project was developed with assistance from **Antigravity (Google DeepMind)**.
- **UI Development**: AI assisted in resolving TypeScript errors and enhancing visual aesthetics.
- **Analysis**: AI assisted in data processing and statistical derivations.
- **Verification**: AI assisted in ensuring logic alignment with challenge requirements.

---
Submitted by: [Your Name]
Deploeyd Link: [Link if available]
Demo Video: [Link if available]
