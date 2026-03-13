import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useRegisterProfile } from "../hooks/useQueries";

interface RegistrationModalProps {
  open: boolean;
  principalText: string;
}

export function RegistrationModal({
  open,
  principalText,
}: RegistrationModalProps) {
  const [displayName, setDisplayName] = useState("");
  const registerMutation = useRegisterProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error("Please enter a display name");
      return;
    }
    try {
      await registerMutation.mutateAsync({
        displayName: displayName.trim(),
        publicKey: principalText,
      });
      toast.success("Profile created! Welcome to CipherLink.");
    } catch (err) {
      toast.error(
        `Registration failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-md border-border bg-card"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="text-center space-y-3 pb-2">
          <div className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center bg-primary/10 border border-primary/20">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="font-display text-2xl">
            Create Your Identity
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Choose a display name for your CipherLink profile. Your identity is
            secured by your ICP principal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="display-name" className="text-sm font-medium">
              Display Name
            </Label>
            <Input
              id="display-name"
              placeholder="e.g. Alice"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-muted border-border focus-visible:ring-primary"
              autoFocus
            />
          </div>

          <div className="rounded-lg bg-muted/50 p-3 border border-border">
            <p className="text-xs text-muted-foreground mb-1">
              Your Principal ID
            </p>
            <p className="font-mono text-xs text-primary/80 break-all">
              {principalText}
            </p>
          </div>

          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            disabled={registerMutation.isPending}
            data-ocid="registration.submit_button"
          >
            {registerMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating
                Profile...
              </>
            ) : (
              "Enter CipherLink"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
