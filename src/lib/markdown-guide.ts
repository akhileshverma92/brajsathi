import { TravelGuide } from "@/types";

export interface ParsedMarkdownGuide {
  title?: string;
  subtitle?: string;
  summary?: string;
  keyTakeaways: string[];
  sections: { heading: string; content: string[] }[];
  readTime: string;
}

/**
 * Splits a raw Markdown article into structured TravelGuide sections.
 * - Optional leading `# Title` becomes `title`.
 * - `## Heading` starts a new section (`## Key Takeaways` populates `keyTakeaways`).
 * - Blocks separated by blank lines become items in `section.content`.
 */
export function parseMarkdownToGuide(rawMarkdown: string): ParsedMarkdownGuide {
  const normalized = rawMarkdown.replace(/\r\n/g, "\n").trim();
  const lines = normalized.split("\n");

  let title: string | undefined;
  let startIndex = 0;

  // Extract leading # Title if present
  while (startIndex < lines.length && lines[startIndex].trim() === "") {
    startIndex++;
  }
  if (startIndex < lines.length && /^#\s+/.test(lines[startIndex])) {
    title = lines[startIndex].replace(/^#\s+/, "").trim();
    startIndex++;
  }

  const sections: { heading: string; content: string[] }[] = [];
  let keyTakeaways: string[] = [];
  let currentHeading = "Overview";
  let currentLines: string[] = [];

  const flushSection = () => {
    const body = currentLines.join("\n").trim();
    if (!body) {
      currentLines = [];
      return;
    }

    if (/^key\s+takeaways$/i.test(currentHeading)) {
      const items = body
        .split("\n")
        .map((l) => l.replace(/^[-*+]\s+|^\d+\.\s+/, "").trim())
        .filter(Boolean);
      keyTakeaways = items;
    } else {
      // Split into blocks by blank lines, keeping list items grouped
      const blocks = body
        .split(/\n{2,}/)
        .map((b) => b.trim())
        .filter(Boolean);
      if (blocks.length > 0) {
        sections.push({ heading: currentHeading, content: blocks });
      }
    }
    currentLines = [];
  };

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      flushSection();
      currentHeading = line.replace(/^##\s+/, "").trim() || "Section";
    } else {
      currentLines.push(line);
    }
  }
  flushSection();

  const words = normalized.split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));

  return {
    title,
    keyTakeaways,
    sections,
    readTime: `${mins} min read`,
  };
}

/**
 * Converts a TravelGuide's sections back into editable Markdown for the Admin form.
 */
export function guideSectionsToMarkdown(guide: TravelGuide): string {
  const parts: string[] = [];
  if (guide.keyTakeaways?.length > 0) {
    parts.push(
      `## Key Takeaways\n${guide.keyTakeaways.map((k) => `- ${k}`).join("\n")}`
    );
  }
  for (const sec of guide.sections || []) {
    parts.push(`## ${sec.heading}\n${(sec.content || []).join("\n\n")}`);
  }
  return parts.join("\n\n");
}
