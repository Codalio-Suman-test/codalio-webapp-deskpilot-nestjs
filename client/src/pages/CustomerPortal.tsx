import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowUpRight, FolderOpen, LifeBuoy, MessageSquare, PlusCircle, RefreshCw, Search } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useModelIndex, useOrganization } from "@rhino-dev/rhino-react";
import type { Tickets, Categories } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

export default function CustomerPortal() {
  const navigate = useNavigate();
  const orgSlug = useOrganization();
  const [activeTab, setActiveTab] = useState("all");
  const [query, setQuery] = useState("");

  const { data: ticketsRes, isLoading, refetch } = useModelIndex<Tickets>("tickets", {
    sort: "-id",
    perPage: 50,
  });
  const { data: categoriesRes } = useModelIndex<Categories>("categories", {
    perPage: 50,
  });

  const tickets = ticketsRes?.data ?? [];
  const categories = categoriesRes?.data ?? [];

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[String(c.id)] = String(c.name);
    }
    return map;
  }, [categories]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const status = String(t.status || "open");
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "active" && (status === "open" || status === "in_progress")) ||
        (activeTab === "resolved" && (status === "resolved" || status === "closed"));
      const catName =
        categoryNameById[String(t.category_id)] ||
        String(t.ai_suggested_category || "General Support");
      const matchesSearch =
        !query.trim() ||
        String(t.id).toLowerCase().includes(query.toLowerCase()) ||
        String(t.subject || "").toLowerCase().includes(query.toLowerCase()) ||
        catName.toLowerCase().includes(query.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [tickets, activeTab, query, categoryNameById]);

  const formatTimestamp = (ts: any) => {
    if (!ts) return "Recently updated";
    try {
      return new Date(String(ts)).toLocaleString();
    } catch {
      return String(ts);
    }
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl border border-border bg-card shadow-sm w-full">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 font-mono text-xs">
                <LifeBuoy className="h-3 w-3 mr-1" />
                Customer Support Portal
              </Badge>
              <span className="text-xs font-mono text-muted-foreground">
                Organization: {orgSlug || "demo-org"} (Enterprise SLA)
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
              Welcome back, Alex Rivera
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Track your submitted support requests in real time or open a new support ticket.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/portal/tickets")}
              className="text-xs h-9 gap-1.5"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>All Tickets Archive</span>
            </Button>
            <Button
              size="sm"
              data-testid="new-ticket-button"
              onClick={() => navigate("/portal/tickets/new")}
              className="text-xs h-9 gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Submit New Ticket</span>
            </Button>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card overflow-hidden w-full">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-semibold">
                  My Support Tickets &amp; Live Resolution Tracker
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Click any ticket to view the chronological conversation thread or add follow-up details.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-2.5" />
                  <Input
                    placeholder="Search by ID or subject..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-8 h-8 text-xs"
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  className="h-8 text-xs gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Refresh List</span>
                </Button>
              </div>
            </div>

            <div className="pt-3">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="h-8 bg-muted p-1">
                  <TabsTrigger value="all" className="text-xs h-6 px-3">
                    All Tickets ({tickets.length})
                  </TabsTrigger>
                  <TabsTrigger value="active" className="text-xs h-6 px-3">
                    Open &amp; In Progress ({tickets.filter((t) => t.status === "open" || t.status === "in_progress").length})
                  </TabsTrigger>
                  <TabsTrigger value="resolved" className="text-xs h-6 px-3">
                    Resolved &amp; Closed ({tickets.filter((t) => t.status === "resolved" || t.status === "closed").length})
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="w-28 font-mono text-xs">Ticket ID</TableHead>
                    <TableHead className="text-xs">Subject &amp; Category</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs">Priority</TableHead>
                    <TableHead className="text-xs">Last Activity</TableHead>
                    <TableHead className="text-right text-xs">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-xs text-muted-foreground font-mono">
                        Loading customer tickets from PostgreSQL...
                      </TableCell>
                    </TableRow>
                  ) : filteredTickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-xs text-muted-foreground">
                        No tickets match the current filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTickets.map((t) => {
                      const catLabel =
                        categoryNameById[String(t.category_id)] ||
                        String(t.ai_suggested_category || "Technical Support");
                      return (
                        <TableRow
                          key={String(t.id)}
                          data-testid={`portal-ticket-row-${t.id}`}
                          className="cursor-pointer hover:bg-muted/40 transition-colors"
                          onClick={() => navigate(`/portal/tickets/${t.id}`)}
                        >
                          <TableCell className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            #{String(t.id)}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-xs sm:text-sm text-foreground">
                              {String(t.subject)}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-[11px] font-normal">
                                {catLabel}
                              </Badge>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                Thread active
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <TicketStatusBadge status={String(t.status || "open")} />
                          </TableCell>
                          <TableCell>
                            <TicketStatusBadge variant="priority" priority={String(t.priority || "medium")} />
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {formatTimestamp(t.last_activity_at || t.submitted_at)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/portal/tickets/${t.id}`);
                              }}
                              className="h-7 text-xs gap-1"
                            >
                              <span>View Thread</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </section>
      </div>
    </div>
  );
}
