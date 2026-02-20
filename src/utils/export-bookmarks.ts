import { Node, AppState } from "@/lib/types";

function nodesToHTML(nodes: Node[], indent: string = "    "): string {
  let html = "";
  for (const node of nodes) {
    if (node.type === "link") {
      const addDate = Math.floor(node.addedAt / 1000);
      html += `${indent}<DT><A HREF="${escapeHtml(node.url)}" ADD_DATE="${addDate}">${escapeHtml(node.title)}</A>\n`;
    } else {
      html += `${indent}<DT><H3>${escapeHtml(node.name)}</H3>\n`;
      html += `${indent}<DL><p>\n`;
      html += nodesToHTML(node.children, indent + "    ");
      html += `${indent}</DL><p>\n`;
    }
  }
  return html;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function exportToBookmarkHTML(nodes: Node[], title: string = "Sidemark Bookmarks"): string {
  let html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<!-- This is an automatically generated file.
     It will be read and overwritten.
     DO NOT EDIT! -->
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>${escapeHtml(title)}</TITLE>
<H1>${escapeHtml(title)}</H1>
<DL><p>
`;
  html += nodesToHTML(nodes);
  html += `</DL><p>\n`;
  return html;
}

export function exportToJSON(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
