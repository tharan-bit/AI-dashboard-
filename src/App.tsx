import React, { useState, useEffect } from "react";
import { Project, FileItem, RequirementsAnalysis, ArchitectureDesign, SprintPlan, SprintTask, SecurityAuditReport, PerformanceReport, DocumentationSuite, AgentMessage } from "./types";
import Dashboard from "./components/Dashboard";
import RequirementAnalyzer from "./components/RequirementAnalyzer";
import ArchitectViewer from "./components/ArchitectViewer";
import ProjectPlanner from "./components/ProjectPlanner";
import CodeWorkspace from "./components/CodeWorkspace";
import AgentCollaboration from "./components/AgentCollaboration";
import SecurityAuditor from "./components/SecurityAuditor";
import DevOpsAssistant from "./components/DevOpsAssistant";
import PerformanceAnalyzer from "./components/PerformanceAnalyzer";
import DocumentationGenerator from "./components/DocumentationGenerator";
import ChatEngineer from "./components/ChatEngineer";

import { 
  Activity, 
  FileText, 
  Layers, 
  CalendarRange, 
  Code2, 
  Users, 
  Shield, 
  Terminal, 
  Cpu, 
  BookOpen, 
  MessageSquare,
  Github,
  Trello,
  Settings,
  Bell,
  Cpu as CpuIcon,
  Loader2,
  GitBranch
} from "lucide-react";

type Tab = "dashboard" | "requirements" | "architecture" | "planner" | "workspace" | "collaboration" | "security" | "devops" | "performance" | "documentation" | "chat";

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [loading, setLoading] = useState(true);

  // Notification state
  const [notifications, setNotifications] = useState<string[]>([
    "Welcome to AI-EOS Workspace. Microservices catalog indexed successfully.",
    "Jira sprint sync finished: 3 story stories matched.",
    "GitHub PR #12 ready for automated DevOps scan."
  ]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
        if (data.length > 0) {
          // Keep selection if exists, else first
          setSelectedProject((prev) => {
            if (prev) {
              const updated = data.find((p: any) => p.id === prev.id);
              return updated || data[0];
            }
            return data[0];
          });
        }
      }
    } catch (err) {
      console.error("Error loading projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (name: string, desc: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description: desc })
      });
      if (res.ok) {
        await fetchProjects();
        setActiveTab("dashboard");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSelectedProject(null);
        await fetchProjects();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // State synchronization helper
  const updateProjectState = (updater: (prev: Project) => Project) => {
    if (!selectedProject) return;
    const updated = updater(selectedProject);
    setSelectedProject(updated);
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  // Callback hooks for subcomponents
  const handleAnalysisComplete = (analysis: RequirementsAnalysis) => {
    updateProjectState((prev) => ({
      ...prev,
      requirementsAnalyzed: analysis,
      metrics: { ...prev.metrics, completionPercent: Math.max(prev.metrics.completionPercent, 20) }
    }));
    addNotification("AI Requirement Analyzer compiled functional criteria.");
  };

  const handleArchitectureGenerated = (arch: ArchitectureDesign) => {
    updateProjectState((prev) => ({
      ...prev,
      architecture: arch,
      metrics: { ...prev.metrics, completionPercent: Math.max(prev.metrics.completionPercent, 40) }
    }));
    addNotification("AI Software Architect published database schemas & topologies.");
  };

  const handleSprintPlanGenerated = (plan: SprintPlan) => {
    updateProjectState((prev) => ({
      ...prev,
      sprintPlan: plan,
      metrics: { ...prev.metrics, sprintProgressPercent: 10 }
    }));
    addNotification("AI Project Planner created agile story boards.");
  };

  const handleUpdateTasks = (tasks: SprintTask[]) => {
    updateProjectState((prev) => {
      if (!prev.sprintPlan) return prev;
      // Calculate new sprint progress % based on done status
      const total = tasks.length;
      const completed = tasks.filter((t) => t.status === "done").length;
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        ...prev,
        sprintPlan: { ...prev.sprintPlan, tasks },
        metrics: { ...prev.metrics, sprintProgressPercent: progress }
      };
    });
  };

  const handleFileAdded = (file: FileItem) => {
    updateProjectState((prev) => ({
      ...prev,
      files: [...prev.files, file]
    }));
    addNotification(`Created new file ${file.name} in workspace.`);
  };

  const handleFileUpdated = (fileId: string, content: string) => {
    updateProjectState((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === fileId ? { ...f, content } : f))
    }));
  };

  const handleFileDeleted = (fileId: string) => {
    updateProjectState((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== fileId)
    }));
  };

  const handleUpdateMetrics = (newMetrics: Partial<Project["metrics"]>) => {
    updateProjectState((prev) => ({
      ...prev,
      metrics: { ...prev.metrics, ...newMetrics }
    }));
  };

  const handleCollaborationComplete = (messages: AgentMessage[], updatedFiles: string[]) => {
    addNotification(`Multi-Agent Loop completed. Checked-in: ${updatedFiles.join(", ")}`);
    fetchProjects();
  };

  const handleAuditComplete = (audit: SecurityAuditReport) => {
    updateProjectState((prev) => ({
      ...prev,
      securityAudit: audit,
      metrics: { ...prev.metrics, securityScore: audit.score }
    }));
    addNotification(`Security scan complete. Found ${audit.secretsFound?.length || 0} API key leak warning.`);
  };

  const handlePerformanceAnalyzed = (report: PerformanceReport) => {
    updateProjectState((prev) => ({
      ...prev,
      performanceReport: report,
      metrics: { ...prev.metrics, performanceScore: report.score }
    }));
    addNotification(`SRE Performance scan complete. Speed index: ${report.score}/100.`);
  };

  const handleDocsGenerated = (docs: DocumentationSuite) => {
    updateProjectState((prev) => ({
      ...prev,
      documentation: docs
    }));
    addNotification("Technical Writer Agent finalized readmes and OpenAPI docs.");
  };

  const addNotification = (text: string) => {
    setNotifications((prev) => [text, ...prev.slice(0, 4)]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-mono text-slate-400 gap-3">
        <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
        <span>BOOTING AI-EOS PLATFORM...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-300 font-sans antialiased overflow-x-hidden selection:bg-slate-800 selection:text-white" id="aieos-app-root">
      
      {/* 1. Left Sidebar Navigation rail */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 hidden md:flex">
        <div className="p-4 space-y-6">
          {/* Logo Branding */}
          <div className="flex items-center gap-2 px-2">
            <CpuIcon className="h-6 w-6 text-cyan-400" />
            <span className="font-mono text-sm font-black tracking-widest text-white">AI-EOS <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-500/15 px-1 py-0.5 rounded ml-1 font-bold">V1.0</span></span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <span className="text-[9px] text-slate-500 font-mono tracking-wider uppercase px-3 block mb-1">SDLC MANAGEMENT</span>
            
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "dashboard" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Activity className="h-4 w-4 shrink-0" />
              Health Dashboard
            </button>

            <button
              onClick={() => setActiveTab("requirements")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "requirements" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              Requirement Analyzer
            </button>

            <button
              onClick={() => setActiveTab("architecture")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "architecture" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" />
              AI Architect
            </button>

            <button
              onClick={() => setActiveTab("planner")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "planner" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <CalendarRange className="h-4 w-4 shrink-0" />
              Sprint Planner
            </button>

            <button
              onClick={() => setActiveTab("workspace")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "workspace" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Code2 className="h-4 w-4 shrink-0" />
              IDE Code Generator
            </button>

            <button
              onClick={() => setActiveTab("collaboration")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "collaboration" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              Agent Collaboration
            </button>

            <span className="text-[9px] text-slate-500 font-mono tracking-wider uppercase px-3 block pt-4 mb-1">AUDITS & PIPELINES</span>

            <button
              onClick={() => setActiveTab("security")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "security" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Shield className="h-4 w-4 shrink-0" />
              Security Auditor
            </button>

            <button
              onClick={() => setActiveTab("devops")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "devops" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Terminal className="h-4 w-4 shrink-0" />
              DevOps Assistant
            </button>

            <button
              onClick={() => setActiveTab("performance")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "performance" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Cpu className="h-4 w-4 shrink-0" />
              Performance Profiler
            </button>

            <button
              onClick={() => setActiveTab("documentation")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "documentation" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              Tech Documenter
            </button>

            <button
              onClick={() => setActiveTab("chat")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === "chat" ? "bg-slate-800 text-cyan-400 font-semibold" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <MessageSquare className="h-4 w-4 shrink-0" />
              Co-pilot Terminal
            </button>
          </nav>
        </div>

        {/* Integration Sync Status Cards */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/40">
          <span className="text-[9px] text-slate-500 font-mono tracking-wider uppercase block">Simulated Integrations</span>
          
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <Github className="h-3 w-3 text-slate-400" />
              <span>GitHub Actions</span>
            </div>
            <span className="text-[9px] text-emerald-400 border border-emerald-500/15 bg-emerald-500/5 px-1 py-0.5 rounded font-bold font-mono">Sync</span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <Trello className="h-3 w-3 text-slate-400" />
              <span>Jira Boards</span>
            </div>
            <span className="text-[9px] text-emerald-400 border border-emerald-500/15 bg-emerald-500/5 px-1 py-0.5 rounded font-bold font-mono">Sync</span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <GitBranch className="h-3 w-3 text-slate-400" />
              <span>VS Code Ext</span>
            </div>
            <span className="text-[9px] text-emerald-400 border border-emerald-500/15 bg-emerald-500/5 px-1 py-0.5 rounded font-bold font-mono">Ready</span>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header navbar */}
        <header className="h-14 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-900/40 shrink-0">
          <div className="flex items-center gap-3">
            {selectedProject && (
              <div className="flex items-center gap-2">
                <span className="text-xs bg-cyan-950 border border-cyan-500/10 text-cyan-400 font-semibold px-2.5 py-1 rounded">
                  {selectedProject.name}
                </span>
                <div className="hidden lg:flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                  <span>Progress:</span>
                  <span className="text-slate-300 font-bold">{selectedProject.metrics.completionPercent}%</span>
                </div>
              </div>
            )}
          </div>

          {/* Right Controls (Notifications + Email profile) */}
          <div className="flex items-center gap-4">
            {/* Notification system */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-md relative cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-cyan-500" />
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-white font-sans">Active Agent Feeds</span>
                    <button 
                      onClick={() => setNotifications([])}
                      className="text-[10px] text-slate-500 hover:text-white underline font-mono"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="divide-y divide-slate-850 max-h-64 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((n, i) => (
                        <div key={i} className="p-3 text-[11px] text-slate-400 hover:bg-slate-950/40 leading-normal">
                          {n}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-500 font-mono italic">No active feeds</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User credentials */}
            <div className="flex items-center gap-2.5">
              <div className="flex flex-col text-right hidden lg:flex">
                <span className="text-xs font-bold text-white leading-tight font-sans">Lead Engineer</span>
                <span className="text-[10px] text-slate-500 font-mono">ltharan74@gmail.com</span>
              </div>
              <div className="h-8 w-8 rounded-full border border-slate-800 bg-slate-900 text-slate-400 flex items-center justify-center font-bold text-xs font-mono">
                LE
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Tab container */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <Dashboard 
              projects={projects} 
              selectedProject={selectedProject} 
              onSelectProject={setSelectedProject}
              onCreateProject={handleCreateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === "requirements" && selectedProject && (
            <RequirementAnalyzer 
              project={selectedProject} 
              onAnalysisComplete={handleAnalysisComplete}
            />
          )}

          {activeTab === "architecture" && selectedProject && (
            <ArchitectViewer 
              project={selectedProject} 
              onArchitectureGenerated={handleArchitectureGenerated}
            />
          )}

          {activeTab === "planner" && selectedProject && (
            <ProjectPlanner 
              project={selectedProject} 
              onSprintPlanGenerated={handleSprintPlanGenerated}
              onUpdateTasks={handleUpdateTasks}
            />
          )}

          {activeTab === "workspace" && selectedProject && (
            <CodeWorkspace 
              project={selectedProject} 
              onFileAdded={handleFileAdded}
              onFileUpdated={handleFileUpdated}
              onFileDeleted={handleFileDeleted}
              onUpdateMetrics={handleUpdateMetrics}
            />
          )}

          {activeTab === "collaboration" && selectedProject && (
            <AgentCollaboration 
              project={selectedProject} 
              onCollaborationComplete={handleCollaborationComplete}
              onRefreshProject={fetchProjects}
            />
          )}

          {activeTab === "security" && selectedProject && (
            <SecurityAuditor 
              project={selectedProject} 
              onAuditComplete={handleAuditComplete}
            />
          )}

          {activeTab === "devops" && selectedProject && (
            <DevOpsAssistant 
              project={selectedProject} 
            />
          )}

          {activeTab === "performance" && selectedProject && (
            <PerformanceAnalyzer 
              project={selectedProject} 
              onPerformanceAnalyzed={handlePerformanceAnalyzed}
            />
          )}

          {activeTab === "documentation" && selectedProject && (
            <DocumentationGenerator 
              project={selectedProject} 
              onDocsGenerated={handleDocsGenerated}
            />
          )}

          {activeTab === "chat" && selectedProject && (
            <ChatEngineer 
              project={selectedProject} 
              activeFile={selectedProject.files[0] || null} 
            />
          )}
        </main>
      </div>
    </div>
  );
}
