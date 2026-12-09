import S01OrchestratingRawIntelligenceIntoOper from "@/sections/cognitive-ai/s01-orchestrating-raw-intelligence-into-oper";
import S02NativeTrainingIsObsoleteIntegration from "@/sections/cognitive-ai/s02-native-training-is-obsolete-integration";
import S03AdvancedRagArchitecture from "@/sections/cognitive-ai/s03-advanced-rag-architecture";
import S04McpServers from "@/sections/cognitive-ai/s04-mcp-servers";
import S05HardwareLevelOptimization from "@/sections/cognitive-ai/s05-hardware-level-optimization";
import S06CognitiveStreamAnalysis from "@/sections/cognitive-ai/s06-cognitive-stream-analysis";
import S07ModelLifecycleTuning from "@/sections/cognitive-ai/s07-model-lifecycle-tuning";
import CognitiveBehavior from "@/components/behaviors/CognitiveBehavior";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cognitive AI & Model Orchestration – Adept Technologies",
  description: "Adept bridges raw machine-learning capability and production-grade software with orchestration, RAG architecture, MCP servers and real-time data pipelines.",
  alternates: { canonical: "/index.php/cognitive-ai-model-orchestration/" },
};

export default function Page() {
  return (
    <>
      <S01OrchestratingRawIntelligenceIntoOper />
      <S02NativeTrainingIsObsoleteIntegration />
      <div className="mb-[1px]">
        <S03AdvancedRagArchitecture />
      </div>
      <S04McpServers />
      <S05HardwareLevelOptimization />
      <S06CognitiveStreamAnalysis />
      <S07ModelLifecycleTuning />
      <CognitiveBehavior />
    </>
  );
}
