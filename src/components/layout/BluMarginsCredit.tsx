import Image from "next/image";

/** "Tech partners" and the BluMargins logo, at the bottom of the site footer. The logo links to blumargins.com. */
export function BluMarginsCredit() {
  return (
    <p className="flex items-center gap-3">
      Tech partners
      <a
        href="https://www.blumargins.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 min-w-11 items-center justify-center transition-opacity hover:opacity-80"
      >
        <Image src="/brand/blumargins-mark.png" alt="BluMargins" width={42} height={18} style={{ width: "auto", height: 18 }} />
      </a>
    </p>
  );
}
