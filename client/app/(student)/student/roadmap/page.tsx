/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

import axios from "axios";

import StudentLayout from "@/components/layouts/StudentLayout";

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useReactFlow,
  type Node,
  type Edge,
  type NodeProps,
} from "@xyflow/react";

import { AnimatePresence, motion } from "framer-motion";

import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Code2,
  FileText,
  Lock,
  Maximize2,
  Network,
  RefreshCw,
  Sparkles,
  Target,
  Upload,
  X,
  Zap,
  BookOpen,
  Layers3,
  CircleDot,
} from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

type Mode = "career" | "job";

type RoadmapNode = {
  id: string;

  title: string;

  subtitle?: string;

  description: string;

  category: string;

  phase?: string;

  duration: string;

  difficulty?: "Easy" | "Medium" | "Hard";

  skills: string[];

  prerequisites: string[];

  unlocks: string[];

  branch: string;

  progress: number;

  locked: boolean;

  tasks: string[];

  projects: string[];

  outcomes: string[];

  estimatedHours: number;
};

type RoadmapEdge = {
  source: string;

  target: string;

  type?: "prerequisite";
};

type RoadmapData = {
  title: string;

  description: string;

  mode?: Mode;

  target?: string;

  nodes: RoadmapNode[];

  edges: RoadmapEdge[];
};

/* ============================================================
   REACT FLOW NODE DATA
============================================================ */

type RoadmapFlowNodeData = {
  roadmapNode: RoadmapNode;

  status: "completed" | "current" | "available" | "locked";

  onSelect: (node: RoadmapNode) => void;
};

/* ============================================================
   COLORS
============================================================ */

const branchStyles: Record<
  string,
  {
    border: string;
    glow: string;
    badge: string;
  }
> = {
  core: {
    border: "border-blue-400",
    glow: "shadow-blue-500/30",
    badge: "bg-blue-500",
  },

  frontend: {
    border: "border-cyan-400",
    glow: "shadow-cyan-500/30",
    badge: "bg-cyan-500",
  },

  backend: {
    border: "border-violet-400",
    glow: "shadow-violet-500/30",
    badge: "bg-violet-500",
  },

  database: {
    border: "border-emerald-400",
    glow: "shadow-emerald-500/30",
    badge: "bg-emerald-500",
  },

  ai: {
    border: "border-fuchsia-400",
    glow: "shadow-fuchsia-500/30",
    badge: "bg-fuchsia-500",
  },

  cloud: {
    border: "border-sky-400",
    glow: "shadow-sky-500/30",
    badge: "bg-sky-500",
  },

  devops: {
    border: "border-orange-400",
    glow: "shadow-orange-500/30",
    badge: "bg-orange-500",
  },

  dsa: {
    border: "border-yellow-400",
    glow: "shadow-yellow-500/30",
    badge: "bg-yellow-500",
  },

  project: {
    border: "border-indigo-400",
    glow: "shadow-indigo-500/30",
    badge: "bg-indigo-500",
  },

  interview: {
    border: "border-rose-400",
    glow: "shadow-rose-500/30",
    badge: "bg-rose-500",
  },
};

/* ============================================================
   STATUS
============================================================ */

function getStatus(
  node: RoadmapNode,
  completed: string[],
): "completed" | "current" | "available" | "locked" {
  if (completed.includes(node.id)) {
    return "completed";
  }

  const prerequisites = node.prerequisites ?? [];

  if (prerequisites.length === 0) {
    return "available";
  }

  const ready = prerequisites.every((id) => completed.includes(id));

  return ready ? "available" : "locked";
}

/* ============================================================
   CUSTOM ROADMAP NODE
============================================================ */

function RoadmapFlowNode({ data }: NodeProps<Node<RoadmapFlowNodeData>>) {
  const node = data.roadmapNode;

  const status = data.status;

  const style = branchStyles[node.branch] ?? branchStyles.core;

  const completed = status === "completed";

  const locked = status === "locked";

  const available = status === "available";

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.85,
        y: 15,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
      }}
      onClick={() => data.onSelect(node)}
      className={[
        "group relative w-[270px] cursor-pointer",
        "rounded-3xl border",
        "bg-white/95 dark:bg-slate-950/95",
        "backdrop-blur-xl",
        "transition-all duration-300",
        style.border,
        locked ? "opacity-55 grayscale-[0.25]" : "opacity-100",
        available ? `shadow-2xl ${style.glow}` : "shadow-xl shadow-slate-950/5",
        completed ? "ring-2 ring-emerald-400/60" : "",
      ].join(" ")}
    >
      {/* Animated available glow */}

      {available && (
        <motion.div
          className="pointer-events-none absolute -inset-[2px] -z-10 rounded-3xl opacity-50 blur-xl"
          animate={{
            opacity: [0.15, 0.45, 0.15],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
          }}
        />
      )}

      {/* Handles */}

      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-white !bg-blue-500"
      />

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-white !bg-blue-500"
      />

      {/* Top */}

      <div className="flex items-start justify-between gap-3 p-5 pb-3">
        <div
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white",
            style.badge,
          ].join(" ")}
        >
          {completed ? (
            <Check size={21} />
          ) : locked ? (
            <Lock size={18} />
          ) : (
            <Zap size={19} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="truncate text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
              {node.branch || "core"}
            </span>

            {completed && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-black text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                DONE
              </span>
            )}
          </div>

          <h3 className="line-clamp-2 text-[17px] font-black leading-tight text-slate-900 dark:text-white">
            {node.title}
          </h3>
        </div>
      </div>

      {/* Description */}

      <div className="px-5 pb-3">
        <p className="line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {node.subtitle || node.description}
        </p>
      </div>

      {/* Meta */}

      <div className="flex items-center gap-2 px-5 pb-4">
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300">
          <Clock3 size={11} />
          {node.duration}
        </span>

        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300">
          {node.difficulty}
        </span>
      </div>

      {/* Progress */}

      <div className="px-5 pb-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Progress
          </span>

          <span
            className={[
              "text-xs font-black",
              completed
                ? "text-emerald-500"
                : available
                  ? "text-blue-500"
                  : "text-slate-400",
            ].join(" ")}
          >
            {completed ? 100 : node.progress || 0}%
          </span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
          <motion.div
            initial={{
              width: 0,
            }}
            animate={{
              width: `${completed ? 100 : node.progress || 0}%`,
            }}
            transition={{
              duration: 0.8,
            }}
            className={[
              "h-full rounded-full",
              completed
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-blue-500 to-cyan-400",
            ].join(" ")}
          />
        </div>
      </div>

      {/* Bottom action */}

      <div className="border-t border-slate-100 px-5 py-3 dark:border-white/5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400">
            {locked
              ? `${node.prerequisites.length} prerequisite${node.prerequisites.length > 1 ? "s" : ""}`
              : available
                ? "Ready to learn"
                : "Completed"}
          </span>

          <ArrowRight
            size={14}
            className="text-slate-400 transition-transform group-hover:translate-x-1"
          />
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================
   NODE TYPES
============================================================ */

const nodeTypes = {
  roadmap: RoadmapFlowNode,
};

/* ============================================================
   GRAPH BUILDER
============================================================ */

function buildGraph(
  roadmap: RoadmapData,
  completed: string[],
  onSelect: (node: RoadmapNode) => void,
) {
  const nodes = roadmap.nodes ?? [];

  const edges = roadmap.edges ?? [];

  const incoming = new Map<string, string[]>();

  nodes.forEach((node) => {
    incoming.set(node.id, []);
  });

  edges.forEach((edge) => {
    if (!incoming.has(edge.target)) {
      incoming.set(edge.target, []);
    }

    incoming.get(edge.target)!.push(edge.source);
  });

  /*
   * Calculate dependency level.
   */

  const levels = new Map<string, number>();

  const visiting = new Set<string>();

  const calculateLevel = (id: string): number => {
    if (levels.has(id)) {
      return levels.get(id)!;
    }

    if (visiting.has(id)) {
      return 0;
    }

    visiting.add(id);

    const parents = incoming.get(id) ?? [];

    if (!parents.length) {
      levels.set(id, 0);

      visiting.delete(id);

      return 0;
    }

    let level = 0;

    parents.forEach((parent) => {
      level = Math.max(level, calculateLevel(parent) + 1);
    });

    visiting.delete(id);

    levels.set(id, level);

    return level;
  };

  nodes.forEach((node) => {
    calculateLevel(node.id);
  });

  /*
   * Group nodes by level.
   */

  const grouped = new Map<number, RoadmapNode[]>();

  nodes.forEach((node) => {
    const level = levels.get(node.id) ?? 0;

    if (!grouped.has(level)) {
      grouped.set(level, []);
    }

    grouped.get(level)!.push(node);
  });

  /*
   * Create positions.
   *
   * This intentionally makes the roadmap
   * look like a dependency tree rather
   * than a boring list.
   */

  const positions = new Map<
    string,
    {
      x: number;
      y: number;
    }
  >();

  const NODE_WIDTH = 300;

  const LEVEL_HEIGHT = 330;

  grouped.forEach((levelNodes, level) => {
    const totalWidth =
      levelNodes.length * NODE_WIDTH + Math.max(0, levelNodes.length - 1) * 80;

    const startX = -totalWidth / 2;

    levelNodes.forEach((node, index) => {
      positions.set(node.id, {
        x: startX + index * (NODE_WIDTH + 80),

        y: level * LEVEL_HEIGHT,
      });
    });
  });

  /*
   * Nodes.
   */

  const flowNodes: Node[] = nodes.map((node) => {
    const status = getStatus(node, completed);

    const position = positions.get(node.id) ?? {
      x: 0,
      y: 0,
    };

    return {
      id: node.id,

      type: "roadmap",

      position,

      draggable: true,

      selectable: true,

      data: {
        roadmapNode: node,

        status,

        onSelect,
      },
    };
  });

  /*
   * Edges.
   *
   * Animated edges represent the
   * actual direction of progression.
   */

  const flowEdges: Edge[] = edges.map((edge, index) => {
    const sourceNode = nodes.find((node) => node.id === edge.source);

    const targetNode = nodes.find((node) => node.id === edge.target);

    const sourceCompleted = sourceNode
      ? completed.includes(sourceNode.id)
      : false;

    const targetCompleted = targetNode
      ? completed.includes(targetNode.id)
      : false;

    return {
      id: `edge-${index}-${edge.source}-${edge.target}`,

      source: edge.source,

      target: edge.target,

      type: "smoothstep",

      animated: sourceCompleted || targetCompleted,

      style: {
        stroke: sourceCompleted ? "#10b981" : "#60a5fa",

        strokeWidth: sourceCompleted ? 3.5 : 2.5,

        opacity: 0.9,
      },

      markerEnd: {
        type: "arrowclosed",
        color: sourceCompleted ? "#10b981" : "#60a5fa",
      },

      label: sourceCompleted ? "UNLOCKED" : undefined,

      labelStyle: {
        fill: "#64748b",

        fontSize: 9,

        fontWeight: 800,
      },

      labelBgStyle: {
        fill: "white",

        fillOpacity: 0.9,
      },
    };
  });

  return {
    nodes: flowNodes,

    edges: flowEdges,
  };
}

/* ============================================================
   GRAPH CANVAS
============================================================ */

function RoadmapCanvas({
  roadmap,
  completed,
  onSelect,
  fullscreen,
}: {
  roadmap: RoadmapData;

  completed: string[];

  onSelect: (node: RoadmapNode) => void;

  fullscreen: boolean;
}) {
  const { fitView } = useReactFlow();

  const graph = useMemo(
    () => buildGraph(roadmap, completed, onSelect),
    [roadmap, completed, onSelect],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({
        padding: 0.18,

        duration: 700,

        minZoom: 0.25,

        maxZoom: 1.2,
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [roadmap, fitView]);

  return (
    <div
      className={[
        "relative overflow-hidden rounded-[30px]",
        "border border-slate-200/70",
        "bg-[#f8fbff]",
        "dark:border-white/10",
        "dark:bg-[#020617]",
        fullscreen ? "fixed inset-0 z-[100] rounded-none" : "h-[760px]",
      ].join(" ")}
    >
      {/* Background glow */}

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-blue-500/5 blur-[120px]" />

        <div className="absolute right-0 top-0 h-[350px] w-[350px] rounded-full bg-violet-500/5 blur-[100px]" />
      </div>

      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.18}
        maxZoom={1.6}
        defaultEdgeOptions={{
          type: "smoothstep",
        }}
        proOptions={{
          hideAttribution: true,
        }}
        nodesConnectable={false}
        edgesReconnectable={false}
        panOnScroll
        zoomOnScroll
      >
        <Background gap={28} size={1} color="#cbd5e1" />

        <Controls />

        <MiniMap
          pannable
          zoomable
          nodeStrokeWidth={3}
          className="!overflow-hidden !rounded-2xl !border !border-slate-200 !bg-white/90 !shadow-xl dark:!border-white/10 dark:!bg-slate-950/90"
        />
      </ReactFlow>
    </div>
  );
}

/* ============================================================
   DETAILS DRAWER
============================================================ */

function NodeDetails({
  node,
  status,
  onClose,
  onComplete,
}: {
  node: RoadmapNode;

  status: "completed" | "current" | "available" | "locked";

  onClose: () => void;

  onComplete: () => void;
}) {
  const style = branchStyles[node.branch] ?? branchStyles.core;

  return (
    <motion.aside
      initial={{
        x: 420,
        opacity: 0,
      }}
      animate={{
        x: 0,
        opacity: 1,
      }}
      exit={{
        x: 420,
        opacity: 0,
      }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 28,
      }}
      className="fixed right-0 top-0 z-[120] flex h-screen w-full max-w-[470px] flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#07101f]"
    >
      {/* Header */}

      <div className="flex items-start justify-between border-b border-slate-100 p-6 dark:border-white/10">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className={[
              "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg",
              style.badge,
            ].join(" ")}
          >
            {status === "completed" ? (
              <CheckCircle2 size={25} />
            ) : status === "locked" ? (
              <Lock size={22} />
            ) : (
              <Sparkles size={23} />
            )}
          </div>

          <div className="min-w-0">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
              {node.branch} · {node.category}
            </span>

            <h2 className="mt-1 text-2xl font-black leading-tight text-slate-900 dark:text-white">
              {node.title}
            </h2>

            <p className="mt-1 text-xs font-semibold text-slate-400">
              {node.phase}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}

      <div className="flex-1 overflow-y-auto p-6">
        {/* Status */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Current Status
            </span>

            <span
              className={[
                "rounded-full px-3 py-1 text-[10px] font-black uppercase",
                status === "completed"
                  ? "bg-emerald-100 text-emerald-700"
                  : status === "locked"
                    ? "bg-slate-200 text-slate-500"
                    : "bg-blue-100 text-blue-700",
              ].join(" ")}
            >
              {status}
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between">
            <span className="text-4xl font-black text-slate-900 dark:text-white">
              {status === "completed" ? 100 : node.progress || 0}%
            </span>

            <span className="text-xs font-semibold text-slate-400">
              {node.estimatedHours} hours
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className={[
                "h-full rounded-full transition-all",
                status === "completed"
                  ? "bg-emerald-500"
                  : "bg-gradient-to-r from-blue-600 to-cyan-400",
              ].join(" ")}
              style={{
                width: `${status === "completed" ? 100 : node.progress || 0}%`,
              }}
            />
          </div>
        </div>

        {/* Description */}

        <section className="mb-7">
          <h3 className="mb-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
            About this stage
          </h3>

          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            {node.description}
          </p>
        </section>

        {/* Meta */}

        <div className="mb-7 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <Clock3 size={17} className="mb-2 text-blue-500" />

            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Duration
            </p>

            <p className="mt-1 font-black text-slate-800 dark:text-white">
              {node.duration}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <Target size={17} className="mb-2 text-violet-500" />

            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Difficulty
            </p>

            <p className="mt-1 font-black text-slate-800 dark:text-white">
              {node.difficulty}
            </p>
          </div>
        </div>

        {/* Skills */}

        {node.skills.length > 0 && (
          <section className="mb-7">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
              <Code2 size={14} />
              Skills
            </h3>

            <div className="flex flex-wrap gap-2">
              {node.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Prerequisites */}

        {node.prerequisites.length > 0 && (
          <section className="mb-7">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
              <Layers3 size={14} />
              Prerequisites
            </h3>

            <div className="space-y-2">
              {node.prerequisites.map((id) => (
                <div
                  key={id}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3 dark:bg-white/[0.04]"
                >
                  <CircleDot size={14} className="text-blue-500" />

                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {id}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tasks */}

        {node.tasks.length > 0 && (
          <section className="mb-7">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
              <CheckCircle2 size={14} />
              What you need to do
            </h3>

            <div className="space-y-2">
              {node.tasks.map((task, index) => (
                <div
                  key={`${task}-${index}`}
                  className="flex gap-3 rounded-xl border border-slate-200 p-3 dark:border-white/10"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-black text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                    {index + 1}
                  </span>

                  <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                    {task}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}

        {node.projects.length > 0 && (
          <section className="mb-7">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
              <BookOpen size={14} />
              Projects
            </h3>

            <div className="space-y-2">
              {node.projects.map((project, index) => (
                <div
                  key={`${project}-${index}`}
                  className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 dark:border-indigo-500/10 dark:bg-indigo-500/5"
                >
                  <p className="text-xs font-bold leading-5 text-indigo-800 dark:text-indigo-300">
                    {project}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Outcomes */}

        {node.outcomes.length > 0 && (
          <section className="mb-7">
            <h3 className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
              After completing this
            </h3>

            <div className="space-y-2">
              {node.outcomes.map((outcome, index) => (
                <div key={`${outcome}-${index}`} className="flex gap-3">
                  <Check
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />

                  <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                    {outcome}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Footer */}

      <div className="border-t border-slate-100 p-5 dark:border-white/10">
        {status === "locked" ? (
          <div className="flex items-center gap-3 rounded-2xl bg-slate-100 p-4 dark:bg-white/5">
            <Lock size={18} className="text-slate-400" />

            <div>
              <p className="text-xs font-black text-slate-700 dark:text-white">
                Locked
              </p>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Complete the prerequisites to unlock this stage.
              </p>
            </div>
          </div>
        ) : (
          <button
            onClick={onComplete}
            className={[
              "flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-black text-white shadow-lg transition",
              status === "completed"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-[1.01]",
            ].join(" ")}
          >
            <CheckCircle2 size={18} />

            {status === "completed" ? "Completed" : "Mark as Complete"}
          </button>
        )}
      </div>
    </motion.aside>
  );
}

/* ============================================================
   MAIN PAGE
============================================================ */

function RoadmapPageInner() {
  const [mode, setMode] = useState<Mode>("career");

  const [career, setCareer] = useState("Full Stack Developer");

  const [jobText, setJobText] = useState("");

  const [jobFileName, setJobFileName] = useState("");

  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);

  const [completed, setCompleted] = useState<string[]>([]);

  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);

  const [aiLoading, setAiLoading] = useState(false);

  const [aiError, setAiError] = useState("");

  const [isFullscreen, setIsFullscreen] = useState(false);

  const [showCompleted, setShowCompleted] = useState(true);

  const [showLocked, setShowLocked] = useState(true);

  const careers = [
    "Full Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "AI Engineer",
    "Machine Learning Engineer",
    "Data Scientist",
    "DevOps Engineer",
    "Cloud Engineer",
    "Software Engineer",
    "Cybersecurity Engineer",
    "Mobile App Developer",
  ];

  /* ============================================================
     LOAD SAVED PROGRESS
  ============================================================ */

  useEffect(() => {
    if (!roadmap) return;

    const storageKey = `hiregenius-roadmap-${mode}-${roadmap.target || career}`;

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const timeout = window.setTimeout(() => {
            setCompleted(parsed);
          }, 0);

          return () => window.clearTimeout(timeout);
        }
      }
    } catch {
      // Ignore storage errors.
    }
  }, [roadmap, mode, career]);

  /* ============================================================
     SAVE PROGRESS
  ============================================================ */

  useEffect(() => {
    if (!roadmap) return;

    const storageKey = `hiregenius-roadmap-${mode}-${roadmap.target || career}`;

    try {
      localStorage.setItem(storageKey, JSON.stringify(completed));
    } catch {
      // Ignore storage errors.
    }
  }, [completed, roadmap, mode, career]);

  /* ============================================================
     PROGRESS
  ============================================================ */

  const overallProgress = useMemo(() => {
    if (!roadmap?.nodes?.length) {
      return 0;
    }

    return Math.round((completed.length / roadmap.nodes.length) * 100);
  }, [roadmap, completed]);

  const availableCount = useMemo(() => {
    if (!roadmap) return 0;

    return roadmap.nodes.filter(
      (node) => getStatus(node, completed) === "available",
    ).length;
  }, [roadmap, completed]);

  const lockedCount = useMemo(() => {
    if (!roadmap) return 0;

    return roadmap.nodes.filter(
      (node) => getStatus(node, completed) === "locked",
    ).length;
  }, [roadmap, completed]);

  /* ============================================================
     SELECT NODE
  ============================================================ */

  const handleSelectNode = useCallback((node: RoadmapNode) => {
    setSelectedNode(node);
  }, []);

  /* ============================================================
     COMPLETE NODE
  ============================================================ */

  const toggleComplete = (node: RoadmapNode) => {
    const status = getStatus(node, completed);

    if (status === "locked") {
      return;
    }

    setCompleted((previous) => {
      if (previous.includes(node.id)) {
        return previous.filter((id) => id !== node.id);
      }

      return [...previous, node.id];
    });
  };

  /* ============================================================
     GENERATE AI
  ============================================================ */

  const generateAIRoadmap = async (requestedMode: Mode = mode) => {
    if (aiLoading) return;
    try {
      setAiLoading(true);

      setAiError("");

      setSelectedNode(null);

      if (requestedMode === "career" && !career.trim()) {
        throw new Error("Please select a target career.");
      }

      if (requestedMode === "job" && !jobText.trim()) {
        throw new Error("Please paste the complete job description.");
      }

      console.log("🗺️ ROADMAP REQUEST:", {
        mode: requestedMode,

        career: requestedMode === "career" ? career : undefined,

        hasJobDescription: Boolean(jobText.trim()),
      });

      const response = await axios.post(
        "http://localhost:5000/api/roadmap/generate",
        {
          mode: requestedMode,

          career: requestedMode === "career" ? career : undefined,

          jobDescription: requestedMode === "job" ? jobText : undefined,
        },
        {
          withCredentials: true,

          timeout: 110000,
        },
      );

      console.log("✅ ROADMAP RESPONSE:", response.data);

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to generate roadmap.",
        );
      }

      /*
       * Your controller returns:
       *
       * {
       *   success: true,
       *   data: roadmap
       * }
       */

      const generated = response.data?.data;

      if (!generated || !Array.isArray(generated.nodes)) {
        console.error("❌ INVALID BACKEND ROADMAP:", response.data);

        throw new Error("Backend returned an invalid roadmap structure.");
      }

      /* =====================================================
           NORMALIZE
        ===================================================== */

      const normalizedNodes: RoadmapNode[] = generated.nodes.map(
        (raw: any, index: number) => ({
          id: String(raw.id || `node-${index + 1}`),

          title: String(raw.title || `Learning Step ${index + 1}`),

          subtitle: raw.subtitle ? String(raw.subtitle) : "",

          description: String(raw.description || ""),

          category: String(raw.category || "Core"),

          phase: String(raw.phase || "Phase 1"),

          duration: String(raw.duration || "1-2 weeks"),

          difficulty:
            raw.difficulty === "Hard"
              ? "Hard"
              : raw.difficulty === "Medium"
                ? "Medium"
                : "Easy",

          skills: Array.isArray(raw.skills) ? raw.skills.map(String) : [],

          prerequisites: Array.isArray(raw.prerequisites)
            ? raw.prerequisites.map(String)
            : [],

          unlocks: Array.isArray(raw.unlocks) ? raw.unlocks.map(String) : [],

          branch: String(raw.branch || "core"),

          progress: 0,

          locked:
            Array.isArray(raw.prerequisites) && raw.prerequisites.length > 0,

          tasks: Array.isArray(raw.tasks) ? raw.tasks.map(String) : [],

          projects: Array.isArray(raw.projects) ? raw.projects.map(String) : [],

          outcomes: Array.isArray(raw.outcomes) ? raw.outcomes.map(String) : [],

          estimatedHours:
            typeof raw.estimatedHours === "number" && raw.estimatedHours > 0
              ? Math.round(raw.estimatedHours)
              : 20,
        }),
      );

      /*
       * Normalize edges.
       *
       * Supports both:
       *
       * source / target
       *
       * and old:
       *
       * from / to
       */

      const validIds = new Set(normalizedNodes.map((node) => node.id));

      const normalizedEdges: RoadmapEdge[] = (
        Array.isArray(generated.edges) ? generated.edges : []
      )
        .map((edge: any) => ({
          source: String(edge.source ?? edge.from ?? ""),

          target: String(edge.target ?? edge.to ?? ""),

          type: "prerequisite",
        }))
        .filter(
          (edge: RoadmapEdge) =>
            validIds.has(edge.source) &&
            validIds.has(edge.target) &&
            edge.source !== edge.target,
        );

      /*
       * Rebuild prerequisites
       * from actual edges.
       *
       * This makes the graph reliable
       * even if Gemini forgets a field.
       */

      const prerequisiteMap = new Map<string, string[]>();

      normalizedNodes.forEach((node) => {
        prerequisiteMap.set(node.id, []);
      });

      normalizedEdges.forEach((edge) => {
        const list = prerequisiteMap.get(edge.target);

        if (list) {
          list.push(edge.source);
        }
      });

      normalizedNodes.forEach((node) => {
        node.prerequisites = [...new Set(prerequisiteMap.get(node.id) || [])];

        node.locked = node.prerequisites.length > 0;

        node.progress = 0;
      });

      /*
       * Rebuild unlocks.
       */

      const unlockMap = new Map<string, string[]>();

      normalizedNodes.forEach((node) => {
        unlockMap.set(node.id, []);
      });

      normalizedEdges.forEach((edge) => {
        unlockMap.get(edge.source)?.push(edge.target);
      });

      normalizedNodes.forEach((node) => {
        node.unlocks = [...new Set(unlockMap.get(node.id) || [])];
      });

      const normalizedRoadmap: RoadmapData = {
        title: String(
          generated.title ||
            `${requestedMode === "career" ? career : "Job Target"} Roadmap`,
        ),

        description: String(
          generated.description || "Your personalized AI-generated roadmap.",
        ),

        mode: requestedMode,

        target: requestedMode === "career" ? career : "Job Target",

        nodes: normalizedNodes,

        edges: normalizedEdges,
      };

      console.log("🎯 FINAL ROADMAP:", {
        nodes: normalizedRoadmap.nodes.length,

        edges: normalizedRoadmap.edges.length,
      });

      setRoadmap(normalizedRoadmap);

      setCompleted([]);

      setMode(requestedMode);

      console.log("🚀 ROADMAP RENDER READY");
    } catch (error: any) {
      console.error("❌ AI ROADMAP GENERATION ERROR:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to generate roadmap.";

      setAiError(message);
    } finally {
      setAiLoading(false);
    }
  };

  /* ============================================================
     FILE UPLOAD
  ============================================================ */

  const handleJobFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setJobFileName(file.name);

    if (
      file.type === "text/plain" ||
      file.name.toLowerCase().endsWith(".txt")
    ) {
      const reader = new FileReader();

      reader.onload = () => {
        setJobText(String(reader.result || ""));
      };

      reader.readAsText(file);
    } else {
      /*
       * For PDF/DOCX, your existing
       * backend can later be connected
       * to a document parser.
       */

      setAiError("For now, paste the JD text or upload a .txt file.");
    }
  };

  /* ============================================================
     EMPTY STATE
  ============================================================ */

  const EmptyRoadmap = !roadmap && (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      className="flex min-h-[600px] items-center justify-center rounded-[30px] border border-dashed border-slate-300 bg-white/70 dark:border-white/10 dark:bg-white/[0.02]"
    >
      <div className="max-w-xl px-8 text-center">
        <motion.div
          animate={{
            y: [0, -8, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-2xl shadow-blue-500/25"
        >
          <Network size={36} />
        </motion.div>

        <h2 className="text-3xl font-black text-slate-900 dark:text-white">
          Your AI roadmap is waiting
        </h2>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-500 dark:text-slate-400">
          Generate a dependency-aware learning journey. HireGenius AI will
          determine what you need to learn first, what it unlocks next, where
          branches begin, and how everything connects to your final career goal.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {[
            "AI generated",
            "Dynamic branches",
            "Prerequisites",
            "Projects",
            "Interview prep",
          ].map((item) => (
            <span
              key={item}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-500 dark:border-white/10 dark:bg-white/5"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <StudentLayout>
      <div className="min-h-full bg-[#f6f8fc] dark:bg-[#020617]">
        <div className="mx-auto max-w-[1800px] px-4 py-6 sm:px-6 lg:px-8">
          {/* ====================================================
             HEADER
          ==================================================== */}

          <motion.header
            initial={{
              opacity: 0,
              y: -15,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between"
          >
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Sparkles size={16} className="text-blue-600" />

                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-600">
                  HireGenius AI
                </span>
              </div>

              <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                {roadmap?.title || "AI Career Roadmap"}
              </h1>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                {roadmap?.description ||
                  "Build a personalized, dependency-aware path from your current skills to your target career."}
              </p>
            </div>

            {roadmap && (
              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11">
                      <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          className="text-slate-100 dark:text-white/10"
                        />

                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeLinecap="round"
                          className="text-blue-600"
                          strokeDasharray={`${overallProgress * 1.13} 113`}
                        />
                      </svg>

                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-800 dark:text-white">
                        {overallProgress}%
                      </span>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Overall Progress
                      </p>

                      <p className="mt-1 text-sm font-black text-slate-900 dark:text-white">
                        {completed.length} / {roadmap.nodes.length} completed
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsFullscreen(true)}
                  className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-500 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-white/10 dark:bg-white/5"
                  title="Fullscreen roadmap"
                >
                  <Maximize2 size={19} />
                </button>
              </div>
            )}
          </motion.header>

          {/* ====================================================
             MODE SELECTOR
          ==================================================== */}

          <section className="mb-6 grid gap-4 lg:grid-cols-2">
            {/* Career Roadmap */}
            <button
              onClick={() => {
                setMode("career");
                setRoadmap(null);
                setSelectedNode(null);
                setCompleted([]);
                setAiError("");
              }}
              className={[
                "group rounded-3xl border p-5 text-left transition-all",
                mode === "career"
                  ? "border-blue-400 bg-blue-50 shadow-lg shadow-blue-500/10 dark:border-blue-500/50 dark:bg-blue-500/10"
                  : "border-slate-200 bg-white hover:border-blue-200 dark:border-white/10 dark:bg-white/[0.03]",
              ].join(" ")}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
                  <Network size={22} />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-black text-slate-900 dark:text-white">
                      Career Roadmap
                    </h2>

                    {mode === "career" && (
                      <CheckCircle2 size={19} className="text-blue-600" />
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Build the complete path toward a specific career.
                  </p>
                </div>
              </div>
            </button>

            {/* Specific Job Target */}
            <button
              onClick={() => {
                setMode("job");
                setRoadmap(null);
                setSelectedNode(null);
                setCompleted([]);
                setAiError("");
              }}
              className={[
                "group rounded-3xl border p-5 text-left transition-all",
                mode === "job"
                  ? "border-violet-400 bg-violet-50 shadow-lg shadow-violet-500/10 dark:border-violet-500/50 dark:bg-violet-500/10"
                  : "border-slate-200 bg-white hover:border-violet-200 dark:border-white/10 dark:bg-white/[0.03]",
              ].join(" ")}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-500/20">
                  <BriefcaseBusiness size={22} />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-black text-slate-900 dark:text-white">
                      Specific Job Target
                    </h2>

                    {mode === "job" && (
                      <CheckCircle2 size={19} className="text-violet-600" />
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Paste a real JD and AI will build the path around its
                    requirements.
                  </p>
                </div>
              </div>
            </button>
          </section>

          {/* ====================================================
             INPUT AREA
          ==================================================== */}

          <section className="mb-6 rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
            <AnimatePresence mode="wait">
              {mode === "career" ? (
                <motion.div
                  key="career"
                  initial={{
                    opacity: 0,
                    y: 8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -8,
                  }}
                  className="flex flex-col gap-4 xl:flex-row xl:items-end"
                >
                  <div className="flex-1">
                    <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-400">
                      Target Career
                    </label>

                    <div className="relative">
                      <select
                        value={career}
                        onChange={(e) => setCareer(e.target.value)}
                        className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-bold text-slate-800 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                      >
                        {careers.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>

                  <button
                    disabled={aiLoading}
                    onClick={() => generateAIRoadmap("career")}
                    className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {aiLoading ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={17} />
                        Generate AI Roadmap
                      </>
                    )}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="job"
                  initial={{
                    opacity: 0,
                    y: 8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -8,
                  }}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Complete Job Description
                    </label>

                    {jobFileName && (
                      <span className="flex items-center gap-2 text-xs font-bold text-violet-600">
                        <FileText size={14} />

                        {jobFileName}
                      </span>
                    )}
                  </div>

                  <textarea
                    value={jobText}
                    onChange={(e) => setJobText(e.target.value)}
                    placeholder="Paste the complete job description here. AI will analyze the requirements, technologies, skills, experience and interview expectations..."
                    className="min-h-[170px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />

                  <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-600 transition hover:border-violet-300 hover:text-violet-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                      <Upload size={15} />
                      Upload TXT
                      <input
                        type="file"
                        accept=".txt,text/plain"
                        onChange={handleJobFile}
                        className="hidden"
                      />
                    </label>

                    <button
                      disabled={aiLoading || !jobText.trim()}
                      onClick={() => generateAIRoadmap("job")}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-3 text-sm font-black text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {aiLoading ? (
                        <>
                          <RefreshCw size={17} className="animate-spin" />
                          Analyzing JD...
                        </>
                      ) : (
                        <>
                          <Sparkles size={17} />
                          Generate Job Roadmap
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}

            {aiError && (
              <motion.div
                initial={{
                  opacity: 0,
                  height: 0,
                }}
                animate={{
                  opacity: 1,
                  height: "auto",
                }}
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
              >
                {aiError}
              </motion.div>
            )}
          </section>

          {/* ====================================================
             LOADING
          ==================================================== */}

          {aiLoading && (
            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              className="mb-6 overflow-hidden rounded-[28px] border border-blue-200 bg-white p-6 dark:border-blue-500/20 dark:bg-white/[0.03]"
            >
              <div className="flex items-center gap-5">
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
                  <Sparkles size={23} />

                  <motion.div
                    className="absolute inset-0 rounded-2xl border-2 border-blue-400"
                    animate={{
                      scale: [1, 1.35, 1],
                      opacity: [0.8, 0, 0.8],
                    }}
                    transition={{
                      duration: 1.7,
                      repeat: Infinity,
                    }}
                  />
                </div>

                <div className="flex-1">
                  <p className="font-black text-slate-900 dark:text-white">
                    HireGenius AI is building your roadmap...
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Analyzing dependencies, branches, projects and job-readiness
                    stages.
                  </p>

                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <motion.div
                      className="h-full w-1/3 rounded-full bg-gradient-to-r from-blue-600 via-violet-500 to-cyan-400"
                      animate={{
                        x: ["-100%", "300%"],
                      }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ====================================================
             ROADMAP HEADER / FILTERS
          ==================================================== */}

          {roadmap && (
            <section className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="rounded-xl bg-white px-3 py-2 text-xs font-black text-slate-600 shadow-sm dark:bg-white/5 dark:text-slate-300">
                  {roadmap.nodes.length} stages
                </div>

                <div className="rounded-xl bg-white px-3 py-2 text-xs font-black text-emerald-600 shadow-sm dark:bg-white/5">
                  {completed.length} completed
                </div>

                <div className="rounded-xl bg-white px-3 py-2 text-xs font-black text-blue-600 shadow-sm dark:bg-white/5">
                  {availableCount} available
                </div>

                <div className="rounded-xl bg-white px-3 py-2 text-xs font-black text-slate-400 shadow-sm dark:bg-white/5">
                  {lockedCount} locked
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowCompleted((value) => !value)}
                  className={[
                    "rounded-xl border px-3 py-2 text-xs font-bold transition",
                    showCompleted
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-400",
                  ].join(" ")}
                >
                  Completed
                </button>

                <button
                  onClick={() => setShowLocked((value) => !value)}
                  className={[
                    "rounded-xl border px-3 py-2 text-xs font-bold transition",
                    showLocked
                      ? "border-slate-200 bg-white text-slate-600"
                      : "border-slate-200 bg-white text-slate-400",
                  ].join(" ")}
                >
                  Locked
                </button>

                <button
                  onClick={() => setIsFullscreen(true)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                >
                  <Maximize2 size={14} />
                  Expand
                </button>
              </div>
            </section>
          )}

          {/* ====================================================
             FILTERED ROADMAP
          ==================================================== */}

          {roadmap ? (
            <RoadmapCanvas
              roadmap={{
                ...roadmap,

                nodes: roadmap.nodes.filter((node) => {
                  const status = getStatus(node, completed);

                  if (status === "completed" && !showCompleted) {
                    return false;
                  }

                  if (status === "locked" && !showLocked) {
                    return false;
                  }

                  return true;
                }),

                edges: roadmap.edges.filter(
                  (edge) =>
                    roadmap.nodes.some((node) => node.id === edge.source) &&
                    roadmap.nodes.some((node) => node.id === edge.target),
                ),
              }}
              completed={completed}
              onSelect={handleSelectNode}
              fullscreen={isFullscreen}
            />
          ) : (
            EmptyRoadmap
          )}

          {/* ====================================================
             BOTTOM EXPLANATION
          ==================================================== */}

          {roadmap && (
            <motion.div
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="mt-5 grid gap-4 md:grid-cols-3"
            >
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                  <Network size={17} />
                </div>

                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Follow the connections
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Every connection represents a real prerequisite relationship
                  generated by AI.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
                  <Zap size={17} />
                </div>

                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Completing unlocks branches
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Finish a prerequisite and the next dependent nodes become
                  available automatically.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10">
                  <Sparkles size={17} />
                </div>

                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  AI adapts the journey
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Career mode creates the broad path. Job mode focuses the
                  roadmap around the supplied JD.
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* ======================================================
           DETAILS DRAWER
        ====================================================== */}

        <AnimatePresence>
          {selectedNode && (
            <>
              <motion.div
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: 1,
                }}
                exit={{
                  opacity: 0,
                }}
                onClick={() => setSelectedNode(null)}
                className="fixed inset-0 z-[110] bg-slate-950/25 backdrop-blur-[2px]"
              />

              <NodeDetails
                node={selectedNode}
                status={getStatus(selectedNode, completed)}
                onClose={() => setSelectedNode(null)}
                onComplete={() => {
                  toggleComplete(selectedNode);
                }}
              />
            </>
          )}
        </AnimatePresence>

        {/* ======================================================
           FULLSCREEN CLOSE
        ====================================================== */}

        {isFullscreen && (
          <button
            onClick={() => setIsFullscreen(false)}
            className="fixed right-5 top-5 z-[150] flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/90 text-white shadow-2xl backdrop-blur-xl transition hover:scale-105"
          >
            <X size={20} />
          </button>
        )}
      </div>
    </StudentLayout>
  );
}

/* ============================================================
   PROVIDER
============================================================ */

export default function RoadmapPage() {
  return (
    <ReactFlowProvider>
      <RoadmapPageInner />
    </ReactFlowProvider>
  );
}
