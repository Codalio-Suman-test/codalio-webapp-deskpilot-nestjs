import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowUpRight, ChevronDown, ChevronUp, Filter, Keyboard, MoreHorizontal, RefreshCw, Search, Sparkles, UserPlus } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

function AgentTicketQueueSection0() {
  const [activeFilterTab, setActiveFilterTab] = useState("all_open");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [lastPoll, setLastPoll] = useState("2s ago");
  return (
    <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card p-4 rounded-xl border border-border w-full">
      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={activeFilterTab} onValueChange={setActiveFilterTab}>
          <TabsList className="h-8 bg-muted p-1">
            <TabsTrigger value="all_open" className="text-xs h-6 px-2.5">
              All Open (14)
            </TabsTrigger>
            <TabsTrigger value="assigned_to_me" className="text-xs h-6 px-2.5">
              Assigned to Me (7)
            </TabsTrigger>
            <TabsTrigger value="unassigned" className="text-xs h-6 px-2.5">
              Unassigned (4)
            </TabsTrigger>
            <TabsTrigger value="high_urgent" className="text-xs h-6 px-2.5">
              High / Urgent (5)
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
          <Sparkles className="h-3 w-3 mr-1" />
          HTTP Poll + SSE Sync: {lastPoll}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-56">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
          <Input
            placeholder="Search inbox (ID, customer)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="h-8 text-xs w-44">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="billing">Billing &amp; Webhooks</SelectItem>
            <SelectItem value="sso">Authentication &amp; SSO</SelectItem>
            <SelectItem value="api">API &amp; Integrations</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setLastPoll("0s ago (Synced)")}
          className="h-8 text-xs gap-1"
        >
          <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
          <span>Poll Now</span>
        </Button>
      </div>
    </section>
  );
}

function AgentTicketQueueSection1() {
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [rows, setRows] = useState([
    {
      id: "TKT-1042",
      subject: "Duplicate invoice_paid webhook events after Enterprise upgrade",
      customer: "Alex Rivera • Acme Corp",
      category: "Billing & Webhooks",
      status: "in_progress",
      priority: "high",
      aiState: "ready",
      assignee: "Jordan Chen",
      age: "14m ago",
    },
    {
      id: "TKT-1043",
      subject: "Production rate limit 429 burst on /v2/events ingestion",
      customer: "Elena Rostova • FinCore",
      category: "API & Integrations",
      status: "open",
      priority: "urgent",
      aiState: "ready",
      assignee: "Unassigned",
      age: "6m ago",
    },
    {
      id: "TKT-1041",
      subject: "SAML 2.0 assertion signature validation error after cert rotation",
      customer: "Marcus Vance • CloudScale",
      category: "Authentication & SSO",
      status: "open",
      priority: "high",
      aiState: "processing",
      assignee: "Unassigned",
      age: "22m ago",
    },
    {
      id: "TKT-1040",
      subject: "LLM worker timeout on batch export webhook verification",
      customer: "David Kim • Vertex Labs",
      category: "Infrastructure",
      status: "in_progress",
      priority: "urgent",
      aiState: "failed",
      assignee: "Jordan Chen",
      age: "39m ago",
    },
    {
      id: "TKT-1039",
      subject: "Requesting custom retention window for EU GDPR workspace",
      customer: "Sophie Laurent • EuroTech",
      category: "Security & Compliance",
      status: "open",
      priority: "medium",
      aiState: "ready",
      assignee: "Jordan Chen",
      age: "1h ago",
    },
  ]);

  const handleClaim = (id: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, assignee: "Jordan Chen", status: "in_progress" } : r))
    );
  };

  const handleStatusUpdate = (id: string, status: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };
  return (
    <section className="space-y-3 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Keyboard className="h-3.5 w-3.5 text-indigo-500" />
          <span>
            Keyboard Triage Active: Row <strong className="font-mono text-foreground">#{rows[selectedIndex]?.id}</strong> focused
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedIndex((prev) => Math.max(0, prev - 1))}
            className="h-7 text-xs px-2"
          >
            <ChevronUp className="h-3.5 w-3.5 mr-1" />
            Prev (K)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedIndex((prev) => Math.min(rows.length - 1, prev + 1))}
            className="h-7 text-xs px-2"
          >
            <ChevronDown className="h-3.5 w-3.5 mr-1" />
            Next (J)
          </Button>
          <Button
            size="sm"
            onClick={() => navigate(`/agent/tickets/${rows[selectedIndex]?.id || "TKT-1042"}`)}
            className="h-7 text-xs px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Open Focused Ticket (Enter)
          </Button>
        </div>
      </div>

      <Card className="rounded-xl border border-border bg-card overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-28 font-mono text-xs">Ticket ID</TableHead>
                  <TableHead className="text-xs">Subject &amp; Customer</TableHead>
                  <TableHead className="text-xs">Category</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Priority</TableHead>
                  <TableHead className="text-xs">AI Copilot</TableHead>
                  <TableHead className="text-xs">Assignee</TableHead>
                  <TableHead className="text-right text-xs">Quick Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <TableRow
                      key={row.id}
                      onClick={() => {
                        setSelectedIndex(idx);
                        navigate(`/agent/tickets/${row.id}`);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/40"
                          : "hover:bg-muted/40"
                      }`}
                    >
                      <TableCell className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {row.id}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs sm:text-sm font-medium text-foreground">
                          {row.subject}
                        </div>
                        <div className="text-xs text-muted-foreground font-mono">
                          {row.customer} • {row.age}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {row.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <TicketStatusBadge status={row.status} />
                      </TableCell>
                      <TableCell>
                        <TicketStatusBadge variant="priority" priority={row.priority} />
                      </TableCell>
                      <TableCell>
                        <TicketStatusBadge variant="ai" aiState={row.aiState} />
                      </TableCell>
                      <TableCell className="text-xs font-medium">
                        {row.assignee === "Unassigned" ? (
                          <span className="text-amber-600 dark:text-amber-400 font-mono">
                            Unassigned
                          </span>
                        ) : (
                          <span>{row.assignee}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          {row.assignee === "Unassigned" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleClaim(row.id)}
                              className="h-7 text-xs gap-1"
                            >
                              <UserPlus className="h-3 w-3" />
                              <span>Claim</span>
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => navigate(`/agent/tickets/${row.id}`)}>
                                Open Split-Pane Triage
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(row.id, "in_progress")}>
                                Set Status: In Progress
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(row.id, "resolved")}>
                                Set Status: Resolved
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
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
  );
}

export default function AgentTicketQueue() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <AgentTicketQueueSection0 />
        <AgentTicketQueueSection1 />
      </div>
    </div>
  );
}
