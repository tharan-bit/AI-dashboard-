import React, { useState } from "react";
import { Project, RequirementsAnalysis } from "../types";
import { FileText, Sparkles, AlertCircle, CheckSquare, Square, Check, Loader2 } from "lucide-react";

interface RequirementAnalyzerProps {
  project: Project;
  onAnalysisComplete: (analysis: RequirementsAnalysis) => void;
}

export default function RequirementAnalyzer({ project, onAnalysisComplete }: RequirementAnalyzerProps) {
  const [inputText, setInputText] = useState(project.requirementsText || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${project.id}/analyze-requirements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirementsText: inputText })
      });
      if (!response.ok) {
        throw new Error("Failed to process specifications");
      }
      const data = await response.json();
      onAnalysisComplete(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during requirements parsing.");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = () => {
    setInputText(
      "The system must allow administrators to block users, audit user changes, and configure role-based permissions. Performance must guarantee that dashboards load within 1.5 seconds under a 500-user concurrency limit. The system must verify authentication via secure oauth routes with single-use tokens. Payments must process immediately with secure callbacks. Email alerts must trigger on failure."
    );
  };

  const toggleCriteria = (storyId: string, idx: number) => {
    const key = `${storyId}-${idx}`;
    setCheckedCriteria(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const analysis = project.requirementsAnalyzed;

  return (
    <div className="space-y-6" id="requirement-module">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <FileText className="h-5 w-5 text-cyan-400" />
          AI Requirement Analyzer
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Input your raw software specifications to extract functional/non-functional boundaries and compile agile story boards.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Text Form */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">RAW SPECIFICATIONS</span>
              <button
                type="button"
                onClick={loadSample}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono underline"
              >
                Load Sample
              </button>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste product requirements, functional specifications, or PDF/TXT content here..."
              rows={12}
              className="w-full bg-slate-950 border border-slate-800 rounded-md text-sm text-slate-200 p-3 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono leading-relaxed"
            />

            {error && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-md text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading || !inputText.trim()}
              className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold py-2.5 rounded-md transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Extracting Requirements...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Analyze & Generate Stories
                </>
              )}
            </button>
          </div>
        </div>

        {/* Extraction Results */}
        <div className="lg:col-span-2 space-y-6">
          {analysis ? (
            <div className="space-y-6">
              {/* Requirements breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Functional */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider">Functional Requirements</h4>
                  <ul className="space-y-2">
                    {analysis.functional.map((req, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Non-Functional */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-sky-400 font-mono uppercase tracking-wider">Non-Functional Metrics</h4>
                  <ul className="space-y-2">
                    {analysis.nonFunctional.map((req, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Missing Requirements warnings */}
              {analysis.missingRequirements && analysis.missingRequirements.length > 0 && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                    <AlertCircle className="h-4 w-4" />
                    Missing / Ambiguous Specification Alerts
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    The AI has detected some potential gaps in the specifications that require engineering clarification:
                  </p>
                  <ul className="space-y-1.5 mt-2">
                    {analysis.missingRequirements.map((req, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-amber-500 shrink-0 mt-0.5">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* User Stories Board */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-slate-200">Generated Sprint User Stories</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.userStories.map((story) => (
                    <div key={story.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3 flex flex-col justify-between hover:border-slate-700 transition-colors">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] bg-slate-800 border border-slate-700 text-slate-300 font-mono px-2 py-0.5 rounded-full">{story.id}</span>
                          <span className="text-[10px] text-slate-500 font-mono">Agile Backlog</span>
                        </div>
                        <h5 className="text-xs font-bold text-white mt-2 leading-snug">{story.title}</h5>
                        <p className="text-xs text-slate-400 bg-slate-950/50 p-2.5 rounded-md mt-2 font-sans italic border border-slate-900 leading-relaxed">
                          "{story.description}"
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 mt-3 space-y-2">
                        <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Acceptance Criteria Checkboard:</span>
                        <div className="space-y-1.5">
                          {story.acceptanceCriteria.map((criteria, idx) => {
                            const isChecked = checkedCriteria[`${story.id}-${idx}`];
                            return (
                              <button
                                key={idx}
                                onClick={() => toggleCriteria(story.id, idx)}
                                className="w-full flex items-start text-left gap-2 text-[11px] text-slate-300 hover:text-white transition-colors py-0.5 group"
                              >
                                {isChecked ? (
                                  <CheckSquare className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-500 shrink-0 mt-0.5" />
                                )}
                                <span className={isChecked ? "line-through text-slate-500" : ""}>{criteria}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
              <FileText className="h-10 w-10 text-slate-600 mx-auto mb-3" />
              <h5 className="text-sm font-semibold text-slate-300">Analyzer Pending</h5>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                Paste your project requirements in the sidebar panel to generate user stories, acceptance checklists, and scope parameters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
