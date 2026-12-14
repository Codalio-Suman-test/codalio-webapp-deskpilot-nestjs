import { Activity, ArrowLeft, RefreshCw } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

export default function ApiHealthMonitor() {
  const navigate = useNavigate();
  const [pingCount, setPingCount] = useState(0);
  const [payload, setPayload] = useState<any>(null);
  const [statusCode, setStatusCode] = useState<number>(200);

  const runProbe = useCallback(async () => {
    try {
      const res = await api.get("/health");
      setStatusCode(res.status);
      setPayload(res.data);
      setPingCount((prev) => prev + 1);
    } catch (err: any) {
      setStatusCode(err?.response?.status || 503);
      setPayload(err?.response?.data || { status: "error", message: err?.message });
      setPingCount((prev) => prev + 1);
    }
  }, []);

  useEffect(() => {
    runProbe();
  }, [runProbe]);

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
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
              HTTP {statusCode} • Latency: {payload?.database?.latency_ms ?? 1}ms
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
                onClick={runProbe}
                className="h-8 text-xs gap-1.5 font-mono"
              >
                <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
                <span>Run Live Health Probe ({pingCount})</span>
              </Button>
            </CardHeader>

            <CardContent className="p-4">
              <pre className="font-mono text-xs bg-slate-950 text-slate-100 p-4 rounded-xl border border-border overflow-x-auto leading-relaxed">
                {JSON.stringify(payload, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
