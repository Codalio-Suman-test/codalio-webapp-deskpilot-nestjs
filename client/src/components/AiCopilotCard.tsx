import { useState } from "react";
import { Sparkles, Check, RefreshCw, AlertTriangle, Copy, ArrowUpRight, Tag, ShieldAlert, Wand2 } from "lucide-react";
import TicketStatusBadge from "./TicketStatusBadge";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export default function AiCopilotCard({ jobId = "job_9482a", aiState = "ready", confidence = 94, suggestedCategory = "Billing & Seats", suggestedPriority = "high", summary = "Customer reported duplicate webhook delivery on invoice_paid event after upgrading to Enterprise annual plan. Verified idempotency key mismatch in v2.4 webhook payload.", draftReply = "Hi Alex,\n\nThanks for flagging the duplicate invoice_paid webhook events. I inspected your workspace logs and confirmed that our v2.4 retry policy triggered a duplicate delivery when your endpoint took >3000ms to respond.\n\nI have reset your webhook circuit breaker and enabled strict idempotency header deduplication on your account. Could you confirm if events are arriving cleanly now?\n\nBest,\nJordan (DeskPilot Support)", onInsertDraft, onApplyTriage, onRegenerate, className }: { jobId?: string; aiState?: string; confidence?: number; suggestedCategory?: string; suggestedPriority?: string; summary?: string; draftReply?: string; onInsertDraft?: (draft: string) => void; onApplyTriage?: (category: string, priority: string) => void; onRegenerate?: () => void | Promise<void>; className?: string }) {
  const [currentState, setCurrentState] = useState(aiState);
  const [copied, setCopied] = useState(false);
  const [triageApplied, setTriageApplied] = useState(false);
  const [draftText, setDraftText] = useState(draftReply);

  const handleApplyDraft = () => {
  setCopied(true);
  setCurrentState("applied");
  if (onInsertDraft) onInsertDraft(draftText);
  window.setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyTriage = () => {
  setTriageApplied(true);
  if (onApplyTriage) onApplyTriage(suggestedCategory, suggestedPriority);
  window.setTimeout(() => setTriageApplied(false), 2000);
  };

  const handleRegenerate = async () => {
  setCurrentState("processing");
  if (onRegenerate) {
    try {
      await onRegenerate();
      setCurrentState("ready");
      return;
    } catch {
      // fall through to deterministic preview update
    }
  }
  window.setTimeout(() => {
  setCurrentState("ready");
  setDraftText(
  draftReply +
  "\n\n[Updated by AI Worker: Included direct link to Webhook Retry Logs & SLA credit eligibility.]"
  );
  }, 600);
  };
  return (
    <Card className={`border-indigo-500/30 bg-indigo-950/5 dark:bg-indigo-950/20 shadow-sm overflow-hidden ${className || ""}`}>
    <CardHeader className="pb-3 border-b border-indigo-500/15 bg-indigo-500/5">
    <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center gap-2">
    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
    <Sparkles className="h-4 w-4" />
    </div>
    <div>
    <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
    <span>DeskPilot AI Copilot</span>
    <span className="font-mono text-xs text-muted-foreground">#{jobId}</span>
    </CardTitle>
    </div>
    </div>
    <div className="flex items-center gap-2">
    <TicketStatusBadge variant="ai" aiState={currentState} />
    <Badge variant="outline" className="font-mono text-xs bg-card text-foreground border-border">
    {confidence}% conf
    </Badge>
    </div>
    </div>
    </CardHeader>

    <CardContent className="p-4 space-y-4">
    {currentState === "failed" ? (
    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
    <div className="flex items-center gap-2">
    <AlertTriangle className="h-4 w-4 shrink-0" />
    <span>Background PostgreSQL worker timed out on LLM completion (attempt 3/3). Fallback available.</span>
    </div>
    <Button size="sm" variant="outline" onClick={handleRegenerate} className="h-7 text-xs shrink-0">
    <RefreshCw className="h-3 w-3 mr-1" />
    Retry Job
    </Button>
    </div>
    ) : null}

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
    <div className="rounded-lg border border-border bg-card p-2.5 flex items-center justify-between">
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
    <Tag className="h-3.5 w-3.5 text-indigo-500" />
    <span>Suggested Category</span>
    </div>
    <Badge variant="secondary" className="font-medium text-xs">
    {suggestedCategory}
    </Badge>
    </div>
    <div className="rounded-lg border border-border bg-card p-2.5 flex items-center justify-between">
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
    <ShieldAlert className="h-3.5 w-3.5 text-indigo-500" />
    <span>Suggested Priority</span>
    </div>
    <TicketStatusBadge variant="priority" priority={suggestedPriority} />
    </div>
    </div>

    <div className="space-y-1.5">
    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
    Triage Reasoning & Context
    </div>
    <p className="text-xs text-foreground bg-card/80 border border-border rounded-lg p-2.5 leading-relaxed">
    {summary}
    </p>
    </div>

    <div className="space-y-1.5">
    <div className="flex items-center justify-between">
    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
    Suggested Agent Response Draft
    </span>
    <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
    Human-in-the-loop review required
    </span>
    </div>
    <div className="rounded-lg border border-indigo-500/25 bg-card p-3 text-xs text-foreground leading-relaxed whitespace-pre-line font-sans">
    {draftText}
    </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
    <div className="flex items-center gap-2">
    <Button
    size="sm"
    onClick={handleApplyDraft}
    className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
    >
    {copied ? <Check className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
    <span>{copied ? "Inserted into Composer" : "Insert Draft into Composer"}</span>
    </Button>
    <Button
    size="sm"
    variant="outline"
    onClick={handleApplyTriage}
    className="h-8 text-xs gap-1.5"
    >
    <Wand2 className="h-3.5 w-3.5 text-indigo-500" />
    <span>{triageApplied ? "Triage Applied" : "Apply Category & Priority"}</span>
    </Button>
    </div>
    <Button
    size="sm"
    variant="ghost"
    onClick={handleRegenerate}
    className="h-8 text-xs text-muted-foreground hover:text-foreground"
    >
    <RefreshCw className={`h-3.5 w-3.5 mr-1 ${currentState === "processing" ? "animate-spin" : ""}`} />
    <span>Re-run Worker</span>
    </Button>
    </div>
    </CardContent>
    </Card>
  );
}

export { AiCopilotCard };
