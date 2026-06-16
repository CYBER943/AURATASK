import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard, Kanban, CalendarDays, BookOpen, Timer,
  Sparkles, Plus, Trash2, CheckCircle2, Circle, Clock,
  ChevronRight, ChevronLeft, Search, Moon, Sun,
  Volume2, VolumeX, RefreshCw, Send, CheckSquare, X,
  Zap, Target, Brain,
  Lock, Database, Server, Layers, Terminal, AlertTriangle,
  ArrowRight, Check, Minus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { WORKSPACES, INIT_TASKS, INIT_NOTES, INIT_HABITS, DAYS, POMO_TYPES } from "./data";
import { PriorityBadge, StatusDot, Tag, MarkdownRenderer, Toast } from "./components/ui";

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [ws, setWs] = useState("w2");
  const [tasks, setTasks] = useState<any[]>(INIT_TASKS);
  const [notes, setNotes] = useState<any[]>(INIT_NOTES);
  const [noteId, setNoteId] = useState("n1");
  const [habits, setHabits] = useState<any[]>(INIT_HABITS);
  const [dark, setDark] = useState(true);
  const [search, setSearch] = useState("");
  const [priFilter, setPriFilter] = useState("all");
  const [noteMode, setNoteMode] = useState("edit");

  const [taskModal, setTaskModal] = useState(false);
  const [editTask, setEditTask] = useState<any>(null);
  const [form, setForm] = useState({ title: "", desc: "", priority: "medium", status: "todo", due: "", tags: "", subtasks: "" });

  const [pomoTime, setPomoTime] = useState(1500);
  const [pomoActive, setPomoActive] = useState(false);
  const [pomoType, setPomoType] = useState("work");
  const [pomoVol, setPomoVol] = useState(true);
  const [pomoCount, setPomoCount] = useState(3);

  const [chat, setChat] = useState<{role: string, text: string}[]>([{ role: "assistant", text: "Hi! I'm your Aura AI. Ask me to decompose a task, analyze your workload, suggest a daily schedule, or explain something technical." }]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => setToast(msg);

  const [calDate, setCalDate] = useState({ year: 2026, month: 5 });

  useEffect(() => {
    let iv: any = null;
    if (pomoActive && pomoTime > 0) {
      iv = setInterval(() => setPomoTime(p => p - 1), 1000);
    } else if (pomoTime === 0 && pomoActive) {
      setPomoActive(false);
      if (pomoVol) {
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = 880; gain.gain.value = 0.08;
          osc.start(); osc.stop(ctx.currentTime + 0.4);
        } catch {}
      }
      if (pomoType === "work") {
        setPomoCount(c => c + 1);
        setPomoType("short"); setPomoTime(300);
        showToast("Session complete! Take a 5-minute break.");
      } else {
        setPomoType("work"); setPomoTime(1500);
        showToast("Break over — ready to focus?");
      }
    }
    return () => clearInterval(iv);
  }, [pomoActive, pomoTime]);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [chat, chatLoading]);

  const filtered = tasks.filter(t => {
    if (t.ws !== ws) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.desc.toLowerCase().includes(search.toLowerCase())) return false;
    if (priFilter !== "all" && t.priority !== priFilter) return false;
    return true;
  });

  const openModal = (task: any = null) => {
    if (task) {
      setEditTask(task);
      setForm({ title: task.title, desc: task.desc, priority: task.priority, status: task.status, due: task.due, tags: task.tags.join(", "), subtasks: task.subtasks.map((s: any) => s.title).join("\n") });
    } else {
      setEditTask(null);
      setForm({ title: "", desc: "", priority: "medium", status: "todo", due: new Date().toISOString().split("T")[0], tags: "", subtasks: "" });
    }
    setTaskModal(true);
  };

  const saveTask = (e: any) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const tags = form.tags.split(",").map(t => t.trim()).filter(Boolean);
    const subtasks = form.subtasks.split("\n").map((t, i) => ({ id: `s-${Date.now()}-${i}`, title: t.trim(), done: editTask?.subtasks[i]?.done || false })).filter(s => s.title);
    if (editTask) {
      setTasks(p => p.map(t => t.id === editTask.id ? { ...t, ...form, tags, subtasks } : t));
      showToast("Task updated.");
    } else {
      setTasks(p => [{ id: `t-${Date.now()}`, ...form, tags, subtasks, ws }, ...p]);
      showToast("Task created.");
    }
    setTaskModal(false);
  };

  const deleteTask = (id: string) => { setTasks(p => p.filter(t => t.id !== id)); showToast("Task deleted."); };
  const updateStatus = (id: string, status: string) => setTasks(p => p.map(t => t.id === id ? { ...t, status } : t));
  const toggleSub = (tid: string, sid: string) => setTasks(p => p.map(t => t.id === tid ? { ...t, subtasks: t.subtasks.map((s: any) => s.id === sid ? { ...s, done: !s.done } : s) } : t));
  const toggleHabit = (hid: string, idx: number) => setHabits(p => p.map(h => h.id === hid ? { ...h, history: h.history.map((d: any, i: number) => i === idx ? !d : d), streak: h.history.map((d: any, i: number) => i === idx ? !d : d).reduceRight((acc: any, d: any, i: number, arr: any[]) => { if (!d && i < arr.length - 1 && !arr[i + 1]) return acc; return d ? acc + 1 : acc; }, 0) } : h));

  const sendChat = async (e: any) => {
    e.preventDefault();
    const msg = chatInput.trim();
    if (!msg || chatLoading) return;
    setChatInput("");
    
    const newChatState = [...chat, { role: "user", text: msg }];
    setChat(newChatState);
    setChatLoading(true);

    const context = `You are Aura AI...
Current workspace: ${WORKSPACES.find(w => w.id === ws)?.name}
Tasks: ${filtered.map(t => `[${t.status}] ${t.title} (${t.priority} priority, due ${t.due})`).join("; ")}`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newChatState,
          context: context
        })
      });
      const data = await res.json();
      if(data.error) {
        setChat(p => [...p, { role: "assistant", text: "Error: " + data.error }]);
      } else {
        setChat(p => [...p, { role: "assistant", text: data.reply }]);
      }
    } catch {
      setChat(p => [...p, { role: "assistant", text: "Connection error. Please try again." }]);
    }
    setChatLoading(false);
  };

  const calDaysInMonth = new Date(calDate.year, calDate.month + 1, 0).getDate();
  const calFirstDay = new Date(calDate.year, calDate.month, 1).getDay();
  const monthName = new Date(calDate.year, calDate.month, 1).toLocaleString("default", { month: "long" });
  const today = new Date();

  const bg = dark ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900";
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  const sidebar = dark ? "bg-[#0d0f14] border-slate-800/80" : "bg-white border-slate-200";
  const header = dark ? "bg-slate-900/80 border-slate-800 backdrop-blur-xl" : "bg-white/90 border-slate-200 backdrop-blur-xl shadow-sm";
  const input = dark ? "bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-600 focus:border-violet-500" : "bg-white border-slate-300 text-slate-900 focus:border-violet-500";
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const strong = dark ? "text-slate-100" : "text-slate-900";

  const completedWs = tasks.filter(t => t.ws === ws && t.status === "completed").length;
  const totalWs = tasks.filter(t => t.ws === ws).length;
  const sprintPct = totalWs ? Math.round((completedWs / totalWs) * 100) : 0;

  const NAV = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "tasks", label: "Board", icon: Kanban },
    { id: "calendar", label: "Calendar", icon: CalendarDays },
    { id: "notes", label: "Notes", icon: BookOpen },
    { id: "focus", label: "Focus", icon: Timer },
    { id: "ai", label: "AI Copilot", icon: Brain },
  ];

  return (
    <div className={`min-h-screen flex flex-col font-sans ${bg} transition-colors duration-300`}>
      <AnimatePresence>
        {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
      </AnimatePresence>

      <header className={`sticky top-0 z-50 border-b flex items-center justify-between px-5 py-3 ${header}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight text-violet-400">AuraTask</div>
            <div className={`text-[10px] ${muted} -mt-0.5`}>3.0 · Enterprise</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] border ${dark ? "bg-slate-800/50 border-slate-700/50 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-500"}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live sync
          </div>

          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] border ${dark ? "bg-slate-800/50 border-slate-700/50" : "bg-slate-100 border-slate-200"}`}>
            <span className={`font-mono ${muted}`}>{Math.floor(pomoTime / 60).toString().padStart(2, "0")}:{(pomoTime % 60).toString().padStart(2, "0")}</span>
            <button onClick={() => setPomoActive(a => !a)} className={`w-5 h-5 rounded flex items-center justify-center ${pomoActive ? "text-amber-400" : "text-emerald-400"}`}>
              {pomoActive ? <Minus className="w-3 h-3" /> : <Check className="w-3 h-3" />}
            </button>
          </div>

          <button onClick={() => setDark(d => !d)} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${dark ? "hover:bg-slate-800 text-amber-400" : "hover:bg-slate-100 text-slate-500"}`}>
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`w-56 flex-shrink-0 border-r flex flex-col ${sidebar} transition-colors duration-300`}>
          <div className="p-3 flex-1 overflow-y-auto space-y-5">
            <div>
              <div className={`text-[10px] font-semibold uppercase tracking-widest px-2 mb-2 ${muted}`}>Workspaces</div>
              <div className="space-y-0.5">
                {WORKSPACES.map(w => (
                  <button key={w.id} onClick={() => setWs(w.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-all ${
                      ws === w.id
                        ? "bg-violet-600/15 text-violet-300 border border-violet-500/25"
                        : `${dark ? "hover:bg-slate-800/60 text-slate-400 hover:text-slate-200" : "hover:bg-slate-100 text-slate-600"}`
                    }`}>
                    <span className="text-sm">{w.icon}</span>
                    <span className="truncate flex-1">{w.name}</span>
                    {ws === w.id && <motion.div layoutId="ws-active" className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className={`text-[10px] font-semibold uppercase tracking-widest px-2 mb-2 ${muted}`}>Navigate</div>
              <div className="space-y-0.5 relative">
                {NAV.map(n => {
                  const Icon = n.icon;
                  const isActive = tab === n.id;
                  return (
                    <button key={n.id} onClick={() => setTab(n.id)}
                      className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-all ${
                        isActive
                          ? `${dark ? "text-slate-100" : "text-slate-900"} font-medium`
                          : `${dark ? "text-slate-500 hover:text-slate-300 hover:bg-slate-800/50" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`
                      }`}>
                      {isActive && (
                        <motion.div layoutId="nav-bg" className={`absolute inset-0 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-100"}`} />
                      )}
                      <Icon className={`relative z-10 w-3.5 h-3.5 ${isActive ? "text-violet-400" : ""}`} />
                      <span className="relative z-10">{n.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className={`text-[10px] font-semibold uppercase tracking-widest px-2 mb-2 ${muted}`}>System</div>
              <button onClick={() => setTab("architecture")}
                className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-all ${
                  tab === "architecture"
                    ? `${dark ? "text-slate-100" : "text-slate-900"} font-medium`
                    : `${dark ? "text-slate-500 hover:text-slate-300 hover:bg-slate-800/50" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`
                }`}>
                {tab === "architecture" && (
                  <motion.div layoutId="nav-bg" className={`absolute inset-0 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-100"}`} />
                )}
                <Layers className={`relative z-10 w-3.5 h-3.5 ${tab === "architecture" ? "text-violet-400" : ""}`} />
                <span className="relative z-10">Architecture</span>
              </button>
            </div>
          </div>

          <div className={`p-3 border-t ${dark ? "border-slate-800" : "border-slate-200"}`}>
            <div className="flex justify-between items-center text-[11px] mb-1.5">
              <span className={muted}>Sprint progress</span>
              <span className="font-semibold text-violet-400">{sprintPct}%</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${dark ? "bg-slate-800" : "bg-slate-200"}`}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${sprintPct}%` }}
                className="h-full bg-violet-500 rounded-full" 
              />
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto">
          <div className={`sticky top-0 z-30 border-b px-6 py-3 flex flex-col md:flex-row md:items-center gap-3 justify-between ${dark ? "bg-slate-950/90 border-slate-800/60 backdrop-blur-sm" : "bg-slate-50/90 border-slate-200 backdrop-blur-sm"}`}>
            <div>
              <h1 className={`text-lg font-bold ${strong}`}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </h1>
              <p className={`text-xs ${muted}`}>{WORKSPACES.find(w => w.id === ws)?.icon} {WORKSPACES.find(w => w.id === ws)?.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className={`w-3.5 h-3.5 absolute left-2.5 top-2.5 ${muted}`} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks…"
                  className={`pl-8 pr-3 py-2 text-xs rounded-xl border w-44 focus:outline-none focus:ring-1 focus:ring-violet-500/50 ${input}`} />
              </div>
              <select value={priFilter} onChange={e => setPriFilter(e.target.value)}
                className={`text-xs border rounded-xl px-2.5 py-2 focus:outline-none ${input}`}>
                <option value="all">All priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <button onClick={() => openModal()} className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors shadow-sm">
                <Plus className="w-3.5 h-3.5" /> New task
              </button>
            </div>
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
            {tab === "dashboard" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Total tasks", value: filtered.length, sub: `${filtered.filter(t => t.status === "todo").length} pending`, icon: Target, color: "text-violet-400" },
                    { label: "In progress", value: filtered.filter(t => t.status === "in-progress").length, sub: "Active right now", icon: Zap, color: "text-amber-400" },
                    { label: "Completed", value: filtered.filter(t => t.status === "completed").length, sub: `${sprintPct}% of sprint`, icon: CheckCircle2, color: "text-emerald-400" },
                    { label: "Focus sessions", value: pomoCount, sub: `${pomoCount * 25}min today`, icon: Timer, color: "text-rose-400" },
                  ].map(m => {
                    const Icon = m.icon;
                    return (
                      <div key={m.label} className={`border rounded-2xl p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`text-xs ${muted}`}>{m.label}</span>
                          <Icon className={`w-4 h-4 ${m.color}`} />
                        </div>
                        <div className={`text-2xl font-bold ${strong}`}>{m.value}</div>
                        <div className={`text-[11px] mt-1 ${muted}`}>{m.sub}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className={`lg:col-span-2 border rounded-2xl p-5 ${card}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-violet-500/15 flex items-center justify-center">
                          <Brain className="w-4 h-4 text-violet-400" />
                        </div>
                        <span className={`text-sm font-semibold ${strong}`}>AI Insight</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">Live</span>
                    </div>
                    <div className={`p-4 rounded-xl border mb-4 ${dark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                      <div className="flex gap-2.5 items-start">
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className={`text-xs font-semibold mb-1 ${strong}`}>Risk: K8s task delayed</p>
                          <p className={`text-xs leading-5 ${muted}`}>"Configure Multi-Cluster K8s on EKS" has 0 subtasks and is due in 3 days. Without sub-division, it's likely to slip. Consider decomposing it now.</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setTab("ai"); setChatInput("Help me decompose the K8s task into subtasks"); }}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${dark ? "border-slate-700 text-slate-300 hover:bg-slate-800" : "border-slate-300 text-slate-600 hover:bg-slate-100"}`}>
                        Decompose task ↗
                      </button>
                    </div>
                  </div>

                  <div className={`border rounded-2xl p-5 ${card}`}>
                    <div className={`text-xs font-semibold mb-4 ${strong}`}>Habits this week</div>
                    <div className="space-y-3">
                      {habits.map(h => (
                        <div key={h.id}>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className={strong}>{h.title}</span>
                            <span className={`${muted}`}>{h.streak}d 🔥</span>
                          </div>
                          <div className="flex gap-1">
                            {h.history.map((done: boolean, i: number) => (
                              <button key={i} onClick={() => toggleHabit(h.id, i)}
                                className={`flex-1 h-5 rounded transition-all ${done ? "bg-emerald-500" : dark ? "bg-slate-800 hover:bg-slate-700" : "bg-slate-200 hover:bg-slate-300"}`}
                                title={DAYS[i]} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "tasks" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  { status: "todo", label: "To do", dot: "bg-slate-500", border: "" },
                  { status: "in-progress", label: "In progress", dot: "bg-amber-400", border: dark ? "border-t-2 border-t-amber-400/40" : "border-t-2 border-t-amber-400/60" },
                  { status: "completed", label: "Done", dot: "bg-emerald-500", border: dark ? "border-t-2 border-t-emerald-500/40" : "border-t-2 border-t-emerald-500/60" },
                ].map(col => (
                  <div key={col.status} className={`border rounded-2xl p-4 flex flex-col gap-3 ${card} ${col.border}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                        <span className={`text-xs font-semibold ${strong}`}>{col.label}</span>
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-md ${dark ? "bg-slate-800 text-slate-500" : "bg-slate-100 text-slate-500"}`}>
                        {filtered.filter(t => t.status === col.status).length}
                      </span>
                    </div>
                    <AnimatePresence>
                      {filtered.filter(t => t.status === col.status).map(t => (
                        <motion.div key={t.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className={`border rounded-xl p-3.5 cursor-pointer transition-all group relative ${dark ? "bg-slate-900/80 border-slate-800 hover:border-violet-500/40" : "bg-white border-slate-200 hover:border-violet-400/50"}`}
                          onClick={() => openModal(t)}>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <PriorityBadge priority={t.priority} size="xs" />
                            <button onClick={e => { e.stopPropagation(); deleteTask(t.id); }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-rose-400">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          <h4 className={`text-xs font-semibold mb-1 leading-4 ${col.status === "completed" ? `line-through ${muted}` : strong}`}>{t.title}</h4>
                          <p className={`text-[11px] mb-2.5 line-clamp-2 ${muted}`}>{t.desc}</p>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {col.status === "todo" && (
                      <button onClick={() => openModal()}
                        className={`w-full mt-auto py-2.5 border border-dashed rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 ${dark ? "border-slate-800 text-slate-600 hover:border-slate-700 hover:text-slate-400" : "border-slate-300 text-slate-400 hover:border-slate-400"}`}>
                        <Plus className="w-3.5 h-3.5" /> Add task
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === "notes" && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 h-[calc(100vh-180px)]">
                <div className={`border rounded-2xl p-3 flex flex-col ${card}`}>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <span className={`text-xs font-semibold ${strong}`}>Pages</span>
                    <button onClick={() => {
                      const title = prompt("Page title:");
                      if (title) {
                        const n = { id: `n-${Date.now()}`, title, content: `# ${title}\n\n`, ws, updated: new Date().toISOString().split("T")[0] };
                        setNotes(p => [...p, n]); setNoteId(n.id);
                      }
                    }} className="text-violet-400 hover:text-violet-300"><Plus className="w-4 h-4" /></button>
                  </div>
                  <div className="space-y-1 flex-1 overflow-y-auto">
                    {notes.filter(n => n.ws === ws).map(n => (
                      <button key={n.id} onClick={() => setNoteId(n.id)}
                        className={`relative w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all ${noteId === n.id ? (dark ? "text-slate-100" : "text-slate-900") + " font-medium" : `${muted} hover:${dark ? "bg-slate-800/50" : "bg-slate-100"}`}`}>
                        {noteId === n.id && <motion.div layoutId="note-selection" className={`absolute inset-0 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`}/>}
                        <div className="relative z-10">
                          <div className="font-medium truncate mb-0.5">{n.title}</div>
                          <div className={`text-[10px] ${muted}`}>{n.updated}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className={`lg:col-span-3 border rounded-2xl flex flex-col overflow-hidden ${card}`}>
                  {(() => {
                    const note = notes.find(n => n.id === noteId);
                    if (!note) return <div className="flex-1 flex items-center justify-center"><p className={`text-sm ${muted}`}>Select a page</p></div>;
                    return (
                      <>
                        <div className={`flex items-center justify-between px-5 py-3 border-b ${dark ? "border-slate-800" : "border-slate-200"}`}>
                          <input value={note.title} onChange={e => setNotes(p => p.map(n => n.id === noteId ? { ...n, title: e.target.value } : n))}
                            className={`text-sm font-bold bg-transparent focus:outline-none flex-1 mr-4 ${strong}`} />
                          <div className="flex gap-2">
                            <div className={`flex p-0.5 rounded-lg ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
                              {["edit", "preview"].map(m => (
                                <button key={m} onClick={() => setNoteMode(m)}
                                  className={`px-3 py-1 text-xs rounded-md transition-colors capitalize ${noteMode === m ? (dark ? "bg-slate-700 text-slate-100" : "bg-white text-slate-800 shadow-sm") : muted}`}>
                                  {m}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                          {noteMode === "edit" ? (
                            <textarea value={note.content}
                              onChange={e => setNotes(p => p.map(n => n.id === noteId ? { ...n, content: e.target.value } : n))}
                              className={`w-full h-full p-5 font-mono text-xs focus:outline-none resize-none leading-6 ${dark ? "bg-transparent text-slate-300" : "bg-transparent text-slate-700"}`}
                              placeholder="Start writing in Markdown…" />
                          ) : (
                            <div className="p-5 overflow-y-auto"><MarkdownRenderer content={note.content} /></div>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {tab === "ai" && (
              <div className={`border rounded-2xl flex flex-col overflow-hidden ${card}`} style={{ height: "calc(100vh - 200px)" }}>
                <div className={`flex items-center justify-between px-5 py-4 border-b ${dark ? "border-slate-800" : "border-slate-200"}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-violet-600/15 border border-violet-500/25 flex items-center justify-center">
                      <Brain className="w-4 h-4 text-violet-400" />
                    </div>
                    <div>
                      <div className={`text-sm font-semibold ${strong}`}>Aura AI</div>
                      <div className={`text-[10px] ${muted}`}>Powered by Gemini · context-aware</div>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {chat.map((m, i) => (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                      {m.role === "assistant" && (
                        <div className="w-7 h-7 rounded-xl bg-violet-600/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                        </div>
                      )}
                      <div className={`max-w-xl rounded-2xl px-4 py-3 text-xs leading-5 ${m.role === "user"
                        ? "bg-violet-600 text-white"
                        : dark ? "bg-slate-800/80 text-slate-300 border border-slate-700/50" : "bg-slate-100 text-slate-700 border border-slate-200"}`}>
                        {m.text.split("\n").map((line, j) => <p key={j} className={line === "" ? "h-2" : ""}>{line}</p>)}
                      </div>
                    </motion.div>
                  ))}
                  {chatLoading && (
                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-xl bg-violet-600/15 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-spin" />
                      </div>
                      <div className={`rounded-2xl px-4 py-3 ${dark ? "bg-slate-800/80 border border-slate-700/50" : "bg-slate-100 border border-slate-200"}`}>
                        <div className="flex gap-1">
                          {[0, 1, 2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={sendChat} className={`border-t flex gap-3 p-4 ${dark ? "border-slate-800" : "border-slate-200"}`}>
                  <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                    placeholder="Ask anything about your tasks, schedule, or workflow…"
                    className={`flex-1 px-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-violet-500/50 ${input}`} />
                  <button type="submit" disabled={chatLoading || !chatInput.trim()}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-40">
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      
      <AnimatePresence>
        {taskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md rounded-2xl border shadow-2xl ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className={`flex items-center justify-between px-5 py-4 border-b ${dark ? "border-slate-800" : "border-slate-200"}`}>
                <h3 className={`text-sm font-semibold ${strong}`}>{editTask ? "Edit task" : "New task"}</h3>
                <button onClick={() => setTaskModal(false)} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${dark ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500"}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={saveTask} className="p-5 space-y-4">
                <div>
                  <label className={`block text-[11px] font-medium mb-1.5 ${muted}`}>Title</label>
                  <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-violet-500/50 ${input}`}
                    placeholder="What needs to be done?" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-[11px] font-medium mb-1.5 ${muted}`}>Priority</label>
                    <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                      className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none ${input}`}>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block text-[11px] font-medium mb-1.5 ${muted}`}>Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                      className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none ${input}`}>
                      <option value="todo">To do</option>
                      <option value="in-progress">In progress</option>
                      <option value="completed">Done</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={() => setTaskModal(false)}
                    className={`px-4 py-2 text-xs rounded-xl border transition-colors ${dark ? "border-slate-800 text-slate-400 hover:bg-slate-800" : "border-slate-200 text-slate-600 hover:bg-slate-100"}`}>
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-colors">
                    {editTask ? "Save changes" : "Create task"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
