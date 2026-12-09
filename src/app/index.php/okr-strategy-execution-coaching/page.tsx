import S01MakeStrategyActuallyHappen from "@/sections/okr-strategy/s01-make-strategy-actually-happen";
import S02MostStrategiesDieInTranslation from "@/sections/okr-strategy/s02-most-strategies-die-in-translation";
import S03ThreeLayersOneSystem from "@/sections/okr-strategy/s03-three-layers-one-system";
import S04TrustedByTeamsDrivingRealStrategic from "@/sections/okr-strategy/s04-trusted-by-teams-driving-real-strategic";
import S05StrategyFrameworksFailWithoutAdoptio from "@/sections/okr-strategy/s05-strategy-frameworks-fail-without-adoptio";
import S06AClearPathFromStrategyToDailyExec from "@/sections/okr-strategy/s06-a-clear-path-from-strategy-to-daily-exec";
import S07PoweredByProfitCo from "@/sections/okr-strategy/s07-powered-by-profit-co";
import S08WorkWithUsTheWayThatFitsYourOrga from "@/sections/okr-strategy/s08-work-with-us-the-way-that-fits-your-orga";
import S09StopPlanningStrategyStartExecutingI from "@/sections/okr-strategy/s09-stop-planning-strategy-start-executing-i";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OKR Strategy & Execution Coaching – Adept Technologies",
  description: "OKR strategy and execution coaching that connects strategy to daily execution, powered by Profit.co.",
  alternates: { canonical: "/index.php/okr-strategy-execution-coaching/" },
};

export default function Page() {
  return (
    <>
      <S01MakeStrategyActuallyHappen />
      <S02MostStrategiesDieInTranslation />
      <S03ThreeLayersOneSystem />
      <S04TrustedByTeamsDrivingRealStrategic />
      <div className="mb-[1px]">
        <S05StrategyFrameworksFailWithoutAdoptio />
      </div>
      <S06AClearPathFromStrategyToDailyExec />
      <S07PoweredByProfitCo />
      <S08WorkWithUsTheWayThatFitsYourOrga />
      <S09StopPlanningStrategyStartExecutingI />
    </>
  );
}
