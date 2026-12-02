import type { Metadata } from "next";
import { Article, Sections } from "@/features/public-pages/prose";

export const metadata: Metadata = {
  title: "About | Rehavelis",
  description: "What Rehavelis is and how the shoulder self-assessment works.",
};

// Product information, not clinical content, so it lives in the web app (D-90).
export default function Page() {
  return (
    <Article
      title="About Rehavelis"
      lead="A visual self-assessment for shoulder pain from the muscles and tendons, such as pain linked to exercise, posture, or work."
    >
      <Sections
        sections={[
          {
            heading: "How it works",
            paragraphs: [
              "You point to where it hurts, answer a few safety questions, and try simple movements. Rehavelis then shows what your answers may fit and, when it can, exercises to try.",
              "If your answers point to something that needs a professional, the assessment stops and tells you so.",
            ],
          },
          {
            heading: "Your answers",
            paragraphs: [
              "You do not need an account. Your answers stay in your browser while you go through the assessment and are cleared when you finish. If you log in, you can choose to save a finished result.",
            ],
          },
          {
            heading: "Where the content comes from",
            paragraphs: [
              "The content is based on published guidelines and studies, listed on the sources page. It is a draft that has not yet been reviewed by a professional.",
            ],
          },
        ]}
      />
    </Article>
  );
}
