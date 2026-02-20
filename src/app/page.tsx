"use client";

import { Sidebar } from "@/components/sidebar/Sidebar";
import { useAppState } from "@/hooks/useAppState";
import { useTheme } from "@/hooks/useTheme";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { ServiceWorkerRegistration } from "@/components/common/ServiceWorkerRegistration";

export default function Home() {
  const { ready } = useAppState();
  useTheme();
  useKeyboardShortcuts();

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <ServiceWorkerRegistration />
      <Sidebar />
      <main className="flex flex-1 items-center justify-center bg-muted/30">
        <div className="flex flex-col items-center gap-4 text-center">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            className="text-muted-foreground/30"
          >
            <path
              d="M4 4h16v16H4z"
              stroke="currentColor"
              strokeWidth="1.5"
              rx="2"
            />
            <path d="M9 4v16" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="15" cy="10" r="2" fill="currentColor" />
            <circle cx="15" cy="15" r="1.5" fill="currentColor" opacity="0.5" />
          </svg>
          <div>
            <h2 className="text-lg font-semibold text-muted-foreground/50">
              Sidemark
            </h2>
            <p className="mt-1 text-sm text-muted-foreground/40">
              Your bookmarks, organized.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
