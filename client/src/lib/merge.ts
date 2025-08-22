import Papa from 'papaparse';
import type { Payload } from './types';

export function coerceToText(payload: Payload): string {
  if (payload.type === 'text') {
    return payload.data;
  }
  
  if (payload.type === 'json') {
    return JSON.stringify(payload.data, null, 2);
  }
  
  // CSV
  if (!Array.isArray(payload.data) || payload.data.length === 0) {
    return '';
  }
  
  const columns = Object.keys(payload.data[0] || {});
  return Papa.unparse(payload.data, { columns });
}

export function mergePayloads(inputs: Payload[]): Payload {
  if (inputs.length === 0) {
    return { type: 'text', data: '' };
  }
  
  if (inputs.length === 1) {
    return inputs[0];
  }
  
  const types = new Set(inputs.map(i => i.type));
  
  // If all inputs are the same type, merge them appropriately
  if (types.size === 1) {
    const type = inputs[0].type;
    
    if (type === 'text') {
      return {
        type: 'text',
        data: inputs.map(i => i.data as string).join('\n\n')
      };
    }
    
    if (type === 'json') {
      // Check if all are arrays
      const allArrays = inputs.every(i => Array.isArray(i.data));
      if (allArrays) {
        return {
          type: 'json',
          data: ([] as unknown[]).concat(...inputs.map(i => i.data as unknown[]))
        };
      }
      
      // Merge objects
      const merged: Record<string, unknown> = {};
      for (const input of inputs) {
        if (typeof input.data === 'object' && input.data !== null && !Array.isArray(input.data)) {
          Object.assign(merged, input.data);
        }
      }
      return { type: 'json', data: merged };
    }
    
    if (type === 'csv') {
      const rows = ([] as Record<string, string>[]).concat(
        ...inputs.map(i => i.data as Record<string, string>[])
      );
      return { type: 'csv', data: rows };
    }
  }
  
  // Mixed types - convert everything to text and join
  return {
    type: 'text',
    data: inputs.map(coerceToText).join('\n\n')
  };
}
