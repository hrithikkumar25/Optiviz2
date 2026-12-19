"use client";

import { Button } from "@/components/ui/button";
import HeroSection from "@/components/ui/hero";
import { Card, CardContent } from "@/components/ui/card";
import { howItWorks } from "./data/howItWorks";
import { testimonial } from "./data/testimonial";
import { faqs } from "./data/faqs";
import {
  ArrowRight,
  FileText,
  GraduationCap,
  LayoutDashboard,
  PenBox,
  Sparkles,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

const LAUNCHPAD_FEATURES = [
  {
    icon: LayoutDashboard,
    title: "Industry Insights",
    badge: "Market Data",
    description:
      "Explore salary ranges, growth rates, top skills, and your personal Skill Readiness Match %.",
    href: "/dashboard",
    color: "text-sky-400 bg-sky-500/10",
  },
  {
    icon: FileText,
    title: "Official Resume Builder",
    badge: "PDF & Word",
    description:
      "Build an ATS-approved CV in Official, Modern, or Two-Column format with AI bullet upgrades.",
    href: "/resume",
    color: "text-emerald-400 bg-emerald-500/10",
  },
  {
    icon: PenBox,
    title: "AI Cover Letter Studio",
    badge: "4 Tones",
    description:
      "Generate tailored cover letters from any job description, edit inline, copy, or export PDF.",
    href: "/ai-cover-letter",
    color: "text-amber-400 bg-amber-500/10",
  },
  {
    icon: Video,
    title: "Face-to-Face AI Interview",
    badge: "Live Camera",
    description:
      "Practice with Maya or Alex on a proctored live video call using your uploaded CV and voice.",
    href: "/interview/live",
    color: "text-purple-400 bg-purple-500/10",
  },
];

export default function Home() {
  return (
    <div>
      <div className="grid-background"></div>
      <HeroSection />

      {/* HIGHLIGHTS STRIP */}
      <section className="w-full py-10 border-y bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="text-3xl font-bold gradient-title">3 Formats</p>
              <p className="text-xs text-muted-foreground">
                Official, Modern &amp; Two-Column CV
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold gradient-title">Live Video</p>
              <p className="text-xs text-muted-foreground">
                Male &amp; Female AI Interviewers
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold gradient-title">Anti-Cheat</p>
              <p className="text-xs text-muted-foreground">
                Fullscreen &amp; Tab-Switch Proctoring
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold gradient-title">PDF &amp; Word</p>
              <p className="text-xs text-muted-foreground">
                Instant One-Click Resume Export
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FEATURE LAUNCHPAD */}
      <section className="w-full py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <Badge variant="secondary" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              All-In-One Career Suite
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Everything You Need to Get Hired
            </h2>
            <p className="text-muted-foreground text-sm md:text-base">
              Click any tool below to jump straight in and start building your career edge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {LAUNCHPAD_FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Link key={f.title} href={f.href} className="group block h-full">
                  <Card className="h-full border hover:border-primary/60 transition-all">
                    <CardContent className="pt-6 flex flex-col justify-between h-full space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`h-11 w-11 rounded-xl flex items-center justify-center ${f.color}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <Badge variant="outline" className="text-[11px]">
                            {f.badge}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold group-hover:text-primary transition-colors">
                          {f.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {f.description}
                        </p>
                      </div>
                      <div className="flex items-center text-xs font-semibold text-primary pt-2">
                        Open Tool
                        <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="w-full py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 text-center max-w-6xl">
          <h2 className="text-3xl font-bold mb-3">How It Works</h2>
          <p className="text-muted-foreground text-sm mb-12 max-w-xl mx-auto">
            Four simple steps from profile setup to acing your live interview.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((item, index) => (
              <div
                key={index}
                className="space-y-3 p-6 rounded-2xl border bg-card/60"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="w-full py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">
            What Our Users Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonial.map((t, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      <Image
                        width={40}
                        height={40}
                        src={t.image}
                        alt={t.author}
                        className="rounded-full"
                      />
                      <div>
                        <p className="font-semibold">{t.author}</p>
                        <p className="text-sm text-muted-foreground">
                          {t.role}
                        </p>
                      </div>
                    </div>
                    <p className="italic text-sm text-muted-foreground">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <Accordion type="single" collapsible>
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full py-16 px-4">
        <div className="container mx-auto max-w-5xl py-16 px-6 rounded-2xl border bg-gradient-to-r from-primary/15 via-card to-primary/10 text-center space-y-5 shadow-xl">
          <h2 className="text-3xl md:text-4xl font-bold gradient-title">
            Ready to Accelerate Your Career?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base">
            Create your free account, build your official ATS resume, and practice with your live AI interviewer today.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Explore Insights <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/interview/live">
              <Button size="lg" variant="outline" className="gap-2">
                <GraduationCap className="h-4 w-4" />
                Try Live AI Interview
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
