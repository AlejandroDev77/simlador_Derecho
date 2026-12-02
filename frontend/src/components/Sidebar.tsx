import React from 'react';
import { Scale, Settings, Gavel, Volume2, VolumeX, Shield, RotateCcw, FileText, X } from './Icons';
import type { Step } from '../types';

interface SidebarProps {
  currentStep: Step;
  onNavigateSimulation: () => void;
  onNavigateHistory: () => void;
  onNavigateSettings: () => void;
  ttsEnabled: boolean;
  onToggleTts: () => void;
  onReset: () => void;
  isSimulating: boolean;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentStep,
  onNavigateSimulation,
  onNavigateHistory,
  onNavigateSettings,
  ttsEnabled,
  onToggleTts,
  onReset,
  isSimulating,
  isOpenMobile = false,
  onCloseMobile
}) => {
  const isHistoryActive = currentStep === 'history';
  const isSettingsActive = currentStep === 'settings';
  const isSimulationActive = !isHistoryActive && !isSettingsActive;

  const handleNav = (action: () => void) => {
    action();
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Backdrop translúcido en pantallas móviles / tablet */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:w-64 lg:static lg:translate-x-0 bg-[#14263D] text-slate-100 border-r border-[#243F5B]/70 flex flex-col shrink-0 select-none shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Encabezado Institucional con Emblema */}
        <div className="p-4 sm:p-5 border-b border-[#243F5B]/80 flex items-center justify-between bg-[#0F1E31]/60 shrink-0">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-[#243F5B] border border-[#C5A15B]/50 flex items-center justify-center text-[#C5A15B] shadow-inner shrink-0">
              <Scale className="w-5 h-5 text-[#C5A15B]" />
            </div>
            <div className="overflow-hidden">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#C5A15B] block">
                Poder Judicial
              </span>
              <h1 className="text-sm font-bold text-white tracking-tight truncate leading-tight">
                Tribunal Superior
              </h1>
              <span className="text-[11px] text-slate-400 block truncate">
                Simulador de Sala Oral
              </span>
            </div>
          </div>

          {/* Botón Cerrar en móvil */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg bg-[#243F5B] hover:bg-[#1C3554] text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0 ml-2"
            title="Cerrar panel"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegación Principal */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Módulos Procesales
          </div>

          {/* Botón Simulación de Juicio */}
          <button
            onClick={() => handleNav(onNavigateSimulation)}
            className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              isSimulationActive
                ? 'bg-[#243F5B] text-white border-[#C5A15B]/60 shadow-md border-l-4 border-l-[#C5A15B]'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-[#1C3554]/70'
            }`}
          >
            <Gavel className={`w-4 h-4 ${isSimulationActive ? 'text-[#C5A15B]' : 'text-slate-400'}`} />
            <div className="text-left flex-1 truncate">
              <span className="block font-semibold">Simulación de Audiencia</span>
              <span className="text-[10px] text-slate-400 block">
                {isSimulating ? 'Vista oral en curso' : 'Expediente y sala'}
              </span>
            </div>
            {isSimulating && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            )}
          </button>

          {/* Botón Historial y Reportes */}
          <button
            onClick={() => handleNav(onNavigateHistory)}
            className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              isHistoryActive
                ? 'bg-[#243F5B] text-white border-[#C5A15B]/60 shadow-md border-l-4 border-l-[#C5A15B]'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-[#1C3554]/70'
            }`}
          >
            <FileText className={`w-4 h-4 ${isHistoryActive ? 'text-[#C5A15B]' : 'text-[#C5A15B]'}`} />
            <div className="text-left flex-1 truncate">
              <span className="block font-semibold">Historial y Reportes</span>
              <span className="text-[10px] text-slate-400 block">
                Causas y analíticas
              </span>
            </div>
          </button>

          {/* Reiniciar simulación (si está en curso) */}
          {currentStep !== 'upload' && !isSettingsActive && !isHistoryActive && (
            <button
              onClick={() => handleNav(onReset)}
              className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-[#1C3554]/60 border border-transparent transition-all cursor-pointer"
              title="Reiniciar expediente y comenzar una nueva causa"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span className="truncate">Nueva Causa Judicial</span>
            </button>
          )}
        </nav>

        {/* Panel Inferior: Configuración y Parámetros */}
        <div className="p-3 border-t border-[#243F5B]/80 bg-[#0F1E31]/40 space-y-2 shrink-0">
          {/* Acceso a Configuración de Sala (Pantalla Completa) */}
          <button
            onClick={() => handleNav(onNavigateSettings)}
            className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              isSettingsActive
                ? 'bg-[#243F5B] text-white border-[#C5A15B]/60 shadow-md border-l-4 border-l-[#C5A15B]'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-[#1C3554]/70'
            }`}
          >
            <Settings className={`w-4 h-4 ${isSettingsActive ? 'text-[#C5A15B]' : 'text-[#C5A15B]'}`} />
            <div className="text-left flex-1 truncate">
              <span className="block font-semibold">Configuración de Sala</span>
              <span className="text-[10px] text-slate-400 block">Voces y parámetros</span>
            </div>
          </button>

          {/* Interruptor rápido de locución oral */}
          <div className="pt-1 flex items-center justify-between px-3 py-2 rounded-xl bg-[#14263D] border border-[#243F5B] text-xs text-slate-300">
            <div className="flex items-center space-x-2">
              {ttsEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#C5A15B]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span className="text-[11px] font-medium">Locución Oral</span>
            </div>
            <button
              onClick={onToggleTts}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                ttsEnabled
                  ? 'bg-[#243F5B] text-[#C5A15B] border border-[#C5A15B]/40'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {ttsEnabled ? 'Activa' : 'Mute'}
            </button>
          </div>

          {/* Insignia de seguridad y derechos reservados Jurissim */}
          <div className="px-3 pt-1.5 pb-0.5 border-t border-[#243F5B]/60 space-y-1">
            <div className="flex items-center space-x-2 text-[10px] text-slate-400">
              <Shield className="w-3 h-3 text-[#C5A15B] shrink-0" />
              <span className="truncate">Entorno Judicial Reservado</span>
            </div>
            <div className="text-[10px] text-slate-400/90 leading-tight">
              <span className="font-bold text-[#C5A15B]">Jurissim</span> • © {new Date().getFullYear()} Todos los derechos reservados
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

