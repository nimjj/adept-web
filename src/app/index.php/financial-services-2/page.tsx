import S01EmpoweringFinancialInstitutionsToTra from "@/sections/financial-services/s01-empowering-financial-institutions-to-tra";
import S02HelpingFinancialInstitutionsTransform from "@/sections/financial-services/s02-helping-financial-institutions-transform";
import S03BridgingStrategyAndExecution from "@/sections/financial-services/s03-bridging-strategy-and-execution";
import S04TheTransformationJourney from "@/sections/financial-services/s04-the-transformation-journey";
import S05CoreServiceOfferingsOfferings from "@/sections/financial-services/s05-core-service-offerings-offerings";
import S06DeepSpecialisationAcrossBanking from "@/sections/financial-services/s06-deep-specialisation-across-banking";
import S07TheAdeptEngineeringAdvantage from "@/sections/financial-services/s07-the-adept-engineering-advantage";
import S08LetSBuildTheFutureOfBankingTogeth from "@/sections/financial-services/s08-let-s-build-the-future-of-banking-togeth";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Financial services – Adept Technologies",
  description: "Banking technology and transformation partner for financial institutions: strategy, core banking modernisation, payments and system integration.",
  alternates: { canonical: "/index.php/financial-services-2/" },
};

export default function Page() {
  return (
    <>
      <div className="pt-[106px]">
        <S01EmpoweringFinancialInstitutionsToTra />
      </div>
      <S02HelpingFinancialInstitutionsTransform />
      <S03BridgingStrategyAndExecution />
      <S04TheTransformationJourney />
      <S05CoreServiceOfferingsOfferings />
      <div className="mb-[1px]">
        <S06DeepSpecialisationAcrossBanking />
      </div>
      <S07TheAdeptEngineeringAdvantage />
      <S08LetSBuildTheFutureOfBankingTogeth />
    </>
  );
}
