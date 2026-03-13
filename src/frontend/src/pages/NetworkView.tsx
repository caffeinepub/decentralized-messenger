import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Clock,
  Hash,
  Loader2,
  MessageSquare,
  RefreshCw,
  Users,
  Wifi,
} from "lucide-react";
import { useNetworkStats } from "../hooks/useQueries";
import { formatNumber, formatUptime } from "../utils/helpers";

interface StatCardProps {
  ocid: string;
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color?: "cyan" | "purple" | "green" | "amber";
}

const colorMap = {
  cyan: "text-primary bg-primary/10 border-primary/20",
  purple:
    "text-[oklch(0.78_0.18_290)] bg-[oklch(0.64_0.21_290/0.1)] border-[oklch(0.64_0.21_290/0.2)]",
  green:
    "text-[oklch(0.72_0.18_145)] bg-[oklch(0.62_0.18_145/0.1)] border-[oklch(0.62_0.18_145/0.2)]",
  amber:
    "text-[oklch(0.78_0.16_75)] bg-[oklch(0.72_0.16_75/0.1)] border-[oklch(0.72_0.16_75/0.2)]",
};

function StatCard({
  ocid,
  icon: Icon,
  label,
  value,
  sub,
  color = "cyan",
}: StatCardProps) {
  return (
    <div
      data-ocid={ocid}
      className="relative overflow-hidden rounded-2xl border bg-card/50 p-6 glass-card animate-fade-in"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center border ${colorMap[color]}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-display font-bold tracking-tight">
          {value}
        </p>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full opacity-5 bg-primary" />
    </div>
  );
}

export function NetworkView() {
  const { data: stats, isLoading, refetch, isFetching } = useNetworkStats();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-5 border-b border-border">
        <div>
          <h1 className="font-display text-2xl font-bold">Network Status</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-block w-2 h-2 rounded-full bg-[oklch(0.62_0.18_145)] online-dot" />
            <span className="text-xs text-[oklch(0.72_0.18_145)] font-medium">
              Live
            </span>
            <span className="text-xs text-muted-foreground">
              · ICP Canister Network
            </span>
          </div>
        </div>
        <Button
          data-ocid="network.refresh_button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="border-border hover:border-primary/50 hover:text-primary gap-2"
        >
          {isFetching ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Refresh
        </Button>
      </div>

      <div className="flex-1 overflow-auto px-6 py-6">
        <div className="mb-6 p-4 rounded-xl glass-card border border-primary/20 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Wifi className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Internet Computer Network</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              All messages routed through on-chain Motoko canisters. No central
              server.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[oklch(0.62_0.18_145)] online-dot" />
            <span className="text-xs font-semibold text-[oklch(0.72_0.18_145)]">
              Operational
            </span>
          </div>
        </div>

        {isLoading ? (
          <div
            data-ocid="network.loading_state"
            className="grid grid-cols-2 gap-4"
          >
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              ocid="network.users_card"
              icon={Users}
              label="Total Users"
              value={stats ? formatNumber(stats.totalUsers) : "—"}
              sub="Registered identities"
              color="cyan"
            />
            <StatCard
              ocid="network.messages_card"
              icon={MessageSquare}
              label="Total Messages"
              value={stats ? formatNumber(stats.totalMessages) : "—"}
              sub="On-chain messages sent"
              color="purple"
            />
            <StatCard
              ocid="network.groups_card"
              icon={Hash}
              label="Group Chats"
              value={stats ? formatNumber(stats.totalGroups) : "—"}
              sub="Active group channels"
              color="green"
            />
            <StatCard
              ocid="network.uptime_card"
              icon={Clock}
              label="Network Uptime"
              value={stats ? formatUptime(stats.uptimeNanos) : "—"}
              sub="Since canister deployment"
              color="amber"
            />
          </div>
        )}

        <div className="mt-6 space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Architecture
          </h2>
          {[
            { label: "Message Storage", value: "On-chain (Motoko)" },
            { label: "Identity System", value: "Internet Identity" },
            { label: "Consensus", value: "ICP Subnet" },
            { label: "Data Residency", value: "Decentralized" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/30 border border-border"
            >
              <span className="text-sm text-muted-foreground">{label}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{value}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[oklch(0.62_0.18_145)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
