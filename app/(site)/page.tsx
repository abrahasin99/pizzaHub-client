import { Categories } from "@/components/home/categories"
import { FeaturedMenu } from "@/components/home/featured-menu"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { VendorCta } from "@/components/home/vendor-cta"
import { WhyUs } from "@/components/home/why-us"

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedMenu />
      <Categories />
      <WhyUs />
      <HowItWorks />
      <VendorCta />
    </>
  )
}
