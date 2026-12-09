import S01EnterpriseReadyIntelligenceGroundedG from "@/sections/contact-center/s01-enterprise-ready-intelligence-grounded-g";
import S02GenaiAgentAssistIntelligence from "@/sections/contact-center/s02-genai-agent-assist-intelligence";
import S03AgentAssistDeepSystemIntegration from "@/sections/contact-center/s03-agent-assist-deep-system-integration";
import S04RealTimeTelephonyAnalytics from "@/sections/contact-center/s04-real-time-telephony-analytics";
import S05PlatformAgnostic from "@/sections/contact-center/s05-platform-agnostic";
import S06TheIntegrationProcess from "@/sections/contact-center/s06-the-integration-process";
import S07CoreOrchestrationCapabilities from "@/sections/contact-center/s07-core-orchestration-capabilities";
import S08TailoredToComplexOperations from "@/sections/contact-center/s08-tailored-to-complex-operations";
import S09ReadyToUpgradeyourComms from "@/sections/contact-center/s09-ready-to-upgradeyour-comms";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Center Intelligence & Telephony – Adept Technologies",
  description: "Enterprise-ready intelligence for the contact center: grounded generative AI, agent assist, real-time telephony analytics and deep CRM integration.",
  alternates: { canonical: "/index.php/contact-center-intel-tele/" },
};

export default function Page() {
  return (
    <>
      <S01EnterpriseReadyIntelligenceGroundedG />
      <S02GenaiAgentAssistIntelligence />
      <S03AgentAssistDeepSystemIntegration />
      <S04RealTimeTelephonyAnalytics />
      <S05PlatformAgnostic />
      <S06TheIntegrationProcess />
      <S07CoreOrchestrationCapabilities />
      <S08TailoredToComplexOperations />
      <S09ReadyToUpgradeyourComms />
    </>
  );
}
