import { Node, FolderNode, LinkNode } from "@/lib/types";

export function findNodeById(nodes: Node[], id: string): Node | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.type === "folder") {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function findParent(
  nodes: Node[],
  targetId: string
): { parent: Node[] | null; index: number } {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === targetId) {
      return { parent: nodes, index: i };
    }
    const node = nodes[i];
    if (node.type === "folder") {
      const result = findParent(node.children, targetId);
      if (result.parent) return result;
    }
  }
  return { parent: null, index: -1 };
}

export function removeNode(nodes: Node[], id: string): Node[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => {
      if (n.type === "folder") {
        return { ...n, children: removeNode(n.children, id) };
      }
      return n;
    });
}

export function insertNode(
  nodes: Node[],
  parentId: string | null,
  node: Node,
  index?: number
): Node[] {
  if (parentId === null) {
    const i = index ?? nodes.length;
    return [...nodes.slice(0, i), node, ...nodes.slice(i)];
  }
  return nodes.map((n) => {
    if (n.type === "folder" && n.id === parentId) {
      const i = index ?? n.children.length;
      return {
        ...n,
        children: [...n.children.slice(0, i), node, ...n.children.slice(i)],
      };
    }
    if (n.type === "folder") {
      return { ...n, children: insertNode(n.children, parentId, node, index) };
    }
    return n;
  });
}

export function updateNode(
  nodes: Node[],
  id: string,
  updater: (node: Node) => Node
): Node[] {
  return nodes.map((n) => {
    if (n.id === id) return updater(n);
    if (n.type === "folder") {
      return { ...n, children: updateNode(n.children, id, updater) };
    }
    return n;
  });
}

export function moveNode(
  nodes: Node[],
  nodeId: string,
  targetParentId: string | null,
  targetIndex: number
): Node[] {
  const node = findNodeById(nodes, nodeId);
  if (!node) return nodes;
  const without = removeNode(nodes, nodeId);
  return insertNode(without, targetParentId, node, targetIndex);
}

export function collectAllLinks(nodes: Node[]): LinkNode[] {
  const links: LinkNode[] = [];
  for (const node of nodes) {
    if (node.type === "link") {
      links.push(node);
    } else {
      links.push(...collectAllLinks(node.children));
    }
  }
  return links;
}

export function filterTree(nodes: Node[], query: string): Node[] {
  const q = query.toLowerCase();
  return nodes
    .map((node) => {
      if (node.type === "link") {
        const matches =
          node.title.toLowerCase().includes(q) ||
          node.url.toLowerCase().includes(q);
        return matches ? node : null;
      }
      const filteredChildren = filterTree(node.children, query);
      const folderNameMatches = node.name.toLowerCase().includes(q);
      if (filteredChildren.length > 0 || folderNameMatches) {
        return {
          ...node,
          children: filteredChildren,
          isExpanded: true,
        } as FolderNode;
      }
      return null;
    })
    .filter((n): n is Node => n !== null);
}

export function flattenTree(
  nodes: Node[],
  depth: number = 0
): { node: Node; depth: number }[] {
  const result: { node: Node; depth: number }[] = [];
  for (const node of nodes) {
    result.push({ node, depth });
    if (node.type === "folder" && node.isExpanded) {
      result.push(...flattenTree(node.children, depth + 1));
    }
  }
  return result;
}
