// @manual: careers = two converted sections + the job list (the list is driven by the three posts)
import S01 from "@/sections/careers/s01-build-the-future-of-enterprise-executio";
import S02 from "@/sections/careers/s02-engineering-impact-every-day";
import Jobs from "@/sections/careers/jobs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers – Adept Technologies",
  description: "Join Adept's engineers, architects and strategists building advanced automation, AI orchestration and bulletproof infrastructure.",
  alternates: { canonical: "/index.php/careers/" },
};

export default function Page() {
  return (
    <div className="pt-[106px]">
      <div className="mb-[35px]">
        <S01 />
      </div>
      <div className="mb-[35px]">
        <S02 />
      </div>
      <Jobs />
    </div>
  );
}
