/**
 * AI-EOS Core Types
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  requirementsText?: string;
  requirementsAnalyzed?: RequirementsAnalysis;
  architecture?: ArchitectureDesign;
  sprintPlan?: SprintPlan;
  files: FileItem[];
  securityAudit?: SecurityAuditReport;
  performanceReport?: PerformanceReport;
  documentation?: DocumentationSuite;
  metrics: ProjectMetrics;
  createdAt: string;
}

export interface FileItem {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
}

export interface RequirementsAnalysis {
  functional: string[];
  nonFunctional: string[];
  missingRequirements: string[];
  userStories: UserStory[];
}

export interface UserStory {
  id: string;
  title: string;
  description: string;
  acceptanceCriteria: string[];
}

export interface ArchitectureDesign {
  summary: string;
  erDiagram: string; // Mermaid format
  dbSchema: string;
  apiSpecs: string;
  systemArchitecture: string; // Monolithic vs Microservices recommendations
}

export interface SprintPlan {
  roadmap: string;
  tasks: SprintTask[];
  estimationSummary: string;
}

export interface SprintTask {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  assignee: string;
  estimate: string; // e.g. "3h", "1d"
}

export interface SecurityAuditReport {
  score: number;
  owaspTop10: {
    category: string;
    description: string;
    vulnerabilitiesFound: string[];
    riskLevel: 'critical' | 'high' | 'medium' | 'low';
  }[];
  secretsFound: string[];
  dependencyScan: string[];
}

export interface PerformanceReport {
  score: number;
  bottlenecks: string[];
  cpuMemoryOptimization: string;
  dbOptimization: string;
  codeOptimizations: {
    filePath: string;
    problem: string;
    solution: string;
  }[];
}

export interface DocumentationSuite {
  readme: string;
  apiDocs: string;
  userManual: string;
  releaseNotes: string;
}

export interface ProjectMetrics {
  completionPercent: number;
  securityScore: number;
  codeQualityScore: number;
  testCoveragePercent: number;
  technicalDebtDays: number;
  bugCount: number;
  performanceScore: number;
  sprintProgressPercent: number;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  color: string;
  avatar: string;
  description: string;
}

export interface AgentMessage {
  agentId: string;
  agentName: string;
  role: string;
  content: string;
  timestamp: string;
}

export interface CollaborationSession {
  id: string;
  prompt: string;
  messages: AgentMessage[];
  status: 'running' | 'completed' | 'failed';
  currentAgent?: string;
  filesUpdated: string[]; // paths
}
