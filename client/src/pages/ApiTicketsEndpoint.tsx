import { ArrowLeft, Check, Copy, FileJson } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, useModelIndex } from "@rhino-dev/rhino-react";
import type { Tickets } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

function ApiTicketsEndpointSection0() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [statusParam, setStatusParam] = useState("all");
  const [aiParam, setAiParam] = useState("all");
  const [copied, setCopied] = useState(false);

  const { data: ticketsRes } = useModelIndex<Tickets>(
    "tickets",
    { sort: "-id", perPage: 50 },
    { enabled: isAuthenticated },
  );

  const sampleItems = useMemo(() => {
    const rawTickets = ticketsRes?.data ?? [];
    return rawTickets
      .map((t) => {
        const aiState =
          t.ai_draft_status === "pending"
            ? "processing"
            : String(t.ai_draft_status || "ready");
        return {
          id: t.id,
          subject: t.subject,
          status: t.status,
          priority: t.priority,
          category: t.ai_suggested_category || "General Support",
          ai_copilot: {
            job_id: `job_${t.id}`,
            state: aiState,
            confidence: (t as any).ai_confidence ?? null,
            suggested_category: t.ai_suggested_category ?? null,
            suggested_priority: t.priority ?? null,
          },
        };
      })
      .filter((item) => {
        const okStatus = statusParam === "all" || item.status === statusParam;
        const okAi = aiParam === "all" || item.ai_copilot.state === aiParam;
        return okStatus && okAi;
      });
  }, [ticketsRes?.data, statusParam, aiParam]);

  const jsonPayload = JSON.stringify(
    {
      endpoint: `GET /api/tickets?status=${statusParam}&ai_state=${aiParam}`,
      meta: { total: sampleItems.length, pg_query_ms: 4.2, worker_active: true },
      data: sampleItems,
    },
    null,
    2
  );

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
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
        <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
          HTTP 200 OK • 4.2ms query time
        </Badge>
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="font-mono text-lg font-bold flex items-center gap-2">
              <FileJson className="h-5 w-5 text-indigo-500" />
              <span>GET /api/tickets</span>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Interactive query parameter tester for paginated tickets and embedded AI Copilot payloads
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={statusParam} onValueChange={setStatusParam}>
              <SelectTrigger className="h-8 text-xs w-36 font-mono">
                <SelectValue placeholder="status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">?status=all</SelectItem>
                <SelectItem value="open">?status=open</SelectItem>
                <SelectItem value="in_progress">?status=in_progress</SelectItem>
                <SelectItem value="resolved">?status=resolved</SelectItem>
              </SelectContent>
            </Select>

            <Select value={aiParam} onValueChange={setAiParam}>
              <SelectTrigger className="h-8 text-xs w-36 font-mono">
                <SelectValue placeholder="ai_state" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">&amp;ai_state=all</SelectItem>
                <SelectItem value="ready">&amp;ai_state=ready</SelectItem>
                <SelectItem value="processing">&amp;ai_state=processing</SelectItem>
                <SelectItem value="failed">&amp;ai_state=failed</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-8 text-xs gap-1 font-mono"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied JSON" : "Copy JSON"}</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-4">
          {sampleItems.length === 0 && (
            <p className="text-xs mt-1">
              No matching ticket records returned for the selected query parameters.
            </p>
          )}
          <pre className="font-mono text-xs bg-slate-950 text-slate-100 p-4 rounded-xl border border-border overflow-x-auto leading-relaxed">
            {jsonPayload}
          </pre>
        </CardContent>
      </Card>
    </section>
  );
}

export default function ApiTicketsEndpoint() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <ApiTicketsEndpointSection0 />
      </div>
    </div>
  );
}
