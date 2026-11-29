import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FOOTER_COLUMNS } from '../../data/landingData';

export const LandingFooter: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    if (location.pathname === '/') {
      const target = document.getElementById(href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/${href}`);
    }
  };

  return (
    <footer id="contact" className="bg-white pt-16 pb-8 border-t border-bbc-border">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-bbc-border">
        <div>
          <Link
            to="/"
            aria-label="NATBIOS Home"
            className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
          >
            <span
              role="img"
              aria-label="NATBIOS"
              className="block h-8 md:h-10 w-32 md:w-40 bg-[#3d8350]"
              style={{
                WebkitMaskImage: "url('/asset/natbioslogog.png')",
                maskImage: "url('/asset/natbioslogog.png')",
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'left center',
                maskPosition: 'left center',
              }}
            />
          </Link>
          <ul className="space-y-2 text-sm text-bbc-muted">
            <li>Patna, Bihar, India</li>
            <li>
              <a href="tel:+919122936508" className="hover:text-bbc-black transition-colors">
                +91 91229 36508
              </a>
            </li>
            <li>
              <a
                href="mailto:natbiosproductions@gmail.com"
                className="hover:text-bbc-black transition-colors"
              >
                natbiosproductions@gmail.com
              </a>
            </li>
          </ul>
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-bbc-black mb-4">
              {col.title}
            </h3>
            <ul className="space-y-2.5 text-sm text-bbc-muted">
              {col.links.map((link) => {
                const isExternal = link.href.startsWith('http');
                return (
                  <li key={link.label}>
                    {isExternal ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 hover:text-bbc-black transition-colors"
                      >
                        {link.iconClass && <i className={`${link.iconClass} w-4`} aria-hidden="true" />}
                        <span>{link.label}</span>
                      </a>
                    ) : (
                      <a
                        href={location.pathname === '/' ? link.href : `/${link.href}`}
                        onClick={(e) => handleAnchor(e, link.href)}
                        className="inline-flex items-center gap-2 hover:text-bbc-black transition-colors"
                      >
                        {link.iconClass && <i className={`${link.iconClass} w-4`} aria-hidden="true" />}
                        <span>{link.label}</span>
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-bbc-muted">
        <p className="font-serif italic text-bbc-darkGray max-w-xl">
          &ldquo;To stop the destruction of the very place that gives us life, we must give more
          than we take.&rdquo;
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="#contact"
            onClick={(e) => handleAnchor(e, '#contact')}
            className="hover:text-bbc-black transition-colors"
          >
            Terms &amp; Conditions
          </a>
          <a
            href="#contact"
            onClick={(e) => handleAnchor(e, '#contact')}
            className="hover:text-bbc-black transition-colors"
          >
            Privacy Policy
          </a>
          <span>&copy; 2026 NATBIOS PRODUCTIONS PVT LTD.</span>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
