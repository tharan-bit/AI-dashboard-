import React, { useState } from "react";
import { Project, PerformanceReport } from "../types";
import { Cpu, Sparkles, Loader2, Zap, AlertTriangle, CheckSquare, HardDrive } from "lucide-react";

interface PerformanceAnalyzerProps {
  project: Project;
  onPerformanceAnalyzed: (report: PerformanceReport) => void;
}

export default function PerformanceAnalyzer({ project, onPerformanceAnalyzed }: PerformanceAnalyzerProps) {
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/analyze-performance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        onPerformanceAnalyzed(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const report = project.performanceReport;

  return (
    <div className="space-y-6" id="performance-module">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Cpu className="h-5 w-5 text-cyan-400" />
            AI Performance Analyzer
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Analyze execution speeds, check database thread pools, find memory leaks, and profile computational overheads.
          </p>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Profiling Threads...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Run Performance Profile
            </>
          )}
        </button>
      </div>

      {report ? (
        <div className="space-y-6">
          {/* Top scoreboard and bottlenecks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Scorecard */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between h-44">
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Code Speed Index</span>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className={`text-4xl font-extrabold font-mono ${report.score >= 80 ? "text-emerald-400" : report.score >= 50 ? "text-amber-400" : "text-rose-400"}`}>
                    {report.score}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">/ 100</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs border-t border-slate-850 pt-3">
                <Zap className="h-5 w-5 text-amber-500" />
                <span className="text-slate-300 font-sans">
                  {report.score >= 80 ? "Optimized execution loops." : "I/O blocks or slow database triggers!"}
                </span>
              </div>
            </div>

            {/* Bottlenecks box */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between min-h-44 md:col-span-2">
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  Performance Bottlenecks Detected ({report.bottlenecks?.length || 0})
                </span>

                <div className="space-y-2 mt-3 max-h-24 overflow-y-auto pr-1">
                  {report.bottlenecks && report.bottlenecks.length > 0 ? (
                    report.bottlenecks.map((bot, i) => (
                      <div key={i} className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded text-xs text-amber-400 flex items-start gap-2 leading-relaxed">
                        <span className="text-amber-500 font-bold mt-0.5 shrink-0">•</span>
                        <span>{bot}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded text-xs text-emerald-400 flex items-center gap-2">
                      <CheckSquare className="h-4 w-4" />
                      <span>Zero CPU loop locks or critical synchronous blocks found.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* SRE profiles recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">CPU & System Memory Profile</span>
              <p className="text-xs text-slate-300 bg-slate-950/50 p-3 rounded border border-slate-850 leading-relaxed font-sans">
                {report.cpuMemoryOptimization}
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Database Connection Pools & Cache Profiles</span>
              <p className="text-xs text-slate-300 bg-slate-950/50 p-3 rounded border border-slate-850 leading-relaxed font-sans">
                {report.dbOptimization}
              </p>
            </div>
          </div>

          {/* Specific file-level refactoring optimizations advice */}
          {report.codeOptimizations && report.codeOptimizations.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                <HardDrive className="h-4 w-4 text-cyan-400" />
                Targeted Microservice Code Optimizations
              </h4>

              <div className="space-y-3">
                {report.codeOptimizations.map((opt, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition-colors">
                    <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                      <span className="text-[11px] text-cyan-400 font-mono font-bold">{opt.filePath}</span>
                      <span className="text-[10px] text-slate-500 font-mono">Performance Advisory</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[9px] text-rose-400 font-mono uppercase block">Identified Overhead:</span>
                        <p className="text-xs text-slate-300 leading-normal font-sans">{opt.problem}</p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] text-emerald-400 font-mono uppercase block">Optimized Patch Recommendation:</span>
                        <p className="text-xs text-slate-300 leading-normal font-sans">{opt.solution}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
          <Cpu className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h5 className="text-sm font-semibold text-slate-300">Analyzer Pending</h5>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Run thread benchmarks, memory profiling, and DB query inspection routines on your active workspace files.
          </p>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Execute Performance Audit
          </button>
        </div>
      )}
    </div>
  );
}
