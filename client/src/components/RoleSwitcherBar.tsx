import { useNavigate, useLocation } from "react-router-dom";
import { User, Headset, ShieldCheck, Terminal, Sparkles } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export default function RoleSwitcherBar({
  currentRole,
  onRoleChange,
  className,
}: {
  currentRole?: string;
  onRoleChange?: (role: string) => void | Promise<void>;
  className?: string;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const roles = [
    { roleKey: "customer", label: "Customer", persona: "Alex", route: "/portal", icon: User },
    { roleKey: "agent", label: "Agent", persona: "Jordan", route: "/agent/tickets", icon: Headset },
    { roleKey: "admin", label: "Admin", persona: "Morgan", route: "/admin", icon: ShieldCheck },
    { roleKey: "api", label: "API / Queue", persona: "Dev", route: "/api", icon: Terminal },
  ];

  const inferredRole =
    currentRole ||
    (location.pathname.startsWith("/portal")
      ? "customer"
      : location.pathname.startsWith("/agent")
      ? "agent"
      : location.pathname.startsWith("/admin")
      ? "admin"
      : location.pathname.startsWith("/api")
      ? "api"
      : "agent");

  const activeRole = inferredRole;

  const handleSwitch = async (r: { roleKey: string; route: string }) => {
    if (onRoleChange) {
      await onRoleChange(r.roleKey);
    } else {
      navigate(r.route);
    }
  };
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-3 py-1.5 ${className || ""}`}>
    <div className="flex items-center gap-2">
    <Badge variant="outline" className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 text-xs font-mono">
    <Sparkles className="h-3 w-3 mr-1" />
    Demo Persona Switcher
    </Badge>
    <span className="text-xs text-muted-foreground hidden lg:inline">
    Zero-setup 1-click session switching across Customer, Agent & Admin surfaces
    </span>
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
    {roles.map((r) => {
    const IconComponent = r.icon;
    const isActive = activeRole === r.roleKey;
    return (
    <Button
    key={r.roleKey}
    size="sm"
    variant={isActive ? "default" : "outline"}
    onClick={() => handleSwitch(r)}
    className={`h-7 text-xs px-2.5 gap-1.5 ${
    isActive
    ? "bg-primary text-primary-foreground shadow-sm"
    : "bg-card text-foreground hover:bg-muted"
    }`}
    >
    <IconComponent className="h-3.5 w-3.5" />
    <span>{r.label}</span>
    <span className="font-mono text-[11px] opacity-75 hidden sm:inline">({r.persona})</span>
    </Button>
    );
    })}
    </div>
    </div>
  );
}

export { RoleSwitcherBar };
