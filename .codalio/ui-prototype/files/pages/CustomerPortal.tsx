import TicketStatusBadge from "../components/TicketStatusBadge";
import { ArrowUpRight, CheckCircle2, Clock, FolderOpen, LifeBuoy, MessageSquare, PlusCircle, RefreshCw, Search } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

function CustomerPortalSection0() {
  const navigate = useNavigate();
  return (
    <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl border border-border bg-card shadow-sm w-full">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 font-mono text-xs">
            <LifeBuoy className="h-3 w-3 mr-1" />
            Customer Support Portal
          </Badge>
          <span className="text-xs font-mono text-muted-foreground">
            Organization: Acme Corp (Enterprise SLA)
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">
          Welcome back, Alex Rivera
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Track your active requests in real time or open a new support ticket. Background updates stream automatically.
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
          onClick={() => navigate("/portal/tickets/new")}
          className="text-xs h-9 gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Submit New Ticket</span>
        </Button>
      </div>
    </section>
  );
}

function CustomerPortalSection1() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [query, setQuery] = useState("");
  const [tickets, setTickets] = useState([
    {
      id: "TKT-1042",
      subject: "Duplicate invoice_paid webhook events after Enterprise upgrade",
      category: "Billing & Webhooks",
      status: "in_progress",
      priority: "high",
      replies: 3,
      updatedAt: "2 mins ago",
    },
    {
      id: "TKT-1038",
      subject: "Configure SAML 2.0 Okta SCIM group provisioning",
      category: "Authentication & SSO",
      status: "open",
      priority: "medium",
      replies: 1,
      updatedAt: "45 mins ago",
    },
    {
      id: "TKT-1031",
      subject: "Export audit logs for Q1 SOC2 compliance review",
      category: "Security & Compliance",
      status: "resolved",
      priority: "low",
      replies: 4,
      updatedAt: "Yesterday",
    },
    {
      id: "TKT-1024",
      subject: "Rate limit 429 burst threshold adjustment on /v2/events",
      category: "API & Integrations",
      status: "closed",
      priority: "urgent",
      replies: 6,
      updatedAt: "3 days ago",
    },
  ]);

  const handleSimulateAgentUpdate = () => {
    setTickets((prev) =>
      prev.map((item) =>
        item.id === "TKT-1038"
          ? {
              ...item,
              status: "in_progress",
              replies: item.replies + 1,
              updatedAt: "Just now (Live SSE)",
            }
          : item
      )
    );
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "active" && (t.status === "open" || t.status === "in_progress")) ||
      (activeTab === "resolved" && (t.status === "resolved" || t.status === "closed"));
    const matchesSearch =
      t.id.toLowerCase().includes(query.toLowerCase()) ||
      t.subject.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase());
    return matchesTab && matchesSearch;
  });
  return (
    <section className="rounded-xl border border-border bg-card overflow-hidden w-full">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-semibold">
              My Support Tickets &amp; Live Resolution Tracker
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Click any ticket to view the live conversation thread or add details for your assigned support engineer.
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
              onClick={handleSimulateAgentUpdate}
              className="h-8 text-xs gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
              <span>Simulate Live Agent Reply</span>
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
              {filteredTickets.map((t) => (
                <TableRow
                  key={t.id}
                  className="cursor-pointer hover:bg-muted/40 transition-colors"
                  onClick={() => navigate(`/portal/tickets/${t.id}`)}
                >
                  <TableCell className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {t.id}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-xs sm:text-sm text-foreground">
                      {t.subject}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[11px] font-normal">
                        {t.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {t.replies} replies
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <TicketStatusBadge status={t.status} />
                  </TableCell>
                  <TableCell>
                    <TicketStatusBadge variant="priority" priority={t.priority} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {t.updatedAt}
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
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </section>
  );
}

export default function CustomerPortal() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-4 w-full min-w-0">
        <CustomerPortalSection0 />
        <CustomerPortalSection1 />
      </div>
    </div>
  );
}
