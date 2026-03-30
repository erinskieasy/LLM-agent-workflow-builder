import { useCallback, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
  type NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { InputCircle } from './nodes/InputCircle';
import { ProcessorBox } from './nodes/ProcessorBox';
import { OutputCard } from './nodes/OutputCard';
import { runPipeline } from './runner';
import { saveGraph, loadGraph } from '../lib/storage';
import type { CustomNode, CustomEdge, GlobalSettings } from '../lib/types';
import { useToast } from '../hooks/use-toast';

const nodeTypes: NodeTypes = {
  inputCircle: InputCircle,
  processorBox: ProcessorBox,
  outputCard: OutputCard,
};

interface CanvasProps {
  globals: GlobalSettings;
  onRunPipeline: () => void;
  onAddProcessor: () => void;
  onAddInput: () => void;
  onAddOutput: () => void;
}

export interface CanvasHandle {
  getGraph: () => { nodes: CustomNode[]; edges: CustomEdge[] };
  loadGraphData: (nodes: Node[], edges: Edge[]) => void;
}

const defaultNodes: Node[] = [
  {
    id: 'input-1',
    type: 'inputCircle',
    position: { x: 100, y: 200 },
    data: {
      mode: 'text',
      text: '',
    },
  },
  {
    id: 'processor-1',
    type: 'processorBox',
    position: { x: 300, y: 150 },
    data: {
      title: 'Processing Unit',
      instructions: [
        { id: '1', text: 'Analyze the input data', enabled: true },
        { id: '2', text: 'Generate insights summary', enabled: true },
        { id: '3', text: 'Export as JSON', enabled: false },
      ],
    },
  },
  {
    id: 'output-1',
    type: 'outputCard',
    position: { x: 600, y: 180 },
    data: {},
  },
];

const defaultEdges: Edge[] = [
  {
    id: 'input-1-processor-1',
    source: 'input-1',
    target: 'processor-1',
    type: 'smoothstep',
  },
  {
    id: 'processor-1-output-1',
    source: 'processor-1',
    target: 'output-1',
    type: 'smoothstep',
  },
];

export const Canvas = forwardRef<CanvasHandle, CanvasProps>(function Canvas(
  { globals, onRunPipeline, onAddProcessor, onAddInput, onAddOutput },
  ref
) {
  const [nodes, setNodes, onNodesChange] = useNodesState(defaultNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(defaultEdges);
  const [isRunning, setIsRunning] = useState(false);
  const { toast } = useToast();

  useImperativeHandle(ref, () => ({
    getGraph: () => ({
      nodes: nodes as CustomNode[],
      edges: edges as CustomEdge[],
    }),
    loadGraphData: (newNodes: Node[], newEdges: Edge[]) => {
      setNodes(newNodes);
      setEdges(newEdges);
    },
  }));

  useEffect(() => {
    const saved = loadGraph();
    if (saved) {
      setNodes(saved.nodes as Node[]);
      setEdges(saved.edges as Edge[]);
    }
  }, [setNodes, setEdges]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      saveGraph({ nodes: nodes as CustomNode[], edges: edges as CustomEdge[] });
    }, 1000);
    return () => clearTimeout(timeout);
  }, [nodes, edges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleRunPipeline = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    onRunPipeline();

    try {
      await runPipeline({
        nodes: nodes as CustomNode[],
        edges: edges as CustomEdge[],
        globals,
        onNodeUpdate: (nodeId, status, output, error) => {
          setNodes((nds) =>
            nds.map((node) => {
              if (node.id === nodeId) {
                const updatedData: any = {
                  ...node.data,
                  lastStatus: status,
                  lastOutput: output,
                  lastError: error,
                };
                
                if (node.type === 'outputCard' && output) {
                  updatedData.lastMerged = output;
                }
                
                return {
                  ...node,
                  data: updatedData,
                };
              }
              return node;
            })
          );
        },
      });

      toast({
        title: "Pipeline completed successfully",
        description: "All nodes have been processed.",
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('cycle')) {
        toast({
          title: "Graph contains a cycle",
          description: "Please remove the circular dependencies and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Pipeline execution failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleAddProcessor = () => {
    const newId = `processor-${Date.now()}`;
    const newNode: Node = {
      id: newId,
      type: 'processorBox',
      position: { x: Math.random() * 400 + 200, y: Math.random() * 200 + 100 },
      data: {
        title: 'Processing Unit',
        instructions: [
          { id: '1', text: 'Process the input', enabled: true },
        ],
      },
    };

    setNodes((nds) => [...nds, newNode]);
    onAddProcessor();
  };

  const handleAddInput = () => {
    const newId = `input-${Date.now()}`;
    const newNode: Node = {
      id: newId,
      type: 'inputCircle',
      position: { x: Math.random() * 100 + 50, y: Math.random() * 200 + 100 },
      data: {
        mode: 'text',
        text: '',
      },
    };

    setNodes((nds) => [...nds, newNode]);
    onAddInput();
  };

  const handleAddOutput = () => {
    const newId = `output-${Date.now()}`;
    const newNode: Node = {
      id: newId,
      type: 'outputCard',
      position: { x: Math.random() * 200 + 500, y: Math.random() * 200 + 100 },
      data: {},
    };

    setNodes((nds) => [...nds, newNode]);
    onAddOutput();
  };

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="top-right"
        className="bg-canvas-bg"
        data-testid="flow-canvas"
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
      
      <button
        onClick={handleRunPipeline}
        disabled={isRunning}
        className="hidden"
        data-testid="button-run-pipeline-hidden"
      />
      <button
        onClick={handleAddProcessor}
        className="hidden"
        data-testid="button-add-processor-hidden"
      />
      <button
        onClick={handleAddInput}
        className="hidden"
        data-testid="button-add-input-hidden"
      />
      <button
        onClick={handleAddOutput}
        className="hidden"
        data-testid="button-add-output-hidden"
      />
    </div>
  );
});
