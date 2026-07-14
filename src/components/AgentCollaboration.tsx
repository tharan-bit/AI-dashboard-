import React, { useState } from "react";
import { Project, AgentMessage } from "../types";
import { 
  Users, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  Terminal, 
  Code, 
  FileText, 
  ShieldAlert, 
  Play, 
  ShieldCheck, 
  HelpCircle
} from "lucide-react";

interface AgentCollaborationProps {
  project: Project;
  onCollaborationComplete: (messages: AgentMessage[], updatedFiles: string[]) => void;
  onRefreshProject: () => void;
}

export default function AgentCollaboration({ project, onCollaborationComplete, onRefreshProject }: AgentCollaborationProps) {
  const [promptInput, setPromptInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionLogs, setSessionLogs] = useState<AgentMessage[]>([]);
  const [updatedFiles, setUpdatedFiles] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(-1);

  const steps = [
    { title: "Product Manager Agent", desc: "Refining specifications & drafting backlog stories" },
    { title: "Architect Agent", desc: "Modeling DB schemas & API interface contracts" },
    { title: "Developer Agent", desc: "Compiling modular source files" },
    { title: "Security Agent", desc: "Auditing compliance checks & credential leaks" },
    { title: "QA Agent", desc: "Formulating Jest & Pytest suites" }
  ];

  const handleCollaborate = async () => {
    if (!promptInput.trim()) return;
    setLoading(true);
    setSessionLogs([]);
    setUpdatedFiles([]);
    setCurrentStep(0);

    // Dynamic fake step indicator transitions during Gemini wait
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 2000);

    try {
      const response = await fetch(`/api/projects/${project.id}/collaborate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptInput })
      });
      clearInterval(interval);
      if (response.ok) {
        const data = await response.json();
        setSessionLogs(data.messages);
        setUpdatedFiles(data.filesUpdated);
        onCollaborationComplete(data.messages, data.filesUpdated);
        onRefreshProject();
      }
    } catch (err) {
      console.error(err);
      clearInterval(interval);
    } finally {
      setLoading(false);
      setCurrentStep(-1);
    }
  };

  const getAgentColor = (agentId: string) => {
    if (agentId === "pm") return "border-indigo-500 bg-indigo-500/10 text-indigo-400";
    if (agentId === "architect") return "border-sky-500 bg-sky-500/10 text-sky-400";
    if (agentId === "developer") return "border-emerald-500 bg-emerald-500/10 text-emerald-400";
    if (agentId === "security") return "border-rose-500 bg-rose-500/10 text-rose-400";
    return "border-purple-500 bg-purple-500/10 text-purple-400";
  };

  const loadPreset = (text: string) => {
    setPromptInput(text);
  };

  return (
    <div className="space-y-6" id="collaboration-module">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Users className="h-5 w-5 text-cyan-400" />
          Multi-AI Agent Collaboration Arena
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Trigger a synchronized cross-functional loop where specialized engineering agents formulate files, run audits, and sign off.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* prompt controls card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-4">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase block">COLLABORATION PROMPT</span>
            
            <textarea
              placeholder="What component or capability would you like the agents to build together?"
              rows={4}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-md text-xs text-slate-200 p-3 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-sans"
            />

            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Presets Templates:</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => loadPreset("Implement a JWT Token Verification module in Node/Express")}
                  className="text-[9px] bg-slate-950 border border-slate-850 px-2 py-1 rounded text-slate-400 hover:text-white"
                >
                  🔐 JWT Tokenizer
                </button>
                <button
                  onClick={() => loadPreset("Create an automated Email Dispatch Utility for billing")}
                  className="text-[9px] bg-slate-950 border border-slate-850 px-2 py-1 rounded text-slate-400 hover:text-white"
                >
                  ✉️ Email Dispatch
                </button>
                <button
                  onClick={() => loadPreset("Build database seeder and schema migration model scripts")}
                  className="text-[9px] bg-slate-950 border border-slate-850 px-2 py-1 rounded text-slate-400 hover:text-white"
                >
                  🗄️ Database Seeder
                </button>
              </div>
            </div>

            <button
              onClick={handleCollaborate}
              disabled={loading || !promptInput.trim()}
              className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold py-2.5 rounded-md transition-colors cursor-pointer font-sans"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Agents Collaborating...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Deploy Agents Loop
                </>
              )}
            </button>
          </div>

          {/* Active step progress indicator */}
          {loading && currentStep >= 0 && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3 animate-pulse">
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase block">ACTIVE PIPELINE STEP</span>
              <div className="space-y-3">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <div className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      idx < currentStep ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" :
                      idx === currentStep ? "bg-cyan-500/20 border-cyan-500 text-cyan-400 animate-spin" :
                      "border-slate-800 text-slate-600"
                    }`}>
                      <span className="text-[8px] font-bold">{idx + 1}</span>
                    </div>
                    <div>
                      <span className={`text-xs block font-bold ${idx === currentStep ? "text-cyan-400" : idx < currentStep ? "text-slate-300" : "text-slate-500"}`}>
                        {step.title}
                      </span>
                      <span className="text-[10px] text-slate-500 block leading-tight">{step.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat Timeline Arena */}
        <div className="lg:col-span-2 space-y-4">
          {sessionLogs.length > 0 ? (
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-slate-200">Agents Chat Feed</h4>
              <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800 max-h-[500px] overflow-y-auto">
                {sessionLogs.map((msg, idx) => (
                  <div key={idx} className="flex gap-3 animate-fade-in border-b border-slate-900 pb-4 last:border-0 last:pb-0">
                    <div className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs font-mono uppercase ${getAgentColor(msg.agentId)}`}>
                      {msg.agentId.substring(0, 2)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{msg.agentName}</span>
                        <span className="text-[9px] text-slate-500 font-mono">({msg.role})</span>
                        <span className="text-[9px] text-slate-600 ml-auto font-mono">{msg.timestamp}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {updatedFiles.length > 0 && (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Collaboration Deliverables Checked-In:
                  </span>
                  <div className="space-y-1 mt-2">
                    {updatedFiles.map((file, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                        <Code className="h-3.5 w-3.5 text-cyan-400" />
                        <span className="font-mono">{file}</span>
                        <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 rounded-full">Modified</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-24 text-center h-[420px] flex flex-col justify-center">
              <Users className="h-10 w-10 text-slate-600 mx-auto mb-3" />
              <h5 className="text-sm font-semibold text-slate-300">Arena Offline</h5>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                Define an engineering goal in the control sidebar and deploy the agents to inspect live message exchanges and check files into the workspace.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
