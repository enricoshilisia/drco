import type { Metadata } from "next";
import Link from "next/link";
import { BookCover } from "@/components/BookCover";
import { Reveal } from "@/components/Reveal";
import { ArrowRight } from "@/components/icons";
import { CtaBand, PageHero } from "@/components/ui";
import { books } from "@/lib/content";
import { images } from "@/lib/images";
import { absoluteUrl, site } from "@/lib/site";
import { JsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Publications & Books",
  description:
    "Books by Dr. Christopher O. Kenyariri, LLD, including International Economic Law. Buy directly from the firm by M-Pesa, or order internationally through Amazon.",
  alternates: { canonical: "/publications" },
  keywords: ["International Economic Law book", "Kenyariri book", "Kenyan law books", "international economic law textbook"],
};

const money = (kes: number) => `KES ${kes.toLocaleString("en-KE")}`;

export default function PublicationsPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Books by ${books[0]?.author ?? site.name}`,
          itemListElement: books.map((b, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/publications/${b.slug}`),
            name: b.title,
          })),
        }}
      />
      <PageHero
        eyebrow="Publications"
        title="Written from practice, not around it."
        intro="Scholarship by our founding partner, drawn from doctoral research and three decades advising on cross-border economic and investment matters."
        crumbs={[{ name: "Publications", path: "/publications" }]}
        photo={images.library}
      />

      <section className="bg-ivory">
        <div className="container-x py-24">
          <div className="grid gap-16">
            {books.map((b, i) => (
              <Reveal key={b.slug}>
                <article className="grid items-start gap-10 lg:grid-cols-[300px_1fr] lg:gap-14">
                  <Link href={`/publications/${b.slug}`} className="block max-w-[260px] lg:max-w-none">
                    <BookCover book={b} priority={i === 0} className="transition-transform duration-500 hover:-translate-y-1" />
                  </Link>

                  <div className="flex min-w-0 flex-col gap-4">
                    <span className="eyebrow text-gold-700">
                      {b.format} · {b.pages} pages · {new Date(b.published).getFullYear()}
                    </span>
                    <h2 className="text-3xl text-navy-900 sm:text-4xl">
                      <Link href={`/publications/${b.slug}`} className="hover:text-gold-700">
                        {b.title}
                      </Link>
                    </h2>
                    <p className="text-[15px] text-stone-light">{b.author}</p>
                    <p className="max-w-[640px] text-lg leading-[1.75] text-ink-soft">{b.blurb}</p>

                    <p className="mt-2 font-serif text-2xl text-navy-900">{money(b.priceKes)}</p>

                    <div className="mt-3 flex flex-wrap gap-4">
                      <Link href={`/publications/${b.slug}`} className="btn-navy">
                        Buy with M-Pesa
                      </Link>
                      {b.amazonUrl && (
                        <a
                          href={b.amazonUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn border border-line font-medium text-navy-900 hover:border-gold-500"
                        >
                          Buy on Amazon
                        </a>
                      )}
                    </div>

                    <Link
                      href={`/publications/${b.slug}`}
                      className="mt-3 flex items-center gap-2.5 text-sm font-medium tracking-[0.03em] text-gold-700 uppercase hover:text-gold-600"
                    >
                      Read more about this book <ArrowRight />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-20 border-t border-line pt-10">
              <h2 className="text-2xl text-navy-900">Bulk and institutional orders</h2>
              <p className="mt-3 max-w-[640px] text-base leading-[1.7] text-stone">
                Universities, chambers and libraries ordering multiple copies, and anyone needing an invoice in a company name, should
                contact us directly and we will arrange it.
              </p>
              <Link href="/contact" className="mt-5 inline-flex items-center gap-2.5 text-sm font-medium tracking-[0.03em] text-gold-700 uppercase hover:text-gold-600">
                Contact the firm <ArrowRight />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand title="Discuss a matter with the author." />
    </>
  );
}
