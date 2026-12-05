import { Hero } from "@/components/hero";
import { ArchitectureSection } from "@/components/architecture-section";
import { WorkList } from "@/components/work-list";
import { ExperienceSection } from "@/components/experience-section";
import { BetaSection } from "@/components/beta-section";
import { StackStrip } from "@/components/stack-strip";
import { CurrentlyStrip } from "@/components/currently-strip";

export default function Home() {
  return (
    <>
      <Hero />
      <ExperienceSection />
      <BetaSection />
      <ArchitectureSection />
      <WorkList />
      <StackStrip />
      <CurrentlyStrip />
    </>
  );
}
