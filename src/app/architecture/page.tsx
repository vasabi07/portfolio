import { redirect } from "next/navigation";

// The system map now lives on the home page.
export default function ArchitecturePage() {
  redirect("/#architecture");
}
