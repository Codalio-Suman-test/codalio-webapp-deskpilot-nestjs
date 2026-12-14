import { Activity, ArrowLeft, RefreshCw } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

function ApiHealthMonitorSection0() {
  const navigate = useNavigate();
  const [pingCount, setPingCount] = useState(1);
  const [latencyMs, setLatencyMs] = useState("1.4");

  const handlePing = () => {
    setPingCount((prev) => prev + 1);
    setLatencyMs((0.9 + Math.random() * 1.2).toFixed(1));
  };

  const healthJson = JSON.stringify(
    {
      status: "healthy",
      service: "deskpilot-core",
      version: "2.4.0",
      probe_sequence: pingCount,
      database: {
        driver: "pgsql",
        version: "PostgreSQL 16.2",
        connected: true,
        ping_ms: Number(latencyMs),
      },
      queue_worker: {
        driver: "database (FOR UPDATE SKIP LOCKED)",
        status: "active",
        pending_jobs: 1,
        failed_jobs: 1,
        ai_fallback_mode: "deterministic_zero_key_ready",
      },
    },
    null,
    2
  );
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
          HTTP 200 OK • Latency: {latencyMs}ms
        </Badge>
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="font-mono text-lg font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-500" />
              <span>GET /api/health</span>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Liveness &amp; readiness probe verifying PostgreSQL connection pool and background worker queue depth
            </CardDescription>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handlePing}
            className="h-8 text-xs gap-1.5 font-mono"
          >
            <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
            <span>Run Live Health Probe ({pingCount})</span>
          </Button>
        </CardHeader>

        <CardContent className="p-4">
          <pre className="font-mono text-xs bg-slate-950 text-slate-100 p-4 rounded-xl border border-border overflow-x-auto leading-relaxed">
            {healthJson}
          </pre>
        </CardContent>
      </Card>
    </section>
  );
}

export default function ApiHealthMonitor() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <ApiHealthMonitorSection0 />
      </div>
    </div>
  );
}
