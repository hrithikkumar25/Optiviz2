import React from "react";
import { Button } from "./ui/button";
import {
  PenBox,
  LayoutDashboard,
  FileText,
  GraduationCap,
  ChevronDown,
  StarsIcon,
  UserCog,
  Home,
  LogOut,
  LogIn,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { isClerkConfigured } from "@/lib/auth-helper";
import { getSessionUser } from "@/lib/session";
import { signOutUser } from "@/actions/auth";
import GuidedTour from "./guided-tour";

export default async function Header() {
  const hasClerk = isClerkConfigured();
  const localUser = hasClerk ? null : await getSessionUser();

  const navActions = (
    <>
      <Link href="/">
        <Button
          variant="ghost"
          size="sm"
          className="hidden sm:inline-flex items-center gap-1.5"
        >
          <Home className="h-4 w-4" />
          Home
        </Button>
      </Link>

      <Link href="/dashboard">
        <Button
          variant="outline"
          className="hidden md:inline-flex items-center gap-2"
        >
          <LayoutDashboard className="h-4 w-4" />
          Industry Insights
        </Button>
        <Button variant="ghost" className="md:hidden w-10 h-10 p-0">
          <LayoutDashboard className="h-4 w-4" />
        </Button>
      </Link>

      {/* Growth Tools Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="flex items-center gap-2">
            <StarsIcon className="h-4 w-4" />
            <span className="hidden md:block">Growth Tools</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link href="/resume" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Build Resume
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/ai-cover-letter" className="flex items-center gap-2">
              <PenBox className="h-4 w-4" />
              Cover Letter
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/interview" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Interview Prep
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/onboarding" className="flex items-center gap-2">
              <UserCog className="h-4 w-4" />
              Career Profile
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  return (
    <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={"/logo.png"}
            alt="Optiviz Logo"
            width={200}
            height={60}
            className="h-12 py-1 w-auto object-contain"
          />
        </Link>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 md:space-x-3">
          <GuidedTour triggerOnly />

          {hasClerk ? (
            <>
              <SignedIn>{navActions}</SignedIn>
              <SignedOut>
                <SignInButton>
                  <Button variant="outline">Sign In</Button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10",
                      userButtonPopoverCard: "shadow-xl",
                      userPreviewMainIdentifier: "font-semibold",
                    },
                  }}
                  afterSignOutUrl="/"
                />
              </SignedIn>
            </>
          ) : localUser ? (
            <>
              {navActions}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <span className="h-6 w-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold uppercase">
                      {(localUser.name || localUser.email || "U")[0]}
                    </span>
                    <span className="hidden lg:inline max-w-[120px] truncate">
                      {localUser.name || localUser.email}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-2 py-1.5 text-xs text-muted-foreground truncate">
                    {localUser.email}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/onboarding" className="flex items-center gap-2">
                      <UserCog className="h-4 w-4" />
                      Career Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <form action={signOutUser} className="w-full">
                      <button
                        type="submit"
                        className="flex w-full items-center gap-2 text-red-500"
                      >
                        <LogOut className="h-4 w-4" />
                        Log Out
                      </button>
                    </form>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="gap-1.5">
                  <UserPlus className="h-4 w-4" />
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
