import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PanelLeft, Save, Trash2, FolderOpen, Plus, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiRequest, queryClient } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import type { SavedCanvas } from '@shared/schema';

interface SavedCanvasPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (canvas: SavedCanvas) => void;
  onSave: (name: string) => void;
  onOverwrite: (id: string) => void;
  currentCanvasId: string | null;
}

export function SavedCanvasPanel({
  isOpen,
  onClose,
  onLoad,
  onSave,
  onOverwrite,
  currentCanvasId,
}: SavedCanvasPanelProps) {
  const [newName, setNewName] = useState('');
  const { toast } = useToast();

  const { data: canvases = [], isLoading } = useQuery<SavedCanvas[]>({
    queryKey: ['/api/canvases'],
    enabled: isOpen,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/canvases/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/canvases'] });
      toast({ title: 'Canvas deleted' });
    },
  });

  const handleSaveNew = () => {
    const name = newName.trim();
    if (!name) return;
    onSave(name);
    setNewName('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSaveNew();
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed left-0 top-0 h-full w-80 bg-white border-r border-gray-200 shadow-lg z-50 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <PanelLeft className="w-4 h-4 text-gray-600" />
          <h2 className="font-semibold text-gray-900 text-sm">Saved Canvases</h2>
        </div>
        <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex space-x-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Canvas name..."
            className="text-sm"
          />
          <Button
            size="sm"
            onClick={handleSaveNew}
            disabled={!newName.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white shrink-0"
          >
            <Save className="w-3 h-3 mr-1" />
            Save
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        )}

        {!isLoading && canvases.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No saved canvases yet</p>
            <p className="text-xs mt-1">Enter a name above and hit Save</p>
          </div>
        )}

        {canvases.map((canvas) => (
          <div
            key={canvas.id}
            className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
              currentCanvasId === canvas.id ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-gray-900 truncate">
                  {canvas.name}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {formatDate(canvas.updatedAt)}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {(canvas.nodes as any[]).length} nodes, {(canvas.edges as any[]).length} edges
                </div>
              </div>
              <div className="flex items-center space-x-1 ml-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLoad(canvas)}
                  className="p-1 h-auto text-blue-600 hover:text-blue-700"
                  title="Load this canvas"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </Button>
                {currentCanvasId === canvas.id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOverwrite(canvas.id)}
                    className="p-1 h-auto text-green-600 hover:text-green-700"
                    title="Overwrite with current"
                  >
                    <Save className="w-3.5 h-3.5" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteMutation.mutate(canvas.id)}
                  disabled={deleteMutation.isPending}
                  className="p-1 h-auto text-red-500 hover:text-red-600"
                  title="Delete this canvas"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
