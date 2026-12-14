import { Search, UserPlus, Users } from "lucide-react";
import React, { useState } from "react";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

function AdminUsersSection0() {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [roleInput, setRoleInput] = useState("agent");

  const [roster, setRoster] = useState([
    {
      id: "u1",
      name: "Jordan Chen",
      initials: "JC",
      email: "jordan.chen@deskpilot.io",
      org: "DeskPilot Core Support",
      role: "agent",
    },
    {
      id: "u2",
      name: "Morgan Vance",
      initials: "MV",
      email: "morgan.vance@deskpilot.io",
      org: "DeskPilot Operations",
      role: "admin",
    },
    {
      id: "u3",
      name: "Alex Rivera",
      initials: "AR",
      email: "alex.rivera@acme.io",
      org: "Acme Corp (Enterprise)",
      role: "customer",
    },
    {
      id: "u4",
      name: "Priya Patel",
      initials: "PP",
      email: "priya.patel@deskpilot.io",
      org: "DeskPilot Core Support",
      role: "agent",
    },
    {
      id: "u5",
      name: "Elena Rostova",
      initials: "ER",
      email: "elena@fincore.io",
      org: "FinCore Global",
      role: "customer",
    },
  ]);

  const handleRoleChange = (id: string, newRole: string) => {
    setRoster((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.trim()) return;
    const initials = nameInput
      .split(" ")
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    setRoster((prev) => [
      ...prev,
      {
        id: `u_${Date.now()}`,
        name: nameInput,
        initials: initials || "DP",
        email: emailInput,
        org: roleInput === "customer" ? "External Customer Org" : "DeskPilot Support",
        role: roleInput,
      },
    ]);
    setNameInput("");
    setEmailInput("");
    setOpenModal(false);
  };

  const visibleUsers = roster.filter((u) => {
    const matchTab = tab === "all" || u.role === tab;
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.org.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });
  return (
    <section className="space-y-4 w-full">
      <Card className="rounded-xl border border-border bg-card">
        <CardHeader className="pb-4 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-500" />
                <span>Agent &amp; Customer Roster with Role Provisioning</span>
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Manage RBAC permissions across Support Customers, Triage Agents, and Workspace Administrators
              </CardDescription>
            </div>

            <Dialog open={openModal} onOpenChange={setOpenModal}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-9 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white">
                  <UserPlus className="h-4 w-4" />
                  <span>Provision User</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-base">Provision Workspace User</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddUser} className="space-y-3 pt-2">
                  <Input
                    placeholder="Full Name (e.g., Samira Khan)"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                  <Input
                    type="email"
                    placeholder="Email (e.g., samira@deskpilot.io)"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                  <Select value={roleInput} onValueChange={setRoleInput}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="agent">Support Agent</SelectItem>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                  <DialogFooter>
                    <Button type="submit" size="sm" className="text-xs">
                      Create Account
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="h-8 bg-muted p-1">
                <TabsTrigger value="all" className="text-xs h-6 px-2.5">
                  All Users ({roster.length})
                </TabsTrigger>
                <TabsTrigger value="agent" className="text-xs h-6 px-2.5">
                  Support Agents ({roster.filter((u) => u.role === "agent").length})
                </TabsTrigger>
                <TabsTrigger value="customer" className="text-xs h-6 px-2.5">
                  Customers ({roster.filter((u) => u.role === "customer").length})
                </TabsTrigger>
                <TabsTrigger value="admin" className="text-xs h-6 px-2.5">
                  Admins ({roster.filter((u) => u.role === "admin").length})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
              <Input
                placeholder="Filter by name, email, or org..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">User</TableHead>
                  <TableHead className="text-xs">Organization</TableHead>
                  <TableHead className="text-xs">RBAC Role</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-right text-xs">Change Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleUsers.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-xs font-semibold">
                            {u.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-xs font-semibold text-foreground">{u.name}</div>
                          <div className="text-xs font-mono text-muted-foreground">{u.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">{u.org}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs uppercase">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Select
                        value={u.role}
                        onValueChange={(val) => handleRoleChange(u.id, val)}
                      >
                        <SelectTrigger className="h-7 text-xs w-32 ml-auto">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="customer">Customer</SelectItem>
                          <SelectItem value="agent">Agent</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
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

export default function AdminUsers() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <AdminUsersSection0 />
      </div>
    </div>
  );
}
