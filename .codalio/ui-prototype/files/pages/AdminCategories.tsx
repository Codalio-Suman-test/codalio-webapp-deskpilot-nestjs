import { Edit3, PlusCircle, Sparkles, Tags } from "lucide-react";
import React, { useState } from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Textarea } from "../components/ui/textarea";

function AdminCategoriesSection0() {
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newKeywords, setNewKeywords] = useState("");
  const [categories, setCategories] = useState([
    {
      id: "c1",
      name: "Billing & Webhooks",
      keywords: ["invoice_paid", "stripe", "webhook", "idempotency", "seat upgrade"],
      sla: "1 hour",
      tickets: 142,
      active: true,
    },
    {
      id: "c2",
      name: "Authentication & SSO",
      keywords: ["saml", "okta", "scim", "jwt", "mfa", "certificate"],
      sla: "1 hour",
      tickets: 108,
      active: true,
    },
    {
      id: "c3",
      name: "API & Integrations",
      keywords: ["429", "rate limit", "rest", "sse", "sdk", "payload"],
      sla: "2 hours",
      tickets: 89,
      active: true,
    },
    {
      id: "c4",
      name: "Security & Compliance",
      keywords: ["soc2", "audit log", "gdpr", "hipaa", "penetration"],
      sla: "4 hours",
      tickets: 48,
      active: true,
    },
    {
      id: "c5",
      name: "Infrastructure & TLS",
      keywords: ["custom domain", "cname", "tls", "502", "latency"],
      sla: "30 mins",
      tickets: 31,
      active: true,
    },
  ]);

  const handleToggle = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const kwList = newKeywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setCategories((prev) => [
      ...prev,
      {
        id: `c_${Date.now()}`,
        name: newName,
        keywords: kwList.length > 0 ? kwList : ["custom-triage"],
        sla: "2 hours",
        tickets: 0,
        active: true,
      },
    ]);
    setNewName("");
    setNewKeywords("");
    setModalOpen(false);
  };
  return (
    <section className="space-y-4 w-full">
      <Card className="rounded-xl border border-border bg-card">
        <CardHeader className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Tags className="h-5 w-5 text-indigo-500" />
              <span>Classification Taxonomy &amp; AI Routing Keywords</span>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Configure deterministic keyword triggers and LLM system hints for automatic ticket categorization
            </CardDescription>
          </div>

          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-9 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white">
                <PlusCircle className="h-4 w-4" />
                <span>Add Category</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-base">Create Taxonomy Category</DialogTitle>
                <DialogDescription className="text-xs">
                  New categories become immediately available to the PostgreSQL AI triage worker.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddCategory} className="space-y-3 pt-2">
                <div className="space-y-1">
                  <Label className="text-xs">Category Name</Label>
                  <Input
                    placeholder="e.g., Data Residency & GDPR"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">AI Routing Keywords (comma-separated)</Label>
                  <Textarea
                    rows={3}
                    placeholder="gdpr, eu-central, data export, retention, dpa"
                    value={newKeywords}
                    onChange={(e) => setNewKeywords(e.target.value)}
                    className="text-xs"
                    required
                  />
                </div>
                <DialogFooter>
                  <Button type="submit" size="sm" className="text-xs">
                    Save Category
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Category Name</TableHead>
                  <TableHead className="text-xs">AI Routing Keywords &amp; Prompts</TableHead>
                  <TableHead className="text-xs">Default SLA</TableHead>
                  <TableHead className="text-xs">Ticket Count</TableHead>
                  <TableHead className="text-right text-xs">Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-semibold text-xs sm:text-sm text-foreground">
                      {cat.name}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {cat.keywords.map((kw) => (
                          <Badge
                            key={kw}
                            variant="outline"
                            className="font-mono text-[11px] bg-indigo-500/5 border-indigo-500/20"
                          >
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {cat.sla}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{cat.tickets}</TableCell>
                    <TableCell className="text-right">
                      <Switch
                        checked={cat.active}
                        onCheckedChange={() => handleToggle(cat.id)}
                      />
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

export default function AdminCategories() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <AdminCategoriesSection0 />
      </div>
    </div>
  );
}
