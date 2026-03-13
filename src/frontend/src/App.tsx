import { Toaster } from "@/components/ui/sonner";
import type { Principal } from "@icp-sdk/core/principal";
import { useEffect, useState } from "react";
import { RegistrationModal } from "./components/RegistrationModal";
import { Sidebar, type ViewType } from "./components/Sidebar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useOwnProfile, useUpdateLastSeen } from "./hooks/useQueries";
import { ChatsView } from "./pages/ChatsView";
import { ContactsView } from "./pages/ContactsView";
import { LoginPage } from "./pages/LoginPage";
import { NetworkView } from "./pages/NetworkView";
import { SettingsView } from "./pages/SettingsView";

export default function App() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const [activeView, setActiveView] = useState<ViewType>("chats");
  const [dmTarget, setDmTarget] = useState<Principal | null>(null);

  const isAuthenticated = !!identity;
  const principalText = identity?.getPrincipal().toText() ?? "";

  const { data: profile, isLoading: profileLoading } = useOwnProfile();
  const { mutate: updateLastSeen } = useUpdateLastSeen();

  // Update last seen on login and then every 30 seconds
  useEffect(() => {
    if (!isAuthenticated) return;
    updateLastSeen();
    const interval = setInterval(() => updateLastSeen(), 30_000);
    return () => clearInterval(interval);
  }, [isAuthenticated, updateLastSeen]);

  const handleOpenDm = (principal: Principal) => {
    setDmTarget(principal);
    setActiveView("chats");
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage
          onLogin={login}
          isLoggingIn={isLoggingIn || isInitializing}
        />
        <Toaster />
      </>
    );
  }

  const needsRegistration = !profileLoading && profile === null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        principalText={principalText}
        displayName={profile?.displayName}
      />

      <main className="flex-1 overflow-hidden">
        {activeView === "chats" && (
          <ChatsView
            myPrincipal={principalText}
            initialConversation={
              dmTarget ? { type: "dm", principal: dmTarget } : null
            }
          />
        )}
        {activeView === "contacts" && <ContactsView onOpenDm={handleOpenDm} />}
        {activeView === "network" && <NetworkView />}
        {activeView === "settings" && (
          <SettingsView principalText={principalText} onLogout={clear} />
        )}
      </main>

      {needsRegistration && (
        <RegistrationModal
          open={needsRegistration}
          principalText={principalText}
        />
      )}

      <Toaster richColors position="bottom-right" />
    </div>
  );
}
