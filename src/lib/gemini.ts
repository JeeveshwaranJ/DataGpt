import { GoogleGenAI, Type } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface QueryObject {
  type: 'filter' | 'aggregation' | 'sort' | 'limit' | 'modification' | 'info';
  column?: string;
  op?: '==' | '>' | '<' | 'contains';
  value?: any;
  groupBy?: string;
  aggregate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  modificationType?: 'update' | 'add' | 'delete';
  targetRow?: number; // index
  newData?: any;
}

export const analyzeDataset = async (summary: any, fileName?: string | null): Promise<string> => {
  const prompt = `
    Analyze this dataset named "${fileName || 'Untitled'}" and provide 3-5 high-level insights.
    Focus on:
    - Key trends or patterns.
    - Potential anomalies or outliers.
    - Interesting correlations.
    - Data quality issues.

    Dataset Summary:
    ${JSON.stringify(summary, null, 2)}

    Format the output as a clean Markdown list.
  `;

  const result = await genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }]
  });
  return result.text || "No insights generated.";
};

export const processQuery = async (userQuery: string, columns: string[], dataTypes: any, fileName?: string | null): Promise<QueryObject | null> => {
  const prompt = `
    Translate this natural language question into a structured data query object.
    Dataset Name: ${fileName || 'Unknown'}
    Available Columns: ${columns.join(', ')}
    Data Types: ${JSON.stringify(dataTypes)}

    User Question: "${userQuery}"

    Return ONLY a JSON object with this structure:
    {
      "type": "filter" | "aggregation" | "sort" | "limit" | "modification" | "info",
      "column": string (optional),
      "op": "==" | ">" | "<" | "contains" (optional),
      "value": any (optional),
      "groupBy": string (optional),
      "aggregate": string (optional, column to sum/count),
      "sortBy": string (optional),
      "sortOrder": "asc" | "desc" (optional),
      "limit": number (optional),
      "modificationType": "update" | "add" | "delete" (optional),
      "targetRow": number (optional, 0-indexed row index if specified),
      "newData": object (optional, for add/update)
    }

    Examples:
    - "What is the data from this?" -> { "type": "info" }
    - "Show me row 5" -> { "type": "filter", "targetRow": 4 }
    - "Which row has the highest price?" -> { "type": "sort", "sortBy": "price", "sortOrder": "desc", "limit": 1 }
    - "What are the values in the first row?" -> { "type": "filter", "targetRow": 0 }
    - "Update row 5 price to 100" -> { "type": "modification", "modificationType": "update", "targetRow": 4, "newData": { "price": 100 } }
    - "Add a new row with product 'A' and price 50" -> { "type": "modification", "modificationType": "add", "newData": { "product": "A", "price": 50 } }
    - "Delete row 10" -> { "type": "modification", "modificationType": "delete", "targetRow": 9 }
    - "Which product has highest revenue?" -> { "type": "aggregation", "groupBy": "product", "aggregate": "revenue", "sortBy": "revenue", "sortOrder": "desc", "limit": 1 }
  `;

  const result = await genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { responseMimeType: "application/json" }
  });

  try {
    return JSON.parse(result.text || "null");
  } catch (e) {
    console.error("Failed to parse query object", e);
    return null;
  }
};

export const suggestChart = async (queryResult: any[], query: QueryObject): Promise<string> => {
  const prompt = `
    Based on this query result and the original query, suggest the best chart type.
    Options: "bar", "line", "pie", "scatter", "none".

    Query: ${JSON.stringify(query)}
    Sample Result: ${JSON.stringify(queryResult.slice(0, 3))}

    Return ONLY the chart type string.
  `;

  const result = await genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }]
  });
  const type = result.text?.trim().toLowerCase() || "none";
  return ["bar", "line", "pie", "scatter"].includes(type) ? type : "none";
};

export const predictNextMonths = async (data: any[], timeCol: string, valCol: string): Promise<any[]> => {
  const prompt = `
    Predict the next 3 months of data based on this historical time series.
    Time Column: ${timeCol}
    Value Column: ${valCol}

    Historical Data (last 12 points):
    ${JSON.stringify(data.slice(-12))}

    Return ONLY a JSON array of 3 objects representing the next 3 months.
    Each object should have the same keys as the historical data.
    Ensure the dates follow the existing pattern.
  `;

  const result = await genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { responseMimeType: "application/json" }
  });

  try {
    return JSON.parse(result.text || "[]");
  } catch (e) {
    console.error("Failed to parse prediction", e);
    return [];
  }
};
