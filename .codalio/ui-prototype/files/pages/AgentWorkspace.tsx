import AiCopilotCard from "../components/AiCopilotCard";
import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock, Headset, Keyboard, Sparkles, UserPlus } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

function AgentWorkspaceSection0() {
  const navigate = useNavigate();
  return (
    <section className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-indigo-600 text-white hover:bg-indigo-600 font-mono text-xs">
              <Headset className="h-3 w-3 mr-1" />
              Agent Shift Active • Jordan Chen
            </Badge>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Keyboard className="h-3.5 w-3.5 text-indigo-500" />
              <span className="font-mono bg-muted px-1.5 py-0.5 rounded">J / K</span>
              <span>Navigate</span>
              <span className="font-mono bg-muted px-1.5 py-0.5 rounded">Cmd+Shift+A</span>
              <span>Claim</span>
              <span className="font-mono bg-muted px-1.5 py-0.5 rounded">Cmd+Enter</span>
              <span>Send &amp; Resolve</span>
            </div>
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Agent Shift Metrics &amp; Keyboard Triage Command
          </h1>
        </div>

        <Button
          size="sm"
          onClick={() => navigate("/agent/tickets")}
          className="h-9 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <span>Open Full Inbox Queue</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Assigned to Jordan Chen
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono">7 Tickets</span>
            <Badge variant="outline" className="text-xs font-mono text-amber-600 dark:text-amber-400">
              2 Urgent
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-indigo-500/30 bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
              <span>AI Copilot Drafts Ready</span>
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
              6 Ready
            </span>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
              94% avg conf
            </span>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
              <span>Shift Median Resolution</span>
              <Clock className="h-3.5 w-3.5 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono">11m 04s</span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400">-42% w/ AI</span>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
              <span>Resolved Today</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono">19 Tickets</span>
            <span className="text-xs font-mono text-muted-foreground">CSAT 98.4%</span>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function AgentWorkspaceSection1() {
  const navigate = useNavigate();
  const [onlyAiReady, setOnlyAiReady] = useState(false);
  const [feed, setFeed] = useState([
    {
      id: "TKT-1042",
      subject: "Duplicate invoice_paid webhook events after Enterprise upgrade",
      customer: "Alex Rivera (Acme Corp)",
      priority: "high",
      aiState: "ready",
      assignee: "Jordan Chen",
    },
    {
      id: "TKT-1043",
      subject: "Production rate limit 429 burst on /v2/events ingestion",
      customer: "Elena Rostova (FinCore)",
      priority: "urgent",
      aiState: "ready",
      assignee: "Unassigned",
    },
    {
      id: "TKT-1041",
      subject: "SAML 2.0 assertion signature validation error after cert rotation",
      customer: "Marcus Vance (CloudScale)",
      priority: "high",
      aiState: "processing",
      assignee: "Unassigned",
    },
    {
      id: "TKT-1039",
      subject: "Requesting custom retention window for EU GDPR workspace",
      customer: "Sophie Laurent (EuroTech)",
      priority: "medium",
      aiState: "ready",
      assignee: "Jordan Chen",
    },
  ]);

  const handleQuickClaim = (id: string) => {
    setFeed((prev) =>
      prev.map((t) => (t.id === id ? { ...t, assignee: "Jordan Chen" } : t))
    );
  };

  const visibleFeed = onlyAiReady ? feed.filter((t) => t.aiState === "ready") : feed;
  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
      <Card className="lg:col-span-2 border-border bg-card">
        <CardHeader className="pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold">
              Urgent Triage Feed &amp; AI Draft Ready Queue
            </CardTitle>
            <CardDescription className="text-xs">
              One-click claim unassigned tickets or jump directly into split-pane AI Copilot review
            </CardDescription>
          </div>
          <Button
            variant={onlyAiReady ? "default" : "outline"}
            size="sm"
            onClick={() => setOnlyAiReady(!onlyAiReady)}
            className="h-8 text-xs gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{onlyAiReady ? "Showing AI Ready Only" : "Filter AI Draft Ready"}</span>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="font-mono text-xs">ID</TableHead>
                  <TableHead className="text-xs">Subject &amp; Customer</TableHead>
                  <TableHead className="text-xs">Priority</TableHead>
                  <TableHead className="text-xs">AI Copilot</TableHead>
                  <TableHead className="text-right text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleFeed.map((t) => (
                  <TableRow
                    key={t.id}
                    onClick={() => navigate(`/agent/tickets/${t.id}`)}
                    className="cursor-pointer hover:bg-muted/40"
                  >
                    <TableCell className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {t.id}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs sm:text-sm font-medium text-foreground">{t.subject}</div>
                      <div className="text-xs text-muted-foreground font-mono">
                        {t.customer} • Assignee: {t.assignee}
                      </div>
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge variant="priority" priority={t.priority} />
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge variant="ai" aiState={t.aiState} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {t.assignee === "Unassigned" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickClaim(t.id);
                            }}
                            className="h-7 text-xs gap-1"
                          >
                            <UserPlus className="h-3 w-3" />
                            <span>Claim</span>
                          </Button>
                        ) : (
                          <Badge variant="secondary" className="text-[11px]">
                            <Check className="h-3 w-3 mr-1 text-emerald-500" />
                            Claimed
                          </Badge>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/agent/tickets/${t.id}`);
                          }}
                          className="h-7 text-xs gap-1"
                        >
                          <span>Triage</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <AiCopilotCard
          jobId="job_9482a"
          aiState="ready"
          confidence={94}
          suggestedCategory="Billing & Webhooks"
          suggestedPriority="high"
          onInsertDraft={() => navigate("/agent/tickets/TKT-1042")}
        />
      </div>
    </section>
  );
}

export default function AgentWorkspace() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <AgentWorkspaceSection0 />
        <AgentWorkspaceSection1 />
      </div>
    </div>
  );
}
