import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Check, Copy, Key, Loader2, LogOut, Shield, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useOwnProfile, useRegisterProfile } from "../hooks/useQueries";

interface SettingsViewProps {
  principalText: string;
  onLogout: () => void;
}

export function SettingsView({ principalText, onLogout }: SettingsViewProps) {
  const { data: profile, isLoading } = useOwnProfile();
  const registerMutation = useRegisterProfile();

  const [displayName, setDisplayName] = useState("");
  const [copiedPrincipal, setCopiedPrincipal] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    if (profile?.displayName) {
      setDisplayName(profile.displayName);
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!displayName.trim()) {
      toast.error("Display name cannot be empty");
      return;
    }
    try {
      await registerMutation.mutateAsync({
        displayName: displayName.trim(),
        publicKey: profile?.publicKey || principalText,
      });
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(
        `Failed to save: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  };

  const handleCopyPrincipal = async () => {
    await navigator.clipboard.writeText(principalText);
    setCopiedPrincipal(true);
    toast.success("Principal copied!");
    setTimeout(() => setCopiedPrincipal(false), 2000);
  };

  const handleCopyKey = async () => {
    const key = profile?.publicKey || principalText;
    await navigator.clipboard.writeText(key);
    setCopiedKey(true);
    toast.success("Public key copied!");
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border">
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your identity and preferences
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-6 py-6 space-y-8 max-w-2xl">
          {/* Profile section */}
          <section>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Profile
                </h2>
              </div>
            </div>

            <div className="space-y-4 p-4 rounded-2xl glass-card">
              <div className="space-y-1.5">
                <Label htmlFor="display-name" className="text-sm font-medium">
                  Display Name
                </Label>
                <Input
                  id="display-name"
                  data-ocid="settings.display_name_input"
                  placeholder="Your display name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="bg-muted border-border focus-visible:ring-primary"
                  disabled={isLoading}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveProfile()}
                />
              </div>
              <Button
                data-ocid="settings.save_button"
                onClick={handleSaveProfile}
                disabled={registerMutation.isPending || !displayName.trim()}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Profile"
                )}
              </Button>
            </div>
          </section>

          <Separator className="bg-border" />

          {/* Identity section */}
          <section>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Identity
                </h2>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl glass-card">
              {/* Principal */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Your Principal ID</Label>
                <div className="flex gap-2">
                  <div className="flex-1 rounded-lg bg-muted/80 border border-border px-3 py-2.5 font-mono text-xs text-primary/80 break-all select-all">
                    {principalText}
                  </div>
                  <Button
                    data-ocid="settings.copy_principal_button"
                    size="sm"
                    variant="outline"
                    className="shrink-0 border-border hover:border-primary/50 hover:text-primary h-auto px-3"
                    onClick={handleCopyPrincipal}
                  >
                    {copiedPrincipal ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Share this with others to receive messages
                </p>
              </div>

              <Separator className="bg-border/50" />

              {/* Public key */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-muted-foreground" />
                  <Label className="text-sm font-medium">Public Key</Label>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 rounded-lg bg-muted/80 border border-border px-3 py-2.5 font-mono text-xs text-muted-foreground break-all select-all max-h-20 overflow-auto">
                    {profile?.publicKey || principalText}
                  </div>
                  <Button
                    data-ocid="settings.copy_key_button"
                    size="sm"
                    variant="outline"
                    className="shrink-0 border-border hover:border-primary/50 hover:text-primary h-auto px-3"
                    onClick={handleCopyKey}
                  >
                    {copiedKey ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Used for end-to-end encryption
                </p>
              </div>
            </div>
          </section>

          <Separator className="bg-border" />

          {/* Danger zone */}
          <section>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                <LogOut className="w-4 h-4 text-destructive" />
              </div>
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Session
                </h2>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-destructive/20 bg-destructive/5">
              <p className="text-sm text-muted-foreground mb-3">
                Logging out will clear your session. Your identity and messages
                are stored on-chain and will be available when you log back in.
              </p>
              <Button
                data-ocid="settings.logout_button"
                variant="outline"
                onClick={onLogout}
                className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:border-destructive gap-2"
              >
                <LogOut className="w-4 h-4" /> Log Out
              </Button>
            </div>
          </section>

          {/* Footer */}
          <div className="pb-4 text-center">
            <p className="text-xs text-muted-foreground/50">
              © {new Date().getFullYear()}. Built with ♥ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary/50 hover:text-primary transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
