import { Hero } from "@/components/hero";
import { GlanceSection } from "@/components/glance-section";
import { WorkList } from "@/components/work-list";
import { ExperienceSection } from "@/components/experience-section";
import { BetaSection } from "@/components/beta-section";
import { StackStrip } from "@/components/stack-strip";
import { CurrentlyStrip } from "@/components/currently-strip";

// What VOXAM is comes first, so the experience and the lawyer work make sense.
export default function Home() {
  return (
    <>
      <Hero />
      <GlanceSection />
      <ExperienceSection />
      <BetaSection />
      <WorkList />
      <StackStrip />
      <CurrentlyStrip />
    </>
  );
}
