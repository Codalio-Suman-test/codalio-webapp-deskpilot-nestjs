import { BarChart3, CheckCircle2, Clock, Sparkles } from "lucide-react";
import React, { useState } from "react";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

function AdminAnalyticsSection0() {
  const [timeframe, setTimeframe] = useState("7d");

  const statsMap: Record<string, { volume: string; openCount: string; aiAcceptance: string; mttr: string }> = {
    "24h": { volume: "64 Tickets", openCount: "14 Active", aiAcceptance: "94.1%", mttr: "12m 18s" },
    "7d": { volume: "418 Tickets", openCount: "19 Active", aiAcceptance: "92.4%", mttr: "14m 42s" },
    "30d": { volume: "1,842 Tickets", openCount: "23 Active", aiAcceptance: "91.8%", mttr: "16m 05s" },
  };

  const currentStats = statsMap[timeframe] || statsMap["7d"];
  return (
    <section className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Operational KPI Summary &amp; Volume Telemetry
          </h1>
          <p className="text-xs text-muted-foreground">
            Aggregate support throughput, SLA adherence, and AI Copilot draft utilization
          </p>
        </div>
        <Select value={timeframe} onValueChange={setTimeframe}>
          <SelectTrigger className="w-44 h-9 text-xs">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="24h">Last 24 Hours</SelectItem>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Total Ticket Volume ({timeframe})</CardDescription>
            <CardTitle className="text-2xl font-bold font-mono">{currentStats.volume}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={84} className="h-1.5" />
            <span className="text-xs text-emerald-600 dark:text-emerald-400">
              +14.2% vs prior period
            </span>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Open / In Progress</CardDescription>
            <CardTitle className="text-2xl font-bold font-mono">{currentStats.openCount}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={28} className="h-1.5" />
            <span className="text-xs text-muted-foreground">
              3 urgent • 5 high priority
            </span>
          </CardContent>
        </Card>

        <Card className="border-indigo-500/30 bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">AI Draft Acceptance Rate</CardDescription>
            <CardTitle className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
              {currentStats.aiAcceptance}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={92} className="h-1.5" />
            <span className="text-xs text-muted-foreground">
              Zero unreviewed auto-replies
            </span>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Mean Time to Resolution</CardDescription>
            <CardTitle className="text-2xl font-bold font-mono">{currentStats.mttr}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={91} className="h-1.5" />
            <span className="text-xs text-emerald-600 dark:text-emerald-400">
              -39% with AI Copilot
            </span>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function AdminAnalyticsSection1() {
  const categoryBreakdown = [
    { name: "Billing & Webhooks", count: 142, percent: 34, aiAccuracy: "96%" },
    { name: "Authentication & SSO", count: 108, percent: 26, aiAccuracy: "94%" },
    { name: "API & Integrations", count: 89, percent: 21, aiAccuracy: "91%" },
    { name: "Security & Compliance", count: 48, percent: 11, aiAccuracy: "95%" },
    { name: "Infrastructure & TLS", count: 31, percent: 8, aiAccuracy: "89%" },
  ];

  const agentMetrics = [
    { name: "Jordan Chen", resolved: 128, medianReply: "3m 12s", csat: "99.1%" },
    { name: "Priya Patel", resolved: 114, medianReply: "4m 05s", csat: "98.4%" },
    { name: "Lucas Meyer", resolved: 96, medianReply: "4m 48s", csat: "97.8%" },
    { name: "Hannah Brooks", resolved: 80, medianReply: "3m 50s", csat: "99.0%" },
  ];
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      <Card className="border-border bg-card">
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-base font-semibold">
            Category Volume &amp; AI Triage Accuracy
          </CardTitle>
          <CardDescription className="text-xs">
            Ticket distribution across primary taxonomy categories
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          {categoryBreakdown.map((c) => (
            <div key={c.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">{c.name}</span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-muted-foreground">{c.count} tickets</span>
                  <Badge variant="outline" className="text-[11px] bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30">
                    {c.aiAccuracy} AI match
                  </Badge>
                </div>
              </div>
              <Progress value={c.percent} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-base font-semibold">
            Status Distribution &amp; Agent Throughput
          </CardTitle>
          <CardDescription className="text-xs">
            Current resolution pipeline and agent SLA performance
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Agent</TableHead>
                  <TableHead className="text-xs">Resolved (7d)</TableHead>
                  <TableHead className="text-xs">Median Reply</TableHead>
                  <TableHead className="text-xs">CSAT</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agentMetrics.map((a) => (
                  <TableRow key={a.name}>
                    <TableCell className="text-xs font-semibold">{a.name}</TableCell>
                    <TableCell className="font-mono text-xs">{a.resolved}</TableCell>
                    <TableCell className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                      {a.medianReply}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{a.csat}</TableCell>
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

export default function AdminAnalytics() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <AdminAnalyticsSection0 />
        <AdminAnalyticsSection1 />
      </div>
    </div>
  );
}
