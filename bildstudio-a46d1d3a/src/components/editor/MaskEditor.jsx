import { useEffect, useRef, useState } from "react";
import { Eraser, Paintbrush, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const RED = "rgba(239,68,68,0.65)";

// Paints a mask on the base image and hands back a black and white PNG of the same size.
export default function MaskEditor({ base, onChange }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [size, setSize] = useState(40);
  const [erase, setErase] = useState(false);
  const [inverted, setInverted] = useState(false);
  const [dirty, setDirty] = useState(false);

  const exportMask = (invert, hasPaint) => {
    const canvas = canvasRef.current;
    if (!canvas || !hasPaint) return onChange(null);
    const source = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext("2d");
    const data = ctx.createImageData(out.width, out.height);
    for (let i = 0; i < source.data.length; i += 4) {
      const painted = source.data[i + 3] > 20;
      const value = (invert ? !painted : painted) ? 255 : 0;
      data.data[i] = value;
      data.data[i + 1] = value;
      data.data[i + 2] = value;
      data.data[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    onChange(out.toDataURL("image/png"));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    setDirty(false);
    setInverted(false);
    onChange(null);
  }, [base?.key]);

  const point = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      scale: canvas.width / rect.width,
    };
  };

  const style = (ctx, scale) => {
    ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
    ctx.strokeStyle = RED;
    ctx.lineWidth = size * scale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const start = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y, scale } = point(event);
    const ctx = canvas.getContext("2d");
    style(ctx, scale);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    setDirty(true);
  };

  const move = (event) => {
    if (!drawing.current) return;
    const { x, y, scale } = point(event);
    const ctx = canvasRef.current.getContext("2d");
    style(ctx, scale);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    exportMask(inverted, true);
  };

  const invert = () => {
    const next = !inverted;
    setInverted(next);
    exportMask(next, dirty);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    setDirty(false);
    setInverted(false);
    onChange(null);
  };

  if (!base) return null;
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Maske (optional)</p>
      <div className="relative overflow-hidden rounded-lg border">
        <img src={base.url} alt="Basisbild" className="block w-full" />
        <canvas
          ref={canvasRef}
          width={base.width}
          height={base.height}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <p className="mt-1.5 text-[13px] text-muted-foreground">Gesicht aussparen verlängert die Erkennbarkeit.</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant={erase ? "outline" : "secondary"} onClick={() => setErase(false)}><Paintbrush /> Pinsel</Button>
        <Button type="button" size="sm" variant={erase ? "secondary" : "outline"} onClick={() => setErase(true)}><Eraser /> Radierer</Button>
        <Button type="button" size="sm" variant="outline" onClick={invert}><RotateCcw /> Invertieren</Button>
        <Button type="button" size="sm" variant="ghost" onClick={clear}><Trash2 /> Maske löschen</Button>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="text-[13px] text-muted-foreground">Größe</span>
        <Slider value={[size]} min={8} max={160} step={4} onValueChange={([value]) => setSize(value)} className="flex-1" aria-label="Pinselgröße" />
      </div>
    </div>
  );
}