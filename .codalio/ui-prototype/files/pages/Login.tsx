import { ArrowRight, CheckCircle2, Headset, Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

function LoginSection0() {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState("agent");

  const presets = [
    {
      id: "customer",
      name: "Alex Rivera",
      email: "alex.rivera@acme.io",
      role: "Support Customer (Acme Corp)",
      badge: "ROLE_CUSTOMER",
      description:
        "Submit tickets, view real-time status updates, and reply on active threads with zero internal clutter.",
      route: "/portal",
      icon: User,
    },
    {
      id: "agent",
      name: "Jordan Chen",
      email: "jordan.chen@deskpilot.io",
      role: "Senior Support Agent",
      badge: "ROLE_AGENT",
      description:
        "High-density inbox triage, keyboard shortcuts, and one-click AI Copilot draft insertion.",
      route: "/agent/tickets",
      icon: Headset,
    },
    {
      id: "admin",
      name: "Morgan Vance",
      email: "morgan.vance@deskpilot.io",
      role: "Support Administrator",
      badge: "ROLE_ADMIN",
      description:
        "Manage taxonomy categories, agent rosters, SLA analytics, and PostgreSQL queue worker health.",
      route: "/admin/analytics",
      icon: ShieldCheck,
    },
  ];
  return (
    <section className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <Badge className="mb-2 bg-indigo-600 text-white hover:bg-indigo-600 font-mono text-xs">
            <Sparkles className="h-3 w-3 mr-1" />
            Instant Evaluators Mode
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            One-Click Demo Role Presets
          </h1>
          <p className="text-sm text-muted-foreground">
            Switch between pre-seeded Customer, Support Agent, and Administrator sessions without entering credentials.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {presets.map((preset) => {
          const IconComponent = preset.icon;
          const isSelected = activeId === preset.id;
          return (
            <Card
              key={preset.id}
              className={`flex flex-col justify-between transition-all ${
                isSelected
                  ? "border-indigo-500 ring-1 ring-indigo-500/40 bg-indigo-950/5 dark:bg-indigo-950/20"
                  : "border-border bg-card"
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {preset.badge}
                  </Badge>
                </div>
                <CardTitle className="text-base font-semibold pt-2">{preset.name}</CardTitle>
                <CardDescription className="text-xs font-mono">{preset.email}</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                <p className="font-medium text-foreground mb-1">{preset.role}</p>
                <p>{preset.description}</p>
              </CardContent>
              <CardFooter className="pt-2">
                <Button
                  onClick={() => {
                    setActiveId(preset.id);
                    navigate(preset.route);
                  }}
                  variant={isSelected ? "default" : "outline"}
                  className="w-full text-xs justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    <span>Launch as {preset.name.split(" ")[0]}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

function LoginSection1() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("jordan.chen@deskpilot.io");
  const [password, setPassword] = useState("••••••••••••");
  const [remember, setRemember] = useState(true);
  const [signedInMsg, setSignedInMsg] = useState("");

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const targetRoute = email.includes("alex")
      ? "/portal"
      : email.includes("morgan")
      ? "/admin/analytics"
      : "/agent/tickets";
    setSignedInMsg(`Authenticated as ${email}. Redirecting to ${targetRoute}...`);
    window.setTimeout(() => {
      navigate(targetRoute);
    }, 500);
  };
  return (
    <section className="py-2 w-full">
      <Card className="max-w-md mx-auto w-full border border-border bg-card rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Standard Session Authentication</CardTitle>
          <CardDescription className="text-xs">
            Sign in with any DeskPilot workspace email or use a quick preset above
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSignIn}>
          <CardContent className="space-y-4">
            {signedInMsg && (
              <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription className="text-xs">{signedInMsg}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="text-xs">Workspace Email</Label>
              <div className="relative">
                <Mail className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 text-xs h-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password" className="text-xs">Password / Session Token</Label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
                <Input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 text-xs h-9"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-border"
                />
                <span>Persist HTTP-only session cookie</span>
              </label>
              <span className="font-mono text-muted-foreground">JWT + PG Session</span>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full text-xs h-9 gap-1.5">
              <span>Authenticate &amp; Open Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardFooter>
        </form>
      </Card>
    </section>
  );
}

export default function Login() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <LoginSection0 />
        <LoginSection1 />
      </div>
    </div>
  );
}
