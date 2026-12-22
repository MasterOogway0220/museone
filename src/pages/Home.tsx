import Decide from '../components/Decide'
import Hero from '../components/Hero'
import Outro from '../components/Outro'
import Process from '../components/Process'
import Seo from '../components/Seo'
import Team from '../components/Team'
import WorkList from '../components/WorkList'
import { services } from '../content'

const DESCRIPTION = 'MuseOne is a three-person studio. We design and build websites, web apps, and mobile and desktop apps, then run the SEO and social that bring people to them.'

export default function Home() {
  return (
    <>
      <Seo
        title="MuseOne | Websites, apps, SEO and social media marketing"
        description={DESCRIPTION}
        jsonLd={{
          '@context': 'https://schema.org', '@type': 'Organization', name: 'MuseOne', description: DESCRIPTION,
          makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
        }}
      />
      <Hero />
      <Decide />
      <Team />
      <WorkList />
      <Process />
      <Outro />
    </>
  )
}
