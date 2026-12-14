import { useState, useEffect, useCallback } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, useOrganization } from "@rhino-dev/rhino-react";
import {
  LayoutDashboard,
  LifeBuoy,
  Headset,
  ShieldCheck,
  Terminal,
  LogIn,
  LogOut,
  Sun,
  Moon,
  Menu,
  Sparkles,
  Keyboard,
  Search,
} from "lucide-react";
import { useUserRole } from "../codalio/useUserRole";
import { DEMO_PRESET_CREDENTIALS, api } from "../lib/api";
import LivePollingIndicator from "./LivePollingIndicator";
import RoleSwitcherBar from "./RoleSwitcherBar";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";

export default function Layout() {
  const [isDark, setIsDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, login, logout, setOrganization } = useAuth();
  const orgSlug = useOrganization();
  const { hasRole } = useUserRole();

  const activeRoleSlug = hasRole("admin")
    ? "admin"
    : hasRole("agent")
    ? "agent"
    : hasRole("customer")
    ? "customer"
    : undefined;

  const handlePollSync = useCallback(async () => {
    try {
      await api.get("/health");
    } catch {
      // ignore background probe failure
    }
    await queryClient.refetchQueries();
  }, [queryClient]);

  const handleRoleSwitch = useCallback(
    async (roleId: string) => {
      if (roleId === "api") {
        navigate("/api");
        return;
      }
      const preset = DEMO_PRESET_CREDENTIALS[roleId];
      if (!preset) return;
      const result = await login(preset.email, preset.password);
      if (result.success) {
        setOrganization(result.organization_slug || preset.orgSlug);
        queryClient.clear();
        navigate(preset.route);
      }
    },
    [login, setOrganization, queryClient, navigate],
  );

  const handleLogout = useCallback(async () => {
    await logout();
    queryClient.clear();
    navigate("/login", { replace: true });
  }, [logout, queryClient, navigate]);

  useEffect(() => {
    const saved = window.localStorage.getItem("deskpilot-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("deskpilot-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("deskpilot-theme", "light");
    }
  };

  // Single-segment primary navigation items
  const primaryNavItems = [
    { to: "/", label: "Command Center", icon: LayoutDashboard, end: true },
    { to: "/portal", label: "Customer Portal", icon: LifeBuoy, end: false },
    { to: "/agent", label: "Agent Workspace", icon: Headset, end: false, count: 7 },
    { to: "/admin", label: "Admin Console", icon: ShieldCheck, end: false },
    { to: "/api", label: "API Diagnostics", icon: Terminal, end: false },
    { to: "/login", label: "Sign In", icon: LogIn, end: true },
  ];

  // Contextual sub-navigation based on active surface
  const contextualLinks = location.pathname.startsWith("/portal")
    ? [
        { to: "/portal", label: "Portal Overview" },
        { to: "/portal/tickets", label: "My Tickets" },
        { to: "/portal/tickets/new", label: "Submit Ticket" },
        { to: "/portal/tickets/1", label: "Ticket #1" },
      ]
    : location.pathname.startsWith("/agent")
    ? [
        { to: "/agent", label: "Triage Dashboard" },
        { to: "/agent/tickets", label: "Queue List" },
        { to: "/agent/tickets/1", label: "Active Ticket #1" },
      ]
    : location.pathname.startsWith("/admin")
    ? [
        { to: "/admin", label: "Overview" },
        { to: "/admin/analytics", label: "Analytics" },
        { to: "/admin/categories", label: "Categories" },
        { to: "/admin/users", label: "Users & Roles" },
        { to: "/admin/system-health", label: "Worker Health" },
      ]
    : location.pathname.startsWith("/api")
    ? [
        { to: "/api", label: "API Explorer" },
        { to: "/api/tickets", label: "Tickets Endpoint" },
        { to: "/api/events", label: "SSE Stream" },
        { to: "/api/health", label: "Health Probe" },
      ]
    : [];

  const quickJumpRoutes = [
    { label: "Customer Portal Home (Alex)", route: "/portal", tag: "Customer" },
    { label: "Submit New Support Ticket", route: "/portal/tickets/new", tag: "Customer" },
    { label: "Agent Triage Queue (Jordan)", route: "/agent/tickets", tag: "Agent" },
    { label: "Inspect Ticket #1 + AI Copilot", route: "/agent/tickets/1", tag: "Agent" },
    { label: "Admin Analytics & SLA Telemetry", route: "/admin/analytics", tag: "Admin" },
    { label: "PostgreSQL Queue & Worker Health", route: "/admin/system-health", tag: "Admin" },
    { label: "REST & SSE API Explorer", route: "/api", tag: "API" },
  ].filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.tag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border bg-card z-30">
        <div className="h-16 flex items-center justify-between px-5 border-b border-border">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-foreground">
                DeskPilot
              </span>
              <span className="block font-mono text-[11px] text-muted-foreground">
                v2.4 • PG+AI Triage
              </span>
            </div>
          </NavLink>
        </div>

        <div className="p-3 flex-1 overflow-y-auto space-y-6">
          <nav className="space-y-1">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center justify-between whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.count ? (
                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500/15 px-1.5 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                      {item.count}
                    </span>
                  ) : null}
                </NavLink>
              );
            })}
          </nav>

          {contextualLinks.length > 0 && (
            <div className="pt-4 border-t border-border">
              <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Surface Views
              </div>
              <div className="space-y-1">
                {contextualLinks.map((sub) => (
                  <NavLink
                    key={sub.to}
                    to={sub.to}
                    end
                    className={({ isActive }) =>
                      `block whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-muted text-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      }`
                    }
                  >
                    {sub.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-border bg-muted/30 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span className="font-mono">PG Queue Worker</span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              0.4s latency
            </span>
          </div>
          <Dialog open={cmdOpen} onOpenChange={setCmdOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="w-full justify-between text-xs h-8 bg-card">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Search className="h-3.5 w-3.5" />
                  <span>Quick Jump...</span>
                </span>
                <kbd className="font-mono text-[11px] bg-muted px-1.5 py-0.5 rounded border border-border">
                  ⌘K
                </kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-base">Quick Jump & Triage Navigation</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                <Input
                  placeholder="Filter surfaces, tickets, or diagnostics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 text-sm"
                />
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {quickJumpRoutes.map((item) => (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        setCmdOpen(false);
                        navigate(item.route);
                      }}
                      className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-muted transition-colors"
                    >
                      <span className="font-medium text-foreground">{item.label}</span>
                      <span className="font-mono text-[11px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                        {item.tag}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="md:hidden h-9 w-9">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-4">
                  <SheetHeader className="pb-4 border-b border-border">
                    <SheetTitle className="flex items-center gap-2 text-left">
                      <Sparkles className="h-4 w-4 text-indigo-600" />
                      <span>DeskPilot</span>
                    </SheetTitle>
                  </SheetHeader>
                  <nav className="mt-4 space-y-1">
                    {primaryNavItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={item.end}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                              isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`
                          }
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </nav>
                </SheetContent>
              </Sheet>

              <LivePollingIndicator onPoll={handlePollSync} />
            </div>

            <div className="flex items-center gap-2">
              {isAuthenticated && orgSlug && (
                <span className="hidden sm:inline-flex items-center rounded-md border border-border bg-muted px-2.5 py-1 font-mono text-xs text-muted-foreground">
                  Org: {orgSlug}
                  {activeRoleSlug ? ` (${activeRoleSlug})` : ""}
                </span>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCmdOpen(true)}
                className="hidden sm:inline-flex h-8 text-xs gap-1.5"
              >
                <Keyboard className="h-3.5 w-3.5 text-indigo-500" />
                <span>Shortcuts</span>
              </Button>
              {isAuthenticated && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  data-testid="logout-button"
                  className="h-8 text-xs gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5 text-rose-500" />
                  <span>Sign Out</span>
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                className="h-8 w-8"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Sub-bar with 1-click Demo Role Switcher */}
          <div className="px-4 sm:px-6 lg:px-8 py-2 border-t border-border/60 bg-muted/20">
            <RoleSwitcherBar currentRole={activeRoleSlug} onRoleChange={handleRoleSwitch} />
          </div>
        </header>

        {/* Page Frame with single canonical gutter */}
        <main className="w-full min-w-0 flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
