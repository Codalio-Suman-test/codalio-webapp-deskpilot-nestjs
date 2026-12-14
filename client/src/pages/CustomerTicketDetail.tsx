import TicketStatusBadge from "../components/TicketStatusBadge";
import { AlertCircle, ArrowLeft, CheckCircle2, Info, PlusCircle, RefreshCw, Send, ShieldCheck } from "lucide-react";
import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useModelIndex, useModelShow, useModelStore } from "@rhino-dev/rhino-react";
import type { Tickets, TicketReplies, Categories, Agents } from "../rhino";
import { formatMutationError } from "../lib/api";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";

export default function CustomerTicketDetail() {
  const navigate = useNavigate();
  const params = useParams();

  // Resolve numeric ticket ID even if a legacy string like "TKT-1042" was passed
  const rawId = params.id || "1";
  const parsedNum = Number(String(rawId).replace(/\D+/g, ""));
  const resolvedTicketId = Number.isFinite(parsedNum) && parsedNum > 0 ? parsedNum : 1;

  const { data: ticket, isLoading: ticketLoading, refetch: refetchTicket } = useModelShow<Tickets>(
    "tickets",
    resolvedTicketId,
  );

  const {
    data: repliesRes,
    isLoading: repliesLoading,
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

  const createReply = useModelStore<TicketReplies>("ticket-replies");

  const [replyInput, setReplyInput] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySuccess, setReplySuccess] = useState<string | null>(null);

  // Filter out internal agent notes defensively (AC-4.4)
  const replies = useMemo(() => {
    const raw = repliesRes?.data ?? [];
    return raw.filter((r) => !r.is_internal_note && Number(r.ticket_id) === resolvedTicketId);
  }, [repliesRes?.data, resolvedTicketId]);

  const categoryName = useMemo(() => {
    if (!ticket) return "Technical Support";
    const found = (categoriesRes?.data ?? []).find((c) => Number(c.id) === Number(ticket.category_id));
    return String(found?.name || ticket.ai_suggested_category || "Technical Support");
  }, [ticket, categoriesRes?.data]);

  const assignedAgentName = useMemo(() => {
    if (!ticket?.agent_id) return "Unassigned (In Triage Queue)";
    const found = (agentsRes?.data ?? []).find((a) => Number(a.id) === Number(ticket.agent_id));
    return String(found?.name || `Agent #${ticket.agent_id}`);
  }, [ticket?.agent_id, agentsRes?.data]);

  const currentStatus = String(ticket?.status || "open");
  const isResolvedOrClosed = currentStatus === "resolved" || currentStatus === "closed";

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (typeof document !== "undefined" && (document.hidden || document.visibilityState === "hidden")) {
        return;
      }
      refetchTicket();
      refetchReplies();
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [refetchTicket, refetchReplies]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    setReplyError(null);
    setReplySuccess(null);

    if (!replyInput.trim()) {
      setReplyError("Reply message cannot be empty. Please enter a follow-up message.");
      return;
    }

    createReply.mutate(
      {
        ticket_id: resolvedTicketId,
        content: replyInput.trim(),
      },
      {
        onSuccess: () => {
          setReplyInput("");
          setReplySuccess(
            isResolvedOrClosed
              ? `Reply recorded on ${currentStatus.toUpperCase()} ticket. Ticket status remains ${currentStatus.toUpperCase()}.`
              : "Follow-up reply posted to conversation thread.",
          );
          refetchReplies();
          refetchTicket();
        },
        onError: (err: any) => {
          const formatted = formatMutationError(err, "Unable to submit reply");
          setReplyError(formatted.summary);
        },
      },
    );
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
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
                #{resolvedTicketId}
              </span>
              <TicketStatusBadge status={currentStatus} />
              <TicketStatusBadge variant="priority" priority={String(ticket?.priority || "medium")} />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-foreground">
              {ticketLoading ? "Loading ticket details..." : String(ticket?.subject || `Ticket #${resolvedTicketId}`)}
            </h1>
            <p className="text-xs text-muted-foreground font-mono">
              Assigned to: {assignedAgentName} • Category: {categoryName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                refetchTicket();
                refetchReplies();
              }}
              className="h-8 text-xs gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
              <span>Refresh Thread</span>
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          <div className="lg:col-span-2 space-y-4">
            <Card className="border-border bg-card">
              <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Conversation Timeline
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Chronological customer &amp; support engineer thread (internal agent private notes are never shown)
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    refetchTicket();
                    refetchReplies();
                  }}
                  className="h-7 text-xs"
                >
                  Sync Timeline
                </Button>
              </CardHeader>

              <CardContent className="p-5 space-y-4">
                {/* Original ticket description */}
                {ticket?.description && (
                  <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-xs font-semibold bg-secondary text-secondary-foreground">
                            AR
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <span className="text-xs font-semibold text-foreground">Original Inquiry</span>
                          <Badge variant="outline" className="ml-2 text-[11px] font-mono">
                            Customer Ticket Submission
                          </Badge>
                        </div>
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

                {repliesLoading ? (
                  <div className="py-4 text-xs text-muted-foreground font-mono">
                    Loading conversation messages...
                  </div>
                ) : (
                  replies.map((r) => {
                    const isCustomerReply =
                      ticket?.user_id != null && Number(r.user_id) === Number(ticket.user_id);
                    const m = { role: isCustomerReply ? "customer" : "agent" };
                    return (
                      <div
                        key={String(r.id)}
                        data-testid={`ticket-reply-${r.id}`}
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
                                {isCustomerReply ? "AR" : "DP"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="text-xs font-semibold text-foreground">
                                {isCustomerReply ? "Alex Rivera (You)" : "DeskPilot Support Engineer"}
                              </span>
                              <Badge variant="outline" className="ml-2 text-[11px] font-mono">
                                {isCustomerReply ? "Customer" : "Support Agent"}
                              </Badge>
                            </div>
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
                  })
                )}

                <div className="mt-6 pt-6 border-t border-border space-y-3">
                  {isResolvedOrClosed && (
                    <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                      <Info className="h-4 w-4" />
                      <AlertTitle className="text-xs font-semibold">
                        Ticket Status is {currentStatus.toUpperCase()} — Reply-Only Mode Active
                      </AlertTitle>
                      <AlertDescription className="text-xs mt-1 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          You can still submit follow-up replies below at any time. Submitting a follow-up reply records your message in the conversation thread without changing or reopening the ticket status.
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
                  )}

                  {replyError && (
                    <Alert
                      data-testid="reply-validation-alert"
                      className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-xs font-medium">{replyError}</AlertDescription>
                    </Alert>
                  )}

                  {replySuccess && (
                    <Alert
                      data-testid="reply-success-alert"
                      className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription className="text-xs font-medium">{replySuccess}</AlertDescription>
                    </Alert>
                  )}

                  <form onSubmit={handleSendReply} noValidate className="space-y-3">
                    <label htmlFor="customer-reply-input" className="block text-xs font-semibold text-foreground">
                      Add a Follow-Up Reply
                    </label>
                    <Textarea
                      id="customer-reply-input"
                      rows={4}
                      placeholder="Type your follow-up message or additional context here..."
                      value={replyInput}
                      onChange={(e) => setReplyInput(e.target.value)}
                      className="text-xs"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground font-mono">
                        {isResolvedOrClosed
                          ? `Status remains ${currentStatus.toUpperCase()} after posting`
                          : "Appends directly to conversation thread"}
                      </span>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={createReply.isPending}
                        data-testid="post-customer-reply-button"
                        className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{createReply.isPending ? "Sending..." : "Post Customer Reply"}</span>
                      </Button>
                    </div>
                  </form>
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
                  <span className="text-muted-foreground">Ticket ID</span>
                  <span className="font-mono font-semibold">#{resolvedTicketId}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Status</span>
                  <TicketStatusBadge status={currentStatus} />
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Assigned Engineer</span>
                  <span className="font-medium">{assignedAgentName}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Category</span>
                  <Badge variant="secondary" className="text-xs">{categoryName}</Badge>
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
      </div>
    </div>
  );
}
