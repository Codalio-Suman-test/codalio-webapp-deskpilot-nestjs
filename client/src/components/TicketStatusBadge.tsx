import { CheckCircle2, Clock, AlertTriangle, Sparkles, CircleDot, XCircle, Loader2, ShieldAlert } from "lucide-react";
import { Badge } from "./ui/badge";

export default function TicketStatusBadge({ status = "open", priority, aiState, variant, label, showIcon = true, className }: { status?: string; priority?: string; aiState?: string; variant?: "status" | "priority" | "ai"; label?: string; showIcon?: boolean; className?: string }) {
  const mode = variant || (aiState ? "ai" : priority ? "priority" : "status");
  const rawValue = (
  mode === "ai" ? aiState : mode === "priority" ? priority : status
  )?.toLowerCase() || "open";

  const styleMap: Record<string, string> = {
  // Ticket statuses
  open: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30",
  in_progress: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  "in-progress": "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  resolved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  closed: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30",
  // Priorities
  low: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30",
  medium: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
  high: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  urgent: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
  critical: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40",
  // AI states
  ai_pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  processing: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  ready: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  applied: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30",
  failed: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
  };

  const labelMap: Record<string, string> = {
  open: "Open",
  in_progress: "In Progress",
  "in-progress": "In Progress",
  pending: mode === "ai" ? "AI Queued" : "Pending",
  resolved: "Resolved",
  closed: "Closed",
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
  critical: "Critical",
  processing: "AI Drafting...",
  ready: "AI Draft Ready",
  completed: "AI Ready",
  applied: "AI Applied",
  failed: "Worker Failed",
  };

  const lookupKey = mode === "ai" && rawValue === "pending" ? "ai_pending" : rawValue;
  const badgeStyle = styleMap[lookupKey] || "bg-muted text-foreground border-border";
  const displayLabel = label || labelMap[rawValue] || rawValue.replace(/_/g, " ");

  const renderIcon = () => {
  if (!showIcon) return null;
  if (mode === "ai") {
  if (rawValue === "processing") return <Loader2 className="h-3 w-3 animate-spin" />;
  if (rawValue === "failed") return <XCircle className="h-3 w-3" />;
  return <Sparkles className="h-3 w-3" />;
  }
  if (mode === "priority") {
  if (rawValue === "urgent" || rawValue === "critical") return <ShieldAlert className="h-3 w-3" />;
  if (rawValue === "high") return <AlertTriangle className="h-3 w-3" />;
  return <CircleDot className="h-3 w-3" />;
  }
  if (rawValue === "resolved" || rawValue === "closed") return <CheckCircle2 className="h-3 w-3" />;
  if (rawValue === "in_progress" || rawValue === "in-progress" || rawValue === "pending") return <Clock className="h-3 w-3" />;
  return <CircleDot className="h-3 w-3" />;
  };
  return (
    <Badge
    variant="outline"
    className={`inline-flex items-center gap-1.5 font-medium text-xs px-2.5 py-0.5 rounded-md border transition-colors ${badgeStyle} ${className || ""}`}
    >
    {renderIcon()}
    <span>{displayLabel}</span>
    </Badge>
  );
}

export { TicketStatusBadge };
