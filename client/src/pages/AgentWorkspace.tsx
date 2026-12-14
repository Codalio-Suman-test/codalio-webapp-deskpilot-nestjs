import AiCopilotCard from "../components/AiCopilotCard";
import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock, Headset, Keyboard, Sparkles, UserPlus } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useModelIndex, useModelUpdate } from "@rhino-dev/rhino-react";
import type { Tickets, Agents } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

export default function AgentWorkspace() {
  const navigate = useNavigate();
  const [onlyAiReady, setOnlyAiReady] = useState(false);

  const { data: ticketsRes, isLoading, refetch } = useModelIndex<Tickets>("tickets", {
    sort: "-id",
    perPage: 50,
  });
  const { data: agentsRes } = useModelIndex<Agents>("agents", { perPage: 50 });
  const updateTicket = useModelUpdate<Tickets>("tickets");

  const tickets = ticketsRes?.data ?? [];
  const agents = agentsRes?.data ?? [];
  const defaultAgentId = Number(agents[0]?.id || 1);

  const agentNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of agents) {
      map[String(a.id)] = String(a.name);
    }
    return map;
  }, [agents]);

  const visibleFeed = useMemo(() => {
    return onlyAiReady
      ? tickets.filter((t) => String(t.ai_draft_status) === "ready")
      : tickets;
  }, [tickets, onlyAiReady]);

  const handleQuickClaim = (ticketId: number | string) => {
    updateTicket.mutate(
      {
        id: ticketId,
        data: { agent_id: defaultAgentId, status: "in_progress" },
      },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  const assignedCount = tickets.filter((t) => t.agent_id != null).length;
  const readyCount = tickets.filter((t) => t.ai_draft_status === "ready").length;
  const resolvedCount = tickets.filter((t) => t.status === "resolved" || t.status === "closed").length;

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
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
                  Assigned Tickets
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono">{assignedCount} Tickets</span>
                <Badge variant="outline" className="text-xs font-mono text-amber-600 dark:text-amber-400">
                  {tickets.filter((t) => t.priority === "urgent").length} Urgent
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
                  {readyCount} Ready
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
                  <span>Resolved / Closed</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono">{resolvedCount} Tickets</span>
                <span className="text-xs font-mono text-muted-foreground">CSAT 98.4%</span>
              </CardContent>
            </Card>
          </div>
        </section>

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
                      <TableHead className="text-xs">Subject &amp; Assignee</TableHead>
                      <TableHead className="text-xs">Priority</TableHead>
                      <TableHead className="text-xs">AI Copilot</TableHead>
                      <TableHead className="text-right text-xs">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-xs text-muted-foreground font-mono">
                          Loading tickets...
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleFeed.map((t) => {
                        const assigneeName = t.agent_id
                          ? agentNameById[String(t.agent_id)] || `Agent #${t.agent_id}`
                          : "Unassigned";
                        return (
                          <TableRow
                            key={String(t.id)}
                            onClick={() => navigate(`/agent/tickets/${t.id}`)}
                            className="cursor-pointer hover:bg-muted/40"
                          >
                            <TableCell className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                              #{String(t.id)}
                            </TableCell>
                            <TableCell>
                              <div className="text-xs sm:text-sm font-medium text-foreground">{String(t.subject)}</div>
                              <div className="text-xs text-muted-foreground font-mono">
                                Status: {String(t.status)} • Assignee: {assigneeName}
                              </div>
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge variant="priority" priority={String(t.priority || "medium")} />
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge variant="ai" aiState={String(t.ai_draft_status || "pending")} />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {!t.agent_id ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleQuickClaim(Number(t.id));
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
                        );
                      })
                    )}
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
              suggestedCategory="Technical Support"
              suggestedPriority="high"
              onInsertDraft={() => navigate(`/agent/tickets/${tickets[0]?.id || 1}`)}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
