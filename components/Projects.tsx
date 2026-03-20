import React from 'react';
import SectionWrapper from './SectionWrapper';
import { PROJECTS } from '../constants';
import { motion } from 'framer-motion';

const Projects: React.FC = () => {
  return (
    <SectionWrapper id="projects">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Featured Projects</h2>
        <p className="mt-4 text-xl text-slate-600 mb-8">Innovation, Research, and Development.</p>
        <a className="gumroad-button" href="https://tacianom.gumroad.com/l/product-consulting" data-gumroad-overlay-checkout="true">Buy on</a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {PROJECTS.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300 flex flex-col h-full"
          >
            <div className="h-48 overflow-hidden">
                <img 
                    src={project.image} 
                    alt={project.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
            </div>
            <div className="p-6 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                 <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{project.title}</h3>
                 <span className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded text-slate-500">{project.period}</span>
              </div>
              <p className="text-sm font-medium text-slate-500 mb-4">{project.association}</p>
              
              <ul className="space-y-1 mb-6 flex-grow">
                {project.description.map((desc, i) => (
                    <li key={i} className="text-slate-700 text-sm leading-relaxed">• {desc}</li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 mt-auto">
                {project.skills.map(skill => (
                    <span key={skill} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded">
                        {skill}
                    </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
};

export default Projects;