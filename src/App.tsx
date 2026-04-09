import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import Stats from './components/Stats/Stats';
import Areas from './components/Areas/Areas';
import WhyUs from './components/WhyUs/WhyUs';
import HowItWorks from './components/HowItWorks/HowItWorks';
import Testimonials from './components/Testimonials/Testimonials';
import Contact from './components/Contact/Contact';
import FAQ from './components/FAQ/FAQ';
import FinalCTA from './components/FinalCTA/FinalCTA';
import Footer from './components/Footer/Footer';
import WhatsApp from './components/WhatsApp/WhatsApp';
import Loading from './components/Loading/Loading';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence>{isLoading && <Loading />}</AnimatePresence>

      {!isLoading && (
        <main>
          <Navbar />
          <Hero />
          <Stats />
          <Areas />
          <WhyUs />
          <HowItWorks />
          <Testimonials />
          <Contact />
          <FAQ />
          <FinalCTA />
          <Footer />
          <WhatsApp />
        </main>
      )}
    </>
  );
}
