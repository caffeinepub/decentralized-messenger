export function truncatePrincipal(
  principal: string,
  head = 8,
  tail = 5,
): string {
  if (principal.length <= head + tail + 3) return principal;
  return `${principal.slice(0, head)}...${principal.slice(-tail)}`;
}

export function formatRelativeTime(timestampNanos: bigint): string {
  const ms = Number(timestampNanos / 1_000_000n);
  const now = Date.now();
  const diff = now - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(ms).toLocaleDateString();
}

export function formatTime(timestampNanos: bigint): string {
  const ms = Number(timestampNanos / 1_000_000n);
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatUptime(nanos: bigint): string {
  const totalSeconds = Number(nanos / 1_000_000_000n);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function isOnline(lastSeenNanos: bigint): boolean {
  const ms = Number(lastSeenNanos / 1_000_000n);
  return Date.now() - ms < 5 * 60 * 1000; // 5 minutes
}

export function principalInitials(principal: string): string {
  return principal.slice(0, 2).toUpperCase();
}

export function formatNumber(n: bigint): string {
  const num = Number(n);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}
