import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Hero } from '../components/landing/Hero';
import { Features } from '../components/landing/Features';
import { QuotationPreview } from '../components/landing/QuotationPreview';
import { ArchitectureHighlights } from '../components/landing/ArchitectureHighlights';
import { Footer } from '../components/layout/Footer';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-blue-600 selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <QuotationPreview />
        <ArchitectureHighlights />
      </main>
      <Footer />
    </div>
  );
};

