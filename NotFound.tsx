import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Home, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export const NotFound: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto space-y-6"
      >
        <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto border border-slate-100 dark:border-slate-800 shadow-inner">
          <UtensilsCrossed className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-primary-green font-extrabold text-[10px] uppercase tracking-widest bg-primary-green/15 px-3 py-1.5 rounded-full inline-block">
            Deviation 404
          </span>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 dark:text-white tracking-tight">
            Gastronomic Path Mislaid
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
            The page recipe you are seeking doesn't exist in our digital directories. It may have been renamed or retired.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center text-xs">
          <Link
            to="/"
            className="px-5 py-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-200 hover:bg-slate-800 font-bold flex items-center justify-center space-x-1.5 transition-all shadow-md"
          >
            <Home className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>
          <Link
            to="/menu"
            className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 font-bold hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-center space-x-1"
          >
            <span>Launch Digital Menu</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
