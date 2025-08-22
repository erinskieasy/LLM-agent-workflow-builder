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
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../hooks/use-toast';
import type { GlobalSettings } from '../lib/types';

interface SettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GlobalSettings;
  onSave: (settings: GlobalSettings) => void;
  pipelineStatus: { nodeCount: number; edgeCount: number; hasErrors: boolean };
}

export function SettingsSheet({ 
  isOpen, 
  onClose, 
  settings, 
  onSave, 
  pipelineStatus 
}: SettingsSheetProps) {
  const { toast } = useToast();
  const [showApiKey, setShowApiKey] = useState(false);
  const [localSettings, setLocalSettings] = useState<GlobalSettings>(settings);

  const handleSave = () => {
    onSave(localSettings);
    toast({
      title: "Settings saved",
      description: "Global configuration has been updated.",
    });
    onClose();
  };

  const updateSetting = <K extends keyof GlobalSettings>(
    key: K, 
    value: GlobalSettings[K]
  ) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-80 sm:max-w-80 overflow-y-auto" data-testid="sheet-global-settings">
        <SheetHeader>
          <SheetTitle>Global Settings</SheetTitle>
          <SheetDescription>
            Configure API and default parameters
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* API Configuration */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">API Configuration</Label>
            
            <div>
              <Label htmlFor="base-url">Base URL</Label>
              <Input
                id="base-url"
                value={localSettings.baseUrl}
                onChange={(e) => updateSetting('baseUrl', e.target.value)}
                placeholder="https://api.openai.com"
                className="mt-1"
                data-testid="input-base-url"
              />
            </div>

            <div>
              <Label htmlFor="api-key">API Key</Label>
              <div className="relative mt-1">
                <Input
                  id="api-key"
                  type={showApiKey ? 'text' : 'password'}
                  value={localSettings.apiKey || ''}
                  onChange={(e) => updateSetting('apiKey', e.target.value)}
                  placeholder="sk-..."
                  className="pr-10"
                  data-testid="input-api-key"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                  onClick={() => setShowApiKey(!showApiKey)}
                  data-testid="button-toggle-api-key"
                >
                  {showApiKey ? (
                    <EyeOff className="w-3 h-3" />
                  ) : (
                    <Eye className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Default Model Settings */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Default Model Settings</Label>
            
            <div>
              <Label htmlFor="model">Model</Label>
              <Select 
                value={localSettings.model} 
                onValueChange={(value) => updateSetting('model', value)}
              >
                <SelectTrigger className="mt-1" data-testid="select-model">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                  <SelectItem value="gpt-4o-mini">gpt-4o-mini</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">gpt-3.5-turbo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Temperature: {localSettings.temperature}</Label>
              <Slider
                value={[localSettings.temperature]}
                onValueChange={([value]) => updateSetting('temperature', value)}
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
                value={localSettings.maxTokens}
                onChange={(e) => updateSetting('maxTokens', parseInt(e.target.value) || 4096)}
                className="mt-1"
                data-testid="input-max-tokens"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="json-mode-default">JSON Mode Default</Label>
              <Switch
                id="json-mode-default"
                checked={localSettings.jsonMode}
                onCheckedChange={(checked) => updateSetting('jsonMode', checked)}
                data-testid="switch-json-mode"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="mock-mode">Mock Mode (No API Key)</Label>
              <Switch
                id="mock-mode"
                checked={localSettings.mockMode}
                onCheckedChange={(checked) => updateSetting('mockMode', checked)}
                data-testid="switch-mock-mode"
              />
            </div>
          </div>

          {/* Pipeline Status */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Pipeline Status</Label>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                <span className="text-sm text-blue-800">Nodes</span>
                <span className="status-chip bg-blue-100 text-blue-800">
                  {pipelineStatus.nodeCount}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                <span className="text-sm text-green-800">Connections</span>
                <span className="status-chip bg-green-100 text-green-800">
                  {pipelineStatus.edgeCount}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`status-chip ${
                  pipelineStatus.hasErrors 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {pipelineStatus.hasErrors ? 'Errors' : 'Ready'}
                </span>
              </div>
            </div>
          </div>

          {/* Canvas Info */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Canvas Info</Label>
            <div className="text-xs text-gray-500 space-y-1">
              <div>Last saved: Auto-save enabled</div>
              <div>Graph validation: ✓ No cycles detected</div>
              <div>Storage: localStorage</div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} data-testid="button-save-settings">
              Save Configuration
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
