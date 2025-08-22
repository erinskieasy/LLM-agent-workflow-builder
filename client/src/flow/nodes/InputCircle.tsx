import { useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { FolderInput } from 'lucide-react';
import { InputSheet } from '../../components/InputSheet';
import type { InputCircleData } from '../../lib/types';

export function InputCircle({ data, id }: NodeProps<InputCircleData>) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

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

  return (
    <>
      <div
        className="input-circle-node custom-node"
        onClick={() => setIsSheetOpen(true)}
        data-testid={`node-input-${id}`}
      >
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
