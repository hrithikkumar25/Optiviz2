import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const filename = (file.name || "").toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let extractedText = "";

    if (filename.endsWith(".pdf")) {
      const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
      const data = await pdfParse(buffer);
      extractedText = data.text || "";
    } else if (filename.endsWith(".doc") || filename.endsWith(".docx")) {
      const raw = buffer.toString("utf8");
      extractedText = raw
        .replace(/<[^>]+>/g, " ")
        .replace(/[^\x20-\x7E\r\n]/g, " ")
        .replace(/\s{2,}/g, " ");
    } else {
      extractedText = buffer.toString("utf8");
    }

    const cleaned = extractedText
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!cleaned || cleaned.length < 20) {
      return NextResponse.json(
        {
          error:
            "Could not extract readable text from this file. Please try another PDF or load your Saved Resume.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      text: cleaned.slice(0, 8000),
      filename: file.name,
    });
  } catch (error) {
    console.error("CV parse error:", error);
    return NextResponse.json(
      { error: "Failed to read CV file. Please try again." },
      { status: 500 }
    );
  }
}
