import Dexie, { type EntityTable } from "dexie";
import { AppState, SCHEMA_VERSION } from "./types";
import { v4 as uuid } from "uuid";
import { DEFAULT_SIDEBAR_WIDTH } from "./constants";

interface AppStateRow {
  id: string;
  data: AppState;
}

const db = new Dexie("SidemarkDB") as Dexie & {
  appState: EntityTable<AppStateRow, "id">;
};

db.version(1).stores({
  appState: "id",
});

const APP_STATE_KEY = "main";

export function createDefaultState(): AppState {
  const workspaceId = uuid();
  return {
    schemaVersion: SCHEMA_VERSION,
    workspaces: [
      {
        id: workspaceId,
        name: "Personal",
        colorId: "blue",
        nodes: [],
        pinnedLinks: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
    selectedWorkspaceId: workspaceId,
    settings: {
      theme: "system",
      sidebarWidth: DEFAULT_SIDEBAR_WIDTH,
    },
  };
}

export async function loadState(): Promise<AppState> {
  const row = await db.appState.get(APP_STATE_KEY);
  if (row) return row.data;
  const defaultState = createDefaultState();
  await db.appState.put({ id: APP_STATE_KEY, data: defaultState });
  return defaultState;
}

export async function saveState(state: AppState): Promise<void> {
  await db.appState.put({ id: APP_STATE_KEY, data: state });
}

export { db };
