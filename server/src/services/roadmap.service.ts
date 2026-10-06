export type RoadmapMode = "career" | "job";

export interface GenerateRoadmapInput {
  mode: RoadmapMode;
  career?: string;
  jobDescription?: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  phase: string;
  duration: string;
  difficulty: "Easy" | "Medium" | "Hard";

  skills: string[];

  prerequisites: string[];
  unlocks: string[];

  branch:
    | "core"
    | "frontend"
    | "backend"
    | "database"
    | "ai"
    | "cloud"
    | "devops"
    | "dsa"
    | "project"
    | "interview";

  progress: number;
  locked: boolean;

  tasks: string[];
  projects: string[];

  outcomes: string[];

  estimatedHours: number;
}

export interface RoadmapEdge {
  source: string;
  target: string;
  type: "prerequisite";
}

export interface GeneratedRoadmap {
  title: string;
  description: string;
  mode: RoadmapMode;
  target: string;
  nodes: RoadmapNode[];
  edges: RoadmapEdge[];
}

/* =========================================================
   ENV
========================================================= */

const apiKey = process.env.GEMINI_API_KEY;

const MODEL = process.env.GEMINI_ROADMAP_MODEL || "gemini-3.6-flash";

/* =========================================================
   HELPERS
========================================================= */

function cleanString(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;

  return value.trim();
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function cleanJsonText(text: string): string {
  let cleaned = text.trim();

  /* Remove markdown fences */

  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  /*
   * Sometimes the model adds text before/after JSON.
   * Try to isolate the JSON object.
   */

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  return cleaned.trim();
}

/* =========================================================
   MAIN GENERATOR
========================================================= */

export async function generateRoadmap({
  mode,
  career,
  jobDescription,
}: GenerateRoadmapInput): Promise<GeneratedRoadmap> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  if (mode === "career" && !career?.trim()) {
    throw new Error("Career is required");
  }

  if (mode === "job" && !jobDescription?.trim()) {
    throw new Error("Job description is required");
  }

  const target = mode === "career" ? career!.trim() : jobDescription!.trim();

  console.log("🤖 Generating AI roadmap...");
  console.log("Mode:", mode);

  if (mode === "career") {
    console.log("Career:", career);
  } else {
    console.log("Job Description received");
  }

  /* =======================================================
     PROMPT
  ======================================================= */

  const prompt = `
You are HireGenius AI, an advanced AI career-roadmap engine.

Your job is to generate a REAL dependency-aware career roadmap.

The roadmap will be displayed inside an interactive animated graph UI.

MODE:
${mode}

TARGET:
${target}

===========================================================
CORE OBJECTIVE
===========================================================

Create a realistic learning and career progression path.

The roadmap must answer:

1. What should the student learn first?
2. What comes next?
3. What prerequisites are required?
4. Which skills can be learned in parallel?
5. Where do branches begin?
6. What unlocks after completing a node?
7. What projects should be built?
8. What should the student know before interviews?
9. What makes the student job-ready?

===========================================================
CAREER MODE
===========================================================

For CAREER mode:

Build a complete roadmap toward the requested career.

Start from foundations.

Progress through:

Foundation
→ Core Skills
→ Specialized Skills
→ Advanced Skills
→ Projects
→ Interview Preparation
→ Job Readiness

Create branches where naturally appropriate.

Example:

JavaScript
   ↓
  ┌─┴─────────┐
  ↓           ↓
React       Node.js
  ↓           ↓
Next.js    Express
  └────┬──────┘
       ↓
Full Stack Project
       ↓
Interview

Do NOT force this exact example.
Adapt the graph to the actual career.

===========================================================
JOB DESCRIPTION MODE
===========================================================

For JOB mode:

Analyze the supplied job description.

Identify:

- required technologies
- preferred technologies
- programming languages
- frameworks
- databases
- cloud technologies
- DevOps requirements
- DSA requirements
- soft skills
- experience expectations
- project expectations
- interview-relevant skills

Prioritize skills explicitly required by the JD.

The roadmap should be a:

JD
↓
Required Skills
↓
Skill Gaps
↓
Learning Path
↓
Projects
↓
Interview Preparation
↓
Job Readiness

Do NOT randomly add technologies.

===========================================================
GRAPH REQUIREMENTS
===========================================================

Generate 12-20 meaningful nodes.

Every node MUST have:

- unique id
- title
- subtitle
- description
- category
- phase
- duration
- difficulty
- skills
- prerequisites
- unlocks
- branch
- progress
- locked
- tasks
- projects
- outcomes
- estimatedHours

IMPORTANT:

prerequisites MUST contain valid node IDs.

Example:

Node A:

{
  "id": "javascript-basics",
  "prerequisites": []
}

Node B:

{
  "id": "react",
  "prerequisites": ["javascript-basics"]
}

Node C:

{
  "id": "node-js",
  "prerequisites": ["javascript-basics"]
}

This creates:

             JavaScript
              /       \\
             ↓         ↓
          React       Node.js

===========================================================
BRANCHING
===========================================================

Use branches intelligently.

Allowed branches:

core
frontend
backend
database
ai
cloud
devops
dsa
project
interview

A roadmap should NOT be a simple straight list.

Use parallel paths when appropriate.

===========================================================
LOCKING
===========================================================

If:

prerequisites = []

then:

locked = false

Otherwise:

locked = true

Initial progress MUST ALWAYS be:

0

===========================================================
UNLOCKS
===========================================================

The unlocks array must contain the IDs of nodes that directly depend
on the current node.

Example:

JavaScript:

"unlocks": ["react", "node-js"]

React:

"unlocks": ["next-js"]

===========================================================
TASKS
===========================================================

Each node should contain 2-5 practical tasks.

Example:

[
  "Learn variables and data types",
  "Practice functions",
  "Solve 15 coding problems"
]

===========================================================
PROJECTS
===========================================================

Where appropriate include 1-3 projects.

Examples:

[
  "Build a responsive portfolio",
  "Build a REST API",
  "Build a full-stack application"
]

===========================================================
OUTCOMES
===========================================================

Describe what the student should be able to do after completing
the node.

===========================================================
DIFFICULTY
===========================================================

Only:

Easy
Medium
Hard

===========================================================
CATEGORIES
===========================================================

Only:

Foundation
Core
Advanced
Project
Interview
Job Readiness

===========================================================
PHASES
===========================================================

Use:

Phase 1
Phase 2
Phase 3
Phase 4
Phase 5
Phase 6
Phase 7

===========================================================
QUALITY
===========================================================

The roadmap must:

- be realistic
- have meaningful dependencies
- avoid duplicate nodes
- avoid circular dependencies
- contain useful descriptions
- contain practical tasks
- contain projects
- contain interview preparation
- contain job readiness
- create useful branches
- progress from beginner to advanced
- match the target career/JD

===========================================================
OUTPUT
===========================================================

RETURN ONLY VALID JSON.

No markdown.

No explanation.

No code fences.

Use EXACTLY this top-level structure:

{
  "title": "string",
  "description": "string",
  "mode": "${mode}",
  "target": "string",

  "nodes": [
    {
      "id": "unique-id",
      "title": "string",
      "subtitle": "string",
      "description": "string",
      "category": "Foundation",
      "phase": "Phase 1",
      "duration": "1-2 weeks",
      "difficulty": "Easy",

      "skills": [
        "skill"
      ],

      "prerequisites": [],

      "unlocks": [],

      "branch": "core",

      "progress": 0,

      "locked": false,

      "tasks": [
        "task"
      ],

      "projects": [
        "project"
      ],

      "outcomes": [
        "outcome"
      ],

      "estimatedHours": 20
    }
  ],

  "edges": [
    {
      "source": "node-id",
      "target": "node-id",
      "type": "prerequisite"
    }
  ]
}

Remember:

The graph MUST represent actual prerequisite relationships.
`;

  /* =======================================================
     GEMINI REQUEST
     MODEL FALLBACK + RETRY
  ======================================================= */

  /*
   * The configured model is tried first.
   *
   * If it returns a temporary 503/429/500/502/504,
   * we retry it and then automatically move to another
   * supported model.
   */

  const models = [
    MODEL,
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
  ].filter((model, index, array) => array.indexOf(model) === index);

  const maxRetriesPerModel = 2;

  let response: Response | null = null;
  let responseText = "";
  let successfulModel = "";

  try {
    for (const model of models) {
      console.log(`🌐 Trying Gemini model: ${model}`);

      let modelSucceeded = false;

      for (let attempt = 0; attempt <= maxRetriesPerModel; attempt++) {
        const controller = new AbortController();

        const timeout = setTimeout(() => {
          controller.abort();
        }, 90000);

        try {
          console.log(
            `🤖 ${model} attempt ${attempt + 1}/${maxRetriesPerModel + 1}`,
          );

          const url =
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent` +
            `?key=${encodeURIComponent(apiKey)}`;

          response = await fetch(url, {
            method: "POST",

            headers: {
              "Content-Type": "application/json",
            },

            body: JSON.stringify({
              contents: [
                {
                  role: "user",

                  parts: [
                    {
                      text: prompt,
                    },
                  ],
                },
              ],

              generationConfig: {
                maxOutputTokens: 12000,

                responseMimeType: "application/json",
              },
            }),

            signal: controller.signal,
          });

          responseText = await response.text();

          /* ================================================
             SUCCESS
          ================================================= */

          if (response.ok) {
            successfulModel = model;
            modelSucceeded = true;

            console.log(`✅ Gemini request successful using ${model}`);

            break;
          }

          /* ================================================
             ERROR
          ================================================= */

          console.error(
            `❌ Gemini ${model} HTTP ${response.status}:`,
            responseText,
          );

          /*
           * Temporary errors that are safe to retry.
           */

          const retryable =
            response.status === 429 ||
            response.status === 500 ||
            response.status === 502 ||
            response.status === 503 ||
            response.status === 504;

          /*
           * Permanent error.
           */
          if (!retryable) {
            throw new Error(
              `Gemini API error ${response.status}: ${responseText}`,
            );
          }

          /*
           * Retry the current model.
           */

          if (attempt < maxRetriesPerModel) {
            const delay =
              Math.min(1000 * 2 ** attempt, 8000) +
              Math.floor(Math.random() * 500);

            console.log(
              `⏳ ${model} temporarily unavailable. Retrying in ${delay}ms...`,
            );

            await new Promise((resolve) => setTimeout(resolve, delay));

            continue;
          }

          /*
           * Current model exhausted.
           * Move to next model.
           */

          console.log(
            `⚠️ ${model} unavailable after ${maxRetriesPerModel + 1} attempts.`,
          );

          console.log(`🔄 Moving to next Gemini model...`);
        } catch (error: any) {
          /*
           * REQUEST TIMEOUT
           */

          if (error?.name === "AbortError") {
            console.error(`⏱️ ${model} request timed out`);

            if (attempt < maxRetriesPerModel) {
              console.log(`⏳ Retrying ${model}...`);

              continue;
            }

            console.log(`⚠️ ${model} timed out. Trying next model...`);

            break;
          }

          /*
           * Other errors should be propagated.
           */

          throw error;
        } finally {
          clearTimeout(timeout);
        }
      }

      /*
       * This model succeeded.
       * Stop fallback process.
       */

      if (modelSucceeded) {
        break;
      }
    }

    /* =====================================================
       NO MODEL AVAILABLE
    ===================================================== */

    if (!response || !response.ok || !successfulModel) {
      throw new Error(
        "All Gemini roadmap models are currently unavailable. Please try again in a moment.",
      );
    }

    console.log(`🎯 Roadmap generated using: ${successfulModel}`);

    /* =====================================================
       PARSE GEMINI API RESPONSE
    ===================================================== */

    let geminiData: any;

    try {
      geminiData = JSON.parse(responseText);
    } catch {
      console.error("❌ Gemini API returned non-JSON");

      console.error(responseText);

      throw new Error("Gemini returned an invalid API response");
    }

    const text = geminiData?.candidates?.[0]?.content?.parts
      ?.map((part: any) => part?.text || "")
      .join("")
      .trim();

    if (!text) {
      console.error(
        "❌ Gemini empty response:",
        JSON.stringify(geminiData, null, 2),
      );

      throw new Error("Gemini returned an empty roadmap");
    }

    console.log("✅ Gemini response received");

    /* =====================================================
       PARSE ROADMAP JSON
    ===================================================== */

    const cleanedText = cleanJsonText(text);

    let rawRoadmap: any;

    try {
      rawRoadmap = JSON.parse(cleanedText);
    } catch {
      console.error("❌ Gemini returned invalid roadmap JSON:");

      console.error(cleanedText);

      throw new Error("Gemini returned invalid roadmap JSON");
    }

    /* =====================================================
       VALIDATE BASIC STRUCTURE
    ===================================================== */

    if (!rawRoadmap || typeof rawRoadmap !== "object") {
      throw new Error("Gemini returned an invalid roadmap object");
    }

    if (!Array.isArray(rawRoadmap.nodes)) {
      throw new Error("Gemini roadmap is missing nodes");
    }

    /* =====================================================
       NODE NORMALIZATION
    ===================================================== */

    const usedIds = new Set<string>();

    const nodes: RoadmapNode[] = [];

    rawRoadmap.nodes.forEach((rawNode: any, index: number) => {
      let id = cleanString(rawNode?.id, `node-${index + 1}`);

      id = slugify(id);

      if (!id) {
        id = `node-${index + 1}`;
      }

      /*
       * Guarantee unique IDs.
       */

      let baseId = id;
      let counter = 2;

      while (usedIds.has(id)) {
        id = `${baseId}-${counter}`;
        counter++;
      }

      usedIds.add(id);

      const prerequisites = cleanStringArray(rawNode?.prerequisites);

      const validDifficulty = ["Easy", "Medium", "Hard"].includes(
        rawNode?.difficulty,
      )
        ? rawNode.difficulty
        : "Medium";

      const validBranches = [
        "core",
        "frontend",
        "backend",
        "database",
        "ai",
        "cloud",
        "devops",
        "dsa",
        "project",
        "interview",
      ];

      const branch = validBranches.includes(rawNode?.branch)
        ? rawNode.branch
        : "core";

      const validCategories = [
        "Foundation",
        "Core",
        "Advanced",
        "Project",
        "Interview",
        "Job Readiness",
      ];

      const category = validCategories.includes(rawNode?.category)
        ? rawNode.category
        : "Core";

      nodes.push({
        id,

        title: cleanString(rawNode?.title, `Learning Step ${index + 1}`),

        subtitle: cleanString(rawNode?.subtitle, "Career development step"),

        description: cleanString(
          rawNode?.description,
          "Develop the skills required for this stage.",
        ),

        category,

        phase: cleanString(rawNode?.phase, `Phase ${Math.min(index + 1, 7)}`),

        duration: cleanString(rawNode?.duration, "1-2 weeks"),

        difficulty: validDifficulty,

        skills: cleanStringArray(rawNode?.skills),

        prerequisites,

        unlocks: cleanStringArray(rawNode?.unlocks),

        branch,

        progress: 0,

        locked: prerequisites.length > 0,

        tasks: cleanStringArray(rawNode?.tasks),

        projects: cleanStringArray(rawNode?.projects),

        outcomes: cleanStringArray(rawNode?.outcomes),

        estimatedHours:
          typeof rawNode?.estimatedHours === "number" &&
          rawNode.estimatedHours > 0
            ? Math.round(rawNode.estimatedHours)
            : 20,
      });
    });

    /* =====================================================
       FIX PREREQUISITE REFERENCES
    ===================================================== */

    const nodeIds = new Set(nodes.map((node) => node.id));

    /*
     * Create aliases for IDs Gemini may have changed.
     */

    const titleToId = new Map<string, string>();

    nodes.forEach((node) => {
      titleToId.set(node.title.toLowerCase().trim(), node.id);
    });

    function resolveNodeId(value: string): string | null {
      if (nodeIds.has(value)) {
        return value;
      }

      const slug = slugify(value);

      if (nodeIds.has(slug)) {
        return slug;
      }

      const titleMatch = titleToId.get(value.toLowerCase().trim());

      if (titleMatch) {
        return titleMatch;
      }

      return null;
    }

    /* =====================================================
       NORMALIZE PREREQUISITES
    ===================================================== */

    for (const node of nodes) {
      const resolved = node.prerequisites
        .map(resolveNodeId)
        .filter((id): id is string => Boolean(id) && id !== node.id);

      node.prerequisites = [...new Set(resolved)];

      node.locked = node.prerequisites.length > 0;

      node.progress = 0;
    }

    /* =====================================================
       BUILD EDGES FROM PREREQUISITES
    ===================================================== */

    const edgeSet = new Set<string>();

    const edges: RoadmapEdge[] = [];

    for (const node of nodes) {
      for (const prerequisite of node.prerequisites) {
        const key = `${prerequisite}->${node.id}`;

        if (edgeSet.has(key)) {
          continue;
        }

        edgeSet.add(key);

        edges.push({
          source: prerequisite,
          target: node.id,
          type: "prerequisite",
        });
      }
    }

    /* =====================================================
       REBUILD UNLOCKS
       IMPORTANT:
       We don't trust AI unlocks.
       They are derived from prerequisites.
    ===================================================== */

    const unlockMap = new Map<string, string[]>();

    for (const node of nodes) {
      unlockMap.set(node.id, []);
    }

    for (const node of nodes) {
      for (const prerequisite of node.prerequisites) {
        const current = unlockMap.get(prerequisite);

        if (current) {
          current.push(node.id);
        }
      }
    }

    for (const node of nodes) {
      node.unlocks = [...new Set(unlockMap.get(node.id) || [])];
    }

    /* =====================================================
       ENSURE AT LEAST ONE START NODE
    ===================================================== */

    let startNodes = nodes.filter((node) => node.prerequisites.length === 0);

    if (nodes.length > 0 && startNodes.length === 0) {
      /*
       * If Gemini accidentally produced a circular
       * dependency graph, break the first dependency.
       */

      const firstNode = nodes[0];

      firstNode.prerequisites = [];

      firstNode.locked = false;

      /*
       * Rebuild everything after breaking the cycle.
       */

      edges.length = 0;

      edgeSet.clear();

      for (const node of nodes) {
        for (const prerequisite of node.prerequisites) {
          const key = `${prerequisite}->${node.id}`;

          if (!edgeSet.has(key)) {
            edgeSet.add(key);

            edges.push({
              source: prerequisite,
              target: node.id,
              type: "prerequisite",
            });
          }
        }
      }

      startNodes = nodes.filter((node) => node.prerequisites.length === 0);
    }

    /* =====================================================
       FINAL UNLOCK STATE
    ===================================================== */

    for (const node of nodes) {
      node.progress = 0;

      node.locked = node.prerequisites.length > 0;
    }

    /* =====================================================
       FINAL ROADMAP
    ===================================================== */

    const roadmap: GeneratedRoadmap = {
      title:
        cleanString(rawRoadmap.title) ||
        (mode === "career"
          ? `${career} Career Roadmap`
          : "AI Job-Specific Roadmap"),

      description:
        cleanString(rawRoadmap.description) ||
        (mode === "career"
          ? `AI-generated roadmap for ${career}.`
          : "AI-generated roadmap based on the supplied job description."),

      mode,

      target,

      nodes,

      edges,
    };

    console.log(
      `✅ Roadmap ready: ${nodes.length} nodes, ${edges.length} edges`,
    );

    console.log(
      "🚀 Start nodes:",
      startNodes.map((node) => node.id),
    );

    return roadmap;
  } catch (error: any) {
    if (error?.name === "AbortError") {
      throw new Error("AI roadmap generation timed out");
    }

    console.error("❌ Roadmap service error:", error?.message || error);

    throw error;
  }
}
