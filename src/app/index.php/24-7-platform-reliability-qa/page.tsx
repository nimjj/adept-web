import S01FollowTheSunGlobalSiteReliability from "@/sections/platform-reliability/s01-follow-the-sun-global-site-reliability";
import S02EngineeredForMissionCriticalOperatio from "@/sections/platform-reliability/s02-engineered-for-mission-critical-operatio";
import S03DataDrivenObservability from "@/sections/platform-reliability/s03-data-driven-observability";
import S04ContinuousFunctionalValidation from "@/sections/platform-reliability/s04-continuous-functional-validation";
import S05NativeOmnichannelLocalizationSupport from "@/sections/platform-reliability/s05-native-omnichannel-localization-support";
import S06ProactiveIncidentMitigation from "@/sections/platform-reliability/s06-proactive-incident-mitigation";
import S07StrategicCapacityOptimization from "@/sections/platform-reliability/s07-strategic-capacity-optimization";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "24/7 Platform Reliability & QA – Adept Technologies",
  description: "Follow-the-sun site reliability, QA and incident mitigation that keeps your core platforms actively watched around the clock.",
  alternates: { canonical: "/index.php/24-7-platform-reliability-qa/" },
};

export default function Page() {
  return (
    <>
      <S01FollowTheSunGlobalSiteReliability />
      <S02EngineeredForMissionCriticalOperatio />
      <S03DataDrivenObservability />
      <S04ContinuousFunctionalValidation />
      <S05NativeOmnichannelLocalizationSupport />
      <S06ProactiveIncidentMitigation />
      <S07StrategicCapacityOptimization />
    </>
  );
}
