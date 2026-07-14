import React, { useState } from "react";
import { Project, DocumentationSuite } from "../types";
import { BookOpen, Sparkles, Loader2, Copy, Check, FileText } from "lucide-react";

interface DocumentationGeneratorProps {
  project: Project;
  onDocsGenerated: (docs: DocumentationSuite) => void;
}

export default function DocumentationGenerator({ project, onDocsGenerated }: DocumentationGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"readme" | "api" | "manual" | "release">("readme");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/generate-docs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        onDocsGenerated(data);
      }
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

  const docs = project.documentation;

  const getActiveContent = () => {
    if (!docs) return "";
    if (activeTab === "readme") return docs.readme;
    if (activeTab === "api") return docs.apiDocs;
    if (activeTab === "manual") return docs.userManual;
    return docs.releaseNotes;
  };

  return (
    <div className="space-y-6" id="documentation-module">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            AI Documentation Generator
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Compile technical readmes, catalog API models, write deployment manuals, and track release changelogs.
          </p>
        </div>

        {!docs && (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Compiling manuals...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Generate Docs Suite
              </>
            )}
          </button>
        )}
      </div>

      {docs ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
          {/* Side tabs */}
          <div className="lg:col-span-1 space-y-1 bg-slate-900/60 border border-slate-800 p-3 rounded-xl h-fit">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase px-2 mb-2 block">MANUAL SUITE TABS</span>

            <button
              onClick={() => setActiveTab("readme")}
              className={`w-full flex items-center gap-2 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "readme" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4" />
              README.md
            </button>

            <button
              onClick={() => setActiveTab("api")}
              className={`w-full flex items-center gap-2 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "api" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4" />
              API Specifications
            </button>

            <button
              onClick={() => setActiveTab("manual")}
              className={`w-full flex items-center gap-2 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "manual" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4" />
              User Operator Manual
            </button>

            <button
              onClick={() => setActiveTab("release")}
              className={`w-full flex items-center gap-2 text-xs font-medium px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "release" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4" />
              Release Notes Changelog
            </button>

            <div className="pt-4 border-t border-slate-800/60 mt-4 px-2">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full flex items-center justify-center gap-1.5 text-slate-400 hover:text-white text-[10px] font-mono border border-slate-850 py-1.5 rounded-md hover:bg-slate-800/30 transition-colors"
              >
                {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Re-generate Manuals
              </button>
            </div>
          </div>

          {/* Docs workspace */}
          <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800 rounded-xl p-5 flex flex-col justify-between min-h-[400px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/85 pb-2.5">
                <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">{activeTab}.md specifications</span>
                <button
                  onClick={() => handleCopy(getActiveContent())}
                  className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  Copy Markdown
                </button>
              </div>

              {/* Rendering markdown code with nice readable styling */}
              <div className="bg-slate-950 p-5 rounded-lg border border-slate-800 font-sans text-xs text-slate-300 leading-relaxed overflow-y-auto max-h-[450px] whitespace-pre-wrap">
                {getActiveContent()}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
          <BookOpen className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h5 className="text-sm font-semibold text-slate-300">Repository Documentation Empty</h5>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Compile elegant README catalogs, list Swagger routes specs, or record releases changelogs based on active codebase components.
          </p>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Generate Documentation Suite
          </button>
        </div>
      )}
    </div>
  );
}
