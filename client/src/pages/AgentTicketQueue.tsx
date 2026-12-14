import TicketStatusBadge from "../components/TicketStatusBadge";
import { ChevronDown, ChevronUp, Keyboard, MoreHorizontal, RefreshCw, Search, Sparkles, UserPlus } from "lucide-react";
import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useModelIndex, useModelUpdate } from "@rhino-dev/rhino-react";
import type { Tickets, Categories, Agents } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

const PRIORITY_WEIGHT: Record<string, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export default function AgentTicketQueue() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<string>("-createdAt");
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lastPoll, setLastPoll] = useState("Live Connected");

  const { data: ticketsRes, isLoading, refetch } = useModelIndex<Tickets>("tickets", {
    sort: sortBy === "priority_desc" ? "-id" : (sortBy as any),
    perPage: 50,
  });
  const { data: categoriesRes } = useModelIndex<Categories>("categories", { perPage: 50 });
  const { data: agentsRes } = useModelIndex<Agents>("agents", { perPage: 50 });

  const updateTicket = useModelUpdate<Tickets>("tickets");

  const tickets = ticketsRes?.data ?? [];
  const categories = categoriesRes?.data ?? [];
  const agents = agentsRes?.data ?? [];
  const primaryAgentId = Number(agents[0]?.id || 1);

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[String(c.id)] = String(c.name);
    }
    return map;
  }, [categories]);

  const agentNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of agents) {
      map[String(a.id)] = String(a.name);
    }
    return map;
  }, [agents]);

  const filteredAndSortedRows = useMemo(() => {
    const filtered = tickets.filter((t) => {
      const st = String(t.status || "open");
      const pri = String(t.priority || "medium");
      const catId = String(t.category_id || "");

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "unassigned" && t.agent_id == null) ||
        st === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || pri === priorityFilter;

      const matchesCategory =
        categoryFilter === "all" || catId === categoryFilter;

      const catLabel =
        categoryNameById[catId] || String(t.ai_suggested_category || "");

      const matchesSearch =
        !query.trim() ||
        String(t.id).toLowerCase().includes(query.toLowerCase()) ||
        String(t.subject || "").toLowerCase().includes(query.toLowerCase()) ||
        catLabel.toLowerCase().includes(query.toLowerCase());

      return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
    });

    if (sortBy === "priority_desc") {
      return [...filtered].sort(
        (a, b) =>
          (PRIORITY_WEIGHT[String(b.priority)] || 0) -
          (PRIORITY_WEIGHT[String(a.priority)] || 0),
      );
    }

    return filtered;
  }, [tickets, statusFilter, priorityFilter, categoryFilter, query, sortBy, categoryNameById]);

  const handleClaim = (ticketId: number | string) => {
    updateTicket.mutate(
      {
        id: ticketId,
        data: { agent_id: primaryAgentId, status: "in_progress" },
      },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  const handleStatusUpdate = (ticketId: number | string, nextStatus: string) => {
    updateTicket.mutate(
      {
        id: ticketId,
        data: { status: nextStatus },
      },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  const handleManualPoll = async () => {
    await refetch();
    setLastPoll("0s ago (Synced)");
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (typeof document !== "undefined" && (document.hidden || document.visibilityState === "hidden")) {
        setLastPoll("Paused (Tab Hidden)");
        return;
      }
      refetch();
      setLastPoll("0s ago (Synced)");
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [refetch]);

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card p-4 rounded-xl border border-border w-full">
          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={statusFilter} onValueChange={setStatusFilter}>
              <TabsList className="h-8 bg-muted p-1">
                <TabsTrigger value="all" className="text-xs h-6 px-2.5">
                  All ({tickets.length})
                </TabsTrigger>
                <TabsTrigger value="open" className="text-xs h-6 px-2.5">
                  Open ({tickets.filter((t) => t.status === "open").length})
                </TabsTrigger>
                <TabsTrigger value="in_progress" className="text-xs h-6 px-2.5">
                  In Progress ({tickets.filter((t) => t.status === "in_progress").length})
                </TabsTrigger>
                <TabsTrigger value="resolved" className="text-xs h-6 px-2.5">
                  Resolved ({tickets.filter((t) => t.status === "resolved").length})
                </TabsTrigger>
                <TabsTrigger value="closed" className="text-xs h-6 px-2.5">
                  Closed ({tickets.filter((t) => t.status === "closed").length})
                </TabsTrigger>
                <TabsTrigger value="unassigned" className="text-xs h-6 px-2.5">
                  Unassigned ({tickets.filter((t) => !t.agent_id).length})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
              <Sparkles className="h-3 w-3 mr-1" />
              HTTP Poll Sync: {lastPoll}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                <Input
                  placeholder="Search inbox (ID, subject)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="h-8 text-xs w-36" data-testid="queue-priority-filter">
                  <SelectValue placeholder="All Priorities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-8 text-xs w-44" data-testid="queue-category-filter">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={String(c.id)} value={String(c.id)}>
                      {String(c.name)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-8 text-xs w-48" data-testid="queue-sort-select">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-createdAt">Sort: Creation Date (Newest)</SelectItem>
                  <SelectItem value="createdAt">Sort: Creation Date (Oldest)</SelectItem>
                  <SelectItem value="-updatedAt">Sort: Last Activity</SelectItem>
                  <SelectItem value="priority_desc">Sort: Priority Level (Urgent First)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleManualPoll}
              className="h-8 text-xs gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
              <span>Poll Now</span>
            </Button>
          </div>
        </section>

        <section className="space-y-3 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Keyboard className="h-3.5 w-3.5 text-indigo-500" />
              <span>
                Keyboard Triage Active: Row{" "}
                <strong className="font-mono text-foreground">
                  #{String(filteredAndSortedRows[selectedIndex]?.id || 1)}
                </strong>{" "}
                focused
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
                onClick={() =>
                  setSelectedIndex((prev) =>
                    Math.min(Math.max(0, filteredAndSortedRows.length - 1), prev + 1),
                  )
                }
                className="h-7 text-xs px-2"
              >
                <ChevronDown className="h-3.5 w-3.5 mr-1" />
                Next (J)
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  navigate(`/agent/tickets/${filteredAndSortedRows[selectedIndex]?.id || 1}`)
                }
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
                      <TableHead className="text-xs">Subject &amp; Activity</TableHead>
                      <TableHead className="text-xs">Category</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Priority</TableHead>
                      <TableHead className="text-xs">AI Copilot</TableHead>
                      <TableHead className="text-xs">Assignee</TableHead>
                      <TableHead className="text-right text-xs">Quick Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground font-mono">
                          Loading unified ticket queue...
                        </TableCell>
                      </TableRow>
                    ) : filteredAndSortedRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground">
                          No tickets match the active filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAndSortedRows.map((row, idx) => {
                        const isSelected = idx === selectedIndex;
                        const catLabel =
                          categoryNameById[String(row.category_id)] ||
                          String(row.ai_suggested_category || "Technical Support");
                        const assigneeName = row.agent_id
                          ? agentNameById[String(row.agent_id)] || `Agent #${row.agent_id}`
                          : "Unassigned";

                        return (
                          <TableRow
                            key={String(row.id)}
                            data-testid={`agent-queue-row-${row.id}`}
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
                              #{String(row.id)}
                            </TableCell>
                            <TableCell>
                              <div className="text-xs sm:text-sm font-medium text-foreground">
                                {String(row.subject)}
                              </div>
                              <div className="text-xs text-muted-foreground font-mono">
                                Last Activity:{" "}
                                {row.last_activity_at
                                  ? new Date(String(row.last_activity_at)).toLocaleString()
                                  : "Recent"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs">
                                {catLabel}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge status={String(row.status || "open")} />
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge variant="priority" priority={String(row.priority || "medium")} />
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge variant="ai" aiState={String(row.ai_draft_status || "pending")} />
                            </TableCell>
                            <TableCell className="text-xs font-medium">
                              {!row.agent_id ? (
                                <span className="text-amber-600 dark:text-amber-400 font-mono">
                                  Unassigned
                                </span>
                              ) : (
                                <span>{assigneeName}</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1">
                                {!row.agent_id && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleClaim(Number(row.id))}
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
                                    <DropdownMenuItem onClick={() => handleStatusUpdate(Number(row.id), "in_progress")}>
                                      Set Status: In Progress
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusUpdate(Number(row.id), "resolved")}>
                                      Set Status: Resolved
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusUpdate(Number(row.id), "closed")}>
                                      Set Status: Closed
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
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
