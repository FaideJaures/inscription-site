import Image from "next/image";

const ARTWORK = {
  /** MC letters and the "MBAYA CODE" wording. */
  full: { src: "/brand/logo.png", width: 858, height: 500 },
  /** The MC letters alone, for places too small to read the wording. */
  mark: { src: "/brand/mark.png", width: 854, height: 386 },
};

/**
 * The MBAYA CODE logo. The artwork is black on transparent and keeps its
 * colour: on the dark theme it sits on a white plate (.contest-mark).
 */
export default function ContestMark({
  variant,
  className,
  title = "",
}: {
  variant: keyof typeof ARTWORK;
  className?: string;
  /** Alternative text; leave out where a neighbouring text already says it. */
  title?: string;
}) {
  return (
    <span className={className ? `contest-mark ${className}` : "contest-mark"}>
      <Image {...ARTWORK[variant]} alt={title} sizes="320px" loading="eager" />
    </span>
  );
}
