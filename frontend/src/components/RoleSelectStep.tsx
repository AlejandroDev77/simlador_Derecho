import React from 'react';
import { Gavel, CheckCircle2, Shield, User, Scale, AlertTriangle, Clock } from './Icons';
import type { LegalRole, Participant } from '../types';

interface RoleSelectStepProps {
  selectedRole: LegalRole;
  onSelectRole: (role: LegalRole) => void;
  selectedDuration?: number;
  onSelectDuration?: (minutes: number) => void;
  loading: boolean;
  onStartSimulation: () => void;
  participants?: Participant[];
}

export const RoleSelectStep: React.FC<RoleSelectStepProps> = ({
  selectedRole,
  onSelectRole,
  selectedDuration = 5,
  onSelectDuration,
  loading,
  onStartSimulation,
  participants = []
}) => {
  const findByRole = (roles: string[]) => {
    for (const role of roles) {
      const match = participants.find((p) => p.role === role);
      if (match) return match;
    }
    return undefined;
  };
  const plaintiffCounsel = findByRole(['abogado_demandante', 'fiscal']);
  const defenseCounsel = findByRole(['abogado_demandado']);
  const judgeParticipant = findByRole(['juez']);

  const plaintiffCounselFemale = plaintiffCounsel?.gender === 'female';
  const defenseCounselFemale = defenseCounsel?.gender === 'female';
  const judgeFemale = judgeParticipant?.gender === 'female';

  const plaintiffRoleTitle = plaintiffCounselFemale
    ? 'Abogada del Demandante / Acusación'
    : 'Abogado del Demandante / Acusación';
  const defenseRoleTitle = defenseCounsel
    ? (defenseCounselFemale ? 'Abogada del Demandado / Defensa' : 'Abogado del Demandado / Defensa')
    : 'Abogada del Demandado / Defensa';

  const roleOptions: {
    role: LegalRole;
    title: string;
    stagePosition: string;
    detectedPerson?: string;
    detectedGender?: string;
    desc: string;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
  }[] = [
    {
      role: 'abogado_demandante',
      title: plaintiffRoleTitle,
      stagePosition: 'Mesa de la Acusación (Izquierda)',
      detectedPerson: plaintiffCounsel?.name,
      detectedGender: plaintiffCounsel ? (plaintiffCounselFemale ? 'Mujer (Voz y Avatar Femenino)' : 'Hombre (Voz y Avatar Masculino)') : undefined,
      desc: 'Sostendrás la pretensión de condena o estimación de demanda, formulando alegatos orales e incorporando pruebas de autos.',
      icon: User
    },
    {
      role: 'abogado_demandado',
      title: defenseRoleTitle,
      stagePosition: 'Mesa de la Defensa (Derecha)',
      detectedPerson: defenseCounsel?.name,
      detectedGender: defenseCounsel ? (defenseCounselFemale ? 'Mujer (Voz y Avatar Femenino)' : 'Hombre (Voz y Avatar Masculino)') : undefined,
      desc: 'Formularás la contradicción procesal, excepciones jurídicas y desacreditación probatoria para desvirtuar las imputaciones.',
      icon: Shield
    },
    {
      role: 'juez',
      title: judgeFemale ? 'Jueza Presidente del Tribunal' : 'Juez Presidente del Tribunal',
      stagePosition: 'Estrado Presidencial Central',
      detectedPerson: judgeParticipant?.name,
      detectedGender: judgeParticipant ? (judgeFemale ? 'Mujer (Voz Femenina)' : 'Hombre (Voz Masculina)') : undefined,
      desc: 'Dirigirás la vista oral plenaria, moderarás las intervenciones de las partes, resolverás objeciones y dictarás el veredicto final.',
      icon: Scale
    }
  ];

  return (
    <div className="max-w-4xl mx-auto my-auto w-full bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-4 sm:p-10 space-y-5 sm:space-y-6 shadow-xl font-sans">
      {/* Encabezado Institucional */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#14263D]/5 border border-[#243F5B]/20 text-[#14263D] text-xs font-semibold mb-1">
          <Shield className="w-3.5 h-3.5 text-[#C5A15B]" />
          <span>Fase 3 • Personación Procesal</span>
        </div>
        <h2 className="text-2xl font-bold text-[#14263D]">Asignación de Rol en Audiencia</h2>
        <p className="text-xs text-[#64748B] max-w-lg mx-auto leading-relaxed">
          Seleccione la posición procesal que ejercerá en estrados. Los restantes intervinientes comparecerán de forma autónoma respetando las constancias del expediente.
        </p>
      </div>

      {/* Tarjeta de Alerta Institucional: Exclusividad de 3 Roles en Demo */}
      <div className="p-4 bg-[#F5F3EF] border-l-4 border-[#C5A15B] rounded-r-2xl flex items-start space-x-3 text-xs shadow-xs">
        <AlertTriangle className="w-5 h-5 text-[#C5A15B] shrink-0 mt-0.5" />
        <div className="space-y-1 text-[#334155]">
          <strong className="block text-[#14263D] font-bold text-[11px] uppercase tracking-wider">
            Aviso de Disponibilidad Procesal • Versión Demostración
          </strong>
          <p className="leading-relaxed text-[11.5px]">
            Esta versión de prueba cuenta con <strong>3 roles procesales activos y simulables</strong> en sala: 
            <em> Abogado de la Acusación</em>, <em>Abogada de la Defensa</em> y <em>Juez Presidente del Tribunal</em>. 
            Las partes materiales (demandante y demandado) comparecen en estrados asistidos por sus letrados.
          </p>
        </div>
      </div>

      {/* Cuadrícula de los 3 Roles Simulables */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roleOptions.map((opt) => {
          const isSelected = selectedRole === opt.role;
          const IconComp = opt.icon;

          return (
            <div
              key={opt.role}
              onClick={() => onSelectRole(opt.role)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-4 ${
                isSelected
                  ? 'bg-[#14263D]/5 border-[#243F5B] ring-2 ring-[#243F5B]/30 shadow-md border-t-4 border-t-[#C5A15B]'
                  : 'bg-[#F5F3EF]/70 border-[#E2E8F0] hover:border-slate-300 hover:bg-[#F5F3EF]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-xs ${
                    isSelected
                      ? 'bg-[#243F5B] text-[#C5A15B] border-[#C5A15B]/50'
                      : 'bg-white text-slate-500 border-slate-200'
                  }`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  {isSelected && (
                    <span className="flex items-center space-x-1 text-[10px] font-bold text-[#243F5B] bg-[#243F5B]/10 px-2 py-0.5 rounded-full border border-[#243F5B]/20">
                      <CheckCircle2 className="w-3 h-3 text-[#C5A15B]" />
                      <span>Seleccionado</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-sm text-[#14263D] leading-tight">{opt.title}</h3>
                  <span className="text-[10px] text-[#C5A15B] font-semibold block mt-0.5">
                    {opt.stagePosition}
                  </span>
                  {opt.detectedPerson && (
                    <span className="text-[10px] text-[#243F5B] bg-white/80 border border-[#E2E8F0] rounded px-1.5 py-0.5 inline-block mt-1 font-medium">
                      {opt.detectedPerson} {opt.detectedGender ? `• ${opt.detectedGender}` : ''}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#64748B] leading-relaxed">
                  {opt.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/60">
                <span className={`text-[10.5px] font-semibold block ${
                  isSelected ? 'text-[#243F5B]' : 'text-slate-400'
                }`}>
                  {isSelected ? '✓ Rol asignado a tu usuario' : 'Haga clic para asumir este rol'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* SELECTOR DE DURACIÓN PREVISTA DE LA AUDIENCIA (3, 5, 10, 20 MIN) */}
      {/* ======================================================== */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 pb-2">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-[#C5A15B]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#14263D]">
              Duración Prevista de la Audiencia
            </h3>
          </div>
          <span className="text-[11px] text-[#64748B]">
            Determina el número de rondas e interacciones en alegatos y contraargumentos
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              minutes: 3,
              label: '3 minutos',
              title: 'Audiencia Exprés',
              badge: '~6 turnos',
              desc: '1 ronda directa por etapa. Alegatos concisos y pase ágil.'
            },
            {
              minutes: 5,
              label: '5 minutos',
              title: 'Audiencia Estándar',
              badge: '~8 turnos',
              desc: 'Ritmo procesal equilibrado con réplica y objeciones.'
            },
            {
              minutes: 10,
              label: '10 minutos',
              title: 'Audiencia Profundizada',
              badge: '~12 turnos',
              desc: '2 rondas de debate fáctico y valoración de pruebas de autos.'
            },
            {
              minutes: 20,
              label: '20 minutos',
              title: 'Audiencia Integral',
              badge: '~18 turnos',
              desc: '3-4 rondas con interrogatorio exhaustivo y contradicción plena.'
            }
          ].map((d) => {
            const isSelected = selectedDuration === d.minutes;
            return (
              <div
                key={d.minutes}
                onClick={() => onSelectDuration && onSelectDuration(d.minutes)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-2 text-left ${
                  isSelected
                    ? 'bg-[#14263D] text-white border-[#C5A15B] shadow-md ring-2 ring-[#C5A15B]/30'
                    : 'bg-[#F5F3EF]/60 hover:bg-[#F5F3EF] border-[#E2E8F0] text-[#334155]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold ${isSelected ? 'text-[#C5A15B]' : 'text-[#14263D]'}`}>
                    {d.label}
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                    isSelected ? 'bg-[#243F5B] text-white border border-[#C5A15B]/40' : 'bg-white text-slate-600 border border-slate-200'
                  }`}>
                    {d.badge}
                  </span>
                </div>
                <div>
                  <h4 className={`text-[11px] font-bold ${isSelected ? 'text-white' : 'text-[#14263D]'}`}>
                    {d.title}
                  </h4>
                  <p className={`text-[10px] leading-snug mt-1 ${isSelected ? 'text-slate-300' : 'text-[#64748B]'}`}>
                    {d.desc}
                  </p>
                </div>
                <div className="pt-1">
                  <span className={`text-[9px] font-semibold block ${isSelected ? 'text-[#C5A15B]' : 'text-slate-400'}`}>
                    {isSelected ? '✓ Seleccionado' : 'Elegir'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Botón de Ingreso a Sala */}
      <button
        onClick={onStartSimulation}
        disabled={loading}
        className="w-full py-3.5 bg-[#243F5B] hover:bg-[#14263D] text-white font-bold rounded-xl flex items-center justify-center space-x-2 transition-all shadow-md shadow-[#243F5B]/20 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <span>Constituyendo la Sala de Audiencias...</span>
        ) : (
          <>
            <Gavel className="w-4 h-4 text-[#C5A15B]" />
            <span>Constituir Tribunal e Ingresar a Sala</span>
          </>
        )}
      </button>
    </div>
  );
};
