/** The game's logo, drawn as wide as `sizes` says. */
export function Logo({ className, sizes }: { className?: string; sizes: string }) {
  const widths = [320, 560, 1000];
  return (
    <picture>
      <source sizes={sizes} srcSet={widths.map((width) => `/media/logo/logo-${width}.avif ${width}w`).join(", ")} type="image/avif" />
      <img alt="Flatbots" className={className} height={246} src="/media/logo/logo.webp" width={560} />
    </picture>
  );
}
