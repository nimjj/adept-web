import S01YourEndToEndTechnicalPartner from "@/sections/about-us/s01-your-end-to-end-technical-partner";
import S02AGlobalFootprintExclusivelyForUsEn from "@/sections/about-us/s02-a-global-footprint-exclusively-for-us-en";
import S03OurMissionVision from "@/sections/about-us/s03-our-mission-vision";
import S04IndustriesWeEmpower from "@/sections/about-us/s04-industries-we-empower";
import S05BuildTheFutureOfYourBusiness from "@/sections/about-us/s05-build-the-future-of-your-business";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us – Adept Technologies",
  description: "Adept Technologies is an end-to-end technical partner for US enterprises: Generative AI, contact center solutions, healthcare automation and strategic execution.",
  alternates: { canonical: "/index.php/about-us/" },
};

export default function Page() {
  return (
    <>
      <S01YourEndToEndTechnicalPartner />
      <S02AGlobalFootprintExclusivelyForUsEn />
      <S03OurMissionVision />
      <S04IndustriesWeEmpower />
      <S05BuildTheFutureOfYourBusiness />
    </>
  );
}
