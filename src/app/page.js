import Navbar from "./frontend/component/global/NavBar";
import Footer from "./frontend/component/global/Footer";
import Hero from "./frontend/component/home/Hero";
import "./globals.css";
import BICT from "./frontend/component/home/BICT";
import About from "./frontend/component/home/About";
import Service from "./frontend/component/global/Service";
import BeforeBooking from "./frontend/component/home/BeforeBooking";
import FAQ from "./frontend/component/home/FAQ";
import Testimonials from "./frontend/component/home/Testimonials";

// main pages //
export default function Home() {
  return (
    <div className="bg-white">
      <Navbar />
      <Hero />
      <BICT />
      <Testimonials />
      <About />
      <Service />
      <BeforeBooking />
      <FAQ />
      <Footer />
    </div>
  )
}
