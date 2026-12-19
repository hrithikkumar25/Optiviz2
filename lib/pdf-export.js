export async function downloadMarkdownAsPDF(markdownText, filename = "document.pdf") {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed = 7) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const stripHtmlAndMarkdown = (str) =>
    str
      .replace(/<div[^>]*>/gi, "")
      .replace(/<\/div>/gi, "")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .trim();

  const lines = (markdownText || "").split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line || line === "---") {
      if (line === "---") {
        ensureSpace(5);
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, y, pageWidth - margin, y);
      }
      y += 3;
      continue;
    }

    if (line.startsWith("# ")) {
      ensureSpace(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(20, 20, 20);
      const text = stripHtmlAndMarkdown(line.slice(2));
      const wrapped = doc.splitTextToSize(text, maxWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 7.5 + 2;
      continue;
    }

    if (line.startsWith("## ")) {
      ensureSpace(9);
      y += 2;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(30, 64, 175);
      const text = stripHtmlAndMarkdown(line.slice(3));
      const wrapped = doc.splitTextToSize(text, maxWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 6;
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y - 1, pageWidth - margin, y - 1);
      y += 3;
      continue;
    }

    if (line.startsWith("### ")) {
      ensureSpace(7);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(30, 30, 30);
      const text = stripHtmlAndMarkdown(line.slice(4));
      const wrapped = doc.splitTextToSize(text, maxWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 5.2 + 1;
      continue;
    }

    const isBullet = line.startsWith("- ") || line.startsWith("* ") || line.startsWith("• ");
    const cleanText = stripHtmlAndMarkdown(isBullet ? `• ${line.slice(2)}` : line);
    if (!cleanText) continue;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(45, 45, 45);
    const wrapped = doc.splitTextToSize(cleanText, isBullet ? maxWidth - 4 : maxWidth);
    ensureSpace(wrapped.length * 5 + 2);
    doc.text(wrapped, isBullet ? margin + 3 : margin, y);
    y += wrapped.length * 5 + 1.5;
  }

  doc.save(filename);
}

export function downloadMarkdownAsWord(markdownText, filename = "resume.doc") {
  const escapeHtml = (s) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const formatInline = (s) =>
    escapeHtml(s)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#1e40af;">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  const lines = (markdownText || "")
    .replace(/<div[^>]*>/gi, "")
    .replace(/<\/div>/gi, "")
    .split(/\r?\n/);

  let htmlBody = "";
  let inList = false;

  const closeList = () => {
    if (inList) {
      htmlBody += "</ul>";
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line === "---") {
      closeList();
      if (line === "---") {
        htmlBody += '<hr style="border:none;border-top:1px solid #d1d5db;margin:8px 0;" />';
      }
      continue;
    }

    if (line.startsWith("# ")) {
      closeList();
      htmlBody += `<h1 style="font-size:20pt;margin:0 0 4px 0;color:#111827;text-align:center;">${formatInline(
        line.slice(2)
      )}</h1>`;
    } else if (line.startsWith("## ")) {
      closeList();
      htmlBody += `<h2 style="font-size:12pt;margin:14px 0 6px 0;padding-bottom:3px;border-bottom:1.5px solid #1e40af;color:#1e40af;text-transform:uppercase;letter-spacing:0.5px;">${formatInline(
        line.slice(3)
      )}</h2>`;
    } else if (line.startsWith("### ")) {
      closeList();
      htmlBody += `<h3 style="font-size:11pt;margin:8px 0 2px 0;color:#111827;">${formatInline(
        line.slice(4)
      )}</h3>`;
    } else if (line.startsWith("- ") || line.startsWith("* ") || line.startsWith("• ")) {
      if (!inList) {
        htmlBody += '<ul style="margin:4px 0 8px 18px;padding:0;">';
        inList = true;
      }
      htmlBody += `<li style="margin-bottom:3px;font-size:10.5pt;color:#1f2937;">${formatInline(
        line.slice(2)
      )}</li>`;
    } else {
      closeList();
      htmlBody += `<p style="margin:3px 0 6px 0;font-size:10.5pt;color:#1f2937;">${formatInline(
        line
      )}</p>`;
    }
  }
  closeList();

  const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
    xmlns:w="urn:schemas-microsoft-com:office:word"
    xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>Resume</title></head>
    <body style="font-family:Calibri,Arial,sans-serif;line-height:1.4;margin:24px;color:#111827;">
      ${htmlBody}
    </body></html>`;

  const blob = new Blob(["\ufeff", wordHtml], {
    type: "application/msword",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".doc") ? filename : `${filename}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadMarkdownFile(markdownText, filename = "resume.md") {
  const blob = new Blob([markdownText || ""], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
