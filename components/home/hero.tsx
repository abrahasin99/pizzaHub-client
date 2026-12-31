"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, MotionConfig } from "motion/react"

import { buttonVariants } from "@/components/ui/button"

const EASE = [0.22, 1, 0.36, 1] as const

const rise = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
} as const

function FreshSeal() {
  return (
    <div className="absolute -top-4 -left-4 z-10 size-28 sm:size-32 lg:-top-6 lg:-left-8 lg:size-36">
      <svg
        viewBox="0 0 120 120"
        className="seal-rotation size-full"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="58" fill="var(--color-cream)" />
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="var(--color-ember)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        <defs>
          <path
            id="seal-text-path"
            d="M 60,60 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
            fill="none"
          />
        </defs>
        <text
          fill="var(--color-ember)"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="2.4"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          <textPath href="#seal-text-path" startOffset="0%">
            HOT &amp; FRESH · MADE TO ORDER ·
          </textPath>
        </text>
        <text
          x="60"
          y="66"
          textAnchor="middle"
          fontSize="30"
          fill="var(--color-primary)"
        >
          🍕
        </text>
      </svg>
    </div>
  )
}

export function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-ember text-cream">
        {/* soft heat glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 size-[480px] rounded-full bg-flame/20 blur-3xl"
        />

        <div className="site-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <motion.h1
              {...rise}
              transition={{ duration: 0.7, delay: 0.05, ease: EASE }}
              className="font-heading text-[clamp(2.5rem,6.5vw,5rem)] leading-[1.02] font-extrabold tracking-tight text-balance"
            >
              Hot &amp; fresh pizza, delivered to your door.
            </motion.h1>

            <motion.p
              {...rise}
              transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
              className="mt-5 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg"
            >
              Browse real menus from local restaurants, place an order in a few
              taps, and follow it from the oven to your doorstep.
            </motion.p>

            <motion.div
              {...rise}
              transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/menu"
                className={buttonVariants({ size: "lg", className: "bg-cream text-ember hover:bg-cream/90" })}
              >
                Explore the menu
              </Link>
              <Link
                href="/#how-it-works"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "border-cream/40 bg-transparent text-cream hover:bg-cream/10 hover:text-cream dark:border-cream/40 dark:bg-transparent dark:hover:bg-cream/10",
                })}
              >
                How it works
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
            className="relative mx-auto w-full max-w-[26rem] lg:max-w-none"
          >
            <FreshSeal />
            <div
              aria-hidden="true"
              className="absolute inset-[-18px] rounded-full border border-dashed border-cream/30"
            />
            <div className="relative aspect-square overflow-hidden rounded-full ring-8 ring-cream/15">
              <Image
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80"
                alt="Pepperoni pizza fresh from the oven"
                fill
                priority
                sizes="(max-width: 1024px) 80vw, 40vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}
