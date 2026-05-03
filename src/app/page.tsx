import { Hero } from "@/components/hero";
import { WorkList } from "@/components/work-list";
import { CurrentlyStrip } from "@/components/currently-strip";

export default function Home() {
  return (
    <>
      <Hero />
      <WorkList />
      <CurrentlyStrip />
    </>
  );
}
