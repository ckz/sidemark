"use client";

import { FolderNode as FolderNodeType } from "@/lib/types";
import { useStore } from "@/lib/store";
import { InlineEdit } from "@/components/common/InlineEdit";
import { cn } from "@/lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface FolderItemProps {
  node: FolderNodeType;
  depth: number;
}

export function FolderItem({ node, depth }: FolderItemProps) {
  const editingNodeId = useStore((s) => s.editingNodeId);
  const setEditingNodeId = useStore((s) => s.setEditingNodeId);
  const renameNode = useStore((s) => s.renameNode);
  const deleteNode = useStore((s) => s.deleteNode);
  const toggleFolder = useStore((s) => s.toggleFolder);
  const contextMenuNodeId = useStore((s) => s.contextMenuNodeId);
  const setContextMenuNodeId = useStore((s) => s.setContextMenuNodeId);

  const isEditing = editingNodeId === node.id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id, data: { type: "folder", node, depth } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenuNodeId(node.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, paddingLeft: `${depth * 16 + 8}px` }}
      className={cn(
        "group flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium transition-colors",
        "hover:bg-accent cursor-pointer",
        isDragging && "opacity-50",
        contextMenuNodeId === node.id && "bg-accent"
      )}
      onClick={() => toggleFolder(node.id)}
      onContextMenu={handleContextMenu}
      {...attributes}
      {...listeners}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={cn(
          "flex-shrink-0 transition-transform duration-200",
          node.isExpanded && "rotate-90"
        )}
      >
        <path d="M6 4l4 4-4 4" />
      </svg>

      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="currentColor"
        className="flex-shrink-0 text-muted-foreground"
      >
        {node.isExpanded ? (
          <path d="M1 4h14v1H1zM2 6h12l-1 8H3z" />
        ) : (
          <path d="M1 3h6l2 2h6v9H1z" />
        )}
      </svg>

      {isEditing ? (
        <InlineEdit
          value={node.name}
          onSave={(val) => {
            renameNode(node.id, val);
            setEditingNodeId(null);
          }}
          onCancel={() => setEditingNodeId(null)}
          className="flex-1"
        />
      ) : (
        <span className="flex-1 truncate text-foreground/90">
          {node.name}
        </span>
      )}

      <span className="text-[10px] text-muted-foreground/50 mr-1">
        {node.children.length}
      </span>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setEditingNodeId(node.id);
          }}
          className="rounded p-0.5 hover:bg-accent-foreground/10"
          title="Rename"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M11 2l3 3-9 9H2v-3z" />
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="rounded p-0.5 hover:bg-destructive/20 hover:text-destructive"
          title="Delete"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
    </div>
  );
}
