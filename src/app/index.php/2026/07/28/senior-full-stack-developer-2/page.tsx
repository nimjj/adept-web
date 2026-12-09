// @manual: job post
import Job from "@/sections/job-senior-2/job";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Senior Full Stack Developer – Adept Technologies",
  description: "Apply for the Senior Full Stack Developer role at Adept Technologies in Pune, Maharashtra (full time, 4-6 years' experience).",
  alternates: { canonical: "/index.php/2026/07/28/senior-full-stack-developer-2/" },
};

export default function Page() {
  return <Job />;
}
