"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit,
  Loader2,
  Monitor,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { saveResume, analyzeResumeATS } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import OfficialResumeSheet from "./official-resume-sheet";
import useFetch from "@/hooks/use-fetch";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";

export default function ResumeBuilder({
  initialContent = "",
  initialFormData = null,
  userName = "Your Name",
  userEmail = "",
}) {
  const [activeTab, setActiveTab] = useState("edit");
  const [previewContent, setPreviewContent] = useState(initialContent);
  const [resumeMode, setResumeMode] = useState("preview");
  const [template, setTemplate] = useState("official");
  const [viewMode, setViewMode] = useState("official"); // "official" | "markdown"
  const [targetRole, setTargetRole] = useState("");
  const [atsReport, setAtsReport] = useState(null);
  const [analyzingAts, setAnalyzingAts] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: initialFormData || {
      contactInfo: {
        email: userEmail || "",
        mobile: "",
        linkedin: "",
        github: "",
      },
      summary: "",
      skills: "",
      experience: [],
      education: [],
      projects: [],
    },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: saveResult,
    error: saveError,
  } = useFetch(saveResume);

  const formValues = watch();

  useEffect(() => {
    if (initialContent) setActiveTab("preview");
  }, [initialContent]);

  const getContactMarkdown = () => {
    const { contactInfo } = formValues;
    const parts = [];
    if (contactInfo?.email) parts.push(`Email: ${contactInfo.email}`);
    if (contactInfo?.mobile) parts.push(`Phone: ${contactInfo.mobile}`);
    if (contactInfo?.linkedin)
      parts.push(`[LinkedIn](${contactInfo.linkedin})`);
    if (contactInfo?.github) parts.push(`[GitHub](${contactInfo.github})`);

    if (!parts.length && !userName) return "";

    if (template === "executive") {
      return `# ${userName}\n**${parts.join("  •  ")}**\n\n---`;
    }
    if (template === "ats-pro") {
      return `# ${userName}\n${parts.join(" | ")}\n\n---`;
    }
    return `# <div align="center">${userName}</div>\n\n<div align="center">\n\n${parts.join(
      " | "
    )}\n\n</div>`;
  };

  const getCombinedContent = () => {
    const { summary, skills, experience, education, projects } = formValues;
    if (template === "tech-impact") {
      return [
        getContactMarkdown(),
        summary && `## Professional Summary\n\n${summary}`,
        skills && `## Technical Skills\n\n${skills}`,
        entriesToMarkdown(projects, "Engineering Projects"),
        entriesToMarkdown(experience, "Work Experience"),
        entriesToMarkdown(education, "Education"),
      ]
        .filter(Boolean)
        .join("\n\n");
    }
    if (template === "executive") {
      return [
        getContactMarkdown(),
        summary && `## Executive Summary\n\n${summary}`,
        entriesToMarkdown(experience, "Work Experience"),
        skills && `## Core Competencies\n\n${skills}`,
        entriesToMarkdown(education, "Education"),
        entriesToMarkdown(projects, "Key Initiatives & Projects"),
      ]
        .filter(Boolean)
        .join("\n\n");
    }
    return [
      getContactMarkdown(),
      summary && `## Professional Summary\n\n${summary}`,
      skills && `## Technical Skills\n\n${skills}`,
      entriesToMarkdown(experience, "Work Experience"),
      entriesToMarkdown(projects, "Projects"),
      entriesToMarkdown(education, "Education"),
    ]
      .filter(Boolean)
      .join("\n\n");
  };

  useEffect(() => {
    if (activeTab === "edit") {
      const newContent = getCombinedContent();
      setPreviewContent(newContent || initialContent);
    }
  }, [formValues, activeTab, template]);

  useEffect(() => {
    if (saveResult && !isSaving) {
      toast.success("Resume saved successfully!");
    }
    if (saveError) {
      toast.error(saveError.message || "Failed to save resume");
    }
  }, [saveResult, saveError, isSaving]);

  // Live lightweight ATS score preview
  const liveScore = useMemo(() => {
    const text = previewContent || "";
    let s = 0;
    if (/@/.test(text)) s += 15;
    if (/professional summary/i.test(text) && text.length > 100) s += 15;
    if (/skills/i.test(text)) s += 15;
    if (/work experience/i.test(text) || /projects/i.test(text)) s += 25;
    if (/education/i.test(text)) s += 10;
    if (/\d+%|\$\d+|\d+\+/.test(text)) s += 10;
    if (/\b(led|built|designed|engineered|spearheaded|optimized|delivered)\b/i.test(text))
      s += 10;
    return Math.min(s, 100);
  }, [previewContent]);

  const handleRunATSCheck = async () => {
    setAnalyzingAts(true);
    try {
      const report = await analyzeResumeATS({
        content: previewContent,
        targetRole,
      });
      setAtsReport(report);
      toast.success(`ATS Analysis complete: ${report.score}/100`);
    } catch (error) {
      toast.error(error.message || "Failed to analyze ATS score");
    } finally {
      setAnalyzingAts(false);
    }
  };

  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      const { downloadMarkdownAsPDF } = await import("@/lib/pdf-export");
      await downloadMarkdownAsPDF(
        previewContent,
        `${userName.replace(/\s+/g, "_")}_Resume.pdf`
      );
      toast.success("PDF downloaded!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateWord = async () => {
    try {
      const { downloadMarkdownAsWord } = await import("@/lib/pdf-export");
      downloadMarkdownAsWord(
        previewContent,
        `${userName.replace(/\s+/g, "_")}_Resume.doc`
      );
      toast.success("Word (.doc) downloaded!");
    } catch (error) {
      console.error("Word export error:", error);
      toast.error("Failed to generate Word file");
    }
  };

  const generateMarkdown = async () => {
    try {
      const { downloadMarkdownFile } = await import("@/lib/pdf-export");
      downloadMarkdownFile(
        previewContent,
        `${userName.replace(/\s+/g, "_")}_Resume.md`
      );
      toast.success("Markdown (.md) downloaded!");
    } catch {
      toast.error("Failed to download Markdown");
    }
  };

  const loadTrendingTemplate = () => {
    reset({
      contactInfo: {
        email: formValues.contactInfo?.email || userEmail || "you@example.com",
        mobile: formValues.contactInfo?.mobile || "+1 (555) 234-5678",
        linkedin: formValues.contactInfo?.linkedin || "https://linkedin.com/in/your-profile",
        github: formValues.contactInfo?.github || "https://github.com/your-username",
      },
      summary:
        "Results-driven Software Engineer with 3+ years of experience architecting scalable full-stack web applications. Proven track record of reducing API latency by 40% and shipping AI-powered features to 50k+ active users.",
      skills:
        "Languages: TypeScript, JavaScript, Python, SQL | Frameworks: React, Next.js, Node.js, Tailwind CSS | Cloud & Tools: AWS, Docker, PostgreSQL, Prisma, Git, CI/CD",
      experience: [
        {
          title: "Software Engineer",
          organization: "TechCorp Solutions",
          startDate: "Jan 2023",
          endDate: "",
          current: true,
          description:
            "• Architected and deployed microservices in Next.js & Node.js serving 50,000+ monthly users with 99.9% uptime.\n• Reduced database query latency by 42% through Prisma indexing and caching strategies.\n• Mentored 3 junior engineers and automated CI/CD pipelines, cutting release cycles by 35%.",
        },
      ],
      projects: [
        {
          title: "AI Career & Resume Platform",
          organization: "Open Source",
          startDate: "Jun 2024",
          endDate: "Dec 2024",
          current: false,
          description:
            "• Built an ATS resume analyzer and cover letter generator using Next.js, SQLite/Prisma, and Gemini AI.\n• Implemented instant PDF & Word document export and interactive analytics dashboards.",
        },
      ],
      education: [
        {
          title: "B.Tech in Computer Science & Engineering",
          organization: "University Institute of Technology",
          startDate: "Aug 2019",
          endDate: "May 2023",
          current: false,
          description:
            "• Graduated with First Class Honors (GPA: 8.8/10). Coursework: Data Structures, Algorithms, DBMS, Operating Systems.",
        },
      ],
    });
    setActiveTab("edit");
    toast.success("Loaded trending ATS-selected CV structure!");
  };

  const onSubmit = async () => {
    try {
      const formattedContent = (previewContent || "")
        .replace(/\n\s*\n/g, "\n\n")
        .trim();

      await saveResumeFn({
        title: `${userName} - Resume`,
        content: formattedContent,
        formData: formValues,
        atsScore: atsReport?.score ?? liveScore,
      });
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  return (
    <div data-color-mode="light" className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-bold gradient-title text-4xl md:text-6xl">
            Resume Builder
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Build an ATS-optimized resume with AI bullet enhancement & instant PDF export
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 border rounded-md p-1 bg-muted/40">
            {[
              { id: "official", label: "Official" },
              { id: "modern", label: "Modern" },
              { id: "two-column", label: "Two-Column" },
            ].map((t) => (
              <Button
                key={t.id}
                type="button"
                size="sm"
                variant={template === t.id ? "default" : "ghost"}
                onClick={() => setTemplate(t.id)}
                className="text-xs h-7"
              >
                {t.label}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadTrendingTemplate}
            className="text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 mr-1 text-primary" />
            Load Trending CV
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit(onSubmit)}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-1" />
                Save
              </>
            )}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating || !previewContent}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-1" />
                PDF
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={generateWord}
            disabled={!previewContent}
          >
            <Download className="h-4 w-4 mr-1" />
            Word (.doc)
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={generateMarkdown}
            disabled={!previewContent}
          >
            .MD
          </Button>
        </div>
      </div>

      {/* Live ATS Readiness Bar */}
      <Card className="border-primary/20 bg-muted/20">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">
                ATS Readiness Score:{" "}
                <span className="text-primary font-bold">
                  {atsReport ? atsReport.score : liveScore}%
                </span>
              </CardTitle>
              <Badge variant={liveScore >= 75 ? "default" : "secondary"}>
                {liveScore >= 80
                  ? "Interview Ready"
                  : liveScore >= 50
                  ? "Good Progress"
                  : "Needs Details"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Target role (e.g. Frontend Engineer)"
                className="h-8 w-56 text-xs"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleRunATSCheck}
                disabled={analyzingAts}
              >
                {analyzingAts ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 mr-1" />
                )}
                Deep ATS Check
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Progress value={atsReport ? atsReport.score : liveScore} />
          {atsReport && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="space-y-1">
                <p className="font-semibold text-green-500">Strengths</p>
                {atsReport.strengths.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-amber-500">
                  Suggested Improvements
                  {atsReport.roleMatch !== null && ` • Role Match: ${atsReport.roleMatch}%`}
                </p>
                {atsReport.improvements.length === 0 ? (
                  <p className="text-muted-foreground">All key ATS checks passed!</p>
                ) : (
                  atsReport.improvements.map((imp, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-muted-foreground">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      <span>{imp}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="edit">Form</TabsTrigger>
          <TabsTrigger value="preview">Official Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="edit">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    {...register("contactInfo.email")}
                    type="email"
                    placeholder="your@email.com"
                  />
                  {errors.contactInfo?.email && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mobile Number</label>
                  <Input
                    {...register("contactInfo.mobile")}
                    type="tel"
                    placeholder="+1 234 567 8900"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">LinkedIn URL</label>
                  <Input
                    {...register("contactInfo.linkedin")}
                    type="url"
                    placeholder="https://linkedin.com/in/your-profile"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    GitHub Profile
                  </label>
                  <Input
                    {...register("contactInfo.github")}
                    type="url"
                    placeholder="https://github.com/your-username"
                  />
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Professional Summary</h3>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="Write a compelling professional summary..."
                  />
                )}
              />
              {errors.summary && (
                <p className="text-sm text-red-500">{errors.summary.message}</p>
              )}
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Skills</h3>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="List your key skills (e.g., React, Next.js, TypeScript, Node.js, PostgreSQL)..."
                  />
                )}
              />
              {errors.skills && (
                <p className="text-sm text-red-500">{errors.skills.message}</p>
              )}
            </div>

            {/* Experience */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Work Experience</h3>
              <Controller
                name="experience"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Experience"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Education */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Education</h3>
              <Controller
                name="education"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Education"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Projects */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Projects</h3>
              <Controller
                name="projects"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Project"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </form>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={viewMode === "official" ? "default" : "outline"}
                onClick={() => setViewMode("official")}
              >
                <Monitor className="h-4 w-4 mr-1.5" />
                Official A4 View
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewMode === "markdown" ? "default" : "outline"}
                onClick={() => setViewMode("markdown")}
              >
                <Edit className="h-4 w-4 mr-1.5" />
                Edit Markdown
              </Button>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>Format:</span>
              {[
                { id: "official", label: "Official (Default)" },
                { id: "modern", label: "Modern" },
                { id: "two-column", label: "Two-Column" },
              ].map((t) => (
                <Button
                  key={t.id}
                  type="button"
                  size="sm"
                  variant={template === t.id ? "secondary" : "ghost"}
                  onClick={() => setTemplate(t.id)}
                  className="h-7 text-xs"
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </div>

          {viewMode === "official" ? (
            <div className="py-4 bg-muted/30 rounded-xl border p-4 md:p-8 overflow-x-auto">
              <OfficialResumeSheet
                userName={userName}
                formValues={formValues}
                format={template}
              />
            </div>
          ) : (
            <>
              <div className="flex p-3 gap-2 items-center border-2 border-yellow-600 text-yellow-600 rounded mb-2">
                <AlertTriangle className="h-5 w-5" />
                <span className="text-sm">
                  You will lose edited markdown if you update the form data.
                </span>
              </div>
              <div className="border rounded-lg">
                <MDEditor
                  value={previewContent}
                  onChange={setPreviewContent}
                  height={800}
                  preview={resumeMode}
                />
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Off-screen PDF render target (not display:none so html2pdf captures layout accurately) */}
      <div className="fixed left-[-9999px] top-0 w-[210mm] bg-white text-black p-8">
        <div id="resume-pdf">
          <MDEditor.Markdown
            source={previewContent}
            style={{
              background: "white",
              color: "black",
            }}
          />
        </div>
      </div>
    </div>
  );
}
