# 🚀 DataGPT — Chat With Your Data

**DataGPT** is an AI-powered data analysis and editing workspace that allows users to upload datasets and interact with them using natural language.

Users can ask questions about their data, generate visualizations, modify datasets through AI commands, and export cleaned data in multiple formats.

Instead of writing complex SQL or Pandas code, DataGPT uses **Google Gemini AI** to interpret natural language and convert it into safe Pandas operations.

Example queries and commands:

• Which product has the highest revenue?
• Show monthly sales trend
• Compare revenue by region
• Delete rows where sales = 0
• Remove duplicate records
• Export the cleaned dataset as JSON

---

# ✨ Features

## 📂 Dataset Upload

Upload datasets directly into the application.

Supported formats:

* CSV
* Excel (.xlsx)

The dataset is automatically converted into a **Pandas DataFrame**.

---

## 🧠 Natural Language Data Queries

Users can analyze datasets using plain English.

Examples:

* Which product generated the highest revenue?
* Show sales trend for the last year
* Compare revenue by region
* What are the top performing categories?

The system uses **Google Gemini AI** to translate natural language queries into **Pandas operations**.

---

## ✏️ AI Data Editing (Agent-Based)

DataGPT also supports **AI-powered dataset editing**.

Users can modify datasets using simple instructions.

Examples:

* Delete rows where product = "Laptop"
* Remove duplicate records
* Filter rows where region = "Asia"
* Fill missing values

Example generated operation:

```python
df = df[df["product"] != "Laptop"]
```

The dataset updates instantly and becomes the **active working dataset**.

---

## 📊 Automatic Chart Generation

Charts are automatically created based on query results.

Supported charts:

* Line charts
* Bar charts
* Pie charts

Charts are generated using **Plotly**.

---

## 🧾 Interactive Data Table

Users can view the dataset directly in the interface.

Features include:

* Scrollable data table
* Data preview
* Viewing modified datasets
* Filtered results

---

## 📤 Export Modified Data

Users can export the cleaned or modified dataset.

Supported export formats:

* CSV
* Excel
* JSON

Example JSON export:

```json
[
  {
    "product": "Laptop",
    "price": 1200,
    "region": "Asia",
    "sales": 150
  },
  {
    "product": "Phone",
    "price": 800,
    "region": "Europe",
    "sales": 220
  }
]
```

---

# 🏗️ Architecture

User uploads dataset
↓
Dataset converted to Pandas DataFrame
↓
Gemini AI interprets user request
↓
Pandas operation executed
↓
Charts / insights / modified dataset returned

---

# 🧱 Tech Stack

Frontend
Streamlit

Backend
Python

AI Model
Google Gemini API

Data Processing
Pandas
NumPy

Visualization
Plotly

Machine Learning
Prophet (optional)

---

# 📁 Project Structure

```
DataGPT/
│
├── app.py
│
├── utils/
│   ├── file_loader.py
│   ├── dataset_summary.py
│   ├── query_agent.py
│   ├── data_editor_agent.py
│   ├── chart_generator.py
│
├── models/
│   └── prediction.py
│
├── prompts/
│   ├── pandas_agent_prompt.txt
│   └── data_edit_agent_prompt.txt
│
├── requirements.txt
│
└── README.md
```

---

# ⚙️ Installation

Clone the repository:

```
git clone https://github.com/yourusername/DataGPT.git
```

Navigate into the project:

```
cd DataGPT
```

Install dependencies:

```
pip install -r requirements.txt
```

---

# 🔑 Environment Variables

Create a `.env` file and add your Gemini API key.

Example:

```
GEMINI_API_KEY=your_api_key_here
```

---

# ▶️ Running the Application

Run the Streamlit server:

```
streamlit run app.py
```

The application will open in your browser.

---

# 💬 Example Commands

Analysis:

• Which product has the highest revenue?
• Show monthly sales trend
• Compare revenue by region

Editing:

• Delete rows where sales = 0
• Remove duplicate records
• Fill missing values

Export:

• Export cleaned dataset
• Download dataset as JSON

---

# 👨‍💻 Author

Jeeveshwaran J

AI Developer | Data Analyst

GitHub
https://github.com/JeeveshwaranJ
