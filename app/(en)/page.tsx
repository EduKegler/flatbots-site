import { Landing } from "@/components/Landing";
import { landingMetadata } from "@/lib/metadata";

export const metadata = landingMetadata("en");

export default function EnglishPage() {
  return <Landing slug="en" />;
}
