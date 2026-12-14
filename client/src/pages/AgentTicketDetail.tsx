import AiCopilotCard from "../components/AiCopilotCard";
import TicketStatusBadge from "../components/TicketStatusBadge";
import { AlertCircle, ArrowLeft, CheckCircle2, Lock, MessageSquare, RefreshCw, Send, UserCheck } from "lucide-react";
import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useModelIndex, useModelShow, useModelStore, useModelUpdate, useOrganization } from "@rhino-dev/rhino-react";
import type { Tickets, TicketReplies, Categories, Agents } from "../rhino";
import { api, formatMutationError } from "../lib/api";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";

export default function AgentTicketDetail() {
  const navigate = useNavigate();
  const params = useParams();

  const rawId = params.id || "1";
  const parsedNum = Number(String(rawId).replace(/\D+/g, ""));
  const resolvedTicketId = Number.isFinite(parsedNum) && parsedNum > 0 ? parsedNum : 1;

  const {
    data: ticket,
    isLoading: ticketLoading,
    refetch: refetchTicket,
  } = useModelShow<Tickets>("tickets", resolvedTicketId);

  const {
    data: repliesRes,
    refetch: refetchReplies,
  } = useModelIndex<TicketReplies>(
    "ticket-replies",
    {
      filters: { ticket_id: resolvedTicketId },
      sort: "id",
      perPage: 100,
    },
    { enabled: Boolean(resolvedTicketId) },
  );

  const { data: categoriesRes } = useModelIndex<Categories>("categories", { perPage: 50 });
  const { data: agentsRes } = useModelIndex<Agents>("agents", { perPage: 50 });

  const updateTicket = useModelUpdate<Tickets>("tickets");
  const createReply = useModelStore<TicketReplies>("ticket-replies");

  const [isInternalNote, setIsInternalNote] = useState(false);
  const [simulatedAiState, setSimulatedAiState] = useState<string | null>(null);
  const [composerText, setComposerText] = useState("");
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const orgSlug = useOrganization();

  // Optional resolution summary dialog state (AC-7.3)
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolutionSummary, setResolutionSummary] = useState("");

  const categories = categoriesRes?.data ?? [];
  const agents = agentsRes?.data ?? [];
  const primaryAgentId = Number(agents[0]?.id || 1);

  const replies = useMemo(() => {
    const raw = repliesRes?.data ?? [];
    return raw.filter((r) => Number(r.ticket_id) === resolvedTicketId);
  }, [repliesRes?.data, resolvedTicketId]);

  const currentStatus = String(ticket?.status || "open");
  const currentPriority = String(ticket?.priority || "medium");
  const currentAgentId = ticket?.agent_id ? String(ticket.agent_id) : "unassigned";

  const categoryName = useMemo(() => {
    const found = categories.find((c) => Number(c.id) === Number(ticket?.category_id));
    return String(found?.name || ticket?.ai_suggested_category || "Technical Support");
  }, [categories, ticket?.category_id, ticket?.ai_suggested_category]);

  const assignedAgentName = useMemo(() => {
    if (!ticket?.agent_id) return "Unassigned";
    const found = agents.find((a) => Number(a.id) === Number(ticket.agent_id));
    return String(found?.name || `Agent #${ticket.agent_id}`);
  }, [agents, ticket?.agent_id]);

  const handleAssignToSelf = () => {
    setErrorMsg(null);
    updateTicket.mutate(
      {
        id: resolvedTicketId,
        data: {
          agent_id: primaryAgentId,
          status: currentStatus === "open" ? "in_progress" : currentStatus,
        },
      },
      {
        onSuccess: () => {
          setFeedbackToast("Ticket assigned to Jordan Chen (You) and status updated.");
          refetchTicket();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleReassignAgent = (val: string) => {
    setErrorMsg(null);
    const nextAgentId = val === "unassigned" ? null : Number(val);
    updateTicket.mutate(
      {
        id: resolvedTicketId,
        data: { agent_id: nextAgentId },
      },
      {
        onSuccess: () => {
          setFeedbackToast("Ticket assignment updated.");
          refetchTicket();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleStatusChange = (nextStatus: string) => {
    if (nextStatus === "resolved") {
      setResolveModalOpen(true);
      return;
    }

    setErrorMsg(null);
    const patch: Partial<Tickets> = {
      status: nextStatus,
      ...(nextStatus === "closed" ? { closed_at: new Date().toISOString() } : {}),
    };

    updateTicket.mutate(
      {
        id: resolvedTicketId,
        data: patch,
      },
      {
        onSuccess: () => {
          setFeedbackToast(`Ticket transitioned to ${nextStatus.toUpperCase()}.`);
          refetchTicket();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleConfirmResolve = () => {
    setErrorMsg(null);
    const nowIso = new Date().toISOString();
    const resolvingAgent = ticket?.agent_id ? Number(ticket.agent_id) : primaryAgentId;

    if (resolutionSummary.trim()) {
      createReply.mutate({
        ticket_id: resolvedTicketId,
        content: `Resolution Summary: ${resolutionSummary.trim()}`,
        is_internal_note: false,
      });
    }

    updateTicket.mutate(
      {
        id: resolvedTicketId,
        data: {
          status: "resolved",
          agent_id: resolvingAgent,
          resolved_at: nowIso,
        },
      },
      {
        onSuccess: () => {
          setResolveModalOpen(false);
          setResolutionSummary("");
          setFeedbackToast(`Ticket marked as RESOLVED at ${new Date(nowIso).toLocaleTimeString()}.`);
          refetchTicket();
          refetchReplies();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handlePriorityChange = (nextPriority: string) => {
    setErrorMsg(null);
    updateTicket.mutate(
      {
        id: resolvedTicketId,
        data: { priority: nextPriority },
      },
      {
        onSuccess: () => {
          setFeedbackToast(`Priority updated to ${nextPriority.toUpperCase()}.`);
          refetchTicket();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleCategoryChange = (nextCategoryId: string) => {
    setErrorMsg(null);
    const parsedCatId = Number(nextCategoryId);
    if (!Number.isFinite(parsedCatId) || parsedCatId <= 0) return;
    updateTicket.mutate(
      {
        id: resolvedTicketId,
        data: { category_id: parsedCatId },
      },
      {
        onSuccess: () => {
          const matched = categories.find((c) => Number(c.id) === parsedCatId);
          setFeedbackToast(`Category updated to ${matched?.name || nextCategoryId}.`);
          refetchTicket();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (typeof document !== "undefined" && (document.hidden || document.visibilityState === "hidden")) {
        return;
      }
      refetchTicket();
      refetchReplies();
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [refetchTicket, refetchReplies]);

  const handlePostReply = (markResolved: boolean) => {
    setErrorMsg(null);
    if (!composerText.trim()) {
      setErrorMsg("Reply content cannot be empty.");
      return;
    }

    createReply.mutate(
      {
        ticket_id: resolvedTicketId,
        content: composerText.trim(),
        is_internal_note: isInternalNote,
      },
      {
        onSuccess: () => {
          setComposerText("");
          refetchReplies();
          if (markResolved) {
            updateTicket.mutate(
              {
                id: resolvedTicketId,
                data: {
                  status: "resolved",
                  agent_id: ticket?.agent_id ? Number(ticket.agent_id) : primaryAgentId,
                  resolved_at: new Date().toISOString(),
                },
              },
              {
                onSuccess: () => {
                  setFeedbackToast("Reply posted & ticket marked as Resolved!");
                  refetchTicket();
                },
              },
            );
          } else {
            setFeedbackToast(isInternalNote ? "Internal note saved." : "Public reply posted.");
          }
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        {/* Top Triage Header */}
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
                #{resolvedTicketId}
              </span>
              <TicketStatusBadge status={currentStatus} />
              <TicketStatusBadge variant="priority" priority={currentPriority} />
            </div>

            <Badge variant="outline" className="font-mono text-xs">
              Assignee: {assignedAgentName}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              data-testid="assign-to-me-button"
              onClick={handleAssignToSelf}
              className="h-8 text-xs gap-1.5"
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Assign to Me</span>
            </Button>

            <Select value={currentAgentId} onValueChange={handleReassignAgent}>
              <SelectTrigger className="h-8 text-xs w-44" data-testid="agent-select-trigger">
                <SelectValue placeholder="Reassign Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {agents.map((a) => (
                  <SelectItem key={String(a.id)} value={String(a.id)}>
                    {String(a.name)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={currentStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="h-8 text-xs w-36" data-testid="status-select-trigger">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={currentPriority} onValueChange={handlePriorityChange}>
              <SelectTrigger className="h-8 text-xs w-32" data-testid="priority-select-trigger">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={ticket?.category_id ? String(ticket.category_id) : ""}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="h-8 text-xs w-44" data-testid="category-select-trigger">
                <SelectValue placeholder={categoryName} />
              </SelectTrigger>
              <SelectContent>
                {categories
                  .filter((c) => c.is_active !== false)
                  .map((c) => (
                    <SelectItem key={String(c.id)} value={String(c.id)}>
                      {String(c.name)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                refetchTicket();
                refetchReplies();
              }}
              className="h-8 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </section>

        {/* Lifecycle Quick-Transition Bar (AC-7.2: Open -> In Progress -> Resolved -> Closed) */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Lifecycle Transitions:</span>
            <Button
              size="sm"
              variant={currentStatus === "open" ? "default" : "outline"}
              onClick={() => handleStatusChange("open")}
              className="h-7 text-xs"
            >
              1. Open
            </Button>
            <Button
              size="sm"
              variant={currentStatus === "in_progress" ? "default" : "outline"}
              data-testid="transition-in-progress"
              onClick={() => handleStatusChange("in_progress")}
              className="h-7 text-xs"
            >
              2. In Progress
            </Button>
            <Button
              size="sm"
              variant={currentStatus === "resolved" ? "default" : "outline"}
              data-testid="transition-resolved"
              onClick={() => handleStatusChange("resolved")}
              className="h-7 text-xs"
            >
              3. Resolve...
            </Button>
            <Button
              size="sm"
              variant={currentStatus === "closed" ? "default" : "outline"}
              data-testid="transition-closed"
              onClick={() => handleStatusChange("closed")}
              className="h-7 text-xs"
            >
              4. Close Ticket
            </Button>
          </div>
          {ticket?.resolved_at && (
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              Resolved at: {new Date(String(ticket.resolved_at)).toLocaleString()}
            </span>
          )}
        </section>

        {/* Optional Resolution Summary Modal (AC-7.3) */}
        <Dialog open={resolveModalOpen} onOpenChange={setResolveModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base">Resolve Ticket #{resolvedTicketId}</DialogTitle>
              <DialogDescription className="text-xs">
                Optionally enter a resolution summary. Resolving records the resolving agent ID and resolution timestamp.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <Textarea
                rows={4}
                placeholder="Optional resolution summary (e.g., Deployed patch v2.4.1 and verified with customer)..."
                value={resolutionSummary}
                onChange={(e) => setResolutionSummary(e.target.value)}
                className="text-xs"
              />
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setResolveModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                data-testid="confirm-resolve-button"
                onClick={handleConfirmResolve}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Confirm Resolution
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
          {/* Left Column: Thread + Agent Composer */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-border bg-card">
              <CardHeader className="pb-3 border-b border-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-bold">
                      {ticketLoading ? "Loading ticket..." : String(ticket?.subject || `Ticket #${resolvedTicketId}`)}
                    </CardTitle>
                    <CardDescription className="text-xs font-mono mt-0.5">
                      Category: {categoryName} • Status: {currentStatus.toUpperCase()}
                    </CardDescription>
                  </div>
                  <TicketStatusBadge variant="priority" priority={currentPriority} />
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-4">
                {errorMsg && (
                  <Alert className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
                  </Alert>
                )}

                {feedbackToast && (
                  <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription className="text-xs">{feedbackToast}</AlertDescription>
                  </Alert>
                )}

                {/* Initial Customer Inquiry */}
                {ticket?.description && (
                  <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-xs font-semibold">AR</AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-semibold text-foreground">Customer Inquiry</span>
                        <Badge variant="outline" className="text-[11px] font-mono">
                          Initial Description
                        </Badge>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        {ticket.submitted_at ? new Date(String(ticket.submitted_at)).toLocaleString() : "Initial"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-line pl-9">
                      {String(ticket.description)}
                    </p>
                  </div>
                )}

                {replies.map((r) => {
                  const isInternal = Boolean(r.is_internal_note);
                  const isCustomer =
                    ticket?.user_id != null && Number(r.user_id) === Number(ticket.user_id) && !isInternal;
                  const msg = {
                    isInternal,
                    role: isCustomer ? "customer" : "agent",
                  };
                  return (
                    <div
                      key={String(r.id)}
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
                              {isCustomer ? "AR" : "JC"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-semibold text-foreground">
                            {isCustomer ? "Customer" : "Support Agent"}
                          </span>
                          {isInternal ? (
                            <Badge variant="outline" className="text-[11px] bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/40">
                              <Lock className="h-3 w-3 mr-1" />
                              Internal Agent Note
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[11px] font-mono">
                              {isCustomer ? "Customer Reply" : "Public Agent Reply"}
                            </Badge>
                          )}
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                          {r.submitted_at ? new Date(String(r.submitted_at)).toLocaleString() : `#${r.id}`}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-line pl-9">
                        {String(r.content)}
                      </p>
                    </div>
                  );
                })}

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
                    rows={5}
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
                      Human-in-the-loop: Review AI draft before sending
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={createReply.isPending}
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
                          disabled={createReply.isPending || updateTicket.isPending}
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
                {(["ready", "processing", "failed"] as const).map((st) => {
                  const activeAiState = simulatedAiState || String(ticket?.ai_draft_status || "ready");
                  return (
                    <Button
                      key={st}
                      size="sm"
                      variant={activeAiState === st ? "default" : "outline"}
                      onClick={() => setSimulatedAiState(st)}
                      className="h-6 text-[11px] px-2 font-mono"
                    >
                      {st}
                    </Button>
                  );
                })}
              </div>
            </div>

            <AiCopilotCard
              key={simulatedAiState || String(ticket?.ai_draft_status || "ready")}
              jobId={`job_tkt_${resolvedTicketId}`}
              aiState={(simulatedAiState || String(ticket?.ai_draft_status || "ready")) as any}
              confidence={ticket?.ai_confidence ? Math.round(Number(ticket.ai_confidence) * 100) : 94}
              suggestedCategory={String(ticket?.ai_suggested_category || categoryName)}
              suggestedPriority={currentPriority}
              summary={
                ticket?.ai_category_reasoning
                  ? String(ticket.ai_category_reasoning)
                  : undefined
              }
              draftReply={
                ticket?.ai_draft_content
                  ? String(ticket.ai_draft_content)
                  : undefined
              }
              onInsertDraft={(draft) => {
                setIsInternalNote(false);
                setComposerText(
                  ticket?.ai_draft_content ? String(ticket.ai_draft_content) : draft,
                );
              }}
              onApplyTriage={async (_cat, pri) => {
                if (orgSlug) {
                  try {
                    await api.post(`/${orgSlug}/tickets/${resolvedTicketId}/ai/apply-category`, {});
                  } catch {
                    // fallback to direct ticket update
                  }
                }
                handlePriorityChange(pri);
              }}
              onRegenerate={async () => {
                if (orgSlug) {
                  await api.post(`/${orgSlug}/tickets/${resolvedTicketId}/ai/retry`, {});
                  await refetchTicket();
                }
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
