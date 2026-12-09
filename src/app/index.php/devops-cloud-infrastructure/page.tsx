import S01EliminatingDowntimeWithIntelligentCl from "@/sections/devops-cloud/s01-eliminating-downtime-with-intelligent-cl";
import S02HighVelocityCiCdPlatformEngineering from "@/sections/devops-cloud/s02-high-velocity-ci-cd-platform-engineering";
import S03DeterministicProvisioningViaCode from "@/sections/devops-cloud/s03-deterministic-provisioning-via-code";
import S04AutoScalingKubernetesContainerOrches from "@/sections/devops-cloud/s04-auto-scaling-kubernetes-container-orches";
import S05IntelligentMlopsComputeEngineering from "@/sections/devops-cloud/s05-intelligent-mlops-compute-engineering";
import S06ContinuousGuardrailsEnterpriseSecurit from "@/sections/devops-cloud/s06-continuous-guardrails-enterprise-securit";
import S07ContinuousObservabilityTelemetryArchi from "@/sections/devops-cloud/s07-continuous-observability-telemetry-archi";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DevOps & Cloud Infrastructure – Adept Technologies",
  description: "Automated, high-availability cloud environments: CI/CD, infrastructure as code, Kubernetes, MLOps, security guardrails and observability.",
  alternates: { canonical: "/index.php/devops-cloud-infrastructure/" },
};

export default function Page() {
  return (
    <>
      <S01EliminatingDowntimeWithIntelligentCl />
      <S02HighVelocityCiCdPlatformEngineering />
      <S03DeterministicProvisioningViaCode />
      <div className="mb-[1px]">
        <S04AutoScalingKubernetesContainerOrches />
      </div>
      <S05IntelligentMlopsComputeEngineering />
      <S06ContinuousGuardrailsEnterpriseSecurit />
      <S07ContinuousObservabilityTelemetryArchi />
    </>
  );
}
