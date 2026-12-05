import { Hero } from "@/components/hero";
import { WorkList } from "@/components/work-list";
import { StackStrip } from "@/components/stack-strip";
import { CurrentlyStrip } from "@/components/currently-strip";

export default function Home() {
  return (
    <>
      <Hero />
      <WorkList />
      <StackStrip />
      <CurrentlyStrip />
    </>
  );
}
