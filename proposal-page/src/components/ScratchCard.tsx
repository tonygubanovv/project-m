import React, { useEffect, useRef, useState } from 'react';

interface ScratchCardProps {
  onReveal: () => void;
  revealed: boolean;
  children: React.ReactNode;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({
  onReveal,
  revealed,
  children,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = wrapper.clientWidth || 500;
    const height = wrapper.clientHeight || 320;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Brushed champagne-gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#cbb08a');
    grad.addColorStop(0.35, '#e2cca9');
    grad.addColorStop(0.7, '#b58d5d');
    grad.addColorStop(1, '#d9bf98');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle foil shimmer lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -height; i < width + height; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + height * 0.4, height);
      ctx.stroke();
    }

    // Center prompt on the foil
    ctx.fillStyle = '#1c1b19';
    ctx.font = 'italic 400 28px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Сотри золотой слой', width / 2, height / 2 - 10);

    ctx.fillStyle = 'rgba(28, 27, 25, 0.65)';
    ctx.font = '400 12px "Onest", sans-serif';
    ctx.fillText('проведи пальцем или мышкой', width / 2, height / 2 + 22);

    setInitialized(true);
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 10 === 0) {
      // Check how much is cleared
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      const step = 32; // Sample every 32nd pixel for fast performance
      for (let i = 3; i < pixels.length; i += 4 * step) {
        if (pixels[i] < 128) transparent++;
      }
      const totalSampled = pixels.length / (4 * step);
      if (transparent / totalSampled > 0.42) {
        onReveal();
      }
    }
  };

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="scratch-wrapper" ref={wrapperRef}>
        {children}
        <canvas
          ref={canvasRef}
          className={`scratch-canvas ${revealed ? 'cleared' : ''}`}
          style={{ opacity: initialized ? (revealed ? 0 : 1) : 1 }}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          onPointerLeave={() => {
            isDrawingRef.current = false;
          }}
        />
      </div>

      {!revealed && (
        <button type="button" className="scratch-skip" onClick={onReveal}>
          или нажми, чтобы открыть сразу
        </button>
      )}
    </div>
  );
};
