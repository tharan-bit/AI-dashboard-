import React, { useState } from "react";
import { Project, ProjectMetrics } from "../types";
import { 
  FolderKanban, 
  Plus, 
  ShieldAlert, 
  Cpu, 
  CheckCircle2, 
  Bug, 
  Sparkles, 
  Code2, 
  TrendingUp, 
  Zap,
  Activity,
  Trash2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area,
  Cell
} from "recharts";

interface DashboardProps {
  projects: Project[];
  selectedProject: Project | null;
  onSelectProject: (p: Project) => void;
  onCreateProject: (name: string, desc: string) => void;
  onDeleteProject: (id: string) => void;
}

export default function Dashboard({ 
  projects, 
  selectedProject, 
  onSelectProject, 
  onCreateProject,
  onDeleteProject
}: DashboardProps) {
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProject(newName, newDesc);
    setNewName("");
    setNewDesc("");
    setShowModal(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
    if (score >= 50) return "text-amber-400 border-amber-500/20 bg-amber-500/5";
    return "text-rose-400 border-rose-500/20 bg-rose-500/5";
  };

  // Prepare chart data comparing scores
  const metricsData = selectedProject ? [
    { name: "Security", Score: selectedProject.metrics.securityScore, fill: "#38bdf8" },
    { name: "Quality", Score: selectedProject.metrics.codeQualityScore, fill: "#10b981" },
    { name: "Performance", Score: selectedProject.metrics.performanceScore, fill: "#f59e0b" },
    { name: "Test Cov.", Score: selectedProject.metrics.testCoveragePercent, fill: "#ec4899" }
  ] : [];

  // Recent simulated agent events log
  const agentLogs = [
    { agent: "PM Agent", action: "Updated Sprint Backlog and refined User Stories", time: "10m ago", type: "info" },
    { agent: "Security Agent", action: "Audited auth_service.py: Flagged critical SQL Injection", time: "32m ago", type: "warning" },
    { agent: "Developer Agent", action: "Generated PaymentController.java Stripe billing bindings", time: "1h ago", type: "success" },
    { agent: "DevOps Agent", action: "Assembled multi-stage build container specification", time: "4h ago", type: "info" }
  ];

  return (
    <div className="space-y-6" id="dashboard-module">
      {/* Header section with project selector and create option */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2 font-sans">
            <Activity className="h-6 w-6 text-cyan-400" />
            AI-EOS Engineering Dashboard
          </h2>
          <p className="text-sm text-slate-400 mt-1 font-sans">
            Oversee metrics, monitor vulnerabilities, and optimize microservice deployments in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase mb-1">Active Space</span>
            <select
              className="bg-slate-900 border border-slate-800 rounded-md text-sm text-white px-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 min-w-[200px]"
              value={selectedProject?.id || ""}
              onChange={(e) => {
                const proj = projects.find((p) => p.id === e.target.value);
                if (proj) onSelectProject(proj);
              }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium px-4 py-2.5 rounded-md mt-4 transition-colors font-sans cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New Workspace
          </button>
        </div>
      </div>

      {selectedProject ? (
        <>
          {/* Health Score Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Completion */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between h-32 hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono tracking-wider uppercase">Project Completion</span>
                <FolderKanban className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-white font-mono">{selectedProject.metrics.completionPercent}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="bg-cyan-500 h-1.5 rounded-full transition-all duration-500" 
                    style={{ width: `${selectedProject.metrics.completionPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Security Score */}
            <div className={`border p-4 rounded-xl flex flex-col justify-between h-32 hover:border-slate-700 transition-colors ${getScoreColor(selectedProject.metrics.securityScore)}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono tracking-wider uppercase">Security Integrity</span>
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold font-mono">{selectedProject.metrics.securityScore}</span>
                  <span className="text-xs font-mono opacity-60">/ 100</span>
                </div>
                <span className="text-[10px] opacity-75 font-sans mt-1 block">
                  {selectedProject.metrics.securityScore >= 80 ? "Sufficient encryption & zero leaks" : "Vulnerable configs or key leaks!"}
                </span>
              </div>
            </div>

            {/* Code Quality Score */}
            <div className={`border p-4 rounded-xl flex flex-col justify-between h-32 hover:border-slate-700 transition-colors ${getScoreColor(selectedProject.metrics.codeQualityScore)}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono tracking-wider uppercase">Code Quality Index</span>
                <Code2 className="h-4 w-4" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold font-mono">{selectedProject.metrics.codeQualityScore}</span>
                  <span className="text-xs font-mono opacity-60">/ 100</span>
                </div>
                <span className="text-[10px] opacity-75 font-sans mt-1 block">
                  {selectedProject.metrics.codeQualityScore >= 80 ? "Strict typing & compliant logic" : "Formatting smells or redundant code"}
                </span>
              </div>
            </div>

            {/* Test Coverage */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between h-32 hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono tracking-wider uppercase">Test Coverage</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-white font-mono">{selectedProject.metrics.testCoveragePercent}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="bg-emerald-400 h-1.5 rounded-full transition-all duration-500" 
                    style={{ width: `${selectedProject.metrics.testCoveragePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Secondary stats cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Technical Debt */}
            <div className="bg-slate-900/40 border border-slate-800/60 p-3.5 rounded-lg flex items-center justify-between hover:bg-slate-900/60 transition-colors">
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">TECHNICAL DEBT</span>
                <span className="text-lg font-bold text-slate-200 font-mono mt-0.5 block">{selectedProject.metrics.technicalDebtDays} Days</span>
              </div>
              <Zap className="h-5 w-5 text-amber-500" />
            </div>

            {/* Bug Count */}
            <div className="bg-slate-900/40 border border-slate-800/60 p-3.5 rounded-lg flex items-center justify-between hover:bg-slate-900/60 transition-colors">
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">BUG BACKLOG</span>
                <span className="text-lg font-bold text-slate-200 font-mono mt-0.5 block">{selectedProject.metrics.bugCount} Pending</span>
              </div>
              <Bug className="h-5 w-5 text-rose-500" />
            </div>

            {/* Performance Score */}
            <div className="bg-slate-900/40 border border-slate-800/60 p-3.5 rounded-lg flex items-center justify-between hover:bg-slate-900/60 transition-colors">
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">PERFORMANCE SPEED</span>
                <span className="text-lg font-bold text-slate-200 font-mono mt-0.5 block">{selectedProject.metrics.performanceScore}/100</span>
              </div>
              <Cpu className="h-5 w-5 text-indigo-400" />
            </div>

            {/* Sprint Progress */}
            <div className="bg-slate-900/40 border border-slate-800/60 p-3.5 rounded-lg flex items-center justify-between hover:bg-slate-900/60 transition-colors">
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">SPRINT COMPLETION</span>
                <span className="text-lg font-bold text-slate-200 font-mono mt-0.5 block">{selectedProject.metrics.sprintProgressPercent}%</span>
              </div>
              <TrendingUp className="h-5 w-5 text-cyan-400" />
            </div>
          </div>

          {/* Visual Graphs and Log stream */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recharts Column */}
            <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-cyan-400" />
                AI-EOS Metrics Comparison
              </h3>
              
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metricsData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px" }}
                      labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                    />
                    <Bar dataKey="Score" radius={[4, 4, 0, 0]}>
                      {metricsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Agent Log Activity Stream */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  Agent Live Activities
                </h3>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
                  {agentLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-3 text-xs border-b border-slate-800 pb-3 last:border-0 last:pb-0">
                      <div className="h-2 w-2 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-200">{log.agent}</span>
                          <span className="text-[10px] text-slate-500">{log.time}</span>
                        </div>
                        <p className="text-slate-400 leading-relaxed font-sans">{log.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delete Project Control */}
              {projects.length > 1 && (
                <div className="border-t border-slate-800 pt-4 mt-4">
                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this workspace and all generated modules?")) {
                        onDeleteProject(selectedProject.id);
                      }
                    }}
                    className="flex items-center gap-1.5 text-rose-500 hover:text-rose-400 text-xs font-medium cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Purge Workspace Configuration
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-12 text-center">
          <FolderKanban className="h-12 w-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-base font-semibold text-white">No active workspaces found</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mt-1">
            Create an AI engineering workspace to configure dynamic microservices, review logic, and prompt test configurations.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Your First Workspace
          </button>
        </div>
      )}

      {/* NEW WORKSPACE MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="border-b border-slate-800 px-5 py-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                Initialize AI-EOS Workspace
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] text-slate-400 font-mono tracking-wider uppercase mb-1">Project Name</label>
                <input
                  type="text"
                  placeholder="e.g. Chat Engine, Analytics Pipeline"
                  className="w-full bg-slate-950 border border-slate-800 rounded-md text-sm text-white px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono tracking-wider uppercase mb-1">Architecture Objective</label>
                <textarea
                  placeholder="Describe what services, parameters, or endpoints you want this project to automate."
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-md text-sm text-white px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-white px-4 py-2 border border-slate-800 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2 rounded-md"
                >
                  Boot Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
