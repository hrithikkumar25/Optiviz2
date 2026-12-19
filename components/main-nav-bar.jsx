"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  PenBox,
  UserCog,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/", label: "Landing Page", icon: Home },
  { href: "/dashboard", label: "Insights", icon: LayoutDashboard },
  { href: "/resume", label: "Resume", icon: FileText },
  { href: "/ai-cover-letter", label: "Cover Letter", icon: PenBox },
  { href: "/interview", label: "Interview", icon: GraduationCap },
  { href: "/onboarding", label: "Profile", icon: UserCog },
];

export default function MainNavBar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 pb-4 border-b">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-1.5">
            <Home className="h-4 w-4" />
            Home
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {NAV_ITEMS.slice(1).map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={active ? "default" : "ghost"}
                size="sm"
                className="gap-1.5 text-xs"
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
