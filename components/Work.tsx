import React from 'react';
import SectionWrapper from './SectionWrapper';
import { EXPERIENCES } from '../constants';
import { Briefcase, MapPin, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const Work: React.FC = () => {
  return (
    <SectionWrapper id="work">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Professional Experience</h2>
        <p className="mt-4 text-xl text-slate-600 mb-8">A track record of scaling products and leading teams.</p>
        <a className="gumroad-button" href="https://tacianom.gumroad.com/l/product-consulting" data-gumroad-overlay-checkout="true">Buy on</a>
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
    </SectionWrapper>
  );
};

export default Work;