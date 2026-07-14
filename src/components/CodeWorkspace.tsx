import React, { useState } from "react";
import { Project, FileItem } from "../types";
import { 
  File, 
  FileCode, 
  Plus, 
  Trash2, 
  Save, 
  PlayCircle, 
  CheckCircle2, 
  FileSearch, 
  Zap, 
  ShieldCheck,
  Code2,
  Bug,
  Lightbulb,
  Check,
  Copy,
  Loader2
} from "lucide-react";

interface CodeWorkspaceProps {
  project: Project;
  onFileAdded: (file: FileItem) => void;
  onFileUpdated: (fileId: string, content: string) => void;
  onFileDeleted: (fileId: string) => void;
  onUpdateMetrics: (newMetrics: Partial<Project["metrics"]>) => void;
}

export default function CodeWorkspace({ 
  project, 
  onFileAdded, 
  onFileUpdated, 
  onFileDeleted,
  onUpdateMetrics
}: CodeWorkspaceProps) {
  const [activeFile, setActiveFile] = useState<FileItem | null>(project.files[0] || null);
  const [editorContent, setEditorContent] = useState("");
  const [showNewFile, setShowNewFile] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [newFilePath, setNewFilePath] = useState("");
  const [newFileLang, setNewFileLang] = useState("javascript");
  
  // Loading & Results states for AI services
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState<"review" | "test" | "optimize" | "security" | null>(null);
  const [reviewResult, setReviewResult] = useState<any | null>(null);
  const [testResult, setTestResult] = useState<any | null>(null);
  const [optResult, setOptResult] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (activeFile) {
      setEditorContent(activeFile.content);
      // Clear previous results when swapping files
      setReviewResult(null);
      setTestResult(null);
      setOptResult(null);
    } else {
      setEditorContent("");
    }
  }, [activeFile]);

  // Sync activeFile reference when project files are modified from outside
  React.useEffect(() => {
    if (activeFile) {
      const current = project.files.find((f) => f.id === activeFile.id);
      if (current && current.content !== editorContent) {
        // Only update if it's not active input changes
        if (!editorContent || editorContent === activeFile.content) {
          setEditorContent(current.content);
        }
      } else if (!current && project.files.length > 0) {
        setActiveFile(project.files[0]);
      }
    } else if (project.files.length > 0) {
      setActiveFile(project.files[0]);
    }
  }, [project.files]);

  const handleSave = async () => {
    if (!activeFile) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/files/${activeFile.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editorContent })
      });
      if (response.ok) {
        onFileUpdated(activeFile.id, editorContent);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim() || !newFilePath.trim()) return;

    try {
      // Option to trigger automatic AI generation or empty file
      const response = await fetch(`/api/projects/${project.id}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newFileName,
          path: newFilePath,
          language: newFileLang,
          content: `// Created file: ${newFileName}\n// Language: ${newFileLang}\n\n`
        })
      });
      if (response.ok) {
        const file = await response.json();
        onFileAdded(file);
        setActiveFile(file);
        setNewFileName("");
        setNewFilePath("");
        setShowNewFile(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm("Are you sure you want to remove this code file?")) return;
    try {
      const response = await fetch(`/api/projects/${project.id}/files/${fileId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        onFileDeleted(fileId);
        if (activeFile?.id === fileId) {
          setActiveFile(project.files.find((f) => f.id !== fileId) || null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Trigger actions
  const triggerReview = async () => {
    if (!activeFile) return;
    setAiLoading("review");
    setReviewResult(null);
    try {
      const response = await fetch(`/api/projects/${project.id}/review-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: activeFile.id })
      });
      if (response.ok) {
        const data = await response.json();
        setReviewResult(data);
        onUpdateMetrics({ codeQualityScore: data.score });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(null);
    }
  };

  const triggerTestGenerator = async () => {
    if (!activeFile) return;
    setAiLoading("test");
    setTestResult(null);
    try {
      const response = await fetch(`/api/projects/${project.id}/generate-tests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: activeFile.id })
      });
      if (response.ok) {
        const data = await response.json();
        setTestResult(data);
        onUpdateMetrics({ testCoveragePercent: data.coverageEstimate });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(null);
    }
  };

  const triggerPerformanceOptimization = async () => {
    if (!activeFile) return;
    setAiLoading("optimize");
    setOptResult(null);
    try {
      const response = await fetch(`/api/projects/${project.id}/analyze-performance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        setOptResult(data);
        onUpdateMetrics({ performanceScore: data.score });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="editor-module">
      {/* Sidebar File Explorer */}
      <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between min-h-[450px]">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Workspace Explorer</span>
            <button
              onClick={() => setShowNewFile(!showNewFile)}
              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {showNewFile && (
            <form onSubmit={handleCreateFile} className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 mb-4 space-y-2.5">
              <div>
                <input
                  type="text"
                  placeholder="index.js, main.py"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  value={newFileName}
                  onChange={(e) => {
                    setNewFileName(e.target.value);
                    if (!newFilePath) setNewFilePath(`src/${e.target.value}`);
                  }}
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="src/index.js"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
                  value={newFilePath}
                  onChange={(e) => setNewFilePath(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-center justify-between">
                <select
                  value={newFileLang}
                  onChange={(e) => setNewFileLang(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-[10px] text-white px-1 py-1 rounded"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="typescript">TypeScript</option>
                  <option value="go">Go</option>
                </select>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowNewFile(false)}
                    className="text-[10px] text-slate-500 hover:text-white px-2 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="text-[10px] bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1 rounded font-semibold"
                  >
                    Create
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="space-y-1.5 max-h-96 overflow-y-auto">
            {project.files.map((file) => (
              <div
                key={file.id}
                onClick={() => setActiveFile(file)}
                className={`group flex items-center justify-between px-3 py-2 rounded-md text-xs cursor-pointer transition-colors ${
                  activeFile?.id === file.id ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileCode className="h-4 w-4 shrink-0" />
                  <div className="truncate">
                    <span className="font-semibold block">{file.name}</span>
                    <span className="text-[9px] text-slate-500 block truncate">{file.path}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFile(file.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 transition-opacity rounded cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}

            {project.files.length === 0 && (
              <span className="text-[11px] text-slate-500 italic block text-center py-4">No code files cataloged.</span>
            )}
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-3 mt-3 text-[10px] text-slate-500 font-mono">
          <span>Active files: {project.files.length}</span>
        </div>
      </div>

      {/* Editor & AI Utilities Layout */}
      <div className="lg:col-span-3 space-y-6">
        {activeFile ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Editor Console */}
            <div className="md:col-span-2 space-y-3">
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col h-[400px]">
                <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <File className="h-4 w-4 text-cyan-400" />
                    <span className="text-xs font-mono text-slate-200 font-bold">{activeFile.name}</span>
                    <span className="text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-mono uppercase">{activeFile.language}</span>
                  </div>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer"
                  >
                    {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                    Save File
                  </button>
                </div>

                <textarea
                  value={editorContent}
                  onChange={(e) => setEditorContent(e.target.value)}
                  className="flex-1 bg-slate-950 text-slate-300 font-mono text-xs p-4 focus:outline-none leading-relaxed resize-none overflow-y-auto selection:bg-slate-800"
                  spellCheck={false}
                />
              </div>
            </div>

            {/* AI Action Matrix */}
            <div className="md:col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between h-[400px] overflow-y-auto">
              <div className="space-y-4">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase block">AI Engineering Tools</span>

                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={triggerReview}
                    disabled={!!aiLoading}
                    className="w-full flex items-center gap-2 text-xs text-left bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {aiLoading === "review" ? <Loader2 className="h-4 w-4 text-cyan-400 animate-spin" /> : <FileSearch className="h-4 w-4 text-cyan-400" />}
                    <span>Conduct Code Review</span>
                  </button>

                  <button
                    onClick={triggerTestGenerator}
                    disabled={!!aiLoading}
                    className="w-full flex items-center gap-2 text-xs text-left bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {aiLoading === "test" ? <Loader2 className="h-4 w-4 text-emerald-400 animate-spin" /> : <PlayCircle className="h-4 w-4 text-emerald-400" />}
                    <span>Generate Unit Tests</span>
                  </button>

                  <button
                    onClick={triggerPerformanceOptimization}
                    disabled={!!aiLoading}
                    className="w-full flex items-center gap-2 text-xs text-left bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {aiLoading === "optimize" ? <Loader2 className="h-4 w-4 text-amber-400 animate-spin" /> : <Zap className="h-4 w-4 text-amber-400" />}
                    <span>Profile Performance</span>
                  </button>
                </div>

                {/* Loading Banner */}
                {aiLoading && (
                  <div className="p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-lg text-[10px] text-cyan-400 flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Agent actively compiling source code...</span>
                  </div>
                )}

                {/* Code Review results console */}
                {reviewResult && (
                  <div className="space-y-3 p-3 bg-slate-950 rounded-lg border border-slate-800 animate-fade-in text-[11px] leading-relaxed">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <span className="font-bold text-slate-200">Review Summary</span>
                      <span className="text-[10px] bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded font-mono font-bold">Score: {reviewResult.score}/100</span>
                    </div>

                    {reviewResult.smells && reviewResult.smells.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[9px] text-rose-400 font-mono uppercase font-bold flex items-center gap-1">
                          <Bug className="h-3 w-3" /> Smells Found
                        </span>
                        <ul className="list-disc list-inside text-slate-300 pl-1 space-y-0.5">
                          {reviewResult.smells.map((smell: any, i: number) => <li key={i}>{smell}</li>)}
                        </ul>
                      </div>
                    )}

                    {reviewResult.suggestions && reviewResult.suggestions.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[9px] text-cyan-400 font-mono uppercase font-bold flex items-center gap-1">
                          <Lightbulb className="h-3 w-3" /> Suggestions
                        </span>
                        <ul className="list-disc list-inside text-slate-300 pl-1 space-y-0.5">
                          {reviewResult.suggestions.map((sug: any, i: number) => <li key={i}>{sug}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Generated Test view panel */}
                {testResult && (
                  <div className="space-y-3 p-3 bg-slate-950 rounded-lg border border-slate-800 animate-fade-in text-[11px] leading-relaxed">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <span className="font-bold text-slate-200">Generated Tests</span>
                      <button
                        onClick={() => handleCopy(testResult.testCode)}
                        className="flex items-center gap-1 text-[9px] text-cyan-400 font-mono"
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        Copy Code
                      </button>
                    </div>
                    <span className="text-[10px] bg-emerald-950/50 border border-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded block">
                      Coverage target: {testResult.coverageEstimate}%
                    </span>
                    <pre className="text-[9px] font-mono text-slate-400 overflow-x-auto max-h-32 bg-slate-900 p-2 rounded">
                      <code>{testResult.testCode}</code>
                    </pre>
                  </div>
                )}

                {/* SRE Bottleneck report */}
                {optResult && (
                  <div className="space-y-3 p-3 bg-slate-950 rounded-lg border border-slate-800 animate-fade-in text-[11px] leading-relaxed">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <span className="font-bold text-slate-200">Performance Report</span>
                      <span className="text-[10px] text-amber-400 font-mono">Score: {optResult.score}/100</span>
                    </div>

                    {optResult.bottlenecks && optResult.bottlenecks.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[9px] text-amber-500 font-mono uppercase font-bold block">Critical Bottlenecks:</span>
                        <ul className="list-disc list-inside text-slate-300 pl-1 space-y-0.5">
                          {optResult.bottlenecks.map((bot: any, i: number) => <li key={i}>{bot}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="text-[9px] text-slate-500 font-mono text-center pt-2">
                <span>Actions sync dynamically back to your central dashboard scores.</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-24 text-center">
            <Code2 className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <h5 className="text-sm font-semibold text-slate-300">File Inactive</h5>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
              Create or select a file in the workspace tree to review code quality, generate Jest/Pytest specifications, and check secrets.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
