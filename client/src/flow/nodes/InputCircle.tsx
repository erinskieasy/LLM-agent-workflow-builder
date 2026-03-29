import { useState } from 'react';
import { Handle, Position, useReactFlow, type NodeProps } from 'reactflow';
import { FolderInput, X, Copy } from 'lucide-react';
import { InputSheet } from '../../components/InputSheet';
import type { InputCircleData } from '../../lib/types';

export function InputCircle({ data, id }: NodeProps<InputCircleData>) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { setNodes, setEdges, getNode } = useReactFlow();

  const getStatusText = () => {
    if (data.mode === 'csv' && data.csvRows?.length) {
      return `${data.csvRows.length} rows`;
    }
    if (data.mode === 'json' && data.jsonRaw) {
      return 'JSON ready';
    }
    if (data.mode === 'text' && data.text) {
      return 'Text ready';
    }
    return 'No data';
  };

  const getStatusColor = () => {
    if (
      (data.mode === 'csv' && data.csvRows?.length) ||
      (data.mode === 'json' && data.jsonRaw) ||
      (data.mode === 'text' && data.text)
    ) {
      return 'text-blue-600';
    }
    return 'text-gray-400';
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const current = getNode(id);
    if (!current) return;
    const newId = `input-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        ...current,
        id: newId,
        position: { x: current.position.x + 50, y: current.position.y + 50 },
        data: { ...current.data },
        selected: false,
      },
    ]);
  };

  return (
    <>
      <div
        className="input-circle-node custom-node relative"
        onClick={() => setIsSheetOpen(true)}
        data-testid={`node-input-${id}`}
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
        <div className="text-center">
          <FolderInput className="mx-auto mb-2 text-2xl text-blue-600" />
          <div className="text-xs font-medium text-blue-700">Input Data</div>
          <div className={`text-xs ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        </div>
        
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3"
          data-testid={`handle-output-${id}`}
        />
      </div>

      <InputSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        nodeId={id}
        data={data}
      />
    </>
  );
}
