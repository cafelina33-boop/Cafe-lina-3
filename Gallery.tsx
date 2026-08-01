import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GalleryItem } from '../types';
import { X, ZoomIn, Eye, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Gallery: React.FC = () => {
  const { gallery } = useApp();
  const [activeTab, setActiveTab] = useState<'All' | 'Interiors' | 'Dishes' | 'Events' | 'Chef'>('All');
  const [lightboxImage, setLightboxImage] = useState<GalleryItem | null>(null);

  const tabs = ['All', 'Interiors', 'Dishes', 'Events', 'Chef'] as const;

  const filteredGallery = gallery.filter(item => {
    if (activeTab === 'All') return true;
    return item.category === activeTab;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header Panel */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-primary-green font-extrabold text-xs uppercase tracking-widest bg-primary-green/15 px-3 py-1.5 rounded-full inline-flex items-center space-x-1.5">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Care Land Visuals</span>
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Our Interactive Gallery
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
          Sift through our digital portfolio of bespoke dining interiors, fine private wine cellars, organic plating workshops, and master chef teams.
        </p>
      </div>

      {/* Tabs Filter */}
      <div className="flex justify-center overflow-x-auto pb-2 space-x-2 sm:space-x-3">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2.5 px-5 rounded-xl font-bold text-xs sm:text-sm transition-all shrink-0 border cursor-pointer ${
              activeTab === tab
                ? 'bg-primary-green border-primary-green text-white shadow-md shadow-primary-green/10'
                : 'bg-white dark:bg-slate-800 border-slate-200/60 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Image Grid */}
      <motion.div 
        layout 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredGallery.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              onClick={() => setLightboxImage(item)}
              className="group relative h-72 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700/60 cursor-pointer bg-slate-50"
            >
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              
              {/* Overlay on Hover */}
              <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-6">
                <div className="flex justify-end">
                  <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                    <Eye className="w-5 h-5" />
                  </div>
                </div>
                
                <div>
                  <span className="text-primary-green font-display font-black text-[10px] uppercase tracking-widest bg-primary-green/10 px-2.5 py-1 rounded-md border border-primary-green/20">
                    {item.category}
                  </span>
                  <h3 className="font-display font-bold text-white text-base mt-2 group-hover:translate-y-0 translate-y-2 transition-transform duration-300">
                    {item.title}
                  </h3>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxImage(null)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
            />

            {/* Content Container */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-w-4xl w-full bg-slate-900/60 rounded-3xl overflow-hidden shadow-2xl border border-white/10 z-10 p-2 text-center"
            >
              {/* Close Button */}
              <button
                onClick={() => setLightboxImage(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-950/80 text-white flex items-center justify-center shadow-md z-20 hover:scale-110 active:scale-95 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="h-[60vh] w-full rounded-2xl overflow-hidden">
                <img 
                  src={lightboxImage.image} 
                  alt={lightboxImage.title} 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Title panel */}
              <div className="p-4 space-y-1">
                <span className="text-primary-green font-display font-black text-xs uppercase tracking-widest">
                  {lightboxImage.category}
                </span>
                <h3 className="font-display font-bold text-white text-lg sm:text-xl">
                  {lightboxImage.title}
                </h3>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
