import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Dumbbell,
  PackageCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GYM_PARTNERSHIP_HERO_URL } from '../data/seedCatalog';
import { apiRequest } from '../lib/api';

export const GymCollaborationPage: React.FC = () => {
  const { lang, t, settings, showToast } = useApp();
  const gp = t.gymPartnership;
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const [form, setForm] = useState<{
    gymName: string;
    contactPerson: string;
    businessEmail: string;
    phone: string;
    whatsapp: string;
    gymLocation: string;
    instagramUrl: string;
    facebookUrl: string;
    partnershipType: string;
    estimatedMembers: string;
    message: string;
  }>({
    gymName: '',
    contactPerson: '',
    businessEmail: '',
    phone: '',
    whatsapp: '',
    gymLocation: '',
    instagramUrl: '',
    facebookUrl: '',
    partnershipType: gp.partnershipTypeOptions[0],
    estimatedMembers: gp.memberRanges[1],
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const opportunityIcons = [Building2, Users, Dumbbell, PackageCheck];

  const scrollToForm = () => {
    const el = document.getElementById('partnership-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/api/gym-partnerships', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmitted(true);
      setForm({
        gymName: '',
        contactPerson: '',
        businessEmail: '',
        phone: '',
        whatsapp: '',
        gymLocation: '',
        instagramUrl: '',
        facebookUrl: '',
        partnershipType: gp.partnershipTypeOptions[0],
        estimatedMembers: gp.memberRanges[1],
        message: '',
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const heroSrc =
    settings?.gymHeroImageUrl && !settings.gymHeroImageUrl.startsWith('/src/assets/')
      ? settings.gymHeroImageUrl
      : GYM_PARTNERSHIP_HERO_URL;

  return (
    <div className="bg-[#F4F3EE] text-[#111310]">
      {/* 1. Architectural Gym Collaboration Hero */}
      <section className="relative bg-[#111310] text-[#F4F3EE] overflow-hidden min-h-[520px] lg:min-h-[600px] flex items-center">
        <img
          src={heroSrc}
          alt="ATHLOTEX Gym Partnership Doha Qatar"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className={`absolute inset-0 ${
            lang === 'ar'
              ? 'bg-gradient-to-l from-[#111310]/95 via-[#111310]/75 to-[#111310]/30'
              : 'bg-gradient-to-r from-[#111310]/95 via-[#111310]/75 to-[#111310]/30'
          }`}
        />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#C7F36B] mb-4"
            >
              {gp.kicker}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.08 }}
              className="font-display font-extrabold uppercase tracking-tight text-[#F4F3EE] leading-[1.02]"
              style={{ fontSize: 'clamp(2.2rem, 4.3vw, 3.85rem)', textWrap: 'balance' }}
            >
              {gp.headline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.16 }}
              className="mt-5 text-base sm:text-lg text-[#E9EAE4]/85 leading-relaxed max-w-xl"
            >
              {gp.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className="mt-8"
            >
              <button
                type="button"
                onClick={scrollToForm}
                className="px-7 py-4 bg-[#C7F36B] text-[#111310] text-xs font-display font-bold uppercase tracking-[0.16em] hover:bg-[#F4F3EE] transition-colors inline-flex items-center gap-2.5"
              >
                <span>{gp.heroCta}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Four Collaboration Opportunities */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="mb-10 pb-5 border-b border-[#111310]/15 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
              {gp.opportunitiesKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#111310] mt-1">
              {gp.opportunitiesTitle}
            </h2>
          </div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#858B82]">
            DOHA · LUSAIL · AL WAKRAH
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {gp.opportunities.map((opp, index) => {
            const Icon = opportunityIcons[index] || Building2;
            return (
              <motion.div
                key={opp.code}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="bg-white border border-[#111310]/15 p-7 flex flex-col justify-between gap-6 hover:border-[#111310] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs font-bold tracking-widest text-[#858B82]">
                      {opp.code}
                    </span>
                    <div className="w-10 h-10 bg-[#E9EAE4] border border-[#111310]/15 flex items-center justify-center text-[#111310]">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-extrabold uppercase text-[#111310] leading-snug">
                    {opp.title}
                  </h3>
                  <p className="text-sm text-[#111310]/75 leading-relaxed mt-3">{opp.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      partnershipType: gp.partnershipTypeOptions[index] || prev.partnershipType,
                    }));
                    scrollToForm();
                  }}
                  className="text-xs font-mono font-bold uppercase tracking-widest text-[#111310] hover:text-[#111310] hover:bg-[#C7F36B] px-2 py-2 inline-flex items-center gap-2 border-t border-[#111310]/10 transition-colors"
                >
                  <span>{gp.heroCta}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. Why Partner With ATHLOTEX */}
      <section className="bg-[#111310] text-[#F4F3EE] border-y border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C7F36B]">
                {gp.whyKicker}
              </p>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight leading-tight">
                {gp.whyTitle}
              </h2>
              <p className="text-sm text-[#E9EAE4]/70 leading-relaxed">
                {lang === 'ar'
                  ? 'نجمع بين التصميم الاحترافي والتوريد المباشر داخل قطر لدعم نجاح شركائنا.'
                  : 'Built in Doha to serve high-standard athletic facilities with direct stock allocation and real performance credibility.'}
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {gp.benefits.map((b, i) => (
                <div
                  key={b.title}
                  className="border border-white/15 bg-white/5 p-6 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-[#C7F36B]">
                    <span>0{i + 1}</span>
                    {i % 2 === 0 ? (
                      <Award className="w-4 h-4 text-[#C7F36B]" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#C7F36B]" />
                    )}
                  </div>
                  <h3 className="font-display text-base font-extrabold uppercase text-[#F4F3EE]">
                    {b.title}
                  </h3>
                  <p className="text-sm text-[#E9EAE4]/70 leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Partnership Application Form */}
      <section
        id="partnership-form"
        className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20"
      >
        <div className="bg-white border border-[#111310]/15 p-6 sm:p-10 lg:p-14">
          <div className="max-w-2xl mb-8 pb-6 border-b border-[#111310]/15">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
              {gp.formKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111310] mt-2">
              {gp.formTitle}
            </h2>
            <p className="text-sm text-[#858B82] mt-2 leading-relaxed">{gp.formSubtitle}</p>
          </div>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-10 px-6 bg-[#E9EAE4] border border-[#111310]/20 text-center space-y-5"
            >
              <div className="w-12 h-12 mx-auto bg-[#C7F36B] text-[#111310] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="font-display text-base sm:text-lg font-extrabold uppercase tracking-wide text-[#111310] max-w-xl mx-auto leading-relaxed">
                {gp.confirmationMessage}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-3 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
              >
                {gp.submitAnother}
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.gymName} *
                  </label>
                  <input
                    required
                    value={form.gymName}
                    onChange={(e) => setForm({ ...form, gymName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.contactPerson} *
                  </label>
                  <input
                    required
                    value={form.contactPerson}
                    onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.businessEmail} *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.businessEmail}
                    onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.phone} *
                  </label>
                  <input
                    required
                    dir="ltr"
                    placeholder="+974 ..."
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.whatsapp} *
                  </label>
                  <input
                    required
                    dir="ltr"
                    placeholder="+974 ..."
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.gymLocation} *
                  </label>
                  <input
                    required
                    value={form.gymLocation}
                    onChange={(e) => setForm({ ...form, gymLocation: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.partnershipType} *
                  </label>
                  <select
                    required
                    value={form.partnershipType}
                    onChange={(e) => setForm({ ...form, partnershipType: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  >
                    {gp.partnershipTypeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.estimatedMembers}
                  </label>
                  <select
                    value={form.estimatedMembers}
                    onChange={(e) => setForm({ ...form, estimatedMembers: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  >
                    {gp.memberRanges.map((rng) => (
                      <option key={rng} value={rng}>
                        {rng}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.instagramUrl}
                  </label>
                  <input
                    placeholder="https://instagram.com/..."
                    value={form.instagramUrl}
                    onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                    {gp.fields.facebookUrl}
                  </label>
                  <input
                    placeholder="https://facebook.com/..."
                    value={form.facebookUrl}
                    onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#111310] mb-1.5">
                  {gp.fields.message} *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-4 bg-[#C7F36B] text-[#111310] text-xs font-display font-bold uppercase tracking-[0.16em] hover:bg-[#111310] hover:text-[#C7F36B] transition-colors disabled:opacity-60 inline-flex items-center gap-2.5"
              >
                <span>{submitting ? gp.submitting : gp.submitButton}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
