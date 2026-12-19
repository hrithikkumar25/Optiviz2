"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { signInUser, googleQuickSignIn } from "@/actions/auth";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M12 5.04c1.94 0 3.68.67 5.05 1.97l3.77-3.77C18.52 1.19 15.54 0 12 0 7.31 0 3.26 2.69 1.29 6.61l4.4 3.42C6.73 6.95 9.15 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.87 3c2.26-2.09 3.55-5.17 3.55-8.82z"
      />
      <path
        fill="#FBBC05"
        d="M5.69 14.97A7.18 7.18 0 0 1 5.31 12c0-1.03.18-2.03.48-2.97L1.39 5.61A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4.4-2.42z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.08.72-2.45 1.15-4.06 1.15-2.85 0-5.27-1.91-6.13-4.51l-4.4 3.42C3.26 21.31 7.31 24 12 24z"
      />
    </svg>
  );
}

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Google account modal fallback when GOOGLE_CLIENT_ID isn't configured in .env
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("google_setup") === "1") {
      setGoogleModalOpen(true);
    }
    if (searchParams.get("error")) {
      toast.error("Google sign-in could not be completed. Please try again.");
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signInUser({ email, password });
      if (res?.error) {
        toast.error(res.error);
      } else if (res?.success) {
        toast.success("Welcome back!");
        router.push(redirectUrl || res.redirectTo || "/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleQuickSubmit = async (e) => {
    e.preventDefault();
    setGoogleLoading(true);
    try {
      const res = await googleQuickSignIn({
        email: googleEmail,
        name: googleName,
      });
      if (res?.error) {
        toast.error(res.error);
      } else if (res?.success) {
        toast.success("Signed in with Google!");
        setGoogleModalOpen(false);
        router.push(redirectUrl || res.redirectTo || "/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Google sign-in failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-20">
      <div className="w-full max-w-md mb-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold gradient-title">
            Sign In to OptiViz
          </CardTitle>
          <CardDescription>
            Access your saved resumes, cover letters, and interview analytics
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <a href="/api/auth/google" className="block">
            <Button type="button" variant="outline" className="w-full">
              <GoogleIcon />
              Continue with Google
            </Button>
          </a>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or sign in with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4 mr-2" />
              )}
              Sign In
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="ml-1 text-primary hover:underline font-medium"
          >
            Create Account
          </Link>
        </CardFooter>
      </Card>

      <Dialog open={googleModalOpen} onOpenChange={setGoogleModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <GoogleIcon />
              Sign in with Google
            </DialogTitle>
            <DialogDescription>
              Enter your Google account details to continue. (Add{" "}
              <code className="text-xs">GOOGLE_CLIENT_ID</code> &amp;{" "}
              <code className="text-xs">GOOGLE_CLIENT_SECRET</code> in{" "}
              <code className="text-xs">.env</code> for live OAuth redirect.)
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleGoogleQuickSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="google-name">Your Name</Label>
              <Input
                id="google-name"
                placeholder="Alex Johnson"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="google-email">Google Email</Label>
              <Input
                id="google-email"
                type="email"
                placeholder="alex@gmail.com"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={googleLoading}>
              {googleLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue as {googleName || "Google User"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
