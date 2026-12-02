import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ChevronRight } from './Icons';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasViewerProps {
  url: string;
  filename: string;
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({ url, filename }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1.0);
  const [loadingPdf, setLoadingPdf] = useState<boolean>(true);
  const [renderingPage, setRenderingPage] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(640);

  // Medir ancho disponible de forma responsiva
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        if (w > 0) setContainerWidth(w);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      ro = new ResizeObserver(updateWidth);
      ro.observe(containerRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateWidth);
      ro?.disconnect();
    };
  }, []);

  // Cargar bytes binarios del PDF original vía fetch (evita diálogos "Abrir archivo")
  useEffect(() => {
    let cancelled = false;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;

    setLoadingPdf(true);
    setErrorMsg(null);
    setPdfDoc(null);
    setNumPages(0);
    setPageNumber(1);

    fetch(url)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`No se pudo cargar el documento (${res.status})`);
        }
        return res.arrayBuffer();
      })
      .then((buffer) => pdfjsLib.getDocument({ data: buffer }).promise)
      .then((doc) => {
        if (cancelled) {
          void doc.destroy();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNumber(1);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error('Error cargando PDF original:', err);
        setErrorMsg(err instanceof Error ? err.message : 'No se pudo renderizar el archivo PDF.');
      })
      .finally(() => {
        if (!cancelled) setLoadingPdf(false);
      });

    return () => {
      cancelled = true;
      if (loadedDoc) {
        void loadedDoc.destroy();
      }
    };
  }, [url]);

  // Renderizar la página activa en el canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    const renderPage = async () => {
      setRenderingPage(true);
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const availableWidth = Math.max(260, containerWidth - 24);
        const fitScale = Math.min(1.6, availableWidth / baseViewport.width);
        const finalScale = fitScale * zoom;
        const viewport = page.getViewport({ scale: finalScale });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const task = page.render({
          canvasContext: ctx,
          viewport
        });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err: unknown) {
        const name = (err as { name?: string })?.name;
        if (name !== 'RenderingCancelledException') {
          console.error('Error renderizando página PDF:', err);
        }
      } finally {
        if (!cancelled) setRenderingPage(false);
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, pageNumber, zoom, containerWidth]);

  if (loadingPdf) {
    return (
      <div className="p-10 bg-[#F5F3EF] rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-3 text-center">
        <div className="w-8 h-8 border-3 border-[#C5A15B] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-[#14263D]">Cargando páginas del PDF original...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center space-y-2">
        <p className="text-xs font-bold text-red-800">{errorMsg}</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-3 py-1.5 rounded-lg bg-[#14263D] text-[#C5A15B] text-xs font-bold"
        >
          Abrir archivo directamente ↗
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Barra superior responsiva del visor PDF */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F5F3EF] p-2.5 sm:p-3 rounded-xl border border-slate-200">
        {/* Controles de página */}
        <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={pageNumber <= 1}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#14263D] disabled:opacity-40 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            ← Ant.
          </button>
          <span className="text-xs font-bold text-[#14263D] px-1.5 whitespace-nowrap">
            Página {pageNumber} / {numPages}
          </span>
          <button
            type="button"
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            disabled={pageNumber >= numPages}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#14263D] disabled:opacity-40 hover:bg-slate-50 cursor-pointer flex items-center space-x-1 shrink-0"
          >
            <span>Sig.</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Controles de Zoom */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5">
          <span className="text-[11px] text-slate-500 truncate max-w-[140px] sm:hidden">
            {filename}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#14263D] hover:bg-slate-50 cursor-pointer"
              title="Alejar"
            >
              −
            </button>
            <span className="text-[11px] font-bold text-[#14263D] px-1.5 min-w-[44px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#14263D] hover:bg-slate-50 cursor-pointer"
              title="Acercar"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Selector rápido de páginas cuando hay más de 1 */}
      {numPages > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: numPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPageNumber(num)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all shrink-0 cursor-pointer ${
                pageNumber === num
                  ? 'bg-[#14263D] text-[#C5A15B] border-[#C5A15B] shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#243F5B]'
              }`}
            >
              Pág. {num}
            </button>
          ))}
        </div>
      )}

      {/* Contenedor Canvas del PDF */}
      <div
        ref={containerRef}
        className="w-full bg-slate-200/80 border border-slate-300 rounded-xl p-2 sm:p-4 overflow-auto max-h-[68vh] flex justify-center items-start relative shadow-inner"
      >
        {renderingPage && (
          <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-[#14263D]/80 text-[#C5A15B] text-[10px] font-semibold z-10">
            Renderizando...
          </div>
        )}
        <canvas ref={canvasRef} className="shadow-lg rounded bg-white max-w-none" />
      </div>
    </div>
  );
};
