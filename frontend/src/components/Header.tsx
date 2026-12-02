import React from 'react';
import { Scale, Shield, Menu } from './Icons';
import type { Step } from '../types';

interface HeaderProps {
  currentStep: Step;
  caseTitle?: string;
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentStep, caseTitle, onToggleMobileSidebar }) => {
  return (
    <header className="h-14 bg-[#14263D] border-b border-[#243F5B] px-3 sm:px-6 flex items-center justify-between shrink-0 select-none shadow-md z-20">
      {/* Botón Hamburguesa Móvil + Título Institucional y Sala */}
      <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-1.5 rounded-lg bg-[#243F5B] hover:bg-[#1C3554] text-[#C5A15B] border border-[#C5A15B]/40 shrink-0 transition-colors cursor-pointer"
            title="Abrir menú de módulos"
            aria-label="Abrir menú"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <div className="w-8 h-8 rounded-lg bg-[#243F5B] border border-[#C5A15B]/50 flex items-center justify-center text-[#C5A15B] shrink-0">
          <Scale className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-bold text-white tracking-wide uppercase truncate">
              Sala de Vistas Orales
            </h2>
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#243F5B] border border-[#C5A15B]/40 text-[9px] font-bold text-[#C5A15B] tracking-wider uppercase shrink-0">
              Jurissim
            </span>
          </div>
          <p className="text-[10px] text-slate-300 hidden sm:block truncate">
            Órgano Judicial • © {new Date().getFullYear()} Jurissim — Derechos Reservados
          </p>
        </div>
      </div>

      {/* Centro limpio por requerimiento */}
      <div className="hidden md:flex flex-1 justify-center px-4">
        {caseTitle && currentStep !== 'upload' && currentStep !== 'settings' && (
          <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-[#0F1E31]/70 border border-[#243F5B] text-xs text-slate-200 max-w-lg truncate">
            <span className="w-2 h-2 rounded-full bg-[#C5A15B] shrink-0" />
            <span className="font-semibold text-[#C5A15B] shrink-0">Causa:</span>
            <span className="truncate text-slate-300 font-medium">{caseTitle}</span>
          </div>
        )}
      </div>

      {/* Lado derecho institucional */}
      <div className="flex items-center space-x-2 sm:space-x-2.5 text-xs text-slate-300 shrink-0">
        <div className="flex items-center space-x-1.5 px-2 sm:px-2.5 py-1 rounded-lg bg-[#243F5B]/70 border border-[#C5A15B]/30 text-[10px] sm:text-[11px]">
          <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C5A15B] shrink-0" />
          <span className="font-medium text-white truncate hidden sm:inline">Audiencia Oficial</span>
          <span className="font-medium text-white truncate sm:hidden">Oficial</span>
        </div>
      </div>
    </header>
  );
};
