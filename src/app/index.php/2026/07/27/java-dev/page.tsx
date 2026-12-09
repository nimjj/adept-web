// @manual: job post
import Job from "@/sections/job-java-dev/job";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "java dev – Adept Technologies",
  description: "Apply for the java dev role at Adept Technologies in Pune, Maharashtra (full time, Engineering).",
  alternates: { canonical: "/index.php/2026/07/27/java-dev/" },
};

export default function Page() {
  return <Job />;
}
