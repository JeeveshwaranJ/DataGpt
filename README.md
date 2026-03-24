# DataGPT — Chat With Your Data

**DataGPT** is a production-ready AI-powered data analysis platform that allows users to interact with their datasets using natural language. No more complex SQL or Pandas code—just ask your data questions and get instant insights, visualizations, and predictions.

## 🚀 Features

- **Multi-format Support**: Upload CSV or Excel (XLSX) files seamlessly.
- **Automated Dataset Analysis**: Instant overview of row counts, column types, missing values, and basic statistics.
- **Natural Language Chat**: Ask questions like "Which product has the highest revenue?" or "Show monthly sales trend."
- **Intelligent Query Engine**: Translates natural language into structured data operations (filtering, aggregation, sorting).
- **Automatic Chart Generation**: AI suggests the most appropriate visualization (Bar, Line, Pie, Scatter) based on your query results.
- **AI Insights**: Automatically generates high-level insights, identifying trends, anomalies, and patterns.
- **Predictive Analytics**: Forecast future trends (e.g., "Predict next 3 months") using AI-driven time-series forecasting.
- **Modern UI/UX**: A clean, professional dashboard built with React, Tailwind CSS, and Framer Motion.

## 🛠️ Architecture

- **Frontend**: React 19, Vite, Tailwind CSS 4.
- **AI Engine**: Google Gemini AI (via `@google/genai`).
- **Data Processing**: PapaParse (CSV), XLSX (Excel), Custom JS Data Engine.
- **Visualizations**: Recharts.
- **Animations**: Framer Motion.

## 📦 Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd datagpt
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the application**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

## 💬 Example Questions

Try asking these questions to explore your data:

- "What are the top 5 categories by sales?"
- "Show me the distribution of customer ages."
- "Which region had the lowest profit last quarter?"
- "Compare revenue across different product lines."
- "Filter data where status is 'Completed' and price is greater than 100."

## 🛡️ Security

DataGPT executes data operations in a sandboxed frontend environment. It does not execute arbitrary code on your machine, ensuring that your data remains secure and private within the browser context.

---

Built with ❤️ by the DataGPT Team.
