import S01EliminatingManualWorkWithResilientA from "@/sections/home/s01-eliminating-manual-work-with-resilient-a";
import S02CognitiveArchitecture from "@/sections/home/s02-cognitive-architecture";
import S03HowWeHelpBusinessesSucceed from "@/sections/home/s03-how-we-help-businesses-succeed";
import S04GroundedGenerativeAi from "@/sections/home/s04-grounded-generative-ai";
import S05SeamlessIntegrationAcrossYourEntire from "@/sections/home/s05-seamless-integration-across-your-entire";
import S06EngineeringDevelopment from "@/sections/home/s06-engineering-development";
import S07SeamlessTelephonyCrmOrchestration from "@/sections/home/s07-seamless-telephony-crm-orchestration";
import S08AlignYourEngineeringAroundStrategic from "@/sections/home/s08-align-your-engineering-around-strategic";
import S09TrustGlobalScale from "@/sections/home/s09-trust-global-scale";
import HomeHeroBehavior from "@/components/behaviors/HomeHeroBehavior";
import WorldMapBehavior from "@/components/behaviors/WorldMapBehavior";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Adept Technologies – Helping Businesses Grow with Enterprise Digital Solutions",
  description: "Adept Technologies helps businesses grow with enterprise digital solutions: resilient automation, AI orchestration, cloud engineering and strategic execution.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <>
      <S01EliminatingManualWorkWithResilientA />
      <S02CognitiveArchitecture />
      <S03HowWeHelpBusinessesSucceed />
      <S04GroundedGenerativeAi />
      <S05SeamlessIntegrationAcrossYourEntire />
      <div className="mb-[1px]">
        <S06EngineeringDevelopment />
      </div>
      <S07SeamlessTelephonyCrmOrchestration />
      <S08AlignYourEngineeringAroundStrategic />
      <S09TrustGlobalScale />
      <HomeHeroBehavior />
      <WorldMapBehavior />
    </>
  );
}
