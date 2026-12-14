import { ArrowLeft, CheckCircle2, Database, Send, ShieldAlert, Sparkles } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";

function CustomerNewTicketSection0() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Billing & Webhooks");
  const [priority, setPriority] = useState("high");
  const [description, setDescription] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedTicket("TKT-1044");
    window.setTimeout(() => {
      navigate("/portal/tickets/TKT-1042");
    }, 900);
  };
  return (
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
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {submittedTicket && (
                <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle className="text-xs font-semibold">
                    Ticket #{submittedTicket} Created &amp; AI Triage Enqueued!
                  </AlertTitle>
                  <AlertDescription className="text-xs mt-1">
                    Background job `job_9489c` inserted into `background_jobs`. Redirecting to thread view...
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="ticket-subject" className="text-xs font-medium">
                  Subject / Summary *
                </Label>
                <Input
                  id="ticket-subject"
                  placeholder="e.g., Webhook signature verification failing on v2.4 endpoint"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Billing & Webhooks">Billing &amp; Webhooks</SelectItem>
                      <SelectItem value="Authentication & SSO">Authentication &amp; SSO</SelectItem>
                      <SelectItem value="API & Integrations">API &amp; Integrations</SelectItem>
                      <SelectItem value="Security & Compliance">Security &amp; Compliance</SelectItem>
                      <SelectItem value="General Inquiry">General Inquiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Impact Priority</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - General question or minor issue</SelectItem>
                      <SelectItem value="medium">Medium - Standard operational issue</SelectItem>
                      <SelectItem value="high">High - Production feature impaired</SelectItem>
                      <SelectItem value="urgent">Urgent - Critical outage or blocker</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ticket-desc" className="text-xs font-medium">
                  Detailed Description &amp; Reproduction Steps *
                </Label>
                <Textarea
                  id="ticket-desc"
                  rows={6}
                  placeholder="Include request IDs, timestamps, or error payloads..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="text-xs"
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubject("Production webhook 502 Bad Gateway on invoice.created");
                  setCategory("Billing & Webhooks");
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
                className="text-xs h-9 gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Ticket &amp; Enqueue AI Job</span>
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
                When you click <strong>Submit Ticket</strong>, DeskPilot commits your ticket and a `background_jobs` row in a single ACID PostgreSQL transaction.
              </p>
              <div className="rounded-lg border border-border bg-card p-3 font-mono space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">1. PG Transaction:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">COMMITTED</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">2. Worker Claim:</span>
                  <span className="text-indigo-600 dark:text-indigo-400">SKIP LOCKED</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">3. AI Copilot Draft:</span>
                  <span>~1.4s latency</span>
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
                <span>Medium / Low</span>
                <span className="font-mono font-semibold text-foreground">&lt; 4 hours</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

export default function CustomerNewTicket() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <CustomerNewTicketSection0 />
      </div>
    </div>
  );
}
