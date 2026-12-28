import { Support } from "@/components/Support";
import { supportMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  return supportMetadata((await params).lang);
}

export default async function LanguageSupportPage({ params }: Props) {
  return <Support slug={(await params).lang} />;
}
