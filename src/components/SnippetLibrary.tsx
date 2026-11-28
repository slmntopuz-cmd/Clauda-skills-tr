import React, { useState, useMemo } from 'react';
import { Search, Filter, Play, Copy, Check, Sparkles, Tag, Code2 } from 'lucide-react';
import { CodeSnippet, SupportedLanguage } from '../types';
import { INITIAL_SNIPPETS } from '../data/snippets';

interface SnippetLibraryProps {
  onLoadIntoPlayground: (code: string, language: SupportedLanguage) => void;
  onAskAIAboutSnippet: (snippet: CodeSnippet) => void;
}

export const SnippetLibrary: React.FC<SnippetLibraryProps> = ({
  onLoadIntoPlayground,
  onAskAIAboutSnippet
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredSnippets = useMemo(() => {
    return INITIAL_SNIPPETS.filter((snip) => {
      const matchesSearch =
        snip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        snip.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        snip.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        snip.code.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat = selectedCategory === 'all' || snip.category === selectedCategory;
      const matchesLang = selectedLanguage === 'all' || snip.language === selectedLanguage;

      return matchesSearch && matchesCat && matchesLang;
    });
  }, [searchQuery, selectedCategory, selectedLanguage]);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 h-[calc(100vh-4rem)] flex flex-col gap-5 overflow-y-auto">
      {/* Search and Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              id="snippet-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search algorithms, debounce hooks, backoff retries, SQL queries..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500 flex-1 sm:flex-none"
            >
              <option value="all">All Categories</option>
              <option value="frontend">Frontend & React</option>
              <option value="backend">Backend & Networking</option>
              <option value="algorithms">Algorithms & Data Structures</option>
              <option value="database">Database & SQL</option>
            </select>

            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500 flex-1 sm:flex-none font-mono"
            >
              <option value="all">All Languages</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="go">Go</option>
              <option value="sql">SQL</option>
            </select>
          </div>
        </div>

        {/* Quick Tag Badges */}
        <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-400">
          <span className="font-medium text-slate-500 mr-1 flex items-center gap-1">
            <Tag className="w-3 h-3" /> Popular Tags:
          </span>
          {['react', 'hooks', 'async', 'algorithms', 'cache', 'python', 'sql', 'concurrency'].map((tag) => (
            <button
              key={tag}
              onClick={() => setSearchQuery(tag)}
              className={`px-2 py-0.5 rounded-full border transition-colors ${
                searchQuery.toLowerCase() === tag
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              #{tag}
            </button>
          ))}
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-sky-400 hover:underline ml-2 text-xs"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Snippet Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-8">
        {filteredSnippets.map((snip) => (
          <div
            key={snip.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-2xl overflow-hidden flex flex-col transition-all shadow-md group"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <h3 className="font-bold text-slate-100 text-base group-hover:text-sky-400 transition-colors">
                  {snip.title}
                </h3>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono font-semibold bg-slate-800 text-sky-400 border border-slate-700">
                    {snip.language}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                      snip.difficulty === 'Beginner'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : snip.difficulty === 'Intermediate'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {snip.difficulty}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{snip.description}</p>
            </div>

            {/* Code Preview Block */}
            <div className="flex-1 bg-slate-950 relative font-mono text-xs overflow-hidden">
              <pre className="p-3 text-slate-300 overflow-x-auto max-h-48 leading-relaxed selection:bg-sky-500/30">
                <code>{snip.code}</code>
              </pre>
            </div>

            {/* Footer Actions */}
            <div className="px-4 py-2.5 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                {snip.tags.map((t) => (
                  <span key={t} className="text-[10px] text-slate-500">
                    #{t}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleCopy(snip.code, snip.id)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  {copiedId === snip.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => onAskAIAboutSnippet(snip)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 transition-colors"
                  title="Explain in AI Chat"
                >
                  <Sparkles className="w-3 h-3" />
                  <span className="hidden sm:inline">Explain</span>
                </button>

                <button
                  onClick={() => onLoadIntoPlayground(snip.code, snip.language)}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-medium transition-colors shadow-sm shadow-sky-500/20"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Sandbox</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
