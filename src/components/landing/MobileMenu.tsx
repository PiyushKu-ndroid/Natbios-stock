import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const targetId = href.slice(1);
    onClose();

    if (location.pathname === '/') {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/${href}`);
    }
  };

  return (
    <div
      id="mobile-menu"
      aria-hidden={!isOpen}
      className={`lg:hidden origin-top transition-all duration-300 ease-in-out overflow-y-auto bg-white border-t border-bbc-border ${
        isOpen
          ? 'flex flex-col max-h-[80vh] opacity-100 scale-y-100 px-6 py-6 pointer-events-auto'
          : 'max-h-0 opacity-0 scale-y-0 px-6 py-0 pointer-events-none overflow-hidden border-t-0'
      }`}
    >
      <div className="flex flex-col space-y-4">
        <a
          href="#animals"
          onClick={(e) => handleAnchorClick(e, '#animals')}
          className="text-sm font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black py-2 border-b border-bbc-border transition-colors"
        >
          Animals &amp; Species
        </a>
        <a
          href="#nature"
          onClick={(e) => handleAnchorClick(e, '#nature')}
          className="text-sm font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black py-2 border-b border-bbc-border transition-colors"
        >
          Nature Habitats
        </a>
        <a
          href="#masterplan"
          onClick={(e) => handleAnchorClick(e, '#masterplan')}
          className="text-sm font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black py-2 border-b border-bbc-border transition-colors"
        >
          Master Plan
        </a>
        <a
          href="#expeditions"
          onClick={(e) => handleAnchorClick(e, '#expeditions')}
          className="text-sm font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black py-2 border-b border-bbc-border transition-colors"
        >
          Expeditions
        </a>

        <Link
          to="/articles"
          onClick={onClose}
          className="text-sm font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black py-2 border-b border-bbc-border transition-colors"
        >
          Field Notes
        </Link>
        <Link
          to="/gallery"
          onClick={onClose}
          className="text-sm font-bold uppercase tracking-wider text-bbc-black hover:text-bbc-accentDark py-2 border-b border-bbc-border transition-colors flex items-center justify-between"
        >
          <span>Stock Archive</span>
          <span className="bg-bbc-accent text-black text-[10px] px-2 py-0.5 font-bold uppercase tracking-widest rounded-none">
            4K Vault
          </span>
        </Link>
        <Link
          to="/account"
          onClick={onClose}
          className="text-sm font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black py-2 border-b border-bbc-border transition-colors"
        >
          My Account
        </Link>

        <div className="pt-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-muted mb-3">
            More
          </p>
          <div className="flex flex-col space-y-3 pl-3 border-l-2 border-bbc-border">
            <a
              href="#films"
              onClick={(e) => handleAnchorClick(e, '#films')}
              className="text-xs font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black transition-colors"
            >
              Films &amp; Shows
            </a>
            <a
              href="#shop"
              onClick={(e) => handleAnchorClick(e, '#shop')}
              className="text-xs font-bold uppercase tracking-wider text-bbc-darkGray hover:text-black transition-colors"
            >
              Shop
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
