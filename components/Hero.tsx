import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero: React.FC = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-50 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-indigo-200 rounded-full blur-3xl filter mix-blend-multiply animate-blob"></div>
        <div className="absolute top-40 -left-20 w-96 h-96 bg-purple-200 rounded-full blur-3xl filter mix-blend-multiply animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 left-1/2 w-96 h-96 bg-pink-200 rounded-full blur-3xl filter mix-blend-multiply animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="block text-indigo-600 font-semibold tracking-wide uppercase text-sm mb-4">
            Product Leader & AI Specialist
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 tracking-tight">
            Taciano Messias Moraes
          </h1>
          <p className="mt-4 text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Helping companies build and scale AI-powered SaaS products. 
            Bridging the gap between technology, business strategy, and user experience.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
             <Link
              to="/work"
              className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg transition-all shadow-lg hover:shadow-indigo-500/30"
            >
              View Work
              <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-8 py-3 border border-slate-300 text-base font-medium rounded-full text-slate-700 bg-white hover:bg-slate-50 md:py-4 md:text-lg transition-all shadow-sm hover:shadow-md"
            >
              Contact Me
            </Link>
            <a className="gumroad-button" href="https://tacianom.gumroad.com/l/product-consulting" data-gumroad-overlay-checkout="true">Buy on</a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero;