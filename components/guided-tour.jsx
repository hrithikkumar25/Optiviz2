"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  PenBox,
  Sparkles,
  UserCog,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const TOUR_KEY = "optiviz_coach_dock_v2";

const TOUR_STEPS = [
  {
    short: "Account",
    title: "1. Sign In or Create Account",
    instruction:
      "Click 'Sign In' or 'Sign Up' (or Continue with Google) to save all your resumes, letters, and quiz scores.",
    actionLabel: "Open Sign Up",
    href: "/sign-up",
    icon: UserCog,
  },
  {
    short: "Insights",
    title: "2. Check Industry Insights",
    instruction:
      "Click 'Industry Insights' in the top bar to see salary ranges, market demand, and your Skill Readiness Match %.",
    actionLabel: "Open Insights",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    short: "Resume",
    title: "3. Build & Download Resume",
    instruction:
      "Click 'Growth Tools → Build Resume', use 'Improve with AI' on bullets, run Deep ATS Check, and click 'Download PDF'.",
    actionLabel: "Open Resume",
    href: "/resume",
    icon: FileText,
  },
  {
    short: "Cover Letter",
    title: "4. Generate Cover Letter",
    instruction:
      "Click 'Growth Tools → Cover Letter → Create New', choose a tone, paste a job description, and export PDF.",
    actionLabel: "Open Cover Letter",
    href: "/ai-cover-letter",
    icon: PenBox,
  },
  {
    short: "Interview",
    title: "5. Practice Mock Interview",
    instruction:
      "Click 'Growth Tools → Interview Prep → Start New Quiz' to test your skills and track your score trend.",
    actionLabel: "Open Interview",
    href: "/interview",
    icon: GraduationCap,
  },
];

export default function GuidedTour({ triggerOnly = false }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (triggerOnly) return;
    try {
      const done = localStorage.getItem(TOUR_KEY);
      if (!done) {
        const timer = setTimeout(() => setOpen(true), 700);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, [triggerOnly]);

  const closeTour = () => {
    try {
      localStorage.setItem(TOUR_KEY, "true");
    } catch {
      // Ignore
    }
    setOpen(false);
  };

  const current = TOUR_STEPS[step];
  const Icon = current.icon;

  return (
    <>
      {triggerOnly && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setStep(0);
            setMinimized(false);
            setOpen(true);
          }}
          className="gap-1.5 text-xs"
          title="How to use OptiViz"
        >
          <HelpCircle className="h-4 w-4" />
          <span className="hidden lg:inline">How to Use</span>
        </Button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-[100] w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-primary/40 bg-card/95 backdrop-blur-md text-card-foreground shadow-2xl overflow-hidden">
          {/* Top gradient bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent border-b">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>OptiViz Quick Guide</span>
              <span className="text-muted-foreground">
                ({step + 1}/{TOUR_STEPS.length})
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMinimized(!minimized)}
                className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                title={minimized ? "Expand" : "Minimize"}
              >
                {minimized ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={closeTour}
                className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                title="Close Guide"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {!minimized && (
            <div className="p-4 space-y-3.5">
              {/* Interactive Step Pills */}
              <div className="flex items-center gap-1">
                {TOUR_STEPS.map((s, i) => (
                  <button
                    key={s.short}
                    type="button"
                    onClick={() => setStep(i)}
                    className={`flex-1 py-1 px-1.5 rounded-md text-[10px] font-medium transition-all truncate ${
                      i === step
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : i < step
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {i + 1}. {s.short}
                  </button>
                ))}
              </div>

              {/* Active Step Card */}
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold leading-snug">
                    {current.title}
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {current.instruction}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => router.push(current.href)}
                >
                  {current.actionLabel}
                </Button>

                <div className="flex items-center gap-1.5">
                  {step > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs px-2"
                      onClick={() => setStep(step - 1)}
                    >
                      Back
                    </Button>
                  )}
                  {step < TOUR_STEPS.length - 1 ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => setStep(step + 1)}
                    >
                      Next
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={closeTour}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                      Finish
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
