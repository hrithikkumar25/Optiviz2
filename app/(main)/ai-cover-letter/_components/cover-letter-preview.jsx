"use client";

import React, { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Check, Copy, Download, Edit, Loader2, Monitor, Save } from "lucide-react";
import { toast } from "sonner";
import { updateCoverLetter } from "@/actions/cover-letter";

const CoverLetterPreview = ({ id, content, companyName = "Company", jobTitle = "Role" }) => {
  const [value, setValue] = useState(content || "");
  const [mode, setMode] = useState("preview");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await updateCoverLetter(id, value);
      toast.success("Cover letter updated!");
    } catch (error) {
      toast.error(error.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const { downloadMarkdownAsPDF } = await import("@/lib/pdf-export");
      await downloadMarkdownAsPDF(
        value,
        `Cover_Letter_${companyName.replace(/\s+/g, "_")}.pdf`
      );
      toast.success("PDF downloaded!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="py-4 space-y-4" data-color-mode="light">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMode(mode === "preview" ? "edit" : "preview")}
        >
          {mode === "preview" ? (
            <>
              <Edit className="h-4 w-4 mr-1.5" />
              Edit Letter
            </>
          ) : (
            <>
              <Monitor className="h-4 w-4 mr-1.5" />
              Preview
            </>
          )}
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <Check className="h-4 w-4 mr-1.5 text-green-500" />
            ) : (
              <Copy className="h-4 w-4 mr-1.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
          {id && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-1.5" />
              )}
              Save
            </Button>
          )}
          <Button size="sm" onClick={handleDownloadPDF} disabled={downloading}>
            {downloading ? (
              <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-1.5" />
            )}
            Download PDF
          </Button>
        </div>
      </div>

      <MDEditor value={value} onChange={setValue} preview={mode} height={650} />

      <div className="fixed left-[-9999px] top-0 w-[210mm] bg-white text-black p-8">
        <div id="cover-letter-pdf">
          <MDEditor.Markdown
            source={value}
            style={{ background: "white", color: "black" }}
          />
        </div>
      </div>
    </div>
  );
};

export default CoverLetterPreview;
