import type { CSSProperties } from 'react';

export type JumpTarget = 'top' | 'process' | 'product' | 'manifesto' | 'contact';
export type CropBox = readonly [number, number, number, number];
export type SpriteKey = 'plane' | 'conch' | 'pearl' | 'capsule' | 'camera';

export interface NavItem {
  label: string;
  href: string;
  jump: JumpTarget;
}

export interface ProjectCardData {
  num: string;
  title: string;
  category: string;
  subtitle: string;
  gradient: string;
  accent: string;
  image?: string;
}

export type ManifestoEntry =
  | {
      type: 'intro';
      rows: Array<Array<{ text: string; muted?: boolean }>>;
      labels: Array<{
        text: string;
        bg: string;
        rot: number;
        style: CSSProperties;
      }>;
    }
  | { type: 'word'; text: string; muted?: boolean }
  | { type: 'label'; text: string; bg: string; rot: number; size: 'sm' | 'lg'; dot?: boolean }
  | {
      type: 'stack';
      items: Array<{ text: string; bg: string; rot: number; size: 'sm' | 'lg'; dot?: boolean }>;
    }
  | { type: 'object'; sprite: Exclude<SpriteKey, 'plane' | 'camera'>; widthEm: number; rot: number }
  | { type: 'logo'; src: string; widthEm: number; rot: number }
  | { type: 'sparkle' };

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const proxy = (file: string, width: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN + file)}&w=${width}&q=85`;

export const ASSETS = {
  logoMain: '/assets/logomain.png',
  logoGolden: '/assets/logo_golden.png',
  logoLandscape: '/assets/logo-landscape.png',
  skyPlate: proxy('hf_20261118_061434_a222c9d2-715b-44b7-873f-0548d1624211.png', 2400),
  skyVideo: `${CDN}hf_20261118_065029_a6ae2ebb-cd79-41fd-ae60-6b66fdda04ee.mp4`,
  stickersPlane: proxy('hf_20261118_061547_979f8673-f904-4102-90a0-6458bce33bc8.png', 1200),
  stickers: proxy('hf_20261118_061547_979f8673-f904-4102-90a0-6458bce33bc8.png', 700),
} as const;

export const SPRITE_CROPS: Record<SpriteKey, CropBox> = {
  plane: [0.594, 0.613, 0.891, 0.816],
  conch: [0.109, 0.121, 0.43, 0.422],
  pearl: [0.625, 0.152, 0.863, 0.395],
  capsule: [0.094, 0.656, 0.418, 0.793],
  camera: [0.148, 0.141, 0.879, 0.809],
};

export const SITE_CONFIG = {
  brand: {
    name: 'Pi Strategies',
    tagline: 'Strategy. Intelligence. Impact.',
    description:
      'Pi Strategies — A strategic branding and marketing agency that builds iconic brands, drives growth and delivers real impact. Kathmandu, Nepal.',
    url: 'https://intajkhan.com.np',
    homeAriaLabel: 'Pi Strategies home',
  },

  contact: {
    email: 'intaj3@gmail.com',
    phone: '+977-9803776816',
    website: 'https://intajkhan.com.np',
    websiteLabel: 'intajkhan.com.np',
    location: 'Kathmandu, Nepal',
    socials: [
      { label: 'LinkedIn', short: 'in', href: '#contact' },
      { label: 'Instagram', short: 'ig', href: '#contact' },
      { label: 'Facebook', short: 'fb', href: '#contact' },
      { label: 'YouTube', short: 'yt', href: '#contact' },
    ],
  },

  leadership: [
    {
      initials: 'IK',
      name: 'Intaj Khan',
      role: 'CEO & Co-Founder',
      bio: 'Strategist, marketer and entrepreneur leading Pi Strategies to build category-defining brands.',
      website: 'https://intajkhan.com.np',
    },
    {
      initials: 'PP',
      name: 'Prabhusha Parajuli',
      role: 'Co-Founder',
      bio: 'Creative force and brand architect bringing brands to life through design thinking and visual storytelling.',
      website: null,
    },
  ],

  stats: [
    { value: '30+', label: 'Brands Built' },
    { value: '95%', label: 'Client Retention' },
    { value: '12+', label: 'Industries Served' },
    { value: '4×', label: 'Average ROI' },
  ],

  services: [
    'Digital Marketing',
    'Branding & Identity',
    'Performance Marketing',
    'Content Creation',
    'Content Production',
    'Campaign Management',
    'Website Development',
  ],

  nav: {
    links: [
      { label: 'Home', href: '#top', jump: 'top' },
      { label: 'About', href: '#story', jump: 'process' },
      { label: 'Work', href: '#story', jump: 'process' },
      { label: 'Services', href: '#story', jump: 'product' },
      { label: 'Manifesto', href: '#manifesto', jump: 'manifesto' },
      { label: 'Contact', href: '#contact', jump: 'contact' },
    ] satisfies NavItem[],
    cta: {
      label: "Let's Talk",
      href: '#contact',
      jump: 'contact' as JumpTarget,
    },
  },

  hero: {
    headline: 'Pi Strategies',
  },

  process: {
    line1: [
      { type: 'word' as const, text: 'From', muted: true },
      { type: 'word' as const, text: 'strategy' },
      { type: 'chip' as const, url: ASSETS.logoGolden },
      { type: 'word' as const, text: 'to', muted: true },
      { type: 'word' as const, text: 'impact' },
    ],
    line2: [
      { type: 'word' as const, text: 'built' },
      { type: 'word' as const, text: 'through', muted: true },
      { type: 'word' as const, text: 'real' },
      { type: 'word' as const, text: 'process' },
    ],
    subline: 'Strategy-led. Creatively executed. Data-optimized.',
    cta: {
      label: 'Explore Our Work',
      href: '#contact',
      jump: 'contact' as JumpTarget,
    },
  },

  sky: {
    topLeft: [
      { text: 'Not', grey: true },
      { text: 'just', grey: true },
      { text: 'marketing', grey: false },
    ],
    bottomRight: [
      { text: 'Brands', grey: true },
      { text: 'people', grey: false },
      { text: "can't", grey: true },
      { text: 'ignore', grey: false },
    ],
  },

  cards: [
    {
      num: '01',
      title: 'Valley Xpress',
      category: 'Branding & Identity',
      subtitle: 'Bold food & hospitality identity built for speed and flavor.',
      gradient: 'linear-gradient(155deg, #1E222B 0%, #12141B 100%)',
      accent: '#C9A846',
      image: '/assets/cards/valley-xpress.jpg',
    },
    {
      num: '02',
      title: 'Flex Fitness',
      category: 'Branding & Campaign',
      subtitle: 'High-energy athletic positioning and launch campaign.',
      gradient: 'linear-gradient(155deg, #1A2329 0%, #101418 100%)',
      accent: '#7DA3BB',
      image: '/assets/cards/flex-fitness.jpg',
    },
    {
      num: '03',
      title: 'Super Comedy League',
      category: 'Campaign',
      subtitle: 'Nationwide entertainment campaign driving mass reach.',
      gradient: 'linear-gradient(155deg, #271E18 0%, #141110 100%)',
      accent: '#EFCEBE',
      image: '/assets/cards/super-comedy-league.jpg',
    },
    {
      num: '04',
      title: 'The Rapper',
      category: 'Brand Identity',
      subtitle: 'Distinctive visual identity for cultural storytelling.',
      gradient: 'linear-gradient(155deg, #1A1B27 0%, #111218 100%)',
      accent: '#B0AEC6',
      image: '/assets/cards/the-rapper.jpg',
    },
    {
      num: '05',
      title: 'Miss Universe Nepal 2025',
      category: 'Event Branding',
      subtitle: 'Winner announcement and national pageant campaign.',
      gradient: 'linear-gradient(155deg, #271B1E 0%, #151012 100%)',
      accent: '#DDAD95',
      image: '/assets/cards/miss-universe-winner.jpg',
    },
    {
      num: '06',
      title: 'Miss Universe Nepal',
      category: 'Grand Finale',
      subtitle: 'Iconic national event identity and broadcast presence.',
      gradient: 'linear-gradient(155deg, #1B2029 0%, #111319 100%)',
      accent: '#EBC9AE',
      image: '/assets/cards/miss-universe-finale.jpg',
    },
    {
      num: '07',
      title: 'Naulin Dairy',
      category: 'Branding & Packaging',
      subtitle: 'Fresh consumer packaging and retail shelf presence.',
      gradient: 'linear-gradient(155deg, #1B2529 0%, #101518 100%)',
      accent: '#BAD9E6',
      image: '/assets/cards/naulin-dairy.jpg',
    },
    {
      num: '08',
      title: 'Letstrack Nepal',
      category: 'Digital & Content',
      subtitle: 'Performance marketing and NADA Auto Show rollout.',
      gradient: 'linear-gradient(155deg, #1D212B 0%, #11131A 100%)',
      accent: '#7DA3BB',
      image: '/assets/cards/letstrack-nepal.jpg',
    },
    {
      num: '09',
      title: 'Raja Shivaji',
      category: 'Film Campaign',
      subtitle: 'Cinematic digital rollout and audience engagement.',
      gradient: 'linear-gradient(155deg, #241D2A 0%, #131016 100%)',
      accent: '#C9A846',
      image: '/assets/cards/raja-shivaji.jpg',
    },
    {
      num: '10',
      title: 'Discover & Strategize',
      category: 'Process 01–02',
      subtitle: 'Deep market research turned into an actionable roadmap.',
      gradient: 'linear-gradient(155deg, #23201B 0%, #131210 100%)',
      accent: '#EBC9AE',
      image: '/assets/cards/discover-strategize.jpg',
    },
    {
      num: '11',
      title: 'Create & Execute',
      category: 'Process 03–04',
      subtitle: 'Crafted design, content production, and agile launch.',
      gradient: 'linear-gradient(155deg, #1C2324 0%, #101415 100%)',
      accent: '#DDAD95',
      image: '/assets/cards/create-execute.jpg',
    },
    {
      num: '12',
      title: 'Grow & Scale',
      category: '4× Average ROI',
      subtitle: '30+ brands built with 95% client retention across 12+ industries.',
      gradient: 'linear-gradient(155deg, #262119 0%, #14120F 100%)',
      accent: '#C9A846',
      image: '/assets/cards/grow-scale.jpg',
    },
  ] satisfies ProjectCardData[],

  pixelPalette: {
    k: '#1F2430',
    b: '#7DA3BB',
    w: '#FFFFFF',
    p: '#DDAD95',
  } as Record<string, string>,

  pixelIcons: [
    [
      '........k',
      '......kkb',
      '....kkwkb',
      '..kkwwkb.',
      'kkwwwkbb.',
      '..kkkbb..',
      '....kb...',
      '....k....',
      '.........',
    ],
    [
      '...kkk...',
      '..kbwbk..',
      '.kbwbwbk.',
      'kbwbwbwbk',
      'kwbwbwbwk',
      '.kbwbwbk.',
      '..kbbbk..',
      '...kkk...',
      '.........',
    ],
    [
      '....k....',
      '....kb...',
      '....kbb..',
      '...wkbbb.',
      '..wwkbbb.',
      '....k....',
      'kkkkkkkkk',
      '.kpppppk.',
      '..kkkkk..',
    ],
    [
      '...kkk...',
      '..kbbbk..',
      '...kwk...',
      '...kbk...',
      '...kwk...',
      '...kbk...',
      '..kwwwk..',
      '..kbbbk..',
      '.kkkkkkk.',
    ],
    [
      '.........',
      '...kkk..k',
      '..kbbbkkk',
      '.kbwbbbbk',
      'kbbbbbkkk',
      '.kbbbbk.k',
      '..kkkk...',
      '.........',
      '.........',
    ],
    [
      '.........',
      '...kkk...',
      '..kbbbk..',
      '.kbwwbbk.',
      'kbw..kbbk',
      'kb....kbk',
      'bbbbbbbbb',
      'kkkkkkkkk',
      '.........',
    ],
    [
      '....p....',
      '.p..k..p.',
      '...kpk...',
      '..kpppk..',
      'pkpppppkp',
      '..kpppk..',
      '...kpk...',
      '.p..k..p.',
      '....p....',
    ],
  ] as const,

  manifesto: [
    {
      type: 'intro',
      rows: [
        [
          { text: 'Strategy', muted: true },
          { text: 'is' },
          { text: 'our' },
          { text: 'foundation.' },
        ],
        [
          { text: 'Impact' },
          { text: 'is' },
          { text: 'our', muted: true },
          { text: 'promise.', muted: true },
        ],
      ],
      labels: [
        { text: 'Kathmandu, Nepal', bg: '#EFCEBE', rot: -6, style: { top: '-1.35em', left: '0' } },
        { text: '30+ brands built', bg: '#EBC9AE', rot: -4, style: { top: '-1.45em', left: '11em' } },
        { text: '95% retention', bg: '#BAD9E6', rot: 4, style: { bottom: '-1.35em', left: '0.6em' } },
      ],
    },
    { type: 'logo', src: ASSETS.logoGolden, widthEm: 1.15, rot: -8 },
    { type: 'word', text: 'π', muted: true },
    {
      type: 'stack',
      items: [
        { text: 'infinite', bg: '#DDAD95', rot: -8, size: 'lg', dot: true },
        { text: 'possibilities', bg: '#B0AEC6', rot: 6, size: 'sm' },
      ],
    },
    { type: 'word', text: 'for', muted: true },
    { type: 'word', text: 'ambitious' },
    { type: 'word', text: 'brands.' },
    { type: 'sparkle' },
    { type: 'object', sprite: 'pearl', widthEm: 0.8, rot: 0 },
    { type: 'word', text: 'Led' },
    { type: 'word', text: 'by' },
    { type: 'word', text: 'Intaj', muted: true },
    { type: 'word', text: 'Khan', muted: true },
    { type: 'word', text: '&', muted: true },
    { type: 'word', text: 'Prabhusha', muted: true },
    { type: 'word', text: 'Parajuli', muted: true },
    { type: 'label', text: 'branding', bg: '#EFCEBE', rot: -8, size: 'lg' },
    { type: 'object', sprite: 'conch', widthEm: 1.05, rot: 10 },
    { type: 'label', text: '4× ROI', bg: '#B0AEC6', rot: 3, size: 'lg' },
    { type: 'word', text: 'across', muted: true },
    { type: 'label', text: 'digital', bg: '#BAD9E6', rot: -10, size: 'lg' },
    { type: 'object', sprite: 'capsule', widthEm: 1.05, rot: -8 },
    { type: 'word', text: 'campaigns,' },
    { type: 'word', text: 'content' },
    { type: 'word', text: 'production,' },
    { type: 'word', text: 'performance' },
    { type: 'word', text: 'marketing,' },
    { type: 'word', text: 'and', muted: true },
    { type: 'word', text: 'web' },
    { type: 'word', text: 'experiences' },
    { type: 'word', text: 'that', muted: true },
    { type: 'word', text: 'people', muted: true },
    { type: 'word', text: "can't", muted: true },
    { type: 'word', text: 'ignore.' },
  ] as ManifestoEntry[],
};
