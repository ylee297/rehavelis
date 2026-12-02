import type { Metadata } from "next";
import { Article, Sections } from "@/features/public-pages/prose";

export const metadata: Metadata = {
  title: "Not a diagnosis | Rehavelis",
  description: "Rehavelis gives general information, not a medical diagnosis.",
};

// Required notice (D-41). Product information, not clinical content.
export default function Page() {
  return (
    <Article title="Not a diagnosis" lead="Rehavelis gives general information about muscle and tendon pain. It is not a medical diagnosis and does not replace a professional.">
      <Sections
        sections={[
          {
            heading: "What a result means",
            paragraphs: [
              "A result describes what your answers may fit. It is a possibility, not a diagnosis. Only a professional who examines you can tell what is causing your pain.",
            ],
          },
          {
            heading: "When to get help",
            paragraphs: [
              "If you are worried about your pain, if it started with an injury, or if you feel generally unwell, contact a doctor or a physiotherapist instead of using this site. In an emergency, call your local emergency number.",
              "Stop any movement or exercise that makes your pain strong.",
            ],
          },
          {
            heading: "Draft content",
            paragraphs: [
              "The content is a draft based on published sources and has not yet been reviewed by a professional.",
            ],
          },
        ]}
      />
    </Article>
  );
}
