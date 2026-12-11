import Image from "next/image";
import { site } from "@/lib/site";

/** Owner's "buena taza" isologo (480x84 source). `height` in px; width follows the aspect ratio.
 *  tone="light" is the cream version for dark panels (footer). */
export function Wordmark({ height = 28, tone = "dark" }: { height?: number; tone?: "dark" | "light" }) {
  const width = Math.round((height * 480) / 84);
  return (
    <Image
      src={tone === "light" ? "/brand/wordmark-light.png" : "/brand/wordmark.png"}
      alt={site.name}
      width={width}
      height={height}
      sizes={`${width}px`}
    />
  );
}
