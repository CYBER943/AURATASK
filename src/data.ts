export const WORKSPACES = [
  { id: "w1", name: "Personal Growth", icon: "🌱", color: "#10b981", role: "Owner" },
  { id: "w2", name: "Acme SaaS Launch", icon: "🚀", color: "#8b5cf6", role: "Manager" },
  { id: "w3", name: "University Thesis", icon: "🎓", color: "#3b82f6", role: "Member" },
];

export const INIT_TASKS = [
  { id: "t1", title: "Architect secure OAuth2 auth flow", desc: "Design JWT flow with HttpOnly cookie rotation. Map out token refresh lifecycle end-to-end.", status: "todo", priority: "high", due: "2026-06-15", tags: ["Backend", "Security"], ws: "w2", subtasks: [{ id: "s1", title: "Setup token generation", done: true }, { id: "s2", title: "Configure Redis session store", done: false }, { id: "s3", title: "Write token rotation tests", done: false }] },
  { id: "t2", title: "Refactor state manager with signals", desc: "Address memory leaks in dynamic lists using shallow equality and fine-grained reactivity.", status: "in-progress", priority: "medium", due: "2026-06-17", tags: ["Frontend"], ws: "w2", subtasks: [] },
  { id: "t3", title: "Configure Multi-Cluster K8s on EKS", desc: "Define horizontal pod autoscalers and node affinity rules for geo-replication across three regions.", status: "todo", priority: "high", due: "2026-06-18", tags: ["DevOps"], ws: "w2", subtasks: [] },
  { id: "t4", title: "Establish deep focus habits", desc: "Complete 4 hours of pure deep work daily for 30 consecutive days.", status: "completed", priority: "low", due: "2026-06-10", tags: ["Personal"], ws: "w1", subtasks: [] },
  { id: "t5", title: "Write API documentation draft", desc: "Document all REST endpoints with Swagger. Cover AsyncAPI WebSocket specs.", status: "completed", priority: "medium", due: "2026-06-09", tags: ["Docs"], ws: "w2", subtasks: [] },
  { id: "t6", title: "Design onboarding flow mockups", desc: "Create high-fidelity Figma prototypes for the 3-step user onboarding experience.", status: "in-progress", priority: "medium", due: "2026-06-20", tags: ["Design", "UX"], ws: "w2", subtasks: [] },
];

export const INIT_NOTES = [
  { id: "n1", title: "AuraTask Microservice Spec", content: "# AuraTask Architecture Specification\n\nCore microservice layout for the platform.\n\n## Services\n\n1. **User Identity Proxy** — NestJS, handles JWT lifecycle\n2. **Task Streaming Engine** — Go + WebSockets, real-time sync\n3. **AI Co-Pilot** — FastAPI, PyTorch, streaming completions\n\n## Design Principles\n\n- Each service owns its data domain\n- No synchronous cross-service calls in hot paths\n- All external I/O is async and observable\n\n> Use `[[AuraTask Microservice Spec]]` for cross-referencing in wiki pages.", ws: "w2", updated: "2026-06-11" },
  { id: "n2", title: "Personal Goals 2026", content: "# Growth Roadmap 2026\n\n## Technical\n\n- Master **Rust** for high-perf WASM modules\n- Contribute to an open source systems project\n- Complete 200 LeetCode problems (currently at 87)\n\n## Physical\n\n- Run a **half marathon** by October\n- Daily cold exposure & breath work\n\n## Reading\n\n- 24 books target — currently 11 done\n- Focus: systems thinking, biography, philosophy", ws: "w1", updated: "2026-06-10" },
];

export const INIT_HABITS = [
  { id: "h1", title: "Deep Work (4 hrs)", streak: 5, history: [true, true, true, false, true, true, true] },
  { id: "h2", title: "LeetCode daily", streak: 12, history: [true, true, true, true, true, true, true] },
  { id: "h3", title: "Hydration (3L)", streak: 3, history: [false, true, false, true, true, true, false] },
  { id: "h4", title: "Morning run", streak: 2, history: [false, false, true, true, false, true, true] },
];

export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const POMO_TYPES = [
  { id: "work", label: "Focus", dur: 1500 },
  { id: "short", label: "Short break", dur: 300 },
  { id: "long", label: "Long break", dur: 900 },
];
