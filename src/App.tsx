import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AIChat } from './components/AIChat';
import { Playground } from './components/Playground';
import { SnippetLibrary } from './components/SnippetLibrary';
import { RepoOverview } from './components/RepoOverview';
import { SupportedLanguage, CodeSnippet } from './types';
import { STARTER_CODE_BY_LANG } from './data/snippets';

export function App() {
  const [activeTab, setActiveTab] = useState<'assistant' | 'playground' | 'snippets' | 'repo'>('assistant');
  const [hasApiKey, setHasApiKey] = useState(false);
  
  // Playground persistent state
  const [playgroundCode, setPlaygroundCode] = useState<string>(STARTER_CODE_BY_LANG.typescript);
  const [playgroundLanguage, setPlaygroundLanguage] = useState<SupportedLanguage>('typescript');

  // Check health and server configuration
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.hasGeminiApiKey) {
          setHasApiKey(true);
        }
      })
      .catch((err) => {
        console.warn('Server health check note:', err);
      });
  }, []);

  const handleLoadIntoPlayground = (code: string, language: SupportedLanguage) => {
    setPlaygroundCode(code);
    setPlaygroundLanguage(language);
    setActiveTab('playground');
  };

  const handleAskAIAboutCode = (code: string, language: SupportedLanguage) => {
    setActiveTab('assistant');
    // Scroll and set context if needed
  };

  const handleAskAIAboutSnippet = (snippet: CodeSnippet) => {
    setActiveTab('assistant');
  };

  const handleTriggerAction = (prompt: string, mode: string, language: SupportedLanguage) => {
    setActiveTab('assistant');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500/30">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasApiKey={hasApiKey}
      />

      <main className="flex-1 min-h-0">
        {activeTab === 'assistant' && (
          <AIChat
            onLoadIntoPlayground={handleLoadIntoPlayground}
            hasApiKey={hasApiKey}
          />
        )}

        {activeTab === 'playground' && (
          <Playground
            code={playgroundCode}
            setCode={setPlaygroundCode}
            language={playgroundLanguage}
            setLanguage={setPlaygroundLanguage}
            onAskAIAboutCode={handleAskAIAboutCode}
          />
        )}

        {activeTab === 'snippets' && (
          <SnippetLibrary
            onLoadIntoPlayground={handleLoadIntoPlayground}
            onAskAIAboutSnippet={handleAskAIAboutSnippet}
          />
        )}

        {activeTab === 'repo' && (
          <RepoOverview
            onTriggerAction={handleTriggerAction}
            hasApiKey={hasApiKey}
          />
        )}
      </main>
    </div>
  );
}

export default App;
