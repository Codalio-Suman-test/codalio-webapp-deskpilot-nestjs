import { AlertCircle, ArrowLeft, CheckCircle2, Send, ShieldAlert, Sparkles } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useModelIndex, useModelStore } from "@rhino-dev/rhino-react";
import type { Categories, Tickets } from "../rhino";
import { formatMutationError } from "../lib/api";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";

export default function CustomerNewTicket() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [priority, setPriority] = useState<string>("high");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [createdId, setCreatedId] = useState<number | string | null>(null);

  const { data: categoriesRes } = useModelIndex<Categories>("categories", {
    perPage: 50,
  });
  const categories = (categoriesRes?.data ?? []).filter((c) => c.is_active !== false);

  const createTicket = useModelStore<Tickets>("tickets");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const trimmedSubject = subject.trim();
    const trimmedDesc = description.trim();
    const localErrors: Record<string, string[]> = {};

    if (!trimmedSubject) {
      localErrors.subject = ["Subject is required"];
    } else if (trimmedSubject.length > 255) {
      localErrors.subject = ["Subject must be 255 characters or fewer"];
    }

    if (!trimmedDesc) {
      localErrors.description = ["Description is required"];
    }

    if (!priority) {
      localErrors.priority = ["Priority selection is required"];
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setErrorMsg(
        Object.values(localErrors)
          .flat()
          .join(" • "),
      );
      return;
    }

    const payload: Partial<Tickets> = {
      subject: trimmedSubject,
      description: trimmedDesc,
      priority,
      ...(categoryId ? { category_id: Number(categoryId) } : {}),
    };

    createTicket.mutate(payload, {
      onSuccess: (record: any) => {
        const newId = record?.id;
        setCreatedId(newId);
        navigate(`/portal/tickets/${newId}`);
      },
      onError: (err: any) => {
        const formatted = formatMutationError(err, "Failed to submit ticket");
        setErrorMsg(formatted.summary);
        setFieldErrors(formatted.fieldErrors);
      },
    });
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <section className="space-y-4 w-full">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/portal")}
              className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Customer Portal</span>
            </Button>
            <Badge variant="outline" className="font-mono text-xs">
              Auto-Enqueues PG AI Job
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-border bg-card">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Submit New Support Ticket</CardTitle>
                <CardDescription className="text-xs">
                  Provide details about your issue. Our PostgreSQL background worker will immediately run AI triage to route your request to the right engineer.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit} noValidate>
                <CardContent className="space-y-4">
                  {errorMsg && (
                    <Alert
                      data-testid="ticket-validation-alert"
                      className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle className="text-xs font-semibold">Validation Error</AlertTitle>
                      <AlertDescription className="text-xs mt-1">{errorMsg}</AlertDescription>
                    </Alert>
                  )}

                  {createdId && (
                    <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertTitle className="text-xs font-semibold">
                        Ticket #{String(createdId)} Created!
                      </AlertTitle>
                      <AlertDescription className="text-xs mt-1">
                        Redirecting to ticket thread...
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="ticket-subject" className="text-xs font-medium">
                      Subject / Summary *
                    </Label>
                    <Input
                      id="ticket-subject"
                      name="subject"
                      placeholder="e.g., Webhook signature verification failing on v2.4 endpoint"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="h-9 text-xs"
                    />
                    {fieldErrors.subject && (
                      <p className="text-xs text-rose-600 font-medium">{fieldErrors.subject.join(", ")}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Category (Optional)</Label>
                      <Select value={categoryId} onValueChange={setCategoryId}>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue placeholder="Let AI Copilot Auto-Categorize" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={String(c.id)} value={String(c.id)}>
                              {String(c.name)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Impact Priority *</Label>
                      <Select value={priority} onValueChange={setPriority}>
                        <SelectTrigger className="h-9 text-xs" data-testid="priority-select-trigger">
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low - General question or minor issue</SelectItem>
                          <SelectItem value="medium">Normal / Medium - Standard operational issue</SelectItem>
                          <SelectItem value="high">High - Production feature impaired</SelectItem>
                          <SelectItem value="urgent">Urgent - Critical outage or blocker</SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldErrors.priority && (
                        <p className="text-xs text-rose-600 font-medium">{fieldErrors.priority.join(", ")}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="ticket-desc" className="text-xs font-medium">
                      Detailed Description &amp; Reproduction Steps *
                    </Label>
                    <Textarea
                      id="ticket-desc"
                      name="description"
                      rows={6}
                      placeholder="Include request IDs, timestamps, or error payloads..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="text-xs"
                    />
                    {fieldErrors.description && (
                      <p className="text-xs text-rose-600 font-medium">{fieldErrors.description.join(", ")}</p>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubject("Production webhook 502 Bad Gateway on invoice.created");
                      setPriority("urgent");
                      setDescription(
                        "Starting at 14:20 UTC, our production webhook listener began timing out and receiving duplicate retries without an idempotency key header. Request ID: req_99281a."
                      );
                    }}
                    className="text-xs h-9"
                  >
                    Fill Demo Outage Payload
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={createTicket.isPending}
                    data-testid="submit-ticket-button"
                    className="text-xs h-9 gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {createTicket.isPending ? "Submitting..." : "Submit Ticket & Enqueue AI Job"}
                    </span>
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <div className="space-y-4">
              <Card className="border-indigo-500/30 bg-indigo-950/5 dark:bg-indigo-950/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-500" />
                    <span>Instant AI Triage Pipeline</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                  <p>
                    When you click <strong>Submit Ticket</strong>, DeskPilot commits your ticket in PostgreSQL with status initialized to <strong>Open</strong>.
                  </p>
                  <div className="rounded-lg border border-border bg-card p-3 font-mono space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">1. PG Transaction:</span>
                      <span className="text-emerald-600 dark:text-emerald-400">COMMITTED</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">2. Initial Status:</span>
                      <span className="text-indigo-600 dark:text-indigo-400">OPEN</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-amber-500" />
                    <span>Enterprise SLA Guarantees</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Urgent Priority</span>
                    <span className="font-mono font-semibold text-foreground">&lt; 15 mins</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>High Priority</span>
                    <span className="font-mono font-semibold text-foreground">&lt; 1 hour</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Normal / Low</span>
                    <span className="font-mono font-semibold text-foreground">&lt; 4 hours</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
