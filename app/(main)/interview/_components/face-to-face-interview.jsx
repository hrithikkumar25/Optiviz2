"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Code2,
  FileText,
  Loader2,
  Maximize,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  generateFaceToFaceQuestion,
  evaluateFaceToFaceAnswer,
} from "@/actions/interview";
import { getResume } from "@/actions/resume";

/**
 * Renders a live-animated 60fps video-call canvas for the AI Interviewer
 * with studio lighting, natural breathing motion, blinking, and lip-sync.
 */
function LiveCoachVideoFeed({ gender, speaking, coachName }) {
  const canvasRef = useRef(null);
  const speakingRef = useRef(speaking);
  speakingRef.current = speaking;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let startTime = performance.now();

    const isMale = gender === "male";

    const draw = (now) => {
      const t = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const isSpeaking = speakingRef.current;

      // Studio office background gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#020617");
      bg.addColorStop(0.5, isMale ? "#0c1e4a" : "#220a4a");
      bg.addColorStop(1, "#030712");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Futuristic subtle grid & studio rim light
      ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.beginPath();
      ctx.arc(w * 0.2, h * 0.25, 65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isMale ? "rgba(59, 130, 246, 0.14)" : "rgba(168, 85, 247, 0.14)";
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.3, 80, 0, Math.PI * 2);
      ctx.fill();

      // Natural subtle breathing / head bob
      const breathY = Math.sin(t * 2.1) * 2.2 + (isSpeaking ? Math.sin(t * 9) * 1.2 : 0);
      const headTilt = isSpeaking ? Math.sin(t * 3.5) * 0.025 : Math.sin(t * 0.8) * 0.01;
      const cx = w / 2;
      const cy = h * 0.46 + breathY;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(headTilt);

      // Shoulders & Blazer
      ctx.fillStyle = isMale ? "#1e293b" : "#312e81";
      ctx.beginPath();
      ctx.moveTo(-115, 165);
      ctx.quadraticCurveTo(-95, 78, 0, 74);
      ctx.quadraticCurveTo(95, 78, 115, 165);
      ctx.closePath();
      ctx.fill();

      // Collar / Shirt
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(-26, 74);
      ctx.lineTo(0, 115);
      ctx.lineTo(26, 74);
      ctx.closePath();
      ctx.fill();

      if (isMale) {
        ctx.fillStyle = "#2563eb";
        ctx.beginPath();
        ctx.moveTo(-6, 82);
        ctx.lineTo(6, 82);
        ctx.lineTo(4, 138);
        ctx.lineTo(0, 146);
        ctx.lineTo(-4, 138);
        ctx.closePath();
        ctx.fill();
      }

      // Neck
      ctx.fillStyle = "#e8b48a";
      ctx.beginPath();
      ctx.roundRect(-16, 40, 32, 42, 12);
      ctx.fill();

      // Back hair (Female)
      if (!isMale) {
        ctx.fillStyle = "#1c120e";
        ctx.beginPath();
        ctx.ellipse(0, 0, 62, 74, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(-60, 0, 120, 92, 24);
        ctx.fill();
      }

      // Face
      const skinGrad = ctx.createRadialGradient(-8, -14, 10, 0, 0, 65);
      skinGrad.addColorStop(0, "#fad4b4");
      skinGrad.addColorStop(1, "#df9f72");
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.ellipse(0, -6, 44, 54, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hair Top
      ctx.fillStyle = isMale ? "#1c1917" : "#1c120e";
      ctx.beginPath();
      if (isMale) {
        ctx.ellipse(0, -40, 46, 26, 0, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(46, -24, 42, -10);
        ctx.quadraticCurveTo(20, -34, -42, -18);
        ctx.closePath();
      } else {
        ctx.ellipse(0, -38, 48, 28, 0, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(46, -15, 42, -4);
        ctx.quadraticCurveTo(10, -34, -42, -4);
        ctx.closePath();
      }
      ctx.fill();

      // Glowing AI Interviewer Headset
      ctx.strokeStyle = isSpeaking ? "#38bdf8" : "#64748b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -10, 49, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      [-48, 48].forEach((hx) => {
        ctx.fillStyle = isSpeaking ? "#0284c7" : "#334155";
        ctx.beginPath();
        ctx.roundRect(hx - 6, -20, 12, 24, 6);
        ctx.fill();
      });

      // Blinking eyes every ~3.5s
      const blinkCycle = t % 3.6;
      const isBlinking = blinkCycle > 3.45;
      const eyeRy = isBlinking ? 0.8 : 4.5;

      [-17, 17].forEach((ex) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(ex, -10, 7.5, eyeRy, 0, 0, Math.PI * 2);
        ctx.fill();

        if (!isBlinking) {
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.arc(ex, -10, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex + 1.2, -11.2, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Eyebrows
        ctx.strokeStyle = "#1c1917";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(ex - 8, -21);
        ctx.quadraticCurveTo(ex, -24, ex + 8, -21);
        ctx.stroke();
      });

      // Nose
      ctx.strokeStyle = "#c98b60";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-2, 7);
      ctx.lineTo(3, 9);
      ctx.stroke();

      // Lip-synced Mouth
      const mouthOpen = isSpeaking
        ? Math.abs(Math.sin(t * 14)) * 6.5 + 1.5
        : 0;
      if (isSpeaking) {
        ctx.fillStyle = "#7f1d1d";
        ctx.beginPath();
        ctx.ellipse(0, 23, 11, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-11, 22);
        ctx.quadraticCurveTo(0, 28, 11, 22);
        ctx.stroke();
      }

      ctx.restore();

      // Audio waveform indicator at bottom when speaking
      if (isSpeaking) {
        for (let i = 0; i < 9; i++) {
          const barH = 5 + Math.abs(Math.sin(t * 11 + i * 0.7)) * 16;
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(w / 2 - 36 + i * 9, h - 18 - barH, 4, barH);
        }
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [gender]);

  return (
    <div className="relative w-full h-72 rounded-xl overflow-hidden border bg-slate-950 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={480}
        height={288}
        className="w-full h-full object-cover"
      />
      <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
        LIVE VIDEO
      </div>
      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-md">
        {coachName} • Senior Interviewer
      </div>
    </div>
  );
}

export default function FaceToFaceInterview() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

  const [coachGender, setCoachGender] = useState("female");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [cvText, setCvText] = useState("");
  const [cvFileName, setCvFileName] = useState("");
  const [parsingCv, setParsingCv] = useState(false);
  const [showCvPreview, setShowCvPreview] = useState(false);
  const [loadingSavedCv, setLoadingSavedCv] = useState(false);

  const [cameraOn, setCameraOn] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);

  const [started, setStarted] = useState(false);
  const [terminated, setTerminated] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [warnings, setWarnings] = useState(0);
  const [proctorAlert, setProctorAlert] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [isCoding, setIsCoding] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState("");
  const [codeAnswer, setCodeAnswer] = useState("");
  const [history, setHistory] = useState([]);

  const coachName = coachGender === "male" ? "Alex" : "Maya";

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  }, []);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setListening(false);
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
    } catch {
      toast.error("Please allow Camera & Mic permission in your browser.");
    }
  };

  const startListening = useCallback(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice recognition requires Chrome or Edge.");
      return;
    }

    stopListening();

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setSpokenTranscript(transcript.trim());
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [stopListening]);

  const speakText = useCallback(
    (text, autoListenAfter = true) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window) || !voiceEnabled) {
        if (autoListenAfter) startListening();
        return;
      }
      window.speechSynthesis.cancel();
      stopListening();

      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const enVoices = voices.filter((v) => v.lang.startsWith("en"));

      if (enVoices.length > 0) {
        const match = enVoices.find((v) => {
          const n = v.name.toLowerCase();
          return coachGender === "male"
            ? n.includes("david") || n.includes("mark") || n.includes("male") || n.includes("guy")
            : n.includes("zira") || n.includes("hazel") || n.includes("samantha") || n.includes("female") || n.includes("aria");
        });
        utter.voice = match || enVoices[0];
      }
      utter.pitch = coachGender === "male" ? 0.92 : 1.08;
      utter.rate = 0.98;
      utter.onstart = () => setAiSpeaking(true);
      utter.onend = () => {
        setAiSpeaking(false);
        if (autoListenAfter) {
          startListening();
        }
      };
      utter.onerror = () => {
        setAiSpeaking(false);
        if (autoListenAfter) startListening();
      };
      window.speechSynthesis.speak(utter);
    },
    [voiceEnabled, coachGender, startListening, stopListening]
  );

  // Live Call Timer
  useEffect(() => {
    if (!started || terminated) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, terminated]);

  // Anti-Cheat Proctoring: Block Tab Switch, Window Blur, Copy/Paste, Right Click, DevTools
  useEffect(() => {
    if (!started || terminated) return;

    const addViolation = (reason) => {
      setWarnings((prev) => {
        const next = prev + 1;
        setProctorAlert(`WARNING ${next}/3: ${reason}`);
        if (next >= 3) {
          setTerminated(true);
          stopCamera();
          stopListening();
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
          toast.error("Interview terminated: 3 tab-switch / proctoring violations.");
        } else {
          toast.error(`Proctoring Warning (${next}/3): ${reason}`);
          speakText(
            `Warning ${next} of 3. Please do not switch tabs or leave the interview screen.`,
            false
          );
        }
        return next;
      });
    };

    const onVisibility = () => {
      if (document.hidden) {
        addViolation("Tab switching is strictly blocked during the interview!");
      }
    };
    const onBlur = () => {
      addViolation("You switched away from the interview window!");
    };
    const onFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (!fs) {
        addViolation("You exited Fullscreen mode!");
      }
    };
    const blockEvent = (e) => {
      e.preventDefault();
      setProctorAlert("Copy, Paste, and Right-Click are blocked during the interview.");
      toast.warning("Copy, Paste, and Right-Click are blocked.");
    };
    const onKeyDown = (e) => {
      if (
        e.key === "F12" ||
        ((e.ctrlKey || e.metaKey) &&
          ["c", "v", "x", "u", "i", "j"].includes(e.key.toLowerCase()))
      ) {
        e.preventDefault();
        setProctorAlert("Keyboard shortcuts & external tools are blocked.");
        toast.warning("Shortcuts are blocked during the interview.");
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("contextmenu", blockEvent);
    document.addEventListener("copy", blockEvent);
    document.addEventListener("paste", blockEvent);
    document.addEventListener("cut", blockEvent);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("contextmenu", blockEvent);
      document.removeEventListener("copy", blockEvent);
      document.removeEventListener("paste", blockEvent);
      document.removeEventListener("cut", blockEvent);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [started, terminated, stopCamera, stopListening, speakText]);

  useEffect(() => {
    return () => {
      stopCamera();
      stopListening();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopCamera, stopListening]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsingCv(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to read CV");
      } else {
        setCvText(data.text);
        setCvFileName(data.filename);
        toast.success(`CV "${data.filename}" ready!`);
      }
    } catch {
      toast.error("Could not upload CV. Please try again.");
    } finally {
      setParsingCv(false);
    }
  };

  const handleLoadSavedResume = async () => {
    setLoadingSavedCv(true);
    try {
      const { resume } = await getResume();
      if (resume?.content) {
        setCvText(resume.content);
        setCvFileName(resume.title || "Saved OptiViz Resume");
        toast.success("Loaded your saved OptiViz Resume!");
      } else {
        toast.info("No saved resume found yet. Please upload your CV file.");
      }
    } catch {
      toast.error("Failed to load saved resume");
    } finally {
      setLoadingSavedCv(false);
    }
  };

  const enterFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch {
      // Browser may block if not direct user gesture
    }
  };

  const getPreviouslyAsked = () => {
    try {
      const raw = localStorage.getItem("optiviz_asked_cv_questions_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const rememberAskedQuestion = (q) => {
    if (!q) return;
    try {
      const prev = getPreviouslyAsked();
      const updated = Array.from(new Set([...prev, q])).slice(-30);
      localStorage.setItem("optiviz_asked_cv_questions_v1", JSON.stringify(updated));
    } catch {}
  };

  const handleStartInterview = async () => {
    if (!cvText.trim()) {
      toast.error("Please upload your CV or load your Saved Resume first!");
      return;
    }

    setTerminated(false);
    setWarnings(0);
    setProctorAlert("");
    setElapsedSec(0);
    setHistory([]);
    setSpokenTranscript("");
    setCodeAnswer("");
    setStarted(true);

    await enterFullscreen();
    await startCamera();

    setLoadingQuestion(true);
    try {
      const excludeQuestions = getPreviouslyAsked();
      const res = await generateFaceToFaceQuestion({
        cvText,
        coachGender,
        history: [],
        excludeQuestions,
        targetRole,
      });
      setCurrentQuestion(res.question);
      setIsCoding(Boolean(res.isCoding));
      rememberAskedQuestion(res.question);
      speakText(res.question, !res.isCoding);
    } catch {
      toast.error("Failed to start interview");
    } finally {
      setLoadingQuestion(false);
    }
  };

  const handleEndInterview = () => {
    setStarted(false);
    stopCamera();
    stopListening();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    toast.info("Interview ended.");
  };

  const handleSubmitAnswer = async () => {
    const finalAnswer = isCoding
      ? `${codeAnswer}\n\n(Spoken explanation: ${spokenTranscript || "None"})`.trim()
      : spokenTranscript.trim();

    if (!finalAnswer) {
      toast.error(
        isCoding
          ? "Please write your code in the Code Editor before submitting."
          : "Please speak your answer using the microphone first."
      );
      return;
    }

    stopListening();
    setEvaluating(true);
    try {
      const evalRes = await evaluateFaceToFaceAnswer({
        question: currentQuestion,
        answer: finalAnswer,
        cvText,
        coachGender,
      });

      const newEntry = {
        question: currentQuestion,
        answer: finalAnswer,
        score: evalRes.score,
        feedback: evalRes.feedback,
        correctAnswer: evalRes.correctAnswer || "",
      };
      const updatedHistory = [...history, newEntry];
      setHistory(updatedHistory);
      setSpokenTranscript("");
      setCodeAnswer("");

      setLoadingQuestion(true);
      const excludeQuestions = getPreviouslyAsked();
      const nextRes = await generateFaceToFaceQuestion({
        cvText,
        coachGender,
        history: updatedHistory,
        excludeQuestions,
        targetRole,
      });
      setCurrentQuestion(nextRes.question);
      setIsCoding(Boolean(nextRes.isCoding));
      rememberAskedQuestion(nextRes.question);
      speakText(
        `Rating ${evalRes.score} out of 10. ${evalRes.feedback} Next question: ${nextRes.question}`,
        !nextRes.isCoding
      );
    } catch {
      toast.error("Failed to evaluate answer");
    } finally {
      setEvaluating(false);
      setLoadingQuestion(false);
    }
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-6">
      {/* Setup Card */}
      {!started && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              Prepare Your Real Face-to-Face Interview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                1. Choose Your Interviewer
              </Label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={coachGender === "female" ? "default" : "outline"}
                  onClick={() => setCoachGender("female")}
                >
                  Female Interviewer (Maya)
                </Button>
                <Button
                  type="button"
                  variant={coachGender === "male" ? "default" : "outline"}
                  onClick={() => setCoachGender("male")}
                >
                  Male Interviewer (Alex)
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  2. Upload Your Resume / CV (PDF, Word, or Text)
                </Label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.md"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border bg-muted/40 text-sm font-medium hover:bg-muted">
                      {parsingCv ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {parsingCv ? "Reading CV..." : "Upload CV File"}
                    </span>
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLoadSavedResume}
                    disabled={loadingSavedCv}
                  >
                    {loadingSavedCv ? (
                      <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4 mr-1.5" />
                    )}
                    Use My Saved Resume
                  </Button>
                </div>

                {cvText && (
                  <div className="flex items-center gap-2 pt-1">
                    <Badge variant="secondary" className="gap-1 text-green-500">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      CV Ready: {cvFileName || "Loaded"}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => setShowCvPreview(!showCvPreview)}
                      className="text-xs text-muted-foreground underline hover:text-foreground"
                    >
                      {showCvPreview ? "Hide Text" : "Check Extracted Text"}
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  3. Job Role You Are Applying For
                </Label>
                <Input
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Software Engineer, Data Analyst"
                />
              </div>
            </div>

            {showCvPreview && cvText && (
              <Textarea
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                className="h-32 text-xs"
              />
            )}

            <div className="p-3 rounded-lg bg-muted/40 border flex items-center gap-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>
                <strong>Live Voice + Anti-Cheat Mode:</strong> Opens in Fullscreen. Normal questions are voice-only (no typing). A Code Editor opens only when asked to write code. Tab switching, copy/paste, and right-click are blocked.
              </span>
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleStartInterview}
              disabled={parsingCv}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Start Live Fullscreen Interview
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Terminated Banner */}
      {terminated && (
        <Card className="border-red-500 bg-red-950/30">
          <CardContent className="py-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-8 w-8 text-red-500" />
              <div>
                <p className="font-bold text-red-400">
                  Interview Ended — Proctoring Violation (3/3)
                </p>
                <p className="text-xs text-muted-foreground">
                  Tab switching or leaving Fullscreen mode is not permitted.
                </p>
              </div>
            </div>
            <Button onClick={handleStartInterview}>Restart Interview</Button>
          </CardContent>
        </Card>
      )}

      {/* Live Video Interview Room */}
      {started && !terminated && (
        <div className="space-y-4">
          {/* Unmissable In-Page Red Warning Alert when Tab Switched */}
          {proctorAlert && (
            <div className="p-3.5 rounded-xl border-2 border-red-500 bg-red-950/80 text-red-100 flex items-center justify-between gap-3 animate-pulse">
              <div className="flex items-center gap-2 text-sm font-bold">
                <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
                <span>{proctorAlert}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs border-red-400 text-red-100"
                onClick={() => setProctorAlert("")}
              >
                Dismiss
              </Button>
            </div>
          )}

          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border bg-card">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-semibold">
                LIVE INTERVIEW • {formatTimer(elapsedSec)}
              </span>
              <Badge variant="outline" className="text-xs gap-1 text-green-500 border-green-500/40">
                <ShieldCheck className="h-3 w-3" />
                Anti-Cheat Locked
              </Badge>
              <Badge variant={warnings > 0 ? "destructive" : "secondary"} className="text-xs">
                Warnings: {warnings}/3
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              {!isFullscreen && (
                <Button size="sm" variant="outline" onClick={enterFullscreen}>
                  <Maximize className="h-3.5 w-3.5 mr-1" />
                  Return to Fullscreen
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setVoiceEnabled(!voiceEnabled)}
              >
                {voiceEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleEndInterview}
                className="gap-1.5"
              >
                <PhoneOff className="h-4 w-4" />
                End Interview
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Live Video Interviewer */}
            <Card className="border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>
                    {coachName} ({coachGender === "male" ? "Male" : "Female"} Interviewer)
                  </span>
                  <Badge variant={aiSpeaking ? "default" : "secondary"}>
                    {aiSpeaking ? "Speaking..." : "Listening"}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <LiveCoachVideoFeed
                  gender={coachGender}
                  speaking={aiSpeaking}
                  coachName={coachName}
                />

                <div className="p-4 rounded-xl bg-muted/50 border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-primary">
                      {coachName} says:
                    </span>
                    {currentQuestion && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-6 text-xs px-2"
                        onClick={() => speakText(currentQuestion, false)}
                      >
                        <Volume2 className="h-3.5 w-3.5 mr-1" />
                        Repeat
                      </Button>
                    )}
                  </div>
                  {loadingQuestion ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {coachName} is thinking of the next question...
                    </div>
                  ) : (
                    <p className="text-base font-medium leading-relaxed">
                      “{currentQuestion}”
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Right: Candidate Camera + Voice-Only Response (or Code Editor for Coding Questions) */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>Your Camera</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={cameraOn ? stopCamera : startCamera}
                    className="h-7 text-xs"
                  >
                    {cameraOn ? (
                      <>
                        <CameraOff className="h-3.5 w-3.5 mr-1" />
                        Camera Off
                      </>
                    ) : (
                      <>
                        <Camera className="h-3.5 w-3.5 mr-1" />
                        Camera On
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-72 rounded-xl bg-black border overflow-hidden flex items-center justify-center relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`w-full h-full object-cover ${cameraOn ? "block" : "hidden"}`}
                  />
                  {!cameraOn && (
                    <div className="text-center space-y-2 p-4">
                      <CameraOff className="h-10 w-10 text-muted-foreground mx-auto" />
                      <p className="text-xs text-muted-foreground">
                        Click &quot;Camera On&quot; above to enable your webcam.
                      </p>
                    </div>
                  )}
                </div>

                {/* Live Voice Transcript (Read-Only: Typing removed for normal questions!) */}
                <div className="p-3.5 rounded-xl border bg-muted/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          listening ? "bg-green-500 animate-ping" : "bg-muted-foreground"
                        }`}
                      />
                      {listening ? "Listening... Speak your answer" : "Mic Paused"}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant={listening ? "destructive" : "default"}
                      onClick={listening ? stopListening : startListening}
                      className="h-7 text-xs"
                    >
                      {listening ? (
                        <>
                          <MicOff className="h-3.5 w-3.5 mr-1" />
                          Mute Mic
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5 mr-1" />
                          Speak Answer
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-foreground min-h-[44px] italic">
                    {spokenTranscript
                      ? `“${spokenTranscript}”`
                      : "Your spoken words will appear here automatically..."}
                  </p>
                </div>

                {/* Code Editor appears ONLY when AI Coach asks a coding question */}
                {isCoding && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5 text-sky-400">
                      <Code2 className="h-4 w-4" />
                      Live Coding Pad (Write your code here)
                    </Label>
                    <Textarea
                      value={codeAnswer}
                      onChange={(e) => setCodeAnswer(e.target.value)}
                      placeholder="// Write your code solution here..."
                      className="h-36 font-mono text-xs bg-slate-950 text-green-400 border-slate-700"
                    />
                  </div>
                )}

                <Button
                  type="button"
                  className="w-full"
                  onClick={handleSubmitAnswer}
                  disabled={evaluating || loadingQuestion}
                >
                  {evaluating ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  {evaluating ? "AI Coach is responding..." : "Finish Speaking & Get AI Response"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Complete Interview Report Card: Real Ratings + All Answers + Ideal Answers */}
      {history.length > 0 && (
        <Card className="border-primary/30">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-xl">
                Interview Performance Report ({history.length} Questions)
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Review your spoken answers, real ratings, AI feedback, and the ideal correct answers
              </p>
            </div>
            <Badge className="text-sm px-3 py-1">
              Overall Rating:{" "}
              {(
                history.reduce((sum, h) => sum + Number(h.score || 0), 0) /
                history.length
              ).toFixed(1)}{" "}
              / 10
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {history.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border bg-muted/20 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-sm">
                    Q{idx + 1}: {item.question}
                  </p>
                  <Badge
                    variant={item.score >= 7 ? "default" : item.score >= 4 ? "secondary" : "destructive"}
                    className="shrink-0"
                  >
                    {item.score}/10
                  </Badge>
                </div>

                <div className="text-xs space-y-1">
                  <p className="text-muted-foreground">
                    <span className="font-semibold text-foreground">Your Answer:</span>{" "}
                    {item.answer}
                  </p>
                  <p className="text-sky-400">
                    <span className="font-semibold">{coachName}&apos;s Feedback:</span>{" "}
                    {item.feedback}
                  </p>
                  {item.correctAnswer && (
                    <p className="text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 rounded-lg p-2.5 mt-1">
                      <span className="font-semibold">Correct / Ideal Answer:</span>{" "}
                      {item.correctAnswer}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
