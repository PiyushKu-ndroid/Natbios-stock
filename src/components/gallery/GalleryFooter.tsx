import React from 'react';
import { Link } from 'react-router-dom';

export const GalleryFooter: React.FC = () => {
  return (
    <footer className="bg-bbc-black text-bbc-muted py-9 px-6 text-center text-xs rounded-none border-t border-bbc-darkGray">
      <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-white/75 tracking-wide">
          &copy; {new Date().getFullYear()} Natbios Stock. All rights reserved.
        </p>
        <div className="flex items-center gap-6 text-[11px] font-bold uppercase tracking-[0.12em]">
          <Link to="/" className="text-white/70 hover:text-bbc-accent transition-colors">
            Home
          </Link>
          <Link to="/gallery" className="text-white/70 hover:text-bbc-accent transition-colors">
            Archive
          </Link>
          <Link to="/articles" className="text-white/70 hover:text-bbc-accent transition-colors">
            Field Notes
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default GalleryFooter;
