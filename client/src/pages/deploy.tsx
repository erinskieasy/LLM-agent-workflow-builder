import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Send, ChevronRight, Loader2, Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { loadGraph, loadSettings, defaultSettings } from '../lib/storage';
import { runPipeline } from '../flow/runner';
import type { CustomNode, CustomEdge, GlobalSettings } from '../lib/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function DeployPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [pipelineNodes, setPipelineNodes] = useState<CustomNode[]>([]);
  const [pipelineEdges, setPipelineEdges] = useState<CustomEdge[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>(defaultSettings);
  const [pipelineLoaded, setPipelineLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const graph = loadGraph();
    if (graph) {
      setPipelineNodes(graph.nodes);
      setPipelineEdges(graph.edges);
      setPipelineLoaded(true);
    }
    const saved = loadSettings();
    if (saved) setSettings(saved);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isProcessing) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsProcessing(true);

    try {
      const nodesWithInput: CustomNode[] = pipelineNodes.map(node => {
        if (node.type === 'inputCircle') {
          return {
            ...node,
            data: { ...node.data, mode: 'text' as const, text },
          };
        }
        return { ...node };
      });

      const outputResults: string[] = [];

      await runPipeline({
        nodes: nodesWithInput,
        edges: pipelineEdges,
        globals: settings,
        onNodeUpdate: (nodeId, status, output) => {
          if (status === 'done' && output) {
            const node = nodesWithInput.find(n => n.id === nodeId);
            if (node?.type === 'outputCard') {
              outputResults.push(output);
            }
          }
        },
      });

      if (outputResults.length === 0) {
        outputResults.push('Pipeline completed but produced no output.');
      }

      for (const result of outputResults) {
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}-${Math.random()}`,
          role: 'assistant',
          content: result,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMsg]);
      }
    } catch (error) {
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Pipeline execution failed'}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsProcessing(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const inputCount = pipelineNodes.filter(n => n.type === 'inputCircle').length;
  const processorCount = pipelineNodes.filter(n => n.type === 'processorBox').length;
  const outputCount = pipelineNodes.filter(n => n.type === 'outputCard').length;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-blue-600 transition-colors">
              Workflow Canvas
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Deployed Pipeline</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="status-chip bg-green-100 text-green-800">
              {inputCount} Input{inputCount !== 1 ? 's' : ''}
            </span>
            <span className="status-chip bg-blue-100 text-blue-800">
              {processorCount} Processor{processorCount !== 1 ? 's' : ''}
            </span>
            <span className="status-chip bg-purple-100 text-purple-800">
              {outputCount} Output{outputCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {!pipelineLoaded && (
            <div className="text-center text-gray-500 py-12">
              <p className="text-lg font-medium">No pipeline found</p>
              <p className="text-sm mt-1">Go back to the canvas and build a pipeline first.</p>
            </div>
          )}

          {pipelineLoaded && messages.length === 0 && (
            <div className="text-center text-gray-400 py-16">
              <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium text-gray-500">Pipeline ready</p>
              <p className="text-sm mt-1">Type a message below to send it through your pipeline.</p>
            </div>
          )}

          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-blue-600" />
                </div>
              )}
              <div
                className={`max-w-lg rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-800'
                }`}
              >
                <div className={`text-sm whitespace-pre-wrap ${msg.role === 'assistant' ? 'font-mono' : ''}`}>
                  {msg.content}
                </div>
                <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                  {msg.timestamp.toLocaleTimeString()}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
              )}
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-blue-600" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Running pipeline...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center space-x-3">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={pipelineLoaded ? 'Type your message...' : 'No pipeline loaded'}
            disabled={!pipelineLoaded || isProcessing}
            className="flex-1 border border-gray-300 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400"
            autoFocus
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || !pipelineLoaded || isProcessing}
            className="rounded-full w-10 h-10 p-0 bg-blue-600 hover:bg-blue-700"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
