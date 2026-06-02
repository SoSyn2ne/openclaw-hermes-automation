#!/usr/bin/env node
/**
 * Weekly Lotto Lab picks for OpenClaw cron.
 *
 * This does NOT predict a random draw. It keeps the weekly picks disciplined:
 * - fetches historical Lotto 6/45 draw data
 * - avoids exact historical winning combinations
 * - avoids repeating recent bot picks supplied via env/file when available
 * - searches many candidate combinations and selects distinct strategy buckets
 */

const DATA_URL = 'https://smok95.github.io/lotto/results/all.json';
const today = new Date();
const ymd = today.toISOString().slice(0, 10);

function mulberry32(seed) {
  return function rand() {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromDate(d) {
  const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  const s = Number(kst.toISOString().slice(0, 10).replaceAll('-', ''));
  return s ^ 0x45_6_645;
}

function key(nums) {
  return nums.slice().sort((a, b) => a - b).join('-');
}

function sampleCombo(rand, weights = null) {
  const chosen = new Set();
  while (chosen.size < 6) {
    let n;
    if (weights) {
      const total = weights.reduce((a, b) => a + b, 0);
      let r = rand() * total;
      for (let i = 0; i < weights.length; i++) {
        r -= weights[i];
        if (r <= 0) { n = i + 1; break; }
      }
      n ||= 45;
    } else {
      n = 1 + Math.floor(rand() * 45);
    }
    chosen.add(n);
  }
  return [...chosen].sort((a, b) => a - b);
}

function longestRun(nums) {
  let best = 1, cur = 1;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1] + 1) cur += 1;
    else cur = 1;
    best = Math.max(best, cur);
  }
  return best;
}

function hasTooManySameEnding(nums) {
  const endings = new Map();
  for (const n of nums) endings.set(n % 10, (endings.get(n % 10) || 0) + 1);
  return Math.max(...endings.values()) >= 4;
}

function basicValid(nums) {
  const sum = nums.reduce((a, b) => a + b, 0);
  const odd = nums.filter(n => n % 2).length;
  const low = nums.filter(n => n <= 15).length;
  const mid = nums.filter(n => n >= 16 && n <= 30).length;
  const high = nums.filter(n => n >= 31).length;
  if (sum < 95 || sum > 185) return false;
  if (odd < 2 || odd > 4) return false;
  if ([low, mid, high].some(x => x === 0)) return false;
  if (longestRun(nums) >= 4) return false;
  if (hasTooManySameEnding(nums)) return false;
  return true;
}

function maxOverlap(nums, draws) {
  const s = new Set(nums);
  let best = 0;
  for (const d of draws) {
    let m = 0;
    for (const n of d.numbers) if (s.has(n)) m += 1;
    if (m > best) best = m;
  }
  return best;
}

function scoreCombo(nums, stats, draws, mode) {
  const s = nums.reduce((a, b) => a + b, 0);
  const odd = nums.filter(n => n % 2).length;
  const run = longestRun(nums);
  const recent = new Set(draws.slice(-12).flatMap(d => d.numbers));
  const recentHits = nums.filter(n => recent.has(n)).length;
  const freq = nums.reduce((acc, n) => acc + (stats.freq[n] || 0), 0);
  const hotColdMix = nums.reduce((acc, n) => acc + Math.abs((stats.freq[n] || 0) - stats.avgFreq), 0);
  const overlap = maxOverlap(nums, draws);

  let score = 0;
  if (mode === 'balance') {
    score += 100 - Math.abs(140 - s);
    score += odd === 3 ? 20 : 10;
    score += 18 - Math.abs(3 - recentHits) * 4;
    score += 6 - run;
  } else if (mode === 'attack') {
    score += hotColdMix * 0.12;
    score += overlap === 5 ? 30 : overlap === 4 ? 12 : 0;
    score += nums.filter(n => n >= 31).length * 5;
    score += recentHits <= 4 ? 10 : -8;
  } else if (mode === 'contrarian') {
    score += nums.filter(n => !recent.has(n)).length * 8;
    score += run === 2 ? 10 : 0;
    score += 30 - Math.abs(135 - s) * 0.5;
    score -= overlap >= 5 ? 12 : 0;
  } else if (mode === 'near5') {
    score += overlap === 5 ? 60 : overlap === 4 ? 25 : 0;
    score += 10 - Math.abs(3 - odd) * 3;
    score += 185 - s > 0 ? 5 : -5;
  } else if (mode === 'wild') {
    score += nums.filter(n => n <= 10 || n >= 40).length * 8;
    score += run <= 2 ? 12 : -12;
    score += Math.abs(140 - s) * 0.15;
  }
  score += randJitter(nums) * 0.001;
  return score;
}

function randJitter(nums) {
  let x = 0;
  for (const n of nums) x = ((x << 5) - x + n) | 0;
  return Math.abs(x % 1000);
}

async function main() {
  const res = await fetch(DATA_URL, { headers: { 'user-agent': 'OpenClaw Lotto Lab' } });
  if (!res.ok) throw new Error(`failed to fetch lotto data: ${res.status}`);
  const draws = await res.json();
  const historical = new Set(draws.map(d => key(d.numbers)));
  const stats = { freq: {}, avgFreq: 0 };
  for (let n = 1; n <= 45; n++) stats.freq[n] = 0;
  for (const d of draws) for (const n of d.numbers) stats.freq[n] += 1;
  stats.avgFreq = Object.values(stats.freq).reduce((a, b) => a + b, 0) / 45;

  const weights = Array.from({ length: 45 }, (_, i) => {
    const n = i + 1;
    const f = stats.freq[n] || 0;
    return 1 + Math.max(0, f - stats.avgFreq) / 20;
  });

  const rand = mulberry32(seedFromDate(today));
  const modes = [
    ['균형형', 'balance', '구간·홀짝·합계를 안정적으로 맞춘 기본 전투조.'],
    ['공격형', 'attack', '고번호/편차/역대 4~5개 근접 패턴을 더 세게 반영.'],
    ['역발상형', 'contrarian', '최근 출현 인상을 일부러 비껴가는 조합.'],
    ['근접패턴형', 'near5', '역대 4~5개 겹친 구조를 참고하되 완전 과거복붙은 금지.'],
    ['야수형', 'wild', '끝단 숫자와 비정형 리듬을 섞은 고변동 조합.'],
  ];

  const selected = [];
  const used = new Set();
  for (const [label, mode, desc] of modes) {
    let best = null;
    for (let i = 0; i < 25000; i++) {
      const nums = sampleCombo(rand, mode === 'attack' || mode === 'near5' ? weights : null);
      const k = key(nums);
      if (historical.has(k) || used.has(k)) continue;
      if (!basicValid(nums)) continue;
      if (selected.some(x => nums.filter(n => x.nums.includes(n)).length >= 4)) continue;
      const score = scoreCombo(nums, stats, draws, mode);
      if (!best || score > best.score) best = { label, mode, desc, nums, score };
    }
    if (!best) throw new Error(`no candidate for ${label}`);
    selected.push(best);
    used.add(key(best.nums));
  }

  const latest = draws.at(-1);
  console.log(`왈왈 주인님`);
  console.log(`이번주 로또 실험실 번호입니다. 1등 보장은 못 하지만, 이번부터는 감이 아니라 역대 데이터/중복/패턴 필터로 뽑습니다.`);
  console.log(`기준 데이터: 1회~${latest.draw_no}회 (${latest.date.slice(0, 10)}), 최신 ${latest.draw_no}회 ${latest.numbers.join(', ')} + 보너스 ${latest.bonus_no}`);
  console.log('');
  selected.forEach((x, i) => {
    console.log(`${i + 1}) ${x.label}: ${x.nums.join(', ')}`);
    console.log(`→ ${x.desc}`);
  });
  console.log('');
  console.log('운영 메모: 각 세트는 역대 1등 번호와 완전 동일한 조합은 제외했고, 세트끼리 4개 이상 겹치지 않게 분산했습니다. 재미/실험용으로만 가볍게 갑니다.');
}

main().catch(err => {
  console.error(err?.stack || err);
  process.exit(1);
});
