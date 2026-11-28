import config from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import type { Coffee, Media } from '@/payload-types'
import { CoffeeGrid, type CoffeeCardData } from './CoffeeGrid'

function toCardData(coffee: Coffee): CoffeeCardData | null {
  const image = coffee.image as Media
  if (typeof coffee.image === 'string' || !image.url || !image.width || !image.height) {
    return null
  }

  return {
    id: coffee.id,
    name: coffee.name,
    description: coffee.description,
    category: coffee.category,
    voteCount: coffee.voteCount ?? 0,
    image: {
      url: image.url,
      alt: image.alt,
      width: image.width,
      height: image.height,
    },
  }
}

export default async function HomePage() {
  await connection()
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'coffees',
    depth: 1,
    limit: 100,
    overrideAccess: false,
    sort: 'createdAt',
  })
  const coffees = result.docs.map(toCardData).filter((coffee) => coffee !== null)

  return (
    <main className="min-h-screen overflow-hidden bg-[#f4eee5] text-[#2b1912]">
      <header className="relative">
        <div className="pointer-events-none absolute -left-28 -top-36 h-[28rem] w-[28rem] rounded-full bg-[#dec6aa]/55 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-24 h-96 w-96 rounded-full bg-[#c99870]/25 blur-3xl" />

        <nav className="relative mx-auto flex w-full max-w-[1480px] items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
          <a href="/" className="flex items-center gap-3" aria-label="Coffee Rating home">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#8b654d] bg-[#fffaf2] shadow-sm">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5 text-[#4b2b1d]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M6 8.5h10v5a5 5 0 0 1-5 5 5 5 0 0 1-5-5v-5Z" />
                <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8.5 5.5c.6-.5.6-1.3 0-2M12 5.5c.6-.5.6-1.3 0-2" />
              </svg>
            </span>
            <span className="text-sm font-extrabold uppercase tracking-[0.2em]">Coffee Rating</span>
          </a>
          <a
            href="#coffee-list"
            className="hidden rounded-full border border-[#bda792] bg-[#fffaf2]/60 px-5 py-2.5 text-sm font-bold text-[#4b2b1d] transition hover:bg-[#fffaf2] sm:block"
          >
            Explore the lineup
          </a>
        </nav>

        <div className="relative mx-auto grid w-full max-w-[1480px] items-center gap-10 px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:grid-cols-[1.25fr_0.75fr] lg:px-12 lg:pb-24">
          <div className="max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#cdb7a3] bg-[#fffaf2]/65 px-4 py-2 text-xs font-bold uppercase tracking-[0.19em] text-[#815235] shadow-sm backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b56d3f]" />
              Brewed for the community
            </div>
            <h1 className="font-display text-[clamp(4.2rem,10vw,8.8rem)] font-semibold leading-[0.76] tracking-[-0.06em] text-[#321c13]">
              Coffee
              <span className="block pl-[0.45em] italic text-[#9b5d38]">Rating.</span>
            </h1>
          </div>
          <div className="max-w-lg border-l border-[#c8b4a1] pl-6 lg:mt-16 lg:pl-9">
            <p className="font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-[#4f3325] sm:text-3xl">
              Eight classic brews. One delicious decision.
            </p>
            <p className="mt-4 max-w-md text-base leading-7 text-[#765b4c]">
              Pick the coffee that deserves the crown. Every vote is counted live and saved for the
              next coffee lover.
            </p>
          </div>
        </div>
      </header>

      {coffees.length > 0 ? (
        <CoffeeGrid initialCoffees={coffees} />
      ) : (
        <section className="mx-auto max-w-3xl px-5 py-24 text-center">
          <p className="font-display text-4xl font-semibold">The coffee bar is being prepared.</p>
          <p className="mt-3 text-[#765b4c]">Please check back soon for today&apos;s lineup.</p>
        </section>
      )}

      <footer className="border-t border-[#d8c9b8] px-5 py-8 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#8a7061]">
        Fresh votes, permanently brewed
      </footer>
    </main>
  )
}
