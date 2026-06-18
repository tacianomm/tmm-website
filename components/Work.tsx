import React, { useState } from 'react';
import SectionWrapper from './SectionWrapper';
import { EXPERIENCES } from '../constants';
import { Briefcase, MapPin, Calendar, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Work: React.FC = () => {
  const [isKofiOpen, setIsKofiOpen] = useState(false);

  return (
    <SectionWrapper id="work">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Professional Experience</h2>
        <p className="mt-4 text-xl text-slate-600 mb-8">A track record of scaling products and leading teams.</p>
        <div className="flex justify-center mb-8">
          <button
            onClick={() => setIsKofiOpen(true)}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-white font-medium hover:opacity-90 shadow-sm transition-opacity"
            style={{ backgroundColor: '#00b9fe' }}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.034-3.954-.709-.965-1.041-2.7-.091-3.71.951-1.01 3.005-1.086 4.363.407 0 0 1.565-1.782 3.468-.963 1.904.82 1.832 3.011.723 4.311zm6.173.478c-.928.116-1.682.028-1.682.028V7.284h1.77s1.971.551 1.971 2.638c0 1.913-.985 2.667-2.059 3.015z"/>
            </svg>
            Support me
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {EXPERIENCES.map((exp, index) => (
          <motion.div 
            key={exp.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-lg transition-shadow duration-300"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">{exp.role}</h3>
                <h4 className="text-xl text-indigo-600 font-medium">{exp.company}</h4>
              </div>
              <div className="mt-2 md:mt-0 flex flex-col items-start md:items-end text-sm text-slate-500">
                <span className="flex items-center gap-1"><Calendar size={14} /> {exp.period}</span>
                <span className="flex items-center gap-1 mt-1"><MapPin size={14} /> {exp.location}</span>
              </div>
            </div>
            <ul className="space-y-2 mt-4">
              {exp.description.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-700">
                  <span className="mt-2 w-1.5 h-1.5 bg-indigo-400 rounded-full flex-shrink-0"></span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isKofiOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsKofiOpen(false)}>
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative flex flex-col h-[750px] max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-white z-10">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <svg className="w-5 h-5 text-[#00b9fe]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.034-3.954-.709-.965-1.041-2.7-.091-3.71.951-1.01 3.005-1.086 4.363.407 0 0 1.565-1.782 3.468-.963 1.904.82 1.832 3.011.723 4.311zm6.173.478c-.928.116-1.682.028-1.682.028V7.284h1.77s1.971.551 1.971 2.638c0 1.913-.985 2.667-2.059 3.015z"/>
                  </svg>
                  Support Taciano
                </h3>
                <button onClick={() => setIsKofiOpen(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                  <X size={18} />
                </button>
              </div>
              <div className="flex-grow overflow-hidden relative">
                <iframe
                  src="https://ko-fi.com/tacianomoraes/?hidefeed=true&widget=true&embed=true"
                  style={{ border: 'none', width: '100%', height: '100%', background: '#f9f9f9' }}
                  title="tacianomoraes"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
};

export default Work;