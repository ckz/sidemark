"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { findNodeById } from "@/utils/tree";

interface NodeContextMenuProps {
  x: number;
  y: number;
}

export function NodeContextMenu({ x, y }: NodeContextMenuProps) {
  const contextMenuNodeId = useStore((s) => s.contextMenuNodeId);
  const setContextMenuNodeId = useStore((s) => s.setContextMenuNodeId);
  const setEditingNodeId = useStore((s) => s.setEditingNodeId);
  const deleteNode = useStore((s) => s.deleteNode);
  const togglePinLink = useStore((s) => s.togglePinLink);
  const addFolder = useStore((s) => s.addFolder);
  const workspaces = useStore((s) => s.workspaces);
  const selectedWorkspaceId = useStore((s) => s.selectedWorkspaceId);
  const menuRef = useRef<HTMLDivElement>(null);

  const workspace = workspaces.find((w) => w.id === selectedWorkspaceId);
  const node = contextMenuNodeId && workspace
    ? findNodeById(workspace.nodes, contextMenuNodeId)
    : null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as HTMLElement)) {
        setContextMenuNodeId(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [setContextMenuNodeId]);

  if (!node || !contextMenuNodeId) return null;

  const items: { label: string; action: () => void; destructive?: boolean }[] = [];

  if (node.type === "link") {
    items.push({
      label: "Open in new tab",
      action: () => {
        window.open(node.url, "_blank", "noopener,noreferrer");
        setContextMenuNodeId(null);
      },
    });
    items.push({
      label: "Copy URL",
      action: () => {
        navigator.clipboard.writeText(node.url);
        setContextMenuNodeId(null);
      },
    });
    const isPinned = workspace?.pinnedLinks.includes(node.id);
    items.push({
      label: isPinned ? "Unpin" : "Pin to top",
      action: () => {
        togglePinLink(node.id);
        setContextMenuNodeId(null);
      },
    });
  }

  if (node.type === "folder") {
    items.push({
      label: "Add subfolder",
      action: () => {
        addFolder("New Folder", node.id);
        setContextMenuNodeId(null);
      },
    });
  }

  items.push({
    label: "Rename",
    action: () => {
      setEditingNodeId(contextMenuNodeId);
      setContextMenuNodeId(null);
    },
  });

  items.push({
    label: "Delete",
    destructive: true,
    action: () => {
      deleteNode(contextMenuNodeId);
      setContextMenuNodeId(null);
    },
  });

  return (
    <div
      ref={menuRef}
      className="fixed z-50 min-w-[160px] rounded-lg border border-border bg-popover p-1 shadow-lg animate-in fade-in-0 zoom-in-95"
      style={{ left: x, top: y }}
    >
      {items.map((item, i) => (
        <button
          key={i}
          onClick={item.action}
          className={`w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors
            ${
              item.destructive
                ? "text-destructive hover:bg-destructive/10"
                : "text-popover-foreground hover:bg-accent"
            }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
