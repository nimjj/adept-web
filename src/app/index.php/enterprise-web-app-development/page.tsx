import S01FullStackAppWebEngineering from "@/sections/enterprise-web-app/s01-full-stack-app-web-engineering";
import S02NativeCrossPlatformMobileDevelopment from "@/sections/enterprise-web-app/s02-native-cross-platform-mobile-development";
import S03MobileEngineeringStandards from "@/sections/enterprise-web-app/s03-mobile-engineering-standards";
import S04AdvancedWebApplicationArchitecture from "@/sections/enterprise-web-app/s04-advanced-web-application-architecture";
import S05WebArchitectureInfrastructure from "@/sections/enterprise-web-app/s05-web-architecture-infrastructure";
import S06ChromeWebStoreExtensionDevelopment from "@/sections/enterprise-web-app/s06-chrome-web-store-extension-development";
import S07BrowserAutomationScripts from "@/sections/enterprise-web-app/s07-browser-automation-scripts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise Web & Application Development – Adept Technologies",
  description: "Enterprise-grade web, mobile, Chrome extension and browser-automation products built for scale by Adept's engineering teams.",
  alternates: { canonical: "/index.php/enterprise-web-app-development/" },
};

export default function Page() {
  return (
    <>
      <S01FullStackAppWebEngineering />
      <S02NativeCrossPlatformMobileDevelopment />
      <S03MobileEngineeringStandards />
      <S04AdvancedWebApplicationArchitecture />
      <S05WebArchitectureInfrastructure />
      <div className="mb-[1px]">
        <S06ChromeWebStoreExtensionDevelopment />
      </div>
      <S07BrowserAutomationScripts />
    </>
  );
}
