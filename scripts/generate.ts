// Pure-pictorial archival broadsheet generator for Friday 27 November 2026.
// Builds a strict 1024x1024 HTML+SVG editorial front page, asserts all data & geometric
// invariants, and renders lossless entry.png plus a 300x300 thumbnail preview via Chrome.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type RegionCode = 'EU' | 'EA' | 'ME' | 'AF' | 'SA' | 'NA' | 'LA' | 'OC' | 'GL';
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
  source?: string;
  lon?: number;
  lat?: number;
  pinOffset?: [number, number];
  chipLabel?: string;
}

const REGIONS: Record<RegionCode, { name: string; color: string; minW: number }> = {
  EU: { name: 'Europe', color: '#1D4ED8', minW: 72 },
  EA: { name: 'East & SE Asia', color: '#B45309', minW: 72 },
  ME: { name: 'Middle East', color: '#B91C1C', minW: 66 },
  AF: { name: 'Africa', color: '#15803D', minW: 64 },
  SA: { name: 'South Asia', color: '#C2410C', minW: 62 },
  NA: { name: 'N. America', color: '#0F766E', minW: 62 },
  LA: { name: 'Lat. America', color: '#7E22CE', minW: 62 },
  OC: { name: 'Oceania', color: '#0369A1', minW: 60 },
  GL: { name: 'Global & Space', color: '#334155', minW: 60 },
};

const REGION_ORDER: RegionCode[] = ['EU', 'EA', 'ME', 'AF', 'SA', 'NA', 'LA', 'OC', 'GL'];

const STORIES: Story[] = [
  // HERO LEADS (#1-#3)
  {
    id: 1,
    tier: 'hero',
    region: 'EU',
    field: 'Aviation',
    location: 'OSLO',
    epistemic: 'OFFICIAL',
    headline: 'Norse Atlantic files bankruptcy in Oslo after fuel surge & lease loss',
    summary:
      'Norwegian operating arm enters bankruptcy after jet fuel jumps over 70% amid Middle East war and lessors AerCap and BOC Aviation move to terminate leases on all 12 Boeing 787-9 jets; all flights halted (Reuters · Guardian).',
    why: 'First major long-haul carrier collapse tied directly to 2026 jet-fuel shock.',
    lon: 10.75,
    lat: 59.91,
    pinOffset: [0, -4],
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
      'Intruders exploited a control-plane flaw in the multi-cloud hub backing air-defense radar feeds and munitions tracking; U.S. Cyber Command probes scope as updates and migrations pause (Reuters).',
    why: 'Exposes shared commercial-cloud risk inside core U.S. military logistics.',
    lon: -77.04,
    lat: 38.9,
    pinOffset: [0, 0],
  },
  {
    id: 3,
    tier: 'hero',
    region: 'EA',
    field: 'Markets',
    location: 'BEIJING',
    epistemic: 'OFFICIAL',
    headline: 'China deploys state funds to steady stocks; Shanghai jumps 3.7%',
    summary:
      'Premier Li Qiang’s State Council elevates Central Huijin as a quasi-stabilization fund and urges buybacks; Shanghai Composite rises 3.73% to 3,606.49 and CSI 300 gains 4.17% (State Council · Reuters).',
    why: 'Rare midday cabinet intervention sets a floor near 16-month equity lows.',
    lon: 116.4,
    lat: 39.9,
    pinOffset: [-4, -3],
  },

  // MEDIUM ILLUSTRATED CARDS (#4-#13)
  {
    id: 4,
    tier: 'medium',
    region: 'OC',
    field: 'Politics',
    location: 'WELLINGTON',
    epistemic: 'OFFICIAL',
    headline: 'NZ final tally leaves coalition 1 seat short of majority',
    summary: 'Special votes leave ruling bloc at 65 of 130 seats; 7-seat Opportunity Party holds balance (AP · BBC).',
    lon: 174.78,
    lat: -41.29,
    pinOffset: [-6, 0],
  },
  {
    id: 5,
    tier: 'medium',
    region: 'EU',
    field: 'Conflict',
    location: 'KYIV',
    epistemic: 'CONFIRMED',
    headline: 'Russia fires 155 drones; Zelenskyy faults U.S. posture',
    summary: 'Ukraine says 110 drones were downed or jammed overnight as Zelenskyy criticizes U.S. delays (AP · BBC).',
    lon: 30.52,
    lat: 50.45,
    pinOffset: [6, -2],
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
    summary: 'Study with Moderna & CEPI tests Bundibugyo-strain shot in adults and children near DRC outbreak (Reuters).',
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
    headline: 'Lebanon PM reveals UN plan to retain peacekeepers',
    summary: 'Nawaf Salam tells AP France is drafting a UNSC text keeping UNIFIL monitoring & demining past Dec (AP).',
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
    field: 'Economy',
    location: 'BERLIN',
    epistemic: 'OFFICIAL',
    headline: 'German jobless tops 3.025M as rate holds at 6.4%',
    summary: 'Federal Employment Agency logs +9,000 jobless in Nov as autumn hiring lift fails to arrive (BA · Reuters).',
    lon: 13.4,
    lat: 52.52,
    pinOffset: [-7, 4],
  },
  {
    id: 11,
    tier: 'medium',
    region: 'SA',
    field: 'Defense',
    location: 'ISLAMABAD',
    epistemic: 'CONFIRMED',
    headline: 'Pakistan, Saudi & Türkiye convene Mecca pact talks',
    summary: 'Ministers and military chiefs meet to operationalize trilateral collective defense amid Gulf clashes (AP · AJ).',
    lon: 73.05,
    lat: 33.68,
    pinOffset: [0, 0],
  },
  {
    id: 12,
    tier: 'medium',
    region: 'LA',
    field: 'Trade',
    location: 'MEXICO CITY',
    epistemic: 'OFFICIAL',
    headline: 'Mexico Oct trade surplus narrows to $298.2M on imports',
    summary: 'INEGI reports imports jumped 30.8% year-on-year on higher fuel bills, trimming surplus (INEGI · Reuters).',
    lon: -99.13,
    lat: 19.43,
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

  // 36 SINGLE-STORY DIGEST BRIEFS (#14-#49, 18 Left + 18 Right)
  // Left Column (#14-#31)
  {
    id: 14,
    tier: 'brief',
    region: 'EU',
    field: 'Economy',
    location: 'Paris',
    epistemic: 'OFFICIAL',
    headline: 'INSEE flash Nov CPI eases to 2.9% (HICP 3.2%) as energy softens',
    summary: '',
    lon: 2.35,
    lat: 48.86,
  },
  {
    id: 15,
    tier: 'brief',
    region: 'EU',
    field: 'Politics',
    location: 'Brussels',
    epistemic: 'CONFIRMED',
    headline: 'Special EU Council ends deadlocked on budget & Ukraine aid; pushed to Dec',
    summary: '',
    lon: 4.35,
    lat: 50.85,
  },
  {
    id: 16,
    tier: 'brief',
    region: 'EU',
    field: 'Defense',
    location: 'London',
    epistemic: 'OFFICIAL',
    headline: 'IISS warns Russian sabotage across Europe rose 16% over 12 months',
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
    region: 'EU',
    field: 'Justice',
    location: 'Paris',
    epistemic: 'OFFICIAL',
    headline: 'Appeals court orders actor Gérard Depardieu to stand trial on 2018 charges',
    summary: '',
    lon: 1.4,
    lat: 47.4,
  },
  {
    id: 20,
    tier: 'brief',
    region: 'EU',
    field: 'Culture',
    location: 'Düsseldorf',
    epistemic: 'CONFIRMED',
    headline: 'Kunstpalast museum opens "GYM. Fit with Art" fine-arts fitness circuit',
    summary: '',
    lon: 6.78,
    lat: 51.23,
  },
  {
    id: 21,
    tier: 'brief',
    region: 'EA',
    field: 'Space',
    location: 'Taiyuan',
    epistemic: 'OFFICIAL',
    headline: 'China orbits Yaogan-50 04 remote-sensing satellite on Long March-6 mod',
    summary: '',
    lon: 112.55,
    lat: 37.87,
  },
  {
    id: 22,
    tier: 'brief',
    region: 'EA',
    field: 'Defense',
    location: 'Pyongyang',
    epistemic: 'OFFICIAL',
    headline: 'Kim Jong Un inspects uranium centrifuges, urges faster nuclear material output',
    summary: '',
    lon: 125.76,
    lat: 39.04,
  },
  {
    id: 23,
    tier: 'brief',
    region: 'EA',
    field: 'Tech',
    location: 'Tokyo',
    epistemic: 'OFFICIAL',
    headline: 'Japan Defense Ministry adopts AI Vision requiring human ultimate command',
    summary: '',
    lon: 136.9,
    lat: 35.18,
  },
  {
    id: 24,
    tier: 'brief',
    region: 'EA',
    field: 'Diplomacy',
    location: 'Seoul',
    epistemic: 'CONFIRMED',
    headline: 'South Korea repatriates 6 drifted N. Korean fishermen; 7th elects to stay',
    summary: '',
    lon: 126.98,
    lat: 37.57,
  },
  {
    id: 25,
    tier: 'brief',
    region: 'EA',
    field: 'Cyber',
    location: 'Taipei',
    epistemic: 'CONFIRMED',
    headline: 'Taiwan flags Beijing AI disinformation campaigns ahead of 22-district polls',
    summary: '',
    lon: 121.56,
    lat: 25.03,
  },
  {
    id: 26,
    tier: 'brief',
    region: 'EA',
    field: 'Energy',
    location: 'Jakarta',
    epistemic: 'REPORTED',
    headline: 'Indonesia weighs first subsidized fuel price hike in 5 years for early 2027',
    summary: '',
    lon: 106.85,
    lat: -6.21,
  },
  {
    id: 27,
    tier: 'brief',
    region: 'EA',
    field: 'Justice',
    location: 'Hanoi',
    epistemic: 'OFFICIAL',
    headline: 'Vietnam National Assembly removes death penalty for 6 crimes in penal code',
    summary: '',
    lon: 105.85,
    lat: 21.03,
  },
  {
    id: 28,
    tier: 'brief',
    region: 'ME',
    field: 'Conflict',
    location: 'Gaza City',
    epistemic: 'CONFIRMED',
    headline: 'Israeli airstrikes hit residential blocks despite mediator ceasefire appeals',
    summary: '',
    lon: 34.47,
    lat: 31.5,
  },
  {
    id: 29,
    tier: 'brief',
    region: 'ME',
    field: 'Conflict',
    location: 'Taiz',
    epistemic: 'CLAIM',
    headline: 'Houthi media say Saudi-led coalition airstrikes in Yemen killed 11 people',
    summary: '',
    lon: 44.02,
    lat: 13.58,
  },
  {
    id: 30,
    tier: 'brief',
    region: 'ME',
    field: 'Sports',
    location: 'Lusail',
    epistemic: 'OFFICIAL',
    headline: 'Mercedes driver Kimi Antonelli sets fastest pace in Qatar F1 GP Practice 1',
    summary: '',
    lon: 51.45,
    lat: 25.49,
  },
  {
    id: 31,
    tier: 'brief',
    region: 'ME',
    field: 'Justice',
    location: 'Jerusalem',
    epistemic: 'OFFICIAL',
    headline: 'UN dispute tribunal rules UNRWA dismissal of Palestinian staff lacked proof',
    summary: '',
    lon: 35.22,
    lat: 31.77,
  },

  // Right Column (#32-#49)
  {
    id: 32,
    tier: 'brief',
    region: 'ME',
    field: 'Diplomacy',
    location: 'Riyadh',
    epistemic: 'CONFIRMED',
    headline: 'Saudi FM presses G7 partners in Paris for coalition to secure Hormuz transit',
    summary: '',
    lon: 46.68,
    lat: 24.71,
  },
  {
    id: 33,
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
    id: 34,
    tier: 'brief',
    region: 'AF',
    field: 'Politics',
    location: 'Juba',
    epistemic: 'OFFICIAL',
    headline: 'South Sudan Pres. Kiir lifts state of emergency in 4 states before Feb polls',
    summary: '',
    lon: 31.58,
    lat: 4.86,
  },
  {
    id: 35,
    tier: 'brief',
    region: 'AF',
    field: 'Politics',
    location: 'Dakar',
    epistemic: 'CONFIRMED',
    headline: 'Senegal parliament denounces Pres. Faye’s budget move, risking $2.2B IMF deal',
    summary: '',
    lon: -17.44,
    lat: 14.72,
  },
  {
    id: 36,
    tier: 'brief',
    region: 'AF',
    field: 'Conflict',
    location: 'Khartoum',
    epistemic: 'CONFIRMED',
    headline: 'Sudan authorities reject Ethiopia’s AU-backed intra-Sudanese dialogue offer',
    summary: '',
    lon: 32.56,
    lat: 15.5,
  },
  {
    id: 37,
    tier: 'brief',
    region: 'AF',
    field: 'Justice',
    location: 'Cairo',
    epistemic: 'OFFICIAL',
    headline: 'Egypt arrests speeding driver over highway fuel tanker fire that killed 31',
    summary: '',
    lon: 31.24,
    lat: 30.04,
  },
  {
    id: 38,
    tier: 'brief',
    region: 'SA',
    field: 'Markets',
    location: 'Mumbai',
    epistemic: 'OFFICIAL',
    headline: 'India’s RBI cuts daily CRR bank floor from 99% to 90% from Dec 1 to add cash',
    summary: '',
    lon: 72.88,
    lat: 19.08,
  },
  {
    id: 39,
    tier: 'brief',
    region: 'SA',
    field: 'Justice',
    location: 'New Delhi',
    epistemic: 'OFFICIAL',
    headline: 'Supreme Court mandates judicial member on every PMLA asset-attachment bench',
    summary: '',
    lon: 77.21,
    lat: 28.61,
  },
  {
    id: 40,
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
    id: 41,
    tier: 'brief',
    region: 'NA',
    field: 'Markets',
    location: 'New York',
    epistemic: 'CONFIRMED',
    headline: 'U.S. stock futures rebound in Black Friday session as online sales eye $12B+',
    summary: '',
    lon: -74.01,
    lat: 40.71,
  },
  {
    id: 42,
    tier: 'brief',
    region: 'NA',
    field: 'Health',
    location: 'Ottawa',
    epistemic: 'OFFICIAL',
    headline: 'Canada extends Ebola travel curbs 90 days for DRC, Uganda and South Sudan',
    summary: '',
    lon: -75.7,
    lat: 45.42,
  },
  {
    id: 43,
    tier: 'brief',
    region: 'NA',
    field: 'Science',
    location: 'Texas',
    epistemic: 'OFFICIAL',
    headline: 'Texas A&M researchers cut component cost of injectable fluorescent glucose sensors',
    summary: '',
    lon: -96.34,
    lat: 30.62,
  },
  {
    id: 44,
    tier: 'brief',
    region: 'LA',
    field: 'Economy',
    location: 'Lima',
    epistemic: 'OFFICIAL',
    headline: '15 LatAm & Caribbean nations conclude ILO living-wage & informal-labor talks',
    summary: '',
    lon: -77.04,
    lat: -12.05,
  },
  {
    id: 45,
    tier: 'brief',
    region: 'LA',
    field: 'Trade',
    location: 'Brasília',
    epistemic: 'OFFICIAL',
    headline: 'Brazil formally rejects Macron’s "doped meat" remarks in EU agricultural row',
    summary: '',
    lon: -47.93,
    lat: -15.79,
  },
  {
    id: 46,
    tier: 'brief',
    region: 'LA',
    field: 'Tech',
    location: 'Guadalajara',
    epistemic: 'OFFICIAL',
    headline: 'Jalisco & UN agencies wrap inclusive digital-transformation security program',
    summary: '',
    lon: -103.35,
    lat: 20.67,
  },
  {
    id: 47,
    tier: 'brief',
    region: 'OC',
    field: 'Energy',
    location: 'Canberra',
    epistemic: 'OFFICIAL',
    headline: 'Australia passes Domestic Gas Reservation Bill reserving up to 20% LNG from 2028',
    summary: '',
    lon: 149.13,
    lat: -35.28,
  },
  {
    id: 48,
    tier: 'brief',
    region: 'OC',
    field: 'Energy',
    location: 'Sydney',
    epistemic: 'OFFICIAL',
    headline: 'Australia launches 5 GW renewable energy tender under Capacity Investment Scheme',
    summary: '',
    lon: 151.21,
    lat: -33.87,
  },
  {
    id: 49,
    tier: 'brief',
    region: 'GL',
    field: 'Science',
    location: 'Global',
    epistemic: 'OFFICIAL',
    headline: 'UNESCO marks first International Day of Engagement in Science for Sustainability',
    summary: '',
    chipLabel: '#49 UNESCO Science',
  },
];

// Equirectangular projection into map viewBox 0 0 314 202
const MAP_W = 314;
const MAP_H = 202;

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
  if (N !== 49) throw new Error(`Expected 49 stories, got ${N}`);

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

  // Ensure numbered pins are well-separated (>= 13px)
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
  const fs = r > 8 ? 9.5 : 8.2;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#FAF5EA" stroke-width="1.35"/>
    <text x="${cx}" y="${cy + fs * 0.36}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#FAF5EA">${num}</text>
  </g>`;
}

// 13 Bespoke Pure-Pictorial Archival Vector Illustrations
function renderSceneSvg(story: Story): string {
  const col = REGIONS[story.region].color;
  switch (story.id) {
    case 1:
      // Oslo — Norse Atlantic bankruptcy: grounded 787-9 on misty Nordic tarmac + rising amber fuel-shock arc + closed hangar
      return `<svg viewBox="0 0 320 102" width="100%" height="102" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#BFD2DF"/>
            <stop offset="68%" stop-color="#E7DFCD"/>
            <stop offset="100%" stop-color="#DDD2BC"/>
          </linearGradient>
        </defs>
        <rect width="320" height="102" fill="url(#s1sky)"/>
        <!-- Nordic mountains -->
        <polygon points="0,70 42,36 86,58 134,28 188,62 246,34 320,66 320,74 0,74" fill="#9BB0BF" opacity="0.55"/>
        <polygon points="118,38 134,28 148,37 138,39 133,34 126,39" fill="#FAF5EA" opacity="0.85"/>
        <polygon points="234,42 246,34 260,44 251,45 246,40 240,45" fill="#FAF5EA" opacity="0.8"/>
        <!-- Rising jet-fuel pressure arc backdrop -->
        <path d="M210,70 Q248,66 270,42 T304,14" fill="none" stroke="#C64732" stroke-width="3.2" stroke-linecap="round"/>
        <polygon points="306,11 297,13 304,21" fill="#C64732"/>
        <!-- Oil drop emblem -->
        <path d="M289,30 C289,30 296,40 296,45 A7,7 0 1 1 282,45 C282,40 289,30 289,30 Z" fill="#DCA03D" stroke="#1C3447" stroke-width="1.2"/>
        <!-- Hangar on left -->
        <path d="M8,74 L8,48 Q40,36 72,48 L72,74 Z" fill="#324B5E"/>
        <rect x="16" y="54" width="48" height="20" fill="#1C3447"/>
        <line x1="16" y1="60" x2="64" y2="60" stroke="#7E97AA" stroke-width="1"/>
        <line x1="16" y1="66" x2="64" y2="66" stroke="#7E97AA" stroke-width="1"/>
        <!-- Tarmac -->
        <rect x="0" y="74" width="320" height="28" fill="#5D6B76"/>
        <line x1="0" y1="74" x2="320" y2="74" stroke="#1C3447" stroke-width="1.4"/>
        <line x1="18" y1="88" x2="304" y2="88" stroke="#DCA03D" stroke-width="1.4" stroke-dasharray="12 10" opacity="0.8"/>
        <!-- Grounded Dreamliner silhouette -->
        <g transform="translate(86,42)">
          <!-- Tail fin -->
          <polygon points="10,24 2,4 18,4 32,24" fill="#1C3447"/>
          <polygon points="7,8 15,8 22,22 14,22" fill="#C64732"/>
          <!-- Fuselage -->
          <path d="M12,24 L132,24 Q152,24 160,31 Q150,35 130,35 L18,35 Z" fill="#FAF5EA" stroke="#1C3447" stroke-width="1.3"/>
          <!-- Cockpit & stripe -->
          <path d="M144,27 L154,29 L146,30 Z" fill="#1C3447"/>
          <line x1="28" y1="30" x2="136" y2="30" stroke="#1D4ED8" stroke-width="2"/>
          <!-- Swept wing & engine -->
          <polygon points="72,31 114,31 94,41 60,41" fill="#8AA0B0" stroke="#1C3447" stroke-width="1"/>
          <ellipse cx="96" cy="36" rx="9" ry="4" fill="#324B5E" stroke="#1C3447" stroke-width="1"/>
          <!-- Landing gear + red grounding chocks -->
          <line x1="132" y1="35" x2="132" y2="41" stroke="#1C3447" stroke-width="1.8"/>
          <circle cx="132" cy="42" r="2.6" fill="#14181F"/>
          <line x1="78" y1="35" x2="78" y2="41" stroke="#1C3447" stroke-width="1.8"/>
          <circle cx="76" cy="42" r="2.6" fill="#14181F"/>
          <circle cx="82" cy="42" r="2.6" fill="#14181F"/>
          <polygon points="124,44 129,44 127,40" fill="#C64732"/>
          <polygon points="135,44 140,44 137,40" fill="#C64732"/>
        </g>
        ${pinBadge(1, col, 9)}
      </svg>`;

    case 2:
      // Washington — Air Force Cloud One breach: defense cloud servers, radar dome, stealth jet silhouette, crimson breach fracture
      return `<svg viewBox="0 0 320 102" width="100%" height="102" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s2bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#192D3E"/>
            <stop offset="100%" stop-color="#28465A"/>
          </linearGradient>
        </defs>
        <rect width="320" height="102" fill="url(#s2bg)"/>
        <!-- Subtle radar grid arcs -->
        <circle cx="262" cy="84" r="28" fill="none" stroke="#376E6B" stroke-width="0.9" opacity="0.65"/>
        <circle cx="262" cy="84" r="50" fill="none" stroke="#376E6B" stroke-width="0.9" opacity="0.5"/>
        <circle cx="262" cy="84" r="72" fill="none" stroke="#376E6B" stroke-width="0.8" stroke-dasharray="4 4" opacity="0.4"/>
        <line x1="262" y1="84" x2="220" y2="28" stroke="#DCA03D" stroke-width="1.4" opacity="0.8"/>
        <!-- Cloud One architectural silhouette -->
        <path d="M98,74 L218,74 C232,74 240,65 240,54 C240,44 232,36 221,36 C218,22 204,13 188,13 C174,13 163,20 158,30 C153,27 146,26 140,28 C128,31 121,41 121,50 C108,50 98,58 98,74 Z" fill="#D5E3EB" opacity="0.94" stroke="#1C3447" stroke-width="1.3"/>
        <!-- Server racks inside cloud -->
        <g transform="translate(132,37)">
          <rect x="0" y="0" width="22" height="30" rx="2" fill="#1C3447"/>
          <rect x="28" y="-6" width="22" height="36" rx="2" fill="#1C3447"/>
          <rect x="56" y="2" width="22" height="28" rx="2" fill="#1C3447"/>
          <line x1="4" y1="7" x2="18" y2="7" stroke="#5EB0A8" stroke-width="1.6"/>
          <line x1="4" y1="13" x2="18" y2="13" stroke="#5EB0A8" stroke-width="1.6"/>
          <line x1="4" y1="19" x2="18" y2="19" stroke="#DCA03D" stroke-width="1.6"/>
          <line x1="32" y1="2" x2="46" y2="2" stroke="#C64732" stroke-width="2"/>
          <line x1="32" y1="9" x2="46" y2="9" stroke="#C64732" stroke-width="2"/>
          <line x1="32" y1="16" x2="46" y2="16" stroke="#5EB0A8" stroke-width="1.6"/>
          <line x1="60" y1="9" x2="74" y2="9" stroke="#5EB0A8" stroke-width="1.6"/>
          <line x1="60" y1="16" x2="74" y2="16" stroke="#5EB0A8" stroke-width="1.6"/>
        </g>
        <!-- Crimson intrusion lightning fracture cutting control plane -->
        <polyline points="42,24 88,42 78,52 136,52 162,40 176,56" fill="none" stroke="#C64732" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="176" cy="56" r="5" fill="#C64732" stroke="#FAF5EA" stroke-width="1.2"/>
        <!-- Cyber lock / defense shield on left -->
        <path d="M46,56 L64,50 L82,56 L82,72 C82,82 64,90 64,90 C64,90 46,82 46,72 Z" fill="#376E6B" stroke="#FAF5EA" stroke-width="1.4"/>
        <rect x="58" y="66" width="12" height="10" rx="1.5" fill="#FAF5EA"/>
        <path d="M60,66 L60,62 A4,4 0 0 1 68,62 L68,66" fill="none" stroke="#FAF5EA" stroke-width="1.8"/>
        <!-- Radar dome + jet silhouette on right -->
        <path d="M244,86 A18,18 0 0 1 280,86 Z" fill="#F4EBD7" stroke="#1C3447" stroke-width="1.2"/>
        <rect x="238" y="86" width="48" height="16" fill="#14181F"/>
        <polygon points="274,24 294,20 286,28 296,31 282,31 278,36 276,29 266,27" fill="#FAF5EA" opacity="0.9"/>
        ${pinBadge(2, col, 9)}
      </svg>`;

    case 3:
      // Beijing — State Council stock rescue: Shanghai Pudong skyline + rising crimson/gold chart off architectural plinth
      return `<svg viewBox="0 0 320 102" width="100%" height="102" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s3sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F1DFC1"/>
            <stop offset="100%" stop-color="#FAF3E3"/>
          </linearGradient>
          <linearGradient id="s3area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C64732" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#C64732" stop-opacity="0.03"/>
          </linearGradient>
        </defs>
        <rect width="320" height="102" fill="url(#s3sky)"/>
        <!-- Subtle Shanghai skyline silhouette -->
        <g fill="#1C3447" opacity="0.22">
          <rect x="20" y="54" width="14" height="34"/>
          <rect x="38" y="42" width="16" height="46"/>
          <!-- Oriental Pearl Tower -->
          <line x1="72" y1="18" x2="72" y2="88" stroke="#1C3447" stroke-width="3"/>
          <circle cx="72" cy="36" r="5.5"/>
          <circle cx="72" cy="60" r="8"/>
          <polygon points="62,88 72,66 82,88"/>
          <!-- Jin Mao & Shanghai Tower -->
          <polygon points="94,88 99,32 108,32 113,88"/>
          <path d="M122,88 L128,22 Q134,16 140,24 L144,88 Z"/>
          <rect x="152" y="48" width="18" height="40"/>
          <rect x="176" y="58" width="14" height="30"/>
        </g>
        <!-- Classical State Council support plinth -->
        <rect x="0" y="88" width="320" height="14" fill="#1C3447"/>
        <rect x="16" y="82" width="288" height="6" fill="#DCA03D"/>
        <!-- Chart baseline & candlesticks -->
        <line x1="20" y1="74" x2="306" y2="74" stroke="#B6A88E" stroke-width="0.9" stroke-dasharray="3 3"/>
        <path d="M24,72 L56,74 L86,76 L116,78 L148,74 L174,64 L202,56 L232,42 L262,28 L296,18 L296,82 L24,82 Z" fill="url(#s3area)"/>
        <!-- Candlesticks -->
        <g stroke="#1C3447" stroke-width="1">
          <rect x="52" y="70" width="7" height="7" fill="#6E8292"/>
          <rect x="82" y="72" width="7" height="8" fill="#6E8292"/>
          <rect x="112" y="73" width="7" height="7" fill="#6E8292"/>
          <rect x="170" y="56" width="8" height="14" fill="#C64732"/>
          <rect x="198" y="46" width="8" height="16" fill="#C64732"/>
          <rect x="228" y="34" width="8" height="18" fill="#C64732"/>
          <rect x="258" y="22" width="9" height="18" fill="#DCA03D"/>
        </g>
        <polyline points="24,72 56,74 86,76 116,78 148,74 174,64 202,56 232,42 262,28 296,18" fill="none" stroke="#C64732" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="300,15 290,15 296,24" fill="#C64732"/>
        <!-- Integrated single curve anchor -->
        <text x="242" y="18" font-family="Georgia, serif" font-weight="700" font-size="11.5" fill="#991B1B">+3.73%</text>
        ${pinBadge(3, col, 9)}
      </svg>`;

    case 4:
      // Wellington — NZ Hung Parliament hemicycle: 65 blue vs 58 terracotta + 7 ochre kingmaker wedge
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#F4EBD7"/>
        <path d="M26,54 A69,69 0 0 1 88,8" fill="none" stroke="#C64732" stroke-width="14"/>
        <path d="M90,8 A69,69 0 0 1 101,8" fill="none" stroke="#DCA03D" stroke-width="16"/>
        <path d="M103,8 A69,69 0 0 1 164,54" fill="none" stroke="#1C3447" stroke-width="14"/>
        <!-- Inner ring -->
        <path d="M44,54 A51,51 0 0 1 89,22" fill="none" stroke="#C64732" stroke-width="8" opacity="0.72"/>
        <path d="M91,22 A51,51 0 0 1 100,22" fill="none" stroke="#DCA03D" stroke-width="9"/>
        <path d="M102,22 A51,51 0 0 1 146,54" fill="none" stroke="#0369A1" stroke-width="8" opacity="0.85"/>
        <!-- Center majority line (stops above label for clean legibility) -->
        <line x1="95" y1="2" x2="95" y2="34" stroke="#14181F" stroke-width="1.1" stroke-dasharray="2.5 2"/>
        <text x="95" y="49" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="11.5" fill="#1C3447">65 / 130</text>
        ${pinBadge(4, col, 7.5)}
      </svg>`;

    case 5:
      // Kyiv — 155 drones overnight: Kyiv domes silhouette, searchlights, interceptor arcs & drone silhouettes
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#18293A"/>
        <!-- Searchlight cones -->
        <polygon points="36,58 76,6 92,6" fill="#DCA03D" opacity="0.18"/>
        <polygon points="118,58 144,6 164,6" fill="#D5E3EB" opacity="0.16"/>
        <!-- Interceptor arc & burst -->
        <path d="M32,54 Q74,26 116,18" fill="none" stroke="#DCA03D" stroke-width="1.6" stroke-dasharray="3 2"/>
        <circle cx="116" cy="18" r="5" fill="#C64732"/>
        <circle cx="116" cy="18" r="2.2" fill="#FAF5EA"/>
        <!-- Incoming delta drone silhouettes -->
        <polygon points="154,14 166,10 162,17 166,20" fill="#D5E3EB"/>
        <polygon points="134,26 144,23 141,29 144,31" fill="#D5E3EB" opacity="0.85"/>
        <polygon points="168,28 178,25 175,31 178,33" fill="#D5E3EB" opacity="0.75"/>
        <!-- Kyiv skyline & domes -->
        <rect x="0" y="48" width="190" height="12" fill="#0F1A24"/>
        <path d="M52,48 L52,38 Q58,30 64,38 L64,48 Z" fill="#2A4257"/>
        <circle cx="58" cy="31" r="2.5" fill="#DCA03D"/>
        <path d="M70,48 L70,40 Q74,34 78,40 L78,48 Z" fill="#2A4257"/>
        <polyline points="140,48 146,32 152,48" fill="none" stroke="#6E8799" stroke-width="1.3"/>
        <line x1="142" y1="38" x2="150" y2="38" stroke="#6E8799" stroke-width="1.1"/>
        ${pinBadge(5, col, 7.5)}
      </svg>`;

    case 6:
      // Global — UN FAO/WFP 16 Hunger Hotspots: arid sun, cracked ochre terrain, wheat stalk & 16 terracotta alert markers
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s6sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E7C99B"/>
            <stop offset="100%" stop-color="#F4EBD7"/>
          </linearGradient>
        </defs>
        <rect width="190" height="60" fill="url(#s6sky)"/>
        <circle cx="152" cy="18" r="11" fill="#DCA03D" opacity="0.85"/>
        <!-- Arid rolling terrain -->
        <path d="M0,44 Q52,34 102,42 T190,38 L190,60 L0,60 Z" fill="#C9A87C"/>
        <path d="M0,50 Q65,44 125,50 T190,46 L190,60 L0,60 Z" fill="#A67D52"/>
        <!-- Empty bowl silhouette -->
        <path d="M54,40 L108,40 C105,53 94,57 81,57 C68,57 57,53 54,40 Z" fill="#1C3447"/>
        <ellipse cx="81" cy="40" rx="27" ry="4" fill="#324B5E"/>
        <!-- Drooping wheat stalk -->
        <path d="M132,56 Q130,36 144,24" fill="none" stroke="#1C3447" stroke-width="1.6"/>
        <ellipse cx="141" cy="26" rx="2.5" ry="4.5" transform="rotate(35 141 26)" fill="#DCA03D"/>
        <ellipse cx="146" cy="23" rx="2.5" ry="4.5" transform="rotate(45 146 23)" fill="#DCA03D"/>
        <!-- 16 hotspot markers arranged cleanly in upper arc (2 rows of 8) -->
        ${Array.from({ length: 16 }, (_, idx) => {
          const row = Math.floor(idx / 8);
          const colIdx = idx % 8;
          const cx = 38 + colIdx * 12;
          const cy = 14 + row * 11;
          return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="#C64732" stroke="#FAF5EA" stroke-width="0.9"/>`;
        }).join('')}
        ${pinBadge(6, col, 7.5)}
      </svg>`;

    case 7:
      // Kampala — Uganda mRNA Ebola trial: lipid nanoparticle mRNA strand, medical syringe & green shield
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#DDEBE6"/>
        <!-- mRNA lipid nanoparticle sphere -->
        <circle cx="64" cy="32" r="20" fill="#376E6B" opacity="0.2" stroke="#376E6B" stroke-width="1.6" stroke-dasharray="4 2"/>
        <path d="M48,32 Q56,18 64,32 T80,32" fill="none" stroke="#15803D" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M48,32 Q56,46 64,32 T80,32" fill="none" stroke="#1C3447" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <!-- Precision syringe -->
        <g transform="translate(106,30) rotate(-32)">
          <rect x="-18" y="-5" width="32" height="10" rx="2" fill="#FAF5EA" stroke="#1C3447" stroke-width="1.3"/>
          <rect x="-8" y="-4" width="18" height="8" fill="#15803D" opacity="0.65"/>
          <line x1="14" y1="0" x2="28" y2="0" stroke="#1C3447" stroke-width="1.5"/>
          <line x1="-26" y1="0" x2="-18" y2="0" stroke="#1C3447" stroke-width="2"/>
          <line x1="-26" y1="-6" x2="-26" y2="6" stroke="#1C3447" stroke-width="2"/>
        </g>
        <!-- Shield with medical cross -->
        <path d="M148,14 L164,10 L180,14 L180,30 C180,41 164,49 164,49 C164,49 148,41 148,30 Z" fill="#15803D" stroke="#FAF5EA" stroke-width="1.3"/>
        <rect x="161.5" y="20" width="5" height="16" fill="#FAF5EA"/>
        <rect x="156" y="25.5" width="16" height="5" fill="#FAF5EA"/>
        ${pinBadge(7, col, 7.5)}
      </svg>`;

    case 8:
      // Beirut — Lebanon UNIFIL proposal: cedar hills, UN blue helmet & observation post along border line
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#DFEAF0"/>
        <!-- Terraced southern hills -->
        <path d="M0,44 Q48,26 96,38 T190,34 L190,60 L0,60 Z" fill="#C9BFA9"/>
        <path d="M0,52 Q62,40 120,48 T190,44 L190,60 L0,60 Z" fill="#9E947E"/>
        <!-- Cedar silhouette -->
        <g transform="translate(36,24)" fill="#2F5E4E">
          <rect x="6" y="14" width="3" height="10" fill="#5C4A38"/>
          <polygon points="7.5,0 0,7 15,7"/>
          <polygon points="7.5,5 -2,13 17,13"/>
          <polygon points="7.5,10 -3,17 18,17"/>
        </g>
        <!-- Dashed Blue Line border -->
        <line x1="12" y1="53" x2="178" y2="53" stroke="#1D4ED8" stroke-width="1.6" stroke-dasharray="5 3"/>
        <!-- UN blue helmet & watchtower -->
        <g transform="translate(88,13)">
          <path d="M0,22 C0,8 10,2 22,2 C34,2 44,8 44,22 L47,25 L-3,25 Z" fill="#2A75B3" stroke="#1C3447" stroke-width="1.3"/>
          <path d="M12,18 Q22,12 32,18" fill="none" stroke="#FAF5EA" stroke-width="1.3"/>
          <circle cx="22" cy="14" r="3.5" fill="none" stroke="#FAF5EA" stroke-width="1.2"/>
        </g>
        <!-- Observation post -->
        <rect x="150" y="18" width="18" height="12" fill="#FAF5EA" stroke="#1C3447" stroke-width="1.2"/>
        <rect x="153" y="21" width="12" height="4" fill="#1C3447"/>
        <line x1="154" y1="30" x2="152" y2="48" stroke="#1C3447" stroke-width="1.6"/>
        <line x1="164" y1="30" x2="166" y2="48" stroke="#1C3447" stroke-width="1.6"/>
        ${pinBadge(8, col, 7.5)}
      </svg>`;

    case 9:
      // Deep Space — BepiColombo Mercury 75h orbit: sunlit Mercury, inner planned 58h vs wider 75h ellipse + probe
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#141F2E"/>
        <!-- Stars -->
        <circle cx="38" cy="12" r="0.9" fill="#FAF5EA"/><circle cx="72" cy="8" r="1.1" fill="#DCA03D"/>
        <circle cx="164" cy="11" r="0.9" fill="#FAF5EA"/><circle cx="176" cy="46" r="1" fill="#FAF5EA"/>
        <circle cx="24" cy="48" r="0.8" fill="#FAF5EA"/>
        <!-- Planned 58h inner ring & actual 75h wider orbit -->
        <ellipse cx="98" cy="31" rx="44" ry="16" fill="none" stroke="#6E8799" stroke-width="1" stroke-dasharray="3 3"/>
        <ellipse cx="104" cy="31" rx="68" ry="23" fill="none" stroke="#DCA03D" stroke-width="1.6"/>
        <!-- Mercury planet with crescent shadow & craters -->
        <circle cx="88" cy="31" r="14" fill="#C9A882" stroke="#FAF5EA" stroke-width="0.6"/>
        <path d="M88,17 A14,14 0 0 1 88,45 A9,14 0 0 0 88,17 Z" fill="#3B4958" opacity="0.68"/>
        <circle cx="83" cy="27" r="2.2" fill="#9E7E5B"/><circle cx="90" cy="36" r="1.8" fill="#7D6246"/>
        <!-- BepiColombo spacecraft with solar wings -->
        <g transform="translate(154,19) rotate(-18)">
          <rect x="-12" y="-2" width="10" height="4" fill="#2A75B3" stroke="#FAF5EA" stroke-width="0.6"/>
          <rect x="6" y="-2" width="10" height="4" fill="#2A75B3" stroke="#FAF5EA" stroke-width="0.6"/>
          <rect x="-2" y="-3.5" width="8" height="7" fill="#DCA03D" stroke="#FAF5EA" stroke-width="0.7"/>
        </g>
        <text x="163" y="54" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="9.5" fill="#DCA03D">75h</text>
        ${pinBadge(9, col, 7.5)}
      </svg>`;

    case 10:
      // Berlin — German jobless tops 3.025M (6.4%): Brandenburg Gate & factory roof + rising step curve
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#ECE4D4"/>
        <!-- Brandenburg Gate silhouette -->
        <g fill="#1C3447" opacity="0.22" transform="translate(22,16)">
          <rect x="0" y="6" width="52" height="5"/>
          <rect x="14" y="0" width="24" height="6"/>
          <rect x="3" y="11" width="5" height="27"/><rect x="13" y="11" width="5" height="27"/>
          <rect x="23.5" y="11" width="5" height="27"/><rect x="34" y="11" width="5" height="27"/>
          <rect x="44" y="11" width="5" height="27"/>
        </g>
        <!-- Factory sawtooth silhouette on right -->
        <polygon points="104,54 104,34 122,42 122,34 140,42 140,34 158,42 158,54" fill="#1C3447" opacity="0.18"/>
        <!-- Baseline & rising jobless bar/step curve -->
        <line x1="16" y1="54" x2="178" y2="54" stroke="#1C3447" stroke-width="1.2"/>
        <rect x="32" y="42" width="16" height="12" fill="#8AA0B0"/>
        <rect x="56" y="38" width="16" height="16" fill="#6E8799"/>
        <rect x="80" y="34" width="16" height="20" fill="#4E6B80"/>
        <rect x="104" y="29" width="16" height="25" fill="#1D4ED8"/>
        <rect x="128" y="22" width="18" height="32" fill="#C64732"/>
        <polyline points="40,40 64,36 88,32 112,26 137,18" fill="none" stroke="#14181F" stroke-width="1.8"/>
        <circle cx="137" cy="18" r="3" fill="#C64732" stroke="#FAF5EA" stroke-width="1"/>
        <text x="166" y="25" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="10.5" fill="#991B1B">6.4%</text>
        ${pinBadge(10, col, 7.5)}
      </svg>`;

    case 11:
      // Islamabad — Mecca defense pact talks: 3-nation architectural triad (Faisal Mosque, Riyadh, Istanbul) + shield arcs
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#EFE6D5"/>
        <!-- Linking diplomatic defense arcs -->
        <path d="M44,44 Q95,8 146,44" fill="none" stroke="#376E6B" stroke-width="2" stroke-dasharray="4 2"/>
        <path d="M44,44 Q95,22 146,44" fill="none" stroke="#DCA03D" stroke-width="1.6"/>
        <!-- Left: Faisal Mosque tent-roof silhouette -->
        <g transform="translate(26,30)" fill="#1C3447">
          <polygon points="18,4 0,24 36,24"/>
          <rect x="2" y="2" width="2" height="22"/><rect x="32" y="2" width="2" height="22"/>
        </g>
        <!-- Center: Defense shield emblem -->
        <path d="M84,16 L95,12 L106,16 L106,29 C106,37 95,43 95,43 C95,43 84,37 84,29 Z" fill="#C2410C" stroke="#FAF5EA" stroke-width="1.3"/>
        <polygon points="95,20 97,25 102,25 98,28 99.5,33 95,30 90.5,33 92,28 88,25 93,25" fill="#FAF5EA"/>
        <!-- Right: Istanbul dome & minarets -->
        <g transform="translate(132,26)" fill="#1C3447">
          <path d="M8,28 L8,18 Q20,6 32,18 L32,28 Z"/>
          <rect x="4" y="6" width="2.5" height="22"/><rect x="33.5" y="6" width="2.5" height="22"/>
        </g>
        <rect x="0" y="54" width="190" height="6" fill="#376E6B"/>
        ${pinBadge(11, col, 7.5)}
      </svg>`;

    case 12:
      // Mexico City — Trade surplus narrows on +30.8% imports: container ship, cranes & asymmetric import/export bars
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="60" fill="#E3EDF2"/>
        <!-- Port crane silhouette -->
        <g stroke="#1C3447" stroke-width="1.5" fill="none">
          <line x1="138" y1="44" x2="146" y2="14"/>
          <line x1="154" y1="44" x2="146" y2="14"/>
          <line x1="126" y1="16" x2="174" y2="16"/>
          <line x1="132" y1="16" x2="132" y2="27"/>
        </g>
        <!-- Container ship -->
        <path d="M24,42 L114,42 L106,52 L32,52 Z" fill="#1C3447"/>
        <rect x="36" y="34" width="14" height="8" fill="#C64732"/>
        <rect x="52" y="34" width="14" height="8" fill="#DCA03D"/>
        <rect x="68" y="34" width="14" height="8" fill="#376E6B"/>
        <rect x="84" y="34" width="14" height="8" fill="#7E22CE"/>
        <rect x="44" y="26" width="14" height="8" fill="#376E6B"/>
        <rect x="60" y="26" width="14" height="8" fill="#C64732"/>
        <rect x="96" y="26" width="10" height="16" fill="#FAF5EA" stroke="#1C3447" stroke-width="1"/>
        <!-- Water -->
        <rect x="0" y="51" width="190" height="9" fill="#6F9AB0"/>
        <!-- Import surge arrow -->
        <path d="M132,36 L154,26 L176,12" fill="none" stroke="#7E22CE" stroke-width="2.2"/>
        <polygon points="179,10 171,10 176,17" fill="#7E22CE"/>
        <text x="164" y="42" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="9.5" fill="#7E22CE">+30.8%</text>
        ${pinBadge(12, col, 7.5)}
      </svg>`;

    case 13:
      // Tokyo — Ilia Malinin 114.81 world record: ice rink arcs, spinning airborne skater silhouette & score anchor
      return `<svg viewBox="0 0 190 60" width="100%" height="60" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s13ice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D7E6F0"/>
            <stop offset="100%" stop-color="#F6FAFC"/>
          </linearGradient>
        </defs>
        <rect width="190" height="60" fill="url(#s13ice)"/>
        <!-- Rink boards -->
        <rect x="0" y="0" width="190" height="16" fill="#1C3447"/>
        <line x1="0" y1="16" x2="190" y2="16" stroke="#C64732" stroke-width="1.8"/>
        <!-- Carved ice spiral trails -->
        <path d="M22,52 Q64,34 106,48 T176,42" fill="none" stroke="#8FB2C9" stroke-width="1.5"/>
        <path d="M36,56 Q82,38 124,52" fill="none" stroke="#8FB2C9" stroke-width="1.1" stroke-dasharray="4 3"/>
        <!-- Spinning jump arcs -->
        <ellipse cx="86" cy="30" rx="22" ry="7" fill="none" stroke="#DCA03D" stroke-width="1.4" stroke-dasharray="3 2"/>
        <!-- Dynamic airborne skater silhouette -->
        <g transform="translate(86,28)" fill="#1C3447">
          <circle cx="0" cy="-12" r="3.2"/>
          <path d="M-2,-8 L3,-8 L5,4 L-4,4 Z"/>
          <line x1="-1" y1="-6" x2="-11" y2="-13" stroke="#1C3447" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="2" y1="-6" x2="12" y2="-11" stroke="#1C3447" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="-1" y1="4" x2="-5" y2="16" stroke="#1C3447" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="2" y1="4" x2="9" y2="13" stroke="#1C3447" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        <!-- Rinkside score anchor -->
        <text x="155" y="12" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="10.2" fill="#FACC15">114.81</text>
        ${pinBadge(13, col, 7.5)}
      </svg>`;

    default:
      throw new Error(`No SVG scene defined for story #${story.id}`);
  }
}

// Simplified, accurate world continents for equirectangular 314x202 projection
function renderWorldMap(
  pins: Array<{ story: Story; x: number; y: number }>,
  dots: Array<{ story: Story; x: number; y: number }>
): string {
  const land = '#DDD2BC';
  const stroke = '#B9AD96';
  const sy = (MAP_H / 154).toFixed(4);
  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="314" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg" style="display:block;">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#E5EFF5"/>
    <!-- Graticule -->
    <g stroke="#CFE0EA" stroke-width="0.6">
      <line x1="0" y1="${(44 * MAP_H / 154).toFixed(1)}" x2="${MAP_W}" y2="${(44 * MAP_H / 154).toFixed(1)}"/>
      <line x1="0" y1="${(88 * MAP_H / 154).toFixed(1)}" x2="${MAP_W}" y2="${(88 * MAP_H / 154).toFixed(1)}"/>
      <line x1="0" y1="${(121 * MAP_H / 154).toFixed(1)}" x2="${MAP_W}" y2="${(121 * MAP_H / 154).toFixed(1)}"/>
      <line x1="78.5" y1="0" x2="78.5" y2="${MAP_H}"/>
      <line x1="157" y1="0" x2="157" y2="${MAP_H}"/>
      <line x1="235.5" y1="0" x2="235.5" y2="${MAP_H}"/>
    </g>
    <!-- Continents scaled vertically to match 314x202 projection -->
    <g transform="scale(1, ${sy})" fill="${land}" stroke="${stroke}" stroke-width="0.6" stroke-linejoin="round">
      <!-- Greenland -->
      <path d="M112,8 L136,5 L144,16 L130,27 L117,22 Z"/>
      <!-- North America -->
      <path d="M14,16 L54,14 L92,22 L106,36 L98,48 L88,54 L84,65 L75,68 L69,62 L63,66 L59,56 L51,52 L42,40 L31,34 L18,24 Z"/>
      <!-- Cuba / Caribbean -->
      <path d="M84,63 L93,64 L91,66 L83,65 Z"/>
      <!-- South America -->
      <path d="M88,75 L103,76 L116,86 L124,95 L117,114 L106,134 L98,144 L94,132 L92,110 L85,92 Z"/>
      <!-- UK & Ireland -->
      <path d="M150,28 L156,28 L157,36 L151,37 Z"/>
      <!-- Europe -->
      <path d="M149,47 L153,39 L161,36 L165,24 L176,17 L189,22 L192,34 L196,42 L186,47 L176,48 L171,44 L166,48 L158,45 L153,49 Z"/>
      <!-- Africa -->
      <path d="M148,52 L166,50 L185,54 L195,70 L202,77 L197,94 L190,112 L180,126 L172,124 L167,104 L162,88 L149,82 L142,72 L143,60 Z"/>
      <!-- Madagascar -->
      <path d="M198,105 L202,104 L200,116 L196,115 Z"/>
      <!-- Asia -->
      <path d="M190,19 L236,15 L286,18 L298,28 L286,36 L276,48 L269,58 L260,64 L252,66 L248,74 L242,72 L236,62 L226,64 L222,74 L214,62 L205,58 L198,66 L190,62 L185,54 L188,46 L196,42 L192,30 Z"/>
      <!-- Japan -->
      <path d="M277,42 L283,46 L278,54 L274,52 Z"/>
      <!-- Sumatra / Java / Borneo / Philippines -->
      <path d="M242,84 L250,92 L262,96 L256,98 L244,92 Z"/>
      <path d="M254,82 L264,82 L263,91 L254,90 Z"/>
      <path d="M262,68 L267,69 L267,79 L262,78 Z"/>
      <!-- Australia -->
      <path d="M258,106 L276,101 L292,107 L296,122 L286,133 L268,131 L255,123 Z"/>
      <!-- New Zealand -->
      <path d="M304,129 L310,134 L305,142 L301,139 Z"/>
    </g>
    <!-- 35 Secondary Brief Dots -->
    <g>
      ${dots
        .map(
          (d) =>
            `<circle cx="${d.x}" cy="${d.y}" r="2.7" fill="${REGIONS[d.story.region].color}" stroke="#FAF5EA" stroke-width="0.7" opacity="0.92"/>`
        )
        .join('')}
    </g>
    <!-- 11 Numbered Hero & Medium Pins -->
    <g>
      ${pins
        .map((p) => {
          const fill = REGIONS[p.story.region].color;
          const isHero = p.story.tier === 'hero';
          const r = isHero ? 6.6 : 5.7;
          const fs = isHero ? 7.4 : 6.5;
          return `<g>
            <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="#FAF5EA" stroke-width="1.25"/>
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
  const leftBriefs = briefs.slice(0, 18);
  const rightBriefs = briefs.slice(18, 36);

  // Region bar widths summing nicely across 1004px
  const regionBarHtml = REGION_ORDER.map((code) => {
    const cnt = regionCounts[code];
    const info = REGIONS[code];
    const flexGrow = cnt;
    return `<div class="reg-seg" style="flex:${flexGrow} 0 ${info.minW}px;background:${info.color};">
      <span>${code}</span><strong>${cnt}</strong>
    </div>`;
  }).join('');

  const fieldStripHtml = fieldCounts
    .map(([f, c]) => `<span class="fld-item"><b>${esc(f)}</b> ${c}</span>`)
    .join('<span class="fld-dot">·</span>');

  const kpis = [
    {
      val: '12 JETS',
      color: REGIONS.EU.color,
      cap: 'Norse Atlantic 787-9 leases ended in Oslo bankruptcy',
    },
    {
      val: '+3.73%',
      color: REGIONS.EA.color,
      cap: 'Shanghai Composite jump as China deploys state funds',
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
      val: '155 DRONES',
      color: REGIONS.ME.color,
      cap: 'Overnight Russian drone wave at Ukraine; 110 downed',
    },
  ];

  const utcEvents = [
    ['01:00', 'WELLINGTON', 'NZ hung 65/130'],
    ['03:30', 'CANBERRA', '20% gas bill'],
    ['05:30', 'BEIJING', 'Shanghai +3.7%'],
    ['06:45', 'OSLO', 'Norse bankrupt'],
    ['07:45', 'PARIS', 'CPI cools 2.9%'],
    ['08:55', 'BERLIN', 'Jobless 3.025M'],
    ['11:00', 'ROME', 'UN 16 hotspots'],
    ['15:00', 'WASHINGTON', 'Cloud One hack'],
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
  /* 1. Top Dark Ribbon */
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

  /* 2. Masthead */
  .masthead {
    padding: 5px 12px 4px;
    text-align: center;
    border-bottom: 1.4px solid #14181F;
  }
  .mast-date {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 56px;
    line-height: 0.96;
    font-weight: 700;
    letter-spacing: -0.9px;
    color: #111111;
  }
  .mast-deck {
    margin-top: 3px;
    font-family: Georgia, "Times New Roman", serif;
    font-style: italic;
    font-size: 11.2px;
    color: #991B1B;
    white-space: nowrap;
  }

  /* 3. Region Bar + Field Strip */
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
  .reg-seg strong {
    font-weight: 800;
    opacity: 0.96;
  }
  .fld-strip {
    margin-top: 2.5px;
    font-size: 7.15px;
    color: #3A3F47;
    display: flex;
    align-items: center;
    justify-content: space-between;
    white-space: nowrap;
  }
  .fld-item b { color: #14181F; font-weight: 700; }
  .fld-dot { color: #B4A892; }

  /* 4. 5 Open Key Numbers */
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
    font-size: 22px;
    line-height: 1.02;
    font-weight: 700;
    letter-spacing: -0.4px;
  }
  .kpi-cap {
    margin-top: 1.5px;
    font-size: 7.45px;
    line-height: 1.18;
    color: #2B3038;
  }

  /* 5. UTC Timeline */
  .utc-bar {
    height: 20px;
    background: #1B2330;
    color: #E8E1D3;
    padding: 0 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 7.15px;
    white-space: nowrap;
  }
  .utc-lbl {
    color: #FACC15;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin-right: 4px;
  }
  .utc-ev { display: inline-flex; align-items: center; gap: 2.5px; }
  .utc-t { color: #FACC15; font-weight: 700; }
  .utc-c { color: #FAF5EA; font-weight: 700; }
  .utc-d { color: #C9D2DC; }

  /* 6. 3 Hero Leads */
  .hero-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 6px 12px 5px;
    border-bottom: 1.1px solid #14181F;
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
    outline: 0.7px solid #C8BEA8;
    outline-offset: -0.7px;
    line-height: 0;
  }
  .meta-row {
    margin-top: 3.5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
  }
  .loc-beat {
    font-size: 7.4px;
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
    font-size: 14.4px;
    line-height: 1.12;
    font-weight: 700;
    color: #111111;
  }
  .hero-body {
    margin-top: 3px;
    font-size: 8.2px;
    line-height: 1.24;
    color: #262A30;
  }
  .hero-why {
    margin-top: 3px;
    font-size: 7.45px;
    line-height: 1.18;
    color: #14181F;
    font-weight: 600;
  }
  .why-tag {
    color: #991B1B;
    font-weight: 800;
    letter-spacing: 0.25px;
    margin-right: 2px;
  }

  /* 7. 10 Medium Illustrated Cards (2 x 5) */
  .med-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    padding: 5px 12px 4px;
    border-bottom: 1.1px solid #14181F;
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
  .med-meta { margin-top: 2.5px; }
  .med-meta .loc-beat { font-size: 6.7px; }
  .med-hl {
    margin-top: 1.5px;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10.4px;
    line-height: 1.12;
    font-weight: 700;
    color: #111111;
  }
  .med-body {
    margin-top: 2px;
    font-size: 7.35px;
    line-height: 1.19;
    color: #2B3038;
  }

  /* 8. Bottom Split: Map Left + 36 Digest Briefs Right */
  .bottom-split {
    flex: 1;
    display: grid;
    grid-template-columns: 318px 1fr;
    gap: 10px;
    padding: 5px 12px 4px;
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
    font-size: 7.4px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #14181F;
    margin-bottom: 2px;
  }
  .map-head span:last-child { color: #646A73; font-weight: 600; font-size: 6.9px; }
  .map-box {
    border: 0.8px solid #BFB39C;
    line-height: 0;
    overflow: hidden;
  }
  .map-foot {
    margin-top: 2px;
    display: flex;
    justify-content: space-between;
    font-size: 6.7px;
    font-weight: 700;
    color: #3A3F47;
    letter-spacing: 0.2px;
  }
  .gl-chips {
    margin-top: 3px;
    display: flex;
    gap: 4px;
    justify-content: space-between;
  }
  .gl-chip {
    flex: 1;
    text-align: center;
    background: #334155;
    color: #FAF5EA;
    font-size: 6.6px;
    font-weight: 700;
    padding: 2px 3px;
    border-radius: 2px;
    white-space: nowrap;
  }
  .leg-grid {
    margin-top: 3px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px 6px;
    font-size: 6.75px;
    color: #2B3038;
  }
  .leg-item {
    display: flex;
    align-items: center;
    gap: 3px;
  }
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
    font-size: 7.4px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #14181F;
    margin-bottom: 2px;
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
    font-size: 7.2px;
    line-height: 1.15;
    color: #1F242B;
    white-space: nowrap;
    overflow: hidden;
    max-width: 100%;
  }
  .br-num {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    color: #FAF5EA;
    font-size: 6.3px;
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
    font-size: 5.7px;
    font-weight: 800;
    padding: 0.5px 3px;
    border-radius: 2px;
    flex-shrink: 0;
    letter-spacing: 0.25px;
  }
  .br-clm { background: #FEF2F2; color: #991B1B; border: 0.6px solid #B91C1C; }
  .br-rep { background: #FFF7ED; color: #9A3412; border: 0.6px solid #C2410C; }

  /* 9. Crimson DATE CHECK Audit Box */
  .date-check {
    margin: 2px 12px 3px;
    background: #FFF5F5;
    border: 1.4px solid #B91C1C;
    padding: 3px 8px;
    font-size: 7.2px;
    line-height: 1.24;
    color: #2B1111;
  }
  .dc-tag {
    color: #991B1B;
    font-weight: 800;
    letter-spacing: 0.35px;
    margin-right: 4px;
  }
  .date-check b { color: #7F1D1D; }

  /* 10. Editorial Footer */
  .footer {
    height: 17px;
    padding: 0 12px;
    border-top: 0.8px solid #CFC5B0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 6.55px;
    color: #4B515B;
    background: #F4EEDB;
  }
  .footer b { color: #14181F; }
</style>
</head>
<body>
<div class="page">
  <header class="ribbon">
    <span>THE WORLD IN ONE DAY</span>
    <span class="ribbon-right">49 VERIFIED STORIES · 9 REGIONS · 18 FIELDS · ALL FIRST REPORTED ON FRIDAY 27 NOVEMBER 2026</span>
  </header>

  <section class="masthead">
    <h1 class="mast-date">Friday 27 November 2026</h1>
    <p class="mast-deck">Norse Atlantic files bankruptcy in Oslo · Hackers breach U.S. Air Force Cloud One · Beijing deploys state funds to lift stocks</p>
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
          <span>11 PINS · 35 DOTS · 3 GLOBAL/SPACE</span>
        </div>
        <div class="map-box">${renderWorldMap(pins, dots)}</div>
        <div class="map-foot">
          <span>11 PINS (#1–#5, #7–#8, #10–#13) · 35 DOTS · 3 OFF-MAP</span>
          <span>49 STORIES</span>
        </div>
      </div>
      <div>
        <div class="gl-chips">${globalChipsHtml}</div>
        <div class="leg-grid">${legendHtml}</div>
      </div>
    </div>

    <div class="digest-pane">
      <div class="digest-head">
        <span>WORLD DIGEST · 36 SINGLE-STORY BRIEFS (#14–#49)</span>
        <span>1 LINE = 1 STORY = 1 DATELINE</span>
      </div>
      <div class="digest-cols">
        <div class="digest-col">${leftBriefs.map(renderBriefRow).join('')}</div>
        <div class="digest-col">${rightBriefs.map(renderBriefRow).join('')}</div>
      </div>
    </div>
  </section>

  <section class="date-check">
    <div><span class="dc-tag">DATE CHECK · STRICTLY 27 NOV 2026 ONLY:</span> <b>Excluded Thu 26 Nov:</b> Kuwait drone strike killing 2 Italian technicians; U.S. Thanksgiving storm outages (900k+) &amp; Macy’s parade delay; FIFA cyberattack disclosure; UK reserve letters to 100k veterans; Bank of Korea rate hike to 3.25%.</div>
    <div><b>Excluded Sat 28–30 Nov (Scheduled):</b> Spain snap general election (29 Nov); NASA NG-25 Cygnus ISS launch (29 Nov); Qatar F1 Qualifying &amp; Race (28–29 Nov); Copa Libertadores final (28 Nov); India Q2 FY27 &amp; Canada Q3 GDP official releases (30 Nov).</div>
  </section>

  <footer class="footer">
    <span><b>OFFICIAL</b> authority’s act · <b>CONFIRMED</b> 2+ wires · <b>REPORTED</b> press/exclusive · <b>CLAIM</b> one side’s unverified account</span>
    <span>Maps &amp; drawings original in code, not photographs · Sources: Reuters, AP, BBC, Guardian, Al Jazeera, Kyodo, ESA, UN, INSEE, BA, RBI, INEGI</span>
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
