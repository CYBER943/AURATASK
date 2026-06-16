import React from "react";
import { Check } from "lucide-react";
import { motion } from "motion/react";

export function PriorityBadge({ priority, size = "sm" }: { priority: string; size?: "sm" | "xs" }) {
  const cfg: Record<string, string> = {
    high: "bg-rose-500/15 text-rose-300 border-rose-500/25",
    medium: "bg-amber-500/15 text-amber-300 border-amber-500/25",
    low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  };
  return (
    <span className={`border rounded-md font-semibold uppercase tracking-wide ${size === "xs" ? "text-[9px] px-1.5 py-0.5" : "text-[10px] px-2 py-0.5"} ${cfg[priority]}`}>
      {priority}
    </span>
  );
}

export function StatusDot({ status }: { status: string }) {
  const cfg: Record<string, string> = { todo: "bg-slate-500", "in-progress": "bg-amber-400", completed: "bg-emerald-500" };
  return <span className={`inline-block w-2 h-2 rounded-full ${cfg[status]}`} />;
}

export function Tag({ label }: { label: string }) {
  return <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-700/60">#{label}</span>;
}

export function MarkdownRenderer({ content }: { content: string }) {
  const renderLine = (line: string, i: number) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-xl font-bold text-slate-100 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-base font-semibold text-slate-200 mt-3 mb-1.5 border-b border-slate-800 pb-1">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-sm font-semibold text-slate-300 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ")) return <blockquote key={i} className="border-l-2 border-violet-500 pl-3 text-slate-400 italic text-sm my-2">{line.slice(2)}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="text-sm text-slate-300 ml-4 list-disc leading-6">{renderInline(line.slice(2))}</li>;
    const numMatch = line.match(/^(\d+)\. (.+)/);
    if (numMatch) return <li key={i} className="text-sm text-slate-300 ml-4 list-decimal leading-6">{renderInline(numMatch[2])}</li>;
    if (line === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-sm text-slate-300 leading-6">{renderInline(line)}</p>;
  };

  const renderInline = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="text-slate-100 font-semibold">{part.slice(2, -2)}</strong>;
      if (part.startsWith("`") && part.endsWith("`")) return <code key={i} className="text-[11px] font-mono bg-slate-800 text-violet-300 px-1.5 py-0.5 rounded">{part.slice(1, -1)}</code>;
      return part;
    });
  };

  return <div className="space-y-0.5">{content.split("\n").map((line, i) => renderLine(line, i))}</div>;
}

export function Toast({ msg, onDone }: { msg: string, onDone: () => void }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, []);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-5 right-5 z-[100] flex items-center gap-3 bg-slate-800 border border-slate-700 text-slate-100 px-4 py-3 rounded-2xl shadow-2xl max-w-sm">
      <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      </div>
      <span className="text-xs">{msg}</span>
    </motion.div>
  );
}
