import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WhatsAppButton: React.FC = () => {
  const { lang, settings } = useApp();
  const baseUrl = settings?.whatsappLink || 'https://wa.me/97455491690';
  const greeting =
    lang === 'ar'
      ? 'مرحباً أثلوتيكس، أود الاستفسار عن المنتجات والطلبات.'
      : 'Hello ATHLOTEX, I would like to inquire about your products.';

  return (
    <a
      href={`${baseUrl}?text=${encodeURIComponent(greeting)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp ATHLOTEX"
      className="fixed bottom-5 end-5 z-30 h-11 px-4 bg-[#111310] hover:bg-[#C7F36B] text-[#F4F3EE] hover:text-[#111310] shadow-xl border border-[#C7F36B]/40 flex items-center gap-2 transition-colors duration-200"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="text-[11px] font-display font-bold uppercase tracking-wider hidden sm:inline whitespace-nowrap">
        {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
      </span>
    </a>
  );
};
