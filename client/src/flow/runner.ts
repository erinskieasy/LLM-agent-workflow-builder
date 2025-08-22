import { runProcessor } from '../lib/openaiClient';
import { mergePayloads } from '../lib/merge';
import type { Payload, CustomNode, CustomEdge, InputCircleData, ProcessorData, GlobalSettings } from '../lib/types';

export async function runPipeline({
  nodes,
  edges,
  globals,
  onNodeUpdate
}: {
  nodes: CustomNode[];
  edges: CustomEdge[];
  globals: GlobalSettings;
  onNodeUpdate: (nodeId: string, status: string, output?: string, error?: string) => void;
}) {
  // Build edge maps for topological sorting
  const inEdgesByTarget = new Map<string, CustomEdge[]>();
  const outEdgesBySource = new Map<string, CustomEdge[]>();
  
  for (const edge of edges) {
    if (!inEdgesByTarget.has(edge.target)) {
      inEdgesByTarget.set(edge.target, []);
    }
    inEdgesByTarget.get(edge.target)!.push(edge);
    
    if (!outEdgesBySource.has(edge.source)) {
      outEdgesBySource.set(edge.source, []);
    }
    outEdgesBySource.get(edge.source)!.push(edge);
  }

  // Calculate in-degrees for topological sort
  const indegree = new Map<string, number>();
  for (const node of nodes) {
    indegree.set(node.id, (inEdgesByTarget.get(node.id) || []).length);
  }

  // Kahn's algorithm for topological sorting and cycle detection
  const queue: string[] = nodes
    .filter(node => (indegree.get(node.id) || 0) === 0)
    .map(node => node.id);
  
  const topologicalOrder: string[] = [];
  const indegCopy = new Map(indegree);
  
  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    topologicalOrder.push(nodeId);
    
    const outEdges = outEdgesBySource.get(nodeId) || [];
    for (const edge of outEdges) {
      const targetId = edge.target;
      const newIndeg = (indegCopy.get(targetId) || 0) - 1;
      indegCopy.set(targetId, newIndeg);
      
      if (newIndeg === 0) {
        queue.push(targetId);
      }
    }
  }

  // Check for cycles
  if (topologicalOrder.length !== nodes.length) {
    throw new Error('Graph contains a cycle');
  }

  // Execute nodes in topological order
  const outputs = new Map<string, Payload>();
  
  const getNode = (id: string) => nodes.find(n => n.id === id)!;

  for (const nodeId of topologicalOrder) {
    const node = getNode(nodeId);
    const inEdges = inEdgesByTarget.get(nodeId) || [];
    const upstreamPayloads = inEdges
      .map(edge => outputs.get(edge.source))
      .filter(Boolean) as Payload[];

    try {
      if (node.type === 'inputCircle') {
        onNodeUpdate(nodeId, 'running');
        
        const data = node.data as InputCircleData;
        let payload: Payload;
        
        if (data.mode === 'text') {
          payload = { type: 'text', data: data.text || '' };
        } else if (data.mode === 'json') {
          try {
            const parsed = JSON.parse(data.jsonRaw || '{}');
            payload = { type: 'json', data: parsed };
          } catch (error) {
            throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : 'Parse error'}`);
          }
        } else {
          // CSV
          payload = { type: 'csv', data: data.csvRows || [] };
        }
        
        outputs.set(nodeId, payload);
        onNodeUpdate(nodeId, 'done');
        continue;
      }

      if (node.type === 'processorBox') {
        onNodeUpdate(nodeId, 'running');
        
        const merged = mergePayloads(upstreamPayloads);
        const processorData = node.data as ProcessorData;
        
        const apiKey = processorData.apiKey || globals.apiKey;
        const baseUrl = processorData.baseUrl || globals.baseUrl;
        const model = processorData.model || globals.model;
        const temperature = processorData.temperature ?? globals.temperature;
        const maxTokens = processorData.maxTokens ?? globals.maxTokens;
        const jsonMode = processorData.jsonMode ?? globals.jsonMode;

        const enabledInstructions = (processorData.instructions || [])
          .filter(i => i.enabled && i.text.trim())
          .map(i => i.text);

        const userContent = {
          instructions: enabledInstructions,
          input: merged,
          expectations: jsonMode ? 'Return strictly valid JSON.' : ''
        };

        const content = await runProcessor({
          baseUrl,
          apiKey,
          model,
          temperature,
          maxTokens,
          jsonMode,
          userContent
        });

        outputs.set(nodeId, { type: 'text', data: content });
        onNodeUpdate(nodeId, 'done', content);
        continue;
      }

      if (node.type === 'outputCard') {
        onNodeUpdate(nodeId, 'running');
        
        const merged = mergePayloads(upstreamPayloads);
        const finalText = merged.type === 'text' 
          ? merged.data 
          : (merged.data?.toString?.() || JSON.stringify(merged.data));
        
        outputs.set(nodeId, { type: 'text', data: finalText });
        onNodeUpdate(nodeId, 'done', finalText);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      onNodeUpdate(nodeId, 'error', undefined, errorMessage);
      throw error; // Stop pipeline execution on error
    }
  }

  return outputs;
}
