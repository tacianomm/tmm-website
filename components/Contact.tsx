import React from 'react';
import SectionWrapper from './SectionWrapper';
import { Mail, Phone, MapPin } from 'lucide-react';
import { SOCIALS } from '../constants';

const Contact: React.FC = () => {
  return (
    <SectionWrapper id="contact">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-indigo-600 p-10 text-white">
            <h2 className="text-3xl font-bold mb-6">Let's Connect</h2>
            <p className="mb-8 text-indigo-100 leading-relaxed">
              I'm always open to discussing product strategy, AI innovation, or educational opportunities. Feel free to reach out.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-indigo-500 rounded-lg">
                    <Mail size={20} />
                </div>
                <span>tacianomm@gmail.com</span>
              </div>
              <div className="flex items-center gap-4">
                 <div className="p-2 bg-indigo-500 rounded-lg">
                    <Phone size={20} />
                </div>
                <span>(647) 614-4875</span>
              </div>
              <div className="flex items-center gap-4">
                 <div className="p-2 bg-indigo-500 rounded-lg">
                    <MapPin size={20} />
                </div>
                <span>Toronto, ON, Canada</span>
              </div>
            </div>
            
            <div className="mt-12">
               <p className="text-sm text-indigo-200 mb-4 uppercase tracking-wider font-semibold">Social Media</p>
               <div className="flex flex-wrap gap-3">
                 {SOCIALS.map(s => (
                    <a key={s.platform} href={s.url} target="_blank" rel="noreferrer" className="text-white hover:text-indigo-200 transition-colors">
                        {s.platform}
                    </a>
                 ))}
               </div>
            </div>
          </div>

          <div className="p-10 flex items-center justify-center">
             <div className="text-center">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Send me a message</h3>
                <p className="text-slate-600 mb-8">
                    Interested in collaborating or have a question?
                </p>
                <a 
                    href="mailto:tacianomm@gmail.com" 
                    className="inline-block w-full py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
                >
                    Email Me Directly
                </a>
             </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Contact;