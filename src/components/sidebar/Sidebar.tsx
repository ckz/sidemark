"use client";

import { useState, useCallback, useRef } from "react";
import { useStore } from "@/lib/store";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { SearchBar } from "./SearchBar";
import { PinnedLinks } from "./PinnedLinks";
import { NodeTree } from "./NodeTree";
import { AddBookmarkDialog } from "./AddBookmarkDialog";
import { AddFolderDialog } from "./AddFolderDialog";
import { NodeContextMenu } from "./NodeContextMenu";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useSearch } from "@/hooks/useSearch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MIN_SIDEBAR_WIDTH, MAX_SIDEBAR_WIDTH } from "@/lib/constants";

export function Sidebar() {
  const sidebarWidth = useStore((s) => s.settings.sidebarWidth);
  const updateSettings = useStore((s) => s.updateSettings);
  const contextMenuNodeId = useStore((s) => s.contextMenuNodeId);
  const { filteredNodes, isSearching } = useSearch();

  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (contextMenuNodeId) {
        setContextMenuPos({ x: e.clientX, y: e.clientY });
      }
    },
    [contextMenuNodeId]
  );

  // Use a listener on the sidebar content area for right-click context menus
  const handleContentContextMenu = useCallback(
    (e: React.MouseEvent) => {
      // The individual items set contextMenuNodeId in their own handler
      // We just need to capture the position here
      setTimeout(() => {
        setContextMenuPos({ x: e.clientX, y: e.clientY });
      }, 0);
    },
    []
  );

  const startResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsResizing(true);
      const startX = e.clientX;
      const startWidth = sidebarWidth;

      const handleMouseMove = (e: MouseEvent) => {
        const newWidth = Math.min(
          MAX_SIDEBAR_WIDTH,
          Math.max(MIN_SIDEBAR_WIDTH, startWidth + e.clientX - startX)
        );
        updateSettings({ sidebarWidth: newWidth });
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [sidebarWidth, updateSettings]
  );

  return (
    <div
      ref={sidebarRef}
      className="relative flex h-screen flex-col border-r border-border bg-card"
      style={{ width: sidebarWidth }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="text-primary"
          >
            <path
              d="M4 4h16v16H4z"
              stroke="currentColor"
              strokeWidth="2"
              rx="2"
            />
            <path
              d="M9 4v16"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx="15" cy="10" r="2" fill="currentColor" />
            <circle cx="15" cy="15" r="1.5" fill="currentColor" opacity="0.5" />
          </svg>
          <h1 className="text-sm font-semibold tracking-tight">Sidemark</h1>
        </div>
        <SettingsPanel />
      </div>

      {/* Workspace Switcher */}
      <WorkspaceSwitcher />

      {/* Pinned Links */}
      <PinnedLinks />

      {/* Search */}
      <SearchBar />

      {/* Node Tree */}
      <ScrollArea className="flex-1" onContextMenu={handleContentContextMenu}>
        <NodeTree nodes={filteredNodes} />
      </ScrollArea>

      {/* Bottom Actions */}
      <Separator />
      <div className="flex flex-col gap-0.5 p-2">
        <AddBookmarkDialog />
        <AddFolderDialog />
      </div>

      {/* Context Menu */}
      {contextMenuNodeId && (
        <NodeContextMenu x={contextMenuPos.x} y={contextMenuPos.y} />
      )}

      {/* Resize Handle */}
      <div
        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-primary/20 transition-colors"
        onMouseDown={startResize}
      />
    </div>
  );
}
