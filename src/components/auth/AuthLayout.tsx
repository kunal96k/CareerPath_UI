import React, { useState } from 'react';
import { BellRing, Briefcase, CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { AUTH_BRAND } from '../../data/mockData';
import { AuthBranding } from './AuthBranding';

interface AuthLayoutProps {
  children: React.ReactNode;
  cardMaxWidthClass?: string;
}

const HIGHLIGHT_ICONS = [Briefcase, ClipboardCheck, BellRing];

export function AuthLayout({
  children,
  cardMaxWidthClass = 'max-w-[440px]',
}: AuthLayoutProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-white dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col lg:grid lg:grid-cols-12">
      {/* Desktop Left Visual & Value Panel (Light aesthetic, single-viewport fit) */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 h-full flex-col justify-between bg-[#F8FAFC] border-r border-slate-200/80 px-8 py-6 xl:px-14 xl:py-8 overflow-hidden">
        <div className="max-w-lg mx-auto w-full shrink-0">
          <AuthBranding compact showInstitute />
        </div>

        <div className="max-w-lg mx-auto w-full flex-1 flex flex-col justify-center gap-4 xl:gap-5 py-4 min-h-0">
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs w-full aspect-[16/10] max-h-[210px] xl:max-h-[270px] shrink-0">
            {!imageFailed ? (
              <img
                src={AUTH_BRAND.illustrationUrl}
                alt="Training institute students collaborating on their career roadmap and placement preparation"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-indigo-50 via-white to-slate-50 p-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="font-display text-sm font-semibold text-slate-800">
                  {AUTH_BRAND.brandFullName} · {AUTH_BRAND.portalSubtitle}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl xl:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
              {AUTH_BRAND.heroHeading}
            </h2>
            <p className="text-sm xl:text-[15px] text-slate-600 leading-relaxed">
              {AUTH_BRAND.heroSubtext}
            </p>
          </div>

          <ul className="space-y-2 xl:space-y-2.5">
            {AUTH_BRAND.highlights.map((text, index) => {
              const Icon = HIGHLIGHT_ICONS[index] ?? CheckCircle2;
              return (
                <li key={text} className="flex items-center gap-3 text-sm text-slate-700">
                  <span
                    className="flex h-7 w-7 xl:h-8 xl:w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100"
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-medium">{text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="max-w-lg mx-auto w-full shrink-0 pt-4 border-t border-slate-200/70 flex items-center justify-between gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-semibold text-slate-700">{AUTH_BRAND.brandFullName}</span> ·
              Exclusively for {AUTH_BRAND.instituteName} students
            </span>
          </span>
        </div>
      </aside>

      {/* Right Authentication Form Column */}
      <main className="flex-1 lg:col-span-7 xl:col-span-6 lg:h-full lg:overflow-y-auto flex flex-col bg-white dark:bg-[#0b1120] px-4 py-6 sm:px-8 sm:py-8">
        <div className={`w-full ${cardMaxWidthClass} mx-auto my-auto`}>
          <div className="sm:rounded-2xl sm:border sm:border-slate-200/90 sm:bg-white sm:p-7 xl:p-8 sm:shadow-[0_4px_24px_rgba(23,37,84,0.06)] dark:sm:border-slate-800 dark:sm:bg-slate-900">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
