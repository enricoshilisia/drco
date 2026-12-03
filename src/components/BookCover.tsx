import Image from "next/image";
import type { Book } from "@/lib/content";

/**
 * A book's cover. Where no cover image has been supplied yet, a typeset cover
 * is drawn from the title so the page still looks finished rather than showing
 * a grey box.
 */
export function BookCover({ book, className = "", priority = false }: { book: Book; className?: string; priority?: boolean }) {
  if (book.cover) {
    return (
      <div className={`relative aspect-[2/3] w-full overflow-hidden rounded-[2px] shadow-[0_14px_34px_rgba(15,27,45,0.22)] ${className}`}>
        <Image src={book.cover} alt={`${book.title} — cover`} fill priority={priority} sizes="(min-width:1024px) 340px, 60vw" className="object-cover" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${book.title} by ${book.author}`}
      className={`relative flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-[2px] bg-navy-900 px-6 py-7 shadow-[0_14px_34px_rgba(15,27,45,0.22)] ${className}`}
    >
      {/* Spine */}
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[6px] bg-gold-600/80" />
      <span aria-hidden="true" className="absolute inset-y-0 left-[6px] w-px bg-ivory/15" />

      <span className="flex flex-col gap-2 pl-2">
        <span className="h-px w-10 bg-gold-500" />
        <span className="text-[10px] tracking-[0.18em] text-gold-500 uppercase">Monograph</span>
      </span>

      <span className="flex flex-col gap-3 pl-2">
        <span className="font-serif text-[clamp(1.25rem,3.2vw,1.9rem)] leading-[1.15] text-ivory">{book.title}</span>
        <span className="h-px w-12 bg-ivory/25" />
        <span className="text-[11px] leading-snug tracking-[0.06em] text-mist uppercase">{book.author}</span>
      </span>
    </div>
  );
}
