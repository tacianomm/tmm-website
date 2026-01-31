import React from 'react';
import SectionWrapper from './SectionWrapper';
import { EDUCATION, CERTIFICATIONS, SKILLS } from '../constants';
import { GraduationCap, Award, Cpu } from 'lucide-react';

const Education: React.FC = () => {
  return (
    <SectionWrapper id="education">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Academic Column */}
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
            <GraduationCap className="text-indigo-600" size={32} /> Academic
          </h2>
          <div className="space-y-8 relative border-l-2 border-slate-200 ml-3 pl-8 pb-4">
            {EDUCATION.map((edu) => (
              <div key={edu.id} className="relative">
                <span className="absolute -left-[41px] top-1 h-5 w-5 rounded-full border-4 border-white bg-indigo-600 ring-2 ring-indigo-100"></span>
                <h3 className="text-xl font-bold text-slate-900">{edu.degree}</h3>
                <p className="text-lg text-indigo-600">{edu.institution}</p>
                <div className="flex justify-between text-slate-500 mt-1 text-sm font-medium">
                    <span>{edu.year}</span>
                    <span>{edu.details}</span>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-3xl font-bold text-slate-900 mt-16 mb-8 flex items-center gap-3">
            <Award className="text-indigo-600" size={32} /> Training & Certifications
          </h2>
           <div className="space-y-6">
            {CERTIFICATIONS.map((cert) => (
              <div key={cert.id} className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:border-indigo-200 transition-colors">
                 <h3 className="font-bold text-slate-900">{cert.degree}</h3>
                 <div className="flex justify-between text-slate-500 mt-1 text-sm">
                    <span>{cert.institution}</span>
                    <span>{cert.year}</span>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Column */}
        <div>
           <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
            <Cpu className="text-indigo-600" size={32} /> Skills & Expertise
          </h2>
          <div className="space-y-8">
            {SKILLS.map((category) => (
                <div key={category.category} className="bg-slate-50 p-6 rounded-2xl">
                    <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">{category.category}</h3>
                    <div className="flex flex-wrap gap-2">
                        {category.skills.map((skill) => (
                            <span key={skill} className="bg-white text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm border border-slate-200">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Education;