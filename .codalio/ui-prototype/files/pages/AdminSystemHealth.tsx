import TicketStatusBadge from "../components/TicketStatusBadge";
import { AlertTriangle, CheckCircle2, Cpu, Database, Play, RefreshCw, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

function AdminSystemHealthSection0() {
  const [liveLlmMode, setLiveLlmMode] = useState(false);
  const [lastHeartbeat, setLastHeartbeat] = useState("1.2s ago");
  return (
    <section className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Database className="h-5 w-5 text-indigo-500" />
            <span>Single-PostgreSQL &amp; Queue Worker Diagnostics</span>
          </h1>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">
            Engine: PostgreSQL 16 (Relational Store + ACID `FOR UPDATE SKIP LOCKED` Job Queue)
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-3 py-2">
          <div className="text-xs">
            <Label htmlFor="ai-mode-switch" className="font-semibold text-foreground cursor-pointer">
              {liveLlmMode ? "Live OpenAI / Anthropic Key Mode" : "Deterministic Mock AI Fallback (Zero-Key Ready)"}
            </Label>
            <span className="block text-[11px] text-muted-foreground">
              Toggle AI worker execution driver
            </span>
          </div>
          <Switch
            id="ai-mode-switch"
            checked={liveLlmMode}
            onCheckedChange={setLiveLlmMode}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">PostgreSQL 16 Primary</CardTitle>
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-mono text-xs">
                Connected (0.8ms)
              </Badge>
            </div>
            <CardDescription className="text-xs font-mono">
              Pool: 12 / 100 active connections
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={12} className="h-1.5" />
            <div className="text-xs text-muted-foreground font-mono">
              Tables: users, tickets, ticket_replies, jobs, failed_jobs
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Queue Worker Heartbeat</CardTitle>
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-mono text-xs">
                PID #4821 Active
              </Badge>
            </div>
            <CardDescription className="text-xs font-mono">
              cmd: queue:work --tries=3 --timeout=30
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={98} className="h-1.5" />
            <div className="text-xs text-muted-foreground font-mono">
              Last claim: {lastHeartbeat}
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-500/30 bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">AI Triage Provider</CardTitle>
              <Sparkles className="h-4 w-4 text-indigo-500" />
            </div>
            <CardDescription className="text-xs font-mono">
              {liveLlmMode ? "Provider: External LLM API" : "Provider: Deterministic Mock Fallback"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted-foreground">Zero-key evaluation ready</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLastHeartbeat("0.1s ago (Verified)")}
              className="h-7 text-xs gap-1"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Ping Worker</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function AdminSystemHealthSection1() {
  const [activeJobs, setActiveJobs] = useState([
    {
      id: "job_9485d",
      queue: "ai_triage",
      payload: "GenerateAiDraftJob(TKT-1044)",
      attempts: 1,
      status: "pending",
      reservedAt: "Waiting...",
    },
    {
      id: "job_9481f",
      queue: "ai_triage",
      payload: "GenerateAiDraftJob(TKT-1041)",
      attempts: 1,
      status: "processing",
      reservedAt: "0.4s ago",
    },
    {
      id: "job_9482a",
      queue: "ai_triage",
      payload: "GenerateAiDraftJob(TKT-1042)",
      attempts: 1,
      status: "ready",
      reservedAt: "Completed (1.38s)",
    },
  ]);

  const [failedJobs, setFailedJobs] = useState([
    {
      id: "fail_9479x",
      ticket: "TKT-1040",
      exception: "LlmProviderTimeoutException: Upstream completion exceeded 15000ms (attempt 3/3)",
      failedAt: "39 mins ago",
    },
  ]);

  const handleProcessNext = () => {
    setActiveJobs((prev) =>
      prev.map((j) =>
        j.status === "pending" || j.status === "processing"
          ? { ...j, status: "ready", reservedAt: "Completed (1.12s)" }
          : j
      )
    );
  };

  const handleRetryAllFailed = () => {
    if (failedJobs.length === 0) return;
    setActiveJobs((prev) => [
      {
        id: "job_9479x_retry",
        queue: "ai_triage",
        payload: "GenerateAiDraftJob(TKT-1040)",
        attempts: 1,
        status: "ready",
        reservedAt: "Completed via Fallback (0.9s)",
      },
      ...prev,
    ]);
    setFailedJobs([]);
  };
  return (
    <section className="space-y-4 w-full">
      <Card className="rounded-xl border border-border bg-card">
        <CardHeader className="pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-semibold">
              PostgreSQL `jobs` &amp; `failed_jobs` Queue Table Inspector
            </CardTitle>
            <CardDescription className="text-xs">
              Inspect pending background jobs, process the next queued job on demand, or retry dead-letter failures
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={handleProcessNext}
              className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Process Next Pending Job</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleRetryAllFailed}
              className="h-8 text-xs gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5 text-emerald-500" />
              <span>Retry All Failed ({failedJobs.length})</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-4">
          <Tabs defaultValue="active_jobs" className="space-y-4">
            <TabsList className="h-8 bg-muted p-1">
              <TabsTrigger value="active_jobs" className="text-xs h-6 px-3 font-mono">
                pg_table: jobs ({activeJobs.length})
              </TabsTrigger>
              <TabsTrigger value="failed_jobs" className="text-xs h-6 px-3 font-mono">
                pg_table: failed_jobs ({failedJobs.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active_jobs">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 font-mono text-xs">
                      <TableHead>Job ID</TableHead>
                      <TableHead>Queue</TableHead>
                      <TableHead>Payload (Ticket)</TableHead>
                      <TableHead>Attempts</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Reserved At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="font-mono text-xs">
                    {activeJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-semibold">{job.id}</TableCell>
                        <TableCell>{job.queue}</TableCell>
                        <TableCell className="text-indigo-600 dark:text-indigo-400">
                          {job.payload}
                        </TableCell>
                        <TableCell>{job.attempts} / 3</TableCell>
                        <TableCell>
                          <TicketStatusBadge variant="ai" aiState={job.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">{job.reservedAt}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="failed_jobs">
              {failedJobs.length === 0 ? (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-6 text-center text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 mx-auto mb-2" />
                  All dead-letter jobs have been re-queued and processed cleanly!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40 font-mono text-xs">
                        <TableHead>Failed ID</TableHead>
                        <TableHead>Ticket</TableHead>
                        <TableHead>Exception / Stack Reason</TableHead>
                        <TableHead>Failed At</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="font-mono text-xs">
                      {failedJobs.map((f) => (
                        <TableRow key={f.id}>
                          <TableCell className="font-semibold text-rose-600 dark:text-rose-400">
                            {f.id}
                          </TableCell>
                          <TableCell>{f.ticket}</TableCell>
                          <TableCell className="text-muted-foreground">{f.exception}</TableCell>
                          <TableCell>{f.failedAt}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleRetryAllFailed}
                              className="h-7 text-xs"
                            >
                              Re-queue Job
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </section>
  );
}

export default function AdminSystemHealth() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <AdminSystemHealthSection0 />
        <AdminSystemHealthSection1 />
      </div>
    </div>
  );
}
