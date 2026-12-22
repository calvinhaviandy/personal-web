import { useEffect, type RefObject } from "react";
import { skyMap } from "@/app/lib/sky";

export type DrawSky = (
  context: CanvasRenderingContext2D,
  place: ReturnType<typeof skyMap>,
  size: { width: number; height: number },
) => void;

// The sky turns by less than a pixel in this time, so it moves without a visible step.
const REDRAW_EVERY = 10_000;

// Keeps a canvas showing the sky as it is now. Pass null until there is something to draw.
export function useSkyCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, draw: DrawSky | null) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !draw) return;

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (document.hidden || !width || !height) return;

      const density = Math.min(window.devicePixelRatio, 2);
      // Setting the size also clears the canvas.
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.scale(density, density);
      draw(context, skyMap(new Date(), width, height), { width, height });
    };

    // Fires once right away, which makes the first drawing.
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    const timer = window.setInterval(render, REDRAW_EVERY);
    document.addEventListener("visibilitychange", render);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", render);
    };
  }, [canvasRef, draw]);
}
