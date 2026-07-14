import React, { useState } from "react";
import { Project, SprintPlan, SprintTask } from "../types";
import { CalendarRange, Sparkles, Loader2, ArrowLeft, ArrowRight, User, Clock, AlertCircle } from "lucide-react";

interface ProjectPlannerProps {
  project: Project;
  onSprintPlanGenerated: (plan: SprintPlan) => void;
  onUpdateTasks: (tasks: SprintTask[]) => void;
}

export default function ProjectPlanner({ project, onSprintPlanGenerated, onUpdateTasks }: ProjectPlannerProps) {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/generate-sprint-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (!response.ok) throw new Error("Failed to compile sprint boards");
      const data = await response.json();
      onSprintPlanGenerated(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const plan = project.sprintPlan;

  const moveTask = (task: SprintTask, direction: "prev" | "next") => {
    if (!plan) return;
    const statuses: SprintTask["status"][] = ["todo", "in_progress", "review", "done"];
    const currentIdx = statuses.indexOf(task.status);
    let newStatus = task.status;

    if (direction === "next" && currentIdx < statuses.length - 1) {
      newStatus = statuses[currentIdx + 1];
    } else if (direction === "prev" && currentIdx > 0) {
      newStatus = statuses[currentIdx - 1];
    }

    const updatedTasks = plan.tasks.map((t) => {
      if (t.id === task.id) {
        return { ...t, status: newStatus };
      }
      return t;
    });

    onUpdateTasks(updatedTasks);
  };

  const getPriorityColor = (priority: SprintTask["priority"]) => {
    if (priority === "high") return "bg-rose-500/10 border-rose-500/20 text-rose-400";
    if (priority === "medium") return "bg-amber-500/10 border-amber-500/20 text-amber-400";
    return "bg-sky-500/10 border-sky-500/20 text-sky-400";
  };

  const renderColumn = (status: SprintTask["status"], title: string, badgeColor: string) => {
    const tasks = plan?.tasks.filter((t) => t.status === status) || [];
    return (
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-col h-[500px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${badgeColor}`} />
            <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">{title}</span>
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">{tasks.length}</span>
        </div>

        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
          {tasks.map((task) => (
            <div 
              key={task.id} 
              className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-lg space-y-3 hover:border-slate-700 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[9px] border px-1.5 py-0.5 rounded font-mono ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">#{task.id}</span>
                </div>

                <h5 className="text-xs font-bold text-slate-200 mt-2 leading-snug">{task.title}</h5>
                <p className="text-[11px] text-slate-400 leading-normal mt-1.5 font-sans">{task.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/50 flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <User className="h-3 w-3 text-cyan-400" />
                    <span className="truncate max-w-[80px] font-sans font-medium">{task.assignee}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock className="h-3 w-3" />
                    <span className="font-mono">{task.estimate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded border border-slate-800">
                  <button
                    onClick={() => moveTask(task, "prev")}
                    disabled={task.status === "todo"}
                    className="p-1 hover:text-white text-slate-500 disabled:opacity-20 cursor-pointer"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => moveTask(task, "next")}
                    disabled={task.status === "done"}
                    className="p-1 hover:text-white text-slate-500 disabled:opacity-20 cursor-pointer"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {tasks.length === 0 && (
            <div className="h-full flex items-center justify-center border border-dashed border-slate-800/60 rounded-lg p-5">
              <span className="text-[10px] text-slate-600 font-mono tracking-wider uppercase">Empty state</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="planner-module">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-cyan-400" />
            AI Project Planner
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Organize roadmaps, calculate engineering estimations, and move team tasks in a reactive backlog layout.
          </p>
        </div>

        {!plan && (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Planning Sprint...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Initialize Sprint Plan
              </>
            )}
          </button>
        )}
      </div>

      {plan ? (
        <div className="space-y-6">
          {/* Timeline and Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-cyan-400 font-mono uppercase tracking-wider">Sprint Roadmap Summary</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {plan.roadmap}
              </p>
            </div>

            <div className="md:col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">Estimation & Velocity</h4>
                <p className="text-xs text-slate-300 leading-relaxed font-sans mt-2">
                  {plan.estimationSummary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/60 mt-3 flex items-center gap-2 text-[10px] text-slate-400">
                <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="font-sans leading-snug">Estimates assume 2-week iteration iterations with 4 core developer entities.</span>
              </div>
            </div>
          </div>

          {/* Kanban Board Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {renderColumn("todo", "Sprint Backlog", "bg-slate-500")}
            {renderColumn("in_progress", "Active WIP", "bg-cyan-500")}
            {renderColumn("review", "Code Review", "bg-amber-500")}
            {renderColumn("done", "Verified Done", "bg-emerald-500")}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/60 border-dashed rounded-xl p-16 text-center">
          <CalendarRange className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h5 className="text-sm font-semibold text-slate-300">Sprint Backlog Empty</h5>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Generate agile task roadmaps, allocate agent targets, and trigger timeline planning pipelines for your requirements.
          </p>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Generate Sprint Plan
          </button>
        </div>
      )}
    </div>
  );
}
