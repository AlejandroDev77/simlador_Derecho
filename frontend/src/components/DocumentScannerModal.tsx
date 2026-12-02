import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, X, Trash2, Plus, RefreshCw, FileText, CheckCircle2, AlertCircle, Upload } from './Icons';
import { jsPDF } from 'jspdf';

interface DocumentScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (pdfFile: File) => void;
}

interface ScannedPage {
  id: string;
  dataUrl: string;
  sizeKb: number;
}

export const DocumentScannerModal: React.FC<DocumentScannerModalProps> = ({
  isOpen,
  onClose,
  onComplete
}) => {
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturingFlash, setIsCapturingFlash] = useState(false);
  const [isProcessingPdf, setIsProcessingPdf] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeRequestIdRef = useRef<number>(0);

  const attachStreamToVideo = useCallback((stream: MediaStream) => {
    const video = videoRef.current;
    if (!video) return;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    const tryPlay = () => {
      video.play().catch((err) => {
        console.warn('Reproducción de video pendiente:', err);
      });
    };
    if (video.readyState >= 1) {
      tryPlay();
    } else {
      video.onloadedmetadata = tryPlay;
    }
  }, []);

  // Detener la cámara al cerrar el modal
  const stopCamera = useCallback(() => {
    activeRequestIdRef.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  // Iniciar o reiniciar la cámara
  const startCamera = useCallback(async (facing: 'environment' | 'user') => {
    const requestId = ++activeRequestIdRef.current;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('La cámara requiere conexión segura (HTTPS o localhost) y permisos del navegador.');
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1080 },
          height: { ideal: 1440 },
          aspectRatio: { ideal: 0.75 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (requestId !== activeRequestIdRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      attachStreamToVideo(stream);
      setIsCameraActive(true);
    } catch (err: unknown) {
      if (requestId !== activeRequestIdRef.current) return;
      console.warn('No se pudo acceder a la cámara con facing ideal:', err);
      // Fallback a cualquier cámara disponible
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (requestId !== activeRequestIdRef.current) {
          fallbackStream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = fallbackStream;
        attachStreamToVideo(fallbackStream);
        setIsCameraActive(true);
      } catch (fallbackErr: unknown) {
        if (requestId !== activeRequestIdRef.current) return;
        const msg = fallbackErr instanceof Error ? fallbackErr.message : 'No se pudo acceder al dispositivo de cámara.';
        setCameraError(msg);
        setIsCameraActive(false);
      }
    }
  }, [attachStreamToVideo]);

  useEffect(() => {
    if (isCameraActive && streamRef.current) {
      attachStreamToVideo(streamRef.current);
    }
  }, [isCameraActive, attachStreamToVideo]);

  useEffect(() => {
    if (isOpen) {
      void startCamera(cameraFacing);
    } else {
      stopCamera();
      setPages([]);
      setCameraError(null);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, cameraFacing, startCamera, stopCamera]);

  // Alternar cámara (frontal / trasera)
  const toggleCameraFacing = () => {
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
  };

  // Función auxiliar para comprimir imagen a JPEG vertical de alta fidelidad pero peso liviano
  const compressImageData = (
    imgSource: CanvasImageSource,
    srcWidth: number,
    srcHeight: number,
    cropToVertical: boolean = false
  ): Promise<{ dataUrl: string; sizeKb: number }> => {
    return new Promise((resolve) => {
      // Si proviene de webcam panorámica y se requiere recorte vertical 3:4
      let sx = 0;
      let sy = 0;
      let sW = srcWidth;
      let sH = srcHeight;

      if (cropToVertical && srcWidth > srcHeight) {
        sW = Math.round(srcHeight * 0.75);
        sx = Math.round((srcWidth - sW) / 2);
      }

      // Redimensionar si la resolución es enorme (máx 1600px en su lado mayor)
      const MAX_DIM = 1600;
      let targetW = sW;
      let targetH = sH;

      if (sW > MAX_DIM || sH > MAX_DIM) {
        if (sW > sH) {
          targetW = MAX_DIM;
          targetH = Math.round((sH * MAX_DIM) / sW);
        } else {
          targetH = MAX_DIM;
          targetW = Math.round((sW * MAX_DIM) / sH);
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl: '', sizeKb: 0 });
        return;
      }

      // Dibujar imagen con suavizado
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgSource, sx, sy, sW, sH, 0, 0, targetW, targetH);

      // Comprimir a JPEG con calidad 0.76 (excelente lectura de textos y peso reducido)
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.76);
      const approxBytes = Math.round((compressedDataUrl.length * 3) / 4);
      const sizeKb = Math.round(approxBytes / 1024);

      resolve({ dataUrl: compressedDataUrl, sizeKb });
    });
  };

  // Capturar foto actual desde la cámara en formato vertical
  const capturePhoto = async () => {
    if (!videoRef.current || !isCameraActive) return;

    setIsCapturingFlash(true);
    setTimeout(() => setIsCapturingFlash(false), 200);

    const video = videoRef.current;
    const vWidth = video.videoWidth || 720;
    const vHeight = video.videoHeight || 960;

    const { dataUrl, sizeKb } = await compressImageData(video, vWidth, vHeight, true);
    if (dataUrl) {
      setPages((prev) => [
        ...prev,
        {
          id: `page_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          dataUrl,
          sizeKb
        }
      ]);
    }
  };

  // Cargar fotos adicionales desde galería o disco
  const handleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      await new Promise<void>((resolve) => {
        img.onload = async () => {
          const { dataUrl, sizeKb } = await compressImageData(img, img.naturalWidth, img.naturalHeight);
          if (dataUrl) {
            setPages((prev) => [
              ...prev,
              {
                id: `page_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                dataUrl,
                sizeKb
              }
            ]);
          }
          URL.revokeObjectURL(objectUrl);
          resolve();
        };
        img.src = objectUrl;
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Eliminar página capturada
  const removePage = (id: string) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  // Convertir todas las páginas a un PDF comprimido y proceder al flujo normal
  const generateAndSubmitPdf = async () => {
    if (pages.length === 0) return;

    setIsProcessingPdf(true);
    setCompressionProgress('Comprimiendo y ensamblando páginas en PDF...');

    try {
      // Crear documento PDF en orientación vertical, formato A4
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth(); // 210 mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297 mm

      for (let i = 0; i < pages.length; i++) {
        setCompressionProgress(`Procesando folio ${i + 1} de ${pages.length}...`);
        const pageItem = pages[i];

        if (i > 0) {
          pdf.addPage();
        }

        // Obtener dimensiones reales de la imagen para ajustarla perfectamente a la hoja A4
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const imgAspect = img.naturalWidth / img.naturalHeight;
            const pageAspect = pageWidth / pageHeight;

            let renderW = pageWidth;
            let renderH = pageHeight;
            let posX = 0;
            let posY = 0;

            if (imgAspect > pageAspect) {
              // La imagen es más ancha: ajustar al ancho y centrar verticalmente
              renderW = pageWidth;
              renderH = pageWidth / imgAspect;
              posY = (pageHeight - renderH) / 2;
            } else {
              // La imagen es más alta: ajustar al alto y centrar horizontalmente
              renderH = pageHeight;
              renderW = pageHeight * imgAspect;
              posX = (pageWidth - renderW) / 2;
            }

            pdf.addImage(pageItem.dataUrl, 'JPEG', posX, posY, renderW, renderH, undefined, 'FAST');
            resolve();
          };
          img.src = pageItem.dataUrl;
        });
      }

      setCompressionProgress('Finalizando documento judicial...');
      const pdfBlob = pdf.output('blob');
      const filename = `expediente_escaneado_${new Date().toISOString().slice(0, 10)}.pdf`;
      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });

      stopCamera();
      onComplete(pdfFile);
    } catch (err) {
      console.error('Error generando PDF escaneado:', err);
      alert('Hubo un error al compilar el PDF. Intente nuevamente.');
    } finally {
      setIsProcessingPdf(false);
      setCompressionProgress('');
    }
  };

  if (!isOpen) return null;

  const totalSizeKb = pages.reduce((acc, p) => acc + p.sizeKb, 0);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#14263D] border border-[#243F5B] rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] text-white">
        {/* Cabecera del Escáner */}
        <div className="px-5 py-4 border-b border-[#243F5B] flex items-center justify-between bg-[#0F1E31]/90 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#243F5B] border border-[#C5A15B]/50 flex items-center justify-center text-[#C5A15B] shadow-inner">
              <Camera className="w-5 h-5 text-[#C5A15B]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Escáner de Expediente Judicial</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C5A15B] text-[#14263D]">
                  Cámara & Fotos
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Capture uno o varios folios del documento físico para digitalizarlos y generar su PDF comprimido.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#243F5B] transition-colors cursor-pointer"
            title="Cerrar escáner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo Principal del Escáner */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 flex flex-col space-y-4">
          {/* Visor de Cámara Vertical (formato folio/hoja A4) */}
          <div className="relative w-full max-w-[330px] sm:max-w-[370px] mx-auto aspect-[3/4] max-h-[55vh] bg-black rounded-2xl overflow-hidden border border-[#243F5B] flex items-center justify-center shadow-inner group shrink-0">
            {isCapturingFlash && (
              <div className="absolute inset-0 bg-white z-20 animate-ping opacity-75 pointer-events-none" />
            )}

            {/* El elemento video permanece montado para asegurar la asignación de srcObject sin pantalla negra */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={isCameraActive ? 'w-full h-full object-cover' : 'hidden'}
            />

            {!isCameraActive && (
              <div className="p-6 text-center space-y-3 text-slate-400">
                <Camera className="w-12 h-12 mx-auto text-slate-500 animate-pulse" />
                {cameraError ? (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-rose-400">{cameraError}</p>
                    <p className="text-[11px] text-slate-400">
                      Puede conceder permisos de cámara o subir directamente las fotografías desde su galería.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs">Inicializando sensor de cámara...</p>
                )}
                <button
                  type="button"
                  onClick={() => void startCamera(cameraFacing)}
                  className="px-4 py-2 rounded-xl bg-[#243F5B] hover:bg-[#1C3554] text-xs font-semibold text-white border border-[#C5A15B]/40 inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#C5A15B]" />
                  <span>Reintentar Conexión</span>
                </button>
              </div>
            )}

            {/* Guías visuales de alineación de documento tipo escáner */}
            {isCameraActive && (
              <div className="absolute inset-4 sm:inset-8 border-2 border-dashed border-[#C5A15B]/50 rounded-xl pointer-events-none flex flex-col justify-between p-3">
                <div className="flex justify-between items-start">
                  <div className="w-5 h-5 border-t-3 border-l-3 border-[#C5A15B]" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#C5A15B] bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                    Alinee el folio dentro del marco
                  </span>
                  <div className="w-5 h-5 border-t-3 border-r-3 border-[#C5A15B]" />
                </div>
                <div className="flex justify-between items-end">
                  <div className="w-5 h-5 border-b-3 border-l-3 border-[#C5A15B]" />
                  <div className="w-5 h-5 border-b-3 border-r-3 border-[#C5A15B]" />
                </div>
              </div>
            )}

            {/* Controles Flotantes sobre la Cámara */}
            <div className="absolute top-3 right-3 flex items-center space-x-2 z-10">
              <button
                type="button"
                onClick={toggleCameraFacing}
                className="p-2.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-white/20 transition-all cursor-pointer shadow-lg"
                title="Cambiar entre cámara trasera y frontal"
              >
                <RefreshCw className="w-4 h-4 text-[#C5A15B]" />
              </button>
            </div>
          </div>

          {/* Botonera de Acción de Captura */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0F1E31] p-3.5 rounded-2xl border border-[#243F5B]">
            <div className="flex items-center space-x-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFilesUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-[#243F5B] hover:bg-[#1C3554] text-xs font-semibold text-slate-200 border border-[#243F5B] flex items-center space-x-1.5 transition-all cursor-pointer"
                title="Subir fotos desde galería o archivo"
              >
                <Upload className="w-4 h-4 text-[#C5A15B]" />
                <span>Cargar Fotos de Galería</span>
              </button>
            </div>

            {/* Botón Central Grande de Capturar Foto */}
            <button
              type="button"
              onClick={capturePhoto}
              disabled={!isCameraActive}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#C5A15B] hover:bg-[#B38F48] disabled:opacity-50 text-[#14263D] font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-lg transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#14263D]" />
              <span>Capturar Página</span>
            </button>

            {/* Contador de Páginas Escaneadas */}
            <div className="text-xs text-slate-300 flex items-center space-x-2">
              <span className="font-semibold text-white">
                {pages.length} {pages.length === 1 ? 'página' : 'páginas'}
              </span>
              {pages.length > 0 && (
                <span className="text-[11px] text-[#C5A15B]">
                  (~{totalSizeKb} KB)
                </span>
              )}
            </div>
          </div>

          {/* Carrusel / Galería de Miniaturas de Páginas Escaneadas */}
          {pages.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold text-[#C5A15B] uppercase tracking-wider text-[10px]">
                  Folios Escaneados ({pages.length})
                </span>
                <span className="text-[11px] text-slate-400">
                  Revise las capturas antes de generar el PDF
                </span>
              </div>

              <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-none">
                {pages.map((p, idx) => (
                  <div
                    key={p.id}
                    className="relative shrink-0 w-24 sm:w-28 rounded-xl overflow-hidden border border-[#243F5B] bg-[#0F1E31] shadow-md group"
                  >
                    <img
                      src={p.dataUrl}
                      alt={`Folio ${idx + 1}`}
                      className="w-full h-28 sm:h-32 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-between p-1.5 pointer-events-none">
                      <div className="flex justify-between items-start pointer-events-auto">
                        <span className="px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-bold text-white border border-white/20">
                          #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removePage(p.id)}
                          className="p-1 rounded-full bg-rose-700 hover:bg-rose-800 text-white shadow-md transition-colors cursor-pointer"
                          title="Eliminar este folio"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-[9px] text-[#C5A15B] font-semibold text-center pointer-events-none">
                        {p.sizeKb} KB
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pie del Modal con Botón de Conversión a PDF */}
        <div className="px-5 py-4 border-t border-[#243F5B] bg-[#0F1E31] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            {isProcessingPdf ? (
              <span className="text-[#C5A15B] font-semibold animate-pulse flex items-center space-x-1.5">
                <span>{compressionProgress}</span>
              </span>
            ) : (
              <span>
                Las imágenes serán optimizadas y unificadas en un único archivo PDF para análisis inmediato.
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              disabled={isProcessingPdf}
              className="px-4 py-2.5 rounded-xl border border-slate-600 hover:bg-[#243F5B] text-slate-300 text-xs font-semibold transition-all cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={generateAndSubmitPdf}
              disabled={pages.length === 0 || isProcessingPdf}
              className="px-5 py-2.5 rounded-xl bg-[#243F5B] hover:bg-[#1C3554] disabled:opacity-50 text-white border border-[#C5A15B]/60 font-bold text-xs sm:text-sm flex items-center space-x-2 shadow-lg transition-all cursor-pointer"
            >
              {isProcessingPdf ? (
                <div className="w-4 h-4 border-2 border-[#C5A15B]/30 border-t-[#C5A15B] rounded-full animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#C5A15B]" />
              )}
              <span>
                {isProcessingPdf
                  ? 'Generando PDF...'
                  : `Guardar y Subir PDF (${pages.length} ${pages.length === 1 ? 'folio' : 'folios'})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
