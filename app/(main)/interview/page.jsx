import Link from "next/link";
import { Video, Sparkles, ArrowRight, ShieldCheck, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAssessments } from "@/actions/interview";
import StatsCards from "./_components/stats-cards";
import PerformanceChart from "./_components/performance-chart";
import QuizList from "./_components/quiz-list";

export default async function InterviewPrepPage() {
  const assessments = await getAssessments();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl md:text-6xl font-bold gradient-title">
          Interview Preparation
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Choose between a live Face-to-Face AI Video Interview or a custom Skill Mock Quiz
        </p>
      </div>

      {/* 2-Card Practice Mode Launcher */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-primary/15 flex items-center justify-center">
                <Video className="h-5 w-5 text-primary" />
              </div>
              <Badge className="gap-1">
                <ShieldCheck className="h-3 w-3" />
                Proctored Live Call
              </Badge>
            </div>
            <CardTitle className="text-xl pt-2">
              Face-to-Face AI Video Interview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload your CV, choose Maya (Female) or Alex (Male), open your camera, and answer live voice questions + coding rounds in Fullscreen.
            </p>
            <Link href="/interview/live" className="block">
              <Button className="w-full gap-2">
                Start Face-to-Face Interview
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border hover:border-primary/40">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-sky-500/15 flex items-center justify-center">
                <Brain className="h-5 w-5 text-sky-400" />
              </div>
              <Badge variant="secondary">5 – 20 Questions</Badge>
            </div>
            <CardTitle className="text-xl pt-2">
              Live Skill Mock Quiz
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Pick any skills (React, Python, SQL, System Design, or custom), choose difficulty, practice unlimited questions, and track your score trend.
            </p>
            <Link href="/interview/mock" className="block">
              <Button variant="outline" className="w-full gap-2">
                <Sparkles className="h-4 w-4" />
                Start Live Skill Quiz
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <StatsCards assessments={assessments} />
      <PerformanceChart assessments={[...assessments].reverse()} />
      <QuizList assessments={assessments} />
    </div>
  );
}
