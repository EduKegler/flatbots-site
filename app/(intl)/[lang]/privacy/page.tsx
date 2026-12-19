import { Privacy } from "@/components/Privacy";
import { privacyMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  return privacyMetadata((await params).lang);
}

export default async function LanguagePrivacyPage({ params }: Props) {
  return <Privacy slug={(await params).lang} />;
}
