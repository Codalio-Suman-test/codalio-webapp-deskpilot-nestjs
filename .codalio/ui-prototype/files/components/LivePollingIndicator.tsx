import { useState, useEffect } from "react";
import { RefreshCw, Radio, Database } from "lucide-react";
import { Button } from "./ui/button";

export default function LivePollingIndicator({ label = "SSE + PG Queue Active", intervalSec = 5, compact = false, onPoll, className }: { label?: string; intervalSec?: number; compact?: boolean; onPoll?: () => void; className?: string }) {
  const [secondsAgo, setSecondsAgo] = useState(1);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
  if (isPaused) return;
  const timer = window.setInterval(() => {
  setSecondsAgo((prev) => (prev >= intervalSec ? 0 : prev + 1));
  }, 1000);
  return () => window.clearInterval(timer);
  }, [intervalSec, isPaused]);

  const handleManualPoll = () => {
  setIsSpinning(true);
  setSecondsAgo(0);
  if (onPoll) onPoll();
  window.setTimeout(() => {
  setIsSpinning(false);
  }, 450);
  };
  return (
    <div className={`inline-flex items-center gap-2.5 rounded-lg border border-border bg-card/80 px-3 py-1.5 text-xs ${className || ""}`}>
    <span className="relative flex h-2 w-2">
    <span
    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
    isPaused ? "bg-amber-400" : "bg-emerald-400"
    }`}
    />
    <span
    className={`relative inline-flex rounded-full h-2 w-2 ${
    isPaused ? "bg-amber-500" : "bg-emerald-500"
    }`}
    />
    </span>
    <div className="flex items-center gap-1.5 font-mono text-xs text-foreground">
    <Database className="h-3.5 w-3.5 text-indigo-500" />
    <span className="font-medium">{label}</span>
    {!compact && (
    <span className="text-muted-foreground hidden sm:inline">
    • PG Worker {isPaused ? "Paused" : `poll ${secondsAgo}s ago`}
    </span>
    )}
    </div>
    <Button
    variant="ghost"
    size="sm"
    onClick={handleManualPoll}
    className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
    title="Trigger immediate poll cycle"
    >
    <RefreshCw className={`h-3 w-3 mr-1 ${isSpinning ? "animate-spin text-indigo-500" : ""}`} />
    <span>Sync</span>
    </Button>
    </div>
  );
}

export { LivePollingIndicator };
