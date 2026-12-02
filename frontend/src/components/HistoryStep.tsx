import React, { useState, useEffect } from 'react';
import {
  FileText, Scale, CheckCircle2, AlertTriangle, AlertCircle, Clock,
  ArrowRight, RotateCcw, Printer, Shield, BookOpen, Award, Layers, Eye, ChevronRight, Play
} from './Icons';
import { API_BASE_URL } from '../services/apiClient';
import { simulationService } from '../services/simulationService';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import type {
  SimulationHistoryItem,
  SimulationDetailResponse,
  SimulationAnalyticsResponse
} from '../types';

interface HistoryStepProps {
  onBackToSimulation: () => void;
  onStartNewCase: () => void;
  onResumeSimulation?: (sessionId: string) => void;
  onRestartCase?: (caseFileId: string, userRole: string, durationMinutes?: number) => void;
}

export const HistoryStep: React.FC<HistoryStepProps> = ({
  onBackToSimulation,
  onStartNewCase,
  onResumeSimulation,
  onRestartCase
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'detail' | 'analytics'>('list');
  const [historyList, setHistoryList] = useState<SimulationHistoryItem[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [sessionDetail, setSessionDetail] = useState<SimulationDetailResponse | null>(null);
  const [analytics, setAnalytics] = useState<SimulationAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('todos');
  const [filterStatus, setFilterStatus] = useState('todos');

  // Visor de PDF Original (prioritario) y vistas opcionales
  const [docViewMode, setDocViewMode] = useState<'original' | 'pages'>('original');
  const [showOptionalSummary, setShowOptionalSummary] = useState<boolean>(false);
  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  const [pageSearch, setPageSearch] = useState<string>('');
  const [originalTxtContent, setOriginalTxtContent] = useState<string | null>(null);

  useEffect(() => {
    const cf = sessionDetail?.case;
    if (cf?.has_original_file && cf.id && (cf.file_type || '').toLowerCase() === 'txt') {
      let cancelled = false;
      fetch(`${API_BASE_URL}/cases/${cf.id}/file`)
        .then((r) => (r.ok ? r.text() : ''))
        .then((txt) => {
          if (!cancelled) setOriginalTxtContent(txt);
        })
        .catch(() => {
          if (!cancelled) setOriginalTxtContent(null);
        });
      return () => {
        cancelled = true;
      };
    }
    setOriginalTxtContent(null);
  }, [sessionDetail]);

  const loadData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [histRes, analyticsRes] = await Promise.all([
        simulationService.getHistory(),
        simulationService.getAnalytics()
      ]);
      setHistoryList(histRes.history || []);
      setAnalytics(analyticsRes);
    } catch (err: unknown) {
      console.error('Error cargando historial:', err);
      setErrorMsg('No se pudo sincronizar el historial desde la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectSession = async (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setDetailLoading(true);
    try {
      const detail = await simulationService.getHistoryDetail(sessionId);
      setSessionDetail(detail);
      setCurrentPageIdx(0);
      setPageSearch('');
      setShowOptionalSummary(false);
      setDocViewMode(detail.case.has_original_file ? 'original' : 'pages');
      setActiveTab('detail');
    } catch (err) {
      console.error('Error cargando detalle:', err);
      alert('No se pudo cargar el detalle de la causa.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('¿Estás seguro de eliminar este registro histórico de la base de datos?')) return;
    try {
      await simulationService.deleteHistoryItem(sessionId);
      setHistoryList((prev) => prev.filter((item) => item.session_id !== sessionId));
      if (selectedSessionId === sessionId) {
        setSessionDetail(null);
        setSelectedSessionId(null);
        setActiveTab('list');
      }
      // Actualizar analíticas
      const an = await simulationService.getAnalytics();
      setAnalytics(an);
    } catch (err) {
      console.error('Error eliminando sesión:', err);
      alert('Error al eliminar la sesión de la base de datos.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Filtrado de causas
  const filteredList = historyList.filter((item) => {
    const matchesSearch =
      (item.case_title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.case_number || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'todos' || item.user_role === filterRole;
    const matchesStatus = filterStatus === 'todos' || item.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return 'Sin fecha';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('es-BO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'juez': return 'Magistrado Presidente';
      case 'abogado_demandante': return 'Letrado Acusación';
      case 'fiscal': return 'Ministerio Fiscal';
      case 'abogado_defensor':
      case 'abogado_demandado': return 'Letrado Defensor';
      case 'demandante': return 'Parte Demandante';
      case 'demandado': return 'Parte Demandada';
      default: return role;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F5F3EF] min-h-0 overflow-y-auto overflow-x-hidden print:bg-white print:overflow-visible">
      {/* ======================================================== */}
      {/* ENCABEZADO INSTITUCIONAL */}
      {/* ======================================================== */}
      <div className="bg-[#14263D] text-white border-b border-[#243F5B] px-3 sm:px-6 py-3.5 sm:py-5 shadow-lg shrink-0 print:border-b-2 print:border-black">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center space-x-3 sm:space-x-3.5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#243F5B] border border-[#C5A15B]/60 flex items-center justify-center text-[#C5A15B] shadow-inner shrink-0">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-[#C5A15B]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C5A15B]">
                  Jurissim • Registro de Causas y Analíticas
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#243F5B] text-[#C5A15B] border border-[#C5A15B]/30 hidden sm:inline">
                  Archivo Judicial
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Historial de Audiencias y Reportes
              </h1>
              <p className="text-xs text-slate-300 hidden sm:block">
                Seguimiento de intervenciones, control de fidelidad forense y rúbricas evaluativas de sala
              </p>
            </div>
          </div>

          {/* Botones de acción superior */}
          <div className="flex items-center space-x-2 self-stretch sm:self-auto justify-end print:hidden">
            <button
              onClick={loadData}
              className="px-3 py-2 rounded-xl bg-[#243F5B] hover:bg-[#1C3554] text-xs font-semibold text-slate-200 border border-[#C5A15B]/30 transition-all flex items-center space-x-1.5 cursor-pointer"
              title="Recargar datos de la base de datos"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span className="hidden sm:inline">Sincronizar BD</span>
            </button>
            <button
              onClick={onStartNewCase}
              className="px-4 py-2 rounded-xl bg-[#C5A15B] hover:bg-[#B38F48] text-[#14263D] text-xs font-bold shadow-md transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <span>+ Nueva Causa</span>
            </button>
          </div>
        </div>

        {/* Pestañas de Navegación del Historial */}
        <div className="max-w-7xl mx-auto mt-4 sm:mt-6 flex items-center space-x-2 border-b border-[#243F5B]/60 overflow-x-auto print:hidden pb-0.5">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-bold transition-all border-b-2 flex items-center space-x-2 shrink-0 cursor-pointer ${
              activeTab === 'list'
                ? 'border-[#C5A15B] text-[#C5A15B] bg-[#243F5B]/40 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Causas Registradas ({historyList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-bold transition-all border-b-2 flex items-center space-x-2 shrink-0 cursor-pointer ${
              activeTab === 'analytics'
                ? 'border-[#C5A15B] text-[#C5A15B] bg-[#243F5B]/40 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Reportes y Analíticas</span>
          </button>

          {sessionDetail && (
            <button
              onClick={() => setActiveTab('detail')}
              className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center space-x-2 ${
                activeTab === 'detail'
                  ? 'border-[#C5A15B] text-[#C5A15B] bg-[#243F5B]/40 rounded-t-lg'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Detalle de Audiencia</span>
            </button>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* CONTENIDO PRINCIPAL POR PESTAÑAS */}
      {/* ======================================================== */}
      <div className="max-w-7xl mx-auto w-full p-3 sm:p-6 flex-1 flex flex-col min-w-0">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500">
            <div className="w-10 h-10 border-4 border-[#C5A15B] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold text-[#14263D]">Consultando registro histórico de audiencias...</p>
            <p className="text-xs text-slate-500 mt-1">Cargando expedientes y evaluaciones</p>
          </div>
        ) : errorMsg ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-800 flex items-center space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
            <div>
              <p className="font-bold text-sm">Aviso de conexión</p>
              <p className="text-xs text-red-700">{errorMsg}</p>
            </div>
          </div>
        ) : (
          <>
            {/* ======================================================== */}
            {/* TAB 1: LISTADO DE CAUSAS REGISTRADAS */}
            {/* ======================================================== */}
            {activeTab === 'list' && (
              <div className="space-y-4">
                {/* Filtros y Búsqueda */}
                <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3">
                  <div className="w-full md:w-80 relative">
                    <input
                      type="text"
                      placeholder="Buscar por carátula o número..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-3.5 py-2 pl-9 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#C5A15B] text-slate-800 bg-slate-50"
                    />
                    <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto">
                    <select
                      value={filterRole}
                      onChange={(e) => setFilterRole(e.target.value)}
                      className="w-full sm:w-auto px-2.5 sm:px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#C5A15B]"
                    >
                      <option value="todos">Todos los Roles</option>
                      <option value="juez">Magistrado Presidente</option>
                      <option value="abogado_demandante">Letrado Acusador</option>
                      <option value="abogado_defensor">Letrado Defensor</option>
                    </select>

                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full sm:w-auto px-2.5 sm:px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#C5A15B]"
                    >
                      <option value="todos">Todos los Estados</option>
                      <option value="concluido">Concluido (Sentenciado)</option>
                      <option value="en_curso">En Curso</option>
                    </select>
                  </div>
                </div>

                {/* Listado */}
                {filteredList.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#EDE8DD] flex items-center justify-center text-[#14263D] mx-auto">
                      <Scale className="w-8 h-8 text-[#C5A15B]" />
                    </div>
                    <div className="max-w-md mx-auto">
                      <h3 className="text-base font-bold text-[#14263D]">No hay audiencias registradas todavía</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Inicia una simulación de audiencia o sube un expediente para que sus intervenciones, respuestas y sentencias queden registradas en el historial.
                      </p>
                    </div>
                    <button
                      onClick={onStartNewCase}
                      className="px-5 py-2.5 bg-[#14263D] hover:bg-[#243F5B] text-white text-xs font-bold rounded-xl shadow-md transition-all"
                    >
                      Comenzar Primera Causa
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredList.map((item) => {
                      const isConcluded = item.status === 'concluido';
                      const avgScore = item.evaluation?.average_score;
                      return (
                        <div
                          key={item.session_id}
                          onClick={() => handleSelectSession(item.session_id)}
                          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-[#C5A15B]/80 transition-all cursor-pointer flex flex-col justify-between group"
                        >
                          <div>
                            {/* Fila superior de badges */}
                            <div className="flex items-center justify-between mb-2.5">
                              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-[#EDE8DD] text-[#14263D] border border-[#C5A15B]/40">
                                {item.process_type}
                              </span>
                              <div className="flex items-center space-x-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                    isConcluded
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                                  }`}
                                >
                                  {isConcluded ? 'Sentencia Dictada' : 'En Debate Oral'}
                                </span>
                              </div>
                            </div>

                            {/* Título y Causa */}
                            <h4 className="text-sm font-bold text-[#14263D] group-hover:text-[#243F5B] transition-colors line-clamp-2 leading-snug">
                              {item.case_title}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-1 flex items-center space-x-1">
                              <span className="font-semibold text-slate-600">Nº Causa:</span>
                              <span>{item.case_number}</span>
                            </p>

                            {/* Info de intervención y rol */}
                            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <span className="text-[10px] uppercase text-slate-400 block font-semibold">Rol Asumido</span>
                                <span className="text-[11px] font-bold text-[#14263D]">
                                  {getRoleLabel(item.user_role)}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase text-slate-400 block font-semibold">Fecha y Hora</span>
                                <span className="text-[11px] text-slate-600 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  {formatDate(item.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Pie de la tarjeta */}
                          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center space-x-2 text-xs text-slate-500">
                              <span>{item.total_interventions} turnos</span>
                              <span>•</span>
                              <span>{item.total_decisions} alegatos</span>
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap">
                              {!isConcluded && onResumeSimulation && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onResumeSimulation(item.session_id);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#14263D] hover:bg-[#243F5B] text-[#C5A15B] border border-[#C5A15B]/60 text-[11px] font-bold flex items-center space-x-1 shadow-xs cursor-pointer"
                                  title="Reanudar audiencia desde el último turno guardado"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>Continuar</span>
                                </button>
                              )}

                              {onRestartCase && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onRestartCase(item.case_file_id, item.user_role, item.duration_minutes);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#F5F3EF] hover:bg-slate-200 text-[#14263D] border border-slate-300 text-[11px] font-semibold flex items-center space-x-1 cursor-pointer"
                                  title="Reiniciar simulación con este expediente desde el principio"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>Reiniciar</span>
                                </button>
                              )}

                              {avgScore !== undefined && avgScore !== null ? (
                                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                  avgScore >= 80 ? 'bg-emerald-100 text-emerald-800' :
                                  avgScore >= 65 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {avgScore}/100
                                </span>
                              ) : (
                                <span className="text-xs text-[#C5A15B] font-semibold flex items-center gap-1 ml-1">
                                  Ver <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 2: DETALLE COMPLETO DE LA CAUSA */}
            {/* ======================================================== */}
            {activeTab === 'detail' && sessionDetail && (
              <div className="space-y-6">
                {/* Barra de Navegación del Detalle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
                  <button
                    onClick={() => setActiveTab('list')}
                    className="text-xs font-semibold text-[#14263D] hover:text-[#C5A15B] transition-colors flex items-center space-x-1.5 self-start cursor-pointer"
                  >
                    <span>← Volver al listado de causas</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {sessionDetail.session.status !== 'concluido' && onResumeSimulation && (
                      <button
                        type="button"
                        onClick={() => onResumeSimulation(sessionDetail.session.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#14263D] hover:bg-[#243F5B] border border-[#C5A15B] text-xs font-bold text-[#C5A15B] shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Continuar Audiencia</span>
                      </button>
                    )}

                    {(sessionDetail.session.case_file_id || sessionDetail.case.id) && onRestartCase && (
                      <button
                        type="button"
                        onClick={() =>
                          onRestartCase(
                            (sessionDetail.session.case_file_id || sessionDetail.case.id)!,
                            sessionDetail.session.user_role,
                            sessionDetail.session.duration_minutes
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#F5F3EF] hover:bg-slate-200 border border-slate-300 text-xs font-semibold text-[#14263D] shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#14263D]" />
                        <span>Reiniciar Simulación</span>
                      </button>
                    )}

                    <button
                      onClick={handlePrint}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      <span>Imprimir Informe</span>
                    </button>
                    <button
                      onClick={(e) => handleDeleteSession(sessionDetail.session.id, e)}
                      className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-semibold text-red-700 transition-all cursor-pointer"
                    >
                      Eliminar Registro
                    </button>
                  </div>
                </div>

                {/* Ficha Institucional Superior */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#EDE8DD] text-[#14263D] border border-[#C5A15B]/50">
                          {sessionDetail.case.process_type}
                        </span>
                        <span className="text-xs text-slate-500">
                          Expediente: <strong className="text-slate-800">{sessionDetail.case.case_number}</strong>
                        </span>
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-[#14263D] leading-tight break-words">
                        {sessionDetail.case.case_title}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 break-words">
                        Jurisdicción: {sessionDetail.case.jurisdiction} • Registrado el {formatDate(sessionDetail.session.created_at)}
                      </p>
                    </div>

                    {sessionDetail.evaluation && (
                      <div className="p-4 rounded-xl bg-[#14263D] text-white flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:space-x-4 shrink-0 shadow-md">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-[#C5A15B] block">Calificación Académica</span>
                          <span className="text-2xl font-black text-white">
                            {sessionDetail.evaluation.average_score} <span className="text-xs font-normal text-slate-300">/ 100</span>
                          </span>
                        </div>
                        <div className="pt-2 sm:pt-0 sm:pl-4 border-t sm:border-t-0 sm:border-l border-[#243F5B] text-xs space-y-0.5 w-full sm:w-auto">
                          <div>Coherencia: <strong>{sessionDetail.evaluation.score_coherence}</strong></div>
                          <div>Fidelidad: <strong>{sessionDetail.evaluation.score_fidelity_to_facts}</strong></div>
                          <div>Pruebas: <strong>{sessionDetail.evaluation.score_evidence_usage}</strong></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Resumen del Caso (Opcional) */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowOptionalSummary((prev) => !prev)}
                      className="text-xs font-semibold text-[#243F5B] hover:text-[#14263D] flex items-center space-x-1.5 cursor-pointer print:hidden"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#C5A15B]" />
                      <span>
                        {showOptionalSummary
                          ? 'Ocultar síntesis de la controversia'
                          : 'Ver síntesis de la controversia (Opcional)'}
                      </span>
                    </button>

                    {(showOptionalSummary) && (
                      <div className="mt-2.5 text-xs text-slate-700 leading-relaxed bg-[#F5F3EF] p-4 rounded-xl border border-slate-200 animate-fadeIn">
                        <span className="font-bold text-[#14263D] block mb-1">
                          Síntesis de la Controversia:
                        </span>
                        {sessionDetail.case.summary}
                      </div>
                    )}
                  </div>
                </div>

                {/* Sección 0: Visor Literal del PDF / Documento Original Subido por el Usuario */}
                {(() => {
                  const casePages = sessionDetail.case.pages || [];
                  const totalPages = casePages.length || sessionDetail.case.page_count || 0;
                  const safePageIdx = Math.min(currentPageIdx, Math.max(0, casePages.length - 1));
                  const activePage = casePages[safePageIdx];
                  const hasOriginal = Boolean(sessionDetail.case.has_original_file && sessionDetail.case.id);
                  const originalFileUrl = hasOriginal ? `${API_BASE_URL}/cases/${sessionDetail.case.id}/file` : null;
                  const fileTypeLower = (sessionDetail.case.file_type || 'pdf').toLowerCase();
                  const isInlinePreviewable = hasOriginal && (fileTypeLower === 'pdf' || fileTypeLower === 'txt');
                  const sizeKb = sessionDetail.case.file_size
                    ? Math.max(1, Math.round(sessionDetail.case.file_size / 1024))
                    : null;

                  return (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4 print:hidden">
                      {/* Cabecera del Visor Documental */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                        <div className="flex items-start sm:items-center space-x-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#14263D] border border-[#C5A15B]/50 flex items-center justify-center text-[#C5A15B] shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-bold text-[#14263D] flex flex-wrap items-center gap-1.5 sm:gap-2">
                              <span>Documento Original del Expediente</span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EDE8DD] text-[#14263D] border border-[#C5A15B]/40 uppercase font-bold">
                                {fileTypeLower}
                              </span>
                              {totalPages > 0 && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                                  {totalPages} {totalPages === 1 ? 'página' : 'páginas'}
                                </span>
                              )}
                              {sizeKb !== null && (
                                <span className="text-[10px] text-slate-500 font-medium">
                                  • {sizeKb} KB
                                </span>
                              )}
                            </h3>
                            <p className="text-[11px] text-slate-500 truncate max-w-full">
                              Archivo subido: <strong className="text-slate-700">{sessionDetail.case.filename}</strong>
                            </p>
                          </div>
                        </div>

                        {/* Controles: Original literal primero, texto extraído opcional */}
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => setDocViewMode('original')}
                            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center space-x-1.5 cursor-pointer ${
                              docViewMode === 'original'
                                ? 'bg-[#14263D] text-[#C5A15B] border-[#C5A15B]'
                                : 'bg-[#F5F3EF] hover:bg-slate-200 text-[#14263D] border-slate-300'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Archivo Original</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDocViewMode('pages')}
                            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center space-x-1.5 cursor-pointer ${
                              docViewMode === 'pages'
                                ? 'bg-[#14263D] text-[#C5A15B] border-[#C5A15B]'
                                : 'bg-[#F5F3EF] hover:bg-slate-200 text-[#14263D] border-slate-300'
                            }`}
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Texto por Páginas ({casePages.length})</span>
                          </button>

                          {originalFileUrl && (
                            <a
                              href={originalFileUrl}
                              download={sessionDetail.case.filename}
                              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#C5A15B] hover:bg-[#B38F48] text-[#14263D] text-xs font-bold transition-all shadow-xs"
                            >
                              Descargar
                            </a>
                          )}
                        </div>
                      </div>

                      {/* MODO 1: ARCHIVO ORIGINAL LITERAL SUBIDO POR EL USUARIO */}
                      {docViewMode === 'original' && (
                        <div className="space-y-2">
                          {originalFileUrl ? (
                            fileTypeLower === 'pdf' ? (
                              <PdfCanvasViewer
                                url={originalFileUrl}
                                filename={sessionDetail.case.filename}
                              />
                            ) : fileTypeLower === 'txt' ? (
                              <div className="bg-[#FDFBF7] border border-[#E2D9C5] rounded-xl p-4 sm:p-5 shadow-inner max-h-[460px] overflow-y-auto">
                                <pre className="text-xs font-serif text-slate-800 whitespace-pre-wrap leading-relaxed break-words">
                                  {originalTxtContent ?? 'Cargando archivo original...'}
                                </pre>
                              </div>
                            ) : (
                              <div className="p-5 text-center bg-[#F5F3EF] rounded-xl border border-slate-200 space-y-3">
                                <p className="text-xs text-slate-700 font-medium">
                                  El archivo original es un documento <strong>.{fileTypeLower}</strong> ({sessionDetail.case.filename}).
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-2">
                                  <a
                                    href={originalFileUrl}
                                    download={sessionDetail.case.filename}
                                    className="px-4 py-2 rounded-xl bg-[#14263D] text-[#C5A15B] text-xs font-bold shadow-sm"
                                  >
                                    Descargar Archivo Original
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => setDocViewMode('pages')}
                                    className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-[#14263D] cursor-pointer"
                                  >
                                    Ver texto por páginas
                                  </button>
                                </div>
                              </div>
                            )
                          ) : (
                            <div className="p-5 text-center bg-[#F5F3EF] rounded-xl border border-slate-200 space-y-3">
                              <p className="text-xs text-slate-700 leading-relaxed">
                                Esta causa fue registrada antes de habilitar el almacenamiento literal del PDF en disco.
                                Todos los expedientes que subas o escanees a partir de ahora mostrarán aquí su archivo PDF original completo.
                              </p>
                              {casePages.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setDocViewMode('pages')}
                                  className="px-4 py-2 rounded-xl bg-[#14263D] text-[#C5A15B] text-xs font-bold shadow-xs cursor-pointer"
                                >
                                  Ver texto extraído por páginas ({casePages.length})
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* MODO 2 (OPCIONAL): NAVEGADOR DE TEXTO EXTRAÍDO POR PÁGINAS */}
                      {docViewMode === 'pages' && (
                        <div className="space-y-3">
                          {casePages.length === 0 ? (
                            <p className="text-xs text-slate-500 italic py-4 text-center bg-[#F5F3EF] rounded-xl">
                              No hay páginas extraídas almacenadas para este expediente.
                            </p>
                          ) : (
                            <>
                              {/* Barra de Búsqueda y Controles de Paginación */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#F5F3EF] p-3 rounded-xl border border-slate-200">
                                <input
                                  type="text"
                                  value={pageSearch}
                                  onChange={(e) => setPageSearch(e.target.value)}
                                  placeholder="Buscar palabra clave en las páginas del expediente..."
                                  className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#243F5B]"
                                />

                                <div className="flex items-center justify-between sm:justify-end space-x-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setCurrentPageIdx((p) => Math.max(0, p - 1))}
                                    disabled={safePageIdx === 0}
                                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#14263D] disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                  >
                                    ← Anterior
                                  </button>
                                  <span className="text-xs font-bold text-[#14263D] px-2">
                                    Pág. {activePage?.page || safePageIdx + 1} / {casePages.length}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setCurrentPageIdx((p) => Math.min(casePages.length - 1, p + 1))}
                                    disabled={safePageIdx >= casePages.length - 1}
                                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#14263D] disabled:opacity-40 hover:bg-slate-50 cursor-pointer flex items-center space-x-1"
                                  >
                                    <span>Siguiente</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Selector Rápido de Páginas (Folios) */}
                              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                {casePages.map((p, idx) => {
                                  const isSelected = idx === safePageIdx;
                                  const matchesSearch =
                                    pageSearch.trim().length > 0 &&
                                    (p.text || '').toLowerCase().includes(pageSearch.trim().toLowerCase());
                                  return (
                                    <button
                                      key={p.page || idx}
                                      type="button"
                                      onClick={() => setCurrentPageIdx(idx)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all shrink-0 cursor-pointer ${
                                        isSelected
                                          ? 'bg-[#14263D] text-[#C5A15B] border-[#C5A15B] shadow-xs'
                                          : matchesSearch
                                          ? 'bg-amber-100 text-amber-900 border-amber-400'
                                          : 'bg-white text-slate-600 border-slate-200 hover:border-[#243F5B]'
                                      }`}
                                    >
                                      Pág. {p.page || idx + 1}
                                      {matchesSearch && ' •'}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Hoja / Folio Activo */}
                              {activePage && (
                                <div className="bg-[#FDFBF7] border border-[#E2D9C5] rounded-xl p-5 sm:p-6 shadow-inner space-y-3">
                                  <div className="flex items-center justify-between border-b border-[#E2D9C5] pb-2 text-[11px]">
                                    <span className="font-bold uppercase tracking-wider text-[#14263D]">
                                      Folio N° {activePage.page || safePageIdx + 1}
                                    </span>
                                    <span className="text-slate-500">
                                      {(activePage.text || '').length} caracteres
                                    </span>
                                  </div>
                                  <div className="max-h-[420px] overflow-y-auto pr-2 text-[12.5px] sm:text-[13px] font-serif text-slate-800 leading-relaxed whitespace-pre-wrap">
                                    {activePage.text?.trim()
                                      ? activePage.text
                                      : '(Esta página no contiene texto legible o se encuentra en blanco.)'}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Sección 1: Historial de Respuestas del Estudiante */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-[#14263D] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#C5A15B] shrink-0" />
                      <span>Historial de Respuestas y Alegatos ({sessionDetail.decisions.length})</span>
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      Rol: <strong>{getRoleLabel(sessionDetail.session.user_role)}</strong>
                    </span>
                  </div>

                  {sessionDetail.decisions.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4">No se registraron alegatos interactivos para esta sesión.</p>
                  ) : (
                    <div className="space-y-3">
                      {sessionDetail.decisions.map((dec) => (
                        <div
                          key={dec.id}
                          className="p-3 sm:p-4 rounded-xl border border-slate-200 bg-[#F5F3EF]/60 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-bold text-[#14263D] uppercase text-[10.5px] sm:text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200">
                              Etapa: {dec.stage.replace(/_/g, ' ')}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              dec.fidelity_valid
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-red-100 text-red-800 border border-red-300'
                            }`}>
                              {dec.fidelity_valid ? 'Fiel a las Pruebas' : 'Falta de Fidelidad Fáctica'}
                            </span>
                          </div>

                          <div className="text-slate-800 bg-white p-3 rounded-lg border border-slate-200">
                            <span className="font-semibold text-slate-500 block text-[10px] uppercase mb-1">
                              Alegato / Respuesta emitida:
                            </span>
                            <p className="italic font-serif text-slate-800 break-words">
                              "{dec.free_text_response || dec.selected_option_id || 'Intervención registrada en sala'}"
                            </p>
                          </div>

                          {dec.legal_consequence && (
                            <div className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-start gap-1 sm:space-x-2">
                              <span className="font-bold text-[#14263D] shrink-0">Consecuencia Jurídica:</span>
                              <span className="break-words">{dec.legal_consequence}</span>
                            </div>
                          )}

                          {dec.fidelity_notes && (
                            <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 break-words">
                              <span className="font-bold">Observación de Peritaje:</span> {dec.fidelity_notes}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sección 2: Transcripción Coral de la Sala */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-[#14263D] flex items-center gap-2">
                      <Scale className="w-4 h-4 text-[#C5A15B] shrink-0" />
                      <span>Transcripción del Debate en Estrado ({sessionDetail.interventions.length} intervenciones)</span>
                    </h3>
                  </div>

                  <div className="space-y-2.5 sm:space-y-3 max-h-96 overflow-y-auto pr-1 sm:pr-2">
                    {sessionDetail.interventions.map((inv) => (
                      <div
                        key={inv.id}
                        className={`p-3 sm:p-3.5 rounded-xl border text-xs ${
                          inv.is_user
                            ? 'bg-[#14263D]/5 border-[#C5A15B]/50 ml-2 sm:ml-4'
                            : inv.speaker_role === 'juez'
                            ? 'bg-[#EDE8DD]/70 border-slate-300'
                            : 'bg-white border-slate-200 mr-2 sm:mr-4'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                          <span className="font-bold text-[#14263D]">
                            {inv.speaker_name}
                            <span className="text-[10px] font-normal text-slate-500 ml-1.5 uppercase">
                              ({inv.speaker_role})
                            </span>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {inv.stage.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="text-slate-800 leading-relaxed break-words">{inv.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sección 3: Dictamen y Sentencia Final Motivada */}
                {sessionDetail.evaluation && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#14263D] flex items-center gap-2">
                        <Award className="w-4 h-4 text-[#C5A15B] shrink-0" />
                        <span>Dictamen y Sentencia Judicial Definitiva</span>
                      </h3>
                      <span className="px-3 py-1 rounded-md text-xs font-bold bg-[#14263D] text-[#C5A15B] self-start sm:self-auto">
                        Veredicto: {sessionDetail.evaluation.verdict}
                      </span>
                    </div>

                    <div className="bg-[#F5F3EF] p-4 rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed">
                      <span className="font-bold text-[#14263D] block mb-1">Fundamentación del Fallo:</span>
                      {sessionDetail.evaluation.ruling_summary}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                        <span className="font-bold text-emerald-900 block mb-2">Fortalezas Demostradas:</span>
                        <ul className="list-disc pl-4 space-y-1 text-emerald-800">
                          {(sessionDetail.evaluation.strengths || []).map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                        <span className="font-bold text-amber-900 block mb-2">Áreas de Mejora Procesal:</span>
                        <ul className="list-disc pl-4 space-y-1 text-amber-800">
                          {(sessionDetail.evaluation.areas_for_improvement || []).map((a, idx) => (
                            <li key={idx}>{a}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 3: REPORTES Y ANALÍTICAS AGREGADAS A FUTURO */}
            {/* ======================================================== */}
            {activeTab === 'analytics' && analytics && (
              <div className="space-y-4 sm:space-y-6">
                {/* 4 Tarjetas KPI */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase text-slate-400">Total Audiencias</span>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-[#14263D]">{analytics.total_simulations}</span>
                      <span className="text-[10px] sm:text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                        {analytics.completed_simulations} con fallo
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase text-slate-400">Promedio General</span>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-[#14263D]">{analytics.average_overall_score}</span>
                      <span className="text-[10px] sm:text-xs text-slate-500">sobre 100</span>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase text-slate-400">Tasa de Fidelidad</span>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-700">{analytics.fidelity_compliance_rate}%</span>
                      <span className="text-[10px] sm:text-xs text-slate-500">base fáctica</span>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase text-slate-400">Alegatos Evaluados</span>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-[#14263D]">{analytics.total_decisions_evaluated}</span>
                      <span className="text-[10px] sm:text-xs text-slate-500">decisiones</span>
                    </div>
                  </div>
                </div>

                {/* Desglose de Competencias */}
                <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-[#14263D] border-b border-slate-100 pb-3">
                    Desglose de Competencias Globales
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 text-xs">
                    <div className="p-3.5 sm:p-4 rounded-xl bg-[#F5F3EF] border border-slate-200">
                      <span className="text-slate-500 font-semibold block text-[11px]">Coherencia Jurídica</span>
                      <span className="text-xl sm:text-2xl font-black text-[#14263D] mt-1 block">
                        {analytics.average_coherence} <span className="text-xs font-normal text-slate-500">/ 100</span>
                      </span>
                      <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
                        <div className="bg-[#14263D] h-full rounded-full" style={{ width: `${analytics.average_coherence}%` }} />
                      </div>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-[#F5F3EF] border border-slate-200">
                      <span className="text-slate-500 font-semibold block text-[11px]">Fidelidad a los Hechos</span>
                      <span className="text-xl sm:text-2xl font-black text-[#14263D] mt-1 block">
                        {analytics.average_fidelity_to_facts} <span className="text-xs font-normal text-slate-500">/ 100</span>
                      </span>
                      <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
                        <div className="bg-[#C5A15B] h-full rounded-full" style={{ width: `${analytics.average_fidelity_to_facts}%` }} />
                      </div>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-[#F5F3EF] border border-slate-200">
                      <span className="text-slate-500 font-semibold block text-[11px]">Uso Estratégico de Pruebas</span>
                      <span className="text-xl sm:text-2xl font-black text-[#14263D] mt-1 block">
                        {analytics.average_evidence_usage} <span className="text-xs font-normal text-slate-500">/ 100</span>
                      </span>
                      <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${analytics.average_evidence_usage}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Distribución por Materia y Rol */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 min-w-0">
                    <h4 className="font-bold text-[#14263D]">Distribución por Materia Procesal</h4>
                    <div className="space-y-2">
                      {Object.entries(analytics.process_type_distribution || {}).length === 0 ? (
                        <p className="text-slate-400 italic">Sin datos de materias aún.</p>
                      ) : (
                        Object.entries(analytics.process_type_distribution).map(([matter, count]) => (
                          <div key={matter} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                            <span className="font-medium text-slate-700 truncate">{matter}</span>
                            <span className="font-bold text-[#14263D] px-2 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                              {count} {count === 1 ? 'causa' : 'causas'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 min-w-0">
                    <h4 className="font-bold text-[#14263D]">Distribución por Roles Simulados</h4>
                    <div className="space-y-2">
                      {Object.entries(analytics.role_distribution || {}).length === 0 ? (
                        <p className="text-slate-400 italic">Sin datos de roles aún.</p>
                      ) : (
                        Object.entries(analytics.role_distribution).map(([role, count]) => (
                          <div key={role} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                            <span className="font-medium text-slate-700 truncate">{getRoleLabel(role)}</span>
                            <span className="font-bold text-[#14263D] px-2 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                              {count} {count === 1 ? 'sesión' : 'sesiones'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
