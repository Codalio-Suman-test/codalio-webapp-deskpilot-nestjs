import { ArrowRight, Database, FileJson, Radio, Terminal } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

function ApiExplorerSection0() {
  const navigate = useNavigate();
  const endpoints = [
    {
      method: "GET 200",
      path: "/api/tickets",
      description:
        "Paginated tickets payload with embedded AI draft status, confidence score, and category taxonomy metadata.",
      route: "/api/tickets",
      icon: FileJson,
    },
    {
      method: "GET SSE",
      path: "/api/events",
      description:
        "Live SSE / HTTP polling feed for real-time ticket status updates and background AI Copilot draft notifications.",
      route: "/api/events",
      icon: Radio,
    },
    {
      method: "GET 200",
      path: "/api/health",
      description:
        "Single-PostgreSQL connection status, queue depth, dead-letter counter, and background worker heartbeat.",
      route: "/api/health",
      icon: Database,
    },
  ];
  return (
    <section className="space-y-4 w-full">
      <div className="rounded-xl border border-border bg-card p-6 space-y-2">
        <Badge className="bg-indigo-600 text-white hover:bg-indigo-600 font-mono text-xs">
          <Terminal className="h-3 w-3 mr-1" />
          DeskPilot REST &amp; SSE Diagnostic Surface
        </Badge>
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">
          DeskPilot REST &amp; Polling API Endpoints
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Inspect live JSON responses, test query parameters, and simulate Server-Sent Events (SSE) notifications emitted by the PostgreSQL background worker.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {endpoints.map((ep) => {
          const IconComponent = ep.icon;
          return (
            <Card key={ep.path} className="border-border bg-card flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                    {ep.method}
                  </Badge>
                  <IconComponent className="h-4 w-4 text-indigo-500" />
                </div>
                <CardTitle className="font-mono text-base font-bold text-foreground">
                  {ep.path}
                </CardTitle>
                <CardDescription className="text-xs leading-relaxed pt-1">
                  {ep.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(ep.route)}
                  className="w-full text-xs justify-between h-8 font-mono"
                >
                  <span>Inspect Endpoint</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export default function ApiExplorer() {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <ApiExplorerSection0 />
      </div>
    </div>
  );
}
