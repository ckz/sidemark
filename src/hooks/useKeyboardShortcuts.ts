"use client";

import { useEffect, useCallback } from "react";
import { useStore } from "@/lib/store";

export function useKeyboardShortcuts() {
  const setSearchQuery = useStore((s) => s.setSearchQuery);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // Cmd/Ctrl+K -> focus search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        const searchInput = document.querySelector<HTMLInputElement>(
          '[data-search-input]'
        );
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      // Escape -> clear search, blur input
      if (e.key === "Escape") {
        setSearchQuery("");
        (document.activeElement as HTMLElement)?.blur();
        return;
      }

      // Don't handle other shortcuts if in an input
      if (isInput) return;

      // Cmd/Ctrl+N -> add bookmark
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        document.querySelector<HTMLButtonElement>('[data-add-bookmark]')?.click();
        return;
      }

      // Cmd/Ctrl+Shift+N -> add folder
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "N") {
        e.preventDefault();
        document.querySelector<HTMLButtonElement>('[data-add-folder]')?.click();
        return;
      }
    },
    [setSearchQuery]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
