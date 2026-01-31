import React from 'react';
import SectionWrapper from './SectionWrapper';
import { TIMELINE_DATA } from '../constants';
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, Code } from 'lucide-react';

const Timeline: React.FC = () => {
  const getIcon = (type: string) => {
    if (type === 'work') return <Briefcase size={16} className="text-white" />;
    if (type === 'education') return <GraduationCap size={16} className="text-white" />;
    return <Code size={16} className="text-white" />;
  };

  const getColor = (type: string) => {
    if (type === 'work') return 'bg-indigo-600';
    if (type === 'education') return 'bg-emerald-500';
    return 'bg-amber-500';
  };

  return (
    <SectionWrapper id="timeline">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Career Timeline</h2>
        <p className="mt-4 text-xl text-slate-600">A visual journey through my professional and academic life.</p>
        <div className="mt-6 flex justify-center gap-4 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-indigo-600"></span> Work</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span> Projects</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Education</span>
        </div>
      </div>

      <div className="relative container mx-auto px-4">
        {/* Vertical Line */}
        <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-slate-200 hidden md:block"></div>

        <div className="space-y-12 md:space-y-24">
          {TIMELINE_DATA.map((item, index) => {
             const isEven = index % 2 === 0;
             return (
               <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className={`relative flex items-center md:justify-between ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} flex-col`}
               >
                 {/* Empty space for the other side */}
                 <div className="hidden md:block md:w-5/12"></div>

                 {/* Center Dot */}
                 <div className={`${getColor(item.type)} absolute left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full border-4 border-white shadow-lg z-10 hidden md:flex items-center justify-center`}>
                    {getIcon(item.type)}
                 </div>

                 {/* Content Card */}
                 <div className="w-full md:w-5/12">
                    <div className={`bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative hover:shadow-lg transition-all duration-300 ${isEven ? 'text-left' : 'text-left md:text-right'}`}>
                        {/* Mobile Icon (visible only on small screens) */}
                        <div className={`md:hidden absolute -top-4 left-4 w-8 h-8 rounded-full flex items-center justify-center ${getColor(item.type)}`}>
                             {getIcon(item.type)}
                        </div>
                        
                        <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold mb-2">
                            {item.year}
                        </span>
                        <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                        <p className="text-indigo-600 font-medium">{item.subtitle}</p>
                    </div>
                 </div>
               </motion.div>
             );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Timeline;