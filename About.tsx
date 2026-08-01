import React from 'react';
import { ShieldCheck, Leaf, Heart, Award, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export const About: React.FC = () => {
  const coreValues = [
    {
      title: 'Sourcing Integrity',
      description: 'We audit every supplier to ensure 100% organic, non-GMO, and humanely handled raw goods.',
      icon: <Leaf className="w-6 h-6 text-emerald-500" />
    },
    {
      title: 'Culinary Innovation',
      description: 'Our kitchens balance classical techniques with modern multi-sensory food designs.',
      icon: <Award className="w-6 h-6 text-primary-blue" />
    },
    {
      title: 'Guest Connection',
      description: 'We believe hospitality is an interactive, warm relationship, not a transactional service.',
      icon: <Heart className="w-6 h-6 text-rose-500" />
    },
    {
      title: 'Environmental Stewardship',
      description: 'We maintain zero single-use plastics and compost 100% of organic material outputs.',
      icon: <ShieldCheck className="w-6 h-6 text-primary-green" />
    }
  ];

  const milestones = [
    { year: '2016', title: 'The Blueprint', desc: 'Cafe Lina was founded in London with a compact 10-table layout.' },
    { year: '2019', title: 'Sourcing Guarantee', desc: 'Achieved 100% direct-contract organic supplier agreements.' },
    { year: '2022', title: 'Top London Culinary Award', desc: 'Decorated as London’s Green Fine Dining venue of the year.' },
    { year: '2026', title: 'Boutique Expansion', desc: 'Upgraded flagship dining spaces and launched private wine chambers.' }
  ];

  const partners = [
    { name: 'Valley Organic Orchards', role: 'Fruit & Heirloom Greens' },
    { name: 'Sea Bounty Fishery', role: 'Ethical Wild Catch' },
    { name: 'Cotswolds Dairy Co.', role: 'Grass-fed Butter & Cheeses' },
    { name: 'Antigua Fair Farms', role: 'Single-origin Coffee & Spices' }
  ];

  return (
    <div className="pb-20 space-y-24">
      {/* Page Header */}
      <section className="bg-slate-50 dark:bg-slate-900/30 py-16 border-b border-slate-100 dark:border-slate-800 text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          <span className="text-primary-green font-extrabold text-xs uppercase tracking-widest bg-primary-green/15 px-3 py-1.5 rounded-full">
            Our Narrative
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            The Philosophy of Cafe Lina
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Crafting sustainable dining memories through uncompromising farm-to-table ethics and classical culinary refinement.
          </p>
        </div>
      </section>

      {/* Main Philosophy & Sourcing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white leading-tight">
              An Unwavering Pursuit of Culinary Purity
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
              At Cafe Lina, our narrative is anchored in passion and warmth. We believe that fine dining and artisan coffee should be healthy, visually stunning, and ethically responsible. This conviction guides every operational choice, from our custom espresso extractions to our organic sourdough baking.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
              Every crop, cut of protein, and herb is individually tracked. Our head chefs visit local farms on a weekly basis to check on harvest quality, and we prioritize heritage crops that preserve regional biological diversity.
            </p>
            
            <div className="pt-2">
              <Link
                to="/menu"
                className="inline-flex items-center space-x-1.5 px-6 py-3 rounded-xl bg-primary-green text-white font-bold text-sm shadow-md shadow-primary-green/10"
              >
                <span>Explore the Harvest Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=800" 
              alt="Farm Fresh organic ingredients" 
              className="rounded-3xl shadow-xl w-full h-96 object-cover"
            />
            {/* Absolute badge floating */}
            <div className="absolute -bottom-6 -left-6 bg-slate-950 text-white p-6 rounded-2xl shadow-xl max-w-xs border border-white/10 hidden sm:block">
              <div className="flex items-center space-x-2 text-primary-green font-display font-bold text-sm">
                <Leaf className="w-4 h-4" />
                <span>100% Certified Organic</span>
              </div>
              <p className="text-xs text-slate-300 pt-1 leading-relaxed">
                We are accredited by regional agricultural organizations for maintaining zero chemical fertilizers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-slate-50 dark:bg-slate-900/40 py-20 px-4 sm:px-6 lg:px-8 border-t border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Our Foundational Pillars</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              These principles guide our hiring, menu creation, and community partnerships every single day.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {coreValues.map((val) => (
              <div 
                key={val.title}
                className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center mb-4 shadow-inner">
                  {val.icon}
                </div>
                <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-base mb-2">
                  {val.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Historical Milestones */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">The Timeline of Care</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            How a tiny neighborhood diner transformed into one of London’s most beloved organic establishments.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {milestones.map((mile, idx) => (
            <div 
              key={mile.year}
              className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 relative"
            >
              <span className="font-display font-black text-4xl text-primary-green/20 dark:text-primary-green/10 absolute top-4 right-4 leading-none">
                {mile.year}
              </span>
              <div className="space-y-2 mt-4">
                <span className="text-primary-green font-display font-extrabold text-sm block">Year {mile.year}</span>
                <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">{mile.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">{mile.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sourcing Partners */}
      <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 rounded-3xl max-w-7xl mx-auto shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-green/5 rounded-full blur-3xl" />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-4">
            <span className="text-primary-green font-extrabold text-xs uppercase tracking-widest bg-primary-green/20 px-3 py-1.5 rounded-full">
              Sourcing Networks
            </span>
            <h2 className="font-display text-3xl font-extrabold">Our Trusted Farm Alliances</h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We do not hide our ingredients behind culinary mysteries. Here are our premier agricultural partners who harvest, gather, and catch the resources that land on your table.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {partners.map((p) => (
              <div 
                key={p.name}
                className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/50 flex items-start space-x-3"
              >
                <CheckCircle className="w-5 h-5 text-primary-green shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-sm">{p.name}</h4>
                  <p className="text-xs text-slate-400 pt-0.5">{p.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
