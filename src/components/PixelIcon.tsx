import { SITE_CONFIG } from '@/config/site';

interface PixelIconProps {
  grid: readonly string[];
}

export function PixelIcon({ grid }: PixelIconProps) {
  const palette = SITE_CONFIG.pixelPalette;
  const rects: Array<{ key: string; x: number; y: number; fill: string }> = [];

  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const fill = palette[ch];
      if (ch !== '.' && fill) {
        rects.push({ key: `${x}-${y}`, x, y, fill });
      }
    }
  }

  return (
    <svg viewBox="0 0 9 9" shapeRendering="crispEdges" className="block h-full w-full" aria-hidden="true">
      {rects.map(r => (
        <rect key={r.key} x={r.x} y={r.y} width="1.02" height="1.02" fill={r.fill} />
      ))}
    </svg>
  );
}
