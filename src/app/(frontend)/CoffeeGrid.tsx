'use client'

import Image from 'next/image'
import { useMemo, useState } from 'react'

export type CoffeeCardData = {
  id: string
  name: string
  description: string
  category: 'hot' | 'cold'
  voteCount: number
  image: {
    url: string
    alt: string
    width: number
    height: number
  }
}

type VoteResponse = {
  voteCount?: number
  message?: string
  error?: string
}

export function CoffeeGrid({ initialCoffees }: { initialCoffees: CoffeeCardData[] }) {
  const [coffees, setCoffees] = useState(initialCoffees)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{
    id: string
    message: string
    type: 'success' | 'error'
  } | null>(null)

  const totalVotes = useMemo(
    () => coffees.reduce((total, coffee) => total + coffee.voteCount, 0),
    [coffees],
  )

  const vote = async (coffee: CoffeeCardData) => {
    if (pendingId) return

    setPendingId(coffee.id)
    setNotice(null)

    try {
      const response = await fetch(`/api/coffees/${encodeURIComponent(coffee.id)}/vote`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
      })
      const result = (await response.json()) as VoteResponse

      if (!response.ok || typeof result.voteCount !== 'number') {
        throw new Error(result.error || 'Your vote could not be saved.')
      }

      setCoffees((current) =>
        current.map((item) =>
          item.id === coffee.id ? { ...item, voteCount: result.voteCount as number } : item,
        ),
      )
      setNotice({
        id: coffee.id,
        message: result.message || 'Your vote has been counted.',
        type: 'success',
      })
    } catch (error) {
      setNotice({
        id: coffee.id,
        message: error instanceof Error ? error.message : 'Your vote could not be saved.',
        type: 'error',
      })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <section id="coffee-list" className="mx-auto w-full max-w-[1480px] px-5 pb-20 sm:px-8 lg:px-12">
      <div className="mb-8 flex flex-col gap-5 border-b border-[#d8c9b8] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-[#9a643e]">
            The daily lineup
          </p>
          <h2 className="font-display text-4xl font-semibold tracking-[-0.035em] text-[#2b1912] sm:text-5xl">
            Choose your cup
          </h2>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-[#d8c9b8] bg-white/60 px-5 py-3 text-sm text-[#6d5142] shadow-sm backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-[#b56d3f]" />
          <strong className="text-[#2b1912]">{totalVotes}</strong>
          <span>community {totalVotes === 1 ? 'vote' : 'votes'}</span>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {coffees.map((coffee, index) => {
          const isPending = pendingId === coffee.id
          const coffeeNotice = notice?.id === coffee.id ? notice : null

          return (
            <article
              key={coffee.id}
              className="group flex min-h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#ddcfbf] bg-[#fffdf9] shadow-[0_16px_50px_rgba(64,38,24,0.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(64,38,24,0.14)]"
            >
              <div className="relative aspect-[4/4.55] overflow-hidden bg-[#d9c8b7]">
                <Image
                  src={coffee.image.url}
                  alt={coffee.image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
                  priority={index < 4}
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                  <span className="rounded-full bg-[#fffaf2]/90 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#5f3a27] shadow-sm backdrop-blur">
                    {coffee.category}
                  </span>
                  <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-[#2b1912]/90 px-3 text-sm font-bold text-[#fffaf2] shadow-sm backdrop-blur">
                    {coffee.voteCount}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-[#2b1912]">
                    {coffee.name}
                  </h3>
                  <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-[#9a806f]">
                    {coffee.voteCount} {coffee.voteCount === 1 ? 'vote' : 'votes'}
                  </span>
                </div>
                <p className="mb-6 flex-1 text-[0.94rem] leading-6 text-[#735b4e]">
                  {coffee.description}
                </p>

                <button
                  type="button"
                  onClick={() => vote(coffee)}
                  disabled={pendingId !== null}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4b2b1d] px-5 py-3.5 text-sm font-bold text-[#fffaf2] shadow-[0_8px_20px_rgba(75,43,29,0.2)] transition hover:bg-[#6b3b25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d482e] disabled:cursor-not-allowed disabled:opacity-55"
                  aria-describedby={coffeeNotice ? `notice-${coffee.id}` : undefined}
                >
                  {isPending ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#fffaf2]/35 border-t-[#fffaf2]" />
                      Saving your vote
                    </>
                  ) : (
                    <>
                      Vote for This Coffee
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5" />
                      </svg>
                    </>
                  )}
                </button>

                <div className="min-h-7 pt-2.5" aria-live="polite">
                  {coffeeNotice && (
                    <p
                      id={`notice-${coffee.id}`}
                      className={`text-center text-xs font-semibold ${
                        coffeeNotice.type === 'success' ? 'text-[#47704a]' : 'text-[#a33f32]'
                      }`}
                    >
                      {coffeeNotice.message}
                    </p>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
