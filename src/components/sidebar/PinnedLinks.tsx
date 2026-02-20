"use client";

import { useStore } from "@/lib/store";
import { FaviconImage } from "@/components/common/FaviconImage";
import { findNodeById } from "@/utils/tree";
import { LinkNode } from "@/lib/types";

export function PinnedLinks() {
  const workspaces = useStore((s) => s.workspaces);
  const selectedWorkspaceId = useStore((s) => s.selectedWorkspaceId);
  const togglePinLink = useStore((s) => s.togglePinLink);

  const workspace = workspaces.find((w) => w.id === selectedWorkspaceId);
  if (!workspace || workspace.pinnedLinks.length === 0) return null;

  const pinnedNodes = workspace.pinnedLinks
    .map((id) => findNodeById(workspace.nodes, id))
    .filter((n): n is LinkNode => n?.type === "link");

  if (pinnedNodes.length === 0) return null;

  return (
    <div className="px-3 py-2 border-b border-border">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
        Pinned
      </p>
      <div className="grid grid-cols-4 gap-2">
        {pinnedNodes.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center gap-1 rounded-lg p-2 text-center transition-colors hover:bg-accent"
            title={link.title}
          >
            <FaviconImage url={link.url} size={24} />
            <span className="w-full truncate text-[10px] text-muted-foreground group-hover:text-foreground">
              {link.title}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
