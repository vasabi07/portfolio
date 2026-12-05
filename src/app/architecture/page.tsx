import type { Metadata } from "next";
import { ArchitectureSection } from "@/components/architecture-section";

export const metadata: Metadata = {
  title: "VOXAM architecture · Vasanthan A.",
  description: "The VOXAM system map, data stores, design rules and known trade-offs.",
};

export default function ArchitecturePage() {
  return (
    <div className="pt-8">
      <ArchitectureSection />
    </div>
  );
}
