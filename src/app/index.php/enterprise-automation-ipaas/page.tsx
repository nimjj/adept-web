import S01EliminateBottlenecksEngineerOperation from "@/sections/enterprise-automation/s01-eliminate-bottlenecks-engineer-operation";
import S02SeamlessPlatformIntegrations from "@/sections/enterprise-automation/s02-seamless-platform-integrations";
import S03TheArchitectures from "@/sections/enterprise-automation/s03-the-architectures";
import S04ComplexIndustryExecution from "@/sections/enterprise-automation/s04-complex-industry-execution";
import S05StopPayingHumanstoBeRobots from "@/sections/enterprise-automation/s05-stop-paying-humansto-be-robots";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise Automation & iPaaS – Adept Technologies",
  description: "Custom middleware, n8n and enterprise RPA that connect your isolated systems, from legacy desktop applications to modern cloud endpoints.",
  alternates: { canonical: "/index.php/enterprise-automation-ipaas/" },
};

export default function Page() {
  return (
    <>
      <S01EliminateBottlenecksEngineerOperation />
      <S02SeamlessPlatformIntegrations />
      <S03TheArchitectures />
      <div className="mb-[1px]">
        <S04ComplexIndustryExecution />
      </div>
      <S05StopPayingHumanstoBeRobots />
    </>
  );
}
