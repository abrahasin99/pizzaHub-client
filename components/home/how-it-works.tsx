const STEPS = [
  {
    number: "01",
    title: "Find your pizza",
    text: "Search the menu by name, category, or location and pick your favorite.",
  },
  {
    number: "02",
    title: "Place your order",
    text: "Choose a delivery date and address. No checkout, no card needed.",
  },
  {
    number: "03",
    title: "Track the status",
    text: "Watch the vendor accept your order and follow it all the way to your door.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card py-16 lg:py-20">
      <div className="site-container">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            How PizzaHub works
          </h2>
          <p className="mt-2 text-muted-foreground">
            Three steps between hungry and happy.
          </p>
        </div>

        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.number} className="relative">
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-7 left-[calc(1.75rem+1.5rem)] hidden h-px w-[calc(100%-3.5rem)] bg-border md:block"
                />
              )}
              <span className="relative z-10 flex size-14 items-center justify-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground">
                {step.number}
              </span>
              <h3 className="mt-5 font-heading text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
