import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowLeft, CheckCircle2, Headset, Lock, PlusCircle, RefreshCw, Send, ShieldCheck } from "lucide-react";
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";

function CustomerTicketDetailSection0() {
  const navigate = useNavigate();
  const params = useParams();
  const ticketId = params.id || "TKT-1042";
  const [currentStatus, setCurrentStatus] = useState("in_progress");
  return (
    <section className="p-5 rounded-xl border border-border bg-card flex flex-wrap items-center justify-between gap-4 w-full">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => navigate("/portal")}
            className="inline-flex items-center gap-1 hover:text-foreground font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>My Tickets</span>
          </button>
          <span>/</span>
          <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
            #{ticketId}
          </span>
          <TicketStatusBadge status={currentStatus} />
          <TicketStatusBadge variant="priority" priority="high" />
        </div>
        <h1 className="text-lg sm:text-xl font-bold text-foreground">
          Duplicate invoice_paid webhook events after Enterprise upgrade
        </h1>
        <p className="text-xs text-muted-foreground font-mono">
          Submitted by Alex Rivera (Acme Corp) • Assigned to Jordan Chen • Category: Billing &amp; Webhooks
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setCurrentStatus((prev) => (prev === "in_progress" ? "resolved" : "in_progress"))
          }
          className="h-8 text-xs gap-1.5"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          <span>
            {currentStatus === "resolved" ? "Reopen Ticket" : "Mark Resolved"}
          </span>
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => navigate(`/agent/tickets/${ticketId}`)}
          className="h-8 text-xs gap-1.5"
        >
          <Headset className="h-3.5 w-3.5 text-indigo-500" />
          <span>Inspect in Agent Workspace →</span>
        </Button>
      </div>
    </section>
  );
}

function CustomerTicketDetailSection1() {
  const navigate = useNavigate();
  const [isFinalized, setIsFinalized] = useState(false);
  const [replyInput, setReplyInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "m1",
      author: "Alex Rivera",
      initials: "AR",
      role: "customer",
      badge: "Customer • Acme Corp",
      time: "Today, 10:14 AM",
      body: "Hi team — we upgraded our workspace to Enterprise Annual this morning. Since 10:02 AM UTC, our billing receiver has received duplicate `invoice_paid` webhook deliveries within 200ms of each other. Can you check if retry deduplication is enabled?",
    },
    {
      id: "m2",
      author: "Jordan Chen",
      initials: "JC",
      role: "agent",
      badge: "DeskPilot Support Engineer",
      time: "Today, 10:18 AM",
      body: "Hi Alex,\n\nThanks for flagging the duplicate invoice_paid webhook events. I inspected your workspace logs and confirmed that our v2.4 retry policy triggered a duplicate delivery when your endpoint took >3000ms to respond.\n\nI have reset your webhook circuit breaker and enabled strict idempotency header deduplication on your account. Could you confirm if events are arriving cleanly now?",
    },
  ]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m_${Date.now()}`,
        author: "Alex Rivera",
        initials: "AR",
        role: "customer",
        badge: "Customer • Acme Corp",
        time: "Just now",
        body: replyInput,
      },
    ]);
    setReplyInput("");
  };
  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                Conversation Timeline
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Real-time customer &amp; support engineer thread (internal agent notes are hidden from customer view)
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFinalized(!isFinalized)}
              className="h-7 text-xs"
            >
              {isFinalized ? "Unlock Thread (Set In Progress)" : "Simulate Resolved Lock"}
            </Button>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  m.role === "agent"
                    ? "border-indigo-500/30 bg-indigo-500/5"
                    : "border-border bg-muted/20"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs font-semibold bg-secondary text-secondary-foreground">
                        {m.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <span className="text-xs font-semibold text-foreground">{m.author}</span>
                      <Badge variant="outline" className="ml-2 text-[11px] font-mono">
                        {m.badge}
                      </Badge>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{m.time}</span>
                </div>
                <p className="text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-line pl-9">
                  {m.body}
                </p>
              </div>
            ))}

            <div className="mt-6 pt-6 border-t border-border">
              {isFinalized ? (
                <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                  <Lock className="h-4 w-4" />
                  <AlertTitle className="text-xs font-semibold">
                    Ticket Finalized (Read-Only Thread)
                  </AlertTitle>
                  <AlertDescription className="text-xs mt-1 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      This ticket has been marked as finalized. Reply thread is now read-only. If you need further assistance, please open a new ticket.
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate("/portal/tickets/new")}
                      className="h-7 text-xs gap-1"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>Open New Ticket</span>
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : (
                <form onSubmit={handleSendReply} className="space-y-3">
                  <label className="block text-xs font-semibold text-foreground">
                    Add a Reply to Support Engineer
                  </label>
                  <Textarea
                    rows={4}
                    placeholder="Type your update or paste log output here..."
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    className="text-xs"
                    required
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-mono">
                      Triggers background SSE update for assigned agent
                    </span>
                    <Button
                      type="submit"
                      size="sm"
                      className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Post Customer Reply</span>
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Ticket Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-border">
              <span className="text-muted-foreground">Requester</span>
              <span className="font-medium">Alex Rivera</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-border">
              <span className="text-muted-foreground">Assigned Engineer</span>
              <span className="font-medium">Jordan Chen</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-border">
              <span className="text-muted-foreground">Category</span>
              <Badge variant="secondary" className="text-xs">Billing &amp; Webhooks</Badge>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-muted-foreground">SLA First Response</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">Met (3m 42s)</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-muted/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Customer Privacy Isolation</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground leading-relaxed">
            Internal team notes and raw AI Copilot triage reasoning are never exposed on this customer-facing endpoint.
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default function CustomerTicketDetail() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <CustomerTicketDetailSection0 />
        <CustomerTicketDetailSection1 />
      </div>
    </div>
  );
}
