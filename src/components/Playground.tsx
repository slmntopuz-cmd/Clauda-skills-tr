import React, { useState } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal, Clock, HardDrive, Sparkles, Download } from 'lucide-react';
import { SupportedLanguage, ExecutionResult } from '../types';
import { STARTER_CODE_BY_LANG } from '../data/snippets';

interface PlaygroundProps {
  code: string;
  setCode: (code: string) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  onAskAIAboutCode: (code: string, lang: SupportedLanguage) => void;
}

export const Playground: React.FC<PlaygroundProps> = ({
  code,
  setCode,
  language,
  setLanguage,
  onAskAIAboutCode
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>({
    output: `// Simulation mode: no real sandbox is connected.\n// "Run Code" does NOT execute your code. It only previews literal console.log()/print() strings.`,
    status: 'success',
    executionTimeMs: 0
  });

  const handleRunCode = async () => {
    setIsRunning(true);
    try {
      const res = await fetch('/api/execute/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language })
      });
      const data = await res.json();
      setExecResult({
        output: data.output || 'Code executed with no output.',
        status: data.status || 'error',
        executionTimeMs: data.executionTimeMs ?? 0,
        memoryEstimateKb: data.memoryEstimateKb,
        simulated: Boolean(data.simulated)
      });
    } catch (err: any) {
      setExecResult({
        output: `Execution error: ${err.message}`,
        status: 'error',
        executionTimeMs: 0
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleResetToTemplate = () => {
    const starter = STARTER_CODE_BY_LANG[language] || STARTER_CODE_BY_LANG.typescript;
    setCode(starter);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lineCount = Math.max(code.split('\n').length, 12);
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 h-[calc(100vh-4rem)] flex flex-col gap-4">
      {/* Top Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Language:</span>
            <select
              value={language}
              onChange={(e) => {
                const newLang = e.target.value as SupportedLanguage;
                setLanguage(newLang);
                setCode(STARTER_CODE_BY_LANG[newLang] || code);
              }}
              className="bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-mono text-sky-400 focus:outline-none focus:border-sky-500 font-semibold"
            >
              <option value="typescript">TypeScript</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
              <option value="java">Java</option>
              <option value="sql">SQL</option>
              <option value="html">HTML</option>
            </select>
          </div>

          <button
            onClick={handleResetToTemplate}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            title="Reset to default template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Template</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onAskAIAboutCode(code, language)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask AI to Explain</span>
          </button>

          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            id="run-code-btn"
            onClick={handleRunCode}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md shadow-emerald-600/20 disabled:opacity-50"
          >
            {isRunning ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>Run Code</span>
          </button>
        </div>
      </div>

      {/* Editor and Output Split View */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
        {/* Code Editor Pane (7 cols) */}
        <div className="lg:col-span-7 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-2 font-mono">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
              <span className="text-slate-300 ml-1 font-semibold uppercase">{language} editor</span>
            </div>
            <span>{code.length} characters</span>
          </div>

          <div className="flex-1 flex overflow-hidden bg-slate-950 font-mono text-xs">
            {/* Line Numbers Column */}
            <div className="select-none py-3 px-2 text-right text-slate-600 border-r border-slate-800/80 bg-slate-950/70 min-w-[2.5rem]">
              {lineNumbers.map((num) => (
                <div key={num} className="leading-6">
                  {num}
                </div>
              ))}
            </div>

            {/* Code Textarea */}
            <textarea
              id="playground-textarea"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 bg-transparent p-3 text-slate-100 font-mono leading-6 focus:outline-none resize-none overflow-y-auto whitespace-pre tab-4 selection:bg-sky-500/30"
              style={{ tabSize: 2 }}
            />
          </div>
        </div>

        {/* Execution Output Console (5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800 text-xs">
            <div className="flex items-center gap-1.5 text-slate-300 font-semibold font-mono">
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
              <span>Execution Console (simulation)</span>
            </div>

            {execResult && (
              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {execResult.executionTimeMs}ms
                </span>
                {execResult.memoryEstimateKb && (
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3 h-3 text-slate-500" />
                    {execResult.memoryEstimateKb} KB
                  </span>
                )}
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    execResult.status === 'simulated'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : execResult.status === 'success'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                  title={
                    execResult.status === 'simulated'
                      ? 'Your code was not executed. This is a preview only.'
                      : undefined
                  }
                >
                  {execResult.status === 'simulated' ? 'SIMULATED – NOT EXECUTED' : execResult.status.toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 p-4 bg-slate-950 font-mono text-xs text-slate-300 overflow-y-auto whitespace-pre-wrap leading-relaxed">
            {execResult?.output || 'No output.'}
          </div>
        </div>
      </div>
    </div>
  );
};
