"use client";

import { LinkNode } from "@/lib/types";
import { useStore } from "@/lib/store";
import { FaviconImage } from "@/components/common/FaviconImage";
import { InlineEdit } from "@/components/common/InlineEdit";
import { cn } from "@/lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface LinkItemProps {
  node: LinkNode;
  depth: number;
}

export function LinkItem({ node, depth }: LinkItemProps) {
  const editingNodeId = useStore((s) => s.editingNodeId);
  const setEditingNodeId = useStore((s) => s.setEditingNodeId);
  const renameNode = useStore((s) => s.renameNode);
  const deleteNode = useStore((s) => s.deleteNode);
  const togglePinLink = useStore((s) => s.togglePinLink);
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
  } = useSortable({ id: node.id, data: { type: "link", node, depth } });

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
        "group flex items-center gap-2 rounded-md px-2 py-1 text-sm transition-colors",
        "hover:bg-accent",
        isDragging && "opacity-50",
        contextMenuNodeId === node.id && "bg-accent"
      )}
      onContextMenu={handleContextMenu}
      {...attributes}
      {...listeners}
    >
      <FaviconImage url={node.url} size={16} className="flex-shrink-0" />

      {isEditing ? (
        <InlineEdit
          value={node.title}
          onSave={(val) => {
            renameNode(node.id, val);
            setEditingNodeId(null);
          }}
          onCancel={() => setEditingNodeId(null)}
          className="flex-1"
        />
      ) : (
        <a
          href={node.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 truncate text-foreground/90 hover:text-foreground"
          title={`${node.title}\n${node.url}`}
        >
          {node.title}
        </a>
      )}

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            togglePinLink(node.id);
          }}
          className="rounded p-0.5 hover:bg-accent-foreground/10"
          title="Pin"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 2L14 7L9 12" />
            <path d="M4 2v12" />
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setEditingNodeId(node.id);
          }}
          className="rounded p-0.5 hover:bg-accent-foreground/10"
          title="Edit"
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
