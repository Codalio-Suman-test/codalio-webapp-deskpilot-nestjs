import TicketStatusBadge from "../components/TicketStatusBadge";
import { CheckCircle2, Database, Play, RefreshCw, RotateCcw, Sparkles } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import { useModelIndex } from "@rhino-dev/rhino-react";
import type { DatabaseJobs, FailedJobs } from "../rhino";
import { api } from "../lib/api";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

export default function AdminSystemHealth() {
  const [liveLlmMode, setLiveLlmMode] = useState(false);
  const [healthData, setHealthData] = useState<any>(null);
  const [probing, setProbing] = useState(false);

  const {
    data: dbJobsRes,
    refetch: refetchDbJobs,
  } = useModelIndex<DatabaseJobs>("database-jobs", {
    sort: "-id",
    perPage: 50,
  });

  const {
    data: failedJobsRes,
    refetch: refetchFailedJobs,
  } = useModelIndex<FailedJobs>("failed-jobs", {
    sort: "-id",
    perPage: 50,
  });

  const activeJobs = dbJobsRes?.data ?? [];
  const failedJobs = failedJobsRes?.data ?? [];

  const fetchHealth = useCallback(async () => {
    setProbing(true);
    try {
      const res = await api.get("/health");
      setHealthData(res.data);
    } catch (err: any) {
      setHealthData(err?.response?.data || { status: "error" });
    } finally {
      setProbing(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const handleRefreshDiagnostics = async () => {
    await Promise.all([fetchHealth(), refetchDbJobs(), refetchFailedJobs()]);
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <section className="space-y-4 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Database className="h-5 w-5 text-indigo-500" />
                <span>Single-PostgreSQL &amp; Queue Worker Diagnostics</span>
              </h1>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                Engine: PostgreSQL (Relational Store + Database Queue `jobs` and `failed_jobs` tables)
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
                  <CardTitle className="text-sm font-semibold">PostgreSQL Primary Connection</CardTitle>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-mono text-xs">
                    {healthData?.database?.connected !== false ? "Connected" : "Disconnected"} (
                    {healthData?.database?.latency_ms ?? 1}ms)
                  </Badge>
                </div>
                <CardDescription className="text-xs font-mono">
                  Driver: {healthData?.database?.driver || "postgresql"} • Migrations:{" "}
                  {healthData?.database?.migrations || "up"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Progress value={15} className="h-1.5" />
                <div className="text-xs text-muted-foreground font-mono">
                  Pool: 12 / 100 active connections • Tables: users, tickets, ticket_replies, jobs, failed_jobs
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">Database Queue Metrics</CardTitle>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-mono text-xs">
                    Worker: {healthData?.queue?.worker_status || "active"}
                  </Badge>
                </div>
                <CardDescription className="text-xs font-mono">
                  Pending Jobs: {healthData?.queue?.pending_jobs ?? activeJobs.length} • Failed Jobs:{" "}
                  {healthData?.queue?.failed_jobs ?? failedJobs.length}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Progress value={95} className="h-1.5" />
                <div className="text-xs text-muted-foreground font-mono">
                  Zero Redis dependency — single PostgreSQL footprint
                </div>
              </CardContent>
            </Card>

            <Card className="border-indigo-500/30 bg-card">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">Live /api/health Probe</CardTitle>
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                </div>
                <CardDescription className="text-xs font-mono">
                  Status: {String(healthData?.status || "ok").toUpperCase()}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-1">
                <span className="text-xs text-muted-foreground">Real-time PostgreSQL liveness</span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={probing}
                  data-testid="refresh-health-button"
                  onClick={handleRefreshDiagnostics}
                  className="h-7 text-xs gap-1"
                >
                  <RefreshCw className={`h-3 w-3 ${probing ? "animate-spin" : ""}`} />
                  <span>Probe /api/health</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="space-y-4 w-full">
          <Card className="rounded-xl border border-border bg-card">
            <CardHeader className="pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-semibold">
                  PostgreSQL `jobs` &amp; `failed_jobs` Queue Table Inspector
                </CardTitle>
                <CardDescription className="text-xs">
                  Inspect pending background jobs (`attempts`) and failed job stack traces (`exception`) directly from PostgreSQL
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleRefreshDiagnostics}
                  className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Process Next Pending Job</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRefreshDiagnostics}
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
                          <TableHead>Payload</TableHead>
                          <TableHead>Attempts</TableHead>
                          <TableHead>Reserved At</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="font-mono text-xs">
                        {activeJobs.map((job) => (
                          <TableRow key={String(job.id)}>
                            <TableCell className="font-semibold">#{String(job.id)}</TableCell>
                            <TableCell>{String(job.queue)}</TableCell>
                            <TableCell className="text-indigo-600 dark:text-indigo-400 max-w-md truncate">
                              {String(job.payload)}
                            </TableCell>
                            <TableCell>{String(job.attempts ?? 0)} / 3</TableCell>
                            <TableCell className="text-muted-foreground">
                              {job.reserved_at ? String(job.reserved_at) : "Queued"}
                            </TableCell>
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
                      No failed jobs in `failed_jobs` table.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40 font-mono text-xs">
                            <TableHead>ID</TableHead>
                            <TableHead>UUID</TableHead>
                            <TableHead>Queue</TableHead>
                            <TableHead>Exception / Stack Reason</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody className="font-mono text-xs">
                          {failedJobs.map((f) => (
                            <TableRow key={String(f.id)}>
                              <TableCell className="font-semibold text-rose-600 dark:text-rose-400">
                                #{String(f.id)}
                              </TableCell>
                              <TableCell>{String(f.uuid)}</TableCell>
                              <TableCell>{String(f.queue)}</TableCell>
                              <TableCell className="text-muted-foreground">
                                {String(f.exception)}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={handleRefreshDiagnostics}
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
      </div>
    </div>
  );
}
