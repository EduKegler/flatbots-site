import { Landing } from "@/components/Landing";
import { landingMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  return landingMetadata((await params).lang);
}

export default async function LanguagePage({ params }: Props) {
  return <Landing slug={(await params).lang} />;
}
