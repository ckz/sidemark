// Data model types for Sidemark

export type WorkspaceColorId =
  | "blue"
  | "purple"
  | "pink"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal";

export type Node = FolderNode | LinkNode;

export interface Workspace {
  id: string;
  name: string;
  colorId: WorkspaceColorId;
  nodes: Node[];
  pinnedLinks: string[];
  createdAt: number;
  updatedAt: number;
}

export interface FolderNode {
  type: "folder";
  id: string;
  name: string;
  children: Node[];
  isExpanded: boolean;
}

export interface LinkNode {
  type: "link";
  id: string;
  title: string;
  url: string;
  favicon?: string;
  addedAt: number;
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  sidebarWidth: number;
}

export interface AppState {
  schemaVersion: number;
  workspaces: Workspace[];
  selectedWorkspaceId: string | null;
  settings: AppSettings;
}

export const SCHEMA_VERSION = 1;
