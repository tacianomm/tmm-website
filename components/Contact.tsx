import React, { useEffect } from 'react';
import SectionWrapper from './SectionWrapper';
import { Mail, Phone, MapPin } from 'lucide-react';
import { SOCIALS } from '../constants';

const Contact: React.FC = () => {
  useEffect(() => {
    // Function to inject the Sender.net script
    const initSender = () => {
      (function (s: any, e: Document, n: string, d: string, er: string) {
        s['Sender'] = er;
        s[er] = s[er] || function () {
          (s[er].q = s[er].q || []).push(arguments)
        }, s[er].l = 1 * (new Date() as any);
        var a = e.createElement(n) as HTMLScriptElement,
            m = e.getElementsByTagName(n)[0];
        a.async = true;
        a.src = d;
        if (m && m.parentNode) {
            m.parentNode.insertBefore(a, m)
        }
      })(window, document, 'script', 'https://cdn.sender.net/accounts_resources/universal.js', 'sender');
      
      // Initialize the specific form
      (window as any).sender('135c4561a75487');
    };

    // Use a small timeout to ensure the DOM element with data-sender-form-id is fully rendered by React
    const timer = setTimeout(initSender, 200);

    return () => clearTimeout(timer);
  }, []);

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

            <div className="mt-12">
               <p className="text-sm text-indigo-200 mb-4 uppercase tracking-wider font-semibold">Consulting</p>
               <a className="gumroad-button" href="https://tacianom.gumroad.com/l/product-consulting" data-gumroad-overlay-checkout="true">Buy on</a>
            </div>
          </div>

          <div className="p-10 flex items-center justify-center">
             <div className="w-full">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Send a Message</h3>
                <p className="text-slate-600 mb-6">
                    Enter your email below to get in touch or subscribe to updates.
                </p>
                <div style={{ textAlign: 'left', minHeight: '300px' }} className="sender-form-field" data-sender-form-id="dL9zqg"></div>
             </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Contact;