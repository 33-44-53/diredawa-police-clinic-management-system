import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import bg from "../assets/landing.jpg";
import logo from "../assets/logo.png";
import kedir from "../assets/kedir.jpg";

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const goalRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('opacity-0');
            entry.target.classList.add('opacity-100', 'translate-y-0');
          } else {
            entry.target.classList.remove('opacity-100', 'translate-y-0');
            entry.target.classList.add('opacity-0');
          }
        });
      },
      { threshold: 0.1 }
    );

    [heroRef, photoRef, goalRef, footerRef].forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      {/* Navigation Bar */}
      <nav className="relative z-20 flex justify-between items-center px-8 py-4 bg-opacity-70 backdrop-blur-md bg-blue-950/30 shadow-md">
        {/* Logo Section */}
        <div className="flex items-center space-x-3">
          <img
            src={logo}
            alt="Clinic Logo"
            className="w-14 h-14 rounded-full animate-bounce"
            style={{ animationDuration: '2s' }}
          />
          <span className="text-2xl font-semibold text-yellow-400">
            Diredawa Police Clinic
          </span>
        </div>

        {/* Navigation Links */}
        <div className="flex space-x-6 text-white font-medium text-lg">
          <button
            onClick={() => navigate("/login")}
            className="bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105 flex items-center gap-2"
          >
            <span className="text-xl">👤</span>
            Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div ref={heroRef} className="relative z-10 flex flex-col justify-center items-center text-center text-white px-6 mt-20 opacity-0 translate-y-8 transition-all duration-1000">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200" style={{ fontFamily: 'Georgia, serif' }}>
          Diredawa Police Clinic Management System
        </h1>
        <p className="text-2xl md:text-3xl mb-8 opacity-95 text-center max-w-3xl leading-relaxed" style={{ fontFamily: 'Georgia, serif' }}>
          Welcome to our comprehensive clinic management platform — where care
          meets technology, and every detail works to make healthcare smoother,
          smarter, and more connected for everyone.
        </p>
        
      </div>

      {/* Photo Gallery Section */}
      <div ref={photoRef} className="relative z-10 px-8 mt-16 mb-10 opacity-0 translate-y-8 transition-all duration-1000">
        <h2 className="text-4xl font-bold text-center text-yellow-400 mb-10" style={{ fontFamily: 'Georgia, serif' }}>
          Our City Administration
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Circular Logo Image */}
          <div className="flex items-center justify-center">
            <div className="w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-to-br from-blue-500 to-yellow-500 shadow-2xl flex items-center justify-center overflow-hidden">
              <img src={logo} alt="Clinic Logo" className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Photo 1 */}
          <div className="bg-white/90 rounded-xl shadow-2xl overflow-hidden transform hover:scale-105 transition-transform duration-300">
            <img src={kedir} alt="Clinic" className="w-full object-cover" style={{ height: '32rem' }} />
            <div className="p-4 text-center">
              <h3 className="text-lg font-semibold text-gray-800" style={{ fontFamily: 'Georgia, serif' }}>Mayor Mr Kedir Jawhar</h3>
            </div>
          </div>


        </div>
      </div>

      {/* Goal and Vision Cards */}
      <div ref={goalRef} className="relative z-10 px-8 mt-10 mb-20 opacity-0 translate-y-8 transition-all duration-1000">
        <h2 className="text-4xl font-bold text-center text-yellow-400 mb-10" style={{ fontFamily: 'Georgia, serif' }}>
          Our Clinic Goal and Vision
        </h2>
        <div className="flex flex-col md:flex-row gap-8">
        {/* Goal Card */}
        <div className="flex-1 bg-gradient-to-br from-blue-900 via-blue-700 to-yellow-500 backdrop-blur-md rounded-2xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-300">
          <h2 className="text-3xl font-bold text-white mb-6" style={{ fontFamily: 'Georgia, serif' }}>
            Our Goals
          </h2>
          <ul className="space-y-3 text-lg text-white">
            <li>• Streamline medical record management with secure digital tools.</li>
            <li>• Reduce patient wait times through efficient scheduling systems.</li>
            <li>• Enhance coordination between doctors, nurses, and administrators.</li>
            <li>• Improve data accuracy and reporting for better decision-making.</li>
          </ul>
        </div>

        {/* Vision Card */}
        <div className="flex-1 bg-gradient-to-br from-yellow-500 via-yellow-600 to-blue-900 backdrop-blur-md rounded-2xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-300">
          <h2 className="text-3xl font-bold text-white mb-6" style={{ fontFamily: 'Georgia, serif' }}>Our Vision</h2>
          <ul className="space-y-3 text-lg text-white">
            <li>• To become a model of digital transformation in healthcare.</li>
            <li>• To ensure accessible and transparent patient care for all.</li>
            <li>• To create a clinic environment where technology empowers healing.</li>
            <li>• To inspire other institutions through innovation and reliability.</li>
          </ul>
        </div>
        </div>
      </div>

      {/* Footer */}
      <footer ref={footerRef} className="relative z-10 mt-auto bg-gradient-to-r from-blue-900 via-blue-700 to-yellow-500 text-white py-12 text-lg opacity-0 translate-y-8 transition-all duration-1000">
        <div className="container mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Georgia, serif' }}>Our Pages</h3>
              <ul className="space-y-2">
                <li><a href="https://web.facebook.com/p/Dire-police-%E1%8B%B5%E1%88%AC-%E1%8D%96%E1%88%8A%E1%88%B5-100071007202116/?_rdc=1&_rdr" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-300 transition">Facebook Page</a></li>
                <li><a href="https://diredawa.gov.et/" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-300 transition">City Administration</a></li>
                <li><a href="https://www.moh.gov.et/en/Diredawa_Regional_Health_Bureau?language_content_entity=en" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-300 transition">Diredawa Health Bureau</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Georgia, serif' }}>Contact</h3>
              <ul className="space-y-2">
                <li>Phone: 025 111 2501</li>
                <li>Email: info@diredawapolice.gov.et</li>
                <li>Address: Diredawa, Ethiopia</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/30 pt-6 text-center">
            <p className="text-xl">&copy; 2025 Diredawa Police Clinic. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
