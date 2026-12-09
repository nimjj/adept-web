// @manual: contact row (left copy + right form column); the form posts to /api/contact
import ContactRow from "@/sections/contact-us/contact-row";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us – Adept Technologies",
  description: "Talk to Adept about middleware orchestration, OKR framework rollouts or managed engineering squads. Our global team is ready to deploy.",
  alternates: { canonical: "/index.php/contact-us/" },
};

export default function Page() {
  return <ContactRow />;
}
