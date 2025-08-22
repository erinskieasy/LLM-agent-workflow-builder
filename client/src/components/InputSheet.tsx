import { useState, useEffect } from 'react';
import { useReactFlow } from 'reactflow';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { parseCSVFile, validateCSVStructure } from '../lib/csv';
import { useToast } from '../hooks/use-toast';
import type { InputCircleData } from '../lib/types';

interface InputSheetProps {
  isOpen: boolean;
  onClose: () => void;
  nodeId: string;
  data: InputCircleData;
}

export function InputSheet({ isOpen, onClose, nodeId, data }: InputSheetProps) {
  const { setNodes } = useReactFlow();
  const { toast } = useToast();
  
  const [mode, setMode] = useState<'text' | 'json' | 'csv'>(data.mode);
  const [text, setText] = useState(data.text || '');
  const [jsonRaw, setJsonRaw] = useState(data.jsonRaw || '{}');
  const [csvData, setCsvData] = useState<Record<string, string>[]>(data.csvRows || []);
  const [jsonValid, setJsonValid] = useState(true);
  const [csvFile, setCsvFile] = useState<File | null>(null);

  // Validate JSON in real-time
  useEffect(() => {
    if (mode === 'json') {
      try {
        JSON.parse(jsonRaw);
        setJsonValid(true);
      } catch {
        setJsonValid(false);
      }
    }
  }, [jsonRaw, mode]);

  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvFile(file);
    
    try {
      const parsed = await parseCSVFile(file);
      const validation = validateCSVStructure(parsed);
      
      if (!validation.valid) {
        throw new Error(validation.error);
      }
      
      setCsvData(parsed);
      toast({
        title: "CSV file loaded successfully",
        description: `Parsed ${parsed.length} rows with ${Object.keys(parsed[0] || {}).length} columns.`,
      });
    } catch (error) {
      toast({
        title: "CSV parsing failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
      setCsvData([]);
    }
  };

  const handleApply = () => {
    const newData: InputCircleData = {
      mode,
      text: mode === 'text' ? text : data.text,
      jsonRaw: mode === 'json' ? jsonRaw : data.jsonRaw,
      csvRows: mode === 'csv' ? csvData : data.csvRows,
      csvHeader: mode === 'csv' && csvData.length > 0 ? Object.keys(csvData[0]) : data.csvHeader,
    };

    if (mode === 'json' && !jsonValid) {
      toast({
        title: "Invalid JSON",
        description: "Please fix the JSON syntax before applying.",
        variant: "destructive",
      });
      return;
    }

    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === nodeId ? { ...node, data: newData } : node
      )
    );

    toast({
      title: "Input configuration saved",
      description: `${mode.toUpperCase()} input has been configured.`,
    });

    onClose();
  };

  const handleClear = () => {
    if (mode === 'text') {
      setText('');
    } else if (mode === 'json') {
      setJsonRaw('{}');
    } else {
      setCsvData([]);
      setCsvFile(null);
      if (csvFile) {
        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (input) input.value = '';
      }
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-96 sm:max-w-96" data-testid="sheet-input-config">
        <SheetHeader>
          <SheetTitle>Input Configuration</SheetTitle>
          <SheetDescription>
            Configure the input data for this processing node.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          <Tabs value={mode} onValueChange={(value) => setMode(value as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="text" data-testid="tab-text">Text</TabsTrigger>
              <TabsTrigger value="json" data-testid="tab-json">JSON</TabsTrigger>
              <TabsTrigger value="csv" data-testid="tab-csv">CSV</TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-4">
              <div>
                <Label htmlFor="text-input">Text Input</Label>
                <Textarea
                  id="text-input"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter your text data here..."
                  className="h-32 mt-2"
                  data-testid="textarea-text-input"
                />
              </div>
            </TabsContent>

            <TabsContent value="json" className="space-y-4">
              <div>
                <Label htmlFor="json-input">JSON Input</Label>
                <Textarea
                  id="json-input"
                  value={jsonRaw}
                  onChange={(e) => setJsonRaw(e.target.value)}
                  placeholder='{"key": "value"}'
                  className={`h-32 mt-2 font-mono ${!jsonValid ? 'border-red-500' : ''}`}
                  data-testid="textarea-json-input"
                />
                {!jsonValid && (
                  <p className="text-sm text-red-600 mt-1">Invalid JSON syntax</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="csv" className="space-y-4">
              <div>
                <Label htmlFor="csv-file">Upload CSV File</Label>
                <Input
                  id="csv-file"
                  type="file"
                  accept=".csv"
                  onChange={handleCsvFileChange}
                  className="mt-2"
                  data-testid="input-csv-file"
                />
              </div>
              
              {csvData.length > 0 && (
                <div>
                  <Label>Preview (first 5 rows)</Label>
                  <div className="mt-2 border rounded-lg overflow-hidden">
                    <div className="max-h-32 overflow-y-auto">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            {Object.keys(csvData[0]).map((header) => (
                              <th key={header} className="px-2 py-1 text-left border-b">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {csvData.slice(0, 5).map((row, i) => (
                            <tr key={i} className="border-b">
                              {Object.values(row).map((value, j) => (
                                <td key={j} className="px-2 py-1 truncate max-w-24">
                                  {value}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {csvData.length} rows × {Object.keys(csvData[0]).length} columns
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-3 mt-6">
            <Button
              variant="outline"
              onClick={handleClear}
              data-testid="button-clear"
            >
              Clear
            </Button>
            <Button
              onClick={handleApply}
              disabled={mode === 'json' && !jsonValid}
              data-testid="button-apply"
            >
              Apply
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
