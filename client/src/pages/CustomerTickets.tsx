import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowUpRight, PlusCircle, Search } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useModelIndex } from "@rhino-dev/rhino-react";
import type { Tickets, Categories } from "../rhino";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

export default function CustomerTickets() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const { data: ticketsRes, isLoading } = useModelIndex<Tickets>("tickets", {
    sort: "-id",
    perPage: 50,
  });
  const { data: categoriesRes } = useModelIndex<Categories>("categories", {
    perPage: 50,
  });

  const allTickets = ticketsRes?.data ?? [];
  const categories = categoriesRes?.data ?? [];

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[String(c.id)] = String(c.name);
    }
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    return allTickets.filter((t) => {
      const matchStatus = statusFilter === "all" || String(t.status) === statusFilter;
      const matchPri = priorityFilter === "all" || String(t.priority) === priorityFilter;
      const catName =
        categoryNameById[String(t.category_id)] ||
        String(t.ai_suggested_category || "Technical Support");
      const matchSearch =
        !search.trim() ||
        String(t.id).toLowerCase().includes(search.toLowerCase()) ||
        String(t.subject || "").toLowerCase().includes(search.toLowerCase()) ||
        catName.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchPri && matchSearch;
    });
  }, [allTickets, statusFilter, priorityFilter, search, categoryNameById]);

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
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <section className="space-y-4 w-full">
          <Card className="border-border bg-card">
            <CardHeader className="pb-4 border-b border-border">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-xl font-bold">Customer Ticket History &amp; Filters</CardTitle>
                  <CardDescription className="text-xs mt-1">
                    Complete archive of support tickets submitted by your customer profile
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => navigate("/portal/tickets/new")}
                  className="h-9 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>New Support Ticket</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-2.5" />
                  <Input
                    placeholder="Filter by ticket ID, keyword, or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8 h-9 text-xs"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Filter by Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Filter by Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="font-mono text-xs">ID</TableHead>
                      <TableHead className="text-xs">Subject</TableHead>
                      <TableHead className="text-xs">Category</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Priority</TableHead>
                      <TableHead className="text-xs">Updated</TableHead>
                      <TableHead className="text-right text-xs">Thread</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-xs text-muted-foreground font-mono">
                          Loading tickets...
                        </TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((item) => {
                        const catName =
                          categoryNameById[String(item.category_id)] ||
                          String(item.ai_suggested_category || "Technical Support");
                        return (
                          <TableRow
                            key={String(item.id)}
                            onClick={() => navigate(`/portal/tickets/${item.id}`)}
                            className="cursor-pointer hover:bg-muted/40"
                          >
                            <TableCell className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                              #{String(item.id)}
                            </TableCell>
                            <TableCell className="text-xs sm:text-sm font-medium text-foreground">
                              {String(item.subject)}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs">
                                {catName}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge status={String(item.status || "open")} />
                            </TableCell>
                            <TableCell>
                              <TicketStatusBadge variant="priority" priority={String(item.priority || "medium")} />
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">
                              {formatTimestamp(item.last_activity_at || item.submitted_at)}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/portal/tickets/${item.id}`);
                                }}
                                className="h-7 text-xs gap-1"
                              >
                                <span>Open</span>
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
          </Card>
        </section>
      </div>
    </div>
  );
}
