import React, { useEffect, useState } from 'react';

export const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      className="fixed bottom-6 right-6 z-[90] w-11 h-11 rounded-[6px] bg-bbc-black text-white border border-white/20 hover:bg-bbc-accent hover:text-bbc-black hover:border-bbc-accent shadow-lg flex items-center justify-center transition-colors"
    >
      <i className="fa-solid fa-arrow-up text-sm" aria-hidden="true" />
    </button>
  );
};

export default ScrollToTopButton;
