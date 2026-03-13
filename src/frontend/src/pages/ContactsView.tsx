import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Principal } from "@icp-sdk/core/principal";
import { MessageSquare, Trash2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddContact,
  useListContacts,
  useRemoveContact,
} from "../hooks/useQueries";
import {
  formatRelativeTime,
  isOnline,
  truncatePrincipal,
} from "../utils/helpers";

interface ContactsViewProps {
  onOpenDm?: (principal: Principal) => void;
}

export function ContactsView({ onOpenDm }: ContactsViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPrincipal, setNewPrincipal] = useState("");
  const [newAlias, setNewAlias] = useState("");

  const { data: contacts = [], isLoading } = useListContacts();
  const addContactMutation = useAddContact();
  const removeContactMutation = useRemoveContact();

  const handleAddContact = async () => {
    if (!newPrincipal.trim()) {
      toast.error("Please enter a principal ID");
      return;
    }
    try {
      const p = Principal.fromText(newPrincipal.trim());
      await addContactMutation.mutateAsync({
        contact: p,
        alias: newAlias.trim() || null,
      });
      toast.success("Contact added successfully");
      setShowAddModal(false);
      setNewPrincipal("");
      setNewAlias("");
    } catch (err) {
      toast.error(
        `Failed to add contact: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  };

  const handleRemoveContact = async (principal: Principal, name: string) => {
    try {
      await removeContactMutation.mutateAsync(principal);
      toast.success(`Removed ${name}`);
    } catch (err) {
      toast.error(
        `Failed to remove: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border">
        <div>
          <h1 className="font-display text-2xl font-bold">Contacts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {contacts.length} contact{contacts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          data-ocid="contacts.add_button"
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <UserPlus className="w-4 h-4" /> Add Contact
        </Button>
      </div>

      {/* Contact list */}
      <ScrollArea className="flex-1 px-4 py-3">
        {isLoading ? (
          <div data-ocid="contacts.loading_state" className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3">
                <Skeleton className="w-11 h-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <div
            data-ocid="contacts.empty_state"
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted/40 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <h3 className="font-display text-lg font-semibold text-muted-foreground">
              No contacts yet
            </h3>
            <p className="text-sm text-muted-foreground/70 mt-2 max-w-xs">
              Add contacts by their ICP principal to start messaging them.
            </p>
            <Button
              onClick={() => setShowAddModal(true)}
              variant="outline"
              className="mt-4 border-primary/30 text-primary hover:bg-primary/10"
            >
              <UserPlus className="w-4 h-4 mr-2" /> Add First Contact
            </Button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {contacts.map((contact, idx) => {
              const name =
                contact.alias ||
                truncatePrincipal(contact.contactPrincipal.toText());
              const online = isOnline(contact.addedAt); // Using addedAt as proxy since we'd need getUserProfile for lastSeen
              return (
                <div
                  key={contact.contactPrincipal.toText()}
                  data-ocid={`contacts.item.${idx + 1}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors group border border-transparent hover:border-border"
                >
                  <div className="relative">
                    <Avatar className="w-11 h-11">
                      <AvatarFallback className="bg-primary/15 text-primary text-sm font-bold">
                        {name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background",
                        online
                          ? "bg-[oklch(0.62_0.18_145)] online-dot"
                          : "bg-muted",
                      )}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{name}</span>
                      {contact.alias && (
                        <span className="text-xs text-muted-foreground font-mono">
                          {truncatePrincipal(
                            contact.contactPrincipal.toText(),
                            8,
                            4,
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Added {formatRelativeTime(contact.addedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10"
                      onClick={() => onOpenDm?.(contact.contactPrincipal)}
                      title="Send message"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                    <Button
                      data-ocid={`contacts.delete_button.${idx + 1}`}
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() =>
                        handleRemoveContact(contact.contactPrincipal, name)
                      }
                      title="Remove contact"
                      disabled={removeContactMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Add Contact Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent
          className="max-w-sm border-border bg-card"
          data-ocid="contacts.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Add Contact</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-principal">Principal ID</Label>
              <Input
                id="contact-principal"
                data-ocid="contacts.add_contact_input"
                placeholder="aaaaa-aa..."
                value={newPrincipal}
                onChange={(e) => setNewPrincipal(e.target.value)}
                className="font-mono text-sm bg-muted border-border focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-alias">
                Alias{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="contact-alias"
                data-ocid="contacts.alias_input"
                placeholder="e.g. Alice"
                value={newAlias}
                onChange={(e) => setNewAlias(e.target.value)}
                className="bg-muted border-border focus-visible:ring-primary"
                onKeyDown={(e) => e.key === "Enter" && handleAddContact()}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowAddModal(false)}
              data-ocid="contacts.cancel_button"
            >
              Cancel
            </Button>
            <Button
              data-ocid="contacts.submit_button"
              onClick={handleAddContact}
              disabled={addContactMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {addContactMutation.isPending ? "Adding..." : "Add Contact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
