import { create } from "zustand";
import { v4 as uuid } from "uuid";
import {
  AppState,
  AppSettings,
  Workspace,
  Node,
  FolderNode,
  LinkNode,
  WorkspaceColorId,
} from "./types";
import { loadState, saveState } from "./db";
import {
  removeNode,
  insertNode,
  updateNode,
  moveNode,
} from "@/utils/tree";
import { DEFAULT_SIDEBAR_WIDTH } from "./constants";

interface StoreActions {
  // Initialization
  init: () => Promise<void>;

  // Workspace actions
  addWorkspace: (name: string, colorId: WorkspaceColorId) => void;
  deleteWorkspace: (id: string) => void;
  renameWorkspace: (id: string, name: string) => void;
  selectWorkspace: (id: string) => void;
  updateWorkspaceColor: (id: string, colorId: WorkspaceColorId) => void;

  // Node actions
  addLink: (
    url: string,
    title: string,
    parentId?: string | null
  ) => void;
  addFolder: (name: string, parentId?: string | null) => void;
  deleteNode: (nodeId: string) => void;
  renameNode: (nodeId: string, name: string) => void;
  updateLink: (nodeId: string, updates: Partial<Pick<LinkNode, "title" | "url">>) => void;
  toggleFolder: (folderId: string) => void;
  moveNodeAction: (
    nodeId: string,
    targetParentId: string | null,
    targetIndex: number
  ) => void;

  // Pinned links
  togglePinLink: (linkId: string) => void;

  // Settings
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // UI state
  editingNodeId: string | null;
  setEditingNodeId: (id: string | null) => void;
  contextMenuNodeId: string | null;
  setContextMenuNodeId: (id: string | null) => void;

  // Import
  importNodes: (nodes: Node[]) => void;
}

type Store = AppState & StoreActions;

const defaultState: AppState = {
  schemaVersion: 1,
  workspaces: [],
  selectedWorkspaceId: null,
  settings: {
    theme: "system",
    sidebarWidth: DEFAULT_SIDEBAR_WIDTH,
  },
};

function persist(state: AppState) {
  const { schemaVersion, workspaces, selectedWorkspaceId, settings } = state;
  saveState({ schemaVersion, workspaces, selectedWorkspaceId, settings });
}

function getWorkspace(state: AppState): Workspace | undefined {
  return state.workspaces.find((w) => w.id === state.selectedWorkspaceId);
}

function updateCurrentWorkspace(
  state: AppState,
  updater: (ws: Workspace) => Partial<Workspace>
): Partial<AppState> {
  return {
    workspaces: state.workspaces.map((w) =>
      w.id === state.selectedWorkspaceId
        ? { ...w, ...updater(w), updatedAt: Date.now() }
        : w
    ),
  };
}

export const useStore = create<Store>((set, get) => ({
  ...defaultState,

  searchQuery: "",
  editingNodeId: null,
  contextMenuNodeId: null,

  init: async () => {
    const state = await loadState();
    set(state);
  },

  addWorkspace: (name, colorId) => {
    const id = uuid();
    set((s) => {
      const next = {
        ...s,
        workspaces: [
          ...s.workspaces,
          {
            id,
            name,
            colorId,
            nodes: [],
            pinnedLinks: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        ],
        selectedWorkspaceId: id,
      };
      persist(next);
      return next;
    });
  },

  deleteWorkspace: (id) => {
    set((s) => {
      const remaining = s.workspaces.filter((w) => w.id !== id);
      const next = {
        ...s,
        workspaces: remaining,
        selectedWorkspaceId:
          s.selectedWorkspaceId === id
            ? remaining[0]?.id ?? null
            : s.selectedWorkspaceId,
      };
      persist(next);
      return next;
    });
  },

  renameWorkspace: (id, name) => {
    set((s) => {
      const next = {
        ...s,
        workspaces: s.workspaces.map((w) =>
          w.id === id ? { ...w, name, updatedAt: Date.now() } : w
        ),
      };
      persist(next);
      return next;
    });
  },

  selectWorkspace: (id) => {
    set((s) => {
      const next = { ...s, selectedWorkspaceId: id };
      persist(next);
      return next;
    });
  },

  updateWorkspaceColor: (id, colorId) => {
    set((s) => {
      const next = {
        ...s,
        workspaces: s.workspaces.map((w) =>
          w.id === id ? { ...w, colorId, updatedAt: Date.now() } : w
        ),
      };
      persist(next);
      return next;
    });
  },

  addLink: (url, title, parentId = null) => {
    const link: LinkNode = {
      type: "link",
      id: uuid(),
      title,
      url,
      addedAt: Date.now(),
    };
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: parentId
            ? insertNode(ws.nodes, parentId, link)
            : [...ws.nodes, link],
        })),
      };
      persist(next);
      return next;
    });
  },

  addFolder: (name, parentId = null) => {
    const folder: FolderNode = {
      type: "folder",
      id: uuid(),
      name,
      children: [],
      isExpanded: true,
    };
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: parentId
            ? insertNode(ws.nodes, parentId, folder)
            : [...ws.nodes, folder],
        })),
      };
      persist(next);
      return next;
    });
  },

  deleteNode: (nodeId) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: removeNode(ws.nodes, nodeId),
          pinnedLinks: ws.pinnedLinks.filter((id) => id !== nodeId),
        })),
      };
      persist(next);
      return next;
    });
  },

  renameNode: (nodeId, name) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: updateNode(ws.nodes, nodeId, (n) =>
            n.type === "folder"
              ? { ...n, name }
              : { ...n, title: name }
          ),
        })),
      };
      persist(next);
      return next;
    });
  },

  updateLink: (nodeId, updates) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: updateNode(ws.nodes, nodeId, (n) =>
            n.type === "link" ? { ...n, ...updates } : n
          ),
        })),
      };
      persist(next);
      return next;
    });
  },

  toggleFolder: (folderId) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: updateNode(ws.nodes, folderId, (n) =>
            n.type === "folder"
              ? { ...n, isExpanded: !n.isExpanded }
              : n
          ),
        })),
      };
      persist(next);
      return next;
    });
  },

  moveNodeAction: (nodeId, targetParentId, targetIndex) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: moveNode(ws.nodes, nodeId, targetParentId, targetIndex),
        })),
      };
      persist(next);
      return next;
    });
  },

  togglePinLink: (linkId) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          pinnedLinks: ws.pinnedLinks.includes(linkId)
            ? ws.pinnedLinks.filter((id) => id !== linkId)
            : [...ws.pinnedLinks, linkId],
        })),
      };
      persist(next);
      return next;
    });
  },

  updateSettings: (settings) => {
    set((s) => {
      const next = {
        ...s,
        settings: { ...s.settings, ...settings },
      };
      persist(next);
      return next;
    });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setEditingNodeId: (id) => set({ editingNodeId: id }),
  setContextMenuNodeId: (id) => set({ contextMenuNodeId: id }),

  importNodes: (nodes) => {
    set((s) => {
      const next = {
        ...s,
        ...updateCurrentWorkspace(s, (ws) => ({
          nodes: [...ws.nodes, ...nodes],
        })),
      };
      persist(next);
      return next;
    });
  },
}));
