import { Privacy } from "@/components/Privacy";
import { privacyMetadata } from "@/lib/metadata";

export const metadata = privacyMetadata("en");

export default function EnglishPrivacyPage() {
  return <Privacy slug="en" />;
}
