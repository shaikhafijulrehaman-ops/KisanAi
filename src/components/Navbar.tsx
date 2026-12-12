import React, { useState, useEffect } from 'react';
import { Sprout, Menu, X, ArrowUpRight, ShoppingBag, Mic } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  onStartFarm?: () => void;
  onTalkClick?: () => void;
  onMyFarmClick?: () => void;
  onFarmStoreClick?: () => void;
  onAuthClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onStartFarm, onTalkClick, onMyFarmClick, onFarmStoreClick, onAuthClick }) => {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Today\'s Plan', href: '#farm-plan' },
    { label: 'Talk to KisanAI', href: '#talk-to-kisanai', action: onTalkClick },
    { label: 'Simulate', href: '#simulator' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-bg-app/90 backdrop-blur-md border-b border-border-subtle py-3 shadow-card'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Brand Logo */}
        <a
          href="#hero"
          className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg p-1"
          aria-label="KisanAI Homepage"
        >
          <div className="w-8 h-8 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center text-brand transition-transform duration-200 group-hover:scale-105">
            <Sprout className="w-4 h-4 text-brand" aria-hidden="true" />
          </div>
          <span className="font-editorial text-2xl font-medium tracking-tight text-text-primary">
            Kisan<span className="text-brand font-semibold">AI</span>
          </span>
        </a>

        {/* Center Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 rounded-full px-4 py-1.5 border border-border-subtle bg-surface-1/70 backdrop-blur-sm" aria-label="Main Navigation">
          {navLinks.map((link) => (
            link.action ? (
              <button
                key={link.label}
                type="button"
                onClick={link.action}
                className="px-3.5 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors duration-150 rounded-full hover:bg-surface-2"
              >
                {link.label}
              </button>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="px-3.5 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors duration-150 rounded-full hover:bg-surface-2"
              >
                {link.label}
              </a>
            )
          ))}
          {onMyFarmClick && (
            <button
              type="button"
              onClick={onMyFarmClick}
              className="px-3.5 py-1.5 text-xs font-semibold text-brand hover:text-brand-hover transition-colors duration-150 rounded-full hover:bg-brand/10 flex items-center gap-1.5"
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>My Farm</span>
            </button>
          )}
          {onFarmStoreClick && (
            <button
              type="button"
              onClick={onFarmStoreClick}
              className="px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors duration-150 rounded-full hover:bg-emerald-500/10 flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>My Store</span>
            </button>
          )}
        </nav>

        {/* Right Actions: Language + Account + CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <LanguageSelector />

          {onAuthClick && (
            <button
              type="button"
              onClick={onAuthClick}
              className="hidden sm:inline-flex items-center px-3 py-2 rounded-full text-xs font-medium border border-border-subtle bg-surface-1 hover:border-brand/40 text-text-secondary hover:text-text-primary transition-colors"
            >
              Account
            </button>
          )}

          {/* Start Your Farm CTA */}
          <button
            type="button"
            onClick={onStartFarm}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98] transition-all duration-150 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span>Start Your Farm</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary border border-border-subtle bg-surface-1"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border-strong bg-surface-1 px-4 py-5 space-y-3 shadow-modal animate-slide-up">
          <nav className="flex flex-col space-y-1.5">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-lg hover:bg-surface-2 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-border-subtle flex flex-col gap-2">
            {onMyFarmClick && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onMyFarmClick();
                }}
                className="w-full py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand/10 border border-brand/30 text-brand text-center flex items-center justify-center gap-2"
              >
                <Sprout className="w-4 h-4" />
                <span>View My Farm</span>
              </button>
            )}
            {onFarmStoreClick && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onFarmStoreClick();
                }}
                className="w-full py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-center flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>My Store</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onStartFarm) onStartFarm();
              }}
              className="w-full py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand text-text-inverse text-center flex items-center justify-center gap-2"
            >
              <span>Start Your Farm</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onTalkClick) onTalkClick();
              }}
              className="w-full py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-border-strong bg-surface-2 text-text-primary text-center flex items-center justify-center gap-2"
            >
              <Mic className="w-4 h-4" />
              <span>Talk to KisanAI</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
