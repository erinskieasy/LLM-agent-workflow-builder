export type Payload =
  | { type: 'text'; data: string }
  | { type: 'json'; data: unknown }
  | { type: 'csv'; data: Record<string, string>[] };

export type NodeStatus = 'idle' | 'running' | 'done' | 'error';

export type Instruction = { 
  id: string; 
  text: string; 
  enabled: boolean; 
};

export type InputCircleData = {
  mode: 'text' | 'json' | 'csv';
  text?: string;
  jsonRaw?: string;
  csvHeader?: string[];
  csvRows?: Record<string, string>[];
};

export type ProcessorData = {
  title?: string;
  instructions: Instruction[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  baseUrl?: string;
  apiKey?: string;
  lastStatus?: NodeStatus;
  lastError?: string;
  lastOutput?: string;
};

export type OutputCardData = {
  lastMerged?: string;
  lastStatus?: NodeStatus;
};

export type NodeData = InputCircleData | ProcessorData | OutputCardData;

export type CustomNode = {
  id: string;
  type: 'inputCircle' | 'processorBox' | 'outputCard';
  position: { x: number; y: number };
  data: NodeData;
};

export type CustomEdge = {
  id: string;
  source: string;
  target: string;
  type?: string;
};

export type GlobalSettings = {
  apiKey?: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
  jsonMode: boolean;
  mockMode: boolean;
};
