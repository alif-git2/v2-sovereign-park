import React from 'react';
import Navbar from '../../component/global/NavBar';
import Footer from '../../component/global/Footer';
import Hero from '../../component/about/Hero';
import Premium from '../../component/about/Premium';
import Wehere from '../../component/about/Wehere';

const About = () => {
    return (
        <div className='w-full' >
            <Navbar />
            <Hero />
            <Premium />
            <Wehere />
            <Footer />
        </div>
    )
}

export default About;