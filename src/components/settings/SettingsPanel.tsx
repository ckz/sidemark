"use client";

import { useState, useRef } from "react";
import { useStore } from "@/lib/store";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { parseBookmarkHTML } from "@/utils/import-bookmarks";
import {
  exportToBookmarkHTML,
  exportToJSON,
  downloadFile,
} from "@/utils/export-bookmarks";

export function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const workspaces = useStore((s) => s.workspaces);
  const selectedWorkspaceId = useStore((s) => s.selectedWorkspaceId);
  const importNodes = useStore((s) => s.importNodes);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const workspace = workspaces.find((w) => w.id === selectedWorkspaceId);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const nodes = parseBookmarkHTML(text);
    if (nodes.length > 0) {
      importNodes(nodes);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleExportHTML = () => {
    if (!workspace) return;
    const html = exportToBookmarkHTML(workspace.nodes, workspace.name);
    downloadFile(html, `${workspace.name}-bookmarks.html`, "text/html");
  };

  const handleExportJSON = () => {
    const state = useStore.getState();
    const json = exportToJSON({
      schemaVersion: state.schemaVersion,
      workspaces: state.workspaces,
      selectedWorkspaceId: state.selectedWorkspaceId,
      settings: state.settings,
    });
    downloadFile(json, "sidemark-backup.json", "application/json");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          title="Settings"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="8" cy="8" r="2" />
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M13 3l-1.5 1.5M4.5 11.5L3 13" />
          </svg>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-6 py-4">
          {/* Theme */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Appearance</h3>
            <div className="flex gap-2">
              {(["light", "dark", "system"] as const).map((t) => (
                <Button
                  key={t}
                  variant={theme === t ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme(t)}
                  className="capitalize"
                >
                  {t}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Import/Export */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Data</h3>
            <div className="flex flex-col gap-2">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".html,.htm"
                  onChange={handleImport}
                  className="hidden"
                  id="bookmark-import"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Import Bookmarks (HTML)
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleExportHTML}
                disabled={!workspace}
              >
                Export as HTML
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleExportJSON}
              >
                Export Backup (JSON)
              </Button>
            </div>
          </div>

          <Separator />

          {/* Keyboard Shortcuts */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Keyboard Shortcuts</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Search</span>
                <kbd className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">⌘ K</kbd>
              </div>
              <div className="flex justify-between">
                <span>New Bookmark</span>
                <kbd className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">⌘ N</kbd>
              </div>
              <div className="flex justify-between">
                <span>New Folder</span>
                <kbd className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">⌘ ⇧ N</kbd>
              </div>
              <div className="flex justify-between">
                <span>Close / Clear</span>
                <kbd className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">Esc</kbd>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
