"use client";

import { useStore } from "@/lib/store";
import { WORKSPACE_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function WorkspaceSwitcher() {
  const workspaces = useStore((s) => s.workspaces);
  const selectedWorkspaceId = useStore((s) => s.selectedWorkspaceId);
  const selectWorkspace = useStore((s) => s.selectWorkspace);
  const addWorkspace = useStore((s) => s.addWorkspace);
  const COLOR_IDS = (["blue", "purple", "pink", "red", "orange", "yellow", "green", "teal"] as const);

  return (
    <div className="flex items-center gap-1 px-3 py-2 border-b border-border overflow-x-auto">
      {workspaces.map((ws) => {
        const colors = WORKSPACE_COLORS[ws.colorId];
        const isActive = ws.id === selectedWorkspaceId;
        return (
          <button
            key={ws.id}
            onClick={() => selectWorkspace(ws.id)}
            className={cn(
              "flex-shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
              isActive
                ? `${colors.accent} ${colors.text} ring-1 ${colors.ring}`
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
            title={ws.name}
          >
            {ws.name}
          </button>
        );
      })}
      <button
        onClick={() => {
          const nextColor = COLOR_IDS[workspaces.length % COLOR_IDS.length];
          addWorkspace(`Space ${workspaces.length + 1}`, nextColor);
        }}
        className="flex-shrink-0 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        title="Add workspace"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 3v10M3 8h10" />
        </svg>
      </button>
    </div>
  );
}
