import type { CSSProperties } from 'react';
import { ASSETS, SITE_CONFIG, SPRITE_CROPS, type ManifestoEntry } from '@/config/site';
import { spriteStyle } from '@/lib/motion';

function ManifestoWord({ text, muted }: { text: string; muted?: boolean }) {
  return (
    <span className={`m-word m-reveal-item${muted ? ' is-grey' : ''}`}>
      {Array.from(text).map((ch, idx) => (
        <span key={idx} className="mc" style={{ transitionDelay: `${idx * 35}ms` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

function ManifestoLabel({
  text,
  bg,
  rot,
  size,
  dot,
  style,
}: {
  text: string;
  bg: string;
  rot: number;
  size: 'sm' | 'lg';
  dot?: boolean;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`m-pop m-reveal-item ${size === 'sm' ? 'm-label-sm' : 'm-label-lg'}`}
      style={{
        backgroundColor: bg,
        ['--rot' as string]: `${rot}deg`,
        ...style,
      }}
    >
      {text}
      {dot ? <span className="m-label-dot" aria-hidden="true" /> : null}
    </span>
  );
}

function ManifestoSparkle() {
  return (
    <span className="m-pop m-reveal-item m-sparkle" style={{ ['--rot' as string]: '0deg' }} aria-hidden="true">
      <svg viewBox="0 0 20 20" className="block h-full w-full">
        <path
          d="M10 0c.8 5.6 3.6 8.6 10 10-6.4 1.4-9.2 4.4-10 10-.8-5.6-3.6-8.6-10-10 6.4-1.4 9.2-4.4 10-10z"
          fill="#F4E3D3"
        />
      </svg>
    </span>
  );
}

function renderEntry(entry: ManifestoEntry, idx: number) {
  switch (entry.type) {
    case 'intro':
      return (
        <div key={idx} className="m-intro">
          {entry.rows.map((row, rIdx) => (
            <div key={rIdx} className="m-intro-row">
              {row.map((w, wIdx) => (
                <ManifestoWord key={wIdx} text={w.text} muted={w.muted} />
              ))}
            </div>
          ))}
          {entry.labels.map((lbl, lIdx) => (
            <ManifestoLabel
              key={lIdx}
              text={lbl.text}
              bg={lbl.bg}
              rot={lbl.rot}
              size="sm"
              style={lbl.style}
            />
          ))}
        </div>
      );

    case 'word':
      return <ManifestoWord key={idx} text={entry.text} muted={entry.muted} />;

    case 'label':
      return (
        <ManifestoLabel
          key={idx}
          text={entry.text}
          bg={entry.bg}
          rot={entry.rot}
          size={entry.size}
          dot={entry.dot}
        />
      );

    case 'stack':
      return (
        <div key={idx} className="m-stack">
          {entry.items.map((item, sIdx) => (
            <ManifestoLabel
              key={sIdx}
              text={item.text}
              bg={item.bg}
              rot={item.rot}
              size={item.size}
              dot={item.dot}
            />
          ))}
        </div>
      );

    case 'object':
      return (
        <span
          key={idx}
          className="m-pop m-reveal-item inline-block shrink-0"
          style={{
            ...spriteStyle(ASSETS.stickers, SPRITE_CROPS[entry.sprite]),
            width: `${entry.widthEm}em`,
            ['--rot' as string]: `${entry.rot}deg`,
          }}
          aria-hidden="true"
        />
      );

    case 'logo':
      return (
        <img
          key={idx}
          src={entry.src}
          alt={SITE_CONFIG.brand.name}
          className="m-pop m-reveal-item inline-block shrink-0 object-contain"
          style={{
            width: `${entry.widthEm}em`,
            height: `${entry.widthEm}em`,
            ['--rot' as string]: `${entry.rot}deg`,
          }}
        />
      );

    case 'sparkle':
      return <ManifestoSparkle key={idx} />;
  }
}

export function ManifestoItems() {
  return (
    <>
      {SITE_CONFIG.manifesto.map((entry, idx) => renderEntry(entry, idx))}
      <span className="inline-block w-[30vw] shrink-0" aria-hidden="true" />
    </>
  );
}
