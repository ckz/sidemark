"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { filterTree } from "@/utils/tree";

export function useSearch() {
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const workspaces = useStore((s) => s.workspaces);
  const selectedWorkspaceId = useStore((s) => s.selectedWorkspaceId);

  const workspace = workspaces.find((w) => w.id === selectedWorkspaceId);
  const nodes = workspace?.nodes ?? [];

  const filteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return nodes;
    return filterTree(nodes, searchQuery);
  }, [nodes, searchQuery]);

  return {
    searchQuery,
    setSearchQuery,
    filteredNodes,
    isSearching: searchQuery.trim().length > 0,
  };
}
