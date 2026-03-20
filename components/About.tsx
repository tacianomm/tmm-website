import React from 'react';
import SectionWrapper from './SectionWrapper';
import { SOCIALS } from '../constants';
import { Linkedin, Facebook, Instagram, Youtube, Book, Heart, Bike, Baby } from 'lucide-react';

const About: React.FC = () => {
  const getIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'linkedin': return <Linkedin className="w-6 h-6" />;
      case 'facebook': return <Facebook className="w-6 h-6" />;
      case 'instagram': return <Instagram className="w-6 h-6" />;
      case 'youtube': return <Youtube className="w-6 h-6" />;
      case 'goodreads': return <Book className="w-6 h-6" />;
      default: return <Book className="w-6 h-6" />;
    }
  };

  return (
    <SectionWrapper id="about">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="relative">
            {/* Using a placeholder as no personal image provided in prompt, but designed to hold one */}
           <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl bg-slate-200 relative group">
              <img 
                src="https://picsum.photos/800/1000?random=10" 
                alt="Taciano Profile" 
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
              <div className="absolute bottom-6 left-6 text-white">
                <p className="font-bold text-lg">Toronto, ON</p>
                <p className="text-slate-200">Based in Canada</p>
              </div>
           </div>
        </div>

        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">About Me</h2>
          
          <div className="prose prose-lg text-slate-600 space-y-6">
            <p>
              I am a passionate Product Manager and Educator with extensive international experience launching and scaling SaaS products. My journey has taken me from software engineering to co-founding a startup, and now leading AI initiatives for major enterprises.
            </p>
            <p>
              On a personal note, I am happily married and recently embraced the adventure of fatherhood with a lovely baby. Family is my cornerstone, and balancing a high-paced career with being a present husband and father is my proudest achievement.
            </p>
            <p>
              I have a deep love for teaching. Whether it's mentoring my teams or my role as a Guest Professor at George Brown College, I find immense joy in helping others grow and navigate the complex world of Digital Product Management.
            </p>
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Heart className="text-rose-500" /> Hobbies & Interests
            </h3>
            <div className="flex flex-wrap gap-3">
              {['Volunteering', 'Climbing', 'Slacklining', 'Mountain Biking', 'Psychology', 'Entrepreneurship'].map((hobby) => (
                <span key={hobby} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">
                  {hobby}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-8 items-start sm:items-center justify-between">
             <div>
               <h3 className="text-xl font-semibold text-slate-900 mb-4">Connect on Social Media</h3>
               <div className="flex gap-4">
                  {SOCIALS.map((social) => (
                    <a 
                      key={social.platform}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 bg-white border border-slate-200 rounded-full text-slate-600 hover:text-indigo-600 hover:border-indigo-600 hover:shadow-md transition-all"
                      title={social.platform}
                    >
                      {getIcon(social.platform)}
                    </a>
                  ))}
               </div>
             </div>
             <div className="pt-2 sm:pt-8">
               <a className="gumroad-button" href="https://tacianom.gumroad.com/l/product-consulting" data-gumroad-overlay-checkout="true">Buy on</a>
             </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default About;