import { createCodeMirror, createEditorControlledValue } from "solid-codemirror";
import { createEffect, createSignal } from "solid-js";

function formatJson(content: string): string {
  try {
    const parsed = JSON.parse(content);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return content;
  }
}

function formatXml(content: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, "application/xml");
    const serializer = new XMLSerializer();
    const formatted = serializer.serializeToString(doc);

    // Simple XML formatting
    return formatted
      .replace(/></g, ">\n<")
      .replace(/^\s*\n/gm, "")
      .split("\n")
      .map((line, index) => {
        const depth = (line.match(/<\w/g) || []).length - (line.match(/<\/\w/g) || []).length;
        return "  ".repeat(Math.max(0, index)) + line.trim();
      })
      .join("\n");
  } catch {
    return content;
  }
}

function formatHtml(content: string): string {
  try {
    // Simple HTML formatting
    return content
      .replace(/></g, ">\n<")
      .replace(/^\s*\n/gm, "")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join("\n");
  } catch {
    return content;
  }
}

function addSyntaxHighlight(content: string, type: "json" | "xml" | "html" | "text"): string {
  if (type === "text") return content;

  let highlighted = content;

  if (type === "json") {
    // JSON syntax highlighting
    highlighted = highlighted
      .replace(/"([^"]*)":/g, '<span class="text-blue-600">"$1"</span>:')
      .replace(/:\s*"([^"]*)"/g, ': <span class="text-green-600">"$1"</span>')
      .replace(/:\s*(true|false|null)/g, ': <span class="text-purple-600">$1</span>')
      .replace(/:\s*(-?\d+\.?\d*)/g, ': <span class="text-orange-600">$1</span>');
  } else if (type === "xml" || type === "html") {
    // XML/HTML syntax highlighting
    highlighted = highlighted
      .replace(/(&lt;[^&gt;]*&gt;)/g, '<span class="text-blue-600">$1</span>')
      .replace(/(&lt;\/[^&gt;]*&gt;)/g, '<span class="text-red-600">$1</span>')
      .replace(/(&lt;\?[^&gt;]*\?&gt;)/g, '<span class="text-purple-600">$1</span>')
      .replace(/(&lt;!--[^&gt;]*--&gt;)/g, '<span class="text-gray-500">$1</span>');
  }

  return highlighted;
}

function escapeHtml(content: string): string {
  return content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function PrettyEditor(props: { content: string; type: "json" | "xml" | "html" | "text" }) {
  const [code, setCode] = createSignal(props.content);
  const { editorView, ref: editorRef } = createCodeMirror({ onValueChange: setCode, value: props.content });
  createEditorControlledValue(editorView, code);
  createEffect(() => {
    switch (props.type) {
      case "json":
        setCode(formatJson(props.content));
        break;
      case "xml":
        setCode(formatXml(props.content));
        break;
    }
  });
  // const formattedContent = createMemo(() => {
  //   if (!props.content) return "";

  //   editorView().dispatch({
  //     changes: {
  //       from: 0,
  //       insert: props.content,
  //       to: props.content.length,
  //     },
  //   });

  //   // let formatted = props.content;

  //   // switch (props.type) {
  //   //   case "json":
  //   //     formatted = formatJson(props.content);
  //   //     break;
  //   //   case "xml":
  //   //     formatted = formatXml(props.content);
  //   //     break;
  //   //   case "html":
  //   //     formatted = formatHtml(props.content);
  //   //     break;
  //   //   default:
  //   //     formatted = props.content;
  //   // }

  //   // const escaped = escapeHtml(formatted);
  //   // return addSyntaxHighlight(escaped, props.type);
  // });

  return (
    <div class="relative overflow-hidden w-full flex-1 min-h-50">
      <div class="absolute top-2 right-2 z-10">
        <span class="bg-background/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-muted-foreground border">{props.type.toUpperCase()}</span>
      </div>
      <div class="h-full w-full" ref={editorRef}></div>
    </div>
  );
}
