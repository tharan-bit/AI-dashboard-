import React, { useState } from "react";
import { Project } from "../types";
import { Terminal, Sparkles, Loader2, Copy, Check, ShieldCheck, Cpu } from "lucide-react";

interface DevOpsAssistantProps {
  project: Project;
}

export default function DevOpsAssistant({ project }: DevOpsAssistantProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"docker" | "k8s" | "cicd" | "recs">("docker");
  const [devopsData, setDevopsData] = useState<any | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/generate-devops`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        setDevopsData(data);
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

  return (
    <div className="space-y-6" id="devops-module">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Terminal className="h-5 w-5 text-cyan-400" />
            AI DevOps Assistant
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Formulate multi-stage Dockerfiles, orchestrate Kubernetes deployment specs, and draft GitHub actions pipelines automatically.
          </p>
        </div>

        {!devopsData && (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Assembling pipelines...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Generate Infrastructure Spec
              </>
            )}
          </button>
        )}
      </div>

      {devopsData ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
          {/* Tabs navigation list */}
          <div className="lg:col-span-1 space-y-1 bg-slate-900/60 border border-slate-800 p-3 rounded-xl h-fit">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase px-2 mb-2 block">INFRASTRUCTURE ASSETS</span>

            <button
              onClick={() => setActiveTab("docker")}
              className={`w-full flex items-center gap-2 text-xs font-mono px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "docker" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              🐳 Dockerfile
            </button>

            <button
              onClick={() => setActiveTab("k8s")}
              className={`w-full flex items-center gap-2 text-xs font-mono px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "k8s" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              ☸️ Kubernetes YAML
            </button>

            <button
              onClick={() => setActiveTab("cicd")}
              className={`w-full flex items-center gap-2 text-xs font-mono px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "cicd" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              🚀 CI/CD Pipeline
            </button>

            <button
              onClick={() => setActiveTab("recs")}
              className={`w-full flex items-center gap-2 text-xs font-mono px-3 py-2.5 rounded-md transition-colors ${
                activeTab === "recs" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              🛡️ Hardening Recs
            </button>

            <div className="pt-4 border-t border-slate-800/60 mt-4 px-2">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full flex items-center justify-center gap-1.5 text-slate-400 hover:text-white text-[10px] font-mono border border-slate-850 py-1.5 rounded-md hover:bg-slate-800/30 transition-colors"
              >
                {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Re-generate Configs
              </button>
            </div>
          </div>

          {/* Active Tab viewer */}
          <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800 rounded-xl p-5 flex flex-col min-h-[380px] justify-between">
            <div>
              {/* Dockerfile tab */}
              {activeTab === "docker" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">Secure Multi-stage Dockerfile</span>
                    <button
                      onClick={() => handleCopy(devopsData.dockerfile)}
                      className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      Copy Code
                    </button>
                  </div>
                  <pre className="bg-slate-950 text-slate-300 font-mono text-xs p-4 rounded-lg border border-slate-800 overflow-x-auto max-h-80">
                    <code>{devopsData.dockerfile}</code>
                  </pre>
                </div>
              )}

              {/* Kubernetes YAML tab */}
              {activeTab === "k8s" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">Kubernetes deployment configurations</span>
                    <button
                      onClick={() => handleCopy(devopsData.kubernetesYaml)}
                      className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      Copy Code
                    </button>
                  </div>
                  <pre className="bg-slate-950 text-slate-300 font-mono text-xs p-4 rounded-lg border border-slate-800 overflow-x-auto max-h-80">
                    <code>{devopsData.kubernetesYaml}</code>
                  </pre>
                </div>
              )}

              {/* CI/CD pipeline tab */}
              {activeTab === "cicd" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">GitHub Actions pipeline specifications</span>
                    <button
                      onClick={() => handleCopy(devopsData.cicdPipeline)}
                      className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      Copy Code
                    </button>
                  </div>
                  <pre className="bg-slate-950 text-slate-300 font-mono text-xs p-4 rounded-lg border border-slate-800 overflow-x-auto max-h-80">
                    <code>{devopsData.cicdPipeline}</code>
                  </pre>
                </div>
              )}

              {/* SRE recommendations tab */}
              {activeTab === "recs" && (
                <div className="space-y-5 animate-fade-in">
                  <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
                    Secure Container & Routing Recommendations
                  </span>
                  <p className="text-xs text-slate-300 bg-slate-950/60 border border-slate-800 p-4 rounded-lg leading-relaxed font-sans">
                    {devopsData.recommendations}
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-850 pt-3 mt-4 text-[10px] text-slate-500 font-mono flex items-center gap-2">
              <Cpu className="h-4 w-4 text-cyan-400" />
              <span>Docker assets are set up with security defaults (distroless runtimes and non-root execution profiles).</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
          <Terminal className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h5 className="text-sm font-semibold text-slate-300">Pipelines Offline</h5>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Generate customized environment deployments, continuous integration YAML files, and security configuration hardening profiles instantly.
          </p>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Generate Infrastructure Specs
          </button>
        </div>
      )}
    </div>
  );
}
