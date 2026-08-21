import React, { useRef, useState, useEffect } from 'react';
import { RotateCcw, Check, PenTool } from 'lucide-react';

interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
  onClear?: () => void;
  initialValue?: string;
  label?: string;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  onSave,
  onClear,
  initialValue,
  label = 'Tanda Tangan Digital Guru / Petugas',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [savedData, setSavedData] = useState<string | undefined>(initialValue);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#F8F7F4';

    if (initialValue) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasDrawn(true);
      };
      img.src = initialValue;
    }
  }, [initialValue]);

  const getCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    }
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#F8F7F4';

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e?: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    if (e) e.preventDefault();
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setSavedData(dataUrl);
    onSave(dataUrl);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setSavedData(undefined);
    if (onClear) onClear();
  };

  return (
    <div id="signature-pad-container" className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[#F8F7F4]/80 flex items-center gap-1.5 font-['Space_Grotesk']">
          <PenTool className="w-3.5 h-3.5 text-[#E58D64]" />
          {label}
        </label>
        {savedData && (
          <span className="text-[10px] font-['Space_Grotesk'] font-bold text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded flex items-center gap-1">
            <Check className="w-3 h-3" /> Tersimpan
          </span>
        )}
      </div>

      <div className="relative border border-dashed border-white/20 rounded-[6px] bg-[#141416] overflow-hidden hover:border-[#E58D64]/50 transition-colors">
        <canvas
          id="signature-canvas"
          ref={canvasRef}
          width={400}
          height={140}
          className="w-full h-28 sm:h-32 touch-none cursor-crosshair bg-[#141416]"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />

        {!hasDrawn && !savedData && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-[#F8F7F4]/30 text-xs">
            <p>Goreskan tanda tangan di area ini (Touch / Mouse)</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          id="btn-clear-signature"
          type="button"
          onClick={clearCanvas}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#F8F7F4]/70 bg-[#1A1A1C] border border-white/10 rounded hover:bg-white/5 hover:text-[#F8F7F4] transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Bersihkan
        </button>
      </div>
    </div>
  );
};
