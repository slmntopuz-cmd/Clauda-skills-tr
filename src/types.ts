export type SupportedLanguage = 
  | 'typescript' 
  | 'javascript' 
  | 'python' 
  | 'go' 
  | 'rust' 
  | 'java' 
  | 'sql' 
  | 'html';

export type AIMode = 'generate' | 'explain' | 'debug' | 'optimize' | 'test' | 'refactor';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  code?: string;
  language?: SupportedLanguage;
  timestamp: string;
  mode?: AIMode;
  modelUsed?: string;
  /** false when the reply came from offline mode (no AI model was called) */
  isLiveApi?: boolean;
}

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  category: 'frontend' | 'backend' | 'algorithms' | 'database' | 'devops';
  language: SupportedLanguage;
  code: string;
  tags: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface ExecutionResult {
  output: string;
  /** 'simulated' means the code was NOT actually executed */
  status: 'success' | 'error' | 'simulated';
  executionTimeMs: number;
  memoryEstimateKb?: number;
  simulated?: boolean;
}

export interface RepoInfo {
  name: string;
  owner: string;
  description: string;
  stars: number;
  branches: string[];
  currentBranch: string;
  origin: string;
  commitHash: string;
}
