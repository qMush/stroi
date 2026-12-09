import SmoothScroll from '@/components/SmoothScroll';
import Preloader from '@/components/Preloader';
import CadCursor from '@/components/CadCursor';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Stats from '@/components/Stats';
import Services from '@/components/Services';
import Projects from '@/components/Projects';
import Stages from '@/components/Stages';
import Objects from '@/components/Objects';
import Quiz from '@/components/Quiz';
import Reviews from '@/components/Reviews';
import Faq from '@/components/Faq';
import Contacts from '@/components/Contacts';

export default function Home() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <CadCursor />
      <Header />
      <main className="relative">
        <Hero />
        <Stats />
        <Services />
        <Projects />
        <Stages />
        <Objects />
        <Quiz />
        <Reviews />
        <Faq />
      </main>
      <Contacts />
    </>
  );
}
