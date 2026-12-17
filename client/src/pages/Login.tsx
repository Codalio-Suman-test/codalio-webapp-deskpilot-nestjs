import { AlertCircle, ArrowRight, CheckCircle2, Headset, Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, useModelIndex } from "@rhino-dev/rhino-react";
import type { Users as UsersModel } from "../rhino";
import { useUserRole } from "../codalio/useUserRole";
import { DEMO_PRESET_CREDENTIALS } from "../lib/api";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

export default function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, login, setOrganization } = useAuth();
  const { roles, isLoading: roleLoading, hasRole } = useUserRole();
  const { data: usersRes } = useModelIndex<UsersModel>(
    "users",
    { perPage: 50 },
    { enabled: isAuthenticated },
  );

  const [activeId, setActiveId] = useState("agent");
  const [email, setEmail] = useState("alex.rivera@acme.io");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signedInMsg, setSignedInMsg] = useState<string | null>(null);

  // AC-1.5: Redirect authenticated users away from /login to their corresponding role dashboard
  useEffect(() => {
    if (isAuthenticated && !roleLoading && roles.length > 0) {
      if (hasRole("admin")) {
        navigate("/admin", { replace: true });
      } else if (hasRole("agent")) {
        navigate("/agent/tickets", { replace: true });
      } else {
        navigate("/portal", { replace: true });
      }
    }
  }, [isAuthenticated, roleLoading, roles, hasRole, navigate]);

  const serverUsers = usersRes?.data ?? [];

  const presets = useMemo(() => {
    // Demo role buttons only in builds that set VITE_DEMO_LOGINS=true.
    const configs =
      import.meta.env.VITE_DEMO_LOGINS === 'true'
        ? Object.values(DEMO_PRESET_CREDENTIALS)
        : [];
    return configs.map((cfg) => {
      const matchedUser = serverUsers.find(
        (u) => String(u.email || "").toLowerCase() === cfg.email.toLowerCase(),
      );
      const icon =
        cfg.roleKey === "admin"
          ? ShieldCheck
          : cfg.roleKey === "agent"
          ? Headset
          : User;
      return {
        roleKey: cfg.roleKey,
        name: matchedUser?.name ? String(matchedUser.name) : cfg.persona,
        email: matchedUser?.email ? String(matchedUser.email) : cfg.email,
        password: cfg.password,
        role: cfg.roleTitle,
        badge: cfg.badge,
        description: cfg.description,
        route: cfg.route,
        icon,
      };
    });
  }, [serverUsers]);

  const handlePresetLogin = async (preset: (typeof presets)[0]) => {
    setActiveId(preset.roleKey);
    setErrorMsg(null);
    setIsSubmitting(true);
    const result = await login(preset.email, preset.password);
    setIsSubmitting(false);
    if (!result.success) {
      setErrorMsg(result.error || "Invalid email or password");
      return;
    }
    setOrganization(result.organization_slug || "demo-org");
    queryClient.clear();
    setSignedInMsg(`Authenticated as ${preset.email}. Redirecting to ${preset.route}...`);
    navigate(preset.route, { replace: true });
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSignedInMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Email and password are required");
      return;
    }

    setIsSubmitting(true);
    const result = await login(email.trim(), password);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg("Invalid email or password");
      return;
    }

    setOrganization(result.organization_slug || "demo-org");
    queryClient.clear();

    const lower = email.trim().toLowerCase();
    const targetRoute =
      lower.includes("admin") || lower.includes("morgan")
        ? "/admin"
        : lower.includes("jordan") || lower.includes("agent")
        ? "/agent/tickets"
        : "/portal";

    setSignedInMsg(`Authenticated as ${email}. Redirecting to ${targetRoute}...`);
    navigate(targetRoute, { replace: true });
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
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
            {presets.length === 0 ? (
              <Card className="border-border bg-card">
                <CardContent className="text-xs text-muted-foreground leading-relaxed">
                  No demo presets available.
                </CardContent>
              </Card>
            ) : (
              presets.map((preset) => {
                const IconComponent = preset.icon;
                const isSelected = activeId === preset.roleKey;
                return (
                  <Card
                    key={preset.roleKey}
                    data-testid={`preset-card-${preset.roleKey}`}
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
                        type="button"
                        disabled={isSubmitting}
                        data-testid={`demo-login-${preset.roleKey}`}
                        onClick={() => handlePresetLogin(preset)}
                        variant={isSelected ? "default" : "outline"}
                        className="w-full text-xs justify-between"
                      >
                        <span className="flex items-center gap-1.5">
                          {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                          <span>Launch as {preset.name.split(" ")[0]} ({preset.roleKey})</span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })
            )}
          </div>
        </section>

        <section className="py-2 w-full">
          <Card className="max-w-md mx-auto w-full border border-border bg-card rounded-xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Standard Session Authentication</CardTitle>
              <CardDescription className="text-xs">
                Sign in with any DeskPilot workspace email or use a quick preset above
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSignIn} noValidate>
              <CardContent className="space-y-4">
                {errorMsg && (
                  <Alert
                    data-testid="login-error-alert"
                    className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs font-medium">{errorMsg}</AlertDescription>
                  </Alert>
                )}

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
                      name="email"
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
                      name="password"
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
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="login-submit-button"
                  className="w-full text-xs h-9 gap-1.5"
                >
                  <span>{isSubmitting ? "Authenticating..." : "Authenticate & Open Workspace"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      </div>
    </div>
  );
}
