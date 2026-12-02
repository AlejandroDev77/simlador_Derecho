import React, { useRef, useEffect, useState } from 'react';
import {
  MessageSquare, Volume2, VolumeX, BookOpen, AlertTriangle, ArrowRight, Settings, Minimize2, Scale, Clock, CheckCircle2, ChevronRight, FileText, User, Gavel, FastForward, Tv, RotateCcw
} from './Icons';
import { Courtroom3D } from './Courtroom3D';
import type { Intervention } from '../types';
import type { SimulationStateResponse } from '../services/simulationService';

interface CourtroomStepProps {
  simState: SimulationStateResponse;
  currentIntervention: Intervention | null;
  isSpeakingAudio: boolean;
  ttsEnabled: boolean;
  onToggleTts: () => void;
  onOpenVoiceSettings: () => void;
  showDossier: boolean;
  onToggleDossier: () => void;
  onEvaluate: () => void;
  selectedOptionId: string | null;
  onSelectOptionId: (id: string | null) => void;
  freeText: string;
  onChangeFreeText: (val: string) => void;
  onSubmitDecision: () => void;
  onOpenObjection: () => void;
  loading: boolean;
  onSkipAudio?: () => void;
  onRestartSimulation?: () => void;
  queueLength?: number;
}

export const CourtroomStep: React.FC<CourtroomStepProps> = ({
  simState,
  currentIntervention,
  isSpeakingAudio,
  ttsEnabled,
  onToggleTts,
  onOpenVoiceSettings,
  showDossier,
  onToggleDossier,
  onEvaluate,
  selectedOptionId,
  onSelectOptionId,
  freeText,
  onChangeFreeText,
  onSubmitDecision,
  onOpenObjection,
  loading,
  onSkipAudio,
  onRestartSimulation,
  queueLength = 0
}) => {
  const [isCinematicMode, setIsCinematicMode] = useState(false);
  const [showFreeTextInCinematic, setShowFreeTextInCinematic] = useState(false);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [isCompactLandscape, setIsCompactLandscape] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Detectar orientación y tamaño para garantizar pantalla horizontal en móviles en Modo Inmersivo
  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const portraitMob = w < 900 && h > w;
      setIsPortraitMobile(portraitMob);
      setIsCompactLandscape(portraitMob || (w >= h && h < 560));
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  // Alternar pantalla completa real e inmersiva (intentando bloquear orientación horizontal en móviles)
  const enterLandscapeLock = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignorar si el navegador restringe fullscreen programático
    }
    try {
      const orientation = window.screen?.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      }
    } catch {
      // Fallback CSS (isPortraitMobile) rotará la vista horizontalmente si el navegador no soporta lock()
    }
  };

  const exitLandscapeLock = () => {
    try {
      const orientation = window.screen?.orientation as ScreenOrientation & {
        unlock?: () => void;
      };
      if (orientation && typeof orientation.unlock === 'function') {
        orientation.unlock();
      }
    } catch {
      // Ignorar
    }
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignorar
    }
  };

  const toggleCinematicMode = () => {
    if (!isCinematicMode) {
      setIsCinematicMode(true);
      void enterLandscapeLock();
    } else {
      setIsCinematicMode(false);
      exitLandscapeLock();
    }
  };

  useEffect(() => {
    return () => {
      exitLandscapeLock();
    };
  }, []);

  // Atajos de teclado en Modo Inmersivo: teclas 1, 2, 3 para elegir opciones, Escape para salir
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Escape' && isCinematicMode) {
        setIsCinematicMode(false);
        exitLandscapeLock();
      }

      if (isCinematicMode && currentIntervention?.options && currentIntervention.options.length > 0) {
        if (e.key === '1' && currentIntervention.options[0]) {
          onSelectOptionId(currentIntervention.options[0].id);
          onChangeFreeText('');
        } else if (e.key === '2' && currentIntervention.options[1]) {
          onSelectOptionId(currentIntervention.options[1].id);
          onChangeFreeText('');
        } else if (e.key === '3' && currentIntervention.options[2]) {
          onSelectOptionId(currentIntervention.options[2].id);
          onChangeFreeText('');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCinematicMode, currentIntervention, onSelectOptionId, onChangeFreeText]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [simState.interventions]);

  const isJudge = simState.user_role === 'juez';

  const progress = simState.progress_info || {
    estimated_total_minutes: 5,
    estimated_remaining_minutes: 5,
    total_stages: 6,
    current_stage_number: 1,
    current_stage_label: simState.current_stage.replace(/_/g, ' '),
    current_turn_number: Math.max(1, simState.interventions?.length || 1),
    total_estimated_turns: 6,
    progress_percent: 15
  };

  const stageDurationSec = Math.round((progress.estimated_total_minutes * 60) / 6);
  const timeFormatted = stageDurationSec >= 60 ? `~${Math.round(stageDurationSec / 60)}m` : `~${stageDurationSec}s`;

  const STAGES_LIST = [
    { key: 'introduccion_juez', label: '1. Introducción del Juez', time: timeFormatted },
    { key: 'argumento', label: '2. Argumento', time: timeFormatted },
    { key: 'contraargumento', label: '3. Contraargumento', time: timeFormatted },
    { key: 'replica', label: '4. Réplica', time: timeFormatted },
    { key: 'refutacion', label: '5. Refutación', time: timeFormatted },
    { key: 'veredicto_final', label: '6. Veredicto Final', time: timeFormatted },
  ];

  const isConcludedStage = simState.current_stage === 'concluido';
  const currentStageIndex = STAGES_LIST.findIndex(s => s.key === simState.current_stage);
  const activeIndex = isConcludedStage ? STAGES_LIST.length : (currentStageIndex >= 0 ? currentStageIndex : 0);

  // ========================================================
  // RENDERIZADO EN MODO INMERSIVO A PANTALLA COMPLETA (HORIZONTAL EN MÓVIL)
  // ========================================================
  if (isCinematicMode) {
    const rotatedStyle: React.CSSProperties | undefined = isPortraitMobile
      ? {
          width: '100dvh',
          height: '100dvw',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) rotate(90deg)',
          transformOrigin: 'center center'
        }
      : undefined;

    return (
      <div
        style={rotatedStyle}
        className={`fixed z-50 bg-[#060D17] flex flex-col overflow-hidden select-none animate-fadeIn font-sans ${
          isPortraitMobile ? '' : 'inset-0 w-screen h-dvh'
        }`}
      >
        {/* ESCENA 3D A PANTALLA COMPLETA */}
        <div className="absolute inset-0 w-full h-full">
          <Courtroom3D
            key={`cinematic-${simState.session_id}-${isPortraitMobile ? 'rot' : 'std'}-${(simState.participants || []).map((p) => `${p.role}:${p.gender || ''}`).join('|')}`}
            currentSpeakerRole={currentIntervention?.speaker_role}
            userRole={simState.user_role}
            activeSpeakerName={currentIntervention?.speaker_name}
            isSpeakingAudio={isSpeakingAudio}
            participants={simState.participants}
            isCinematic={true}
          />
        </div>

        {/* BARRA SUPERIOR DISCRETA Y SEMI-TRANSPARENTE DE CONTROL */}
        <div
          className={`relative z-40 flex items-center justify-between gap-2 bg-gradient-to-b from-black/40 via-black/15 to-transparent ${
            isCompactLandscape ? 'px-2.5 py-1' : 'px-3 sm:px-4 py-1.5 sm:py-2'
          }`}
        >
          {/* Indicador de Etapa y Duración */}
          <div className="flex items-center space-x-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-semibold text-white/95 uppercase tracking-wider bg-black/35 px-2.5 py-0.5 rounded-full border border-white/15 backdrop-blur-sm truncate">
              {progress.current_stage_label || simState.current_stage.replace(/_/g, ' ')}
            </span>
            <span className="text-[10px] text-[#C5A15B] font-medium bg-black/35 px-2 py-0.5 rounded-full border border-white/15 backdrop-blur-sm shrink-0 hidden md:inline">
              ~{progress.estimated_remaining_minutes}m rest.
            </span>
          </div>

          {/* Botones de Control Superior Derecho (compactos y semi-transparentes) */}
          <div className="flex items-center space-x-1 sm:space-x-1.5 shrink-0">
            {/* Toggle de Locución Oral */}
            <button
              onClick={onToggleTts}
              className={`p-1.5 rounded-lg text-[10px] font-medium transition-all border flex items-center cursor-pointer bg-black/35 hover:bg-black/55 backdrop-blur-sm ${
                ttsEnabled ? 'border-[#C5A15B]/50 text-[#C5A15B]' : 'border-white/15 text-slate-300'
              }`}
              title={ttsEnabled ? 'Silenciar voz' : 'Activar voz'}
            >
              {ttsEnabled ? <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
            </button>

            {/* Consultar Expediente */}
            <button
              onClick={onToggleDossier}
              className="px-2 py-1 rounded-lg bg-black/35 hover:bg-black/55 backdrop-blur-sm text-white/90 border border-white/15 text-[10px] sm:text-[11px] font-medium flex items-center space-x-1 cursor-pointer"
            >
              <BookOpen className="w-3 h-3 text-[#C5A15B]" />
              <span>{showDossier ? 'Ocultar' : 'Autos'}</span>
            </button>

            {/* Reiniciar Audiencia */}
            {onRestartSimulation && (
              <button
                onClick={onRestartSimulation}
                disabled={loading}
                className="px-2 py-1 rounded-lg bg-black/35 hover:bg-black/55 backdrop-blur-sm text-white/90 border border-white/15 text-[10px] sm:text-[11px] font-medium flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                title="Reiniciar audiencia desde la etapa 1"
              >
                <RotateCcw className="w-3 h-3 text-[#C5A15B]" />
                <span className="hidden md:inline">Reiniciar</span>
              </button>
            )}

            {/* Dictar Fallo / Concluir */}
            <button
              onClick={onEvaluate}
              disabled={loading}
              className="px-2 py-1 bg-[#C5A15B]/90 hover:bg-[#C5A15B] text-[#14263D] font-bold rounded-lg text-[10px] sm:text-[11px] transition-all shadow-sm flex items-center space-x-1 cursor-pointer disabled:opacity-50"
            >
              <Scale className="w-3 h-3" />
              <span>Fallo</span>
            </button>

            {/* Botón Salir de Pantalla Completa */}
            <button
              onClick={toggleCinematicMode}
              className="px-2 py-1 rounded-lg bg-black/40 hover:bg-black/65 backdrop-blur-sm text-white/95 border border-[#C5A15B]/40 text-[10px] sm:text-[11px] font-semibold flex items-center space-x-1 shadow-sm transition-all cursor-pointer"
              title="Salir del modo inmersivo (Escape)"
            >
              <Minimize2 className="w-3 h-3 text-[#C5A15B]" />
              <span className="hidden md:inline">Salir</span>
              <span className="md:hidden">Salir</span>
            </button>
          </div>
        </div>

        {/* MODAL DE AUTOS EN MODO INMERSIVO */}
        {showDossier && (
          <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
            <div className="bg-[#0F1E31] border border-[#C5A15B]/50 rounded-2xl p-4 sm:p-5 text-white text-xs w-full max-w-lg max-h-[82%] flex flex-col shadow-2xl space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#243F5B] pb-2">
                <span className="font-bold text-[#C5A15B] uppercase text-xs tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#C5A15B]" />
                  Hechos y Pruebas en Autos
                </span>
                <button
                  onClick={onToggleDossier}
                  className="text-slate-400 hover:text-white text-sm font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {simState.facts.map((f, idx) => (
                  <div key={idx} className="p-2.5 bg-black/40 rounded-lg border border-white/10 text-[11px]">
                    <strong className="text-[#C5A15B]">H#{idx + 1}:</strong> {f.description}
                  </div>
                ))}
                {simState.evidences.map((e, idx) => (
                  <div key={idx} className="p-2.5 bg-black/40 rounded-lg border border-white/10 text-[11px]">
                    <strong className="text-emerald-400">Prueba:</strong> {e.name} - {e.description}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUBTITULADO ARRIBITA SEMI-TRANSPARENTE CON BOTÓN SALTAR */}
        {currentIntervention && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 w-[94%] max-w-3xl z-40 bg-[#0B1524]/45 backdrop-blur-sm border border-[#C5A15B]/25 shadow-lg flex flex-col animate-fadeIn ${
              isCompactLandscape
                ? 'top-8 rounded-xl p-1.5 space-y-0.5'
                : 'top-10 sm:top-12 rounded-xl p-2.5 sm:p-3 space-y-1.5'
            }`}
          >
            <div className={`flex items-center justify-between border-b border-white/10 ${isCompactLandscape ? 'pb-0.5' : 'pb-1'}`}>
              <div className="flex items-center space-x-1.5 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A15B] animate-pulse shrink-0" />
                <span className={`font-bold text-[#C5A15B] truncate ${isCompactLandscape ? 'text-[11px]' : 'text-xs sm:text-sm'}`}>
                  {currentIntervention.speaker_name}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#243F5B]/70 text-slate-200 uppercase shrink-0 font-semibold">
                  {currentIntervention.speaker_role}
                </span>
              </div>

              {/* Botón SALTAR compacto */}
              {onSkipAudio && (
                <button
                  onClick={onSkipAudio}
                  className="px-2 py-0.5 rounded-md bg-[#C5A15B]/90 hover:bg-[#C5A15B] text-[#14263D] font-bold text-[10px] shadow-sm transition-all flex items-center space-x-1 cursor-pointer shrink-0"
                  title="Saltar locución y avanzar inmediatamente"
                >
                  <FastForward className="w-2.5 h-2.5 fill-current" />
                  <span>Saltar</span>
                </button>
              )}
            </div>

            <p
              className={`text-white/95 font-normal drop-shadow overflow-y-auto ${
                isCompactLandscape ? 'text-[10.5px] leading-snug max-h-10' : 'text-[11.5px] sm:text-xs leading-relaxed max-h-20'
              }`}
            >
              "{currentIntervention.text}"
            </p>
          </div>
        )}

        {/* OPCIONES DE INTERVENCIÓN PROCESAL EN EL MEDIO (HORIZONTAL DE 3 COLUMNAS) */}
        {currentIntervention?.options && currentIntervention.options.length > 0 && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 w-[94%] max-w-3xl z-30 flex flex-col items-center pointer-events-auto animate-fadeIn ${
              isCompactLandscape ? 'bottom-1.5 space-y-1' : 'bottom-4 sm:bottom-6 space-y-2'
            }`}
          >
            {/* Header inmersivo compacto */}
            <div className="flex items-center space-x-1.5 bg-black/45 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-[#C5A15B]/35 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A15B] animate-ping" />
              <span className={`font-bold uppercase tracking-wider text-[#C5A15B] ${isCompactLandscape ? 'text-[8.5px]' : 'text-[9.5px] sm:text-[10.5px]'}`}>
                {isJudge ? 'Dicta tu resolución' : 'Selecciona tu intervención'}
              </span>
              <span className="text-[9px] text-slate-300 hidden lg:inline">• Teclas [1] [2] [3]</span>
            </div>

            {/* Las 3 tarjetas de respuesta compactas en 3 columnas */}
            <div className={`w-full grid grid-cols-3 ${isCompactLandscape ? 'gap-1.5' : 'gap-2'}`}>
              {currentIntervention.options.map((opt, index) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => {
                      onSelectOptionId(opt.id);
                      onChangeFreeText('');
                    }}
                    title={opt.text}
                    className={`rounded-xl border transition-all cursor-pointer flex flex-col justify-between backdrop-blur-sm shadow-lg group hover:-translate-y-0.5 ${
                      isCompactLandscape ? 'p-1.5 space-y-0.5' : 'p-2.5 sm:p-3 space-y-1.5'
                    } ${
                      isSelected
                        ? 'bg-[#14263D]/90 border-[#C5A15B] ring-1 ring-[#C5A15B]/60'
                        : 'bg-[#0F1E31]/65 hover:bg-[#14263D]/80 border-white/15 hover:border-[#C5A15B]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded font-bold flex items-center justify-center border ${
                          isCompactLandscape ? 'w-4 h-4 text-[9px]' : 'w-5 h-5 text-[10px]'
                        } ${
                          isSelected
                            ? 'bg-[#C5A15B] text-[#14263D] border-[#C5A15B]'
                            : 'bg-white/10 text-slate-200 border-white/20 group-hover:border-[#C5A15B]'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span
                        className={`font-bold px-1.5 py-0.5 rounded uppercase text-[8px] sm:text-[9px] ${
                          opt.risk_level === 'alto'
                            ? 'bg-rose-950/75 text-rose-300 border border-rose-500/30'
                            : opt.risk_level === 'medio'
                            ? 'bg-amber-950/75 text-amber-300 border border-amber-500/30'
                            : 'bg-emerald-950/75 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {isCompactLandscape ? opt.risk_level : `Riesgo ${opt.risk_level}`}
                      </span>
                    </div>

                    <p
                      className={`text-white/95 font-normal drop-shadow-xs overflow-y-auto ${
                        isCompactLandscape ? 'text-[10px] leading-tight max-h-12' : 'text-[11px] sm:text-xs leading-snug max-h-20'
                      }`}
                    >
                      "{opt.text}"
                    </p>

                    <div className={`border-t border-white/10 flex items-center justify-between ${isCompactLandscape ? 'pt-0.5 text-[8.5px]' : 'pt-1 text-[9.5px]'}`}>
                      <span className="text-[#C5A15B] font-medium truncate max-w-[70%]">
                        {opt.legal_tactic || 'Estrategia'}
                      </span>
                      <span className={`font-bold ${isSelected ? 'text-[#C5A15B]' : 'text-slate-300'}`}>
                        {isSelected ? '✓ Elegido' : 'Elegir'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Alternativa de Redacción Libre */}
            {showFreeTextInCinematic && (
              <div className={`w-full bg-[#0F1E31]/85 rounded-xl border border-[#243F5B] backdrop-blur-sm ${isCompactLandscape ? 'p-1.5' : 'p-2.5'}`}>
                <textarea
                  rows={isCompactLandscape ? 1 : 2}
                  value={freeText}
                  onChange={(e) => {
                    onChangeFreeText(e.target.value);
                    onSelectOptionId(null);
                  }}
                  placeholder={isJudge ? "Dicte su resolución o providencia judicial personalizada..." : "Redacte su alegato procesal personalizado..."}
                  className="w-full p-2 bg-black/45 border border-slate-600 rounded-lg text-[11px] text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A15B] resize-none"
                />
              </div>
            )}

            {/* Acciones compactas de Enviar, Apercibir/Objeción y Toggle Texto */}
            <div className="flex items-center space-x-1.5 w-full max-w-md justify-center">
              {isJudge ? (
                <button
                  onClick={() => {
                    onChangeFreeText('El Tribunal previene a las partes sobre el deber de conducirse con estricta pertinencia y respeto a la sala, bajo apercibimiento procesal.');
                    onSelectOptionId(null);
                  }}
                  disabled={loading || isSpeakingAudio}
                  className="px-2.5 py-1 rounded-lg bg-[#1C3554]/80 hover:bg-[#243F5B] text-[#C5A15B] border border-[#C5A15B]/40 text-[10.5px] sm:text-xs font-semibold transition-all flex items-center space-x-1 shadow-sm cursor-pointer shrink-0 backdrop-blur-sm"
                >
                  <Gavel className="w-3 h-3 text-[#C5A15B]" />
                  <span>Apercibir</span>
                </button>
              ) : (
                <button
                  onClick={onOpenObjection}
                  disabled={loading || isSpeakingAudio}
                  className="px-2.5 py-1 rounded-lg bg-rose-900/80 hover:bg-rose-800 text-white border border-rose-500/40 text-[10.5px] sm:text-xs font-semibold transition-all flex items-center space-x-1 shadow-sm cursor-pointer shrink-0 backdrop-blur-sm"
                >
                  <AlertTriangle className="w-3 h-3 text-rose-300" />
                  <span>Objeción</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowFreeTextInCinematic(!showFreeTextInCinematic)}
                className="px-2.5 py-1 rounded-lg bg-black/45 hover:bg-black/65 text-slate-200 border border-white/20 text-[10.5px] sm:text-xs font-medium cursor-pointer shrink-0 backdrop-blur-sm"
                title="Escribir alegato con texto libre"
              >
                {showFreeTextInCinematic ? 'Ocultar' : 'Escribir Libre'}
              </button>

              <button
                onClick={onSubmitDecision}
                disabled={loading || isSpeakingAudio || (!selectedOptionId && !freeText.trim())}
                className="flex-1 py-1.5 px-3.5 bg-[#C5A15B] hover:bg-[#B38F48] disabled:opacity-50 text-[#14263D] font-bold rounded-lg text-[11px] sm:text-xs transition-all flex items-center justify-center space-x-1.5 shadow-md cursor-pointer"
              >
                {loading ? (
                  <span>{isJudge ? 'Pronunciando...' : 'Procesando...'}</span>
                ) : isSpeakingAudio ? (
                  <span>Escuchando en sala...</span>
                ) : (
                  <>
                    <span>{isJudge ? 'Pronunciar en Sala' : 'Sostener en Audiencia'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#14263D]" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Si la audiencia ha concluido en modo inmersivo */}
        {(simState.status === 'concluido' || simState.current_stage === 'concluido') && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-30 bg-[#0F1E31]/95 backdrop-blur-md border border-[#C5A15B] rounded-2xl p-4 text-center space-y-3 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-center space-x-2 text-[#C5A15B] font-bold text-sm uppercase">
              <Scale className="w-5 h-5" />
              <span>Audiencia Concluida</span>
            </div>
            <p className="text-xs text-slate-300">
              El proceso judicial ha concluido. Puedes consultar la sentencia y evaluación académica.
            </p>
            <button
              onClick={onEvaluate}
              className="w-full py-2.5 bg-[#C5A15B] hover:bg-[#B38F48] text-[#14263D] font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Consultar Sentencia y Evaluación</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col space-y-3.5 pb-6">
      {/* Barra Superior: Estado Procesal, 6 Etapas, Duración y Controles */}
      <div className="flex flex-col px-3.5 py-2.5 bg-[#14263D] border border-[#243F5B] rounded-2xl text-slate-100 shrink-0 shadow-md gap-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Indicador de Etapa Activa */}
            <div className="flex items-center space-x-2 px-2.5 py-1 rounded-lg bg-[#243F5B]/80 border border-[#C5A15B]/40">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-xs shrink-0" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {progress.current_stage_label || simState.current_stage.replace(/_/g, ' ')}
              </span>
            </div>

            <span className="text-slate-500 hidden md:inline">•</span>

            {/* Duración Estimada del Juicio (5 min) */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[#0F1E31]/80 border border-[#243F5B] text-xs shadow-inner">
              <Clock className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
              <span className="text-slate-300">
                Duración prevista: <strong className="text-white font-semibold">~{progress.estimated_total_minutes} min</strong>
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-[#C5A15B] font-medium">
                Restante: ~{progress.estimated_remaining_minutes} min (Etapa {Math.min(progress.current_stage_number, progress.total_stages)}/{progress.total_stages})
              </span>
            </div>

            <span className="text-slate-500 hidden lg:inline">•</span>

            {/* Rol del Usuario */}
            <span className="text-xs text-[#C5A15B] font-semibold bg-[#243F5B] border border-[#C5A15B]/30 px-2.5 py-1 rounded-md">
              Rol en Estrados: {isJudge ? 'MAGISTRADO PRESIDENTE (TRIBUNAL)' : simState.user_role.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Botón para Modo Inmersivo (Pantalla Completa) */}
            <button
              onClick={toggleCinematicMode}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center space-x-1.5 shadow-xs cursor-pointer bg-gradient-to-r from-[#243F5B] to-[#14263D] hover:from-[#1C3554] hover:to-[#0F1E31] text-[#C5A15B] border-[#C5A15B]/60"
              title="Modo Inmersivo (Pantalla Completa)"
            >
              <Tv className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span className="hidden sm:inline">Modo Inmersivo</span>
              <span className="sm:hidden">Inmersivo</span>
            </button>

          {/* Toggle de Locución Oral */}
          <button
            onClick={onToggleTts}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border flex items-center space-x-1 cursor-pointer ${
              ttsEnabled
                ? 'bg-[#243F5B] border-[#C5A15B]/50 text-[#C5A15B]'
                : 'bg-[#1C3554] border-[#243F5B] text-slate-400 hover:text-slate-200'
            }`}
            title={ttsEnabled ? 'Silenciar locución oral' : 'Activar locución oral'}
          >
            {ttsEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#C5A15B]" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{ttsEnabled ? 'Voz Activa' : 'Sin Voz'}</span>
          </button>

          {/* Configuración Rápida de Voces */}
          <button
            onClick={onOpenVoiceSettings}
            className="px-2.5 py-1.5 bg-[#243F5B] hover:bg-[#1C3554] text-slate-200 hover:text-white rounded-lg text-xs font-medium transition-all border border-[#243F5B] flex items-center space-x-1 cursor-pointer"
            title="Ajustar parámetros vocales forenses"
          >
            <Settings className="w-3.5 h-3.5 text-[#C5A15B]" />
            <span className="hidden sm:inline">Ajustes</span>
          </button>

          {/* Consultar Expediente / Autos */}
          <button
            onClick={onToggleDossier}
            className="px-2.5 py-1.5 bg-[#243F5B] hover:bg-[#1C3554] text-slate-200 rounded-lg text-xs font-medium transition-all border border-[#243F5B] flex items-center space-x-1 cursor-pointer"
            title="Consultar hechos y pruebas documentadas del expediente"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#C5A15B]" />
            <span className="hidden sm:inline">{showDossier ? 'Ocultar Autos' : 'Ver Autos'}</span>
          </button>

          {/* Reiniciar Audiencia desde la Etapa 1 */}
          {onRestartSimulation && (
            <button
              onClick={onRestartSimulation}
              disabled={loading}
              className="px-2.5 py-1.5 bg-[#243F5B] hover:bg-[#1C3554] text-slate-200 rounded-lg text-xs font-medium transition-all border border-[#243F5B] flex items-center space-x-1 cursor-pointer disabled:opacity-50"
              title="Reiniciar audiencia desde el inicio con este mismo expediente"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>
          )}

          {/* Dictar Fallo Inmediato */}
          <button
            onClick={onEvaluate}
            disabled={loading}
            className="px-3 py-1.5 bg-[#C5A15B] hover:bg-[#B5924D] text-[#14263D] font-bold rounded-lg text-xs transition-all shadow-md flex items-center space-x-1 cursor-pointer disabled:opacity-50"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Emitir Fallo</span>
          </button>
          </div>
        </div>

        {/* Progreso de las 6 Etapas Procesales (~5 min total) */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-2 border-t border-[#243F5B]/80">
          {STAGES_LIST.map((stageItem, idx) => {
            const isCompleted = isConcludedStage || idx < activeIndex;
            const isCurrent = !isConcludedStage && idx === activeIndex;
            return (
              <div
                key={stageItem.key}
                className={`px-2 py-1 rounded-lg border text-[10px] flex items-center justify-between gap-1 transition-all ${
                  isCurrent
                    ? 'bg-[#243F5B] border-[#C5A15B] text-white font-bold shadow-xs'
                    : isCompleted
                    ? 'bg-[#0F1E31]/80 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#0F1E31]/40 border-[#243F5B]/60 text-slate-400'
                }`}
              >
                <span className="truncate">{stageItem.label}</span>
                <span className={`shrink-0 text-[9px] ${isCurrent ? 'text-[#C5A15B]' : 'opacity-75'}`}>
                  {stageItem.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* CONTENEDOR DE LOS DOS CARDS: SALA 3D Y PANEL DE DEBATE */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:h-[calc(100vh-220px)] lg:min-h-[580px] xl:h-[calc(100vh-200px)]">
        {/* ======================================================== */}
        {/* CARD 1: ESCENA 3D PRINCIPAL */}
        {/* ======================================================== */}
        <div
          className="flex flex-col h-[340px] sm:h-[450px] lg:h-full transition-all duration-300 relative lg:col-span-8"
        >
          {/* Canvas Three.js con marco institucional */}
          <div className="flex-1 w-full h-full relative overflow-hidden rounded-2xl border border-slate-200 shadow-md bg-white">
            <Courtroom3D
              key={`${simState.session_id}-${(simState.participants || []).map((p) => `${p.role}:${p.gender || ''}`).join('|')}`}
              currentSpeakerRole={currentIntervention?.speaker_role}
              userRole={simState.user_role}
              activeSpeakerName={currentIntervention?.speaker_name}
              isSpeakingAudio={isSpeakingAudio}
              participants={simState.participants}
              isCinematic={false}
            />

            {/* Subtítulo Dinámico Estilo Transmisión Judicial */}
            {currentIntervention && (
              <div className="absolute bottom-3 sm:bottom-4 left-2.5 right-2.5 sm:left-4 sm:right-4 z-20 bg-[#14263D]/95 backdrop-blur-md border border-[#C5A15B]/50 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 shadow-2xl flex items-start space-x-2.5 sm:space-x-3 pointer-events-auto transition-all animate-fadeIn max-h-32 sm:max-h-36 overflow-y-auto">
                <div className="p-2 sm:p-2.5 rounded-xl bg-[#243F5B] text-[#C5A15B] border border-[#C5A15B]/40 shrink-0 mt-0.5">
                  <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[#C5A15B] text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 truncate">
                      <span className="truncate">{currentIntervention.speaker_name}</span>
                      <span className="text-[9px] sm:text-[10px] font-normal px-1.5 sm:px-2 py-0.5 rounded-full bg-[#243F5B] text-slate-200 border border-[#243F5B] uppercase shrink-0">
                        {currentIntervention.speaker_role}
                      </span>
                    </span>
                    {isSpeakingAudio && (
                      <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
                        <span className="text-[10px] sm:text-[11px] text-[#C5A15B] animate-pulse font-bold flex items-center space-x-1 bg-[#243F5B] px-2 py-0.5 rounded-full border border-[#C5A15B]/30">
                          <Volume2 className="w-3 h-3 text-[#C5A15B]" />
                          <span className="hidden xs:inline">Exponiendo...</span>
                        </span>
                        {onSkipAudio && (
                          <button
                            onClick={onSkipAudio}
                            className="px-2.5 py-1 rounded-lg bg-[#C5A15B] hover:bg-[#B38F48] text-[#14263D] font-bold text-xs transition-all cursor-pointer flex items-center space-x-1 shadow-sm"
                            title="Saltar locución y avanzar de inmediato"
                          >
                            <FastForward className="w-3 h-3 fill-current" />
                            <span>Saltar</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-white leading-relaxed text-[11.5px] sm:text-[13px] font-normal">
                    {currentIntervention.text}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* CARD 2: PANEL DE INTERACCIÓN Y RESPUESTAS */}
        {/* ======================================================== */}
        <div className="lg:col-span-4 min-h-[460px] lg:h-full flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
          {/* Cabecera del Panel */}
          <div className="p-3 border-b border-[#243F5B] bg-[#14263D] flex items-center justify-between text-white shrink-0">
            <div>
              <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#C5A15B]" />
                <span>Debate Procesal Forense</span>
              </h3>
              <p className="text-[10px] text-slate-300">Control de fidelidad fáctica y probatoria</p>
            </div>
          </div>

          {/* Panel Desplegable de Autos / Expediente */}
          {showDossier && (
            <div className="p-3 bg-[#F5F3EF] border-b border-slate-200 max-h-44 overflow-y-auto space-y-2 text-xs shrink-0">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#14263D] uppercase text-[10px] tracking-wider">
                  Hechos y Pruebas en Autos
                </span>
                <button
                  onClick={onToggleDossier}
                  className="text-[10px] text-slate-500 hover:text-[#14263D] font-semibold cursor-pointer"
                >
                  Ocultar
                </button>
              </div>
              <div className="space-y-1.5">
                {simState.facts.map((f, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-[#334155] shadow-xs">
                    <span className="font-bold text-[#14263D] mr-1.5">
                      H#{idx + 1} (Pág. {f.source_references[0]?.page_number || 1}):
                    </span>
                    {f.description}
                  </div>
                ))}
                {simState.evidences.map((e, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-[#334155] shadow-xs">
                    <span className="font-bold text-[#C5A15B] mr-1.5">Prueba ({e.evidence_type}):</span>
                    {e.name} - {e.description}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Historial de Intervenciones con Scroll */}
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-[120px] bg-[#F8F9FA]">
            {simState.interventions.map((item, idx) => (
              <div
                key={item.id || idx}
                className={`p-2.5 rounded-xl text-xs space-y-1 ${
                  item.is_user
                    ? 'bg-[#243F5B] text-white border border-[#243F5B] ml-4 shadow-xs'
                    : 'bg-white text-[#334155] border border-slate-200 mr-4 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className={item.is_user ? 'font-bold text-[#C5A15B]' : 'font-bold text-[#14263D]'}>
                    {item.speaker_name}
                  </span>
                  <span className={item.is_user ? 'text-slate-300 uppercase' : 'text-slate-400 uppercase'}>
                    {item.stage}
                  </span>
                </div>
                <p className={`leading-relaxed text-[11.5px] ${item.is_user ? 'text-slate-100' : 'text-[#334155]'}`}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          {/* Opciones de Decisión Táctica o Redacción Libre (Diferenciado visualmente del historial) */}
          <div className="p-3 border-t-2 border-[#C5A15B] bg-[#EDE8DD] space-y-2 shrink-0 shadow-inner">
            {simState.status === 'concluido' ||
            (simState.current_stage === 'concluido' && queueLength === 0 && !isSpeakingAudio) ||
            (currentIntervention?.stage === 'veredicto_final' &&
              (!currentIntervention?.options || currentIntervention.options.length === 0) &&
              queueLength === 0 &&
              !isSpeakingAudio) ? (
              <div className="p-3.5 rounded-xl bg-white border border-[#C5A15B] text-center space-y-2.5 shadow-md">
                <div className="flex items-center justify-center space-x-2 text-[#14263D] font-bold text-xs uppercase tracking-wider">
                  <Scale className="w-5 h-5 text-[#C5A15B]" />
                  <span>Audiencia Judicial Concluida</span>
                </div>
                <p className="text-[11px] text-[#334155] leading-relaxed">
                  El Tribunal ha deliberado y dictado el Veredicto Final definitivo. Procede a consultar el informe de evaluación académica y análisis forense.
                </p>
                <button
                  onClick={onEvaluate}
                  disabled={loading}
                  className="w-full py-2.5 bg-[#243F5B] hover:bg-[#1C3554] text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-md transition-all cursor-pointer"
                >
                  <Scale className="w-4 h-4 text-[#C5A15B]" />
                  <span>Consultar Sentencia y Evaluación Académica</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#14263D] text-white shadow-xs">
                  <span className="text-[11px] font-bold tracking-wide uppercase flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#C5A15B] shrink-0" />
                    <span>{isJudge ? 'Providencia y Dirección Judicial' : 'Turno de Intervención Procesal'}</span>
                  </span>
                  <span className="text-[10px] text-[#C5A15B] font-semibold">
                    Tu Respuesta
                  </span>
                </div>

                {/* Opciones estructuradas sugeridas */}
                {currentIntervention?.options && currentIntervention.options.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {currentIntervention.options.map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => {
                          onSelectOptionId(opt.id);
                          onChangeFreeText('');
                        }}
                        className={`p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                          selectedOptionId === opt.id
                            ? 'bg-[#F5F3EF] border-[#C5A15B] ring-2 ring-[#C5A15B]/40 shadow-xs'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] mb-0.5">
                          <span className="font-bold text-[#243F5B]">
                            {isJudge ? 'Decisión Judicial: ' : 'Táctica: '}{opt.legal_tactic || (isJudge ? 'Providencia' : 'Alegato')}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                              opt.risk_level === 'alto'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : opt.risk_level === 'medio'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            Riesgo {opt.risk_level}
                          </span>
                        </div>
                        <p className="text-[#334155] text-[11px] leading-tight">{opt.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Campo de texto libre */}
                <div>
                  <textarea
                    rows={2}
                    value={freeText}
                    onChange={(e) => {
                      onChangeFreeText(e.target.value);
                      onSelectOptionId(null);
                    }}
                    placeholder={isJudge ? "O dicte su propia providencia, requerimiento o fallo judicial..." : "O redacta tu propia alegación procesal..."}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-[#334155] placeholder-slate-400 focus:outline-none focus:border-[#243F5B] resize-none"
                  />
                </div>

                {/* Indicador de Orador en Estrados mientras habla */}
                {isSpeakingAudio && (
                  <div className="p-2 rounded-xl bg-[#F5F3EF] border border-[#C5A15B]/50 text-xs text-[#14263D] flex items-center justify-between shadow-xs">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-[#C5A15B] animate-ping shrink-0" />
                      <span className="leading-tight text-[10.5px]">
                        <strong>{currentIntervention?.speaker_name}</strong> expone en estrados...
                        {queueLength > 0 && (
                          <span className="text-[#243F5B] font-semibold ml-1">
                            ({queueLength} en espera)
                          </span>
                        )}
                      </span>
                    </div>
                    {onSkipAudio && (
                      <button
                        onClick={onSkipAudio}
                        className="px-2 py-0.5 bg-white hover:bg-slate-100 text-[#14263D] rounded text-[10px] font-bold border border-slate-300 shrink-0 cursor-pointer flex items-center space-x-1"
                      >
                        <span>Avanzar</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}

                {/* Acciones de turno: Formular Objeción / Apercibir o Pronunciar en Sala */}
                <div className="flex items-center space-x-2 pt-0.5">
                  {isJudge ? (
                    <button
                      onClick={() => {
                        onChangeFreeText('El Tribunal previene a las partes sobre el deber de conducirse con estricta pertinencia y respeto a la sala, bajo apercibimiento procesal.');
                        onSelectOptionId(null);
                      }}
                      disabled={loading || isSpeakingAudio}
                      className="px-2.5 sm:px-3 py-2 bg-[#243F5B] hover:bg-[#1C3554] disabled:opacity-50 text-[#C5A15B] font-bold rounded-lg text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-xs cursor-pointer border border-[#C5A15B]/40 shrink-0"
                      title="Apercibir a los letrados para mantener el orden procesal"
                    >
                      <Gavel className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
                      <span className="hidden sm:inline">Apercibir</span>
                    </button>
                  ) : (
                    <button
                      onClick={onOpenObjection}
                      disabled={loading || isSpeakingAudio}
                      className="px-2.5 sm:px-3 py-2 bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-xs cursor-pointer shrink-0"
                      title="Interponer objeción procesal en tiempo real"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Objeción</span>
                    </button>
                  )}

                  <button
                    onClick={onSubmitDecision}
                    disabled={loading || isSpeakingAudio || (!selectedOptionId && !freeText.trim())}
                    className="flex-1 py-2 bg-[#243F5B] hover:bg-[#1C3554] disabled:opacity-50 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center space-x-1.5 shadow-md cursor-pointer min-w-0"
                  >
                    {loading ? (
                      <span className="truncate">{isJudge ? 'Pronunciando resolución...' : 'Procesando alegato...'}</span>
                    ) : isSpeakingAudio ? (
                      <span className="truncate">{isJudge ? 'Escuchando a las partes...' : 'Atendiendo comparecencia...'}</span>
                    ) : (
                      <>
                        <span className="truncate">{isJudge ? 'Pronunciar en Sala' : 'Sostener en Audiencia'}</span>
                        {isJudge ? <Gavel className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />}
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* BARRA DE ESTADOS DEL EXPEDIENTE (UBICADA ABAJO DE LOS DOS CARDS) */}
      {/* ======================================================== */}
      <div className="bg-[#14263D] border border-[#243F5B] rounded-2xl p-3.5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        {/* Fases del Expediente */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 overflow-x-auto py-1 pb-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A15B] shrink-0 mr-1 hidden sm:inline">
            Estados del Expediente:
          </span>

          {/* 1. Expediente Judicial */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs bg-[#1C3554]/70 text-slate-300 border border-[#243F5B] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
            <span className="text-[11px] font-medium">1. Expediente Judicial</span>
          </div>

          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />

          {/* 2. Análisis Documental */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs bg-[#1C3554]/70 text-slate-300 border border-[#243F5B] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
            <span className="text-[11px] font-medium">2. Análisis Documental</span>
          </div>

          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />

          {/* 3. Asignación de Rol */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs bg-[#1C3554]/70 text-slate-300 border border-[#243F5B] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
            <span className="text-[11px] font-medium">3. Asignación de Rol</span>
          </div>

          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />

          {/* 4. Audiencia en Sala (FASE ACTIVA) */}
          <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs bg-[#243F5B] text-white border border-[#C5A15B]/80 shadow-sm font-semibold shrink-0">
            <Gavel className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
            <span className="text-[11px]">4. Audiencia en Sala</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          </div>

          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />

          {/* 5. Sentencia y Fallo */}
          <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs shrink-0 ${
            simState.status === 'concluido'
              ? 'bg-[#243F5B] text-white border border-[#C5A15B]'
              : 'text-slate-500 bg-[#0F1E31]/50 border border-[#243F5B]/40'
          }`}>
            <Scale className={`w-3.5 h-3.5 shrink-0 ${simState.status === 'concluido' ? 'text-[#C5A15B]' : 'text-slate-500'}`} />
            <span className="text-[11px]">5. Sentencia y Fallo</span>
          </div>
        </div>

        {/* Etapa Específica de la Audiencia */}
        <div className="flex items-center space-x-2 text-xs text-slate-300 md:pl-4 md:border-l md:border-[#243F5B] shrink-0">
          <span className="text-[#C5A15B] font-semibold text-[11px]">Etapa Oral:</span>
          <span className="px-2.5 py-1 rounded-lg bg-[#243F5B] text-white text-[11px] font-semibold uppercase tracking-wider border border-[#C5A15B]/30">
            {simState.current_stage.replace(/_/g, ' ')}
          </span>
        </div>
      </div>
    </div>
  );
};
