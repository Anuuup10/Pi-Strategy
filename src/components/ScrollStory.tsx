'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS, SITE_CONFIG, SPRITE_CROPS, type JumpTarget } from '@/config/site';
import {
  CARD_RISE_START,
  clamp,
  computeMetrics,
  eBackOut,
  eGlide,
  eInOut,
  eOutCubic,
  getTargetCardPose,
  lerp,
  poseFan,
  samplePlane,
  spriteStyle,
  type CardPose,
  type ViewportMetrics,
} from '@/lib/motion';
import { ManifestoItems } from './ManifestoItems';
import { PixelIcon } from './PixelIcon';
import { AboutAndServices } from './AboutAndServices';

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ScrollStory() {
  const navLogoRef = useRef<HTMLAnchorElement>(null);
  const navLinksRef = useRef<Array<HTMLAnchorElement | null>>([]);
  const navCtaRef = useRef<HTMLAnchorElement>(null);

  const storyRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroHeadlineRef = useRef<HTMLDivElement>(null);
  const heroWordRowRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const iconRefs = useRef<Array<HTMLDivElement | null>>([]);
  const planeRef = useRef<HTMLDivElement>(null);

  const processBlockRef = useRef<HTMLDivElement>(null);
  const processWordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const processSubRef = useRef<HTMLParagraphElement>(null);
  const processCtaRef = useRef<HTMLAnchorElement>(null);

  const cardsLayerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const skyPanelRef = useRef<HTMLDivElement>(null);
  const skyPlateRef = useRef<HTMLDivElement>(null);
  const skyVideoRef = useRef<HTMLVideoElement>(null);
  const skyCameraRef = useRef<HTMLDivElement>(null);
  const skyWordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const blackoutRef = useRef<HTMLDivElement>(null);

  const manifestoRef = useRef<HTMLElement>(null);
  const manifestoTrackRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const servicesRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [formError, setFormError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    message: '',
    website: '',
  });

  const buildInquiryText = () =>
    [
      `Hello Pi Strategies,`,
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      `Service: ${formData.service || 'Not specified'}`,
      `Project Details: ${formData.message}`,
    ].join('\n');

  const handleBackendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');
    setFormError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setFormStatus('error');
        setFormError(data.error || 'Could not send message. Please try WhatsApp.');
        return;
      }

      setFormStatus('sent');
      setFormData({ name: '', email: '', service: '', message: '', website: '' });
    } catch {
      setFormStatus('error');
      setFormError('Network error. Please try WhatsApp or email directly.');
    }
  };

  const handleWhatsAppOpen = () => {
    const phoneDigits = SITE_CONFIG.contact.phone.replace(/\D/g, '');
    const url = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(buildInquiryText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const scrollStateRef = useRef({
    ty: 0,
    sy: 0,
    lastWheelTs: -1e9,
    storyTop: 0,
    storyHeight: 0,
    manifestoTop: 0,
    manifestoHeight: 0,
    aboutTop: 0,
    servicesTop: 0,
    contactTop: 0,
    H: 900,
    reducedMotion: false,
    finePointer: true,
  });

  const handleJump = useCallback((target: JumpTarget) => {
    const st = scrollStateRef.current;
    const storyScroll = Math.max(1, st.storyHeight - st.H);
    let dest = 0;
    if (target === 'top') dest = 0;
    else if (target === 'process') dest = st.storyTop + storyScroll * 0.2;
    else if (target === 'product') dest = st.storyTop + storyScroll * 0.74;
    else if (target === 'about') dest = st.aboutTop;
    else if (target === 'services') dest = st.servicesTop;
    else if (target === 'manifesto') dest = st.manifestoTop;
    else if (target === 'contact') dest = st.contactTop;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - st.H);
    dest = clamp(dest, 0, maxScroll);
    st.ty = dest;

    if (st.reducedMotion || !st.finePointer) {
      window.scrollTo({ top: dest, behavior: st.reducedMotion ? 'auto' : 'smooth' });
      st.sy = dest;
    } else {
      window.scrollTo(0, dest);
      st.lastWheelTs = performance.now();
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const st = scrollStateRef.current;
    st.reducedMotion = reducedMotion;
    st.finePointer = finePointer;
    st.ty = window.scrollY;
    st.sy = window.scrollY;

    const headline = SITE_CONFIG.hero.headline;
    const charIsSpace = Array.from(headline).map(c => c === ' ');
    const totalNonSpace = charIsSpace.filter(s => !s).length;

    const iconCount = SITE_CONFIG.pixelIcons.length;
    const stepIconsRemaining: number[] = [];
    const stepConsumedIcon: number[] = [];
    let nonSpaceSeen = 0;
    let prevIcons: number = iconCount;
    let nextIconToConsume = 0;

    for (let s = 0; s < headline.length; s++) {
      if (!charIsSpace[s]) nonSpaceSeen++;
      const lettersLeft = totalNonSpace - nonSpaceSeen;
      const rem = Math.ceil((iconCount * lettersLeft) / Math.max(1, totalNonSpace));
      stepIconsRemaining.push(rem);
      if (rem < prevIcons) {
        stepConsumedIcon.push(nextIconToConsume);
        nextIconToConsume++;
        prevIcons = rem;
      } else {
        stepConsumedIcon.push(-1);
      }
    }

    let metrics: ViewportMetrics = computeMetrics(window.innerWidth, window.innerHeight);
    let trackWidth = 0;
    let charRightEdges: number[] = [];

    const measure = () => {
      metrics = computeMetrics(window.innerWidth, window.innerHeight);
      body.classList.toggle('is-mobile', metrics.isMobile);

      root.style.setProperty('--u', `${metrics.u}px`);
      root.style.setProperty('--n', `${metrics.n}px`);
      root.style.setProperty('--hfs', `${metrics.hfs}px`);
      root.style.setProperty('--ic', `${metrics.ic}px`);
      root.style.setProperty('--pfs', `${metrics.pfs}px`);
      root.style.setProperty('--sfs', `${metrics.sfs}px`);
      root.style.setProperty('--mfs', `${metrics.mfs}px`);
      root.style.setProperty('--camw', `${metrics.camw}px`);
      if (cardsLayerRef.current) {
        cardsLayerRef.current.style.setProperty('--cw', String(metrics.cw));
      }

      st.H = metrics.H;
      st.storyTop = storyRef.current?.offsetTop ?? 0;
      st.storyHeight = storyRef.current?.offsetHeight ?? 0;
      st.manifestoTop = manifestoRef.current?.offsetTop ?? 0;
      st.manifestoHeight = manifestoRef.current?.offsetHeight ?? 0;
      st.aboutTop = aboutRef.current?.offsetTop ?? 0;
      st.servicesTop = servicesRef.current?.offsetTop ?? 0;
      st.contactTop = contactRef.current?.offsetTop ?? 0;
      trackWidth = manifestoTrackRef.current?.scrollWidth ?? 0;

      if (heroWordRowRef.current) {
        const rowRect = heroWordRowRef.current.getBoundingClientRect();
        charRightEdges = charRefs.current.map(sp => {
          if (!sp) return 0;
          return sp.getBoundingClientRect().right - rowRect.left;
        });
      }
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }

    const manifestoItems = Array.from(
      manifestoTrackRef.current?.querySelectorAll<HTMLElement>('.m-reveal-item') ?? []
    );

    if (reducedMotion) {
      for (let i = 0; i < 6; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const [x, y, r, sc, op] = poseFan(i, metrics);
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) scale(${sc})`;
        el.style.opacity = String(op);
      }
      manifestoItems.forEach(el => el.classList.add('is-revealed'));
      return () => {
        window.removeEventListener('resize', measure);
      };
    }

    const video = skyVideoRef.current;
    const onVideoPlaying = () => {
      if (!video) return;
      video.playbackRate = 0.6;
      video.classList.add('is-playing');
    };
    if (video) {
      video.src = ASSETS.skyVideo;
      video.playbackRate = 0.6;
      video.addEventListener('playing', onVideoPlaying);
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const mult = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? metrics.H : 1;
      const dy = e.deltaY * mult * 0.75;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - metrics.H);
      st.ty = clamp(st.ty + dy, 0, maxScroll);
      window.scrollTo(0, st.ty);
      st.lastWheelTs = performance.now();
    };

    if (finePointer) {
      window.addEventListener('wheel', onWheel, { passive: false });
    }

    const getGroupLayout = (stepIdx: number) => {
      const ic = metrics.ic;
      const iconGap = 0.2 * ic;
      const sepGap = 1.6 * iconGap;
      const revW = stepIdx < 0 ? 0 : (charRightEdges[stepIdx] ?? 0);
      const iconsLeft = stepIdx < 0 ? iconCount : stepIconsRemaining[stepIdx];
      const iconsW = iconsLeft > 0 ? iconsLeft * ic + (iconsLeft - 1) * iconGap : 0;
      const totalW = revW + (revW > 0 && iconsLeft > 0 ? sepGap : 0) + iconsW;
      const groupLeft = metrics.W * 0.5 - totalW * 0.5;
      const iconsStartX = groupLeft + revW + (revW > 0 ? sepGap : 0);
      return { groupLeft, iconsStartX, iconsLeft, ic, iconGap };
    };

    const cardDisp: CardPose[] = Array.from({ length: 12 }, (_, i) => poseFan(i, metrics));

    let processRevealStart: number | null = null;
    let skyWordsRevealStart: number | null = null;
    let skyDisplayP = 0;
    let videoPlaying = false;

    const loadStart = performance.now();
    let prevNow = loadStart;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(1, now - prevNow));
      prevNow = now;
      const tSec = (now - loadStart) / 1000;

      if (finePointer) {
        if (now - st.lastWheelTs > 250) {
          st.ty = window.scrollY;
        }
        const kScroll = 1 - Math.pow(1 - 0.06, dt / 16.67);
        st.sy += (st.ty - st.sy) * kScroll;
        if (Math.abs(st.ty - st.sy) < 0.05) st.sy = st.ty;
        if (heroRef.current) {
          heroRef.current.style.transform = `translate3d(0, ${window.scrollY - st.sy}px, 0)`;
        }
      } else {
        st.sy = window.scrollY;
        st.ty = st.sy;
      }

      const sy = st.sy;
      const storyScrollable = Math.max(1, st.storyHeight - metrics.H);
      const p = clamp((sy - st.storyTop) / storyScrollable, 0, 1);

      if (navLogoRef.current) {
        navLogoRef.current.style.opacity = String(eOutCubic((tSec - 0.15) / 0.2));
      }
      navLinksRef.current.forEach((lnk, i) => {
        if (!lnk) return;
        const e = eOutCubic((tSec - (0.2 + i * 0.03)) / 0.22);
        lnk.style.opacity = String(e);
        lnk.style.transform = `translate3d(0, ${(1 - e) * 6}px, 0)`;
      });
      if (navCtaRef.current) {
        const ctaE = eOutCubic((tSec - 0.23) / 0.19);
        navCtaRef.current.style.clipPath = `inset(0 0 0 ${(1 - ctaE) * 100}% round ${metrics.n * 12}px)`;
      }

      // Loop the hero plane -> icons -> letter-by-letter animation every ~8.6s while at the top
      const cycleEnd = 8.91;
      const cycleStart = 0.33;
      const cycleLen = cycleEnd - cycleStart;
      const animT =
        p < 0.02
          ? tSec < cycleEnd
            ? tSec
            : cycleStart + ((tSec - cycleEnd) % cycleLen)
          : 4.95;

      const initLayout = getGroupLayout(-1);
      const slot0X = initLayout.iconsStartX + metrics.ic * 0.5;
      const slot0Y = metrics.H * 0.41;

      if (planeRef.current) {
        if (animT < 0.33 || animT > 1.35) {
          planeRef.current.style.opacity = '0';
        } else if (animT <= 1.27) {
          const [px, py] = samplePlane(animT, slot0X, slot0Y, metrics.W, metrics.H);
          const [px2, py2] = samplePlane(Math.min(1.27, animT + 0.004), slot0X, slot0Y, metrics.W, metrics.H);
          const angle = (Math.atan2(py2 - py, px2 - px) * 180) / Math.PI + 18;
          planeRef.current.style.opacity = '1';
          planeRef.current.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${angle}deg) scale(1)`;
        } else {
          const u = clamp((animT - 1.27) / 0.06, 0, 1);
          const [pxPrev, pyPrev] = samplePlane(1.266, slot0X, slot0Y, metrics.W, metrics.H);
          const angle = (Math.atan2(slot0Y - pyPrev, slot0X - pxPrev) * 180) / Math.PI + 18;
          planeRef.current.style.opacity = String(1 - u);
          planeRef.current.style.transform = `translate3d(${slot0X}px, ${slot0Y}px, 0) rotate(${angle}deg) scale(${lerp(1, 0.6, u)})`;
        }
      }

      const morphStart = 2.05;
      const stepDur = 0.22;

      if (animT < morphStart) {
        if (heroWordRowRef.current) {
          heroWordRowRef.current.style.left = '50%';
          heroWordRowRef.current.style.transform = `translate3d(${initLayout.groupLeft - metrics.W * 0.5}px, -50%, 0)`;
        }
        charRefs.current.forEach(sp => {
          if (!sp) return;
          sp.style.opacity = '0';
          sp.style.clipPath = 'inset(0 100% 0 0)';
          sp.style.transform = 'translate3d(0, 0.22em, 0)';
        });

        for (let i = 0; i < iconCount; i++) {
          const el = iconRefs.current[i];
          if (!el) continue;
          const x = initLayout.iconsStartX + i * (metrics.ic + initLayout.iconGap) + metrics.ic * 0.5;
          if (i === 0) {
            const op = animT >= 1.27 ? clamp((animT - 1.27) / 0.06, 0, 1) : 0;
            el.style.opacity = String(op);
            el.style.filter = 'none';
            el.style.transform = `translate3d(${x}px, 0, 0) scale(1)`;
          } else {
            const j = i - 1;
            const start = 1.27 + (0.03 + j * 0.07);
            const sc = animT < start ? 0 : eBackOut((animT - start) / 0.32, 1.15);
            const op = animT < start ? 0 : clamp((animT - start) / 0.12, 0, 1);
            el.style.opacity = String(op);
            el.style.filter = 'none';
            el.style.transform = `translate3d(${x}px, 0, 0) scale(${sc})`;
          }
        }
      } else {
        const elapsed = animT - morphStart;
        const rawStep = Math.floor(elapsed / stepDur);
        const step = Math.min(headline.length - 1, rawStep);
        const stepU = rawStep >= headline.length ? 1 : (elapsed - step * stepDur) / stepDur;
        const glideU = eGlide(stepU);

        const prevLayout = getGroupLayout(step - 1);
        const curLayout = getGroupLayout(step);
        const curGroupLeft = lerp(prevLayout.groupLeft, curLayout.groupLeft, glideU);

        if (heroWordRowRef.current) {
          heroWordRowRef.current.style.left = '0px';
          heroWordRowRef.current.style.transform = `translate3d(${curGroupLeft}px, -50%, 0)`;
        }

        for (let i = 0; i < headline.length; i++) {
          const sp = charRefs.current[i];
          if (!sp) continue;
          if (i < step) {
            sp.style.opacity = '1';
            sp.style.clipPath = 'inset(0 0% 0 0)';
            sp.style.transform = 'translate3d(0, 0, 0)';
          } else if (i === step) {
            const lu = eOutCubic(clamp((stepU - 0.18) / 0.68, 0, 1));
            sp.style.opacity = String(lu);
            sp.style.clipPath = `inset(0 ${(1 - lu) * 100}% 0 0)`;
            sp.style.transform = `translate3d(0, ${(1 - lu) * 0.22}em, 0)`;
          } else {
            sp.style.opacity = '0';
            sp.style.clipPath = 'inset(0 100% 0 0)';
            sp.style.transform = 'translate3d(0, 0.22em, 0)';
          }
        }

        const firstRemainingPrev = iconCount - prevLayout.iconsLeft;
        const firstRemainingCur = iconCount - curLayout.iconsLeft;
        const consumedIdx = stepConsumedIcon[step];

        for (let i = 0; i < iconCount; i++) {
          const el = iconRefs.current[i];
          if (!el) continue;
          if (i < firstRemainingPrev) {
            el.style.opacity = '0';
          } else if (i === consumedIdx) {
            const xPrev =
              prevLayout.iconsStartX +
              (i - firstRemainingPrev) * (metrics.ic + prevLayout.iconGap) +
              metrics.ic * 0.5;
            if (stepU < 0.45) {
              const u1 = clamp(stepU / 0.45, 0, 1);
              el.style.opacity = '1';
              el.style.filter = `brightness(${lerp(1, 0, u1)})`;
              el.style.transform = `translate3d(${xPrev}px, 0, 0) rotate(${lerp(0, -28, u1)}deg) scale(${lerp(1, 1.25, u1)}, ${lerp(1, 0.16, u1)})`;
            } else {
              const u2 = clamp((stepU - 0.45) / 0.55, 0, 1);
              el.style.opacity = String(1 - u2);
              el.style.filter = 'brightness(0)';
              el.style.transform = `translate3d(${xPrev}px, 0, 0) rotate(${lerp(-28, -90, u2)}deg) scale(1.25, 0.16)`;
            }
          } else {
            const xPrev =
              prevLayout.iconsStartX +
              (i - firstRemainingPrev) * (metrics.ic + prevLayout.iconGap) +
              metrics.ic * 0.5;
            const xCur =
              curLayout.iconsStartX +
              (i - firstRemainingCur) * (metrics.ic + curLayout.iconGap) +
              metrics.ic * 0.5;
            const x = lerp(xPrev, xCur, glideU);
            el.style.opacity = '1';
            el.style.filter = 'none';
            el.style.transform = `translate3d(${x}px, 0, 0) scale(1)`;
          }
        }
      }

      if (heroHeadlineRef.current) {
        const navH = 86 * metrics.n;
        const headTop = metrics.H * 0.41 - metrics.hfs * 0.5 - sy;
        const fadeStart = navH + 1.9 * metrics.hfs;
        const fadeEnd = navH + 0.55 * metrics.hfs;
        heroHeadlineRef.current.style.opacity = String(
          clamp((headTop - fadeEnd) / Math.max(1, fadeStart - fadeEnd), 0, 1)
        );
      }

      const pBlock = processBlockRef.current;
      if (pBlock) {
        if (p < 0.05) {
          pBlock.style.opacity = '0';
          pBlock.classList.remove('is-interactive');
          if (processRevealStart !== null) {
            processRevealStart = null;
            processWordRefs.current.forEach(w => {
              if (!w) return;
              w.style.opacity = '0';
              w.style.transform = 'translate3d(0, 0.35em, 0)';
              w.style.filter = 'blur(6px)';
            });
            if (processSubRef.current) {
              processSubRef.current.style.opacity = '0';
              processSubRef.current.style.transform = 'translate3d(0, 8px, 0)';
            }
            if (processCtaRef.current) {
              processCtaRef.current.style.opacity = '0';
              processCtaRef.current.style.transform = 'translate3d(0, 8px, 0)';
            }
          }
        } else {
          const pOp = clamp((p - 0.05) / 0.025, 0, 1);
          pBlock.style.opacity = String(pOp);
          pBlock.classList.toggle('is-interactive', pOp > 0.5 && skyDisplayP < 0.25);

          if (p > 0.078 && processRevealStart === null) {
            processRevealStart = now;
          }
          if (processRevealStart !== null) {
            const pt = (now - processRevealStart) / 1000;
            processWordRefs.current.forEach((w, i) => {
              if (!w) return;
              const e = eOutCubic((pt - i * 0.11) / 0.55);
              w.style.opacity = String(e);
              w.style.transform = `translate3d(0, ${(1 - e) * 0.35}em, 0)`;
              w.style.filter = `blur(${(1 - e) * 6}px)`;
            });
            if (processSubRef.current) {
              const subE = eOutCubic((pt - 0.7) / 0.5);
              processSubRef.current.style.opacity = String(subE);
              processSubRef.current.style.transform = `translate3d(0, ${(1 - subE) * 8}px, 0)`;
            }
            if (processCtaRef.current) {
              const ctaE = eOutCubic((pt - 0.85) / 0.5);
              processCtaRef.current.style.opacity = String(ctaE);
              processCtaRef.current.style.transform = `translate3d(0, ${(1 - ctaE) * 8}px, 0)`;
            }
          }
        }
      }

      const nearTop = p < 0.001;
      let allCardsSettled = true;

      for (let i = 0; i < 12; i++) {
        const target = getTargetCardPose(i, p, metrics);
        const cur = cardDisp[i];

        if (nearTop && i < 6 && tSec < CARD_RISE_START[i] + 0.72) {
          const u = clamp((tSec - CARD_RISE_START[i]) / 0.7, 0, 1);
          const e = u <= 0 ? 0 : eBackOut(u, 1.15);
          cur[0] = target[0];
          cur[1] = lerp(metrics.H + metrics.cw * 1.2, target[1], e);
          cur[2] = lerp(target[2] + 8, target[2], e);
          cur[3] = target[3];
          cur[4] = u > 0 ? 1 : 0;
        } else if (nearTop) {
          cur[0] = target[0];
          cur[1] = target[1];
          cur[2] = target[2];
          cur[3] = target[3];
          cur[4] = target[4];
        } else {
          const dx = target[0] - cur[0];
          const dy = target[1] - cur[1];
          const dRot = target[2] - cur[2];
          if (Math.abs(dRot) > 90 && (target[4] === 0 || cur[4] < 0.05)) {
            cur[0] = target[0];
            cur[1] = target[1];
            cur[2] = target[2];
            cur[3] = target[3];
            cur[4] = target[4];
          } else {
            const w = 0.055 + (i % 4) * 0.008;
            const k = 1 - Math.pow(1 - w, dt / 16.67);
            cur[0] += dx * k;
            cur[1] += dy * k;
            cur[2] += dRot * k;
            cur[3] += (target[3] - cur[3]) * k;
            cur[4] += (target[4] - cur[4]) * k;
          }
        }

        if (Math.hypot(target[0] - cur[0], target[1] - cur[1]) > 3 || Math.abs(target[2] - cur[2]) > 1) {
          allCardsSettled = false;
        }

        const el = cardRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${cur[0]}px, ${cur[1]}px, 0) rotate(${cur[2]}deg) scale(${cur[3]})`;
          el.style.opacity = String(cur[4]);
        }
      }

      const rawSkyP = clamp((p - 0.62) / 0.12, 0, 1);
      const skyTarget = p >= 0.57 && allCardsSettled ? rawSkyP : 0;
      const kSky = 1 - Math.pow(1 - 0.09, dt / 16.67);
      skyDisplayP += (skyTarget - skyDisplayP) * kSky;
      if (Math.abs(skyTarget - skyDisplayP) < 0.0005) skyDisplayP = skyTarget;

      const skyPanel = skyPanelRef.current;
      if (skyPanel) {
        if (skyDisplayP > 0.001) {
          skyPanel.style.visibility = 'visible';
          const e = eInOut(skyDisplayP);
          const top0 = metrics.isMobile ? 36 : 28;
          const bot0 = metrics.isMobile ? 48 : 52;
          const side0 = metrics.isMobile ? 29 : 41.5;
          skyPanel.style.clipPath = `inset(${top0 * (1 - e)}% ${side0 * (1 - e)}% ${bot0 * (1 - e)}% ${side0 * (1 - e)}% round ${14 * (1 - e)}px)`;

          const bgScale = lerp(1.18, 1, e);
          if (skyPlateRef.current) skyPlateRef.current.style.transform = `scale(${bgScale})`;
          if (video) {
            video.style.transform = `scale(${bgScale})`;
            if (!videoPlaying) {
              videoPlaying = true;
              video.playbackRate = 0.6;
              video.play().catch(() => {});
            }
          }

          const camPanelScale = lerp(0.5, 1, e);
          const yawP = clamp((p - 0.74) / 0.14, 0, 1);
          const rawQ = Math.pow(clamp((p - 0.88) / 0.09, 0, 1), 1.6);
          const zoomGate = clamp((skyDisplayP - 0.9) / 0.1, 0, 1);
          const q = rawQ * zoomGate;

          const yawDeg = lerp(-10, 10, yawP) * (1 - q);
          const bobY = Math.sin(tSec * 1.6) * 6 * metrics.n * (1 - q);
          const totalCamScale = camPanelScale * (1 + q * q * 28);

          if (skyCameraRef.current) {
            skyCameraRef.current.style.transform = `translate3d(0, ${bobY}px, 0) perspective(900px) rotateY(${yawDeg}deg) scale(${totalCamScale})`;
          }

          if (blackoutRef.current) {
            blackoutRef.current.style.opacity = String(clamp((q - 0.45) / 0.4, 0, 1));
          }

          if (skyDisplayP >= 0.99 && skyWordsRevealStart === null) {
            skyWordsRevealStart = now;
          } else if (skyDisplayP < 0.5 && skyWordsRevealStart !== null) {
            skyWordsRevealStart = null;
            skyWordRefs.current.forEach(w => {
              if (!w) return;
              w.style.opacity = '0';
              w.style.transform = 'translate3d(0, 0.3em, 0)';
              w.style.filter = 'blur(6px)';
            });
          }

          if (skyWordsRevealStart !== null) {
            const swt = (now - skyWordsRevealStart) / 1000;
            const delays = [0, 0.12, 0.24, 0.45, 0.57, 0.69, 0.81];
            skyWordRefs.current.forEach((w, i) => {
              if (!w) return;
              const we = eOutCubic((swt - (delays[i] ?? 0)) / 0.6);
              w.style.opacity = String(we);
              w.style.transform = `translate3d(0, ${(1 - we) * 0.3}em, 0)`;
              w.style.filter = `blur(${(1 - we) * 6}px)`;
            });
          }
        } else {
          skyPanel.style.visibility = 'hidden';
          if (blackoutRef.current) blackoutRef.current.style.opacity = '0';
          if (videoPlaying && video) {
            videoPlaying = false;
            video.pause();
          }
          if (skyWordsRevealStart !== null) {
            skyWordsRevealStart = null;
            skyWordRefs.current.forEach(w => {
              if (!w) return;
              w.style.opacity = '0';
              w.style.transform = 'translate3d(0, 0.3em, 0)';
              w.style.filter = 'blur(6px)';
            });
          }
        }
      }

      const inDark = p > 0.985 || sy >= st.aboutTop - metrics.H * 0.1;
      body.classList.toggle('dark-nav', inDark);

      let activeIdx = 0;
      if (sy >= st.contactTop - metrics.H * 0.35) activeIdx = 5;
      else if (sy >= st.manifestoTop - metrics.H * 0.35) activeIdx = 4;
      else if (sy >= st.servicesTop - metrics.H * 0.35) activeIdx = 3;
      else if (sy >= st.aboutTop - metrics.H * 0.35) activeIdx = 2;
      else if (p >= 0.08) activeIdx = 1;
      navLinksRef.current.forEach((lnk, idx) => {
        lnk?.classList.toggle('is-current', idx === activeIdx);
      });

      const manScrollable = Math.max(1, st.manifestoHeight - metrics.H);
      const mp = clamp((sy - st.manifestoTop) / manScrollable, 0, 1);
      const startX = metrics.isMobile ? metrics.W * 0.08 : metrics.W * 0.06;
      const endX = -(trackWidth - metrics.W * 0.9);
      if (manifestoTrackRef.current) {
        manifestoTrackRef.current.style.transform = `translate3d(${lerp(startX, endX, mp)}px, -50%, 0)`;
      }

      if (sy >= st.manifestoTop - metrics.H * 1.2) {
        const thresh = metrics.W * (metrics.isMobile ? 0.92 : 0.86);
        for (let i = 0; i < manifestoItems.length; i++) {
          const item = manifestoItems[i];
          if (!item.classList.contains('is-revealed') && item.getBoundingClientRect().left <= thresh) {
            item.classList.add('is-revealed');
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      if (finePointer) window.removeEventListener('wheel', onWheel);
      if (video) video.removeEventListener('playing', onVideoPlaying);
    };
  }, []);

  const headlineChars = Array.from(SITE_CONFIG.hero.headline);
  const processLine1Count = SITE_CONFIG.process.line1.length;

  return (
    <>
      {/* 1. Fixed Navigation */}
      <nav className="tw-nav" aria-label="Primary">
        <a
          ref={navLogoRef}
          className="tw-nav-logo"
          href="#top"
          aria-label={SITE_CONFIG.brand.homeAriaLabel}
          onClick={e => {
            e.preventDefault();
            handleJump('top');
          }}
        >
          <img
            src={ASSETS.logoMain}
            alt={SITE_CONFIG.brand.name}
            className="h-full w-full object-contain"
          />
        </a>

        <div className="tw-nav-links">
          {SITE_CONFIG.nav.links.map((item, idx) => (
            <a
              key={item.label}
              ref={el => {
                navLinksRef.current[idx] = el;
              }}
              href={item.href}
              className={`tw-nav-link${idx === 0 ? ' is-current' : ''}`}
              onClick={e => {
                e.preventDefault();
                handleJump(item.jump);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <a
            ref={navCtaRef}
            href={SITE_CONFIG.nav.cta.href}
            className="tw-nav-cta"
            onClick={e => {
              e.preventDefault();
              setMobileMenuOpen(false);
              handleJump(SITE_CONFIG.nav.cta.jump);
            }}
          >
            <span>{SITE_CONFIG.nav.cta.label}</span>
            <ArrowIcon className="block shrink-0 [height:max(14px,calc(var(--n)*16))] [width:max(14px,calc(var(--n)*16))]" />
          </a>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(v => !v)}
            className="tw-nav-burger inline-flex h-[36px] w-[36px] items-center justify-center rounded-[10px] border border-current/20 bg-white/70 text-[#1F2430] backdrop-blur-md transition dark:bg-black/40 [.dark-nav_&]:border-white/20 [.dark-nav_&]:bg-[#12141B]/80 [.dark-nav_&]:text-white"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
              {mobileMenuOpen ? (
                <path
                  d="M5 5l10 10M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3 6h14M3 10h14M3 14h14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-x-4 top-[72px] z-40 rounded-2xl border border-black/10 bg-[#F1ECEA]/95 p-4 shadow-2xl backdrop-blur-xl md:hidden [.dark-nav_&]:border-white/15 [.dark-nav_&]:bg-[#12141B]/95 [.dark-nav_&]:text-white">
          <div className="flex flex-col gap-1">
            {SITE_CONFIG.nav.links.map(item => (
              <a
                key={item.label}
                href={item.href}
                onClick={e => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  handleJump(item.jump);
                }}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#1F2430] transition hover:bg-black/5 [.dark-nav_&]:text-white [.dark-nav_&]:hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      ) : null}

      {/* 2. Story Section */}
      <section id="story" ref={storyRef}>
        <header id="hero" ref={heroRef}>
          <div
            ref={heroHeadlineRef}
            className="hero-headline"
            role="heading"
            aria-level={1}
            aria-label={SITE_CONFIG.hero.headline}
          >
            <div ref={heroWordRowRef} className="hero-word-row" aria-hidden="true">
              {headlineChars.map((ch, idx) => (
                <span
                  key={idx}
                  ref={el => {
                    charRefs.current[idx] = el;
                  }}
                  className={`hero-char${ch === ' ' ? ' is-space' : ''}`}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </div>

            <div className="absolute left-0 top-0 h-0 w-full" aria-hidden="true">
              {SITE_CONFIG.pixelIcons.map((grid, idx) => (
                <div
                  key={idx}
                  ref={el => {
                    iconRefs.current[idx] = el;
                  }}
                  className="pixel-icon"
                >
                  <PixelIcon grid={grid} />
                </div>
              ))}
            </div>
          </div>

          <div
            ref={planeRef}
            className="paper-plane"
            style={spriteStyle(ASSETS.stickersPlane, SPRITE_CROPS.plane)}
            aria-hidden="true"
          />
        </header>

        <div id="stage">
          {/* Process Block */}
          <div ref={processBlockRef} className="process-block">
            <h2 className="process-headline">
              <span className="block">
                {SITE_CONFIG.process.line1.map((token, idx) => (
                  <span
                    key={idx}
                    ref={el => {
                      processWordRefs.current[idx] = el;
                    }}
                    className={`pw${token.type === 'word' && token.muted ? ' is-muted' : ''}`}
                  >
                    {token.type === 'chip' ? (
                      <span
                        className="process-chip bg-[#12141B] p-[0.12em]"
                        aria-hidden="true"
                      >
                        <img
                          src={token.url}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>
                    ) : (
                      token.text
                    )}
                    {idx < SITE_CONFIG.process.line1.length - 1 ? '\u00A0' : ''}
                  </span>
                ))}
              </span>
              <span className="block">
                {SITE_CONFIG.process.line2.map((token, idx) => (
                  <span
                    key={idx}
                    ref={el => {
                      processWordRefs.current[processLine1Count + idx] = el;
                    }}
                    className={`pw${token.muted ? ' is-muted' : ''}`}
                  >
                    {token.text}
                    {idx < SITE_CONFIG.process.line2.length - 1 ? '\u00A0' : ''}
                  </span>
                ))}
              </span>
            </h2>

            <p ref={processSubRef} className="process-sub">
              {SITE_CONFIG.process.subline}
            </p>

            <a
              ref={processCtaRef}
              href={SITE_CONFIG.process.cta.href}
              className="process-cta"
              onClick={e => {
                e.preventDefault();
                handleJump(SITE_CONFIG.process.cta.jump);
              }}
            >
              <span>{SITE_CONFIG.process.cta.label}</span>
              <ArrowIcon className="block [height:max(14px,calc(var(--pfs)*0.27))] [width:max(14px,calc(var(--pfs)*0.27))]" />
            </a>
          </div>

          {/* 12 Pi Strategies Portfolio & Process Cards */}
          <div ref={cardsLayerRef} className="cards-layer" aria-hidden="true">
            {SITE_CONFIG.cards.map((card, idx) => (
              <div
                key={card.num}
                ref={el => {
                  cardRefs.current[idx] = el;
                }}
                className="art-card flex flex-col justify-between overflow-hidden p-[calc(var(--cw)*0.085px)] text-white"
                style={{
                  background: card.gradient,
                  zIndex: idx + 1,
                }}
              >
                {card.image ? (
                  <>
                    <img
                      src={card.image}
                      alt={card.title}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(18,20,27,0.38) 0%, rgba(18,20,27,0.08) 42%, rgba(18,20,27,0.88) 100%)',
                      }}
                    />
                  </>
                ) : null}

                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="font-mono text-[calc(var(--cw)*0.055px)] font-semibold tracking-widest drop-shadow"
                    style={{ color: card.accent }}
                  >
                    {card.num}
                  </span>
                  <img
                    src={ASSETS.logoGolden}
                    alt=""
                    className="h-[calc(var(--cw)*0.11px)] w-[calc(var(--cw)*0.11px)] object-contain opacity-90 drop-shadow"
                  />
                </div>

                <div className="relative z-10 space-y-[calc(var(--cw)*0.03px)]">
                  <span
                    className="card-badge inline-block rounded-full border bg-black/35 px-[calc(var(--cw)*0.04px)] py-[calc(var(--cw)*0.015px)] text-[calc(var(--cw)*0.042px)] font-medium uppercase tracking-wider backdrop-blur-xs"
                    style={{
                      borderColor: `${card.accent}77`,
                      color: card.accent,
                    }}
                  >
                    {card.category}
                  </span>
                  <h3 className="card-title m-0 text-[calc(var(--cw)*0.092px)] font-semibold leading-[1.08] tracking-[-0.025em] text-white drop-shadow">
                    {card.title}
                  </h3>
                  <p className="card-subtitle m-0 text-[calc(var(--cw)*0.048px)] font-normal leading-[1.35] text-white/80">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Sky Panel with Floating Golden Pi Emblem */}
          <div ref={skyPanelRef} className="sky-panel">
            <div
              ref={skyPlateRef}
              className="sky-plate"
              style={{ backgroundImage: `url("${ASSETS.skyPlate}")` }}
            />
            <video
              ref={skyVideoRef}
              className="sky-video"
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
            />
            <div
              ref={skyCameraRef}
              className="sky-camera flex items-center justify-center"
              style={{ aspectRatio: '1 / 1' }}
              aria-hidden="true"
            >
              <img
                src={ASSETS.logoGolden}
                alt={SITE_CONFIG.brand.name}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="sky-words sky-words-tl">
              {SITE_CONFIG.sky.topLeft.map((w, idx) => (
                <span
                  key={w.text}
                  ref={el => {
                    skyWordRefs.current[idx] = el;
                  }}
                  className={`sw${w.grey ? ' is-grey' : ''}`}
                >
                  {w.text}
                  {idx < SITE_CONFIG.sky.topLeft.length - 1 ? '\u00A0' : ''}
                </span>
              ))}
            </div>

            <div className="sky-words sky-words-br">
              {SITE_CONFIG.sky.bottomRight.map((w, idx) => (
                <span
                  key={w.text}
                  ref={el => {
                    skyWordRefs.current[SITE_CONFIG.sky.topLeft.length + idx] = el;
                  }}
                  className={`sw${w.grey ? ' is-grey' : ''}`}
                >
                  {w.text}
                  {idx < SITE_CONFIG.sky.bottomRight.length - 1 ? '\u00A0' : ''}
                </span>
              ))}
            </div>
          </div>

          {/* Blackout */}
          <div
            ref={blackoutRef}
            className="blackout pointer-events-none absolute inset-0 z-[8] bg-[var(--dark)] opacity-0 will-change-[opacity]"
            aria-hidden="true"
          />
        </div>
      </section>

      {/* 3. About Story & Services */}
      <AboutAndServices
        aboutRef={aboutRef}
        servicesRef={servicesRef}
        onSelectService={svc => {
          setFormData(prev => ({ ...prev, service: svc }));
          handleJump('contact');
        }}
      />

      {/* 4. Manifesto Section */}
      <section id="manifesto" ref={manifestoRef} aria-label={`${SITE_CONFIG.brand.name} manifesto`}>
        <div className="manifesto-stage">
          <div ref={manifestoTrackRef} className="manifesto-track">
            <ManifestoItems />
          </div>
        </div>
      </section>

      {/* 5. Agency Overview, Services & Contact */}
      <section
        id="contact"
        ref={contactRef}
        className="relative z-10 border-t border-white/10 bg-[#12141B] px-4 py-16 text-white sm:px-6 md:px-12 md:py-24 lg:px-20"
      >
        <div className="mx-auto max-w-6xl space-y-14 md:space-y-20">
          {/* Stats Strip */}
          <div className="grid grid-cols-2 gap-6 border-b border-white/10 pb-10 sm:gap-8 md:grid-cols-4 md:pb-14">
            {SITE_CONFIG.stats.map(stat => (
              <div key={stat.label} className="min-w-0">
                <div className="text-3xl font-semibold tracking-tight text-[#EFCEBE] sm:text-4xl md:text-5xl">
                  {stat.value}
                </div>
                <div className="mt-1.5 text-xs text-[#8C8F9A] sm:mt-2 sm:text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* About + Services + Leadership */}
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 space-y-6 lg:col-span-5">
              <div className="inline-block max-w-full rounded-lg bg-white px-3.5 py-2 sm:px-4">
                <img
                  src={ASSETS.logoLandscape}
                  alt="Pi Strategies — Strategy. Intelligence. Impact."
                  className="h-8 w-auto max-w-full object-contain sm:h-10"
                />
              </div>
              <h2 className="text-2xl font-medium leading-tight tracking-tight sm:text-3xl md:text-4xl">
                Let&apos;s build something people can&apos;t{' '}
                <span className="text-[#DDAD95]">ignore.</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#8C8F9A] sm:text-base">
                {SITE_CONFIG.brand.description}
              </p>

              <div className="grid gap-4 pt-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
                <div className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-[#6E7180]">
                    Email
                  </span>
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    className="break-all text-base font-medium text-white hover:text-[#EFCEBE]"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </div>
                <div className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-[#6E7180]">
                    Phone / WhatsApp
                  </span>
                  <a
                    href={`tel:${SITE_CONFIG.contact.phone.replace(/[^+\d]/g, '')}`}
                    className="text-base font-medium text-white hover:text-[#EFCEBE]"
                  >
                    {SITE_CONFIG.contact.phone}
                  </a>
                </div>
                <div className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-[#6E7180]">
                    Website
                  </span>
                  <a
                    href={SITE_CONFIG.contact.website}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-base font-medium text-white hover:text-[#EFCEBE]"
                  >
                    {SITE_CONFIG.contact.websiteLabel}
                  </a>
                </div>
                <div className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-[#6E7180]">
                    Location
                  </span>
                  <span className="text-base font-medium text-white">
                    {SITE_CONFIG.contact.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-8 lg:col-span-7 lg:space-y-10">
              {/* Contact Form */}
              <form
                className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 md:grid-cols-2 md:p-8"
                onSubmit={handleBackendSubmit}
              >
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={e => setFormData(prev => ({ ...prev, website: e.target.value }))}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="md:col-span-2">
                  <h3 className="text-lg font-medium text-white">Start a Project</h3>
                  <p className="mt-1 text-sm text-[#8C8F9A]">
                    We typically respond within 24 hours.
                  </p>
                </div>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Your Name"
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-[#6E7180] focus:border-[#DDAD95] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Email Address"
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-[#6E7180] focus:border-[#DDAD95] focus:outline-none"
                />
                <select
                  value={formData.service}
                  onChange={e => setFormData(prev => ({ ...prev, service: e.target.value }))}
                  className="rounded-xl border border-white/10 bg-[#171922] px-4 py-3 text-sm text-white focus:border-[#DDAD95] focus:outline-none md:col-span-2"
                >
                  <option value="" disabled>
                    Select a service
                  </option>
                  {SITE_CONFIG.services.map(svc => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  required
                  value={formData.message}
                  onChange={e => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Tell us about your project, goals, and timeline..."
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-[#6E7180] focus:border-[#DDAD95] focus:outline-none md:col-span-2"
                />

                {formStatus === 'error' && formError ? (
                  <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200 md:col-span-2">
                    {formError}
                  </p>
                ) : null}

                {formStatus === 'sent' ? (
                  <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200 md:col-span-2">
                    Message sent to {SITE_CONFIG.contact.email}. Thank you — we&apos;ll reply within 24 hours!
                  </p>
                ) : null}

                <div className="flex flex-col gap-3 sm:flex-row md:col-span-2">
                  <button
                    type="submit"
                    disabled={formStatus === 'sending'}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-medium text-[#1F2430] transition hover:bg-[#EFCEBE] disabled:opacity-60"
                  >
                    <span>
                      {formStatus === 'sending' ? 'Sending...' : 'Send Message'}
                    </span>
                    <ArrowIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppOpen}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-6 py-3.5 text-sm font-medium text-white transition hover:border-[#DDAD95] hover:bg-white/[0.12]"
                  >
                    <span>Chat on WhatsApp</span>
                    <ArrowIcon className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Footer Bottom */}
          <footer className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#6E7180] sm:flex-row sm:items-center">
            <p>© 2025 {SITE_CONFIG.brand.name}. All rights reserved. {SITE_CONFIG.contact.location}.</p>
            <div className="flex flex-wrap gap-4">
              {SITE_CONFIG.services.slice(0, 4).map(svc => (
                <span key={svc}>{svc}</span>
              ))}
            </div>
          </footer>
        </div>
      </section>
    </>
  );
}
