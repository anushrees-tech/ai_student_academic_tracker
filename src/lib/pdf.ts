import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

interface TextItem {
  str: string;
  transform?: number[];
  hasEOL?: boolean;
  height?: number;
}

export async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const items = content.items as TextItem[];

    // Group text items into lines based on vertical position, then join lines
    // with newlines so paragraph/answer boundaries are preserved.
    const lines: { y: number; parts: string[] }[] = [];
    let currentY: number | null = null;
    let currentParts: string[] = [];

    const LINE_TOLERANCE = 3; // pixels — items within this vertical range are on the same line

    for (const item of items) {
      if (typeof item.str !== 'string') continue;

      const y = item.transform ? item.transform[5] : 0;

      if (currentY === null || Math.abs(y - currentY) <= LINE_TOLERANCE) {
        currentParts.push(item.str);
        currentY = currentY === null ? y : currentY;
      } else {
        if (currentParts.length > 0) {
          lines.push({ y: currentY, parts: currentParts });
        }
        currentParts = [item.str];
        currentY = y;
      }

      // pdf.js sets hasEOL on the last item of a line in newer versions
      if (item.hasEOL) {
        if (currentParts.length > 0) {
          lines.push({ y: currentY ?? y, parts: currentParts });
          currentParts = [];
          currentY = null;
        }
      }
    }
    if (currentParts.length > 0) {
      lines.push({ y: currentY ?? 0, parts: currentParts });
    }

    // Sort lines top-to-bottom (PDF y-axis is bottom-up, so descending y = top to bottom)
    lines.sort((a, b) => b.y - a.y);

    const pageText = lines
      .map(l => l.parts.join('').trim())
      .filter(Boolean)
      .join('\n');

    pages.push(pageText);
  }

  return pages.join('\n\n');
}

export function isPdf(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

export async function extractFileText(file: File): Promise<string> {
  if (isPdf(file)) {
    return extractPdfText(file);
  }
  if (file.type.startsWith('text/') || /\.(txt|md|csv)$/i.test(file.name)) {
    return file.text();
  }
  throw new Error(`Unsupported file type: ${file.name}`);
}
