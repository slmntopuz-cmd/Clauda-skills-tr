import React from 'react';
import { GitBranch, Star, FolderGit2, CheckCircle2, FileText, Sparkles, Terminal, Cpu, ShieldCheck } from 'lucide-react';
import { SupportedLanguage } from '../types';

interface RepoOverviewProps {
  onTriggerAction: (prompt: string, mode: string, language: SupportedLanguage) => void;
  hasApiKey: boolean;
}

export const RepoOverview: React.FC<RepoOverviewProps> = ({ onTriggerAction, hasApiKey }) => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 h-[calc(100vh-4rem)] overflow-y-auto space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950/40 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold mb-3">
            <FolderGit2 className="w-3.5 h-3.5" />
            Imported GitHub Repository
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight mb-2">
            slmntopuz-cmd / S-leyman-
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed mb-6">
            Connected to Blackbox AI Code Studio. This repository has been migrated and configured for the Google AI Studio full-stack cloud container with Node.js 22 and Gemini 3.6 integration.
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/70 text-slate-300">
              <GitBranch className="w-3.5 h-3.5 text-sky-400" />
              <span>Branch: <strong>main</strong></span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/70 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Status: <strong>Vite + Node 22 Ready</strong></span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/70 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Engine: <strong>{hasApiKey ? 'Gemini 3.6 Flash' : 'Offline (no API key)'}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Grid: README Viewer and AI Repo Generator Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* README & Repository Files (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-300">
              <FileText className="w-4 h-4 text-sky-400" />
              <span>README.md (Repository Entry)</span>
            </div>
            <span className="text-slate-500 font-mono">markdown</span>
          </div>

          <div className="p-6 text-sm text-slate-300 space-y-4 font-sans bg-slate-950/40">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 font-mono text-xs text-slate-300 space-y-2">
              <div className="text-sky-400 font-bold text-base"># S-leyman-</div>
              <div className="text-slate-400">Blackbox.ai</div>
            </div>

            <div className="text-xs text-slate-400 leading-relaxed">
              This repository contains configuration for Blackbox.ai and Süleyman's developer workspace. The full-stack applet serves an interactive developer studio with an AI coding copilot, code snippet index, and execution sandbox.
            </div>

            <div className="border-t border-slate-800 pt-4">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Workspace Configuration
              </h4>
              <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
                <li><strong className="text-slate-300">Server:</strong> Express 4 on port 3000 with Vite middleware</li>
                <li><strong className="text-slate-300">Frontend:</strong> React 18, Tailwind CSS v4, Motion, Lucide icons</li>
                <li><strong className="text-slate-300">AI Integration:</strong> Google GenAI SDK (Gemini 3.6 Flash)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Repository Copilot Actions (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 font-semibold text-slate-200 text-sm mb-1">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>Blackbox AI Repo Actions</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Quickly trigger repository scaffolding or documentation generation for Süleyman's project:
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() =>
                  onTriggerAction(
                    'Generate a comprehensive, professional README.md with project badges, tech stack, architecture diagram in ASCII, setup instructions, and contributing guide for S-leyman-.',
                    'generate',
                    'typescript'
                  )
                }
                className="w-full text-left p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-850 transition-all text-xs text-slate-300 flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-slate-200 group-hover:text-sky-400">
                    Generate Comprehensive README
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Includes badges, architecture, and developer setup
                  </div>
                </div>
                <Terminal className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0" />
              </button>

              <button
                onClick={() =>
                  onTriggerAction(
                    'Create a complete Android Jetpack Compose starter template with Gradle Kotlin DSL (build.gradle.kts) and MainActivity for this project.',
                    'generate',
                    'typescript'
                  )
                }
                className="w-full text-left p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-850 transition-all text-xs text-slate-300 flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-slate-200 group-hover:text-sky-400">
                    Scaffold Android Compose Module
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Aligns with the .gitignore Android specifications
                  </div>
                </div>
                <Terminal className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0" />
              </button>

              <button
                onClick={() =>
                  onTriggerAction(
                    'Write a robust REST API client in TypeScript with automatic token refresh, retries with jitter, and typed error responses.',
                    'generate',
                    'typescript'
                  )
                }
                className="w-full text-left p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-850 transition-all text-xs text-slate-300 flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-slate-200 group-hover:text-sky-400">
                    Scaffold Type-Safe API Client
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Production-grade networking module
                  </div>
                </div>
                <Terminal className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0" />
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-400 shrink-0" />
            <span>AI Studio is configured to proxy all Gemini requests server-side safely.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
