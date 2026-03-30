import { useState, useEffect, useRef } from 'react';
import { useReactFlow } from 'reactflow';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Plus, GripVertical } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import type { ProcessorData, Instruction } from '../lib/types';

interface ProcessorSheetProps {
  isOpen: boolean;
  onClose: () => void;
  nodeId: string;
  data: ProcessorData;
}

export function ProcessorSheet({ isOpen, onClose, nodeId, data }: ProcessorSheetProps) {
  const { setNodes } = useReactFlow();
  const { toast } = useToast();
  
  const [title, setTitle] = useState(data.title || 'Processing Unit');
  const [instructions, setInstructions] = useState<Instruction[]>(data.instructions || []);
  const [model, setModel] = useState(data.model || 'default');
  const [temperature, setTemperature] = useState([data.temperature || 0.7]);
  const [maxTokens, setMaxTokens] = useState(data.maxTokens || 4096);
  const [jsonMode, setJsonMode] = useState(data.jsonMode || false);
  const [baseUrl, setBaseUrl] = useState(data.baseUrl || '');
  const [apiKey, setApiKey] = useState(data.apiKey || '');

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const addInstruction = () => {
    const newInstruction: Instruction = {
      id: Date.now().toString(),
      text: '',
      enabled: true,
    };
    setInstructions([...instructions, newInstruction]);
  };

  const updateInstruction = (id: string, field: keyof Instruction, value: string | boolean) => {
    setInstructions(instructions.map(inst => 
      inst.id === id ? { ...inst, [field]: value } : inst
    ));
  };

  const deleteInstruction = (id: string) => {
    setInstructions(instructions.filter(inst => inst.id !== id));
  };

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
      const newInstructions = [...instructions];
      const [moved] = newInstructions.splice(dragIndex, 1);
      newInstructions.splice(dragOverIndex, 0, moved);
      setInstructions(newInstructions);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleApply = () => {
    const newData: ProcessorData = {
      ...data,
      title,
      instructions,
      model: model === 'default' ? undefined : model || undefined,
      temperature: temperature[0],
      maxTokens,
      jsonMode,
      baseUrl: baseUrl || undefined,
      apiKey: apiKey || undefined,
    };

    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === nodeId ? { ...node, data: newData } : node
      )
    );

    toast({
      title: "Processor configuration saved",
      description: "Settings have been applied to the processing node.",
    });

    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-96 sm:max-w-96 overflow-y-auto" data-testid="sheet-processor-config">
        <SheetHeader>
          <SheetTitle>Processor Configuration</SheetTitle>
          <SheetDescription>
            Configure the processing instructions and model settings.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="processor-title">Title</Label>
              <Input
                id="processor-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Processing Unit"
                className="mt-1"
                data-testid="input-processor-title"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Instructions</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={addInstruction}
                data-testid="button-add-instruction"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add
              </Button>
            </div>
            
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {instructions.map((instruction, index) => (
                <div
                  key={instruction.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-start space-x-2 p-2 border rounded-lg transition-all ${
                    dragIndex === index ? 'opacity-40 scale-95' : ''
                  } ${
                    dragOverIndex === index && dragIndex !== index
                      ? 'border-blue-400 bg-blue-50'
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center space-y-1 mt-1">
                    <GripVertical className="w-4 h-4 text-gray-400 cursor-grab active:cursor-grabbing" />
                    <Switch
                      checked={instruction.enabled}
                      onCheckedChange={(checked) => 
                        updateInstruction(instruction.id, 'enabled', checked)
                      }
                      data-testid={`switch-instruction-${index}`}
                    />
                  </div>
                  
                  <Textarea
                    value={instruction.text}
                    onChange={(e) => 
                      updateInstruction(instruction.id, 'text', e.target.value)
                    }
                    placeholder="Enter instruction..."
                    className="flex-1 min-h-[60px]"
                    data-testid={`textarea-instruction-${index}`}
                  />
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteInstruction(instruction.id)}
                    className="text-red-600 hover:text-red-700 mt-2"
                    data-testid={`button-delete-instruction-${index}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-medium">Model Settings</Label>
            
            <div>
              <Label htmlFor="model-select">Model (leave empty for global default)</Label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="mt-1" data-testid="select-model">
                  <SelectValue placeholder="Use global default" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Use global default</SelectItem>
                  <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                  <SelectItem value="gpt-4o-mini">gpt-4o-mini</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">gpt-3.5-turbo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Temperature: {temperature[0]}</Label>
              <Slider
                value={temperature}
                onValueChange={setTemperature}
                max={2}
                min={0}
                step={0.1}
                className="mt-2"
                data-testid="slider-temperature"
              />
            </div>

            <div>
              <Label htmlFor="max-tokens">Max Tokens</Label>
              <Input
                id="max-tokens"
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value) || 4096)}
                className="mt-1"
                data-testid="input-max-tokens"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="json-mode">JSON Mode</Label>
              <Switch
                id="json-mode"
                checked={jsonMode}
                onCheckedChange={setJsonMode}
                data-testid="switch-json-mode"
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-medium">API Override (optional)</Label>
            
            <div>
              <Label htmlFor="base-url">Base URL</Label>
              <Input
                id="base-url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="Use global default"
                className="mt-1"
                data-testid="input-base-url"
              />
            </div>

            <div>
              <Label htmlFor="api-key">API Key</Label>
              <Input
                id="api-key"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Use global default"
                className="mt-1"
                data-testid="input-api-key"
              />
            </div>
          </div>

          {data.lastError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <Label className="text-sm font-medium text-red-800">Last Error</Label>
              <p className="text-sm text-red-700 mt-1">{data.lastError}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleApply} data-testid="button-apply-processor">
              Apply
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
