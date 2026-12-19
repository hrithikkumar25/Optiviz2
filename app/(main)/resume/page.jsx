import { getResume } from "@/actions/resume";
import ResumeBuilder from "./_components/resume-builder";

export default async function ResumePage() {
  const { resume, user } = await getResume();

  let initialFormData = null;
  if (resume?.formData) {
    try {
      initialFormData = JSON.parse(resume.formData);
    } catch {
      initialFormData = null;
    }
  }

  return (
    <div className="container mx-auto py-6">
      <ResumeBuilder
        initialContent={resume?.content || ""}
        initialFormData={initialFormData}
        userName={user?.name || "Your Name"}
        userEmail={user?.email || ""}
      />
    </div>
  );
}
