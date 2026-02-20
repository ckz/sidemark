import { Node, FolderNode, LinkNode } from "@/lib/types";
import { v4 as uuid } from "uuid";

export function parseBookmarkHTML(html: string): Node[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const rootDL = doc.querySelector("dl");
  if (!rootDL) return [];
  return parseDL(rootDL);
}

function parseDL(dl: Element): Node[] {
  const nodes: Node[] = [];
  const children = Array.from(dl.children);

  for (let i = 0; i < children.length; i++) {
    const child = children[i];

    if (child.tagName === "DT") {
      const h3 = child.querySelector(":scope > h3");
      const a = child.querySelector(":scope > a");
      const subDL = child.querySelector(":scope > dl");

      if (h3 && subDL) {
        const folder: FolderNode = {
          type: "folder",
          id: uuid(),
          name: h3.textContent?.trim() || "Untitled Folder",
          children: parseDL(subDL),
          isExpanded: false,
        };
        nodes.push(folder);
      } else if (a) {
        const link: LinkNode = {
          type: "link",
          id: uuid(),
          title: a.textContent?.trim() || a.getAttribute("href") || "Untitled",
          url: a.getAttribute("href") || "",
          addedAt: parseInt(a.getAttribute("add_date") || "0", 10) * 1000 || Date.now(),
        };
        if (link.url) {
          nodes.push(link);
        }
      }
    }
  }

  return nodes;
}
