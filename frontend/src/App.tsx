import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle } from './components/Icons';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SettingsStep } from './components/SettingsStep';
import { UploadStep, type ResumableSessionSummary } from './components/UploadStep';
import { AnalysisStep } from './components/AnalysisStep';
import { RoleSelectStep } from './components/RoleSelectStep';
import { CourtroomStep } from './components/CourtroomStep';
import { ObjectionModal } from './components/ObjectionModal';
import { EvaluationStep } from './components/EvaluationStep';
import { HistoryStep } from './components/HistoryStep';
import { playGavelStrike } from './utils/audio';
import { caseService } from './services/caseService';
import type { UploadCaseResponse } from './services/caseService';
import { simulationService } from './services/simulationService';
import type { SimulationStateResponse } from './services/simulationService';
import type { Step, CaseAnalysis, LegalRole, AcademicEvaluation, Intervention, VoiceSettings } from './types';

const FEMALE_TITLE_REGEX = /\b(dona|dna|dra|sra|senora|srta|abogada|letrada|jueza|magistrada|fiscala|defensora|ilma|licda)\b/;
const MALE_TITLE_REGEX = /\b(don|dr|sr|senor|abogado|letrado|juez|magistrado|defensor|ilmo|licdo)\b/;
const FEMALE_FIRST_NAMES = new Set([
  'maria', 'elena', 'lucia', 'carmen', 'laura', 'ana', 'rosa', 'valeria',
  'sofia', 'patricia', 'claudia', 'teresa', 'monica', 'beatriz', 'silvia',
  'marta', 'martha', 'cristina', 'andrea', 'paula', 'gabriela', 'daniela',
  'carolina', 'veronica', 'natalia', 'fernanda', 'alejandra', 'camila',
  'adriana', 'lorena', 'mariana', 'silvana', 'fabiola', 'roxana', 'ximena',
  'jimena', 'juana', 'isabel', 'sandra', 'carla', 'karina', 'pamela',
  'liliana', 'cecilia', 'alicia', 'olga', 'ruth', 'sonia', 'norma',
  'susana', 'raquel', 'esther', 'noemi', 'gloria', 'maribel', 'gladys',
  'yaneth', 'janet', 'wendy', 'evelyn', 'brenda', 'jessica', 'vanessa',
  'nicole', 'estefania', 'lizeth', 'paola', 'diana', 'karen', 'viviana',
  'tatiana', 'juliana', 'melissa', 'clara', 'elizabeth', 'ines', 'irene',
  'julia', 'lidia', 'lourdes', 'luisa', 'luz', 'marcela', 'margarita',
  'marisol', 'mercedes', 'miriam', 'nadia', 'nancy', 'nora', 'pilar',
  'rebeca', 'rocio', 'romina', 'rosario', 'sara', 'valentina', 'victoria',
  'virginia', 'yolanda', 'angela', 'angelica', 'barbara', 'blanca',
  'catalina', 'erika', 'erica', 'fatima', 'helena', 'ingrid', 'jenny',
  'leticia', 'marlene', 'mayra', 'noelia', 'renata', 'sabrina', 'tania'
]);
const MALE_FIRST_NAMES = new Set([
  'carlos', 'juan', 'jose', 'luis', 'jorge', 'pedro', 'miguel', 'alejandro',
  'roberto', 'fernando', 'ricardo', 'mario', 'marco', 'marcos', 'antonio',
  'manuel', 'david', 'daniel', 'diego', 'andres', 'sergio', 'eduardo',
  'javier', 'raul', 'hugo', 'oscar', 'victor', 'gustavo', 'alberto',
  'pablo', 'rodrigo', 'adrian', 'gonzalo', 'julio', 'cesar', 'ramiro',
  'edgar', 'ruben', 'walter', 'freddy', 'grover', 'marcelo', 'mauricio',
  'ivan', 'franz', 'erick', 'eric', 'christian', 'cristian', 'mateo',
  'sebastian', 'santiago', 'nicolas', 'tomas', 'martin', 'lucas', 'benjamin',
  'gabriel', 'samuel', 'rafael', 'esteban', 'felipe', 'francisco', 'hector',
  'hernan', 'ignacio', 'jaime', 'jesus', 'joaquin', 'jonathan', 'jhonny',
  'kevin', 'leonardo', 'lorenzo', 'matias', 'maximiliano', 'nelson', 'nestor',
  'omar', 'orlando', 'patricio', 'rene', 'rodolfo', 'rolando', 'roman',
  'salvador', 'saul', 'simon', 'vicente', 'wilson', 'william', 'henry',
  'alfonso', 'alfredo', 'alonso', 'alvaro', 'angel', 'armando', 'arturo',
  'boris', 'bruno', 'camilo', 'claudio', 'dario', 'edwin', 'emilio',
  'enrique', 'ernesto', 'fabian', 'federico', 'felix', 'german', 'gerardo',
  'guillermo', 'horacio', 'humberto', 'ismael', 'israel', 'joel', 'julian',
  'leandro', 'moises', 'octavio', 'osvaldo', 'ramon', 'reynaldo', 'richard',
  'rogelio', 'ronald', 'vladimir', 'yamil'
]);
const SKIP_NAME_PREFIXES = new Set([
  'lic', 'licda', 'licdo', 'ing', 'arq', 'abg', 'abog', 'ilmo', 'ilma',
  'mag', 'prof', 'de', 'del', 'la', 'el', 'los', 'las', 'san', 'santa',
  'tu', 'usuario', 'parte', 'demandante', 'demandado', 'acusado', 'acusada', 'fiscal'
]);

function inferSpeakerGender(
  speakerName: string = '',
  speakerRole: string = '',
  explicitGender?: string
): 'male' | 'female' {
  const roleLower = (speakerRole || '').toLowerCase();
  if (roleLower === 'juez' || roleLower.includes('juez')) {
    return 'male';
  }
  if (explicitGender === 'female' || explicitGender === 'male') return explicitGender;
  const cleanName = speakerName.replace(/\(.*?\)/g, ' ').trim();
  const norm = cleanName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/\b(jose maria|jesus maria)\b/.test(norm)) return 'male';
  if (/\b(maria jose|maria jesus)\b/.test(norm)) return 'female';
  if (FEMALE_TITLE_REGEX.test(norm)) return 'female';
  if (MALE_TITLE_REGEX.test(norm)) return 'male';
  const tokens = (norm.match(/[a-z]+/g) || []).filter((t) => !SKIP_NAME_PREFIXES.has(t) && t.length > 1);
  for (const tok of tokens.slice(0, 2)) {
    if (FEMALE_FIRST_NAMES.has(tok)) return 'female';
    if (MALE_FIRST_NAMES.has(tok)) return 'male';
  }
  return 'male';
}

function resolveSpeakerVoice(
  speakerRole: string,
  speakerName: string = '',
  gender: string = 'male',
  settings: VoiceSettings
): string {
  const isFemale = gender === 'female';
  const role = (speakerRole || '').toLowerCase();
  const name = (speakerName || '').toLowerCase();

  // 1. Tribunal / Juez: Siempre voz masculina solemne en todos los casos
  if (role === 'juez' || role.includes('juez') || name.includes('juez') || name.includes('magistrad')) {
    return settings.maleVoice || 'onyx';
  }

  // 2. Abogado Demandante / Acusación / Fiscal: Voz femenina ('nova') o masculina ('echo')
  if (
    role === 'abogado_demandante' ||
    role === 'fiscal' ||
    role.includes('acusac') ||
    role.includes('fiscal') ||
    name.includes('actor')
  ) {
    return isFemale ? (settings.femaleVoice || 'nova') : 'echo';
  }

  // 3. Abogado Defensor / Demandado: Voz femenina ('shimmer') o masculina ('fable')
  if (
    role === 'abogado_demandado' ||
    role === 'abogado_defensor' ||
    role.includes('defens')
  ) {
    return isFemale ? 'shimmer' : 'fable';
  }

  // 4. Partes materiales (Demandante o Demandado):
  if (role === 'demandante' || name.includes('demandante')) {
    return isFemale ? 'shimmer' : 'echo';
  }
  if (role === 'demandado' || role.includes('acusado') || name.includes('acusado')) {
    return isFemale ? 'nova' : 'fable';
  }

  // Fallback adaptativo por género
  return isFemale ? (settings.femaleVoice || 'nova') : (settings.maleVoice || 'onyx');
}

const ACTIVE_SESSION_STORAGE_KEY = 'jurissim_active_session_id';

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [previousStep, setPreviousStep] = useState<Step>('upload');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Sesión reanudable detectada en localStorage
  const [resumableSession, setResumableSession] = useState<ResumableSessionSummary | null>(null);

  // Estados del Expediente
  const [caseFile, setCaseFile] = useState<UploadCaseResponse | null>(null);
  const [analysis, setAnalysis] = useState<CaseAnalysis | null>(null);
  const [showDossier, setShowDossier] = useState(false);

  // Estados de Simulación
  const [selectedRole, setSelectedRole] = useState<LegalRole>('abogado_demandante');
  const [selectedDuration, setSelectedDuration] = useState<number>(5);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [simState, setSimState] = useState<SimulationStateResponse | null>(null);
  const [currentIntervention, setCurrentIntervention] = useState<Intervention | null>(null);
  const [freeText, setFreeText] = useState('');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<AcademicEvaluation | null>(null);
  const [showObjectionModal, setShowObjectionModal] = useState(false);

  // Audio / TTS con Web Speech API y configuración personalizada
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [interventionQueue, setInterventionQueue] = useState<Intervention[]>([]);
  const interventionQueueRef = useRef<Intervention[]>([]);

  useEffect(() => {
    interventionQueueRef.current = interventionQueue;
  }, [interventionQueue]);

  // Detectar si existe una simulación "en_curso" guardada en la sesión del navegador
  useEffect(() => {
    let cancelled = false;
    try {
      const savedSessionId = localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
      if (!savedSessionId) return;

      simulationService
        .getSimulationState(savedSessionId)
        .then((state) => {
          if (cancelled) return;
          if (state.status === 'en_curso' && state.current_stage !== 'concluido') {
            setResumableSession({
              sessionId: state.session_id,
              caseTitle: state.case_title,
              currentStage: state.current_stage,
              userRole: state.user_role,
              interventionsCount: state.interventions?.length || 0
            });
          } else {
            localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
          }
        })
        .catch(() => {
          localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        });
    } catch {
      // Ignorar si localStorage no está disponible
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const advanceToNextIntervention = () => {
    if (interventionQueueRef.current.length > 0) {
      const [nextItem, ...rest] = interventionQueueRef.current;
      interventionQueueRef.current = rest;
      setInterventionQueue(rest);
      setTimeout(() => {
        setCurrentIntervention(nextItem);
      }, 650);
    } else {
      setIsSpeakingAudio(false);
    }
  };

  const handleSkipAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    advanceToNextIntervention();
  };

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => {
    try {
      const saved = localStorage.getItem('simulador_voice_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignorar error de parsing
    }
    return {
      engine: 'openai',
      maleVoice: 'onyx',
      femaleVoice: 'nova',
      browserVoiceURI: '',
      speed: 1.0,
      pitch: 1.0,
      volume: 1.0,
      autoModulateRole: true
    };
  });

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const handleSaveVoiceSettings = (newSettings: VoiceSettings) => {
    setVoiceSettings(newSettings);
    try {
      localStorage.setItem('simulador_voice_settings', JSON.stringify(newSettings));
    } catch {
      // Ignorar si localstorage no está disponible
    }
  };

  const handleNavigateSettings = () => {
    if (currentStep !== 'settings' && currentStep !== 'history') {
      setPreviousStep(currentStep);
    }
    setCurrentStep('settings');
  };

  const handleNavigateHistory = () => {
    if (currentStep !== 'settings' && currentStep !== 'history') {
      setPreviousStep(currentStep);
    }
    setCurrentStep('history');
  };

  const handleNavigateSimulation = () => {
    if (currentStep === 'settings' || currentStep === 'history') {
      setCurrentStep(previousStep || 'upload');
    }
  };

  // Carga rápida del caso penal de prueba
  const handleLoadExampleCase = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const exampleText = `JUZGADO DE LO PENAL Nº 3 DE MADRID
PROCEDIMIENTO ABREVIADO Nº 142/2024
ROLLO DE SALA Nº 88/2024

--- PÁGINA 1 ---
AUTORIDAD JUDICIAL: Ilmo. Sr. Magistrado-Juez Don Fernando Valenzuela Ramos.
MINISTERIO FISCAL: Ilma. Sra. Fiscal Doña Carmen Ortiz Delgado.
PARTE ACUSADORA PARTICULAR: Constructora Horizonte S.L., representada por el Letrado Don Alejandro Prieto.
PARTE ACUSADA: Don Roberto Silva Pardo, asistido por la Letrada Defensora Doña Elena Morales.

DELITO IMPUTADO: Delito continuado de estafa (Arts. 248 y 250 del Código Penal) y falsedad en documento mercantil.

--- PÁGINA 2 ---
HECHOS PROBADOS Y DOCUMENTADOS:
1. Con fecha 14 de marzo de 2023, en la sede de la entidad mercantil Constructora Horizonte S.L., el acusado Don Roberto Silva Pardo formalizó contrato de compraventa y suministro de material de construcción por importe total de 45.000 euros.
2. Como garantía y medio de pago, el acusado libró contra su cuenta bancaria de Banco Central tres pagarés de vencimiento mensual por importe de 15.000 euros cada uno, a sabiendas de que dicha cuenta carecía de saldo disponible y había sido bloqueada judicialmente con anterioridad el 2 de febrero de 2023.
3. Llegada la fecha del primer vencimiento el 15 de abril de 2023, la entidad bancaria procedió al protesto y devolución del título de crédito por falta absoluta de provisión de fondos.

--- PÁGINA 3 ---
PRUEBAS ADMITIDAS EN LA CAUSA:
1. Prueba Documental (Folios 12 al 18): Copia certificada del contrato mercantil fechado a 14 de marzo de 2023 con firma indubitada de las partes.
2. Prueba Documental (Folios 24 al 29): Certificado bancario oficial emitido por Banco Central acreditando el estado de embargo y saldo cero de la cuenta corriente a la fecha de libramiento.
3. Prueba Testimonial y Pericial: Informe y ratificación en sala del perito auditor Don Marcos Benítez, confirmando la insolvencia preconcebida del acusado.
4. Declaración del denunciante Don Alejandro Prieto en calidad de representante legal perjudicado.

--- PÁGINA 4 ---
PRETENSIONES Y PETITORIO DE LAS PARTES:
- El Ministerio Fiscal y la Acusación Particular solicitan la condena del acusado a la pena de 3 años de prisión, inhabilitación especial para el ejercicio del comercio, y la restitución indemnizatoria de 45.000 euros más intereses legales.
- La Defensa solicita la libre absolución de Don Roberto Silva Pardo, sosteniendo la atipicidad penal por tratarse de un mero incumplimiento civil sobrevenido debido a la quiebra involuntaria de su subcontratista principal.`;

      const file = new File([exampleText], 'Causa_Penal_142-2024_Estafa.txt', { type: 'text/plain' });
      const res = await caseService.uploadCase(file);
      setCaseFile(res);
      setPreviousStep('analysis');
      setCurrentStep('analysis');
      await handleRunAnalysis(res.id);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al cargar el caso de ejemplo.');
    } finally {
      setLoading(false);
    }
  };

  // Reproducir voz cuando cambia la intervención (OpenAI Neural TTS con fallback a Web Speech API)
  useEffect(() => {
    if (!currentIntervention || !ttsEnabled) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      queueMicrotask(() => setIsSpeakingAudio(false));
      return;
    }

    let isCancelled = false;

    // Detener cualquier audio previo
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const masterVolume = Math.max(0, Math.min(1, voiceSettings.volume ?? 1.0));
    const effectiveGender = inferSpeakerGender(
      currentIntervention.speaker_name,
      currentIntervention.speaker_role,
      currentIntervention.speaker_gender
    );
    const speakerIsFemale = effectiveGender === 'female';

    const speakWithBrowserFallback = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(currentIntervention.text);
      utterance.lang = 'es-ES';

      const voices = window.speechSynthesis.getVoices();
      const esVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
      const femaleVoiceHint = /helena|sabina|laura|paloma|elena|elvira|monica|mónica|paulina|dalia|camila|sofia|sofía|carmen|maria|maría|female|mujer|femenin/i;
      const maleVoiceHint = /pablo|raul|raúl|jorge|alvaro|álvaro|tomas|tomás|diego|enrique|carlos|alonso|male|hombre|masculin/i;

      const genderMatchedVoice = esVoices.find((v) =>
        speakerIsFemale ? femaleVoiceHint.test(v.name) : maleVoiceHint.test(v.name)
      );

      if (genderMatchedVoice) {
        utterance.voice = genderMatchedVoice;
      } else if (voiceSettings.browserVoiceURI && !currentIntervention.speaker_gender) {
        const matchedVoice = voices.find((v) => v.voiceURI === voiceSettings.browserVoiceURI);
        if (matchedVoice) utterance.voice = matchedVoice;
      } else if (esVoices.length > 0) {
        utterance.voice = esVoices[0];
      }

      let calculatedPitch = voiceSettings.pitch;
      let calculatedRate = voiceSettings.speed;

      // Diferenciación vocal base entre hombre y mujer en el motor local
      calculatedPitch *= speakerIsFemale ? 1.14 : 0.88;

      if (voiceSettings.autoModulateRole) {
        const role = currentIntervention.speaker_role;
        if (role === 'juez') {
          calculatedPitch *= 0.92;
          calculatedRate *= 0.94;
        } else if (role === 'fiscal' || role === 'abogado_demandante') {
          calculatedRate *= 1.03;
        }
      }

      utterance.pitch = Math.max(0.5, Math.min(2.0, calculatedPitch));
      utterance.rate = Math.max(0.5, Math.min(2.0, calculatedRate));
      utterance.volume = masterVolume;

      utterance.onstart = () => { if (!isCancelled) setIsSpeakingAudio(true); };
      utterance.onend = () => { if (!isCancelled) advanceToNextIntervention(); };
      utterance.onerror = () => { if (!isCancelled) advanceToNextIntervention(); };

      window.speechSynthesis.speak(utterance);
    };

    if (!ttsEnabled) {
      const timer = setTimeout(() => {
        if (!isCancelled) advanceToNextIntervention();
      }, 4000);
      return () => {
        isCancelled = true;
        clearTimeout(timer);
      };
    }

    if (voiceSettings.engine === 'openai') {
      const voice = resolveSpeakerVoice(
        currentIntervention.speaker_role,
        currentIntervention.speaker_name,
        effectiveGender,
        voiceSettings
      );

      simulationService.getSpeechAudioBlobUrl(currentIntervention.text, {
        voice,
        gender: speakerIsFemale ? 'female' : 'male',
        speed: voiceSettings.speed
      })
      .then((blobUrl) => {
        if (isCancelled) {
          URL.revokeObjectURL(blobUrl);
          return;
        }
        const audio = new Audio(blobUrl);
        audio.volume = masterVolume;
        activeAudioRef.current = audio;

        audio.onplay = () => {
          if (!isCancelled) setIsSpeakingAudio(true);
        };
        audio.onended = () => {
          if (!isCancelled) {
            URL.revokeObjectURL(blobUrl);
            activeAudioRef.current = null;
            advanceToNextIntervention();
          }
        };
        audio.onerror = () => {
          if (!isCancelled) {
            URL.revokeObjectURL(blobUrl);
            activeAudioRef.current = null;
            speakWithBrowserFallback();
          }
        };

        audio.play().catch((err) => {
          console.warn('Audio play error, falling back to browser synthesis:', err);
          if (!isCancelled) {
            URL.revokeObjectURL(blobUrl);
            activeAudioRef.current = null;
            speakWithBrowserFallback();
          }
        });
      })
      .catch((err) => {
        console.warn('OpenAI TTS error, falling back to browser synthesis:', err);
        if (!isCancelled) {
          speakWithBrowserFallback();
        }
      });
    } else {
      speakWithBrowserFallback();
    }

    return () => {
      isCancelled = true;
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeakingAudio(false);
    };
  }, [currentIntervention, ttsEnabled, voiceSettings]);

  // Subir Archivo Real
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await caseService.uploadCase(file);
      setCaseFile(res);
      setPreviousStep('analysis');
      setCurrentStep('analysis');
      await handleRunAnalysis(res.id);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al procesar el archivo del expediente.');
    } finally {
      setLoading(false);
    }
  };

  // Carga directa de archivo (desde escáner de fotos/cámara)
  const handleUploadDirectFile = async (file: File) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await caseService.uploadCase(file);
      setCaseFile(res);
      setPreviousStep('analysis');
      setCurrentStep('analysis');
      await handleRunAnalysis(res.id);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al procesar el archivo del expediente.');
    } finally {
      setLoading(false);
    }
  };

  // Ejecutar Análisis
  const handleRunAnalysis = async (cId: string) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await caseService.analyzeCase(cId);
      setAnalysis(res);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error en el análisis documental del expediente.');
    } finally {
      setLoading(false);
    }
  };

  // Iniciar Simulación
  const handleStartSimulation = async () => {
    if (!caseFile) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      playGavelStrike();
      const res = await simulationService.startSimulation(caseFile.id, selectedRole, selectedDuration);
      setSessionId(res.session_id);
      setCurrentIntervention(res.initial_intervention);
      setEvaluation(null);
      setSelectedOptionId(null);
      setFreeText('');
      setInterventionQueue([]);
      interventionQueueRef.current = [];
      setResumableSession(null);
      try {
        localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, res.session_id);
      } catch {
        // Ignorar
      }
      const stateRes = await simulationService.getSimulationState(res.session_id);
      setSimState(stateRes);
      setPreviousStep('courtroom');
      setCurrentStep('courtroom');
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al iniciar la audiencia.');
    } finally {
      setLoading(false);
    }
  };

  // Formular Objeción Forense
  const handleRaiseObjection = async (grounds: string) => {
    if (!sessionId) return;
    setLoading(true);
    setShowObjectionModal(false);
    setErrorMessage(null);
    try {
      playGavelStrike();
      const res = await simulationService.submitObjection(sessionId, grounds);
      setCurrentIntervention(res.ruling_intervention);
      const stateRes = await simulationService.getSimulationState(sessionId);
      setSimState(stateRes);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al formular la objeción.');
    } finally {
      setLoading(false);
    }
  };

  // Enviar Decisión / Argumento
  const handleSubmitDecision = async () => {
    if (!sessionId) return;
    if (!selectedOptionId && !freeText.trim()) {
      setErrorMessage('Por favor selecciona una opción o redacta tu argumento.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await simulationService.submitDecision(sessionId, {
        selected_option_id: selectedOptionId || undefined,
        free_text_response: freeText.trim() || undefined
      });

      // 1. Crear intervención del alumno
      const userRole = simState?.user_role || selectedRole;
      const isJudge = userRole === 'juez';
      const matchedUserParticipant = (simState?.participants || analysis?.identified_participants || []).find(
        (p) => p.role === userRole || (String(userRole) === 'abogado_defensor' && p.role === 'abogado_demandado')
      );
      const userGender = res.user_intervention?.speaker_gender || matchedUserParticipant?.gender || 'male';
      const roleLabel = isJudge
        ? (userGender === 'female' ? 'Magistrada Presidente' : 'Magistrado Presidente')
        : userRole === 'abogado_demandante'
        ? (userGender === 'female' ? 'Letrada Acusación' : 'Letrado Acusación')
        : userRole === 'fiscal'
        ? 'Ministerio Fiscal'
        : userRole === 'abogado_defensor' || userRole === 'abogado_demandado'
        ? (userGender === 'female' ? 'Letrada Defensora' : 'Letrado Defensor')
        : userRole === 'demandante'
        ? 'Parte Demandante'
        : 'Parte Demandada';

      const isDefenseRole = userRole === 'abogado_defensor' || userRole === 'abogado_demandado';
      const plaintiffLawyerParticipant = (simState?.participants || []).find(
        (p) => p.role === 'abogado_demandante' || p.role === 'fiscal'
      );
      const isAltLawyer = Boolean(
        isDefenseRole && plaintiffLawyerParticipant && (plaintiffLawyerParticipant.gender === userGender)
      );

      const userModelKey = isJudge
        ? 'juez1'
        : userGender === 'female'
        ? (isAltLawyer ? 'abogada2_mujer' : 'abogada1_mujer')
        : (isAltLawyer ? 'abogado2_hombre' : 'abogado1_hombre');

      const userIntervention: Intervention = {
        id: res.user_intervention?.id || `user_inv_${Date.now()}`,
        speaker_role: userRole,
        speaker_name: `Tú (${roleLabel})`,
        stage: res.current_stage || simState?.current_stage || 'argumento',
        text: res.user_intervention?.text || freeText || (isJudge ? 'El Tribunal dispone la prosecución de los autos conforme a derecho.' : 'Sostengo la argumentación conforme a las constancias de autos.'),
        is_user: true,
        model_3d_key: userModelKey,
        speaker_gender: userGender,
        options: []
      };

      // 2. Secuencia completa: Primero expone el alumno en el centro -> luego réplica y moderación
      const aiSequence = (res.interventions_sequence && res.interventions_sequence.length > 0)
        ? res.interventions_sequence
        : (res.next_intervention ? [res.next_intervention] : []);

      const fullSequence = [userIntervention, ...aiSequence];

      setSelectedOptionId(null);
      setFreeText('');

      setCurrentIntervention(fullSequence[0]);
      const remaining = fullSequence.slice(1);
      interventionQueueRef.current = remaining;
      setInterventionQueue(remaining);

      // Si la simulación ha concluido con el fallo del juez, registrar la evaluación
      if (res.is_concluded && res.evaluation) {
        setEvaluation(res.evaluation);
        try {
          localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        } catch {
          // Ignorar
        }
      }

      const stateRes = await simulationService.getSimulationState(sessionId);
      setSimState(stateRes);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al procesar la intervención.');
    } finally {
      setLoading(false);
    }
  };

  // Reanudar una simulación existente desde el punto exacto donde quedó
  const handleResumeSimulation = async (targetSessionId: string) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const stateRes = await simulationService.getSimulationState(targetSessionId);
      if (stateRes.case_file_id) {
        try {
          const caseData = await caseService.getCase(stateRes.case_file_id);
          setCaseFile({
            id: caseData.id,
            filename: caseData.filename,
            page_count: caseData.page_count,
            char_count: 0,
            pages_preview: [],
            status: 'cargado_y_extraido'
          });
          if (caseData.analysis) {
            setAnalysis(caseData.analysis);
          }
        } catch {
          // Continuar incluso si falla la recarga auxiliar del expediente
        }
      }

      const interventions = stateRes.interventions || [];
      const lastWithOptions = [...interventions].reverse().find((inv) => inv.options && inv.options.length > 0);
      const targetIntervention = lastWithOptions || (interventions.length > 0 ? interventions[interventions.length - 1] : null);

      setSessionId(stateRes.session_id);
      setSimState(stateRes);
      setSelectedRole(stateRes.user_role);
      setSelectedDuration(stateRes.duration_minutes || 5);
      setCurrentIntervention(targetIntervention);
      setInterventionQueue([]);
      interventionQueueRef.current = [];
      setSelectedOptionId(null);
      setFreeText('');
      setEvaluation(null);
      setResumableSession(null);

      try {
        if (stateRes.status === 'en_curso') {
          localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, stateRes.session_id);
        }
      } catch {
        // Ignorar
      }

      setPreviousStep('courtroom');
      setCurrentStep('courtroom');
    } catch (err: any) {
      setErrorMessage(err.message || 'No se pudo reanudar la simulación seleccionada.');
    } finally {
      setLoading(false);
    }
  };

  // Reiniciar una causa desde Historial (ir a selección de rol/duración con el expediente cargado)
  const handleRestartCaseFromHistory = async (targetCaseFileId: string, role?: string, duration?: number) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const caseData = await caseService.getCase(targetCaseFileId);
      setCaseFile({
        id: caseData.id,
        filename: caseData.filename,
        page_count: caseData.page_count,
        char_count: 0,
        pages_preview: [],
        status: 'cargado_y_extraido'
      });
      if (caseData.analysis) {
        setAnalysis(caseData.analysis);
      }
      if (role) {
        const normalizedRole = role === 'abogado_defensor' ? 'abogado_demandado' : role;
        setSelectedRole(normalizedRole as LegalRole);
      }
      if (duration) {
        setSelectedDuration(duration);
      }
      setSessionId(null);
      setSimState(null);
      setCurrentIntervention(null);
      setEvaluation(null);
      setSelectedOptionId(null);
      setFreeText('');
      setInterventionQueue([]);
      interventionQueueRef.current = [];
      setPreviousStep('role_select');
      setCurrentStep('role_select');
    } catch (err: any) {
      setErrorMessage(err.message || 'No se pudo cargar el expediente para reiniciar la simulación.');
    } finally {
      setLoading(false);
    }
  };

  // Reiniciar directamente la audiencia activa en sala (mismo expediente, rol y duración)
  const handleRestartActiveSimulation = async () => {
    const targetCaseId = caseFile?.id || simState?.case_file_id;
    if (!targetCaseId) return;
    if (!window.confirm('¿Deseas reiniciar esta audiencia desde el inicio (Etapa 1) con el mismo expediente?')) {
      return;
    }

    const activeRole = simState?.user_role || selectedRole;
    const activeDuration = simState?.duration_minutes || selectedDuration;

    setLoading(true);
    setErrorMessage(null);
    try {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeakingAudio(false);

      playGavelStrike();
      const res = await simulationService.startSimulation(targetCaseId, activeRole, activeDuration);
      setSessionId(res.session_id);
      setCurrentIntervention(res.initial_intervention);
      setEvaluation(null);
      setSelectedOptionId(null);
      setFreeText('');
      setInterventionQueue([]);
      interventionQueueRef.current = [];
      try {
        localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, res.session_id);
      } catch {
        // Ignorar
      }
      const stateRes = await simulationService.getSimulationState(res.session_id);
      setSimState(stateRes);
      setPreviousStep('courtroom');
      setCurrentStep('courtroom');
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al reiniciar la audiencia.');
    } finally {
      setLoading(false);
    }
  };

  // Finalizar y Evaluar
  const handleEvaluate = async () => {
    if (!sessionId) return;
    if (evaluation) {
      setPreviousStep('evaluation');
      setCurrentStep('evaluation');
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await simulationService.evaluateSimulation(sessionId);
      setEvaluation(res);
      try {
        localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      } catch {
        // Ignorar
      }
      setPreviousStep('evaluation');
      setCurrentStep('evaluation');
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al emitir la evaluación pedagógica.');
    } finally {
      setLoading(false);
    }
  };

  // Reiniciar simulador
  const handleReset = () => {
    try {
      localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } catch {
      // Ignorar
    }
    setResumableSession(null);
    setCaseFile(null);
    setAnalysis(null);
    setSessionId(null);
    setSimState(null);
    setCurrentIntervention(null);
    setEvaluation(null);
    setSelectedOptionId(null);
    setFreeText('');
    setErrorMessage(null);
    setPreviousStep('upload');
    setCurrentStep('upload');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F5F3EF] text-[#334155] font-sans select-none antialiased">
      {/* Barra Lateral Izquierda (Azul Noche #14263D) */}
      <Sidebar
        currentStep={currentStep}
        onNavigateSimulation={handleNavigateSimulation}
        onNavigateHistory={handleNavigateHistory}
        onNavigateSettings={handleNavigateSettings}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        ttsEnabled={ttsEnabled}
        onToggleTts={() => {
          if (ttsEnabled) {
            if (activeAudioRef.current) {
              activeAudioRef.current.pause();
              activeAudioRef.current = null;
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
              window.speechSynthesis.cancel();
            }
            setIsSpeakingAudio(false);
          }
          setTtsEnabled(!ttsEnabled);
        }}
        onReset={handleReset}
        isSimulating={Boolean(sessionId && currentStep !== 'evaluation')}
      />

      {/* Contenedor Principal Derecho (Navbar + Main con Scroll Vertical) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Barra de Navegación Superior Limpia */}
        <Header
          currentStep={currentStep}
          caseTitle={analysis?.case_number || caseFile?.filename}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        {/* Alerta de Error si ocurre */}
        {errorMessage && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-2.5 flex items-center justify-between text-xs text-red-800 shrink-0">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="underline hover:text-red-950 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Contenido Principal con Scroll Vertical (overflow-y-auto) */}
        <main className={`flex-1 flex flex-col ${currentStep === 'courtroom' ? 'p-1.5 sm:p-3 md:p-4 pb-6' : 'p-3 sm:p-4 md:p-6'} overflow-y-auto min-h-0`}>
          {currentStep === 'upload' && (
            <UploadStep
              loading={loading}
              onFileUpload={handleFileUpload}
              onLoadExample={handleLoadExampleCase}
              onDirectFileSelected={handleUploadDirectFile}
              resumableSession={resumableSession}
              onResumeSession={handleResumeSimulation}
              onDismissResumableSession={() => {
                setResumableSession(null);
                try {
                  localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
                } catch {
                  // Ignorar
                }
              }}
            />
          )}

          {currentStep === 'analysis' && (
            <AnalysisStep
              caseFile={caseFile}
              analysis={analysis}
              loading={loading}
              onContinue={() => {
                setPreviousStep('role_select');
                setCurrentStep('role_select');
              }}
            />
          )}

          {currentStep === 'role_select' && (
            <RoleSelectStep
              selectedRole={selectedRole}
              onSelectRole={setSelectedRole}
              selectedDuration={selectedDuration}
              onSelectDuration={setSelectedDuration}
              loading={loading}
              onStartSimulation={handleStartSimulation}
              participants={analysis?.identified_participants}
            />
          )}

          {currentStep === 'courtroom' && simState && (
            <>
              <CourtroomStep
                simState={simState}
                currentIntervention={currentIntervention}
                isSpeakingAudio={isSpeakingAudio}
                ttsEnabled={ttsEnabled}
                onToggleTts={() => {
                  if (ttsEnabled) {
                    window.speechSynthesis?.cancel();
                    setIsSpeakingAudio(false);
                  }
                  setTtsEnabled(!ttsEnabled);
                }}
                onOpenVoiceSettings={handleNavigateSettings}
                showDossier={showDossier}
                onToggleDossier={() => setShowDossier(!showDossier)}
                onEvaluate={handleEvaluate}
                selectedOptionId={selectedOptionId}
                onSelectOptionId={setSelectedOptionId}
                freeText={freeText}
                onChangeFreeText={setFreeText}
                onSubmitDecision={handleSubmitDecision}
                onOpenObjection={() => setShowObjectionModal(true)}
                loading={loading}
                onSkipAudio={handleSkipAudio}
                onRestartSimulation={handleRestartActiveSimulation}
                queueLength={interventionQueue.length}
              />

              <ObjectionModal
                isOpen={showObjectionModal}
                onClose={() => setShowObjectionModal(false)}
                onSelectGrounds={handleRaiseObjection}
              />
            </>
          )}

          {currentStep === 'evaluation' && evaluation && (
            <EvaluationStep
              evaluation={evaluation}
              onReset={handleReset}
            />
          )}

          {currentStep === 'settings' && (
            <SettingsStep
              settings={voiceSettings}
              onSaveSettings={handleSaveVoiceSettings}
              onReturnToSimulation={handleNavigateSimulation}
              onResetSimulation={handleReset}
              isSimulating={Boolean(sessionId && currentStep !== 'evaluation')}
            />
          )}

          {currentStep === 'history' && (
            <HistoryStep
              onBackToSimulation={handleNavigateSimulation}
              onStartNewCase={handleReset}
              onResumeSimulation={handleResumeSimulation}
              onRestartCase={handleRestartCaseFromHistory}
            />
          )}
        </main>
      </div>
    </div>
  );
}
