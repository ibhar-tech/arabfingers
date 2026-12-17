import Image from "next/image";

/** A card's painting. Decorative: the card's title already says what it is. */
export function CardArt({ src, className = "" }: { src: string; className?: string }) {
  return <Image src={src} alt="" width={640} height={480} unoptimized className={`card-art ${className}`} />;
}
