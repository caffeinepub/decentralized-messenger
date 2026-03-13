import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Activity, Lock, MessageSquare, Settings, Users } from "lucide-react";
import { truncatePrincipal } from "../utils/helpers";

export type ViewType = "chats" | "contacts" | "network" | "settings";

interface SidebarProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  principalText: string;
  displayName?: string;
}

const navItems: {
  view: ViewType;
  icon: React.ElementType;
  label: string;
  ocid: string;
}[] = [
  { view: "chats", icon: MessageSquare, label: "Chats", ocid: "nav.chats_tab" },
  {
    view: "contacts",
    icon: Users,
    label: "Contacts",
    ocid: "nav.contacts_tab",
  },
  {
    view: "network",
    icon: Activity,
    label: "Network",
    ocid: "nav.network_tab",
  },
  {
    view: "settings",
    icon: Settings,
    label: "Settings",
    ocid: "nav.settings_tab",
  },
];

export function Sidebar({
  activeView,
  onViewChange,
  principalText,
  displayName,
}: SidebarProps) {
  const initials = principalText.slice(0, 2).toUpperCase();

  return (
    <TooltipProvider delayDuration={300}>
      <aside className="flex flex-col h-full w-[72px] border-r border-border bg-sidebar">
        {/* Logo */}
        <div className="flex flex-col items-center pt-5 pb-3 px-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary/10 border border-primary/20 mb-1">
            <Lock className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display text-[9px] font-bold text-primary/80 tracking-widest uppercase">
            Cipher
          </span>
          <span className="font-display text-[9px] font-bold text-primary tracking-widest uppercase">
            Link
          </span>
        </div>

        <div className="w-8 h-px bg-border mx-auto mb-3" />

        {/* Nav items */}
        <nav className="flex-1 flex flex-col items-center gap-1 px-2">
          {navItems.map(({ view, icon: Icon, label, ocid }) => (
            <Tooltip key={view}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-ocid={ocid}
                  onClick={() => onViewChange(view)}
                  className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 group relative",
                    activeView === view
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                  )}
                  aria-label={label}
                >
                  <Icon
                    className={cn(
                      "w-5 h-5 transition-transform duration-200",
                      activeView === view
                        ? "scale-110"
                        : "group-hover:scale-105",
                    )}
                  />
                  {activeView === view && (
                    <span className="absolute left-0 w-0.5 h-6 bg-primary rounded-r-full" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="bg-popover text-popover-foreground border-border"
              >
                {label}
              </TooltipContent>
            </Tooltip>
          ))}
        </nav>

        {/* User avatar */}
        <div className="flex flex-col items-center pb-4 px-2">
          <div className="w-8 h-px bg-border mx-auto mb-3" />
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => onViewChange("settings")}
                className="flex flex-col items-center gap-1.5 group"
                aria-label="Open settings"
              >
                <Avatar className="w-10 h-10 border-2 border-border group-hover:border-primary/50 transition-colors">
                  <AvatarFallback className="bg-muted text-foreground text-xs font-bold font-mono">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="font-mono text-[8px] text-muted-foreground group-hover:text-foreground transition-colors w-12 text-center truncate">
                  {truncatePrincipal(principalText, 4, 3)}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="right"
              className="bg-popover text-popover-foreground border-border"
            >
              <div>
                <p className="font-medium">{displayName || "Settings"}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {truncatePrincipal(principalText)}
                </p>
              </div>
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
}
