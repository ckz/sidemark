"use client";

import { useState, useMemo } from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useStore } from "@/lib/store";
import { Node } from "@/lib/types";
import { LinkItem } from "./LinkItem";
import { FolderItem } from "./FolderItem";
import { EmptyState } from "@/components/common/EmptyState";
import { flattenTree, findParent } from "@/utils/tree";

interface NodeTreeProps {
  nodes: Node[];
}

function renderNode(node: Node, depth: number): React.ReactNode {
  if (node.type === "link") {
    return <LinkItem key={node.id} node={node} depth={depth} />;
  }
  return (
    <div key={node.id}>
      <FolderItem node={node} depth={depth} />
      {node.isExpanded &&
        node.children.map((child) => renderNode(child, depth + 1))}
    </div>
  );
}

export function NodeTree({ nodes }: NodeTreeProps) {
  const moveNodeAction = useStore((s) => s.moveNodeAction);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const flattened = useMemo(() => flattenTree(nodes), [nodes]);
  const sortableIds = flattened.map((f) => f.node.id);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeIdx = flattened.findIndex((f) => f.node.id === active.id);
    const overIdx = flattened.findIndex((f) => f.node.id === over.id);
    if (activeIdx === -1 || overIdx === -1) return;

    const overItem = flattened[overIdx];
    const overNode = overItem.node;

    // If dropping on a folder, move inside it
    if (overNode.type === "folder") {
      moveNodeAction(active.id as string, overNode.id, 0);
      return;
    }

    // Otherwise, move to the same parent at the new position
    const { parent } = findParent(nodes, over.id as string);
    if (!parent) return;

    // Find parent id
    const findParentId = (
      nodes: Node[],
      targetId: string
    ): string | null => {
      for (const node of nodes) {
        if (node.type === "folder") {
          if (node.children.some((c) => c.id === targetId)) {
            return node.id;
          }
          const found = findParentId(node.children, targetId);
          if (found !== null) return found;
        }
      }
      return null;
    };

    const parentId = findParentId(nodes, over.id as string);
    const overIndexInParent = parent.findIndex((n) => n.id === over.id);
    moveNodeAction(
      active.id as string,
      parentId,
      overIndexInParent
    );
  };

  if (nodes.length === 0) {
    return (
      <EmptyState
        icon={
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12 5v14M5 12h14" />
            <rect x="3" y="3" width="18" height="18" rx="3" />
          </svg>
        }
        title="No bookmarks yet"
        description="Add a bookmark or import from your browser"
      />
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-0.5 px-1 py-1">
          {nodes.map((node) => renderNode(node, 0))}
        </div>
      </SortableContext>
      <DragOverlay>
        {activeId ? (
          <div className="rounded-md bg-card px-3 py-1.5 text-sm shadow-lg border border-border">
            {flattened.find((f) => f.node.id === activeId)?.node.type === "link"
              ? (
                  flattened.find((f) => f.node.id === activeId)
                    ?.node as { title: string }
                )?.title
              : (
                  flattened.find((f) => f.node.id === activeId)
                    ?.node as { name: string }
                )?.name}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
