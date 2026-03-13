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
import { cn } from "@/lib/utils";
import { Principal } from "@icp-sdk/core/principal";
import { Loader2, MessageSquare, Search, Send, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Contact, GroupChat } from "../backend.d";
import {
  useCreateGroupChat,
  useDirectMessages,
  useGroupMessages,
  useListContacts,
  useListGroups,
  useSendDirectMessage,
  useSendGroupMessage,
} from "../hooks/useQueries";
import { formatTime, truncatePrincipal } from "../utils/helpers";

type ConversationType =
  | { type: "dm"; principal: Principal; contact?: Contact }
  | { type: "group"; group: GroupChat };

interface ChatsViewProps {
  myPrincipal: string;
  initialConversation?: ConversationType | null;
}

export function ChatsView({
  myPrincipal,
  initialConversation,
}: ChatsViewProps) {
  const [selectedConv, setSelectedConv] = useState<ConversationType | null>(
    initialConversation ?? null,
  );
  const [search, setSearch] = useState("");
  const [messageText, setMessageText] = useState("");
  const [showNewDmModal, setShowNewDmModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [newDmPrincipal, setNewDmPrincipal] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupMembers, setNewGroupMembers] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: contacts = [] } = useListContacts();
  const { data: groups = [] } = useListGroups();

  const isDm = selectedConv?.type === "dm";
  const isGroup = selectedConv?.type === "group";

  const { data: dmMessages = [], isLoading: dmLoading } = useDirectMessages(
    isDm
      ? (selectedConv as { type: "dm"; principal: Principal }).principal
      : null,
  );
  const { data: groupMessages = [], isLoading: groupLoading } =
    useGroupMessages(
      isGroup
        ? (selectedConv as { type: "group"; group: GroupChat }).group.id
        : null,
    );

  const sendDmMutation = useSendDirectMessage();
  const sendGroupMutation = useSendGroupMessage();
  const createGroupMutation = useCreateGroupChat();

  const messages = isDm ? dmMessages : groupMessages;
  const isLoadingMessages = isDm ? dmLoading : groupLoading;

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const dmConversations: ConversationType[] = contacts.map((c) => ({
    type: "dm",
    principal: c.contactPrincipal,
    contact: c,
  }));
  const groupConversations: ConversationType[] = groups.map((g) => ({
    type: "group",
    group: g,
  }));
  const allConversations = [...dmConversations, ...groupConversations];

  const filtered = allConversations.filter((conv) => {
    const q = search.toLowerCase();
    if (conv.type === "dm") {
      const name = conv.contact?.alias || conv.principal.toText();
      return name.toLowerCase().includes(q);
    }
    return conv.group.name.toLowerCase().includes(q);
  });

  const getConvName = (conv: ConversationType) => {
    if (conv.type === "dm")
      return conv.contact?.alias || truncatePrincipal(conv.principal.toText());
    return conv.group.name;
  };

  const getConvInitials = (conv: ConversationType) => {
    const name = getConvName(conv);
    return name.slice(0, 2).toUpperCase();
  };

  const isSelected = (conv: ConversationType) => {
    if (!selectedConv) return false;
    if (conv.type === "dm" && selectedConv.type === "dm") {
      return (
        conv.principal.toText() ===
        (
          selectedConv as { type: "dm"; principal: Principal }
        ).principal.toText()
      );
    }
    if (conv.type === "group" && selectedConv.type === "group") {
      return (
        conv.group.id ===
        (selectedConv as { type: "group"; group: GroupChat }).group.id
      );
    }
    return false;
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedConv) return;
    const content = messageText.trim();
    setMessageText("");
    try {
      if (selectedConv.type === "dm") {
        await sendDmMutation.mutateAsync({
          recipient: (selectedConv as { type: "dm"; principal: Principal })
            .principal,
          content,
        });
      } else {
        await sendGroupMutation.mutateAsync({
          groupId: (selectedConv as { type: "group"; group: GroupChat }).group
            .id,
          content,
        });
      }
    } catch (err) {
      toast.error(
        `Failed to send: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
      setMessageText(content);
    }
  };

  const handleOpenDm = () => {
    if (!newDmPrincipal.trim()) return;
    try {
      const p = Principal.fromText(newDmPrincipal.trim());
      setSelectedConv({ type: "dm", principal: p });
      setShowNewDmModal(false);
      setNewDmPrincipal("");
    } catch {
      toast.error("Invalid principal ID");
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      const memberPrincipals = newGroupMembers
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => Principal.fromText(s));
      await createGroupMutation.mutateAsync({
        name: newGroupName.trim(),
        members: memberPrincipals,
      });
      toast.success(`Group "${newGroupName}" created!`);
      setShowNewGroupModal(false);
      setNewGroupName("");
      setNewGroupMembers("");
    } catch (err) {
      toast.error(
        `Failed to create group: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  };

  const selectedName = selectedConv ? getConvName(selectedConv) : "";
  const selectedIsGroup = selectedConv?.type === "group";

  return (
    <div className="flex h-full">
      {/* Left panel */}
      <div className="w-80 flex flex-col border-r border-border bg-card/30 shrink-0">
        <div className="p-3 space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-ocid="chat.search_input"
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-muted/50 border-border text-sm h-9"
            />
          </div>
          <div className="flex gap-2">
            <Button
              data-ocid="chat.new_dm_button"
              size="sm"
              variant="outline"
              className="flex-1 text-xs border-border hover:border-primary/50 hover:text-primary"
              onClick={() => setShowNewDmModal(true)}
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1.5" /> New DM
            </Button>
            <Button
              data-ocid="chat.new_group_button"
              size="sm"
              variant="outline"
              className="flex-1 text-xs border-border"
              onClick={() => setShowNewGroupModal(true)}
            >
              <Users className="w-3.5 h-3.5 mr-1.5" /> New Group
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          {filtered.length === 0 ? (
            <div
              data-ocid="chat.empty_state"
              className="flex flex-col items-center justify-center py-16 px-6 text-center"
            >
              <MessageSquare className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground font-medium">
                No conversations yet
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Add contacts or start a DM
              </p>
            </div>
          ) : (
            <div className="px-2 py-1">
              {filtered.map((conv, idx) => (
                <button
                  type="button"
                  key={
                    conv.type === "dm"
                      ? (
                          conv as { type: "dm"; principal: Principal }
                        ).principal.toText()
                      : (
                          conv as { type: "group"; group: GroupChat }
                        ).group.id.toString()
                  }
                  data-ocid={`chat.conversation.item.${idx + 1}`}
                  onClick={() => setSelectedConv(conv)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all duration-150 mb-0.5",
                    isSelected(conv)
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted/60 border border-transparent",
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback
                        className={cn(
                          "text-xs font-bold",
                          conv.type === "group"
                            ? "bg-[oklch(0.64_0.21_290/0.2)] text-[oklch(0.78_0.18_290)]"
                            : "bg-primary/15 text-primary",
                        )}
                      >
                        {getConvInitials(conv)}
                      </AvatarFallback>
                    </Avatar>
                    {conv.type === "group" && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[oklch(0.11_0.014_265)] flex items-center justify-center">
                        <Users className="w-2.5 h-2.5 text-[oklch(0.64_0.21_290)]" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold truncate block">
                      {getConvName(conv)}
                    </span>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {conv.type === "group"
                        ? `${(conv as { type: "group"; group: GroupChat }).group.members.length} members`
                        : truncatePrincipal(
                            (
                              conv as { type: "dm"; principal: Principal }
                            ).principal.toText(),
                            10,
                            5,
                          )}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col">
        {!selectedConv ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-muted/40 flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <h3 className="font-display text-xl font-semibold text-muted-foreground">
              Select a conversation
            </h3>
            <p className="text-sm text-muted-foreground/70 mt-2 max-w-xs">
              Choose a contact or group from the left panel to start chatting.
            </p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-card/20">
              <Avatar className="w-9 h-9">
                <AvatarFallback
                  className={cn(
                    "text-xs font-bold",
                    selectedIsGroup
                      ? "bg-[oklch(0.64_0.21_290/0.2)] text-[oklch(0.78_0.18_290)]"
                      : "bg-primary/15 text-primary",
                  )}
                >
                  {getConvInitials(selectedConv)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-sm">{selectedName}</h2>
                  {!selectedIsGroup && (
                    <span className="inline-block w-2 h-2 rounded-full bg-[oklch(0.62_0.18_145)] online-dot" />
                  )}
                  {selectedIsGroup && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[oklch(0.64_0.21_290/0.15)] text-[oklch(0.78_0.18_290)] font-medium">
                      Group
                    </span>
                  )}
                </div>
                {selectedConv.type === "dm" && (
                  <p className="font-mono text-xs text-muted-foreground truncate">
                    {truncatePrincipal(
                      (
                        selectedConv as { type: "dm"; principal: Principal }
                      ).principal.toText(),
                    )}
                  </p>
                )}
                {selectedConv.type === "group" && (
                  <p className="text-xs text-muted-foreground">
                    {
                      (selectedConv as { type: "group"; group: GroupChat })
                        .group.members.length
                    }{" "}
                    members
                  </p>
                )}
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-4 py-4">
              {isLoadingMessages ? (
                <div
                  data-ocid="chat.loading_state"
                  className="flex items-center justify-center py-16"
                >
                  <Loader2 className="w-6 h-6 animate-spin text-primary/50" />
                </div>
              ) : messages.length === 0 ? (
                <div
                  data-ocid="chat.empty_state"
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <MessageSquare className="w-8 h-8 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No messages yet. Say hello!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg, i) => {
                    const senderText =
                      "sender" in msg ? (msg.sender as Principal).toText() : "";
                    const isMine = senderText === myPrincipal;
                    return (
                      <div
                        key={String(msg.timestamp) + String(i)}
                        className={cn(
                          "flex gap-2 animate-fade-in",
                          isMine ? "justify-end" : "justify-start",
                        )}
                      >
                        {!isMine && (
                          <Avatar className="w-7 h-7 shrink-0 mt-1">
                            <AvatarFallback className="text-[10px] font-bold bg-muted text-muted-foreground">
                              {senderText.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={cn(
                            "max-w-[70%] space-y-1 flex flex-col",
                            isMine ? "items-end" : "items-start",
                          )}
                        >
                          <div
                            className={cn(
                              "px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                              isMine
                                ? "message-sent rounded-tr-sm"
                                : "message-received rounded-tl-sm",
                            )}
                          >
                            {msg.content}
                          </div>
                          <span className="text-[10px] text-muted-foreground/70 px-1">
                            {formatTime(msg.timestamp)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            {/* Input */}
            <div className="px-4 py-3 border-t border-border bg-card/20">
              <div className="flex gap-2 items-end">
                <Input
                  data-ocid="chat.message_input"
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 bg-muted/50 border-border focus-visible:ring-primary"
                />
                <Button
                  data-ocid="chat.send_button"
                  onClick={handleSendMessage}
                  disabled={
                    !messageText.trim() ||
                    sendDmMutation.isPending ||
                    sendGroupMutation.isPending
                  }
                  className={cn(
                    "h-10 w-10 p-0 rounded-xl shrink-0",
                    selectedIsGroup
                      ? "bg-[oklch(0.64_0.21_290)] hover:bg-[oklch(0.60_0.21_290)] text-white"
                      : "bg-primary hover:bg-primary/90 text-primary-foreground",
                  )}
                >
                  {sendDmMutation.isPending || sendGroupMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
      <Dialog open={showNewDmModal} onOpenChange={setShowNewDmModal}>
        <DialogContent
          className="max-w-sm border-border bg-card"
          data-ocid="chat.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              New Direct Message
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label>Recipient Principal ID</Label>
            <Input
              placeholder="aaaaa-aa..."
              value={newDmPrincipal}
              onChange={(e) => setNewDmPrincipal(e.target.value)}
              className="font-mono text-sm bg-muted border-border focus-visible:ring-primary"
              onKeyDown={(e) => e.key === "Enter" && handleOpenDm()}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowNewDmModal(false)}
              data-ocid="chat.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleOpenDm}
              className="bg-primary text-primary-foreground"
              data-ocid="chat.confirm_button"
            >
              Open Chat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={showNewGroupModal} onOpenChange={setShowNewGroupModal}>
        <DialogContent
          className="max-w-sm border-border bg-card"
          data-ocid="chat.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Create Group Chat
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Group Name</Label>
              <Input
                placeholder="e.g. Team Alpha"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="bg-muted border-border focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-1.5">
              <Label>
                Member Principals{" "}
                <span className="text-muted-foreground text-xs">
                  (comma-separated)
                </span>
              </Label>
              <Input
                placeholder="principal1, principal2..."
                value={newGroupMembers}
                onChange={(e) => setNewGroupMembers(e.target.value)}
                className="font-mono text-xs bg-muted border-border focus-visible:ring-primary"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowNewGroupModal(false)}
              data-ocid="chat.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateGroup}
              disabled={createGroupMutation.isPending || !newGroupName.trim()}
              className="bg-[oklch(0.64_0.21_290)] hover:bg-[oklch(0.60_0.21_290)] text-white"
              data-ocid="chat.confirm_button"
            >
              {createGroupMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Create Group"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
