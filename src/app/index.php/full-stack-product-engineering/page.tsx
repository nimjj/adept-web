import S01TurningComplexWorkflowsIntoFlawless from "@/sections/full-stack/s01-turning-complex-workflows-into-flawless";
import S02ArchitecturalRigorOverGenericCoding from "@/sections/full-stack/s02-architectural-rigor-over-generic-coding";
import S03EnterpriseScalabilityTrafficGuardrail from "@/sections/full-stack/s03-enterprise-scalability-traffic-guardrail";
import S04UncompromisingQaSecurity from "@/sections/full-stack/s04-uncompromising-qa-security";
import S05MultiLayerAutomatedBugErrorMitigati from "@/sections/full-stack/s05-multi-layer-automated-bug-error-mitigati";
import S06FaultTolerantDeployment from "@/sections/full-stack/s06-fault-tolerant-deployment";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Full-Stack Product Engineering – Adept Technologies",
  description: "High-performance custom software engineered to scale: full-stack product engineering with architectural rigor, rigorous QA and fault-tolerant deployment.",
  alternates: { canonical: "/index.php/full-stack-product-engineering/" },
};

export default function Page() {
  return (
    <>
      <div className="mb-[27px]">
        <S01TurningComplexWorkflowsIntoFlawless />
      </div>
      <div className="mb-[35px]">
        <S02ArchitecturalRigorOverGenericCoding />
      </div>
      <div className="mb-[35px]">
        <S03EnterpriseScalabilityTrafficGuardrail />
      </div>
      <div className="mb-[35px]">
        <S04UncompromisingQaSecurity />
      </div>
      <div className="mb-[35px]">
        <S05MultiLayerAutomatedBugErrorMitigati />
      </div>
      <S06FaultTolerantDeployment />
    </>
  );
}
