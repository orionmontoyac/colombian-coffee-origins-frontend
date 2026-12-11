import Image from "next/image";

/** Brand mark (trimmed, 192x177 source). `height` in px; width follows the aspect ratio.
 *  Default alt is the brand name; pass alt="" when the name is already next to it. */
export function Logo({ height = 36, alt = "Buena Taza" }: { height?: number; alt?: string }) {
  return (
    <Image
      src="/brand/logo.png"
      alt={alt}
      width={Math.round((height * 192) / 177)}
      height={height}
      sizes={`${Math.round((height * 192) / 177)}px`}
    />
  );
}
