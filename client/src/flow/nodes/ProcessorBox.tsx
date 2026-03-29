import { useState } from 'react';
import { Handle, Position, useReactFlow, type NodeProps } from 'reactflow';
import { Settings, Check, X, Copy } from 'lucide-react';
import { ProcessorSheet } from '../../components/ProcessorSheet';
import type { ProcessorData } from '../../lib/types';

export function ProcessorBox({ data, id }: NodeProps<ProcessorData>) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { setNodes, setEdges, getNode } = useReactFlow();

  const getStatusChip = () => {
    const status = data.lastStatus || 'idle';
    const colors: Record<string, string> = {
      idle: 'bg-gray-100 text-gray-600',
      running: 'bg-yellow-100 text-yellow-800 animate-pulse-slow',
      done: 'bg-green-100 text-green-800',
      error: 'bg-red-100 text-red-800',
    };

    return (
      <span className={`status-chip ${colors[status] || colors.idle}`}>
        {status}
      </span>
    );
  };

  const activeInstructions = data.instructions?.filter((i: any) => i.enabled) || [];
  const totalInstructions = data.instructions?.length || 0;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const current = getNode(id);
    if (!current) return;
    const newId = `proc-${Date.now()}`;
    const clonedData = {
      ...current.data,
      instructions: (current.data as ProcessorData).instructions?.map((i: any) => ({
        ...i,
        id: `instr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
      lastStatus: undefined,
      lastError: undefined,
      lastOutput: undefined,
    };
    setNodes((nds) => [
      ...nds,
      {
        ...current,
        id: newId,
        position: { x: current.position.x + 50, y: current.position.y + 50 },
        data: clonedData,
        selected: false,
      },
    ]);
  };

  return (
    <>
      <div
        className="w-60 p-4 custom-node relative"
        data-testid={`node-processor-${id}`}
      >
        <div className="node-action-btns absolute -top-2 -right-2 flex space-x-1 z-10">
          <button
            onClick={handleDuplicate}
            className="node-delete-btn w-5 h-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-sm"
          >
            <Copy className="w-3 h-3" />
          </button>
          <button
            onClick={handleDelete}
            className="node-delete-btn w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-sm"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-medium text-gray-900 text-sm">
              {data.title || 'Processing Unit'}
            </h3>
            <p className="text-xs text-gray-500">
              {data.model || 'gpt-4o-mini'} • temp: {data.temperature || 0.7}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusChip()}
            <button
              onClick={() => setIsSheetOpen(true)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              data-testid={`button-settings-${id}`}
            >
              <Settings className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-gray-700 mb-1">
            Instructions ({activeInstructions.length}/{totalInstructions} active)
          </div>
          
          {data.instructions?.slice(0, 3).map((instruction: any, index: number) => (
            <div
              key={instruction.id}
              className={`instruction-item ${!instruction.enabled ? 'disabled' : ''}`}
            >
              <div className="text-xs text-gray-700 pr-6">
                {instruction.text}
              </div>
              <div className="absolute right-2 top-2">
                {instruction.enabled ? (
                  <Check className="w-3 h-3 text-green-500" />
                ) : (
                  <X className="w-3 h-3 text-gray-400" />
                )}
              </div>
            </div>
          ))}
          
          {totalInstructions > 3 && (
            <div className="text-xs text-gray-500 text-center">
              +{totalInstructions - 3} more instructions
            </div>
          )}
        </div>

        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3"
          data-testid={`handle-input-${id}`}
        />
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3"
          data-testid={`handle-output-${id}`}
        />
      </div>

      <ProcessorSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        nodeId={id}
        data={data}
      />
    </>
  );
}
