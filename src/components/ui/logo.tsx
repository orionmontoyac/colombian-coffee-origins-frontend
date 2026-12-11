import Image from "next/image";

/** Brand mark (trimmed, 192x177 source). `height` in px; width follows the aspect ratio.
 *  tone="light" has white ink for dark panels (footer). Default alt is the brand name; pass alt="" when the name is already next to it. */
export function Logo({ height = 36, alt = "Buena Taza", tone = "dark" }: { height?: number; alt?: string; tone?: "dark" | "light" }) {
  return (
    <Image
      src={tone === "light" ? "/brand/logo-light.png" : "/brand/logo.png"}
      alt={alt}
      width={Math.round((height * 192) / 177)}
      height={height}
      sizes={`${Math.round((height * 192) / 177)}px`}
    />
  );
}
