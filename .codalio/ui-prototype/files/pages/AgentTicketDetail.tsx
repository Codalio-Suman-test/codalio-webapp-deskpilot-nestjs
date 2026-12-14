import AiCopilotCard from "../components/AiCopilotCard";
import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowLeft, CheckCircle2, Lock, MessageSquare, RefreshCw, Send, Sparkles, UserCheck } from "lucide-react";
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";

function AgentTicketDetailSection0() {
  const navigate = useNavigate();
  const params = useParams();
  const ticketId = params.id || "TKT-1042";
  const [status, setStatus] = useState("in_progress");
  const [priority, setPriority] = useState("high");
  const [assignee, setAssignee] = useState("Jordan Chen (You)");
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card w-full">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/agent/tickets")}
          className="h-8 text-xs gap-1 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Inbox Queue</span>
        </Button>

        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
            #{ticketId}
          </span>
          <TicketStatusBadge status={status} />
          <TicketStatusBadge variant="priority" priority={priority} />
        </div>

        <Badge variant="outline" className="font-mono text-xs">
          Assignee: {assignee}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAssignee("Jordan Chen (You)")}
          className="h-8 text-xs gap-1.5"
        >
          <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>{assignee.includes("You") ? "Assigned to You" : "Claim (Cmd+Shift+A)"}</span>
        </Button>

        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-8 text-xs w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger className="h-8 text-xs w-32">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}

function AgentTicketDetailSection1() {
  const [category, setCategory] = useState("Billing & Webhooks");
  const [priority, setPriority] = useState("high");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [simulatedAiState, setSimulatedAiState] = useState("ready");
  const [resolvedToast, setResolvedToast] = useState("");
  const [composerText, setComposerText] = useState("");
  const [thread, setThread] = useState([
    {
      id: "t1",
      author: "Alex Rivera",
      initials: "AR",
      role: "customer",
      isInternal: false,
      time: "14 mins ago",
      body: "We upgraded our workspace to Enterprise Annual this morning. Since 10:02 AM UTC, our billing receiver has received duplicate `invoice_paid` webhook deliveries within 200ms of each other. Request ID: req_99281a.",
    },
    {
      id: "t2",
      author: "Jordan Chen",
      initials: "JC",
      role: "agent",
      isInternal: true,
      time: "10 mins ago",
      body: "Checked pg_webhook_deliveries table for org_acme_01. Confirmed v2.4 retry worker fired twice because customer endpoint took 3,120ms before returning 200 OK.",
    },
  ]);

  const handlePostReply = (markResolved: boolean) => {
    if (!composerText.trim()) return;
    setThread((prev) => [
      ...prev,
      {
        id: `t_${Date.now()}`,
        author: "Jordan Chen",
        initials: "JC",
        role: "agent",
        isInternal: isInternalNote,
        time: "Just now",
        body: composerText,
      },
    ]);
    setComposerText("");
    if (markResolved) {
      setResolvedToast("Reply posted & ticket marked as Resolved!");
    } else {
      setResolvedToast(isInternalNote ? "Internal note saved." : "Public reply posted.");
    }
  };
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
      {/* Left Column: Thread + Agent Composer */}
      <div className="lg:col-span-7 space-y-6">
        <Card className="border-border bg-card">
          <CardHeader className="pb-3 border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold">
                  Duplicate invoice_paid webhook events after Enterprise upgrade
                </CardTitle>
                <CardDescription className="text-xs font-mono mt-0.5">
                  Requester: Alex Rivera (alex.rivera@acme.io) • Category: {category}
                </CardDescription>
              </div>
              <TicketStatusBadge variant="priority" priority={priority} />
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            {thread.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  msg.isInternal
                    ? "border-amber-500/40 bg-amber-500/10"
                    : msg.role === "agent"
                    ? "border-indigo-500/30 bg-indigo-500/5"
                    : "border-border bg-muted/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs font-semibold">
                        {msg.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-semibold text-foreground">{msg.author}</span>
                    {msg.isInternal ? (
                      <Badge variant="outline" className="text-[11px] bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/40">
                        <Lock className="h-3 w-3 mr-1" />
                        Internal Agent Note
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[11px] font-mono">
                        {msg.role === "agent" ? "Public Agent Reply" : "Customer"}
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{msg.time}</span>
                </div>
                <p className="text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-line pl-9">
                  {msg.body}
                </p>
              </div>
            ))}

            {/* Agent Composer */}
            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={!isInternalNote ? "default" : "outline"}
                    onClick={() => setIsInternalNote(false)}
                    className="h-7 text-xs gap-1"
                  >
                    <MessageSquare className="h-3 w-3" />
                    <span>Public Reply</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={isInternalNote ? "default" : "outline"}
                    onClick={() => setIsInternalNote(true)}
                    className={`h-7 text-xs gap-1 ${
                      isInternalNote ? "bg-amber-600 hover:bg-amber-700 text-white" : ""
                    }`}
                  >
                    <Lock className="h-3 w-3" />
                    <span>Internal Note (Hidden from Customer)</span>
                  </Button>
                </div>
                <span className="font-mono text-xs text-muted-foreground hidden sm:inline">
                  Cmd+Enter to Send &amp; Resolve
                </span>
              </div>

              <Textarea
                rows={6}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                placeholder={
                  isInternalNote
                    ? "Add an internal engineering note visible only to agents..."
                    : "Type your reply or click 'Insert Draft into Composer' from the AI Copilot panel..."
                }
                className={`text-xs ${
                  isInternalNote ? "border-amber-500/50 bg-amber-500/5" : ""
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {resolvedToast || "Human-in-the-loop: Review AI draft before sending"}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handlePostReply(false)}
                    className="h-8 text-xs gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isInternalNote ? "Save Internal Note" : "Send Reply"}</span>
                  </Button>
                  {!isInternalNote && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handlePostReply(true)}
                      className="h-8 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Send &amp; Mark Resolved</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Sticky AI Copilot Drawer */}
      <div className="lg:col-span-5 sticky top-20 space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs">
          <span className="font-medium text-muted-foreground">Simulate Worker State:</span>
          <div className="flex items-center gap-1">
            {(["ready", "processing", "failed"] as const).map((st) => (
              <Button
                key={st}
                size="sm"
                variant={simulatedAiState === st ? "default" : "outline"}
                onClick={() => setSimulatedAiState(st)}
                className="h-6 text-[11px] px-2 font-mono"
              >
                {st}
              </Button>
            ))}
          </div>
        </div>

        <AiCopilotCard
          key={simulatedAiState}
          jobId="job_9482a"
          aiState={simulatedAiState}
          confidence={94}
          suggestedCategory="Billing & Webhooks"
          suggestedPriority="high"
          onInsertDraft={(draft) => {
            setIsInternalNote(false);
            setComposerText(draft);
          }}
          onApplyTriage={(cat, pri) => {
            setCategory(cat);
            setPriority(pri);
            setResolvedToast(`Applied AI Triage: ${cat} (${pri})`);
          }}
        />
      </div>
    </section>
  );
}

export default function AgentTicketDetail() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <AgentTicketDetailSection0 />
        <AgentTicketDetailSection1 />
      </div>
    </div>
  );
}
