import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Copy, Check, Terminal, Play, Bug, FileCode, Cpu, ShieldAlert, Code2 } from 'lucide-react';
import { ChatMessage, SupportedLanguage, AIMode } from '../types';

interface AIChatProps {
  onLoadIntoPlayground: (code: string, language: SupportedLanguage) => void;
  hasApiKey: boolean;
}

const QUICK_PROMPTS = [
  { label: 'Debounce Hook', prompt: 'Write a React TypeScript custom hook for debouncing search inputs with cleanup.' },
  { label: 'Token Bucket', prompt: 'Create an in-memory rate limiter using the Token Bucket algorithm in TypeScript.' },
  { label: 'Go Worker Pool', prompt: 'Show me an idiomatic Go worker pool pattern with channels and sync.WaitGroup.' },
  { label: 'SQL Rolling Avg', prompt: 'Write a PostgreSQL query calculating a 7-day moving average using window functions.' }
];

export const AIChat: React.FC<AIChatProps> = ({ onLoadIntoPlayground, hasApiKey }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      content: `Welcome to **Blackbox AI Code Studio** for repository \`slmntopuz-cmd/S-leyman-\`!

I can help you:
- **Generate** clean, production-grade code in any language.
- **Explain** complex architectures, algorithms, or regular expressions.
- **Debug & Fix** syntax errors, race conditions, or unhandled promises.
- **Optimize** time & space complexity, memory allocations, or database queries.
- **Write Tests** with complete test coverage.

Pick a quick template below or type your request to start!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: hasApiKey ? 'Gemini 3.6 Flash' : 'Offline – no API key',
      isLiveApi: hasApiKey
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('typescript');
  const [selectedMode, setSelectedMode] = useState<AIMode>('generate');
  const [codeContext, setCodeContext] = useState('');
  const [showCodeContext, setShowCodeContext] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputPrompt;
    if ((!promptToSend.trim() && !codeContext.trim()) || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const newUserMsg: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      content: promptToSend,
      code: codeContext.trim() ? codeContext : undefined,
      language: selectedLanguage,
      mode: selectedMode,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          mode: selectedMode,
          language: selectedLanguage,
          codeContext: codeContext.trim() || undefined
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        content: data.text || 'Code generated successfully.',
        code: data.code,
        language: selectedLanguage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed,
        isLiveApi: data.isLiveApi
      };

      setMessages((prev) => [...prev, assistantMsg]);
      // Reset code context after sending if attached
      if (showCodeContext) {
        setCodeContext('');
        setShowCodeContext(false);
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `assistant-err-${Date.now()}`,
        sender: 'assistant',
        content: `Encountered an issue executing request: ${err.message}. Please try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'system'
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-7xl mx-auto p-4 sm:p-6 gap-4">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-3xl rounded-2xl p-4 sm:p-5 shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-sky-600 text-white rounded-br-none'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
              }`}
            >
              {/* Message Header */}
              <div className="flex items-center justify-between gap-4 mb-2 pb-2 border-b border-slate-700/50 text-xs text-slate-400">
                <span className="font-semibold flex items-center gap-1.5 text-slate-300">
                  {msg.sender === 'user' ? (
                    'You'
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                      <span>Blackbox AI</span>
                      {msg.modelUsed && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] border ${
                            msg.isLiveApi === false
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {msg.isLiveApi === false ? 'Offline – not AI generated' : msg.modelUsed}
                        </span>
                      )}
                    </>
                  )}
                </span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Content */}
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {msg.content}
              </div>

              {/* Attached or Returned Code Block */}
              {msg.code && (
                <div className="mt-3 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-xs">
                    <span className="font-mono text-sky-400 uppercase text-[11px] font-semibold">
                      {msg.language || 'code'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(msg.code!, msg.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                        title="Copy Code"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-[11px]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span className="text-[11px]">Copy</span>
                          </>
                        )}
                      </button>

                      {msg.sender === 'assistant' && (
                        <button
                          onClick={() => onLoadIntoPlayground(msg.code!, msg.language || 'typescript')}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 transition-colors"
                          title="Open in Sandbox"
                        >
                          <Play className="w-3 h-3" />
                          <span className="text-[11px]">Run</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <pre className="p-3.5 text-xs font-mono overflow-x-auto text-slate-200 leading-relaxed max-h-96">
                    <code>{msg.code}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-bl-none p-4 max-w-sm flex items-center gap-3 text-slate-400 text-xs">
              <div className="w-4 h-4 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
              <span>Blackbox AI is generating your code...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Starter Suggestions */}
      {messages.length <= 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 shrink-0 flex items-center gap-1 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Quick Starters:
          </span>
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(qp.prompt)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 whitespace-nowrap transition-colors"
            >
              {qp.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Controls Container */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xl backdrop-blur-md">
        {/* Mode and Language Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800/80 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-slate-400 font-medium mr-1">Mode:</span>
            {(['generate', 'explain', 'debug', 'optimize', 'test', 'refactor'] as AIMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setSelectedMode(mode)}
                className={`px-2.5 py-1 rounded-md capitalize transition-colors ${
                  selectedMode === mode
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value as SupportedLanguage)}
              className="bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="typescript">TypeScript</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
              <option value="java">Java</option>
              <option value="sql">SQL</option>
              <option value="html">HTML / CSS</option>
            </select>

            <button
              onClick={() => setShowCodeContext(!showCodeContext)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                showCodeContext || codeContext.trim()
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{showCodeContext ? 'Hide Code' : 'Attach Code'}</span>
            </button>
          </div>
        </div>

        {/* Optional Attached Code Context Area */}
        {showCodeContext && (
          <div className="mb-3">
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Code snippet to {selectedMode}:
            </label>
            <textarea
              value={codeContext}
              onChange={(e) => setCodeContext(e.target.value)}
              placeholder={`Paste your ${selectedLanguage} code snippet here...`}
              rows={4}
              className="w-full bg-slate-950 font-mono text-xs text-slate-200 border border-slate-800 rounded-xl p-3 focus:outline-none focus:border-sky-500 placeholder-slate-600 resize-y"
            />
          </div>
        )}

        {/* Text Prompt Input & Send Button */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            id="ai-prompt-input"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={
              selectedMode === 'explain'
                ? 'Ask what this code does or how to improve it...'
                : selectedMode === 'debug'
                ? 'Describe the error or paste the problematic code snippet above...'
                : `Ask Blackbox AI to create, refactor, or explain ${selectedLanguage} code...`
            }
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />

          <button
            id="send-ai-btn"
            onClick={() => handleSendMessage()}
            disabled={(!inputPrompt.trim() && !codeContext.trim()) || isLoading}
            className="flex items-center justify-center h-10 w-10 sm:w-auto sm:px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-medium text-sm transition-all disabled:opacity-40 disabled:pointer-events-none shadow-md shadow-sky-500/20"
          >
            <Send className="w-4 h-4 sm:mr-1.5" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
