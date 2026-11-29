import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: 'div' | 'section';
  id?: string;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  delay = 0,
  y = 24,
  as = 'div',
  id,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    if (as === 'section') {
      return (
        <section id={id} className={className}>
          {children}
        </section>
      );
    }
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  const MotionTag = as === 'section' ? motion.section : motion.div;

  return (
    <MotionTag
      id={id}
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.165, 0.84, 0.44, 1],
      }}
    >
      {children}
    </MotionTag>
  );
};

export default RevealSection;
