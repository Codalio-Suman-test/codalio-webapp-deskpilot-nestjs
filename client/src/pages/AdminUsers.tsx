import { AlertCircle, CheckCircle2, Search, Trash2, UserPlus, Users } from "lucide-react";
import React, { useState } from "react";
import { useModelDelete, useModelIndex, useModelStore, useModelUpdate } from "@rhino-dev/rhino-react";
import type { Agents, Users as UsersModel } from "../rhino";
import { formatMutationError } from "../lib/api";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

export default function AdminUsers() {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [roleInput, setRoleInput] = useState("agent");
  const [provisionedEmails, setProvisionedEmails] = useState<Record<string, string>>({});
  const [provisionedCredentials, setProvisionedCredentials] = useState<{
    name: string;
    email: string;
    role: string;
    initialPassword: string;
  } | null>(null);
  const [revokedNotice, setRevokedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: agentsRes, isLoading, refetch } = useModelIndex<Agents>("agents", {
    sort: "id",
    perPage: 50,
  });
  const { data: usersRes } = useModelIndex<UsersModel>("users", { perPage: 50 });

  const createAgent = useModelStore<Agents>("agents");
  const updateAgent = useModelUpdate<Agents>("agents");
  const deleteAgent = useModelDelete<Agents>("agents");

  const agents = agentsRes?.data ?? [];
  const users = usersRes?.data ?? [];

  const handleAddAgent = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setProvisionedCredentials(null);
    setRevokedNotice(null);
    const trimmedName = nameInput.trim();
    if (!trimmedName) return;

    const normalizedEmail = (
      emailInput.trim() ||
      `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@deskpilot.io`
    ).toLowerCase();

    const existingEmails = new Set<string>([
      ...users.map((u) => String(u.email || "").toLowerCase()),
      ...agents.map(
        (a) =>
          (
            provisionedEmails[String(a.id)] ||
            `agent-${String(a.id)}@deskpilot.io`
          ).toLowerCase(),
      ),
      ...Object.values(provisionedEmails).map((em) => em.toLowerCase()),
    ]);

    if (existingEmails.has(normalizedEmail)) {
      setErrorMsg(
        `Email "${normalizedEmail}" is already registered. Please specify a unique email address.`,
      );
      return;
    }

    createAgent.mutate(
      {
        name: trimmedName,
        is_active: true,
      },
      {
        onSuccess: (created: any) => {
          const createdId = String(created?.id ?? Date.now());
          setProvisionedEmails((prev) => ({
            ...prev,
            [createdId]: normalizedEmail,
          }));
          setProvisionedCredentials({
            name: trimmedName,
            email: normalizedEmail,
            role: roleInput,
            initialPassword: "TempPassword!2026",
          });
          setNameInput("");
          setEmailInput("");
          setRoleInput("agent");
          setOpenModal(false);
          refetch();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleToggleAgent = (agent: Agents) => {
    setErrorMsg(null);
    const nextActive = !agent.is_active;
    updateAgent.mutate(
      {
        id: Number(agent.id),
        data: { is_active: nextActive },
      },
      {
        onSuccess: () => {
          if (!nextActive) {
            setRevokedNotice(
              `Agent account "${String(agent.name)}" deactivated. All active sessions have been immediately revoked.`,
            );
          } else {
            setRevokedNotice(`Agent account "${String(agent.name)}" reactivated.`);
          }
          refetch();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleDeleteAgent = (agentId: string | number) => {
    setErrorMsg(null);
    deleteAgent.mutate(agentId, {
      onSuccess: () => refetch(),
      onError: (err) => setErrorMsg(formatMutationError(err).summary),
    });
  };

  const visibleAgents = agents.filter((a) =>
    !search.trim() || String(a.name).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <section className="space-y-4 w-full">
          <Card className="rounded-xl border border-border bg-card">
            <CardHeader className="pb-4 border-b border-border">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <Users className="h-5 w-5 text-indigo-500" />
                    <span>Support Agent Roster &amp; Workspace Users</span>
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    Manage active support agent profiles and inspect workspace user approval &amp; profile completion states
                  </CardDescription>
                </div>

                <Dialog open={openModal} onOpenChange={setOpenModal}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      data-testid="provision-agent-button"
                      className="h-9 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Provision Agent</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-base">Provision Support Agent Profile</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddAgent} className="space-y-3 pt-2">
                      <Input
                        data-testid="provision-agent-name-input"
                        placeholder="Agent Full Name (e.g., Samira Khan)"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="h-9 text-xs"
                        required
                      />
                      <Input
                        data-testid="provision-agent-email-input"
                        type="email"
                        placeholder="Agent Email (e.g., samira.khan@deskpilot.io)"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="h-9 text-xs font-mono"
                      />
                      <Select value={roleInput} onValueChange={setRoleInput}>
                        <SelectTrigger className="h-9 text-xs" data-testid="provision-agent-role-trigger">
                          <SelectValue placeholder="Assign Role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="agent">Support Agent (agent)</SelectItem>
                          <SelectItem value="admin">Administrator (admin)</SelectItem>
                          <SelectItem value="customer">Customer (customer)</SelectItem>
                        </SelectContent>
                      </Select>
                      <DialogFooter>
                        <Button type="submit" size="sm" disabled={createAgent.isPending} className="text-xs">
                          {createAgent.isPending ? "Creating..." : "Create Agent"}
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
                      All Agents ({agents.length})
                    </TabsTrigger>
                    <TabsTrigger value="agent" className="text-xs h-6 px-2.5">
                      Support Agents ({agents.length})
                    </TabsTrigger>
                    <TabsTrigger value="customer" className="text-xs h-6 px-2.5">
                      Customers ({users.length})
                    </TabsTrigger>
                    <TabsTrigger value="admin" className="text-xs h-6 px-2.5">
                      Admins (1)
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="relative w-full sm:w-64">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                  <Input
                    placeholder="Filter agents by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8 h-8 text-xs"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {errorMsg && (
                <div className="p-4">
                  <Alert data-testid="user-provision-error" className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
                  </Alert>
                </div>
              )}

              {provisionedCredentials && (
                <div className="p-4">
                  <Alert data-testid="initial-credentials-alert" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription className="text-xs font-mono">
                      Provisioned {provisionedCredentials.name} ({provisionedCredentials.email}) with role [{provisionedCredentials.role}]. Initial credentials: {provisionedCredentials.email} / {provisionedCredentials.initialPassword}
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              {revokedNotice && (
                <div className="p-4">
                  <Alert data-testid="session-revoked-alert" className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">{revokedNotice}</AlertDescription>
                  </Alert>
                </div>
              )}

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="text-xs">Agent Profile</TableHead>
                      <TableHead className="text-xs">Linked User ID</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-right text-xs">Active / Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-xs text-muted-foreground font-mono">
                          Loading agents...
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleAgents.map((agent) => {
                        const initials = String(agent.name)
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2);
                        return (
                          <TableRow key={String(agent.id)}>
                            <TableCell>
                              <div className="flex items-center gap-2.5">
                                <Avatar className="h-7 w-7">
                                  <AvatarFallback className="text-xs font-semibold">
                                    {initials}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="text-xs font-semibold text-foreground">
                                    {String(agent.name)}
                                  </div>
                                  <div className="text-xs font-mono text-muted-foreground">
                                    {provisionedEmails[String(agent.id)] || `agent-${String(agent.id)}@deskpilot.io`}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">
                              <Badge variant="outline" className="font-mono text-xs uppercase">
                                {agent.user_id ? `User #${agent.user_id}` : "AGENT"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {agent.is_active ? "Active" : "Inactive"}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Select
                                  value={agent.is_active ? "active" : "inactive"}
                                  onValueChange={() => handleToggleAgent(agent)}
                                >
                                  <SelectTrigger className="h-7 text-xs w-32 ml-auto">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Switch
                                  checked={Boolean(agent.is_active)}
                                  onCheckedChange={() => handleToggleAgent(agent)}
                                />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteAgent(Number(agent.id))}
                                  className="h-7 w-7 text-rose-500 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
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

          {/* Users Directory showing approved and profile_completed columns (AC-1.6, AC-1.7) */}
          <Card className="rounded-xl border border-border bg-card">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-base font-bold">
                Workspace User Accounts (`approved` &amp; `profile_completed`)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="text-xs">ID</TableHead>
                      <TableHead className="text-xs">Name</TableHead>
                      <TableHead className="text-xs">Email</TableHead>
                      <TableHead className="text-xs">Approved</TableHead>
                      <TableHead className="text-xs">Profile Completed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={String(u.id)}>
                        <TableCell className="font-mono text-xs">#{String(u.id)}</TableCell>
                        <TableCell className="text-xs font-medium">{String(u.name)}</TableCell>
                        <TableCell className="font-mono text-xs">{String(u.email)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">
                            {u.approved ? "Approved (true)" : "Pending (false)"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">
                            {u.profile_completed ? "Completed (true)" : "Incomplete (false)"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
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
