import { ArrowLeft, MessageSquare, Radio, Sparkles } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

function ApiEventsStreamSection0() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([
    {
      id: "evt_8821",
      type: "ai.draft.ready",
      payload: '{"ticket_id":"TKT-1042","job_id":"job_9482a","confidence":0.94}',
      time: "14s ago",
    },
    {
      id: "evt_8820",
      type: "ticket.status.updated",
      payload: '{"ticket_id":"TKT-1042","status":"in_progress","actor":"Jordan Chen"}',
      time: "1m ago",
    },
    {
      id: "evt_8819",
      type: "job.claimed",
      payload: '{"job_id":"job_9482a","worker_pid":4821,"strategy":"SKIP_LOCKED"}',
      time: "1m ago",
    },
  ]);

  const handleEmitAiReady = () => {
    setEvents((prev) => [
      {
        id: `evt_${Math.floor(8822 + Math.random() * 900)}`,
        type: "ai.draft.ready",
        payload: '{"ticket_id":"TKT-1041","job_id":"job_9481f","confidence":0.96}',
        time: "Just now",
      },
      ...prev,
    ]);
  };

  const handleEmitCustomerReply = () => {
    setEvents((prev) => [
      {
        id: `evt_${Math.floor(8822 + Math.random() * 900)}`,
        type: "ticket.reply.created",
        payload: '{"ticket_id":"TKT-1042","author":"Alex Rivera","visibility":"public"}',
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
                {events.map((ev) => (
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
                ))}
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
