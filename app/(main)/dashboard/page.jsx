import { getIndustryInsights } from "@/actions/dashboard";
import DashboardView from "./_component/dashboard-view";
import { getUserOnboardingStatus } from "@/actions/user";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { isOnboarded } = await getUserOnboardingStatus();

  if (!isOnboarded) {
    redirect("/onboarding");
  }

  const insights = await getIndustryInsights();

  return (
    <div className="container mx-auto space-y-6">
      <div>
        <h1 className="text-4xl md:text-6xl font-bold gradient-title">
          Industry Insights
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Real-time market demand, salary ranges, and your personalized skill readiness match
        </p>
      </div>
      <DashboardView insights={insights} />
    </div>
  );
}
