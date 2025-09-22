
import React from 'react';
import { View } from '../types';
import AurumAILogo from './icons/AurumAILogo';
import { useLocale } from '../hooks/useLocale';

interface FooterProps {
  navigate: (view: View) => void;
}

const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { t } = useLocale();

  return (
    <footer className="bg-brand-purple border-t border-brand-gold-dark mt-auto py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="md:flex md:justify-between">
          <div className="mb-6 md:mb-0">
            <div className="flex items-center">
              <AurumAILogo className="h-10 w-10 mr-3" />
              <span className="self-center text-2xl font-semibold whitespace-nowrap text-brand-gold">Aurum AI</span>
            </div>
            <p className="mt-2 text-sm text-brand-silver-dark max-w-xs">
              A sophisticated marketplace for buying and selling old gold and silver.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:gap-6">
            <div>
              <h2 className="mb-6 text-sm font-semibold text-brand-silver-light uppercase">Resources</h2>
              <ul className="text-brand-silver-dark">
                <li className="mb-4">
                  <button onClick={() => navigate('seller')} className="hover:underline">Sell Gold/Silver</button>
                </li>
                <li>
                  <button onClick={() => navigate('buyer')} className="hover:underline">Marketplace</button>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="mb-6 text-sm font-semibold text-brand-silver-light uppercase">Legal</h2>
              <ul className="text-brand-silver-dark">
                <li className="mb-4">
                  <button onClick={() => navigate('privacy')} className="hover:underline">Privacy Policy</button>
                </li>
                <li>
                  <button onClick={() => navigate('terms')} className="hover:underline">Terms of Use</button>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <hr className="my-6 border-gray-700 sm:mx-auto lg:my-8" />
        <div className="text-center text-sm text-brand-silver-dark">
          © {new Date().getFullYear()} Aurum AI™. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
