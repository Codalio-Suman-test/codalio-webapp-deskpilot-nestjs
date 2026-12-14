import AiCopilotCard from "../components/AiCopilotCard";
import TicketStatusBadge from "../components/TicketStatusBadge";
import { Activity, AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2, Clock, Database, Headset, RefreshCw, Send, ShieldCheck, Sparkles, Terminal, User, Zap } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

function LandingSection0() {
  const navigate = useNavigate();
  const [selectedPreset, setSelectedPreset] = useState("agent");

  const rolePresets = [
    {
      label: "Open Agent Queue (Jordan)",
      role: "agent",
      route: "/agent/tickets",
      icon: Headset,
      primary: true,
    },
    {
      label: "Launch Customer Portal (Alex)",
      role: "customer",
      route: "/portal",
      icon: User,
      primary: false,
    },
    {
      label: "Admin & Queue Health (Morgan)",
      role: "admin",
      route: "/admin/analytics",
      icon: ShieldCheck,
      primary: false,
    },
    {
      label: "REST & SSE API Explorer",
      role: "api",
      route: "/api",
      icon: Terminal,
      primary: false,
    },
  ];
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-10 shadow-sm w-full">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-indigo-600 text-white hover:bg-indigo-600 font-mono text-xs px-2.5 py-0.5">
              <Sparkles className="h-3 w-3 mr-1" />
              Single-PostgreSQL AI Helpdesk
            </Badge>
            <Badge variant="outline" className="font-mono text-xs border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              SKIP LOCKED Worker • 99.98% Uptime
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
            Zero-Distraction Support Triage &amp; Transparent AI Copilot
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            High-velocity customer portal, keyboard-first agent queue, and single-PostgreSQL background AI drafting in one unified workspace. Inspect every AI triage suggestion before it reaches your customer.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {rolePresets.map((preset) => {
              const IconComponent = preset.icon;
              const isSelected = selectedPreset === preset.role;
              return (
                <Button
                  key={preset.role}
                  variant={preset.primary ? "default" : "outline"}
                  onClick={() => {
                    setSelectedPreset(preset.role);
                    navigate(preset.route);
                  }}
                  className={`gap-2 text-xs sm:text-sm ${
                    isSelected ? "ring-2 ring-indigo-500/40" : ""
                  }`}
                >
                  <IconComponent className="h-4 w-4" />
                  <span>{preset.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                </Button>
              );
            })}
          </div>
        </div>

        <Card className="w-full lg:w-96 border-indigo-500/30 bg-indigo-950/5 dark:bg-indigo-950/20 shrink-0">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-indigo-500" />
                <span className="font-mono text-xs font-semibold text-foreground">
                  pg_background_jobs
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Worker Active
              </span>
            </div>

            <div className="space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between rounded-lg bg-card p-2.5 border border-border">
                <span className="text-muted-foreground">TKT-1042 • Webhook retry</span>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-xs">
                  AI Draft Ready (94%)
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-card p-2.5 border border-border">
                <span className="text-muted-foreground">TKT-1043 • SSO SAML cert</span>
                <Badge variant="outline" className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 text-xs">
                  AI Drafting...
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-card p-2.5 border border-border">
                <span className="text-muted-foreground">TKT-1039 • Rate limit 429</span>
                <Badge variant="outline" className="bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30 text-xs">
                  Urgent • SLA 12m
                </Badge>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Avg AI triage: 1.4s
              </span>
              <Button
                variant="link"
                size="sm"
                onClick={() => navigate("/api/events")}
                className="h-auto p-0 text-xs text-indigo-600 dark:text-indigo-400"
              >
                Inspect SSE Stream →
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function LandingSection1() {
  const navigate = useNavigate();
  const [simulating, setSimulating] = useState(false);
  const [metrics, setMetrics] = useState({
    openQueue: 14,
    aiReadyCount: 13,
    failedJobs: 1,
    processedToday: 342,
  });

  const handleSimulateJob = () => {
    setSimulating(true);
    window.setTimeout(() => {
      setMetrics((prev) => ({
        ...prev,
        openQueue: prev.openQueue + 1,
        aiReadyCount: prev.aiReadyCount + 1,
        processedToday: prev.processedToday + 1,
      }));
      setSimulating(false);
    }, 500);
  };
  return (
    <section className="space-y-4 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-500" />
            <span>Live Queue &amp; AI Copilot Telemetry</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Real-time snapshot of ticket triage velocity and PostgreSQL background worker execution
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSimulateJob}
          className="h-8 text-xs gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${simulating ? "animate-spin text-indigo-500" : ""}`} />
          <span>Simulate Incoming Ticket + AI Job</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium">Open &amp; Unassigned Queue</CardDescription>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <CardTitle className="text-2xl font-bold font-mono">{metrics.openQueue}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={68} className="h-1.5" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>3 urgent • 4 high</span>
              <button
                type="button"
                onClick={() => navigate("/agent/tickets")}
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
              >
                Triage now →
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-500/30 bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium">AI Copilot Drafts Ready</CardDescription>
              <Sparkles className="h-4 w-4 text-indigo-500" />
            </div>
            <CardTitle className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
              {metrics.aiReadyCount} / {metrics.openQueue}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={92} className="h-1.5" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>92% auto-categorized</span>
              <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                1.4s avg
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium">First Response SLA</CardDescription>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <CardTitle className="text-2xl font-bold font-mono">4m 18s</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={96} className="h-1.5" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Target &lt; 15m</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">+38% w/ Copilot</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium">PG Worker Dead-Letter / Retries</CardDescription>
              <AlertTriangle className="h-4 w-4 text-rose-500" />
            </div>
            <CardTitle className="text-2xl font-bold font-mono">{metrics.failedJobs} Failed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={12} className="h-1.5" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{metrics.processedToday} jobs completed</span>
              <button
                type="button"
                onClick={() => navigate("/admin/system-health")}
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
              >
                Inspect queue →
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function LandingSection2() {
  const navigate = useNavigate();
  const [ticketResolved, setTicketResolved] = useState(false);
  const [appliedCat, setAppliedCat] = useState("Billing & Webhooks");
  const [appliedPri, setAppliedPri] = useState("high");
  const [composerValue, setComposerValue] = useState(
    "Hi Alex,\n\nThanks for flagging the duplicate invoice_paid webhook events. I inspected your workspace logs and confirmed that our v2.4 retry policy triggered a duplicate delivery when your endpoint took >3000ms to respond.\n\nI have reset your webhook circuit breaker and enabled strict idempotency header deduplication on your account."
  );
  const [replyPreview, setReplyPreview] = useState(
    "Hi Alex,\n\nI have reset your webhook circuit breaker and enabled strict idempotency header deduplication on your account. Please let us know if events are arriving cleanly!"
  );
  return (
    <section className="rounded-xl border border-border bg-card p-6 space-y-5 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Interactive Role Surface Preview
          </h2>
          <p className="text-xs text-muted-foreground">
            Test-drive Customer self-service, Agent AI triage, or Admin PostgreSQL queue diagnostics right here
          </p>
        </div>
        <Badge variant="outline" className="w-fit font-mono text-xs">
          Shared Ticket Context: #TKT-1042
        </Badge>
      </div>

      <Tabs defaultValue="agent" className="w-full space-y-4">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="customer" className="text-xs py-2">
            1. Customer Self-Service (Alex)
          </TabsTrigger>
          <TabsTrigger value="agent" className="text-xs py-2">
            2. Agent AI Triage (Jordan)
          </TabsTrigger>
          <TabsTrigger value="admin" className="text-xs py-2">
            3. Admin &amp; PostgreSQL Queue (Morgan)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="customer" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 border-border">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">
                    Customer View: Ticket #TKT-1042 Timeline
                  </CardTitle>
                  <TicketStatusBadge status={ticketResolved ? "resolved" : "in_progress"} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-1">
                  <div className="flex items-center justify-between font-medium text-foreground">
                    <span>Alex Rivera (Customer • Enterprise Plan)</span>
                    <span className="font-mono text-muted-foreground">14 mins ago</span>
                  </div>
                  <p className="text-muted-foreground">
                    We upgraded to Enterprise Annual this morning and noticed duplicate `invoice_paid` webhook POST requests hitting our billing receiver within 200ms of each other.
                  </p>
                </div>
                {replyPreview && (
                  <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/5 p-3 space-y-1">
                    <div className="flex items-center justify-between font-medium text-foreground">
                      <span>Jordan Lee (DeskPilot Support Engineer)</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">Just now</span>
                    </div>
                    <p className="text-foreground whitespace-pre-line">{replyPreview}</p>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setTicketResolved(!ticketResolved)}
                    className="text-xs h-8"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-emerald-500" />
                    <span>{ticketResolved ? "Reopen Ticket" : "Mark as Resolved (Customer Action)"}</span>
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => navigate("/portal/tickets/TKT-1042")}
                    className="text-xs h-8 gap-1"
                  >
                    <span>Open Full Customer Ticket View</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-muted/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Zero-Friction Customer Portal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  Customers only see clean conversation threads—internal agent notes and raw AI prompt diagnostics stay strictly isolated to the Agent &amp; Admin surfaces.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/portal/tickets/new")}
                  className="w-full text-xs justify-between"
                >
                  <span>Try Submitting a New Ticket</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="agent" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AiCopilotCard
              jobId="job_9482a"
              aiState="ready"
              confidence={94}
              suggestedCategory={appliedCat}
              suggestedPriority={appliedPri}
              onInsertDraft={(draft) => setComposerValue(draft)}
              onApplyTriage={(cat, pri) => {
                setAppliedCat(cat);
                setAppliedPri(pri);
              }}
            />

            <Card className="border-border flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">
                    Agent Reply Composer (#TKT-1042)
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="text-xs">{appliedCat}</Badge>
                    <TicketStatusBadge variant="priority" priority={appliedPri} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <textarea
                  rows={6}
                  value={composerValue}
                  onChange={(e) => setComposerValue(e.target.value)}
                  placeholder="Click 'Insert Draft into Composer' on the AI Copilot card or type your reply..."
                  className="w-full rounded-lg border border-border bg-background p-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    size="sm"
                    onClick={() => setReplyPreview(composerValue)}
                    className="text-xs h-8 gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send Reply to Customer Thread</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate("/agent/tickets/TKT-1042")}
                    className="text-xs h-8 gap-1"
                  >
                    <span>Open Split-Pane Agent Workspace</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="admin" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-indigo-500" />
                  <span>PostgreSQL Background Job Queue (`FOR UPDATE SKIP LOCKED`)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-slate-950 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto space-y-1">
                  <div className="text-emerald-400">
                    -- Worker claimed job_9482a for ticket TKT-1042 in 1.8ms
                  </div>
                  <div>
                    SELECT id, ticket_id, job_type, attempts FROM background_jobs
                  </div>
                  <div>
                    WHERE status = &apos;pending&apos; AND run_at &lt;= NOW()
                  </div>
                  <div>
                    ORDER BY priority DESC, created_at ASC LIMIT 1 FOR UPDATE SKIP LOCKED;
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    No external Redis or RabbitMQ required — ACID compliant job queue inside PostgreSQL.
                  </span>
                  <Button
                    size="sm"
                    onClick={() => navigate("/admin/system-health")}
                    className="text-xs h-8 gap-1"
                  >
                    <span>Open Queue Health &amp; Dead-Letter Console</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Live API &amp; SSE Endpoints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="rounded-md border border-border p-2 font-mono flex items-center justify-between">
                  <span>GET /api/tickets</span>
                  <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400">200 OK</Badge>
                </div>
                <div className="rounded-md border border-border p-2 font-mono flex items-center justify-between">
                  <span>GET /api/events</span>
                  <Badge variant="outline" className="text-indigo-600 dark:text-indigo-400">SSE Stream</Badge>
                </div>
                <div className="rounded-md border border-border p-2 font-mono flex items-center justify-between">
                  <span>GET /api/health</span>
                  <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400">Healthy</Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/api")}
                  className="w-full text-xs mt-2"
                >
                  Launch Interactive API Explorer
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <LandingSection0 />
        <LandingSection1 />
        <LandingSection2 />
      </div>
    </div>
  );
}
