import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import FaceToFaceInterview from "../_components/face-to-face-interview";

export default function LiveInterviewPage() {
  return (
    <div className="container mx-auto space-y-4 py-6">
      <div className="flex flex-col space-y-2">
        <Link href="/interview">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Interview Preparation
          </Button>
        </Link>

        <div>
          <h1 className="text-4xl md:text-6xl font-bold gradient-title">
            Face-to-Face AI Interview
          </h1>
          <p className="text-muted-foreground">
            Open your camera, upload your CV, choose a Male or Female AI Coach, and practice live!
          </p>
        </div>
      </div>

      <FaceToFaceInterview />
    </div>
  );
}
