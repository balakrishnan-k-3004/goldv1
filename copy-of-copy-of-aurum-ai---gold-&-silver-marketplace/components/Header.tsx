
import React, { useState, useRef, useEffect } from 'react';
import type { View } from '../types';
import WhatsAppIcon from './icons/WhatsAppIcon';
import GlobeIcon from './icons/GlobeIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import { useLocale } from '../hooks/useLocale';

interface HeaderProps {
  currentView: View;
  navigate: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, navigate }) => {
  const { locale, setLocale, t } = useLocale();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: View; label: string }[] = [
    { id: 'seller', label: t('sellYourJewelry') },
    { id: 'buyer', label: t('marketplace') },
    { id: 'admin', label: t('adminLogin') },
  ];

  return (
    <header className="bg-brand-purple shadow-lg sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-brand-gold">Aurum AI</h1>
          </div>
          <div className="flex items-center">
            <nav className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.id)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                      currentView === item.id
                        ? 'bg-brand-gold text-brand-dark'
                        : 'text-brand-silver-light hover:bg-brand-dark hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </nav>
            <div className="ml-6 flex items-center gap-4">
              <div ref={langRef} className="relative">
                <button
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="flex items-center gap-2 text-sm text-brand-silver-light hover:text-white transition p-2 rounded-md hover:bg-brand-dark"
                  aria-label={t('language')}
                >
                  <GlobeIcon className="h-5 w-5" />
                  <span>{t('currentLanguage')}</span>
                  <ChevronDownIcon className={`h-4 w-4 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
                </button>
                {isLangOpen && (
                  <div className="absolute right-0 mt-2 w-36 rounded-md shadow-lg bg-brand-purple ring-1 ring-brand-gold-dark focus:outline-none z-20">
                    <div className="py-1">
                      <button
                        onClick={() => { setLocale('en'); setIsLangOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-brand-silver-light hover:bg-brand-dark flex items-center gap-2"
                      >
                        {t('english')}
                      </button>
                      <button
                        onClick={() => { setLocale('ta'); setIsLangOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-brand-silver-light hover:bg-brand-dark flex items-center gap-2"
                      >
                        {t('tamil')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <a
                href="https://wa.me/8056205305"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-full transition-colors duration-300 shadow-lg"
                aria-label="Contact us on WhatsApp"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span className="hidden sm:inline">{t('contactUs')}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
