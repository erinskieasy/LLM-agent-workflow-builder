import Papa from 'papaparse';

export function parseCSVFile(file: File): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(`CSV parsing errors: ${results.errors.map(e => e.message).join(', ')}`));
        } else {
          resolve(results.data as Record<string, string>[]);
        }
      },
      error: (error) => {
        reject(new Error(`CSV parsing failed: ${error.message}`));
      }
    });
  });
}

export function stringifyCSV(data: Record<string, string>[]): string {
  if (data.length === 0) return '';
  
  const columns = Object.keys(data[0]);
  return Papa.unparse(data, { columns });
}

export function validateCSVStructure(data: Record<string, string>[]): { valid: boolean; error?: string } {
  if (!Array.isArray(data)) {
    return { valid: false, error: 'Data must be an array' };
  }
  
  if (data.length === 0) {
    return { valid: false, error: 'CSV data is empty' };
  }
  
  const firstRowKeys = Object.keys(data[0]);
  if (firstRowKeys.length === 0) {
    return { valid: false, error: 'CSV rows must have at least one column' };
  }
  
  for (let i = 1; i < data.length; i++) {
    const currentKeys = Object.keys(data[i]);
    if (currentKeys.length !== firstRowKeys.length) {
      return { valid: false, error: `Row ${i + 1} has different number of columns` };
    }
  }
  
  return { valid: true };
}
