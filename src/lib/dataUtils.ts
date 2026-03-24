import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export interface DataRow {
  [key: string]: any;
}

export interface DatasetSummary {
  rowCount: number;
  columnCount: number;
  columns: string[];
  dataTypes: { [key: string]: string };
  missingValues: { [key: string]: number };
  statistics: { [key: string]: any };
  sampleData: DataRow[];
}

export const parseFile = (file: File): Promise<DataRow[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => resolve(results.data as DataRow[]),
        error: (error) => reject(error),
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        resolve(jsonData as DataRow[]);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error('Unsupported file format. Please upload CSV or Excel.'));
    }
  });
};

export const getDatasetSummary = (data: DataRow[]): DatasetSummary => {
  if (!data || data.length === 0) {
    return {
      rowCount: 0,
      columnCount: 0,
      columns: [],
      dataTypes: {},
      missingValues: {},
      statistics: {},
      sampleData: [],
    };
  }

  const columns = Object.keys(data[0]);
  const rowCount = data.length;
  const columnCount = columns.length;

  const dataTypes: { [key: string]: string } = {};
  const missingValues: { [key: string]: number } = {};
  const statistics: { [key: string]: any } = {};

  columns.forEach((col) => {
    let type = 'string';
    let missing = 0;
    const values: any[] = [];

    data.forEach((row) => {
      const val = row[col];
      if (val === null || val === undefined || val === '') {
        missing++;
      } else {
        values.push(val);
        if (typeof val === 'number') type = 'number';
        else if (val instanceof Date) type = 'date';
        else if (typeof val === 'boolean') type = 'boolean';
      }
    });

    dataTypes[col] = type;
    missingValues[col] = missing;

    if (type === 'number' && values.length > 0) {
      const nums = values.filter((v) => typeof v === 'number');
      statistics[col] = {
        min: Math.min(...nums),
        max: Math.max(...nums),
        avg: nums.reduce((a, b) => a + b, 0) / nums.length,
      };
    }
  });

  return {
    rowCount,
    columnCount,
    columns,
    dataTypes,
    missingValues,
    statistics,
    sampleData: data.slice(0, 5),
  };
};

export const executeQuery = (data: DataRow[], query: any): any[] => {
  let result = [...data];

  // Handle direct row access if targetRow is provided
  if (query.type === 'filter' && query.targetRow !== undefined) {
    return data[query.targetRow] ? [data[query.targetRow]] : [];
  }

  // Handle filtering
  if (query.type === 'filter' || (query.column && query.op)) {
    const col = query.column;
    const op = query.op;
    const val = query.value;

    result = result.filter((row) => {
      const rowVal = row[col];
      switch (op) {
        case '==': return rowVal == val;
        case '>': return Number(rowVal) > Number(val);
        case '<': return Number(rowVal) < Number(val);
        case 'contains': return String(rowVal).toLowerCase().includes(String(val).toLowerCase());
        default: return true;
      }
    });
  }

  // Handle aggregation
  if (query.groupBy) {
    const groups: { [key: string]: any } = {};
    result.forEach((row) => {
      const key = String(row[query.groupBy]);
      if (!groups[key]) {
        groups[key] = { 
          [query.groupBy]: row[query.groupBy], // Keep original type if possible
          count: 0, 
          [query.aggregate || 'total']: 0 
        };
      }
      groups[key].count++;
      if (query.aggregate) {
        const numVal = Number(row[query.aggregate]);
        if (!isNaN(numVal)) {
          groups[key][query.aggregate] += numVal;
        }
      }
    });
    result = Object.values(groups);
  }

  // Handle sorting
  if (query.sortBy) {
    result.sort((a, b) => {
      const valA = a[query.sortBy];
      const valB = b[query.sortBy];
      
      if (typeof valA === 'number' && typeof valB === 'number') {
        return query.sortOrder === 'desc' ? valB - valA : valA - valB;
      }
      
      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      
      if (query.sortOrder === 'desc') {
        return strB > strA ? 1 : (strB < strA ? -1 : 0);
      } else {
        return strA > strB ? 1 : (strA < strB ? -1 : 0);
      }
    });
  }

  // Handle limit
  if (query.limit) {
    result = result.slice(0, query.limit);
  }

  return result;
};
