import type { CustomNode, CustomEdge, GlobalSettings } from './types';

const STORAGE_KEY = 'pu_canvas_graph_v1';
const SETTINGS_KEY = 'pu_canvas_settings_v1';

export interface GraphData {
  nodes: CustomNode[];
  edges: CustomEdge[];
}

export function saveGraph(data: GraphData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save graph to localStorage:', error);
  }
}

export function loadGraph(): GraphData | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load graph from localStorage:', error);
    return null;
  }
}

export function saveSettings(settings: GlobalSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings to localStorage:', error);
  }
}

export function loadSettings(): GlobalSettings | null {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (!stored) return null;
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load settings from localStorage:', error);
    return null;
  }
}

export const defaultSettings: GlobalSettings = {
  baseUrl: 'https://api.openai.com',
  model: 'gpt-4o-mini',
  temperature: 0.7,
  maxTokens: 4096,
  jsonMode: false,
  mockMode: false,
};
