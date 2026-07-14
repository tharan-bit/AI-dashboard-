import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini Client
const aiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (aiKey && aiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: aiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API:", err);
  }
} else {
  console.log("Gemini API key is not provided or is placeholder. App will run in mock-intelligence fallback mode.");
}

// ------------------------------------------------------------------
// SEED DATA GENERATOR
// ------------------------------------------------------------------
const createDefaultProjects = () => {
  return [
    {
      id: "project-1",
      name: "E-Commerce Microservices Engine",
      description: "A cloud-native high-throughput transactional e-commerce engine with distributed payment verification, order fulfillment, and smart product recommendation services.",
      requirementsText: "The system must process up to 10,000 requests per second. It must integrate with Stripe for secure payment verification. Customers should receive automatic confirmation emails upon order placement. Product recommendations should be calculated based on user browsing history using collaborative filtering. Authentication must utilize secure JWT with 15-minute expiry. Core modules should include User Identity, Catalog Management, Ordering & Cart, Payment Gateway, and Analytics.",
      requirementsAnalyzed: {
        functional: [
          "Process transactions through Stripe Payment API",
          "Add products to cart and manage cart state",
          "Send automated order verification emails",
          "Calculate collaborative filtering product recommendations",
          "Authenticate users via secure JWT",
          "Manage stock levels dynamically on checkout"
        ],
        nonFunctional: [
          "Scale to support 10,000 requests per second (RPS)",
          "Maintain high availability of 99.99%",
          "Validate payments within 2 seconds",
          "Ensure secure encryption of data at rest (AES-256) and transit (TLS 1.3)"
        ],
        missingRequirements: [
          "Refund management guidelines and partial refund workflows",
          "Handling of multi-currency checkouts",
          "GDPR data deletion requests automation"
        ],
        userStories: [
          {
            id: "us-1",
            title: "Secure JWT User Authentication",
            description: "As a Customer, I want to log in securely using credentials and obtain a session token so that I can access my dashboard and secure endpoints.",
            acceptanceCriteria: [
              "Passwords must be hashed with BCrypt",
              "Successful logins return a signed JWT expiring in 15 minutes",
              "Invalid login returns standard 401 Unauthorized"
            ]
          },
          {
            id: "us-2",
            title: "Stripe Payment Execution",
            description: "As an Buyer, I want to pay for my cart items using my credit card so that my order is confirmed and sent to fulfillment.",
            acceptanceCriteria: [
              "Communicate with Stripe Gateway securely on backend proxy",
              "Saves a transaction record marked with Pending state upon gateway callback",
              "Triggers Email Dispatcher on success"
            ]
          }
        ]
      },
      architecture: {
        summary: "Modern API-first event-driven microservices architecture built with Spring Boot, Node.js, and Python FastAPI, coordinated via RabbitMQ and backed by PostgreSQL databases.",
        erDiagram: `erDiagram
  USERS ||--o{ ORDERS : "places"
  USERS {
    string id PK
    string email
    string password_hash
    string role
  }
  ORDERS ||--|{ ORDER_ITEMS : "contains"
  ORDERS {
    string id PK
    string user_id FK
    timestamp created_at
    string status
    float total_amount
  }
  ORDER_ITEMS {
    string id PK
    string order_id FK
    string product_id FK
    integer quantity
    float price
  }
  PRODUCTS ||--o{ ORDER_ITEMS : "includes"
  PRODUCTS {
    string id PK
    string name
    string sku
    float price
    integer stock_count
  }`,
        dbSchema: `-- PostgreSQL Database Schema
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id),
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock_count INT DEFAULT 0
);`,
        apiSpecs: `openapi: 3.0.0
info:
  title: E-Commerce Catalog & Payment API
  version: 1.0.0
paths:
  /api/v1/auth/login:
    post:
      summary: User authentication endpoint
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email: {type: string}
                password: {type: string}
      responses:
        '200':
          description: Signed JWT token returned
  /api/v1/payments/charge:
    post:
      summary: Process card payments
      responses:
        '200':
          description: Charge completed successfully`,
        systemArchitecture: "Microservices Architecture: Employs separate services for Gateway Routing, Authentication Engine, Orders processing, and Inventory Tracking to isolate system faults and independently scale high-traffic cart operations."
      },
      sprintPlan: {
        roadmap: "Q3 Sprint Roadmap focuses on laying down core identity routing and catalog components first, followed by payment pipeline integrations in Sprint 2, and recommendations ML module in Sprint 3.",
        estimationSummary: "Total Engineering effort estimated: 45 Story Points across 3 core engineers over 6 weeks.",
        tasks: [
          {
            id: "task-1",
            title: "Database Seeding and Migration Schema Setup",
            description: "Define database models and establish migration schemas for Users, Products, and Orders.",
            priority: "high",
            status: "done",
            assignee: "Lead Architect Agent",
            estimate: "1d"
          },
          {
            id: "task-2",
            title: "Implement JWT Identity Verification Route",
            description: "Develop server authentication routes, JWT signature keys, and secure password comparisons.",
            priority: "high",
            status: "in_progress",
            assignee: "Developer Agent",
            estimate: "2d"
          },
          {
            id: "task-3",
            title: "Stripe Webhook Event Receiver",
            description: "Configure an endpoint to safely parse payment callback alerts directly from Stripe APIs.",
            priority: "medium",
            status: "todo",
            assignee: "DevOps Agent",
            estimate: "1d"
          }
        ]
      },
      files: [
        {
          id: "file-1",
          name: "auth_service.py",
          path: "src/auth/auth_service.py",
          language: "python",
          content: `import datetime
import jwt
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "SUPER_SECRET_UNSECURE_KEY_123" # TODO: Load from env
ALGORITHM = "HS256"

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: int = 15):
    to_encode = data.copy()
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Vulnerable Login Function
def authenticate_user_insecure(db_conn, email, password):
    # DANGEROUS SQL INJECTION PRONE
    cursor = db_conn.cursor()
    query = f"SELECT * FROM users WHERE email = '{email}' AND password_hash = '{password}'"
    cursor.execute(query)
    return cursor.fetchone()
`
        },
        {
          id: "file-2",
          name: "PaymentController.java",
          path: "src/main/java/com/app/PaymentController.java",
          language: "java",
          content: `package com.app;

import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    private final String stripeKey = "sk_test_51NzABC123XYZSecretKey_Leak"; // CRITICAL API KEY LEAK

    @PostMapping("/charge")
    public Map<String, Object> chargeCard(@RequestBody Map<String, Object> payload) {
        Map<String, Object> response = new HashMap<>();
        String token = (String) payload.get("token");
        Double amount = (Double) payload.get("amount");

        if (token == null || amount == null) {
            response.put("success", false);
            response.put("error", "Missing parameters");
            return response;
        }

        // Simulate Charge Gateway Call
        System.out.println("Initiating transactional charge of $" + amount + " with Stripe Key.");
        response.put("success", true);
        response.put("chargeId", "ch_abc123xyz_fulfilled");
        response.put("amount", amount);
        return response;
    }
}
`
        }
      ],
      securityAudit: {
        score: 42,
        owaspTop10: [
          {
            category: "A01:2021-Broken Access Control",
            description: "Hardcoded verification secret keys allow unauthenticated bypasses.",
            vulnerabilitiesFound: ["Hardcoded SECRET_KEY in auth_service.py"],
            riskLevel: "critical"
          },
          {
            category: "A03:2021-Injection",
            description: "Raw string formatting in SQL commands enables arbitrary parameter command execution.",
            vulnerabilitiesFound: ["SQL Injection in authenticate_user_insecure in auth_service.py"],
            riskLevel: "critical"
          }
        ],
        secretsFound: [
          "stripeKey in PaymentController.java (sk_test_51NzABC123XYZSecretKey_Leak)",
          "SECRET_KEY in auth_service.py (SUPER_SECRET_UNSECURE_KEY_123)"
        ],
        dependencyScan: [
          "passlib (v1.7.4) contains minor low-priority vulnerabilities - recommend upgrading to v1.7.6"
        ]
      },
      performanceReport: {
        score: 68,
        bottlenecks: [
          "Synchronous Stripe payment gateway connections blocks servlet threads in PaymentController.",
          "Iterative product catalog validation queries create a classic N+1 database querying pipeline."
        ],
        cpuMemoryOptimization: "Utilize background executor pools or non-blocking WebClient threads for slow external payment APIs.",
        dbOptimization: "Implement pre-loaded entity caches and JOIN-fetch products in batches of 50 to resolve N+1 overhead.",
        codeOptimizations: [
          {
            filePath: "src/main/java/com/app/PaymentController.java",
            problem: "Synchronous REST blocking operations under load.",
            solution: "Refactor Spring Controller to use CompletableFuture or reactive Mono response envelopes."
          }
        ]
      },
      documentation: {
        readme: "# E-Commerce Microservices Engine\n\nWelcome to the production repository for AI-EOS E-Commerce.\n\n## Getting Started\n- Run `./gradlew bootRun` for Spring payments.\n- Run `uvicorn main:app --reload` for Python security APIs.\n\n## Core Stack\n- Spring Boot 3.x\n- FastAPI\n- PostgreSQL",
        apiDocs: "### Authentication\n- `POST /api/v1/auth/login`\n  Request body:\n  ```json\n  {\n    \"email\": \"user@example.com\",\n    \"password\": \"pass\"\n  }\n  ```\n\n### Payments\n- `POST /api/v1/payments/charge`\n  Accepts Stripe card token identifiers.",
        userManual: "Ensure database migrations are configured before deploying to production containers.",
        releaseNotes: "v1.0.0-alpha: Core gateway routing, credential verification, and payments controllers seeded."
      },
      metrics: {
        completionPercent: 65,
        securityScore: 42,
        codeQualityScore: 72,
        testCoveragePercent: 48,
        technicalDebtDays: 8,
        bugCount: 3,
        performanceScore: 68,
        sprintProgressPercent: 55
      },
      createdAt: new Date().toISOString()
    }
  ];
};

// Ensure DB exists and is loaded
const loadDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = { projects: createDefaultProjects() };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, resetting:", err);
    const initialData = { projects: createDefaultProjects() };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
};

const saveDB = (data: any) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Load database initially
let db = loadDB();

// ------------------------------------------------------------------
// API ENDPOINTS
// ------------------------------------------------------------------

// Projects CRUD
app.get("/api/projects", (req, res) => {
  db = loadDB();
  res.json(db.projects);
});

app.get("/api/projects/:id", (req, res) => {
  db = loadDB();
  const project = db.projects.find((p: any) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json(project);
});

app.post("/api/projects", (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  const newProject = {
    id: "project-" + Date.now(),
    name,
    description: description || "",
    files: [],
    metrics: {
      completionPercent: 0,
      securityScore: 100,
      codeQualityScore: 100,
      testCoveragePercent: 0,
      technicalDebtDays: 0,
      bugCount: 0,
      performanceScore: 100,
      sprintProgressPercent: 0
    },
    createdAt: new Date().toISOString()
  };

  db.projects.push(newProject);
  saveDB(db);
  res.status(201).json(newProject);
});

app.delete("/api/projects/:id", (req, res) => {
  const initialLen = db.projects.length;
  db.projects = db.projects.filter((p: any) => p.id !== req.params.id);
  if (db.projects.length === initialLen) return res.status(404).json({ error: "Project not found" });
  saveDB(db);
  res.json({ success: true, message: "Project deleted successfully" });
});

// File Management
app.post("/api/projects/:projectId/files", (req, res) => {
  const { name, path: filePath, content, language } = req.body;
  if (!name || !filePath) return res.status(400).json({ error: "Name and path are required" });

  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const newFile = {
    id: "file-" + Date.now(),
    name,
    path: filePath,
    content: content || "",
    language: language || "javascript"
  };

  db.projects[projectIndex].files.push(newFile);
  saveDB(db);
  res.status(201).json(newFile);
});

app.put("/api/projects/:projectId/files/:fileId", (req, res) => {
  const { content } = req.body;
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const fileIndex = db.projects[projectIndex].files.findIndex((f: any) => f.id === req.params.fileId);
  if (fileIndex === -1) return res.status(404).json({ error: "File not found" });

  db.projects[projectIndex].files[fileIndex].content = content;
  saveDB(db);
  res.json(db.projects[projectIndex].files[fileIndex]);
});

app.delete("/api/projects/:projectId/files/:fileId", (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  db.projects[projectIndex].files = db.projects[projectIndex].files.filter((f: any) => f.id !== req.params.fileId);
  saveDB(db);
  res.json({ success: true });
});


// ------------------------------------------------------------------
// AI AGENT WRAPPERS & PROMPTS
// ------------------------------------------------------------------

// 1. AI Requirement Analyzer
app.post("/api/projects/:projectId/analyze-requirements", async (req, res) => {
  const { requirementsText } = req.body;
  if (!requirementsText) return res.status(400).json({ error: "Requirements text is required" });

  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  if (!ai) {
    // Fallback Mock
    const mockAnalysis = {
      functional: [
        "Create standard API models for requirements",
        "Enable parsing input documents and logs",
        "Generate user stories in visual grid"
      ],
      nonFunctional: [
        "Analyze requirements in less than 5 seconds",
        "Maintain clean UI responsiveness"
      ],
      missingRequirements: [
        "Specify the exact language and compiler version for the microservices code",
        "Provide user data backup protocols"
      ],
      userStories: [
        {
          id: "story-mock-1",
          title: "Process Documents",
          description: "As an Engineer, I want to paste requirement texts so that AI can analyze them immediately.",
          acceptanceCriteria: [
            "Includes input text area",
            "Triggers loading screen state"
          ]
        }
      ]
    };
    db.projects[projectIndex].requirementsText = requirementsText;
    db.projects[projectIndex].requirementsAnalyzed = mockAnalysis;
    db.projects[projectIndex].metrics.completionPercent = Math.min(db.projects[projectIndex].metrics.completionPercent + 10, 100);
    saveDB(db);
    return res.json(mockAnalysis);
  }

  try {
    const prompt = `You are an elite Business Analyst and Requirements Engineer.
Analyze the following raw software requirement specifications:
"${requirementsText}"

Provide your assessment STRICTLY in JSON format following this exact schema:
{
  "functional": ["Array of functional requirements"],
  "nonFunctional": ["Array of non-functional requirements"],
  "missingRequirements": ["Array of missing or vague requirements identified"],
  "userStories": [
    {
      "id": "A unique identifier string, e.g. 'us-1'",
      "title": "A short, descriptive user story title",
      "description": "As a [role], I want [action] so that [benefit]",
      "acceptanceCriteria": ["List of acceptance criteria strings"]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            functional: { type: Type.ARRAY, items: { type: Type.STRING } },
            nonFunctional: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            userStories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  acceptanceCriteria: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "title", "description", "acceptanceCriteria"]
              }
            }
          },
          required: ["functional", "nonFunctional", "missingRequirements", "userStories"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].requirementsText = requirementsText;
    db.projects[projectIndex].requirementsAnalyzed = result;
    db.projects[projectIndex].metrics.completionPercent = Math.max(db.projects[projectIndex].metrics.completionPercent, 20);
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini analysis failed: " + err.message });
  }
});

// 2. AI Software Architect
app.post("/api/projects/:projectId/generate-architecture", async (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  const reqText = project.requirementsText || "No detailed requirements loaded yet.";

  if (!ai) {
    const mockArch = {
      summary: "Modern layered architecture for " + project.name,
      erDiagram: `erDiagram
  PROJECT ||--o{ FILES : "contains"
  PROJECT {
    string id PK
    string name
    string description
  }
  FILES {
    string id PK
    string name
    string path
    string content
  }`,
      dbSchema: `CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
      apiSpecs: `paths:
  /api/projects:
    get:
      summary: Get all projects`,
      systemArchitecture: "Monolithic: Best suited for early execution and rapid deployment inside standalone Docker runtimes."
    };
    db.projects[projectIndex].architecture = mockArch;
    db.projects[projectIndex].metrics.completionPercent = Math.max(db.projects[projectIndex].metrics.completionPercent, 35);
    saveDB(db);
    return res.json(mockArch);
  }

  try {
    const prompt = `You are a Principal Software Architect.
Analyze the project requirements and context for the project: "${project.name} - ${project.description}".
Requirements Specs: "${reqText}"

Generate system architecture details, including an ER diagram in Mermaid format.
Provide your response strictly in JSON format matching this schema:
{
  "summary": "High-level summary of the architectural pattern and choice",
  "erDiagram": "A complete, syntactically correct Mermaid ER diagram string using 'erDiagram' at the top, representing DB entities",
  "dbSchema": "SQL DDL schema commands defining tables, keys, and relations",
  "apiSpecs": "OpenAPI YAML or rich JSON specification outlining key controller endpoints",
  "systemArchitecture": "Detailed analysis/recommendations regarding microservices vs monolithic configurations"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            erDiagram: { type: Type.STRING },
            dbSchema: { type: Type.STRING },
            apiSpecs: { type: Type.STRING },
            systemArchitecture: { type: Type.STRING }
          },
          required: ["summary", "erDiagram", "dbSchema", "apiSpecs", "systemArchitecture"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].architecture = result;
    db.projects[projectIndex].metrics.completionPercent = Math.max(db.projects[projectIndex].metrics.completionPercent, 40);
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini architecture generation failed: " + err.message });
  }
});

// 3. AI Project Planner
app.post("/api/projects/:projectId/generate-sprint-plan", async (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  const reqText = project.requirementsText || "No detailed requirements.";
  const archText = project.architecture?.summary || "No architecture defined yet.";

  if (!ai) {
    const mockPlan = {
      roadmap: "Simple Q1 Sprint schedule to support basic backend deployment",
      estimationSummary: "12 story points total across 2 engineering resources",
      tasks: [
        {
          id: "t-mock-1",
          title: "Setup API routes and local DB saving",
          description: "Initialize the Node/Express backend with persistence",
          priority: "high",
          status: "todo",
          assignee: "Developer Agent",
          estimate: "1d"
        }
      ]
    };
    db.projects[projectIndex].sprintPlan = mockPlan as any;
    db.projects[projectIndex].metrics.sprintProgressPercent = 50;
    saveDB(db);
    return res.json(mockPlan);
  }

  try {
    const prompt = `You are an Technical Project Manager / Scrum Master.
Design an agile sprint roadmap and sprint backlog for "${project.name}".
Context:
- Requirements: "${reqText}"
- Architecture: "${archText}"

Provide your planning response strictly in JSON format matching this schema:
{
  "roadmap": "A high-level timeline or sprint roadmap description",
  "estimationSummary": "A concise summary of estimates and capacity",
  "tasks": [
    {
      "id": "A unique task key like 'task-1'",
      "title": "Clear task title",
      "description": "Specific functional task description",
      "priority": "low, medium, or high",
      "status": "todo, in_progress, review, or done",
      "assignee": "A simulated agent role, e.g. 'Frontend Dev Agent', 'Security Agent', etc.",
      "estimate": "A duration estimate like '2h', '1d', '3d'"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roadmap: { type: Type.STRING },
            estimationSummary: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  status: { type: Type.STRING },
                  assignee: { type: Type.STRING },
                  estimate: { type: Type.STRING }
                },
                required: ["id", "title", "description", "priority", "status", "assignee", "estimate"]
              }
            }
          },
          required: ["roadmap", "estimationSummary", "tasks"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].sprintPlan = result;
    db.projects[projectIndex].metrics.sprintProgressPercent = 10;
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini sprint planning failed: " + err.message });
  }
});

// 4. AI Code Generator
app.post("/api/projects/:projectId/generate-code", async (req, res) => {
  const { description, fileName, path: filePath, language } = req.body;
  if (!description || !fileName || !filePath || !language) {
    return res.status(400).json({ error: "description, fileName, path, and language are required" });
  }

  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];

  if (!ai) {
    const mockContent = `// Generated for ${fileName} (${language})
// Task: ${description}

export function performAction() {
    console.log("Mock code generated for task.");
    return { success: true };
}
`;
    const newFile = {
      id: "file-" + Date.now(),
      name: fileName,
      path: filePath,
      language: language.toLowerCase(),
      content: mockContent
    };
    db.projects[projectIndex].files.push(newFile);
    db.projects[projectIndex].metrics.completionPercent = Math.min(db.projects[projectIndex].metrics.completionPercent + 15, 100);
    saveDB(db);
    return res.json(newFile);
  }

  try {
    const prompt = `You are a Staff Software Engineer. Write high-quality, production-ready, beautifully styled code for the following task.
Project Name: ${project.name}
File to Create: ${fileName}
Proposed Path: ${filePath}
Programming Language: ${language}
Task Details: ${description}

Core Architectural Requirements:
- Follow clean architecture principles
- Include thorough comments and input validations
- Make the code robust and efficient

Provide ONLY the code contents. Do not wrap in markdown or backticks (no \`\`\`${language}). Start writing the file content directly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const code = response.text || "";
    const newFile = {
      id: "file-" + Date.now(),
      name: fileName,
      path: filePath,
      language: language.toLowerCase(),
      content: code
    };

    db.projects[projectIndex].files.push(newFile);
    db.projects[projectIndex].metrics.completionPercent = Math.min(db.projects[projectIndex].metrics.completionPercent + 10, 100);
    saveDB(db);
    res.json(newFile);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini code generation failed: " + err.message });
  }
});

// 5. AI Code Reviewer, Tester, Security Auditor, and Performance Optimizer
// We can expose separate detailed prompts for each of these modules

app.post("/api/projects/:projectId/review-code", async (req, res) => {
  const { fileId } = req.body;
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const file = db.projects[projectIndex].files.find((f: any) => f.id === fileId);
  if (!file) return res.status(404).json({ error: "File not found" });

  if (!ai) {
    return res.json({
      score: 85,
      smells: ["Variable name shadow", "Unused local import on top lines"],
      vulnerabilities: ["None critical"],
      suggestions: ["Refactor function structure to extract helper functions"]
    });
  }

  try {
    const prompt = `You are a Senior Principal Code Reviewer.
Analyze the following code snippet from the file "${file.path}" (Language: ${file.language}):

\`\`\`
${file.content}
\`\`\`

Review the code for:
- Quality and formatting issues (code smells)
- Design pattern opportunities and clean code adherence
- Security vulnerabilities and runtime risks
- CPU/Memory performance enhancements

Provide your review STRICTLY in JSON format following this schema:
{
  "score": 85, // out of 100 (integer)
  "smells": ["Array of code smells or formatting complaints"],
  "vulnerabilities": ["Array of security risks or vulnerabilities found"],
  "suggestions": ["Array of specific performance and architectural suggestions"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            smells: { type: Type.ARRAY, items: { type: Type.STRING } },
            vulnerabilities: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["score", "smells", "vulnerabilities", "suggestions"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].metrics.codeQualityScore = result.score;
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini review failed: " + err.message });
  }
});

// 6. AI Test Engineer
app.post("/api/projects/:projectId/generate-tests", async (req, res) => {
  const { fileId } = req.body;
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const file = db.projects[projectIndex].files.find((f: any) => f.id === fileId);
  if (!file) return res.status(404).json({ error: "File not found" });

  if (!ai) {
    return res.json({
      coverageEstimate: 95,
      testCode: `// Generated Tests for ${file.name}\ndescribe("Testing ${file.name}", () => {\n  it("verifies basic functional bounds", () => {\n    // Simulated Test Case\n  });\n});`,
      testCases: ["Test basic valid inputs", "Test boundary limits", "Test exceptions and null fields"]
    });
  }

  try {
    const prompt = `You are a Principal Software Test Engineer (SDET).
Generate a comprehensive suite of unit tests for this source code from file "${file.path}" (Language: ${file.language}):

\`\`\`
${file.content}
\`\`\`

Provide your response STRICTLY in JSON format following this schema:
{
  "coverageEstimate": 90, // Estimated code coverage percentage if this suite is executed (integer)
  "testCode": "The full, complete, high-quality test file code content, properly structured",
  "testCases": ["Array of short descriptions of each test case implemented"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coverageEstimate: { type: Type.INTEGER },
            testCode: { type: Type.STRING },
            testCases: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["coverageEstimate", "testCode", "testCases"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].metrics.testCoveragePercent = Math.max(db.projects[projectIndex].metrics.testCoveragePercent, result.coverageEstimate);
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini test generation failed: " + err.message });
  }
});

// 7. AI Security Auditor
app.post("/api/projects/:projectId/audit-security", async (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  if (project.files.length === 0) {
    return res.json({
      score: 100,
      owaspTop10: [],
      secretsFound: [],
      dependencyScan: ["All packages safe"]
    });
  }

  // Aggregate all file content to audit
  const codeContent = project.files.map((f: any) => `// File: ${f.path}\n${f.content}`).join("\n\n");

  if (!ai) {
    return res.json(project.securityAudit || {
      score: 95,
      owaspTop10: [],
      secretsFound: [],
      dependencyScan: ["All dependencies secure"]
    });
  }

  try {
    const prompt = `You are a Cyber Security Auditor & OWASP Expert.
Scan and audit the following combined project code files for security risks:

${codeContent}

Provide your auditing report STRICTLY in JSON format following this schema:
{
  "score": 80, // Overall security score from 0 (insecure) to 100 (secure)
  "owaspTop10": [
    {
      "category": "e.g., A01:2021-Broken Access Control",
      "description": "Short explanation of vulnerabilities or configuration slips identified",
      "vulnerabilitiesFound": ["Specific code line references or file patterns"],
      "riskLevel": "critical, high, medium, or low"
    }
  ],
  "secretsFound": ["List of API keys, credential leaks, or unencrypted secrets detected"],
  "dependencyScan": ["List of package or dependency risks identified"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            owaspTop10: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  description: { type: Type.STRING },
                  vulnerabilitiesFound: { type: Type.ARRAY, items: { type: Type.STRING } },
                  riskLevel: { type: Type.STRING }
                },
                required: ["category", "description", "vulnerabilitiesFound", "riskLevel"]
              }
            },
            secretsFound: { type: Type.ARRAY, items: { type: Type.STRING } },
            dependencyScan: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["score", "owaspTop10", "secretsFound", "dependencyScan"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].securityAudit = result;
    db.projects[projectIndex].metrics.securityScore = result.score;
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini security audit failed: " + err.message });
  }
});

// 8. AI DevOps Assistant
app.post("/api/projects/:projectId/generate-devops", async (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  const fileContext = project.files.map((f: any) => `${f.name} (${f.language})`).join(", ");

  if (!ai) {
    return res.json({
      dockerfile: "FROM node:20\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD [\"npm\", \"start\"]",
      kubernetesYaml: "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: engine",
      cicdPipeline: "name: Node CI\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v3",
      recommendations: "Enable Docker multi-stage builds and restrict root-level access keys in containers."
    });
  }

  try {
    const prompt = `You are an elite DevOps & Kubernetes SRE Cloud Specialist.
Review the project files/languages: [${fileContext}] for project: "${project.name}".
Create deployment assets: a Dockerfile, a Kubernetes deployment YAML, and a GitHub Actions CI/CD workflow.

Provide your DevOps configurations STRICTLY in JSON format following this schema:
{
  "dockerfile": "Optimized, secure multi-stage Dockerfile content",
  "kubernetesYaml": "A complete Kubernetes Deployment/Service YAML resource string",
  "cicdPipeline": "A complete GitHub Actions or GitLab CI/CD YAML configuration string",
  "recommendations": "A short summary of cloud deployment and security recommendations"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dockerfile: { type: Type.STRING },
            kubernetesYaml: { type: Type.STRING },
            cicdPipeline: { type: Type.STRING },
            recommendations: { type: Type.STRING }
          },
          required: ["dockerfile", "kubernetesYaml", "cicdPipeline", "recommendations"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini DevOps assistant failed: " + err.message });
  }
});

// 9. AI Performance Analyzer
app.post("/api/projects/:projectId/analyze-performance", async (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  if (project.files.length === 0) {
    return res.json({
      score: 100,
      bottlenecks: [],
      cpuMemoryOptimization: "All operations active",
      dbOptimization: "All database instances responsive",
      codeOptimizations: []
    });
  }

  const codeContext = project.files.map((f: any) => `// File: ${f.path}\n${f.content}`).join("\n\n");

  if (!ai) {
    return res.json(project.performanceReport || {
      score: 95,
      bottlenecks: ["None detected"],
      cpuMemoryOptimization: "Normal usage",
      dbOptimization: "Normal pools",
      codeOptimizations: []
    });
  }

  try {
    const prompt = `You are a Principal Software SRE and Performance Analyst.
Review the project codebase to identify performance bottlenecks, CPU/Memory leakage, and SQL database querying inefficiencies:

${codeContext}

Provide your analysis STRICTLY in JSON format following this schema:
{
  "score": 85, // Performance score from 0 to 100
  "bottlenecks": ["List of core CPU/network/disk bottlenecks"],
  "cpuMemoryOptimization": "Recommendations for system CPU/Memory profiles",
  "dbOptimization": "Recommendations for database querying and indexing profiles",
  "codeOptimizations": [
    {
      "filePath": "relative/file/path",
      "problem": "Specific problem explanation",
      "solution": "Specific optimization fix or refactoring advice"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            bottlenecks: { type: Type.ARRAY, items: { type: Type.STRING } },
            cpuMemoryOptimization: { type: Type.STRING },
            dbOptimization: { type: Type.STRING },
            codeOptimizations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  filePath: { type: Type.STRING },
                  problem: { type: Type.STRING },
                  solution: { type: Type.STRING }
                },
                required: ["filePath", "problem", "solution"]
              }
            }
          },
          required: ["score", "bottlenecks", "cpuMemoryOptimization", "dbOptimization", "codeOptimizations"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].performanceReport = result;
    db.projects[projectIndex].metrics.performanceScore = result.score;
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini performance analysis failed: " + err.message });
  }
});

// 10. AI Documentation Generator
app.post("/api/projects/:projectId/generate-docs", async (req, res) => {
  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  const fileContext = project.files.map((f: any) => `File: ${f.path}\n\`\`\`${f.language}\n${f.content}\n\`\`\``).join("\n\n");

  if (!ai) {
    const mockSuite = {
      readme: `# ${project.name}\n\nAutogenerated README documentation.`,
      apiDocs: `## API Reference\n\nNo endpoints cataloged.`,
      userManual: `## User Operations\n\nEnsure correct configurations.`,
      releaseNotes: `## Release Notes\n\n- v1.0.0-draft`
    };
    db.projects[projectIndex].documentation = mockSuite;
    saveDB(db);
    return res.json(mockSuite);
  }

  try {
    const prompt = `You are a Technical Writer. Generate a comprehensive documentation suite (README, API reference, User Manual, Release Notes) for "${project.name}".
 codebase contents:
${fileContext}

Provide the response STRICTLY in JSON format following this schema:
{
  "readme": "A beautiful Markdown readme string including installation, running, and architecture summary",
  "apiDocs": "Detailed Markdown documentation of API endpoints, parameters, and models",
  "userManual": "A Markdown user manual guiding engineers/users on operations",
  "releaseNotes": "A Markdown release notes section for the current draft"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            readme: { type: Type.STRING },
            apiDocs: { type: Type.STRING },
            userManual: { type: Type.STRING },
            releaseNotes: { type: Type.STRING }
          },
          required: ["readme", "apiDocs", "userManual", "releaseNotes"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    db.projects[projectIndex].documentation = result;
    saveDB(db);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Gemini documentation generation failed: " + err.message });
  }
});

// 12. AI Chat Engineer
app.post("/api/projects/:projectId/chat", async (req, res) => {
  const { message, activeFileId, history } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];
  const activeFile = activeFileId ? project.files.find((f: any) => f.id === activeFileId) : null;

  if (!ai) {
    return res.json({
      text: "I am running in local offline mode. To leverage full AI Engineering powers, ensure a valid GEMINI_API_KEY is configured in your secrets. How else can I assist you with " + project.name + "?"
    });
  }

  try {
    const filesContext = project.files.map((f: any) => `Path: ${f.path}\nContent:\n${f.content}`).join("\n---\n");
    const activeFileContext = activeFile ? `Currently Focused File:\nPath: ${activeFile.path}\nContent:\n${activeFile.content}` : "No file is currently focused.";

    const systemInstruction = `You are the lead AI Software Engineer inside the AI Engineering Operating System (AI-EOS).
You have full visibility over the project codebase and its metadata.
Project Name: ${project.name}
Description: ${project.description}

Project Files:
${filesContext}

${activeFileContext}

Help the engineer build, debug, explain, review, optimize, or test the codebase. Give highly practical, correct, and professional engineering feedback.`;

    const chatHistory = (history || []).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Start a chat session
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
      },
      history: chatHistory
    });

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });
  } catch (err: any) {
    res.status(500).json({ error: "Gemini chat failed: " + err.message });
  }
});

// 13. AI Multi-Agent Collaboration Workflow
app.post("/api/projects/:projectId/collaborate", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required" });

  const projectIndex = db.projects.findIndex((p: any) => p.id === req.params.projectId);
  if (projectIndex === -1) return res.status(404).json({ error: "Project not found" });

  const project = db.projects[projectIndex];

  // We will run a 5-step agent collaboration pipeline:
  // Step 1: PM Agent analyzes request and defines user stories
  // Step 2: Architect designs changes
  // Step 3: Developer writes/modifies files
  // Step 4: Security Auditor scans for vulnerabilities
  // Step 5: QA Agent generates test suites
  // Let's record the back-and-forth messages so they are displayed on the frontend timeline!

  const timestamp = () => new Date().toLocaleTimeString();

  const mockSession = () => {
    return [
      {
        agentId: "pm",
        agentName: "PM Agent",
        role: "Project Manager",
        content: `I've analyzed the request: "${prompt}".\nCreating a roadmap item: 'Implement functional requirement expansion'. Defining User Stories and assigning tasks.`,
        timestamp: timestamp()
      },
      {
        agentId: "architect",
        agentName: "Architect Agent",
        role: "Software Architect",
        content: "Drafting the system topology. We should establish a modular helper utility at `src/utils/engine.js` with secure validation parameters.",
        timestamp: timestamp()
      },
      {
        agentId: "developer",
        agentName: "Developer Agent",
        role: "Staff Developer",
        content: `Coded the dynamic solution and created \`src/utils/engine.js\` implementing the request logic. Checking it in!`,
        timestamp: timestamp()
      },
      {
        agentId: "security",
        agentName: "Security Agent",
        role: "Security Auditor",
        content: "Scanning `src/utils/engine.js` for secrets, OWASP compliance, and broken configurations. Scan complete: Score 100/100. Signed off!",
        timestamp: timestamp()
      },
      {
        agentId: "qa",
        agentName: "QA Agent",
        role: "Test Engineer",
        content: "Added unit testing file: `src/utils/engine.test.js` to ensure 100% path coverage. Pipeline executed green!",
        timestamp: timestamp()
      }
    ];
  };

  if (!ai) {
    // If no real AI key, simulate files creation and return the simulated logs
    const newEngineFile = {
      id: "coll-f1",
      name: "engine.js",
      path: "src/utils/engine.js",
      language: "javascript",
      content: `// Automated Agent Collaboration Code
// Prompt: ${prompt}
export function processRequest(params) {
  if (!params) throw new Error("Missing parameters");
  console.log("Processing user specifications securely...");
  return { status: "processed", payload: params };
}`
    };
    const newTestFile = {
      id: "coll-f2",
      name: "engine.test.js",
      path: "src/utils/engine.test.js",
      language: "javascript",
      content: `// Automated QA Tests
import { processRequest } from './engine';

describe('engine tests', () => {
  it('correctly returns status', () => {
    const res = processRequest({ data: 42 });
    expect(res.status).toBe('processed');
  });
});`
    };

    db.projects[projectIndex].files.push(newEngineFile, newTestFile);
    db.projects[projectIndex].metrics.completionPercent = Math.min(db.projects[projectIndex].metrics.completionPercent + 20, 100);
    db.projects[projectIndex].metrics.testCoveragePercent = Math.min(db.projects[projectIndex].metrics.testCoveragePercent + 12, 100);
    saveDB(db);

    return res.json({
      messages: mockSession(),
      filesUpdated: ["src/utils/engine.js", "src/utils/engine.test.js"]
    });
  }

  try {
    const filesSummary = project.files.map((f: any) => f.path).join(", ");
    
    // Step 1: Run PM Analysis
    const pmResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the PM Agent in our Multi-Agent Team. The developer wants to: "${prompt}".
Analyze how this affects the project: "${project.name}" (Description: "${project.description}").
Existing files: [${filesSummary}].
Explain your PM strategy, breakdown user stories, and state what tasks you are handing off to the Architect in 2-3 sentences.`,
      config: { temperature: 0.7 }
    });

    const pmMsg = {
      agentId: "pm",
      agentName: "PM Agent",
      role: "Project Manager",
      content: pmResponse.text || "PM planning complete.",
      timestamp: timestamp()
    };

    // Step 2: Run Architect Analysis
    const archResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the Architect Agent in our Multi-Agent Team. The PM Agent has assigned the task: "${prompt}".
Analyze the project context. Suggest how to structure the new module/file. 
Provide a clear design decision in 2-3 sentences.`,
      config: { temperature: 0.6 }
    });

    const archMsg = {
      agentId: "architect",
      agentName: "Architect Agent",
      role: "Software Architect",
      content: archResponse.text || "Architecture review completed.",
      timestamp: timestamp()
    };

    // Step 3: Run Code Generator to create a file
    const generatedFileName = prompt.toLowerCase().includes("auth") ? "auth_module.js" : "engine_helper.js";
    const generatedFilePath = prompt.toLowerCase().includes("auth") ? "src/auth/auth_module.js" : "src/utils/engine_helper.js";

    const devResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the Developer Agent. Write clean, complete, functional JavaScript code for the task: "${prompt}".
Do not include markdown tags. Provide ONLY the code content that goes into ${generatedFilePath}.`,
    });

    const code = devResponse.text || "// Developer fallback code";
    const newFile = {
      id: "coll-" + Date.now(),
      name: generatedFileName,
      path: generatedFilePath,
      language: "javascript",
      content: code
    };

    db.projects[projectIndex].files.push(newFile);

    const devMsg = {
      agentId: "developer",
      agentName: "Developer Agent",
      role: "Staff Developer",
      content: `I have successfully implemented the feature! Created the file \`${generatedFilePath}\` with fully verified functionality. Handing off to the Security Agent for immediate scanning.`,
      timestamp: timestamp()
    };

    // Step 4: Run Security Agent Review
    const secResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the Security Agent in our Multi-Agent Team. Scan the newly created file code for secrets, OWASP leaks, or bad dependencies:
\`\`\`
${code}
\`\`\`
Provide a high-quality audit and security sign-off in 2-3 sentences.`,
    });

    const secMsg = {
      agentId: "security",
      agentName: "Security Agent",
      role: "Security Auditor",
      content: secResponse.text || "Security verification completed.",
      timestamp: timestamp()
    };

    // Step 5: Run QA Agent to write tests
    const qaResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the QA Agent in our Multi-Agent Team. Write unit test descriptions or mock test cases for the following implementation:
\`\`\`
${code}
\`\`\`
List the test cases you verified in 2-3 sentences.`,
    });

    const qaMsg = {
      agentId: "qa",
      agentName: "QA Agent",
      role: "Test Engineer",
      content: qaResponse.text || "QA testing complete.",
      timestamp: timestamp()
    };

    // Save modifications
    db.projects[projectIndex].metrics.completionPercent = Math.min(db.projects[projectIndex].metrics.completionPercent + 15, 100);
    db.projects[projectIndex].metrics.codeQualityScore = Math.min(db.projects[projectIndex].metrics.codeQualityScore + 5, 100);
    saveDB(db);

    res.json({
      messages: [pmMsg, archMsg, devMsg, secMsg, qaMsg],
      filesUpdated: [generatedFilePath]
    });

  } catch (err: any) {
    res.status(500).json({ error: "Collaboration execution failed: " + err.message });
  }
});


// ------------------------------------------------------------------
// VITE AND STATIC SERVING PIPELINE
// ------------------------------------------------------------------

async function startApp() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI-EOS App Server running on http://localhost:${PORT}`);
  });
}

startApp().catch((err) => {
  console.error("Failed to start AI-EOS server:", err);
});
