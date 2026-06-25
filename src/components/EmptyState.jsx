import React from 'react';
import { motion } from 'framer-motion';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-12 text-center w-full"
    >
      <div className="w-24 h-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(255,105,0,0.15)] transform rotate-3">
        <Icon className="w-10 h-10 text-primary drop-shadow-md -rotate-3" />
      </div>
      <h3 className="text-2xl font-black mb-2">{title}</h3>
      <p className="opacity-60 max-w-sm mb-8 font-medium">
        {description}
      </p>
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </motion.div>
  );
}
