import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import HeroSection from '../components/HeroSection'
import MarqueeStrip from '../components/MarqueeStrip'
import ProblemSolutionSection from '../components/ProblemSolutionSection'
import InteractiveDemoSection from '../components/InteractiveDemoSection'
import FeaturesSection from '../components/FeaturesSection'
import HowItWorks from '../components/HowItWorks'
import CTASection from '../components/CTASection'
import Footer from '../components/Footer'

export default function LandingPage() {
  const location = useLocation()

  useEffect(() => {
    const targetId = location.state?.scrollTo
    if (targetId) {
      const el = document.getElementById(targetId)
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 80)
      }
    }
  }, [location.state])

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#171717]">
      <div className="bg-[#FDE047] pt-3">
        <Navbar />
        <HeroSection />
      </div>
      <main>
        <MarqueeStrip />
        <ProblemSolutionSection />
        <InteractiveDemoSection />
        <FeaturesSection />
        <HowItWorks />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
