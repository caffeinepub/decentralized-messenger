import { Button } from "@/components/ui/button";
import { Globe, Loader2, Lock, Shield, Zap } from "lucide-react";

interface LoginPageProps {
  onLogin: () => void;
  isLoggingIn: boolean;
}

export function LoginPage({ onLogin, isLoggingIn }: LoginPageProps) {
  return (
    <div className="relative min-h-screen flex items-center justify-center animated-gradient overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
          style={{
            background: "oklch(0.64 0.21 290 / 0.05)",
            filter: "blur(60px)",
          }}
        />
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-[0.03]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="grid"
              width="60"
              height="60"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 60 0 L 0 0 0 60"
                fill="none"
                stroke="white"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 py-12 max-w-sm w-full">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="relative">
            <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl" />
            <div className="relative w-20 h-20 rounded-3xl border border-primary/30 bg-primary/10 flex items-center justify-center">
              <img
                src="/assets/generated/cipherlink-logo-transparent.dim_120x120.png"
                alt="CipherLink logo"
                className="w-14 h-14 object-contain"
              />
            </div>
          </div>
          <div className="text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight">
              <span className="text-foreground">Cipher</span>
              <span className="text-primary">Link</span>
            </h1>
            <p className="text-muted-foreground mt-2 text-base tracking-wide">
              Decentralized. Private. Yours.
            </p>
          </div>
        </div>

        <div
          className="flex flex-col gap-2.5 w-full animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          {[
            {
              icon: Shield,
              text: "Cryptographic Identity",
              desc: "Secured by ICP principals",
            },
            {
              icon: Lock,
              text: "On-Chain Messages",
              desc: "Stored on the blockchain",
            },
            { icon: Globe, text: "Peer-to-Peer", desc: "No central server" },
            {
              icon: Zap,
              text: "Real-Time Updates",
              desc: "Live message polling",
            },
          ].map(({ icon: Icon, text, desc }) => (
            <div
              key={text}
              className="flex items-center gap-3 px-4 py-3 rounded-xl glass-card"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{text}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div
          className="w-full animate-fade-in"
          style={{ animationDelay: "0.3s" }}
        >
          <Button
            data-ocid="login.primary_button"
            onClick={onLogin}
            disabled={isLoggingIn}
            className="w-full h-14 text-base font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-cyan transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Connecting...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5 mr-2" /> Connect with Internet
                Identity
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-3">
            Your keys. Your messages. Your control.
          </p>
        </div>

        <p className="text-xs text-muted-foreground/60 text-center">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/60 hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
