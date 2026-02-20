import { WorkspaceColorId } from "./types";

export const WORKSPACE_COLORS: Record<
  WorkspaceColorId,
  { bg: string; text: string; accent: string; ring: string }
> = {
  blue: {
    bg: "bg-blue-500",
    text: "text-blue-500",
    accent: "bg-blue-500/10",
    ring: "ring-blue-500/30",
  },
  purple: {
    bg: "bg-purple-500",
    text: "text-purple-500",
    accent: "bg-purple-500/10",
    ring: "ring-purple-500/30",
  },
  pink: {
    bg: "bg-pink-500",
    text: "text-pink-500",
    accent: "bg-pink-500/10",
    ring: "ring-pink-500/30",
  },
  red: {
    bg: "bg-red-500",
    text: "text-red-500",
    accent: "bg-red-500/10",
    ring: "ring-red-500/30",
  },
  orange: {
    bg: "bg-orange-500",
    text: "text-orange-500",
    accent: "bg-orange-500/10",
    ring: "ring-orange-500/30",
  },
  yellow: {
    bg: "bg-yellow-500",
    text: "text-yellow-500",
    accent: "bg-yellow-500/10",
    ring: "ring-yellow-500/30",
  },
  green: {
    bg: "bg-green-500",
    text: "text-green-500",
    accent: "bg-green-500/10",
    ring: "ring-green-500/30",
  },
  teal: {
    bg: "bg-teal-500",
    text: "text-teal-500",
    accent: "bg-teal-500/10",
    ring: "ring-teal-500/30",
  },
};

export const COLOR_IDS: WorkspaceColorId[] = [
  "blue",
  "purple",
  "pink",
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
];

export const DEFAULT_SIDEBAR_WIDTH = 320;
export const MIN_SIDEBAR_WIDTH = 240;
export const MAX_SIDEBAR_WIDTH = 600;
