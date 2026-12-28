import { Support } from "@/components/Support";
import { supportMetadata } from "@/lib/metadata";

export const metadata = supportMetadata("en");

export default function EnglishSupportPage() {
  return <Support slug="en" />;
}
