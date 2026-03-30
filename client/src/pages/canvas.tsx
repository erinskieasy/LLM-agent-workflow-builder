import { useState, useEffect, useRef } from 'react';
import { Play, Plus, Settings, Rocket, PanelLeft } from 'lucide-react';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Canvas, type CanvasHandle } from '../flow/Canvas';
import { SettingsSheet } from '../components/SettingsSheet';
import { SavedCanvasPanel } from '../components/SavedCanvasPanel';
import { saveSettings, loadSettings, defaultSettings } from '../lib/storage';
import { apiRequest, queryClient } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import type { GlobalSettings } from '../lib/types';
import type { SavedCanvas } from '@shared/schema';
import type { Edge, Node } from 'reactflow';

export default function CanvasPage() {
  const [, navigate] = useLocation();
  const [settings, setSettings] = useState<GlobalSettings>(defaultSettings);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [currentCanvasId, setCurrentCanvasId] = useState<string | null>(null);
  const [pipelineStatus, setPipelineStatus] = useState({
    nodeCount: 3,
    edgeCount: 2,
    hasErrors: false,
  });
  const { toast } = useToast();
  const canvasRef = useRef<CanvasHandle>(null);

  useEffect(() => {
    const saved = loadSettings();
    if (saved) setSettings(saved);

    fetch('/api/config', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.settings) {
          setSettings(data.settings as GlobalSettings);
          saveSettings(data.settings as GlobalSettings);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveSettings = (newSettings: GlobalSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    apiRequest('PUT', '/api/config', { settings: newSettings }).catch(() => {});
  };

  const handleRunPipeline = () => {
    setIsRunning(true);
    setTimeout(() => setIsRunning(false), 2000);
  };

  const handleAddProcessor = () => {
    toast({ title: "Processor added", description: "New processing unit has been added to the canvas." });
  };

  const handleAddOutput = () => {
    toast({ title: "Output card added", description: "New output card has been added to the canvas." });
  };

  const handleAddInput = () => {
    toast({ title: "Input circle added", description: "New input circle has been added to the canvas." });
  };

  const triggerRunPipeline = () => {
    const button = document.querySelector('[data-testid="button-run-pipeline-hidden"]') as HTMLButtonElement;
    if (button) button.click();
  };

  const triggerAddProcessor = () => {
    const button = document.querySelector('[data-testid="button-add-processor-hidden"]') as HTMLButtonElement;
    if (button) button.click();
  };

  const triggerAddInput = () => {
    const button = document.querySelector('[data-testid="button-add-input-hidden"]') as HTMLButtonElement;
    if (button) button.click();
  };

  const triggerAddOutput = () => {
    const button = document.querySelector('[data-testid="button-add-output-hidden"]') as HTMLButtonElement;
    if (button) button.click();
  };

  const saveMutation = useMutation({
    mutationFn: async (name: string) => {
      const graph = canvasRef.current?.getGraph();
      if (!graph) throw new Error('No graph data');
      const res = await apiRequest('POST', '/api/canvases', {
        name,
        nodes: graph.nodes,
        edges: graph.edges,
      });
      return res.json();
    },
    onSuccess: (data: SavedCanvas) => {
      setCurrentCanvasId(data.id);
      queryClient.invalidateQueries({ queryKey: ['/api/canvases'] });
      toast({ title: 'Canvas saved', description: `"${data.name}" has been saved.` });
    },
    onError: () => {
      toast({ title: 'Save failed', variant: 'destructive' });
    },
  });

  const overwriteMutation = useMutation({
    mutationFn: async (id: string) => {
      const graph = canvasRef.current?.getGraph();
      if (!graph) throw new Error('No graph data');
      const res = await apiRequest('PATCH', `/api/canvases/${id}`, {
        nodes: graph.nodes,
        edges: graph.edges,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/canvases'] });
      toast({ title: 'Canvas updated', description: 'Changes have been saved.' });
    },
    onError: () => {
      toast({ title: 'Update failed', variant: 'destructive' });
    },
  });

  const handleLoadCanvas = (canvas: SavedCanvas) => {
    canvasRef.current?.loadGraphData(
      canvas.nodes as Node[],
      canvas.edges as Edge[]
    );
    setCurrentCanvasId(canvas.id);
    setIsPanelOpen(false);
    toast({ title: 'Canvas loaded', description: `"${canvas.name}" has been loaded.` });
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className="p-2 text-gray-500 hover:text-gray-700"
            title="Saved canvases"
          >
            <PanelLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-xl font-semibold text-gray-900">
            Processing Unit Canvas
          </h1>
          <Button
            onClick={triggerRunPipeline}
            disabled={isRunning}
            className="bg-blue-600 text-white hover:bg-blue-700"
            data-testid="button-run-pipeline"
          >
            <Play className="w-4 h-4 mr-2" />
            {isRunning ? 'Running...' : 'Test Pipeline'}
          </Button>
          <Button
            onClick={() => navigate('/deploy')}
            className="bg-green-600 text-white hover:bg-green-700"
            data-testid="button-deploy-pipeline"
          >
            <Rocket className="w-4 h-4 mr-2" />
            Deploy Pipeline
          </Button>
          <Button
            onClick={triggerAddProcessor}
            variant="outline"
            className="bg-gray-100 text-gray-700 hover:bg-gray-200"
            data-testid="button-add-processor"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Processor
          </Button>
          <Button
            onClick={triggerAddInput}
            variant="outline"
            className="bg-gray-100 text-gray-700 hover:bg-gray-200"
            data-testid="button-add-input"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Input
          </Button>
          <Button
            onClick={triggerAddOutput}
            variant="outline"
            className="bg-gray-100 text-gray-700 hover:bg-gray-200"
            data-testid="button-add-output"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Output
          </Button>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-sm text-gray-500 flex items-center space-x-2">
            <span className="status-chip bg-green-100 text-green-800">
              {pipelineStatus.nodeCount} Nodes
            </span>
            <span className="status-chip bg-blue-100 text-blue-800">
              Ready
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            title="Settings"
            data-testid="button-settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 relative">
        <Canvas
          ref={canvasRef}
          globals={settings}
          onRunPipeline={handleRunPipeline}
          onAddProcessor={handleAddProcessor}
          onAddInput={handleAddInput}
          onAddOutput={handleAddOutput}
        />
      </div>

      <SavedCanvasPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        onLoad={handleLoadCanvas}
        onSave={(name) => saveMutation.mutate(name)}
        onOverwrite={(id) => overwriteMutation.mutate(id)}
        currentCanvasId={currentCanvasId}
      />

      <SettingsSheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
        pipelineStatus={pipelineStatus}
      />
    </div>
  );
}
