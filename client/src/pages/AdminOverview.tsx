import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowRight, BarChart3, Database, RefreshCw, ShieldCheck, Tags, Users } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { useModelIndex } from "@rhino-dev/rhino-react";
import type { Tickets, Categories, Agents, DatabaseJobs, FailedJobs } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

export default function AdminOverview() {
  const navigate = useNavigate();

  const { data: ticketsRes } = useModelIndex<Tickets>("tickets", { perPage: 50 });
  const { data: categoriesRes } = useModelIndex<Categories>("categories", { perPage: 50 });
  const { data: agentsRes } = useModelIndex<Agents>("agents", { perPage: 50 });
  const { data: dbJobsRes, refetch: refetchJobs } = useModelIndex<DatabaseJobs>("database-jobs", {
    perPage: 50,
  });
  const { data: failedJobsRes, refetch: refetchFailed } = useModelIndex<FailedJobs>("failed-jobs", {
    perPage: 50,
  });

  const tickets = ticketsRes?.data ?? [];
  const categories = categoriesRes?.data ?? [];
  const agents = agentsRes?.data ?? [];
  const dbJobs = dbJobsRes?.data ?? [];
  const failedJobs = failedJobsRes?.data ?? [];

  const subRoutes = [
    {
      title: "Overview / Analytics",
      description: `Ticket counts (${tickets.length} total), status distribution, SLA compliance, and agent throughput.`,
      route: "/admin/analytics",
      icon: BarChart3,
    },
    {
      title: "Categories & Taxonomy",
      description: `Manage ${categories.length} classification categories and deterministic AI routing keywords.`,
      route: "/admin/categories",
      icon: Tags,
    },
    {
      title: "User Management",
      description: `Provision Customer, Agent (${agents.length} profiles), and Admin roles across organizations.`,
      route: "/admin/users",
      icon: Users,
    },
    {
      title: "System Health",
      description: `Single-PostgreSQL health, jobs queue (${dbJobs.length} pending, ${failedJobs.length} failed), and AI mode toggle.`,
      route: "/admin/system-health",
      icon: Database,
    },
  ];

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <section className="space-y-4 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-indigo-600 text-white hover:bg-indigo-600 font-mono text-xs">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  Admin Command Console • Morgan Vance
                </Badge>
                <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                  Worker: Active | Queue: {dbJobs.length} pending | {failedJobs.length} failed
                </Badge>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                DeskPilot Administration &amp; PostgreSQL Queue Control
              </h1>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate("/admin/system-health")}
              className="h-8 text-xs font-mono"
            >
              Inspect PG Worker Heartbeat →
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subRoutes.map((mod) => {
              const IconComponent = mod.icon;
              return (
                <Card
                  key={mod.route}
                  className="border-border bg-card flex flex-col justify-between hover:border-indigo-500/40 transition-colors"
                >
                  <CardHeader className="pb-2">
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center mb-2">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-sm font-semibold">{mod.title}</CardTitle>
                    <CardDescription className="text-xs leading-relaxed">
                      {mod.description}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(mod.route)}
                      className="w-full text-xs justify-between h-8"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">
                  PostgreSQL Queue Execution Snapshot
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Recent AI Copilot background jobs in `jobs` &amp; `failed_jobs`
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  refetchJobs();
                  refetchFailed();
                }}
                className="h-8 text-xs gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
                <span>Refresh Queue</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="font-mono text-xs">Job ID</TableHead>
                      <TableHead className="text-xs">Queue</TableHead>
                      <TableHead className="text-xs">State</TableHead>
                      <TableHead className="text-xs">Attempts</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dbJobs.map((j) => (
                      <TableRow key={`job-${j.id}`}>
                        <TableCell className="font-mono text-xs font-medium">#{String(j.id)}</TableCell>
                        <TableCell className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                          {String(j.queue)}
                        </TableCell>
                        <TableCell>
                          <TicketStatusBadge variant="ai" aiState="pending" />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {String(j.attempts ?? 0)} / 3
                        </TableCell>
                      </TableRow>
                    ))}
                    {failedJobs.map((f) => (
                      <TableRow key={`fail-${f.id}`}>
                        <TableCell className="font-mono text-xs font-medium text-rose-600">
                          fail_#{String(f.id)}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{String(f.queue)}</TableCell>
                        <TableCell>
                          <TicketStatusBadge variant="ai" aiState="failed" />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground truncate max-w-44">
                          {String(f.exception)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">
                  Active Agent Roster &amp; Load
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Live ticket assignment distribution across support engineers
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/admin/users")}
                className="h-8 text-xs"
              >
                Manage Roster →
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="text-xs">Agent</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Assigned Queue</TableHead>
                      <TableHead className="text-xs">AI Acceptance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agents.map((ag) => {
                      const assignedCount = tickets.filter((t) => Number(t.agent_id) === Number(ag.id)).length;
                      return (
                        <TableRow key={String(ag.id)}>
                          <TableCell className="text-xs font-semibold">{String(ag.name)}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">
                              {ag.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{assignedCount} tickets</TableCell>
                          <TableCell className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                            94%
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
