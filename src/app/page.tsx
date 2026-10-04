import { Composer } from "@/components/composer/composer"
import { Features } from "@/components/landing/features"
import { Hero } from "@/components/landing/hero"
import { HowItWorks } from "@/components/landing/how-it-works"
import { Limits } from "@/components/landing/limits"
import { RecentShares } from "@/components/recent-shares"

export default function Home() {
  return (
    <>
      <Hero />
      <Composer />
      <RecentShares />
      <Features />
      <HowItWorks />
      <Limits />
    </>
  )
}
