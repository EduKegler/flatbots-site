import { EMAIL } from "@/lib/ui";

/** A paragraph's bold opening words, and the address as a link. */
export function Paragraph({ text }: { text: string }) {
  const [, lead, rest] = /^(?:\*\*(.+?)\*\*)?(.*)$/su.exec(text) ?? [];
  const [before, after] = rest.split(EMAIL);
  return (
    <p>
      {lead && <strong>{lead}</strong>}
      {before}
      {after !== undefined && (
        <>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          {after}
        </>
      )}
    </p>
  );
}
