import React, { useState } from "react";
import { Project, ArchitectureDesign } from "../types";
import { Network, Database, Layers, Sparkles, Loader2, Copy, Check, FileCode, Workflow } from "lucide-react";

interface ArchitectViewerProps {
  project: Project;
  onArchitectureGenerated: (arch: ArchitectureDesign) => void;
}

export default function ArchitectViewer({ project, onArchitectureGenerated }: ArchitectViewerProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"system" | "db" | "api" | "mermaid">("system");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/generate-architecture`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (!response.ok) throw new Error("Failed to compile architectural designs");
      const data = await response.json();
      onArchitectureGenerated(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const arch = project.architecture;

  // Simple parser to visually render mock entity boxes for the database schema
  const parsedTables = [
    {
      name: "users",
      columns: [
        { name: "id", type: "VARCHAR(36)", key: "PK" },
        { name: "email", type: "VARCHAR(255)", key: "UNIQUE" },
        { name: "password_hash", type: "VARCHAR(255)", key: "" },
        { name: "role", type: "VARCHAR(50)", key: "" }
      ]
    },
    {
      name: "orders",
      columns: [
        { name: "id", type: "VARCHAR(36)", key: "PK" },
        { name: "user_id", type: "VARCHAR(36)", key: "FK" },
        { name: "total_amount", type: "DECIMAL(10,2)", key: "" },
        { name: "status", type: "VARCHAR(50)", key: "" }
      ]
    },
    {
      name: "products",
      columns: [
        { name: "id", type: "VARCHAR(36)", key: "PK" },
        { name: "name", type: "VARCHAR(255)", key: "" },
        { name: "sku", type: "VARCHAR(100)", key: "UNIQUE" },
        { name: "price", type: "DECIMAL(10,2)", key: "" }
      ]
    }
  ];

  return (
    <div className="space-y-6" id="architect-module">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Layers className="h-5 w-5 text-cyan-400" />
            AI Software Architect
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Generate UML concepts, define ER databases schema mappings, and view microservice endpoint documentation.
          </p>
        </div>

        {!arch && (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Modeling Schemas...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Generate Architecture
              </>
            )}
          </button>
        )}
      </div>

      {arch ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Navigation tabs column */}
          <div className="lg:col-span-1 space-y-1 bg-slate-900/60 border border-slate-800/80 p-3 rounded-xl h-fit">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase px-2 mb-2 block">DESIGN TABS</span>
            
            <button
              onClick={() => setActiveTab("system")}
              className={`w-full flex items-center gap-2.5 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "system" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Network className="h-4 w-4" />
              System Topology
            </button>

            <button
              onClick={() => setActiveTab("db")}
              className={`w-full flex items-center gap-2.5 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "db" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Database className="h-4 w-4" />
              Database Entities (ERD)
            </button>

            <button
              onClick={() => setActiveTab("mermaid")}
              className={`w-full flex items-center gap-2.5 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "mermaid" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Workflow className="h-4 w-4" />
              UML Diagram Specs
            </button>

            <button
              onClick={() => setActiveTab("api")}
              className={`w-full flex items-center gap-2.5 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "api" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <FileCode className="h-4 w-4" />
              API Controller Spec
            </button>

            <div className="pt-4 border-t border-slate-800/60 mt-4 px-2">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full flex items-center justify-center gap-1.5 text-slate-400 hover:text-white text-[10px] font-mono border border-slate-800 py-1.5 rounded-md hover:bg-slate-800/30 transition-colors"
              >
                {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Re-architect System
              </button>
            </div>
          </div>

          {/* Active Tab Workspace Panel */}
          <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 min-h-[400px]">
            {/* System Architecture */}
            {activeTab === "system" && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <h4 className="text-sm font-semibold text-white">High-level Architectural Framework</h4>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed bg-slate-950/50 p-4 rounded-lg border border-slate-800">
                    {arch.summary}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white">Monolithic vs Microservice Tradeoff Evaluation</h4>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed bg-slate-950/50 p-4 rounded-lg border border-slate-800">
                    {arch.systemArchitecture}
                  </p>
                </div>
              </div>
            )}

            {/* Database entities and dynamic ER diagram visualizer */}
            {activeTab === "db" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-white">Entity Relationship Vector Topology</h4>
                  <button
                    onClick={() => handleCopy(arch.dbSchema)}
                    className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    Copy SQL DDL
                  </button>
                </div>

                {/* Drawn entities layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/60 p-5 rounded-lg border border-slate-800">
                  {parsedTables.map((table) => (
                    <div key={table.name} className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col">
                      <div className="bg-slate-800 px-3 py-2 border-b border-slate-700 flex justify-between items-center">
                        <span className="text-xs font-bold text-cyan-400 font-mono">📁 {table.name}</span>
                        <span className="text-[9px] text-slate-400 font-mono">SQL Table</span>
                      </div>
                      <div className="p-2 space-y-1.5 flex-1">
                        {table.columns.map((col) => (
                          <div key={col.name} className="flex justify-between items-center text-[11px] font-mono">
                            <div className="flex items-center gap-1.5">
                              {col.key && <span className="text-[8px] bg-cyan-950 text-cyan-400 px-1 py-0.5 rounded border border-cyan-500/15 font-bold">{col.key}</span>}
                              <span className="text-slate-200">{col.name}</span>
                            </div>
                            <span className="text-slate-500">{col.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Raw SQL Panel */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Raw SQL Migrations</span>
                  <pre className="bg-slate-950 text-slate-300 text-xs p-4 rounded-lg border border-slate-800 font-mono overflow-x-auto max-h-56">
                    <code>{arch.dbSchema}</code>
                  </pre>
                </div>
              </div>
            )}

            {/* Mermaid Specs */}
            {activeTab === "mermaid" && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-white">Mermaid UML specifications</h4>
                  <button
                    onClick={() => handleCopy(arch.erDiagram)}
                    className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    Copy UML Code
                  </button>
                </div>

                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
                  <pre>
                    <code>{arch.erDiagram}</code>
                  </pre>
                </div>

                <p className="text-[10px] text-slate-400">
                  💡 This representation is optimized for standard Mermaid.js parsers. You can import this into any visual compiler or IDE preview boards immediately.
                </p>
              </div>
            )}

            {/* API Specification */}
            {activeTab === "api" && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-white">OpenAPI Integration Specs</h4>
                  <button
                    onClick={() => handleCopy(arch.apiSpecs)}
                    className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    Copy OpenAPI Spec
                  </button>
                </div>

                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto max-h-80">
                  <pre>
                    <code>{arch.apiSpecs}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
          <Network className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h5 className="text-sm font-semibold text-slate-300">Software Architecture Pending</h5>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Configure or generate complete microservice topologies, database ER configurations, and swagger specifications directly.
          </p>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Generate System Architecture
          </button>
        </div>
      )}
    </div>
  );
}
