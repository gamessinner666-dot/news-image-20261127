// Pure-pictorial archival broadsheet generator (v3) for Friday 27 November 2026.
// Builds a strict 1024x1024 HTML+SVG editorial front page (39 high-impact stories,
// 9 regions, 18 fields, 13 native-ratio museum-print vector scenes), asserts all data,
// epistemic, and geometric invariants, and renders lossless entry.png + 300px preview.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type RegionCode = 'EU' | 'EA' | 'AF' | 'ME' | 'SA' | 'NA' | 'LA' | 'OC' | 'GL';
type Epistemic = 'OFFICIAL' | 'CONFIRMED' | 'REPORTED' | 'CLAIM';
type Tier = 'hero' | 'medium' | 'brief';

interface Story {
  id: number;
  tier: Tier;
  region: RegionCode;
  field: string;
  location: string;
  epistemic: Epistemic;
  headline: string;
  summary: string;
  why?: string;
  lon?: number;
  lat?: number;
  pinOffset?: [number, number];
  chipLabel?: string;
}

const REGIONS: Record<RegionCode, { name: string; color: string; minW: number }> = {
  EU: { name: 'Europe', color: '#1D4ED8', minW: 76 },
  EA: { name: 'East & SE Asia', color: '#B45309', minW: 72 },
  AF: { name: 'Africa', color: '#15803D', minW: 66 },
  ME: { name: 'Middle East', color: '#B91C1C', minW: 64 },
  SA: { name: 'South Asia', color: '#C2410C', minW: 62 },
  NA: { name: 'N. America', color: '#0F766E', minW: 60 },
  LA: { name: 'Lat. America', color: '#7E22CE', minW: 60 },
  OC: { name: 'Oceania', color: '#0369A1', minW: 60 },
  GL: { name: 'Global & Space', color: '#334155', minW: 58 },
};

const REGION_ORDER: RegionCode[] = ['EU', 'EA', 'AF', 'ME', 'SA', 'NA', 'LA', 'OC', 'GL'];

const STORIES: Story[] = [
  // TOP 3 HERO LEADS (#1-#3) — LOCKED 3-LINE SUMMARIES & 1-LINE WHY IT MATTERS
  {
    id: 1,
    tier: 'hero',
    region: 'EU',
    field: 'Conflict',
    location: 'KYIV',
    epistemic: 'CONFIRMED',
    headline: 'Russia fires 155 drones at Ukraine; Zelenskyy faults U.S. stance',
    summary:
      'Ukraine says air defenses downed or jammed 110 drones overnight across five regions as Zelenskyy tells the BBC U.S. posture and aid delays cost lives (AP · BBC).',
    why: 'Overnight drone waves collide with widening Kyiv–Washington strain.',
    lon: 30.52,
    lat: 50.45,
    pinOffset: [6, -2],
  },
  {
    id: 2,
    tier: 'hero',
    region: 'NA',
    field: 'Cyber',
    location: 'WASHINGTON',
    epistemic: 'REPORTED',
    headline: 'Hackers breach U.S. Air Force flagship Cloud One platform',
    summary:
      'Intruders exploited a control-plane flaw in the hub backing radar feeds and munitions tracking; Cyber Command probes as updates pause (Reuters).',
    why: 'Exposes shared cloud risk inside core U.S. military defense logistics.',
    lon: -77.04,
    lat: 38.9,
  },
  {
    id: 3,
    tier: 'hero',
    region: 'EA',
    field: 'Markets',
    location: 'BEIJING',
    epistemic: 'OFFICIAL',
    headline: 'China deploys state funds to lift stocks; Shanghai jumps 3.7%',
    summary:
      'Premier Li Qiang’s cabinet elevates Central Huijin as a stabilization fund and urges buybacks; Shanghai closes up 3.73% at 3,606.49 (State Council · Reuters).',
    why: 'Rare cabinet intervention aims to steady stocks near 16-month lows.',
    lon: 116.4,
    lat: 39.9,
    pinOffset: [-4, -3],
  },

  // 10 MEDIUM ILLUSTRATED CARDS (#4-#13) — LOCKED 3-LINE SUMMARIES, ALL 9 REGIONS
  {
    id: 4,
    tier: 'medium',
    region: 'OC',
    field: 'Politics',
    location: 'WELLINGTON',
    epistemic: 'OFFICIAL',
    headline: 'NZ final tally leaves coalition 1 seat short of majority',
    summary: 'Special votes leave ruling bloc at 65 of 130 seats (incl. overhang); Opportunity Party holds balance (AP · BBC).',
    lon: 174.78,
    lat: -41.29,
    pinOffset: [-6, 0],
  },
  {
    id: 5,
    tier: 'medium',
    region: 'EU',
    field: 'Aviation',
    location: 'OSLO',
    epistemic: 'OFFICIAL',
    headline: 'Norse Atlantic files bankruptcy after fuel spike & lease loss',
    summary: 'Norwegian arm enters bankruptcy after lessors move to end all 12 Dreamliner leases (Reuters · Guardian).',
    lon: 10.75,
    lat: 59.91,
    pinOffset: [0, -5],
  },
  {
    id: 6,
    tier: 'medium',
    region: 'GL',
    field: 'Humanitarian',
    location: 'GLOBAL',
    epistemic: 'OFFICIAL',
    headline: 'UN FAO & WFP warn acute hunger will worsen in 16 hotspots',
    summary: 'Dec–May outlook flags Sudan, S. Sudan, Somalia, N. Nigeria & Yemen amid war and aid cuts (UN · Reuters).',
    chipLabel: '#6 UN Hunger (16)',
  },
  {
    id: 7,
    tier: 'medium',
    region: 'AF',
    field: 'Health',
    location: 'KAMPALA',
    epistemic: 'OFFICIAL',
    headline: 'Uganda starts Africa’s first mRNA Ebola vaccine trial',
    summary: 'Moderna & CEPI study tests Bundibugyo shot in adults and children near outbreak (Reuters · CEPI).',
    lon: 32.58,
    lat: 0.35,
  },
  {
    id: 8,
    tier: 'medium',
    region: 'ME',
    field: 'Diplomacy',
    location: 'BEIRUT',
    epistemic: 'CONFIRMED',
    headline: 'Lebanon PM says France drafting UN plan to retain UNIFIL',
    summary: 'Nawaf Salam tells AP proposal keeps UN peacekeepers monitoring & demining past Dec (AP · WashPost).',
    lon: 35.5,
    lat: 33.89,
    pinOffset: [-2, 3],
  },
  {
    id: 9,
    tier: 'medium',
    region: 'GL',
    field: 'Space',
    location: 'DEEP SPACE',
    epistemic: 'OFFICIAL',
    headline: 'ESA confirms BepiColombo safe in 75-hr Mercury orbit',
    summary: 'Briefing confirms craft is stable after thruster glitch left wider orbit than planned 58-hr path (ESA · CNN).',
    chipLabel: '#9 BepiColombo',
  },
  {
    id: 10,
    tier: 'medium',
    region: 'EU',
    field: 'Politics',
    location: 'BRUSSELS',
    epistemic: 'CONFIRMED',
    headline: 'Special EU Council deadlocks on budget & Ukraine aid',
    summary: 'Summit ends without deal on EU budget and 2027 Ukraine aid; talks move to Dec (EU Council · Guardian).',
    lon: 4.35,
    lat: 50.85,
    pinOffset: [-9, 4],
  },
  {
    id: 11,
    tier: 'medium',
    region: 'SA',
    field: 'Defense',
    location: 'ISLAMABAD',
    epistemic: 'CONFIRMED',
    headline: 'Pakistan, Saudi & Türkiye convene Mecca pact talks',
    summary: 'Ministers and military chiefs meet to activate trilateral collective defense amid Gulf tensions (AP · AJ).',
    lon: 73.05,
    lat: 33.68,
  },
  {
    id: 12,
    tier: 'medium',
    region: 'LA',
    field: 'Labor',
    location: 'LIMA',
    epistemic: 'OFFICIAL',
    headline: '15 LatAm & Caribbean nations wrap ILO living-wage talks',
    summary: 'Four-day Lima forum agrees regional roadmap to operationalize living wages and curb informal work (ILO).',
    lon: -77.04,
    lat: -12.05,
  },
  {
    id: 13,
    tier: 'medium',
    region: 'EA',
    field: 'Sports',
    location: 'TOKYO',
    epistemic: 'OFFICIAL',
    headline: 'Ilia Malinin sets 114.81 short-program world record',
    summary: 'U.S. skater surpasses Nathan Chen’s 113.97 Beijing 2022 record at Tokyo’s NHK Trophy (AP · Kyodo).',
    lon: 139.69,
    lat: 35.69,
    pinOffset: [6, 3],
  },

  // 26 SINGLE-STORY DIGEST BRIEFS (#14-#39, 13 Left + 13 Right — ZERO FILLER)
  {
    id: 14,
    tier: 'brief',
    region: 'EU',
    field: 'Economy',
    location: 'Berlin',
    epistemic: 'OFFICIAL',
    headline: 'German jobless climbs by 9,000 to 3.025M as rate holds steady at 6.4%',
    summary: '',
    lon: 13.4,
    lat: 52.52,
  },
  {
    id: 15,
    tier: 'brief',
    region: 'EU',
    field: 'Economy',
    location: 'Paris',
    epistemic: 'OFFICIAL',
    headline: 'INSEE flash Nov CPI eases to 2.9% (HICP 3.2%) from 3.4% in October',
    summary: '',
    lon: 2.35,
    lat: 48.86,
  },
  {
    id: 16,
    tier: 'brief',
    region: 'EU',
    field: 'Defense',
    location: 'London',
    epistemic: 'OFFICIAL',
    headline: 'IISS report warns Russian sabotage across Europe rose 16% over 12 months',
    summary: '',
    lon: -0.12,
    lat: 51.51,
  },
  {
    id: 17,
    tier: 'brief',
    region: 'EU',
    field: 'Economy',
    location: 'Frankfurt',
    epistemic: 'OFFICIAL',
    headline: 'ECB consumer survey shows 12-month inflation expectations jump to 3.5%',
    summary: '',
    lon: 8.68,
    lat: 50.11,
  },
  {
    id: 18,
    tier: 'brief',
    region: 'EU',
    field: 'Diplomacy',
    location: 'Sofia',
    epistemic: 'CONFIRMED',
    headline: 'Bulgaria holds up EU’s 22nd Russia sanctions package seeking concessions',
    summary: '',
    lon: 23.32,
    lat: 42.7,
  },
  {
    id: 19,
    tier: 'brief',
    region: 'EA',
    field: 'Defense',
    location: 'Pyongyang',
    epistemic: 'OFFICIAL',
    headline: 'Kim Jong Un inspects uranium centrifuges, urges faster nuclear output',
    summary: '',
    lon: 125.76,
    lat: 39.04,
  },
  {
    id: 20,
    tier: 'brief',
    region: 'EA',
    field: 'Tech',
    location: 'Tokyo',
    epistemic: 'OFFICIAL',
    headline: 'Japan Defense Ministry adopts AI Vision requiring ultimate human command',
    summary: '',
    lon: 136.9,
    lat: 35.18,
  },
  {
    id: 21,
    tier: 'brief',
    region: 'EA',
    field: 'Diplomacy',
    location: 'Seoul',
    epistemic: 'CONFIRMED',
    headline: 'South Korea repatriates 6 drifted N. Korean fishermen; 7th stays in South',
    summary: '',
    lon: 126.98,
    lat: 37.57,
  },
  {
    id: 22,
    tier: 'brief',
    region: 'EA',
    field: 'Cyber',
    location: 'Taipei',
    epistemic: 'CONFIRMED',
    headline: 'Taiwan flags Beijing AI disinformation campaigns before 22-district polls',
    summary: '',
    lon: 121.56,
    lat: 25.03,
  },
  {
    id: 23,
    tier: 'brief',
    region: 'EA',
    field: 'Energy',
    location: 'Jakarta',
    epistemic: 'REPORTED',
    headline: 'Indonesia weighs first subsidized fuel hike in 5 years for early 2027',
    summary: '',
    lon: 106.85,
    lat: -6.21,
  },
  {
    id: 24,
    tier: 'brief',
    region: 'ME',
    field: 'Conflict',
    location: 'Gaza City',
    epistemic: 'CONFIRMED',
    headline: 'Israeli airstrikes hit residential blocks despite mediator ceasefire calls',
    summary: '',
    lon: 34.47,
    lat: 31.5,
  },
  {
    id: 25,
    tier: 'brief',
    region: 'ME',
    field: 'Diplomacy',
    location: 'Paris',
    epistemic: 'CONFIRMED',
    headline: 'Saudi FM presses G7 partners for coalition to restore Hormuz shipping',
    summary: '',
    lon: 46.68,
    lat: 24.71,
  },
  {
    id: 26,
    tier: 'brief',
    region: 'ME',
    field: 'Conflict',
    location: 'Taiz',
    epistemic: 'CLAIM',
    headline: 'Houthi media say Saudi-led coalition airstrikes in Yemen killed 11',
    summary: '',
    lon: 44.02,
    lat: 13.58,
  },
  {
    id: 27,
    tier: 'brief',
    region: 'AF',
    field: 'Aviation',
    location: 'Nairobi',
    epistemic: 'REPORTED',
    headline: 'Kenya Airways seeks $1.5B via strategic investor by mid-2027',
    summary: '',
    lon: 36.82,
    lat: -1.29,
  },
  {
    id: 28,
    tier: 'brief',
    region: 'AF',
    field: 'Politics',
    location: 'Juba',
    epistemic: 'OFFICIAL',
    headline: 'South Sudan lifts state of emergency in 4 states ahead of Feb 2027 vote',
    summary: '',
    lon: 31.58,
    lat: 4.86,
  },
  {
    id: 29,
    tier: 'brief',
    region: 'AF',
    field: 'Politics',
    location: 'Dakar',
    epistemic: 'CONFIRMED',
    headline: 'Senegal parliament denounces Pres. Faye budget move, risking $2.2B IMF deal',
    summary: '',
    lon: -17.44,
    lat: 14.72,
  },
  {
    id: 30,
    tier: 'brief',
    region: 'AF',
    field: 'Conflict',
    location: 'Khartoum',
    epistemic: 'CONFIRMED',
    headline: 'Sudan rejects Ethiopia’s AU-backed intra-Sudanese dialogue offer',
    summary: '',
    lon: 32.56,
    lat: 15.5,
  },
  {
    id: 31,
    tier: 'brief',
    region: 'SA',
    field: 'Economy',
    location: 'Mumbai',
    epistemic: 'OFFICIAL',
    headline: 'India’s RBI cuts daily CRR bank floor from 99% to 90% from Dec 1',
    summary: '',
    lon: 72.88,
    lat: 19.08,
  },
  {
    id: 32,
    tier: 'brief',
    region: 'SA',
    field: 'Justice',
    location: 'New Delhi',
    epistemic: 'OFFICIAL',
    headline: 'Supreme Court requires judicial member on PMLA attachment benches',
    summary: '',
    lon: 77.21,
    lat: 28.61,
  },
  {
    id: 33,
    tier: 'brief',
    region: 'SA',
    field: 'Trade',
    location: 'Dhaka',
    epistemic: 'REPORTED',
    headline: 'Fashion brands shift $254M in Nov orders from Bangladesh to India',
    summary: '',
    lon: 90.41,
    lat: 23.81,
  },
  {
    id: 34,
    tier: 'brief',
    region: 'NA',
    field: 'Markets',
    location: 'New York',
    epistemic: 'CONFIRMED',
    headline: 'Wall Street closes higher in Black Friday session; gold rebounds past $3,660',
    summary: '',
    lon: -74.01,
    lat: 40.71,
  },
  {
    id: 35,
    tier: 'brief',
    region: 'NA',
    field: 'Health',
    location: 'Ottawa',
    epistemic: 'OFFICIAL',
    headline: 'Canada extends Ebola travel curbs 90 days for DRC, Uganda & South Sudan',
    summary: '',
    lon: -75.7,
    lat: 45.42,
  },
  {
    id: 36,
    tier: 'brief',
    region: 'LA',
    field: 'Trade',
    location: 'Mexico City',
    epistemic: 'OFFICIAL',
    headline: 'INEGI reports Oct trade surplus narrowed to $298.2M on import surge',
    summary: '',
    lon: -99.13,
    lat: 19.43,
  },
  {
    id: 37,
    tier: 'brief',
    region: 'LA',
    field: 'Justice',
    location: 'Brasília',
    epistemic: 'OFFICIAL',
    headline: 'Regulator ANEEL fines 430+ power firms R$146M over nationwide blackout',
    summary: '',
    lon: -47.93,
    lat: -15.79,
  },
  {
    id: 38,
    tier: 'brief',
    region: 'OC',
    field: 'Energy',
    location: 'Canberra',
    epistemic: 'OFFICIAL',
    headline: 'Australia passes Domestic Gas Reservation Bill for up to 20% LNG from 2028',
    summary: '',
    lon: 149.13,
    lat: -35.28,
  },
  {
    id: 39,
    tier: 'brief',
    region: 'OC',
    field: 'Climate',
    location: 'Sydney',
    epistemic: 'OFFICIAL',
    headline: 'Australia opens 5 GW renewable tender under Capacity Investment Scheme',
    summary: '',
    lon: 151.21,
    lat: -33.87,
  },
];

// Equirectangular projection into map viewBox 0 0 314 190
const MAP_W = 314;
const MAP_H = 190;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon + 180) / 360) * MAP_W;
  const clampedLat = Math.max(-60, Math.min(80, lat));
  const y = ((80 - clampedLat) / 140) * MAP_H;
  return [x, y];
}

function assertInvariants(): {
  regionCounts: Record<RegionCode, number>;
  fieldCounts: Array<[string, number]>;
  pins: Array<{ story: Story; x: number; y: number }>;
  dots: Array<{ story: Story; x: number; y: number }>;
  globals: Story[];
} {
  const N = STORIES.length;
  if (N !== 39) throw new Error(`Expected 39 stories, got ${N}`);

  const seen = new Set<number>();
  for (let i = 0; i < N; i++) {
    const id = STORIES[i].id;
    if (id !== i + 1 || seen.has(id)) {
      throw new Error(`Story numbering broken at index ${i}: id=${id}`);
    }
    seen.add(id);
  }

  const regionCounts = Object.fromEntries(REGION_ORDER.map((r) => [r, 0])) as Record<RegionCode, number>;
  const fieldMap = new Map<string, number>();

  const pins: Array<{ story: Story; x: number; y: number }> = [];
  const dots: Array<{ story: Story; x: number; y: number }> = [];
  const globals: Story[] = [];

  for (const s of STORIES) {
    regionCounts[s.region] += 1;
    fieldMap.set(s.field, (fieldMap.get(s.field) ?? 0) + 1);

    if (s.tier !== 'brief' && s.epistemic === 'CONFIRMED') {
      if (!s.summary.includes('·')) {
        throw new Error(`Story #${s.id} is CONFIRMED (2+ wires) but lacks multi-source citation: ${s.summary}`);
      }
    }

    if (s.region === 'GL') {
      if (s.lon !== undefined || s.lat !== undefined) {
        throw new Error(`Global story #${s.id} should not have map coordinates`);
      }
      globals.push(s);
    } else {
      if (s.lon === undefined || s.lat === undefined) {
        throw new Error(`Terrestrial story #${s.id} missing coordinates`);
      }
      const [bx, by] = project(s.lon, s.lat);
      const [ox, oy] = s.pinOffset ?? [0, 0];
      const pt = { story: s, x: +(bx + ox).toFixed(1), y: +(by + oy).toFixed(1) };
      if (s.tier === 'hero' || s.tier === 'medium') {
        pins.push(pt);
      } else {
        dots.push(pt);
      }
    }
  }

  for (const r of REGION_ORDER) {
    if (regionCounts[r] < 1) throw new Error(`Region ${r} has 0 stories`);
  }

  const regionSum = REGION_ORDER.reduce((a, r) => a + regionCounts[r], 0);
  if (regionSum !== N) throw new Error(`Region sum ${regionSum} !== ${N}`);

  const fieldCounts = [...fieldMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (fieldCounts.length !== 18) {
    throw new Error(`Expected 18 fields, got ${fieldCounts.length}: ${fieldCounts.map((f) => f[0]).join(', ')}`);
  }
  const fieldSum = fieldCounts.reduce((a, [, c]) => a + c, 0);
  if (fieldSum !== N) throw new Error(`Field sum ${fieldSum} !== ${N}`);

  if (pins.length + dots.length + globals.length !== N) {
    throw new Error(`Map accounting mismatch: ${pins.length}+${dots.length}+${globals.length} !== ${N}`);
  }

  for (let i = 0; i < pins.length; i++) {
    for (let j = i + 1; j < pins.length; j++) {
      const dx = pins[i].x - pins[j].x;
      const dy = pins[i].y - pins[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < 13) {
        throw new Error(
          `Map pins #${pins[i].story.id} and #${pins[j].story.id} too close: ${dist.toFixed(1)}px`
        );
      }
    }
  }

  return { regionCounts, fieldCounts, pins, dots, globals };
}

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pinBadge(num: number, fill: string, r: number): string {
  const cx = r + 5;
  const cy = r + 5;
  const fs = r > 8 ? 9.8 : 8.4;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#FAF5EA" stroke-width="1.35"/>
    <text x="${cx}" y="${cy + fs * 0.36}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#FAF5EA">${num}</text>
  </g>`;
}

// 13 Native-Ratio Museum-Print Pure-Pictorial Archival Vector Scenes (zero distortion!)
function renderSceneSvg(story: Story): string {
  const col = REGIONS[story.region].color;
  switch (story.id) {
    case 1:
      // Hero #1 (320x104 native) — Kyiv: 155 drones overnight — sunlit-gold horizon glow behind indigo night, bold St. Sophia domes, vivid searchlights & crisp drone interceptions
      return `<svg viewBox="0 0 320 104" width="100%" height="104" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h1sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#101D2D"/>
            <stop offset="65%" stop-color="#1E354D"/>
            <stop offset="100%" stop-color="#4A453F"/>
          </linearGradient>
          <linearGradient id="h1beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#F2BD52" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#F2BD52" stop-opacity="0.03"/>
          </linearGradient>
          <radialGradient id="h1burst" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FAF5EA"/>
            <stop offset="42%" stop-color="#DCA03D"/>
            <stop offset="100%" stop-color="#C64732" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="320" height="104" fill="url(#h1sky)"/>
        <!-- Vivid golden searchlight beams -->
        <polygon points="46,90 128,4 162,4" fill="url(#h1beam)"/>
        <polygon points="164,90 222,4 260,4" fill="url(#h1beam)"/>
        <polygon points="104,90 48,6 76,6" fill="url(#h1beam)" opacity="0.65"/>
        <!-- Interceptor arcs & radiant bursts -->
        <path d="M50,86 Q106,36 174,25" fill="none" stroke="#F2BD52" stroke-width="2.2" stroke-dasharray="4.5 3"/>
        <circle cx="174" cy="25" r="14" fill="url(#h1burst)"/>
        <circle cx="174" cy="25" r="4.5" fill="#C64732" stroke="#FAF5EA" stroke-width="1"/>
        <path d="M132,86 Q178,52 232,40" fill="none" stroke="#6EC4BC" stroke-width="1.8" stroke-dasharray="3.5 2.5"/>
        <circle cx="232" cy="40" r="10" fill="url(#h1burst)"/>
        <circle cx="232" cy="40" r="3.4" fill="#C64732" stroke="#FAF5EA" stroke-width="0.9"/>
        <!-- Crisp high-contrast delta-wing Shahed drone wave -->
        <g fill="#EEF4F8" stroke="#101D2D" stroke-width="0.7">
          <polygon points="246,16 274,10 266,20 272,25"/>
          <polygon points="274,31 300,26 292,35 298,40"/>
          <polygon points="210,14 232,10 226,17 231,21" opacity="0.92"/>
          <polygon points="256,48 278,44 272,51 277,55" opacity="0.88"/>
          <polygon points="196,40 214,36 209,43 213,46" opacity="0.8"/>
          <polygon points="288,14 307,11 302,17 306,20" opacity="0.85"/>
        </g>
        <!-- Kyiv skyline, gleaming golden St. Sophia domes & power pylon -->
        <rect x="0" y="86" width="320" height="18" fill="#0C1520"/>
        <g fill="#182A3D" stroke="#2D465E" stroke-width="0.6">
          <rect x="12" y="69" width="24" height="17"/>
          <rect x="40" y="63" width="20" height="23"/>
          <rect x="116" y="71" width="28" height="15"/>
          <rect x="150" y="65" width="22" height="21"/>
          <rect x="242" y="69" width="26" height="17"/>
          <rect x="276" y="73" width="32" height="13"/>
        </g>
        <!-- St. Sophia Cathedral with radiant gold domes -->
        <g transform="translate(65,48)">
          <rect x="4" y="19" width="42" height="19" fill="#274159" stroke="#DCA03D" stroke-width="0.6"/>
          <path d="M13,19 Q25,2 37,19 Z" fill="#F2BD52" stroke="#101D2D" stroke-width="0.7"/>
          <path d="M4,21 Q9.5,10 15,21 Z" fill="#DCA03D" stroke="#101D2D" stroke-width="0.6"/>
          <path d="M35,21 Q40.5,10 46,21 Z" fill="#DCA03D" stroke="#101D2D" stroke-width="0.6"/>
          <line x1="25" y1="3" x2="25" y2="9" stroke="#FAF5EA" stroke-width="1.3"/>
        </g>
        <!-- Transmission pylon -->
        <g stroke="#90ABC0" stroke-width="1.4" fill="none" transform="translate(200,54)">
          <polyline points="0,32 10,0 20,32"/>
          <line x1="2" y1="12" x2="18" y2="12"/>
          <line x1="-2" y1="20" x2="22" y2="20"/>
        </g>
        ${pinBadge(1, col, 9)}
      </svg>`;

    case 2:
      // Hero #2 (320x104 native) — Washington: Air Force Cloud One breach
      return `<svg viewBox="0 0 320 104" width="100%" height="104" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h2bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#152838"/>
            <stop offset="100%" stop-color="#284A60"/>
          </linearGradient>
        </defs>
        <rect width="320" height="104" fill="url(#h2bg)"/>
        <!-- Radar sweep rings -->
        <circle cx="264" cy="86" r="28" fill="none" stroke="#488782" stroke-width="1" opacity="0.75"/>
        <circle cx="264" cy="86" r="50" fill="none" stroke="#488782" stroke-width="0.9" opacity="0.52"/>
        <circle cx="264" cy="86" r="72" fill="none" stroke="#488782" stroke-width="0.8" stroke-dasharray="4 4" opacity="0.4"/>
        <line x1="264" y1="86" x2="220" y2="26" stroke="#F2BD52" stroke-width="1.7" opacity="0.9"/>
        <!-- Cloud One architectural silhouette -->
        <path d="M96,75 L220,75 C235,75 244,66 244,54 C244,44 235,36 223,36 C219,21 205,12 188,12 C173,12 161,19 156,30 C151,27 144,26 137,28 C125,31 118,41 118,51 C104,51 96,59 96,75 Z" fill="#DDEAF1" stroke="#152838" stroke-width="1.4"/>
        <!-- Server racks inside cloud -->
        <g transform="translate(131,37)">
          <rect x="0" y="0" width="23" height="31" rx="2" fill="#183044"/>
          <rect x="29" y="-6" width="23" height="37" rx="2" fill="#183044"/>
          <rect x="58" y="2" width="23" height="29" rx="2" fill="#183044"/>
          <line x1="4" y1="7" x2="19" y2="7" stroke="#6EC4BC" stroke-width="1.8"/>
          <line x1="4" y1="14" x2="19" y2="14" stroke="#6EC4BC" stroke-width="1.8"/>
          <line x1="4" y1="21" x2="19" y2="21" stroke="#F2BD52" stroke-width="1.8"/>
          <line x1="33" y1="2" x2="48" y2="2" stroke="#D94B38" stroke-width="2.3"/>
          <line x1="33" y1="10" x2="48" y2="10" stroke="#D94B38" stroke-width="2.3"/>
          <line x1="33" y1="18" x2="48" y2="18" stroke="#6EC4BC" stroke-width="1.8"/>
          <line x1="62" y1="9" x2="77" y2="9" stroke="#6EC4BC" stroke-width="1.8"/>
          <line x1="62" y1="17" x2="77" y2="17" stroke="#6EC4BC" stroke-width="1.8"/>
        </g>
        <!-- Crimson intrusion breach fracture -->
        <polyline points="38,24 88,43 77,53 136,53 164,39 178,56" fill="none" stroke="#E04B36" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="178" cy="56" r="5.5" fill="#E04B36" stroke="#FAF5EA" stroke-width="1.4"/>
        <!-- Cyber Command lock shield -->
        <path d="M44,56 L64,49 L84,56 L84,73 C84,84 64,92 64,92 C64,92 44,84 44,73 Z" fill="#2E6B66" stroke="#FAF5EA" stroke-width="1.6"/>
        <rect x="57" y="66" width="14" height="11" rx="1.5" fill="#FAF5EA"/>
        <path d="M60,66 L60,62 A4,4 0 0 1 68,62 L68,66" fill="none" stroke="#FAF5EA" stroke-width="2"/>
        <!-- Radar dome & stealth jet -->
        <path d="M244,88 A20,20 0 0 1 284,88 Z" fill="#F4EBD7" stroke="#183044" stroke-width="1.3"/>
        <rect x="236" y="88" width="56" height="16" fill="#111821"/>
        <polygon points="274,22 299,17 289,26 301,30 285,30 280,36 277,28 265,26" fill="#FAF5EA" opacity="0.95"/>
        ${pinBadge(2, col, 9)}
      </svg>`;

    case 3:
      // Hero #3 (320x104 native) — Beijing: State Council stock rescue (Shanghai +3.73%)
      return `<svg viewBox="0 0 320 104" width="100%" height="104" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h3sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EED7B4"/>
            <stop offset="100%" stop-color="#FBF4E6"/>
          </linearGradient>
          <linearGradient id="h3area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C64732" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#C64732" stop-opacity="0.04"/>
          </linearGradient>
        </defs>
        <rect width="320" height="104" fill="url(#h3sky)"/>
        <!-- Subtle chart gridlines -->
        <line x1="16" y1="30" x2="306" y2="30" stroke="#D7C8AE" stroke-width="0.6"/>
        <line x1="16" y1="54" x2="306" y2="54" stroke="#D7C8AE" stroke-width="0.6"/>
        <!-- Pudong skyline silhouette -->
        <g fill="#1C3447" opacity="0.24">
          <rect x="20" y="54" width="14" height="35"/>
          <rect x="38" y="42" width="16" height="47"/>
          <line x1="72" y1="15" x2="72" y2="89" stroke="#1C3447" stroke-width="3.2"/>
          <circle cx="72" cy="34" r="5.8"/>
          <circle cx="72" cy="59" r="8.2"/>
          <polygon points="62,89 72,66 82,89"/>
          <polygon points="94,89 99,31 108,31 113,89"/>
          <path d="M122,89 L128,19 Q134,13 140,21 L144,89 Z"/>
          <rect x="152" y="48" width="18" height="41"/>
          <rect x="176" y="58" width="14" height="31"/>
        </g>
        <!-- Stabilization fund plinth -->
        <rect x="0" y="89" width="320" height="15" fill="#1C3447"/>
        <rect x="14" y="83" width="292" height="6" fill="#DCA03D"/>
        <!-- Surge curve & candlesticks -->
        <line x1="20" y1="74" x2="306" y2="74" stroke="#B6A88E" stroke-width="0.9" stroke-dasharray="3 3"/>
        <path d="M24,72 L56,74 L86,76 L116,78 L148,74 L174,64 L202,55 L232,41 L262,27 L296,17 L296,83 L24,83 Z" fill="url(#h3area)"/>
        <g stroke="#1C3447" stroke-width="1">
          <rect x="52" y="70" width="7" height="7" fill="#6E8292"/>
          <rect x="82" y="72" width="7" height="8" fill="#6E8292"/>
          <rect x="112" y="73" width="7" height="7" fill="#6E8292"/>
          <rect x="170" y="55" width="8" height="14" fill="#C64732"/>
          <rect x="198" y="45" width="8" height="16" fill="#C64732"/>
          <rect x="228" y="33" width="8" height="18" fill="#C64732"/>
          <rect x="258" y="20" width="9" height="19" fill="#DCA03D"/>
        </g>
        <polyline points="24,72 56,74 86,76 116,78 148,74 174,64 202,55 232,41 262,27 296,17" fill="none" stroke="#C64732" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="301,14 290,14 297,23" fill="#C64732"/>
        <text x="240" y="18" font-family="Georgia, serif" font-weight="700" font-size="12.2" fill="#991B1B">+3.73%</text>
        ${pinBadge(3, col, 9)}
      </svg>`;

    case 4:
      // Medium #4 (190x62 native) — Wellington: EXACT 58/7/65 of 130 hemicycle
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="62" fill="#F4EBD7"/>
        <path d="M45,57 A50,50 0 0 1 86.5,7.7" fill="none" stroke="#C64732" stroke-width="12.5"/>
        <path d="M86.5,7.7 A50,50 0 0 1 95,7" fill="none" stroke="#DCA03D" stroke-width="14.5"/>
        <path d="M95,7 A50,50 0 0 1 145,57" fill="none" stroke="#1C3447" stroke-width="12.5"/>
        <path d="M59,57 A36,36 0 0 1 88.9,21.5" fill="none" stroke="#C64732" stroke-width="7" opacity="0.72"/>
        <path d="M88.9,21.5 A36,36 0 0 1 95,21" fill="none" stroke="#DCA03D" stroke-width="8"/>
        <path d="M95,21 A36,36 0 0 1 131,57" fill="none" stroke="#0369A1" stroke-width="7" opacity="0.88"/>
        <line x1="95" y1="1" x2="95" y2="37" stroke="#14181F" stroke-width="1.3" stroke-dasharray="2.5 2"/>
        <text x="95" y="52" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="11.5" fill="#1C3447">65 / 130</text>
        ${pinBadge(4, col, 7.5)}
      </svg>`;

    case 5:
      // Medium #5 (190x62 native) — Oslo: Norse Atlantic bankruptcy
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m5sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#B8CEDE"/>
            <stop offset="100%" stop-color="#E9E0CE"/>
          </linearGradient>
        </defs>
        <rect width="190" height="62" fill="url(#m5sky)"/>
        <polygon points="0,45 38,22 78,38 122,18 190,43 190,47 0,47" fill="#92A9BA" opacity="0.55"/>
        <polygon points="114,24 122,18 131,24 125,25 122,22 118,25" fill="#FAF5EA" opacity="0.85"/>
        <path d="M6,47 L6,31 Q24,23 42,31 L42,47 Z" fill="#2F495C"/>
        <rect x="11" y="35" width="26" height="12" fill="#192E3E"/>
        <path d="M138,41 Q158,37 178,10" fill="none" stroke="#C64732" stroke-width="2.5" stroke-linecap="round"/>
        <polygon points="181,7 172,9 178,16" fill="#C64732"/>
        <path d="M170,22 C170,22 175,29 175,32 A5,5 0 1 1 165,32 C165,29 170,22 170,22 Z" fill="#DCA03D" stroke="#1C3447" stroke-width="1"/>
        <rect x="0" y="47" width="190" height="15" fill="#5A6873"/>
        <line x1="0" y1="47" x2="190" y2="47" stroke="#1C3447" stroke-width="1.2"/>
        <g transform="translate(46,24)">
          <polygon points="8,16 2,2 13,2 22,16" fill="#1C3447"/>
          <polygon points="5,5 11,5 16,14 10,14" fill="#C64732"/>
          <path d="M10,16 L88,16 Q102,16 108,21 Q100,24 86,24 L14,24 Z" fill="#FAF5EA" stroke="#1C3447" stroke-width="1.15"/>
          <line x1="20" y1="20" x2="92" y2="20" stroke="#1D4ED8" stroke-width="1.8"/>
          <polygon points="48,21 76,21 63,28 40,28" fill="#8AA0B0" stroke="#1C3447" stroke-width="0.9"/>
          <circle cx="88" cy="28" r="2.2" fill="#14181F"/>
          <circle cx="52" cy="28" r="2.2" fill="#14181F"/>
          <polygon points="82,30 86,30 84,26" fill="#C64732"/>
          <polygon points="90,30 94,30 92,26" fill="#C64732"/>
        </g>
        ${pinBadge(5, col, 7.5)}
      </svg>`;

    case 6:
      // Medium #6 (190x62 native) — Global: UN FAO & WFP 16 Hunger Hotspots
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m6sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E4C191"/>
            <stop offset="100%" stop-color="#F6EDDD"/>
          </linearGradient>
        </defs>
        <rect width="190" height="62" fill="url(#m6sky)"/>
        <path d="M0,45 Q95,28 190,45 L190,62 L0,62 Z" fill="#C49866"/>
        <path d="M0,52 Q95,39 190,52 L190,62 L0,62 Z" fill="#9B6E41"/>
        <path d="M62,40 L112,40 C109,54 99,58 87,58 C75,58 65,54 62,40 Z" fill="#1C3447"/>
        <ellipse cx="87" cy="40" rx="25" ry="3.8" fill="#3B596F"/>
        <g stroke="#1C3447" stroke-width="1.3" fill="#DCA03D">
          <path d="M138,57 Q140,36 156,20" fill="none"/>
          <ellipse cx="151" cy="25" rx="2.2" ry="4" transform="rotate(35 151 25)"/>
          <ellipse cx="157" cy="20" rx="2.2" ry="4" transform="rotate(42 157 20)"/>
          <ellipse cx="146" cy="31" rx="2.2" ry="4" transform="rotate(28 146 31)"/>
        </g>
        ${Array.from({ length: 16 }, (_, idx) => {
          const row = Math.floor(idx / 8);
          const colIdx = idx % 8;
          const cx = 36 + colIdx * 13;
          const cy = 13 + row * 11.5;
          return `<circle cx="${cx}" cy="${cy}" r="3.6" fill="#C64732" stroke="#FAF5EA" stroke-width="0.95"/>`;
        }).join('')}
        ${pinBadge(6, col, 7.5)}
      </svg>`;

    case 7:
      // Medium #7 (190x62 native) — Kampala: Uganda mRNA Ebola trial
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="62" fill="#DAE9E3"/>
        <circle cx="62" cy="32" r="21" fill="#376E6B" opacity="0.18" stroke="#376E6B" stroke-width="1.6" stroke-dasharray="4 2"/>
        <path d="M44,32 Q53,18 62,32 T80,32" fill="none" stroke="#15803D" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M44,32 Q53,46 62,32 T80,32" fill="none" stroke="#1C3447" stroke-width="1.8" stroke-linecap="round" opacity="0.82"/>
        <g transform="translate(106,31) rotate(-32)">
          <rect x="-18" y="-5.2" width="33" height="10.4" rx="2" fill="#FAF5EA" stroke="#1C3447" stroke-width="1.3"/>
          <rect x="-7" y="-3.8" width="18" height="7.6" fill="#15803D" opacity="0.72"/>
          <line x1="15" y1="0" x2="29" y2="0" stroke="#1C3447" stroke-width="1.6"/>
          <line x1="-27" y1="0" x2="-18" y2="0" stroke="#1C3447" stroke-width="2"/>
          <line x1="-27" y1="-6.2" x2="-27" y2="6.2" stroke="#1C3447" stroke-width="2"/>
        </g>
        <path d="M148,13 L164,9 L180,13 L180,31 C180,43 164,52 164,52 C164,52 148,43 148,31 Z" fill="#15803D" stroke="#FAF5EA" stroke-width="1.4"/>
        <rect x="161.5" y="20" width="5" height="17" fill="#FAF5EA"/>
        <rect x="155.5" y="26" width="17" height="5" fill="#FAF5EA"/>
        ${pinBadge(7, col, 7.5)}
      </svg>`;

    case 8:
      // Medium #8 (190x62 native) — Beirut: Lebanon UNIFIL proposal
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="62" fill="#DAE8F0"/>
        <path d="M0,45 Q48,26 96,39 T190,34 L190,62 L0,62 Z" fill="#C9BFA9"/>
        <path d="M0,53 Q62,41 120,49 T190,45 L190,62 L0,62 Z" fill="#9E947E"/>
        <g transform="translate(34,24)" fill="#2F5E4E">
          <rect x="6" y="15" width="3" height="11" fill="#5C4A38"/>
          <polygon points="7.5,0 0,7.5 15,7.5"/>
          <polygon points="7.5,5.5 -2,14 17,14"/>
          <polygon points="7.5,11 -3,19 18,19"/>
        </g>
        <line x1="12" y1="55" x2="178" y2="55" stroke="#1D4ED8" stroke-width="1.7" stroke-dasharray="5 3"/>
        <g transform="translate(86,13)">
          <path d="M0,23 C0,8 10,2 23,2 C36,2 46,8 46,23 L49,26 L-3,26 Z" fill="#2A75B3" stroke="#1C3447" stroke-width="1.3"/>
          <path d="M12,19 Q23,12 34,19" fill="none" stroke="#FAF5EA" stroke-width="1.4"/>
          <circle cx="23" cy="14" r="3.6" fill="none" stroke="#FAF5EA" stroke-width="1.2"/>
        </g>
        <rect x="150" y="18" width="18" height="12" fill="#FAF5EA" stroke="#1C3447" stroke-width="1.2"/>
        <rect x="153" y="21" width="12" height="4" fill="#1C3447"/>
        <line x1="154" y1="30" x2="152" y2="49" stroke="#1C3447" stroke-width="1.6"/>
        <line x1="164" y1="30" x2="166" y2="49" stroke="#1C3447" stroke-width="1.6"/>
        ${pinBadge(8, col, 7.5)}
      </svg>`;

    case 9:
      // Medium #9 (190x62 native) — Deep Space: BepiColombo 75h Mercury orbit
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="62" fill="#121D2C"/>
        <circle cx="38" cy="11" r="0.9" fill="#FAF5EA"/><circle cx="72" cy="7" r="1.1" fill="#F2BD52"/>
        <circle cx="164" cy="11" r="0.9" fill="#FAF5EA"/><circle cx="176" cy="48" r="1" fill="#FAF5EA"/>
        <circle cx="24" cy="48" r="0.8" fill="#FAF5EA"/>
        <ellipse cx="98" cy="31" rx="44" ry="16" fill="none" stroke="#6E8799" stroke-width="1" stroke-dasharray="3 3"/>
        <ellipse cx="104" cy="31" rx="68" ry="24" fill="none" stroke="#F2BD52" stroke-width="1.75"/>
        <circle cx="88" cy="31" r="14.5" fill="#CCA981" stroke="#FAF5EA" stroke-width="0.65"/>
        <path d="M88,16.5 A14.5,14.5 0 0 1 88,45.5 A9,14.5 0 0 0 88,16.5 Z" fill="#364454" opacity="0.72"/>
        <circle cx="82" cy="27" r="2.3" fill="#9E7E5B"/><circle cx="90" cy="36" r="1.9" fill="#7D6246"/>
        <g transform="translate(154,18) rotate(-18)">
          <rect x="-12" y="-2" width="10" height="4" fill="#2A75B3" stroke="#FAF5EA" stroke-width="0.65"/>
          <rect x="6" y="-2" width="10" height="4" fill="#2A75B3" stroke="#FAF5EA" stroke-width="0.65"/>
          <rect x="-2" y="-3.5" width="8" height="7" fill="#F2BD52" stroke="#FAF5EA" stroke-width="0.7"/>
        </g>
        <text x="166" y="56" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="10" fill="#F2BD52">75h</text>
        ${pinBadge(9, col, 7.5)}
      </svg>`;

    case 10:
      // Medium #10 (190x62 native) — Brussels: Special EU Council deadlocked on budget & Ukraine aid
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m10bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#172F52"/>
            <stop offset="100%" stop-color="#22426E"/>
          </linearGradient>
        </defs>
        <rect width="190" height="62" fill="url(#m10bg)"/>
        ${Array.from({ length: 12 }, (_, idx) => {
          const ang = (idx * Math.PI * 2) / 12 - Math.PI / 2;
          const cx = 95 + Math.cos(ang) * 23;
          const cy = 30 + Math.sin(ang) * 23;
          return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.8" fill="#FACC15" opacity="0.92"/>`;
        }).join('')}
        <rect x="26" y="23" width="56" height="16" rx="2" fill="#DDEAF1" stroke="#FAF5EA" stroke-width="1"/>
        <rect x="108" y="23" width="56" height="16" rx="2" fill="#C64732" stroke="#FAF5EA" stroke-width="1"/>
        <line x1="38" y1="31" x2="74" y2="31" stroke="#183044" stroke-width="2.3"/>
        <polygon points="78,31 71,27 71,35" fill="#183044"/>
        <line x1="152" y1="31" x2="116" y2="31" stroke="#FAF5EA" stroke-width="2.3"/>
        <polygon points="112,31 119,27 119,35" fill="#FAF5EA"/>
        <line x1="95" y1="13" x2="95" y2="48" stroke="#FACC15" stroke-width="2.4" stroke-dasharray="4 3"/>
        <rect x="0" y="53" width="190" height="9" fill="#102138"/>
        ${pinBadge(10, col, 7.5)}
      </svg>`;

    case 11:
      // Medium #11 (190x62 native) — Islamabad: Mecca defense pact talks
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="62" fill="#EFE6D5"/>
        <path d="M40,45 Q95,5 150,45" fill="none" stroke="#376E6B" stroke-width="2.2" stroke-dasharray="4 2"/>
        <path d="M40,45 Q95,20 150,45" fill="none" stroke="#DCA03D" stroke-width="1.9"/>
        <!-- Islamabad Faisal Mosque -->
        <g transform="translate(22,30)" fill="#1C3447">
          <polygon points="18,4 0,24 36,24"/>
          <rect x="2" y="2" width="2.2" height="22"/><rect x="31.8" y="2" width="2.2" height="22"/>
        </g>
        <!-- Riyadh Kingdom Centre subtle silhouette behind shield -->
        <path d="M89,54 L91,18 L99,18 L101,54 Z" fill="#9E947E" opacity="0.45"/>
        <!-- Trilateral Defense Shield -->
        <path d="M83,14 L95,10 L107,14 L107,29 C107,38 95,45 95,45 C95,45 83,38 83,29 Z" fill="#C2410C" stroke="#FAF5EA" stroke-width="1.5"/>
        <polygon points="95,19 97.2,24.5 103,24.5 98.4,28 100,33.5 95,30 90,33.5 91.6,28 87,24.5 92.8,24.5" fill="#FAF5EA"/>
        <!-- Istanbul Blue Mosque domes -->
        <g transform="translate(132,26)" fill="#1C3447">
          <path d="M8,28 L8,18 Q20,5 32,18 L32,28 Z"/>
          <rect x="4" y="5" width="2.5" height="23"/><rect x="33.5" y="5" width="2.5" height="23"/>
        </g>
        <rect x="0" y="54" width="190" height="8" fill="#376E6B"/>
        ${pinBadge(11, col, 7.5)}
      </svg>`;

    case 12:
      // Medium #12 (190x62 native) — Lima: ILO 15-nation living-wage talks
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m12bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E9DCF0"/>
            <stop offset="100%" stop-color="#F7F1E7"/>
          </linearGradient>
        </defs>
        <rect width="190" height="62" fill="url(#m12bg)"/>
        <polygon points="0,53 32,32 62,45 96,26 134,43 168,30 190,44 190,62 0,62" fill="#C4B5D2" opacity="0.58"/>
        <rect x="81" y="51" width="28" height="5.5" rx="1.5" fill="#1C3447"/>
        <rect x="93.5" y="16" width="3" height="35" fill="#1C3447"/>
        <line x1="50" y1="20" x2="140" y2="20" stroke="#1C3447" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="95" cy="20" r="3.6" fill="#DCA03D" stroke="#1C3447" stroke-width="1"/>
        <!-- Left scale pan: wage coin stack -->
        <line x1="55" y1="20" x2="46" y2="37" stroke="#5A4B6B" stroke-width="1.2"/>
        <line x1="55" y1="20" x2="64" y2="37" stroke="#5A4B6B" stroke-width="1.2"/>
        <path d="M42,37 Q55,46 68,37 Z" fill="#7E22CE"/>
        <rect x="49" y="31" width="12" height="4" rx="1.5" fill="#DCA03D" stroke="#1C3447" stroke-width="0.75"/>
        <rect x="49" y="27" width="12" height="4" rx="1.5" fill="#DCA03D" stroke="#1C3447" stroke-width="0.75"/>
        <!-- Right scale pan: household -->
        <line x1="135" y1="20" x2="126" y2="37" stroke="#5A4B6B" stroke-width="1.2"/>
        <line x1="135" y1="20" x2="144" y2="37" stroke="#5A4B6B" stroke-width="1.2"/>
        <path d="M122,37 Q135,46 148,37 Z" fill="#7E22CE"/>
        <polygon points="126,37 135,27 144,37" fill="#2E6B66"/>
        ${Array.from({ length: 15 }, (_, idx) => {
          const x = 35 + idx * 8.6;
          return `<circle cx="${x.toFixed(1)}" cy="9.5" r="2.2" fill="#7E22CE" opacity="0.86"/>`;
        }).join('')}
        ${pinBadge(12, col, 7.5)}
      </svg>`;

    case 13:
      // Medium #13 (190x62 native) — Tokyo: Ilia Malinin 114.81 world record
      return `<svg viewBox="0 0 190 62" width="100%" height="62" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m13ice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D1E3F0"/>
            <stop offset="100%" stop-color="#F7FBFE"/>
          </linearGradient>
        </defs>
        <rect width="190" height="62" fill="url(#m13ice)"/>
        <rect x="0" y="0" width="190" height="16" fill="#1A3145"/>
        <line x1="0" y1="16" x2="190" y2="16" stroke="#C64732" stroke-width="2"/>
        <path d="M16,54 Q62,35 110,50 T180,43" fill="none" stroke="#76A2BF" stroke-width="1.7"/>
        <path d="M28,58 Q82,40 132,54" fill="none" stroke="#9BBBD1" stroke-width="1.2" stroke-dasharray="4 3"/>
        <path d="M62,36 C62,25 112,25 112,36 C112,43 68,43 68,36" fill="none" stroke="#DCA03D" stroke-width="1.7" stroke-dasharray="3.5 2"/>
        <g transform="translate(88,34)" fill="#182D40">
          <circle cx="1" cy="-13.5" r="3.4"/>
          <path d="M-2,-9.5 C-5,-7.5 -13,-12.5 -16,-15.5 L-14,-17.5 C-10,-14.5 -4,-11.5 0,-10.5 C4,-10.5 11,-14.5 15,-16.5 L16,-13.5 C12,-10.5 6,-7.5 4,-5.5 L5,4 L12,13.5 L9,15.5 L2,6.5 L-2,16.5 L-5,15.5 L-3,3 L-5,-4.5 Z"/>
          <line x1="-8" y1="17.5" x2="-1" y2="17.5" stroke="#C64732" stroke-width="1.5"/>
          <line x1="8" y1="15.5" x2="15" y2="13.5" stroke="#C64732" stroke-width="1.5"/>
        </g>
        <text x="156" y="12" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="10.8" fill="#FACC15">114.81</text>
        ${pinBadge(13, col, 7.5)}
      </svg>`;

    default:
      throw new Error(`No SVG scene defined for story #${story.id}`);
  }
}

function renderWorldMap(
  pins: Array<{ story: Story; x: number; y: number }>,
  dots: Array<{ story: Story; x: number; y: number }>
): string {
  const land = '#D8CBB0';
  const stroke = '#A7997E';
  const sy = (MAP_H / 154).toFixed(4);
  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="314" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg" style="display:block;">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#DCEAF3"/>
    <g stroke="#C4D9E6" stroke-width="0.6">
      <line x1="0" y1="${((44 * MAP_H) / 154).toFixed(1)}" x2="${MAP_W}" y2="${((44 * MAP_H) / 154).toFixed(1)}"/>
      <line x1="0" y1="${((88 * MAP_H) / 154).toFixed(1)}" x2="${MAP_W}" y2="${((88 * MAP_H) / 154).toFixed(1)}"/>
      <line x1="0" y1="${((121 * MAP_H) / 154).toFixed(1)}" x2="${MAP_W}" y2="${((121 * MAP_H) / 154).toFixed(1)}"/>
      <line x1="78.5" y1="0" x2="78.5" y2="${MAP_H}"/>
      <line x1="157" y1="0" x2="157" y2="${MAP_H}"/>
      <line x1="235.5" y1="0" x2="235.5" y2="${MAP_H}"/>
    </g>
    <g transform="scale(1, ${sy})" fill="${land}" stroke="${stroke}" stroke-width="0.62" stroke-linejoin="round">
      <path d="M112,8 L136,5 L144,16 L130,27 L117,22 Z"/>
      <path d="M14,16 L54,14 L92,22 L106,36 L98,48 L88,54 L84,65 L75,68 L69,62 L63,66 L59,56 L51,52 L42,40 L31,34 L18,24 Z"/>
      <path d="M84,63 L93,64 L91,66 L83,65 Z"/>
      <path d="M88,75 L103,76 L116,86 L124,95 L117,114 L106,134 L98,144 L94,132 L92,110 L85,92 Z"/>
      <path d="M150,28 L156,28 L157,36 L151,37 Z"/>
      <path d="M149,47 L153,39 L161,36 L165,24 L176,17 L189,22 L192,34 L196,42 L186,47 L176,48 L171,44 L166,48 L158,45 L153,49 Z"/>
      <path d="M148,52 L166,50 L185,54 L195,70 L202,77 L197,94 L190,112 L180,126 L172,124 L167,104 L162,88 L149,82 L142,72 L143,60 Z"/>
      <path d="M198,105 L202,104 L200,116 L196,115 Z"/>
      <path d="M190,19 L236,15 L286,18 L298,28 L286,36 L276,48 L269,58 L260,64 L252,66 L248,74 L242,72 L236,62 L226,64 L222,74 L214,62 L205,58 L198,66 L190,62 L185,54 L188,46 L196,42 L192,30 Z"/>
      <path d="M277,42 L283,46 L278,54 L274,52 Z"/>
      <path d="M242,84 L250,92 L262,96 L256,98 L244,92 Z"/>
      <path d="M254,82 L264,82 L263,91 L254,90 Z"/>
      <path d="M262,68 L267,69 L267,79 L262,78 Z"/>
      <path d="M258,106 L276,101 L292,107 L296,122 L286,133 L268,131 L255,123 Z"/>
      <path d="M304,129 L310,134 L305,142 L301,139 Z"/>
    </g>
    <g>
      ${dots
        .map(
          (d) =>
            `<circle cx="${d.x}" cy="${d.y}" r="2.8" fill="${REGIONS[d.story.region].color}" stroke="#FAF5EA" stroke-width="0.7" opacity="0.94"/>`
        )
        .join('')}
    </g>
    <g>
      ${pins
        .map((p) => {
          const fill = REGIONS[p.story.region].color;
          const isHero = p.story.tier === 'hero';
          const r = isHero ? 6.8 : 5.9;
          const fs = isHero ? 7.6 : 6.7;
          return `<g>
            <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="#FAF5EA" stroke-width="1.35"/>
            <text x="${p.x}" y="${p.y + fs * 0.36}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#FAF5EA">${p.story.id}</text>
          </g>`;
        })
        .join('')}
    </g>
  </svg>`;
}

function renderHtml(): string {
  const { regionCounts, fieldCounts, pins, dots, globals } = assertInvariants();

  const heroes = STORIES.filter((s) => s.tier === 'hero');
  const mediums = STORIES.filter((s) => s.tier === 'medium');
  const briefs = STORIES.filter((s) => s.tier === 'brief');
  const leftBriefs = briefs.slice(0, 13);
  const rightBriefs = briefs.slice(13, 26);

  const regionBarHtml = REGION_ORDER.map((code) => {
    const cnt = regionCounts[code];
    const info = REGIONS[code];
    return `<div class="reg-seg" style="flex:${cnt} 0 ${info.minW}px;background:${info.color};">
      <span>${code}</span><strong>${cnt}</strong>
    </div>`;
  }).join('');

  const fieldStripHtml = fieldCounts
    .map(([f, c]) => `<span class="fld-item"><b>${esc(f)}</b> ${c}</span>`)
    .join('<span class="fld-dot">·</span>');

  const kpis = [
    {
      val: '155 DRONES',
      color: REGIONS.ME.color,
      cap: 'Overnight Russian drone wave at Ukraine; 110 downed',
    },
    {
      val: '+3.73%',
      color: REGIONS.EA.color,
      cap: 'Shanghai Composite close on China state-fund support',
    },
    {
      val: '65 / 130',
      color: REGIONS.OC.color,
      cap: 'New Zealand ruling bloc seats — 1 short of majority',
    },
    {
      val: '16 ZONES',
      color: REGIONS.GL.color,
      cap: 'UN FAO & WFP acute hunger hotspots (Dec–May)',
    },
    {
      val: '114.81',
      color: REGIONS.EU.color,
      cap: 'Ilia Malinin sets men’s short-program skating record',
    },
  ];

  const utcEvents = [
    ['01:00', 'WELLINGTON', 'NZ hung 65/130'],
    ['03:30', 'CANBERRA', '20% LNG law'],
    ['06:45', 'OSLO', 'Norse bankrupt'],
    ['07:00', 'BEIJING', 'Shanghai +3.73%'],
    ['08:55', 'BERLIN', 'Jobless 3.025M'],
    ['11:00', 'GLOBAL', 'UN 16 hotspots'],
    ['15:00', 'WASHINGTON', 'Cloud One hack'],
    ['18:00', 'NEW YORK', 'Wall St closes up'],
  ];

  function epistemicPill(ep: Epistemic, compact = false): string {
    const cls =
      ep === 'OFFICIAL'
        ? 'ep-off'
        : ep === 'CONFIRMED'
          ? 'ep-conf'
          : ep === 'REPORTED'
            ? 'ep-rep'
            : 'ep-clm';
    return `<span class="ep ${cls}${compact ? ' ep-sm' : ''}">${ep}</span>`;
  }

  function renderBriefRow(s: Story): string {
    const col = REGIONS[s.region].color;
    const tag =
      s.epistemic === 'CLAIM'
        ? `<span class="br-pill br-clm">CLAIM</span>`
        : s.epistemic === 'REPORTED'
          ? `<span class="br-pill br-rep">REPORTED</span>`
          : '';
    return `<div class="br-row">
      <span class="br-num" style="background:${col};">${s.id}</span>
      <span class="br-txt"><b>${esc(s.location)}:</b> ${esc(s.headline)}</span>
      ${tag}
    </div>`;
  }

  const heroHtml = heroes
    .map(
      (h) => `<article class="hero-col">
        <div class="svg-frame">${renderSceneSvg(h)}</div>
        <div class="meta-row">
          <span class="loc-beat" style="color:${REGIONS[h.region].color};">${esc(h.location)} · ${esc(h.field.toUpperCase())}</span>
          ${epistemicPill(h.epistemic)}
        </div>
        <h2 class="hero-hl">${esc(h.headline)}</h2>
        <p class="hero-body">${esc(h.summary)}</p>
        <div class="hero-why"><span class="why-tag">WHY IT MATTERS</span> ${esc(h.why ?? '')}</div>
      </article>`
    )
    .join('');

  const mediumHtml = mediums
    .map(
      (m) => `<article class="med-col">
        <div class="svg-frame">${renderSceneSvg(m)}</div>
        <div class="meta-row med-meta">
          <span class="loc-beat" style="color:${REGIONS[m.region].color};">${esc(m.location)} · ${esc(m.field.toUpperCase())}</span>
          ${epistemicPill(m.epistemic, true)}
        </div>
        <h3 class="med-hl">${esc(m.headline)}</h3>
        <p class="med-body">${esc(m.summary)}</p>
      </article>`
    )
    .join('');

  const legendHtml = REGION_ORDER.map((code) => {
    const info = REGIONS[code];
    return `<div class="leg-item"><span class="leg-sw" style="background:${info.color};"></span><span>${info.name}</span><b>${regionCounts[code]}</b></div>`;
  }).join('');

  const globalChipsHtml = globals
    .map((g) => `<span class="gl-chip">${esc(g.chipLabel ?? `#${g.id} ${g.location}`)}</span>`)
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>The World in One Day — Friday 27 November 2026</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #FAF5EA;
    color: #14181F;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #FAF5EA;
  }
  .ribbon {
    height: 22px;
    background: #14181F;
    color: #FAF5EA;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    font-size: 8.6px;
    letter-spacing: 0.9px;
    font-weight: 700;
  }
  .ribbon-right {
    color: #E2D9C7;
    font-weight: 600;
    letter-spacing: 0.45px;
    font-size: 8.1px;
  }
  .masthead {
    padding: 5px 12px 4px;
    text-align: center;
    border-bottom: 1.5px solid #14181F;
  }
  .mast-date {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 59px;
    line-height: 0.96;
    font-weight: 700;
    letter-spacing: -0.9px;
    color: #111111;
  }
  .mast-deck {
    margin-top: 3px;
    font-family: Georgia, "Times New Roman", serif;
    font-style: italic;
    font-size: 11.4px;
    color: #991B1B;
    white-space: nowrap;
  }
  .bars-wrap {
    padding: 4px 12px 3px;
    border-bottom: 0.8px solid #D5CBB8;
  }
  .reg-bar {
    display: flex;
    width: 100%;
    height: 14px;
    gap: 1.5px;
  }
  .reg-seg {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: #FAF5EA;
    font-size: 7.7px;
    font-weight: 700;
    letter-spacing: 0.3px;
  }
  .fld-strip {
    margin-top: 2.5px;
    font-size: 7.2px;
    color: #3A3F47;
    display: flex;
    align-items: center;
    justify-content: space-between;
    white-space: nowrap;
  }
  .fld-item b { color: #14181F; font-weight: 700; }
  .fld-dot { color: #B4A892; }

  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    padding: 4px 12px 4px;
    border-bottom: 0.8px solid #D5CBB8;
  }
  .kpi-item {
    padding: 0 8px;
    border-right: 0.8px solid #D5CBB8;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .kpi-item:first-child { padding-left: 2px; }
  .kpi-item:last-child { border-right: none; padding-right: 2px; }
  .kpi-val {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 22.8px;
    line-height: 1.02;
    font-weight: 700;
    letter-spacing: -0.4px;
  }
  .kpi-cap {
    margin-top: 1.5px;
    font-size: 7.5px;
    line-height: 1.18;
    color: #2B3038;
  }

  .utc-bar {
    height: 20px;
    background: #1B2330;
    color: #E8E1D3;
    padding: 0 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 7.25px;
    white-space: nowrap;
  }
  .utc-lbl {
    color: #FACC15;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin-right: 3px;
  }
  .utc-ev { display: inline-flex; align-items: center; gap: 2.5px; }
  .utc-t { color: #FACC15; font-weight: 700; }
  .utc-c { color: #FAF5EA; font-weight: 700; }
  .utc-d { color: #C9D2DC; }

  .hero-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 6px 12px 6px;
    border-bottom: 1.15px solid #14181F;
  }
  .hero-col {
    padding: 0 8px;
    border-right: 0.75px solid #D5CBB8;
    display: flex;
    flex-direction: column;
  }
  .hero-col:first-child { padding-left: 0; }
  .hero-col:last-child { border-right: none; padding-right: 0; }
  .svg-frame {
    width: 100%;
    outline: 0.75px solid #C5BA9F;
    outline-offset: -0.75px;
    line-height: 0;
  }
  .meta-row {
    margin-top: 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
  }
  .loc-beat {
    font-size: 7.45px;
    font-weight: 800;
    letter-spacing: 0.35px;
    white-space: nowrap;
  }
  .ep {
    font-size: 6.4px;
    font-weight: 800;
    letter-spacing: 0.35px;
    padding: 1px 4px;
    border-radius: 2px;
    border: 0.75px solid;
    line-height: 1.1;
  }
  .ep-sm { font-size: 5.9px; padding: 0.5px 3px; }
  .ep-off { color: #166534; border-color: #166534; background: #ECFDF5; }
  .ep-conf { color: #1D4ED8; border-color: #1D4ED8; background: #EFF6FF; }
  .ep-rep { color: #9A3412; border-color: #C2410C; background: #FFF7ED; }
  .ep-clm { color: #991B1B; border-color: #B91C1C; background: #FEF2F2; }

  .hero-hl {
    margin-top: 2px;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 14.9px;
    line-height: 1.12;
    font-weight: 700;
    color: #111111;
  }
  .hero-body {
    margin-top: 3px;
    font-size: 8.3px;
    line-height: 1.24;
    color: #262A30;
  }
  .hero-why {
    margin-top: auto;
    padding-top: 3.5px;
    font-size: 7.5px;
    line-height: 1.18;
    color: #14181F;
    font-weight: 600;
    white-space: nowrap;
  }
  .why-tag {
    color: #991B1B;
    font-weight: 800;
    letter-spacing: 0.25px;
    margin-right: 2px;
  }

  .med-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    padding: 6px 12px 5px;
    border-bottom: 1.15px solid #14181F;
    row-gap: 6px;
  }
  .med-col {
    padding: 0 6px;
    border-right: 0.7px solid #DCD2BE;
    display: flex;
    flex-direction: column;
  }
  .med-col:nth-child(5n+1) { padding-left: 0; }
  .med-col:nth-child(5n) { border-right: none; padding-right: 0; }
  .med-col:nth-child(n+6) {
    padding-top: 5px;
    border-top: 0.7px solid #E2D9C7;
  }
  .med-meta { margin-top: 3px; }
  .med-meta .loc-beat { font-size: 6.8px; }
  .med-hl {
    margin-top: 1.5px;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10.75px;
    line-height: 1.12;
    font-weight: 700;
    color: #111111;
  }
  .med-body {
    margin-top: 2px;
    font-size: 7.45px;
    line-height: 1.19;
    color: #2B3038;
  }

  .bottom-split {
    flex: 1;
    display: grid;
    grid-template-columns: 318px 1fr;
    gap: 10px;
    padding: 6px 12px 4px;
    min-height: 0;
  }
  .map-pane {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-right: 0.8px solid #D5CBB8;
    padding-right: 8px;
  }
  .map-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 7.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #14181F;
    margin-bottom: 2px;
  }
  .map-head span:last-child { color: #646A73; font-weight: 600; font-size: 6.9px; }
  .map-box {
    border: 0.8px solid #B5A990;
    line-height: 0;
    overflow: hidden;
  }
  .map-foot {
    margin-top: 2.5px;
    display: flex;
    justify-content: space-between;
    font-size: 6.75px;
    font-weight: 700;
    color: #3A3F47;
    letter-spacing: 0.2px;
  }
  .gl-chips {
    margin-top: 4px;
    display: flex;
    gap: 5px;
  }
  .gl-chip {
    flex: 1;
    text-align: center;
    background: #334155;
    color: #FAF5EA;
    font-size: 6.95px;
    font-weight: 700;
    padding: 2.5px 4px;
    border-radius: 2px;
    white-space: nowrap;
  }
  .leg-grid {
    margin-top: 4px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2.5px 6px;
    font-size: 6.9px;
    color: #2B3038;
  }
  .leg-item { display: flex; align-items: center; gap: 3px; }
  .leg-item b { margin-left: auto; color: #111111; }
  .leg-sw { width: 6.5px; height: 6.5px; border-radius: 1.5px; flex-shrink: 0; }

  .digest-pane {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .digest-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 7.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #14181F;
    margin-bottom: 3px;
  }
  .digest-head span:last-child { color: #646A73; font-weight: 600; font-size: 6.9px; }
  .digest-cols {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 10px;
  }
  .digest-col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
  }
  .br-row {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 7.8px;
    line-height: 1.2;
    color: #1F242B;
    white-space: nowrap;
    overflow: hidden;
    max-width: 100%;
    padding: 0.5px 0;
    border-bottom: 0.5px solid #EAE2D0;
  }
  .br-row:last-child { border-bottom: none; }
  .br-num {
    width: 13.5px;
    height: 13.5px;
    border-radius: 50%;
    color: #FAF5EA;
    font-size: 6.7px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .br-txt {
    overflow: hidden;
    flex: 1;
  }
  .br-txt b { color: #111111; font-weight: 700; }
  .br-pill {
    font-size: 5.9px;
    font-weight: 800;
    padding: 0.5px 3.2px;
    border-radius: 2px;
    flex-shrink: 0;
    letter-spacing: 0.25px;
  }
  .br-clm { background: #FEF2F2; color: #991B1B; border: 0.6px solid #B91C1C; }
  .br-rep { background: #FFF7ED; color: #9A3412; border: 0.6px solid #C2410C; }

  .date-boundary {
    margin: 2px 12px 3px;
    background: #F5EFE2;
    border-top: 1px solid #B91C1C;
    border-bottom: 1px solid #C8BEA8;
    padding: 3px 6px;
    font-size: 7.1px;
    line-height: 1.22;
    color: #2B2520;
    white-space: nowrap;
  }
  .dc-tag {
    color: #991B1B;
    font-weight: 800;
    letter-spacing: 0.35px;
    margin-right: 4px;
  }
  .date-boundary b { color: #14181F; }

  .footer {
    height: 17px;
    padding: 0 12px;
    border-top: 0.8px solid #CFC5B0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 6.5px;
    color: #4B515B;
    background: #F2EBDC;
  }
  .footer b { color: #14181F; }
</style>
</head>
<body>
<div class="page">
  <header class="ribbon">
    <span>THE WORLD IN ONE DAY</span>
    <span class="ribbon-right">39 STORIES · 9 REGIONS · 18 FIELDS · FRIDAY 27 NOVEMBER 2026</span>
  </header>

  <section class="masthead">
    <h1 class="mast-date">Friday 27 November 2026</h1>
    <p class="mast-deck">Russia fires 155 drones at Ukraine as Zelenskyy faults U.S. posture · Hackers breach U.S. Air Force Cloud One · China deploys state funds to lift stocks</p>
  </section>

  <section class="bars-wrap">
    <div class="reg-bar">${regionBarHtml}</div>
    <div class="fld-strip">${fieldStripHtml}</div>
  </section>

  <section class="kpi-strip">
    ${kpis
      .map(
        (k) => `<div class="kpi-item">
          <div class="kpi-val" style="color:${k.color};">${esc(k.val)}</div>
          <div class="kpi-cap">${esc(k.cap)}</div>
        </div>`
      )
      .join('')}
  </section>

  <section class="utc-bar">
    <span class="utc-lbl">THE DAY IN UTC</span>
    ${utcEvents
      .map(
        ([t, c, d]) =>
          `<span class="utc-ev"><span class="utc-t">${t}</span> <span class="utc-c">${esc(c)}</span> <span class="utc-d">${esc(d)}</span></span>`
      )
      .join('<span style="color:#4B5B70;">·</span>')}
  </section>

  <section class="hero-grid">${heroHtml}</section>

  <section class="med-grid">${mediumHtml}</section>

  <section class="bottom-split">
    <div class="map-pane">
      <div>
        <div class="map-head">
          <span>WORLD LOCATOR MAP</span>
          <span>11 PINS · 26 DOTS · 2 GLOBAL/SPACE</span>
        </div>
        <div class="map-box">${renderWorldMap(pins, dots)}</div>
        <div class="map-foot">
          <span>11 PINS (#1–#5, #7–#8, #10–#13) · 26 DOTS · 2 OFF-MAP</span>
          <span>39 STORIES</span>
        </div>
      </div>
      <div>
        <div class="gl-chips">${globalChipsHtml}</div>
        <div class="leg-grid">${legendHtml}</div>
      </div>
    </div>

    <div class="digest-pane">
      <div class="digest-head">
        <span>WORLD DIGEST · 26 SINGLE-STORY BRIEFS (#14–#39)</span>
        <span>1 LINE = 1 STORY = 1 DATELINE</span>
      </div>
      <div class="digest-cols">
        <div class="digest-col">${leftBriefs.map(renderBriefRow).join('')}</div>
        <div class="digest-col">${rightBriefs.map(renderBriefRow).join('')}</div>
      </div>
    </div>
  </section>

  <section class="date-boundary">
    <span class="dc-tag">DATE BOUNDARY · 27 NOV 2026:</span> <b>Excludes Thu 26 Nov</b> (U.S. Thanksgiving storm, BoK 3.25% hike, FIFA cyber disclosure) &amp; <b>upcoming 29–30 Nov</b> (Spain snap vote, NASA NG-25 launch, India &amp; Canada GDP releases).
  </section>

  <footer class="footer">
    <span><b>OFFICIAL</b> authority’s act · <b>CONFIRMED</b> 2+ wires · <b>REPORTED</b> press/exclusive · <b>CLAIM</b> one side’s unverified account</span>
    <span>Maps &amp; drawings original in code · Sources: Reuters, AP, BBC, Guardian, WashPost, Al Jazeera, CNN, Kyodo, State Council, EU Council, ESA, UN, ILO, CEPI, INSEE, BA, RBI, INEGI</span>
  </footer>
</div>
</body>
</html>`;
}

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter((p): p is string => Boolean(p));

  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome/Edge executable');
}

function renderPreview300Html(entryPngPath: string): string {
  const url = 'file:///' + entryPngPath.replace(/\\/g, '/');
  return `<!doctype html>
<html><head><meta charset="utf-8"/><style>
  * { margin:0; padding:0; }
  html, body { width:300px; height:300px; overflow:hidden; background:#FAF5EA; }
  img { width:300px; height:300px; display:block; image-rendering:auto; }
</style></head><body><img src="${url}"/></body></html>`;
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const repoDir = resolve(here, '..');
  const bountyDir = resolve(repoDir, '..');
  const buildDir = join(bountyDir, 'build');
  mkdirSync(buildDir, { recursive: true });

  const html = renderHtml();
  const htmlPath = join(buildDir, 'broadsheet.html');
  const outPng = join(repoDir, 'entry.png');
  const previewHtmlPath = join(buildDir, 'preview300.html');
  const previewPng = join(bountyDir, 'preview-300.png');

  writeFileSync(htmlPath, html, 'utf8');

  const chrome = findChrome();
  const htmlUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1024,1024',
    `--screenshot=${outPng}`,
    htmlUrl,
  ]);

  writeFileSync(previewHtmlPath, renderPreview300Html(outPng), 'utf8');
  const previewUrl = 'file:///' + previewHtmlPath.replace(/\\/g, '/');
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=300,300',
    `--screenshot=${previewPng}`,
    previewUrl,
  ]);

  const bytes = statSync(outPng).size;
  console.log(`Rendered ${outPng} (${bytes} bytes) and ${previewPng}`);
}

main();
