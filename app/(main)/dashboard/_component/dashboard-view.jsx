"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BriefcaseIcon,
  LineChart,
  TrendingUp,
  TrendingDown,
  Brain,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { refreshIndustryInsights } from "@/actions/dashboard";

const DashboardView = ({ insights }) => {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const salaryData = (insights?.salaryRanges || []).map((range) => ({
    name: range.role,
    min: range.min / 1000,
    max: range.max / 1000,
    median: range.median / 1000,
  }));

  const getDemandLevelColor = (level = "") => {
    switch (level.toLowerCase()) {
      case "high":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getMarketOutlookInfo = (outlook = "") => {
    switch (outlook.toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-green-500" };
      case "neutral":
        return { icon: LineChart, color: "text-yellow-500" };
      case "negative":
        return { icon: TrendingDown, color: "text-red-500" };
      default:
        return { icon: LineChart, color: "text-gray-500" };
    }
  };

  const { icon: OutlookIcon, color: outlookColor } = getMarketOutlookInfo(
    insights.marketOutlook
  );

  const lastUpdatedDate =
    insights?.lastUpdated && !isNaN(new Date(insights.lastUpdated))
      ? format(new Date(insights.lastUpdated), "dd/MM/yyyy")
      : "Today";

  const nextUpdateDistance =
    insights?.nextUpdate && !isNaN(new Date(insights.nextUpdate))
      ? formatDistanceToNow(new Date(insights.nextUpdate), {
          addSuffix: true,
        })
      : "in 7 days";

  // Personalized Skill Gap Matcher
  const skillAnalysis = useMemo(() => {
    const userSkillList = (insights.userSkills || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const marketSkills = [
      ...(insights.topSkills || []),
      ...(insights.recommendedSkills || []),
    ];
    const uniqueMarket = Array.from(new Set(marketSkills));

    const matched = uniqueMarket.filter((skill) =>
      userSkillList.some(
        (us) =>
          us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us)
      )
    );
    const missing = uniqueMarket.filter((s) => !matched.includes(s));
    const readiness = uniqueMarket.length
      ? Math.round((matched.length / uniqueMarket.length) * 100)
      : 0;

    return { matched, missing, readiness };
  }, [insights]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshIndustryInsights();
      toast.success("Industry insights refreshed!");
      router.refresh();
    } catch {
      toast.error("Failed to refresh insights");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline">Last updated: {lastUpdatedDate}</Badge>
          <Badge variant="secondary" className="capitalize">
            {(insights.industry || "Technology").replace(/-/g, " ")}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/onboarding">
            <Button variant="outline" size="sm">
              Change Industry
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-4 w-4 mr-1.5 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh Insights
          </Button>
        </div>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 perspective-1000">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Market Outlook
            </CardTitle>
            <OutlookIcon className={`h-4 w-4 ${outlookColor}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.marketOutlook}</div>
            <p className="text-xs text-muted-foreground">
              Next update {nextUpdateDistance}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Industry Growth
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(insights.growthRate || 0).toFixed(1)}%
            </div>
            <Progress value={Number(insights.growthRate || 0)} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Demand Level</CardTitle>
            <BriefcaseIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.demandLevel}</div>
            <div
              className={`h-2 w-full rounded-full mt-2 ${getDemandLevelColor(
                insights.demandLevel
              )}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Skills</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {(insights.topSkills || []).map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Personalized Skill Gap Matcher */}
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-5 w-5 text-primary" />
                Your Skill Readiness Match
              </CardTitle>
              <CardDescription>
                Comparing your profile skills against top market demand
              </CardDescription>
            </div>
            <Badge className="w-fit text-sm px-3 py-1">
              {skillAnalysis.readiness}% Market Match
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={skillAnalysis.readiness} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium mb-2 text-green-500">
                Matched Skills ({skillAnalysis.matched.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {skillAnalysis.matched.length ? (
                  skillAnalysis.matched.map((s) => (
                    <Badge key={s} variant="secondary" className="gap-1">
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                      {s}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-xs">
                    Update your Career Profile skills to see matches.
                  </span>
                )}
              </div>
            </div>
            <div>
              <p className="font-medium mb-2 text-amber-500">
                High-ROI Skills to Learn ({skillAnalysis.missing.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {skillAnalysis.missing.map((s) => (
                  <Badge key={s} variant="outline">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Salary Ranges Chart */}
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Salary Ranges by Role</CardTitle>
          <CardDescription>
            Displaying minimum, median, and maximum salaries (in thousands)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salaryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background border rounded-lg p-2 shadow-md">
                          <p className="font-medium">{label}</p>
                          {payload.map((item) => (
                            <p key={item.name} className="text-sm">
                              {item.name}: ${item.value}K
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="min" fill="#94a3b8" name="Min Salary (K)" />
                <Bar dataKey="median" fill="#64748b" name="Median Salary (K)" />
                <Bar dataKey="max" fill="#475569" name="Max Salary (K)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Industry Trends */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Key Industry Trends</CardTitle>
            <CardDescription>
              Current trends shaping the industry
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {(insights.keyTrends || []).map((trend, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
                  <span>{trend}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Skills</CardTitle>
            <CardDescription>Skills to consider developing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(insights.recommendedSkills || []).map((skill) => (
                <Badge key={skill} variant="outline">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardView;
