import { ArrowLeft, MessageSquare, Radio, Sparkles } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, useModelIndex } from "@rhino-dev/rhino-react";
import type { DatabaseJobs, Tickets } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

function ApiEventsStreamSection0() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: ticketsRes } = useModelIndex<Tickets>(
    "tickets",
    { sort: "-id", perPage: 10 },
    { enabled: isAuthenticated },
  );
  const { data: jobsRes } = useModelIndex<DatabaseJobs>(
    "database-jobs",
    { sort: "-id", perPage: 10 },
    { enabled: isAuthenticated },
  );

  const [emittedEvents, setEmittedEvents] = useState<
    Array<{ id: string; type: string; payload: string; time: string }>
  >([]);

  const events = useMemo(() => {
    const ticketRows = (ticketsRes?.data ?? []).slice(0, 3).map((t) => ({
      id: `evt_tkt_${t.id}`,
      type: t.ai_draft_status === "ready" ? "ai.draft.ready" : "ticket.status.updated",
      payload: JSON.stringify({
        ticket_id: t.id,
        status: t.status,
        ai_draft_status: t.ai_draft_status,
      }),
      time: t.last_activity_at ? String(t.last_activity_at) : "Live",
    }));
    const jobRows = (jobsRes?.data ?? []).slice(0, 2).map((j) => ({
      id: `evt_job_${j.id}`,
      type: "job.claimed",
      payload: JSON.stringify({
        job_id: j.id,
        queue: j.queue,
        attempts: j.attempts,
      }),
      time: "Active",
    }));
    return [...emittedEvents, ...ticketRows, ...jobRows];
  }, [emittedEvents, ticketsRes?.data, jobsRes?.data]);

  const handleEmitAiReady = () => {
    setEmittedEvents((prev) => [
      {
        id: `evt_${Math.floor(8822 + Math.random() * 900)}`,
        type: "ai.draft.ready",
        payload: '{"ticket_id":1,"ai_draft_status":"ready","confidence":0.96}',
        time: "Just now",
      },
      ...prev,
    ]);
  };

  const handleEmitCustomerReply = () => {
    setEmittedEvents((prev) => [
      {
        id: `evt_${Math.floor(8822 + Math.random() * 900)}`,
        type: "ticket.reply.created",
        payload: '{"ticket_id":1,"author":"Alex Rivera","visibility":"public"}',
        time: "Just now",
      },
      ...prev,
    ]);
  };
  return (
    <section className="space-y-4 w-full">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/api")}
          className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to API Console</span>
        </Button>
        <Badge variant="outline" className="font-mono text-xs bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30">
          text/event-stream • Keep-Alive
        </Badge>
      </div>

      <Card className="rounded-xl border border-border bg-card">
        <CardHeader className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="font-mono text-lg font-bold flex items-center gap-2">
              <Radio className="h-5 w-5 text-emerald-500 animate-pulse" />
              <span>GET /api/events (SSE &amp; Polling Stream)</span>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Simulate real-time events broadcast to connected Customer and Agent browsers
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={handleEmitAiReady}
              className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Emit `ai.draft.ready` Event</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleEmitCustomerReply}
              className="h-8 text-xs gap-1.5"
            >
              <MessageSquare className="h-3.5 w-3.5 text-emerald-500" />
              <span>Emit `ticket.reply.created`</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 font-mono text-xs">
                  <TableHead>Event ID</TableHead>
                  <TableHead>Channel / Type</TableHead>
                  <TableHead>JSON Frame Payload</TableHead>
                  <TableHead className="text-right">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="font-mono text-xs">
                {events.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-right text-muted-foreground">
                      No stream events recorded yet. Emit an event above or sign in to load live queue events.
                    </TableCell>
                  </TableRow>
                ) : (
                  events.map((ev) => (
                    <TableRow key={ev.id}>
                      <TableCell className="font-semibold">{ev.id}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">
                          {ev.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-indigo-600 dark:text-indigo-400">
                        {ev.payload}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {ev.time}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default function ApiEventsStream() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <ApiEventsStreamSection0 />
      </div>
    </div>
  );
}
