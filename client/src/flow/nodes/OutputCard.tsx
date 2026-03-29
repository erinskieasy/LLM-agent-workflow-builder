import { Handle, Position, useReactFlow, type NodeProps } from 'reactflow';
import { Copy, Download, X, ClipboardCopy } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import type { OutputCardData } from '../../lib/types';

export function OutputCard({ data, id }: NodeProps<OutputCardData>) {
  const { toast } = useToast();
  const { setNodes, setEdges, getNode } = useReactFlow();
  
  const content = data.lastMerged || '';
  const isEmpty = !content.trim();

  const handleCopy = async () => {
    if (isEmpty) return;
    
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "Copied to clipboard",
        description: "Output text has been copied to your clipboard.",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (isEmpty) return;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `output-${id}-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Output file is being downloaded.",
    });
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
    const newId = `output-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        ...current,
        id: newId,
        position: { x: current.position.x + 50, y: current.position.y + 50 },
        data: { ...current.data, lastMerged: undefined, lastStatus: undefined },
        selected: false,
      },
    ]);
  };

  const getStatusColor = () => {
    if (data.lastStatus === 'done') return 'bg-green-100 text-green-800';
    if (data.lastStatus === 'running') return 'bg-yellow-100 text-yellow-800';
    if (data.lastStatus === 'error') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-600';
  };

  return (
    <div
      className="w-80 p-4 custom-node relative"
      data-testid={`node-output-${id}`}
    >
      <div className="node-action-btns absolute -top-2 -right-2 flex space-x-1 z-10">
        <button
          onClick={handleDuplicate}
          className="node-delete-btn w-5 h-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-sm"
        >
          <ClipboardCopy className="w-3 h-3" />
        </button>
        <button
          onClick={handleDelete}
          className="node-delete-btn w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-sm"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-gray-900 text-sm">Output Results</h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            disabled={isEmpty}
            className="p-1 h-auto"
            data-testid={`button-copy-${id}`}
          >
            <Copy className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            disabled={isEmpty}
            className="p-1 h-auto"
            data-testid={`button-download-${id}`}
          >
            <Download className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 h-32 overflow-y-auto text-sm text-gray-700 mb-3">
        {isEmpty ? (
          <div className="text-gray-400 italic">
            No output yet. Run the pipeline to see results.
          </div>
        ) : (
          <div className="whitespace-pre-wrap font-mono text-xs">
            {content}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500">
          {isEmpty ? 'Waiting for input' : `Generated ${content.length} characters`}
        </span>
        {data.lastStatus && (
          <span className={`status-chip ${getStatusColor()}`}>
            {data.lastStatus}
          </span>
        )}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3"
        data-testid={`handle-input-${id}`}
      />
    </div>
  );
}
