import React, { useState } from "react";
import { Project, SecurityAuditReport } from "../types";
import { ShieldCheck, ShieldAlert, Sparkles, Loader2, AlertTriangle, Key, HardDrive, Shield } from "lucide-react";

interface SecurityAuditorProps {
  project: Project;
  onAuditComplete: (audit: SecurityAuditReport) => void;
}

export default function SecurityAuditor({ project, onAuditComplete }: SecurityAuditorProps) {
  const [loading, setLoading] = useState(false);

  const handleAudit = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/audit-security`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        onAuditComplete(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const audit = project.securityAudit;

  const getRiskColor = (level: string) => {
    if (level === "critical" || level === "high") return "text-rose-400 bg-rose-500/10 border-rose-500/20";
    if (level === "medium") return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-sky-400 bg-sky-500/10 border-sky-500/20";
  };

  return (
    <div className="space-y-6" id="security-module">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Shield className="h-5 w-5 text-cyan-400" />
            AI Security Auditor
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Conduct audits for the OWASP Top 10, search codebase for hardcoded keys, and scan package vulnerabilities.
          </p>
        </div>

        <button
          onClick={handleAudit}
          disabled={loading}
          className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Scanning Vaults...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Trigger Security Audit
            </>
          )}
        </button>
      </div>

      {audit ? (
        <div className="space-y-6">
          {/* Top scoreboard and secrets detection boxes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Score box */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between h-44">
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Security Compliance score</span>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className={`text-4xl font-extrabold font-mono ${audit.score >= 80 ? "text-emerald-400" : audit.score >= 50 ? "text-amber-400" : "text-rose-400"}`}>
                    {audit.score}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">/ 100</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs border-t border-slate-850 pt-3">
                {audit.score >= 80 ? (
                  <>
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    <span className="text-slate-300 font-sans">Safe. Low risk level.</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-5 w-5 text-rose-500 animate-pulse" />
                    <span className="text-slate-300 font-sans font-bold">Unsecured keys or injection!</span>
                  </>
                )}
              </div>
            </div>

            {/* Hardcoded secrets box */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between min-h-44 md:col-span-2">
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="h-3.5 w-3.5 text-amber-500" />
                  Hardcoded Secret / API Key Leaks ({audit.secretsFound?.length || 0})
                </span>
                <div className="space-y-2 mt-3 max-h-24 overflow-y-auto pr-1">
                  {audit.secretsFound && audit.secretsFound.length > 0 ? (
                    audit.secretsFound.map((secret, i) => (
                      <div key={i} className="bg-rose-500/10 border border-rose-500/25 p-2 rounded text-xs text-rose-400 font-mono flex items-start gap-2 leading-relaxed">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>{secret}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded text-xs text-emerald-400 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      <span>No hardcoded token leaks or secret keys detected in source code files.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* OWASP Top 10 vulnerabilities listing */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-200">OWASP Top 10 Threat Vulnerabilities Audit</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {audit.owaspTop10 && audit.owaspTop10.length > 0 ? (
                audit.owaspTop10.map((v, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">{v.category}</span>
                        <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase ${getRiskColor(v.riskLevel)}`}>
                          {v.riskLevel}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-200 mt-2 leading-snug">{v.description}</p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-850/80">
                      <span className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Impacted Files/Scopes:</span>
                      <div className="space-y-1">
                        {v.vulnerabilitiesFound.map((fileRef, i) => (
                          <span key={i} className="text-[10px] font-mono text-slate-300 block bg-slate-950 px-2 py-1 rounded">
                            {fileRef}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="md:col-span-2 bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-8 text-center">
                  <ShieldCheck className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                  <span className="text-xs text-emerald-400 font-bold block">All Scopes Secure</span>
                  <p className="text-xs text-slate-400 mt-1">The security auditor completed scanning all repository assets and verified zero active OWASP vulnerabilities.</p>
                </div>
              )}
            </div>
          </div>

          {/* Third party dependency vulnerability list */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase flex items-center gap-1.5">
              <HardDrive className="h-3.5 w-3.5 text-indigo-400" />
              Dependency Registry Audits
            </span>
            <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
              {audit.dependencyScan && audit.dependencyScan.map((dep, i) => (
                <div key={i} className="text-xs text-slate-300 font-sans border-b border-slate-850 pb-2 last:border-0 last:pb-0">
                  ⚠️ {dep}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
          <ShieldAlert className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h5 className="text-sm font-semibold text-slate-300">Security Audit Pending</h5>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Scan your active files and packages for standard security vulnerabilities, OWASP bypass routes, and hardcoded secrets.
          </p>
          <button
            onClick={handleAudit}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Execute Security Scan
          </button>
        </div>
      )}
    </div>
  );
}
