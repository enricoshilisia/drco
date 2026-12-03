import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCover } from "@/components/BookCover";
import { BookOrderForm } from "@/components/BookOrderForm";
import { CtaBand, PageHero, Portrait } from "@/components/ui";
import { advocates, books, getBook } from "@/lib/content";
import { JsonLd, orgId } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return books.map((b) => ({ slug: b.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/publications/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = getBook(slug);
  if (!b) return {};
  return {
    title: `${b.title} — a book by ${b.author}`,
    description: b.blurb,
    alternates: { canonical: `/publications/${b.slug}` },
    openGraph: { type: "book", title: b.title, description: b.blurb, authors: [b.author] },
  };
}

const money = (kes: number) => `KES ${kes.toLocaleString("en-KE")}`;

export default async function BookPage({ params }: PageProps<"/publications/[slug]">) {
  const { slug } = await params;
  const b = getBook(slug);
  if (!b) notFound();

  const author = advocates.find((a) => a.name === b.author);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: b.title,
          author: { "@type": "Person", name: b.author, url: author ? absoluteUrl(`/advocates/${author.slug}`) : undefined },
          bookFormat: "https://schema.org/Paperback",
          numberOfPages: b.pages,
          inLanguage: b.language,
          datePublished: b.published,
          isbn: b.isbn,
          description: b.blurb,
          url: absoluteUrl(`/publications/${b.slug}`),
          publisher: { "@id": orgId },
          offers: {
            "@type": "Offer",
            price: b.priceKes,
            priceCurrency: "KES",
            availability: "https://schema.org/InStock",
            seller: { "@id": orgId },
            url: absoluteUrl(`/publications/${b.slug}`),
          },
        }}
      />

      <PageHero
        eyebrow="Publication"
        title={b.title}
        intro={b.blurb}
        crumbs={[
          { name: "Publications", path: "/publications" },
          { name: b.title, path: `/publications/${b.slug}` },
        ]}
      />

      <section className="bg-ivory">
        <div className="container-x grid gap-14 py-20 lg:grid-cols-[320px_1fr] lg:gap-16">
          <div className="flex flex-col gap-7 lg:sticky lg:top-28 lg:self-start">
            <div className="max-w-[260px] lg:max-w-none">
              <BookCover book={b} priority />
            </div>

            <dl className="grid gap-x-5 gap-y-2.5 border-t border-line pt-6 text-[14px]">
              {[
                ["Author", b.author],
                ["Format", b.format],
                ["Pages", String(b.pages)],
                ["Language", b.language],
                ["Published", new Date(b.published).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })],
                ...(b.isbn ? [["ISBN", b.isbn]] : []),
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line/70 pb-2.5">
                  <dt className="shrink-0 text-stone-light">{k}</dt>
                  <dd className="min-w-0 text-right break-words text-ink-soft">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col gap-2">
              <span className="font-serif text-3xl text-navy-900">{money(b.priceKes)}</span>
              <span className="text-[13px] text-stone-light">Direct from the firm, Nairobi.</span>
            </div>

            <a href="#order" className="btn-gold w-full">
              Buy with M-Pesa
            </a>
            {b.amazonUrl && (
              <a
                href={b.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full border border-line text-center font-medium text-navy-900 hover:border-gold-500"
              >
                Buy on Amazon
              </a>
            )}
            {b.amazonUrl && (
              <p className="text-[13px] leading-relaxed text-stone-light">
                Ordering from outside Kenya? Amazon ships internationally; M-Pesa is the quicker route within Kenya.
              </p>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="text-3xl text-navy-900">About this book</h2>
            <div className="prose-legal mt-6">
              {b.description.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <h2 className="mt-14 text-3xl text-navy-900">Who it is for</h2>
            <ul className="mt-6 flex flex-col gap-4">
              {b.audience.map((a) => (
                <li key={a} className="flex gap-4 text-base leading-[1.7] text-ink-soft">
                  <span className="mt-3 h-0.5 w-6 shrink-0 bg-gold-500" aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>

            {author && (
              <Link href={`/advocates/${author.slug}`} className="group mt-14 flex items-center gap-5 border-t border-line pt-8">
                <Portrait name={author.name} src={author.photo} className="!w-20 [&>span]:text-2xl" />
                <span className="flex flex-col">
                  <span className="text-xs tracking-[0.08em] text-gold-700 uppercase">About the author</span>
                  <span className="font-serif text-xl text-navy-900 group-hover:text-gold-700">{author.name}</span>
                  <span className="text-[13px] text-stone-light">{author.credentials}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section id="order" className="scroll-mt-24 bg-sand">
        <div className="container-x max-w-[880px] py-20">
          <h2 className="mb-2 text-3xl text-navy-900">Order your copy</h2>
          <p className="mb-8 max-w-[620px] text-stone">
            Pay to our Paybill, then enter the M-Pesa confirmation code below so we can match the payment to your order. We respond within
            one business day.
          </p>
          <BookOrderForm book={b} />
        </div>
      </section>

      <CtaBand title="Discuss a matter with the author." />
    </>
  );
}
