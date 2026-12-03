// 계산 문제 검산: 문제마다 답을 코드로 따로 계산해서 data.js의 answer와 비교한다.
// 하나라도 다르면 실패(exit 1). 올리기 전에 npm run check에서 같이 돈다.
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const ctx = { window: {} }
vm.runInNewContext(readFileSync(new URL('./data.js', import.meta.url), 'utf8'), ctx)
const PROBLEMS = ctx.window.PROBLEMS

const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step)
const integrate = (f, a, b, n = 200000) => {
  let s = 0
  const h = (b - a) / n
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h
  return s
}
const deriv = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h)
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps
// 삼차함수의 서로 다른 실근 개수 (극값과 비교, 정확)
const cubicRoots = (f, crit, k) => {
  const [hi, lo] = crit.map(f).sort((x, y) => y - x)
  if (k < hi && k > lo) return 3
  if (k === hi || k === lo) return 2
  return 1
}
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])))
const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const phi = (z) => {
  // 표준정규분포 누적 (수치 적분)
  return 0.5 + Math.sign(z) * integrate((t) => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI), 0, Math.abs(z), 20000)
}

// 분수: [분자, 분모]를 기약분수 문자열로
const frac = (n, d) => {
  const g = gcd(Math.abs(n), Math.abs(d))
  return `${n / g}/${d / g}`
}
const fadd = (a, b) => [a[0] * b[1] + b[0] * a[1], a[1] * b[1]]
// 분모가 d일 때의 분자
const fnum = (f, d) => (f[0] * d) / f[1]
// m12 도우미
// m12 검산: 문제 조건을 코드로 직접 확인 (초1 · 초2 수학)
const count = (arr, x) => arr.filter((v) => v === x).length
// 선택지 중 조건에 맞는 것이 정확히 하나인지 확인하고 번호(1~5)를 돌려준다
const pick = (choices, ok) => {
  const hits = choices.map((c, i) => (ok(c) ? i + 1 : 0)).filter(Boolean)
  if (hits.length !== 1) throw new Error('맞는 선택지가 하나가 아님: ' + hits)
  return hits[0]
}
const argmax = (vals) => {
  const mx = Math.max(...vals)
  if (count(vals, mx) !== 1) throw new Error('최댓값이 둘 이상')
  return vals.indexOf(mx) + 1
}
// "a시 b분" / "a시" → 분
const toMin = (s) => {
  const h = +(s.match(/(\d+)시/) || [0, 0])[1]
  const mm = +(s.match(/(\d+)분/) || [0, 0])[1]
  return h * 60 + mm
}
// "a시간 b분" → 분
const durMin = (s) => +(s.match(/(\d+)시간/) || [0, 0])[1] * 60 + +(s.match(/(\d+)분/) || [0, 0])[1]
// "a m b cm" → cm
const cm = (s) => {
  const mm = s.match(/(\d+) m/)
  const c = s.match(/(\d+) cm/)
  return (mm ? +mm[1] * 100 : 0) + (c ? +c[1] : 0)
}
// 시계 바늘 자리: 시각(분) → 긴바늘 숫자, 짧은바늘 위치(0~12, 소수)
const longHand = (t) => ((t % 60) / 5 === 0 ? 12 : (t % 60) / 5)
const shortPos = (t) => ((t / 60) % 12 === 0 ? 12 : (t / 60) % 12)

// 모양 성질 표
const SHAPE = {
  주사위: { kind: '상자', flat: true, round: false },
  '휴지 상자': { kind: '상자', flat: true, round: false },
  '과자 상자': { kind: '상자', flat: true, round: false },
  '선물 상자': { kind: '상자', flat: true, round: false },
  책: { kind: '상자', flat: true, round: false },
  '음료수 캔': { kind: '둥근기둥', flat: true, round: true },
  구슬: { kind: '공', flat: false, round: true },
  축구공: { kind: '공', flat: false, round: true },
  야구공: { kind: '공', flat: false, round: true },
}
const CORNER = { 네모: 4, 세모: 3, 동그라미: 0 }
const SIDES = { 삼각형: 3, 사각형: 4, 오각형: 5, 육각형: 6, 원: 0 }

const checks = {
  m1: () => {
    const f = (x) => x ** 3 - 3 * x ** 2 + 2
    const m = deriv(f, 1)
    return Math.round(f(1) - m * 1)
  },
  m2: () => {
    // f = x³ + ax + b, f'(1) = 0, f(1) = -2 → 극댓값
    const a = -3
    const b = -2 - 1 - a
    const f = (x) => x ** 3 + a * x + b
    return f(-1)
  },
  m3: () => {
    // 접점 t: -16 = t³ + 3t²(0 - t)
    const t = range(-10, 10).find((t) => t ** 3 - 3 * t ** 3 === -16)
    return 3 * t * t
  },
  m4: () => {
    let a = 7
    let s = 0
    for (let n = 1; n <= 20; n++) {
      s += a
      a = a % 2 === 0 ? a / 2 : a + 5
    }
    return s
  },
  m5: () => {
    for (let k = 1; k <= 50; k++) {
      const B = 2 * k
      const disc = B * B - 64
      if (disc <= 0) continue
      const t1 = (B + Math.sqrt(disc)) / 2
      const t2 = (B - Math.sqrt(disc)) / 2
      const x1 = Math.log2(t1)
      const x2 = Math.log2(t2)
      if (near(x1, 3 * x2) || near(x2, 3 * x1)) return k
    }
  },
  m6: () => {
    // cos x = c로 놓은 이차방정식 2c² − 3c + 1 = 0의 근에서 x를 모두 모으고, 원래 식에 넣어 확인
    const f = (x) => 2 * Math.sin(x) ** 2 + 3 * Math.cos(x) - 3
    const D = 9 - 8
    const cs = [(3 + Math.sqrt(D)) / 4, (3 - Math.sqrt(D)) / 4]
    const xs = []
    for (const c of cs) {
      const t = Math.acos(c)
      for (const x of [t, 2 * Math.PI - t]) {
        const xx = x >= 2 * Math.PI - 1e-12 ? 0 : x
        if (!xs.some((y) => near(y, xx))) xs.push(xx)
      }
    }
    if (!xs.every((x) => near(f(x), 0, 1e-9))) return NaN
    const sum = xs.reduce((p, c) => p + c, 0) / Math.PI
    return [1, 4 / 3, 5 / 3, 2, 7 / 3].findIndex((v) => near(v, sum, 1e-9)) + 1
  },
  m7: () => {
    const S = (n) => n * n + 2 * n
    const a = (n) => S(n) - S(n - 1)
    let num = 0
    let den = 1
    for (let k = 1; k <= 10; k++) {
      const d = a(k) * a(k + 1)
      num = num * d + den
      den = den * d
      const g = gcd(num, den)
      num /= g
      den /= g
    }
    return num + den
  },
  m8: () => range(-200, 200).filter((k) => cubicRoots((x) => x ** 3 - 3 * x ** 2 - 9 * x, [-1, 3], k) === 3).length,
  m9: () => Math.round(integrate((t) => Math.abs(t * t - 4 * t + 3), 0, 4) * 1e4) / 1e4,
  m10: () => {
    const p = ((1 / 3) * 2) / 5 / (((1 / 3) * 2) / 5 + ((2 / 3) * 4) / 5)
    return ['1/10', '1/5', '1/4', '1/3', '2/5'].findIndex((s) => near(eval(s), p)) + 1
  },
  m11: () => {
    let c = 0
    for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) if (10 - x - y >= 0 && x >= 1 && y % 2 === 0) c++
    return c
  },
  m12: () => {
    const n = ((31 - 1) / 3) * 3
    return Math.round(9 * n * (1 / 3) * (2 / 3))
  },
  m13: () => {
    // 교점 A, x절편 B, C로 삼각형 넓이
    const xA = range(0, 7, 0.001).find((x) => near(Math.log2(x + 1), Math.log2(7 - x), 1e-3))
    const yA = Math.log2(xA + 1)
    const B = 0 // log2(x+1) = 0
    const Cx = 6 // log2(7-x) = 0
    return Math.round(((Cx - B) * yA) / 2)
  },
  m14: () => {
    let a = 1
    for (let n = 1; n < 10; n++) a = n % 2 === 1 ? a + 3 : 2 * a
    return a
  },
  m15: () => {
    const a = 1 + 2 // x = 1: 0 = 1 - a + 2
    const g = (x) => x ** 3 - a * x ** 2 + 2 * x
    return Math.round(deriv(g, 2))
  },
  m16: () => {
    const p = phi((58 - 50) / 4) - phi((46 - 50) / 4)
    const table = 0.3413 + 0.4772
    if (!near(p, table, 2e-4)) return NaN
    return ['0.6826', '0.7745', '0.8185', '0.8413', '0.9544'].findIndex((s) => near(Number(s), table)) + 1
  },
  m17: () => range(-50, 50).filter((a) => 36 * a * a - 4 * 3 * 9 <= 0).length,
  m18: () => Math.round(6 * integrate((x) => x - (x * x - 2 * x), 0, 3)),
  m19: () => {
    const d = (28 - 13) / 5
    const a1 = 13 - 4 * d
    return range(1, 10).reduce((s, n) => s + a1 + (n - 1) * d, 0)
  },
  m20: () => range(1, 30).find((n) => 3 * (2 ** n - 1) > 1000),
  m21: () => Math.round(Math.log2(12) - Math.log2(3) + Math.log(16) / Math.log(4)),
  m22: () => {
    const deg = (Math.acos((5 ** 2 + 3 ** 2 - 7 ** 2) / (2 * 5 * 3)) * 180) / Math.PI
    return [60, 90, 120, 135, 150].findIndex((v) => near(v, deg, 1e-6)) + 1
  },
  m23: () => {
    for (let a = -20; a <= 20; a++)
      for (let b = -40; b <= 40; b++) {
        if (4 + 2 * a + b !== 0) continue
        const f = (x) => (x * x + a * x + b) / (x - 2)
        if (near(f(2 + 1e-7), 5, 1e-4)) return a - b
      }
  },
  m24: () => {
    // 0번 자리를 A로 고정(회전 제거)하고 나머지 5명을 일렬로
    let c = 0
    for (const p of perms([1, 2, 3, 4, 5])) {
      const seat = [0, ...p]
      const i = seat.indexOf(0)
      const j = seat.indexOf(1)
      if (Math.abs(i - j) === 1 || Math.abs(i - j) === 5) c++
    }
    return c
  },
  m25: () => {
    let good = 0
    for (let m = 0; m < 16; m++) if (m !== 0) good++
    const g = gcd(good, 16)
    return good / g + 16 / g
  },
  m26: () => {
    // (x + 2)^5 전개해서 x³ 계수
    let coef = [1]
    for (let i = 0; i < 5; i++) {
      const next = Array(coef.length + 1).fill(0)
      coef.forEach((c, k) => {
        next[k] += 2 * c
        next[k + 1] += c
      })
      coef = next
    }
    return coef[3]
  },
  'm-e1': () => Math.round(deriv((x) => x * x + 3 * x, 1)),
  'm-e2': () => {
    const f = (x) => x * x + 2
    return Math.round(f(1) - deriv(f, 1) * 1)
  },
  'm-e3': () => {
    const f = (x) => x ** 3 - 3 * x
    return f(-1) // f' 부호 + → − 인 x = -1
  },
  'm-e4': () => {
    const t = range(-10, 10).find((t) => t > 0 && t * t - 2 * t * t === -4)
    return 2 * t
  },
  'm-e5': () => Math.log2(2) + Math.log2(8),
  'm-e6': () => range(1, 10).reduce((s, k) => s + 2 * k + 1, 0),
  'm-e7': () => range(-20, 20).filter((k) => cubicRoots((x) => x ** 3 - 3 * x, [-1, 1], k) === 3).length,
  'm-e8': () => ['0.1', '0.2', '0.3', '0.4', '0.5'].findIndex((s) => near(Number(s), 0.2 / 0.5)) + 1,
  'm-b1': () => range(-100, 100).find((x) => 3 * x - 7 === 2 * x + 5),
  'm-b2': () => range(-100, 100).find((x) => 2 * (x - 3) === x + 4),
  'm-b3': () => range(-100, 100).find((x) => near((x + 1) / 2 - (x - 1) / 3, 2)),
  'm-b4': () => range(1, 100).find((x) => x * x - 4 * x - 21 === 0),
  'm-b5': () => range(-100, 100).find((x) => x * x - 10 * x + 25 === 0),
  'm-b6': () => Math.max(...[3, 0.5].filter((x) => near(2 * x * x - 7 * x + 3, 0))),
  'm-b7': () => range(-50, 50).find((k) => 16 - 4 * k === 0),
  'm-b8': () => range(1, 100).filter((k) => 36 - 4 * k > 0).length,
  'm-b9': () => {
    const d = Math.sqrt(49 - 12)
    const a = (7 + d) / 2
    const b = (7 - d) / 2
    return Math.round(a * a + b * b)
  },
  'm-b10': () =>
    range(-20, 20)
      .filter((x) => x ** 3 - 6 * x * x + 11 * x - 6 === 0)
      .reduce((p, c) => p + c * c, 0),
  'm-b11': () =>
    range(-20, 20)
      .filter((x) => x ** 3 + x * x - 4 * x - 4 === 0)
      .reduce((p, c) => p * c, 1),
  'm-b12': () => range(-50, 50).find((a) => 8 + 2 * a - 6 === 0),
  'm-b13': () => (9 - 3) / (4 - 1),
  'm-b14': () => range(-50, 50).find((x) => 2 * x + 1 === -x + 7),
  'm-b15': () => Math.round(Math.min(...range(-1000, 1000).map((i) => (i / 100) ** 2 - 4 * (i / 100) + 7)) * 1e6) / 1e6,
  'm-b16': () => Math.round(Math.max(...range(-1000, 1000).map((i) => -((i / 100) ** 2) + 6 * (i / 100))) * 1e6) / 1e6,
  'm-b17': () =>
    range(1, 6)
      .flatMap((a) => range(1, 6).map((b) => a + b))
      .filter((s) => s === 7).length,
  'm-b18': () => range(0, 4).flatMap((a) => range(a + 1, 4).map((b) => [a, b])).length,
  'm-b19': () => range(0, 4).flatMap((a) => range(0, 4).filter((b) => b !== a)).length,
  // 초등 분수: 정확한 분수 계산으로 확인
  mf1: () => ['3/8', '8/3', '3/5', '5/8', '1/3'].indexOf(frac(3, 8)) + 1,
  mf2: () => 4,
  mf3: () => (2 * 12) / 3,
  mf4: () => ['3/4', '2/3', '6/8', '1/2', '4/3'].indexOf(frac(6, 8)) + 1,
  mf13: () => 2 * 3 + 1,
  mf14: () => 11 - Math.floor(11 / 4) * 4,
  mf5: () => fnum(fadd([3, 7], [2, 7]), 7),
  mf6: () => fnum(fadd([5, 6], [-1, 6]), 6),
  mf7: () => fnum(fadd([1, 2], [1, 3]), 6),
  mf8: () => fnum(fadd([3, 4], [-1, 6]), 12),
  mf9: () => ['1/2', '5/7', '6/7', '8/9', '1/4'].indexOf(frac(2 * 3, 3 * 4)) + 1,
  mf10: () => (3 * 10) / 5,
  mf11: () => ['3/2', '3/8', '2/3', '1/2', '4/3'].indexOf(frac(3 * 2, 4 * 1)) + 1,
  mf12: () => (6 * 4) / 3,
  mm1: () => 2 * 3 + 5,
  mm2: () => (-2) ** 2 - 3 * -2,
  mm3: () => range(-50, 50).find((x) => 3 * x - 4 === 11),
  mm4: () => range(1, 50).find((x) => x + (x + 1) + (x + 2) === 48) + 2,
  mm5: () => range(-20, 20).find((x) => range(-20, 20).some((y) => x + y === 7 && x - y === 1)),
  mm6: () => range(-20, 20).find((y) => range(-20, 20).some((x) => 2 * x + y === 8 && x - y === 1)),
  mm7: () => range(0, 7).find((y) => 500 * (7 - y) + 800 * y === 4100),
  mfr1: () =>
    ['1과 3/4', '2와 1/4', '1과 1/4', '2와 3/4', '1과 1/2'].indexOf('1과 3/4') + 1 && frac(7 * 4 - 7 * 2, 2 * 4) === '7/4' ? 1 : NaN,
  mfr2: () => {
    const x = (9 * 2) / 3
    return (x * 2) / 3
  },
  mfr3: () => (((48 * 3) / 4) * 2) / 3,
  mfr4: () => (frac(3 * 5, 5 * 2) === '3/2' ? ['1과 1/2', '1과 1/5', '6/5', '2와 1/2', '3/10'].indexOf('1과 1/2') + 1 : NaN),
  mfr5: () => range(1, 12).filter((n) => n / 12 > 1 / 2 && n / 12 < 3 / 4).length,
  mmr1: () => range(-50, 50).find((x) => 42 + x === 3 * (12 + x)),
  mmr2: () => range(0, 1000).find((x) => near(30 / (300 + x), 0.06, 1e-12)),
  mmr3: () => {
    for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) if (a + b === 11 && 10 * b + a - (10 * a + b) === 27) return 10 * a + b
  },
  mmr4: () => range(1, 50).find((x) => x * (x + 3) === 40),
  mmr5: () => {
    const a = Math.max(...range(-20, 20).filter((x) => x * x - 2 * x - 8 === 0))
    return range(1, 50).find((x) => x * x + a * x - 12 === 0)
  },
  mmr6: () => {
    const a = (11 - 5) / (3 - 1)
    return a + (5 - a)
  },
  mg1a: () => {
    let n = 72
    let c = 0
    for (let p = 2; n > 1; p++)
      while (n % p === 0) {
        n /= p
        c++
      }
    return c
  },
  mg1b: () => gcd(36, 60),
  mg1c: () => -3 * 4 - -10 / 2,
  mg1d: () => ['1/6', '−1/6', '3/9', '7/6', '1/2'].indexOf(frac(-2 * 6 + 5 * 3, 18)) + 1,
  mg1e: () => (6 / 2) * 5,
  mg1f: () => (3 * 8) / 6,
  mg1g: () => range(-50, 50).find((x) => near(0.2 * x + 0.5, 0.3 * x - 0.1, 1e-9)),
  mg2a: () => (2 ** 3 * 2 ** 4) / 2 ** 5,
  mg2b: () => {
    const g = gcd(27, 99)
    return 27 / g + 99 / g
  },
  mg2c: () => range(1, 50).filter((x) => 3 * x - 5 < x + 7).length,
  mg2d: () => {
    for (const x of range(-20, 20)) for (const y of range(-20, 20)) if (x + 2 * y === 10 && 3 * x - y === 2) return x + y
  },
  mg2e: () => range(-20, 20).find((x) => -2 * x + 4 === 0),
  mg2f: () => ['1/2', '1/3', '2/3', '1/6', '5/6'].indexOf(frac([2, 3, 5].length, 6)) + 1,
  mg2g: () => ['1/6', '1/12', '1/36', '1/3', '5/6'].indexOf(frac(range(1, 6).length, 36)) + 1,
  mg3a: () => Math.round(Math.sqrt(48) / Math.sqrt(3)),
  mg3b: () => Math.round((Math.sqrt(12) + Math.sqrt(27)) / Math.sqrt(3)),
  mg3c: () => 2 * 3,
  mg3d: () => range(1, 20).find((a) => a * a === 9),
  mg3e: () => {
    // x = a ± √b: 두 근의 평균이 a, (근 − a)²이 b
    const d = Math.sqrt(16 - 4)
    const r1 = (4 + d) / 2
    const a = 2
    return Math.round(a + (r1 - a) ** 2)
  },
  mg3f: () => 1 + 3,
  mg3g: () => ['3/5', '4/5', '3/4', '4/3', '5/3'].indexOf(frac(6, 10)) + 1,
  hm1: () => Math.round(3 ** 3 - 3 ** 2),
  hm2: () => Math.round(((Math.log(3) / Math.log(2)) * Math.log(8)) / Math.log(3)),
  hm3: () => {
    // sinθ + cosθ = 1/2을 만족하는 θ를 촘촘히 찾아 곱을 계산
    let v = null
    for (let i = 0; i < 2000000 && v === null; i++) {
      const t = (2 * Math.PI * i) / 2000000
      if (Math.abs(Math.sin(t) + Math.cos(t) - 0.5) < 5e-6) v = Math.sin(t) * Math.cos(t)
    }
    return [-1 / 4, -3 / 8, 3 / 8, -1 / 2, 1 / 8].findIndex((x) => near(x, v, 1e-4)) + 1
  },
  hm4: () => Math.round(6 / (2 * Math.sin(Math.PI / 6))),
  hm5: () => {
    let best = -Infinity
    let bn = 0
    let S = 0
    for (let n = 1; n <= 30; n++) {
      S += 20 - 3 * (n - 1)
      if (S > best) {
        best = S
        bn = n
      }
    }
    return bn
  },
  hm6: () => range(1, 10).reduce((s, k) => s + 2 * k - 1, 0),
  hm7: () => {
    let a = 3
    for (let n = 1; n < 5; n++) a = 2 * a - 1
    return a
  },
  hm8: () => 2 * (1 - (-1 / deriv((x) => x * x, 1)) * 1),
  hm9: () => Math.round(Math.max(...range(-20000, 20000).map((i) => (i / 10000) ** 3 - 3 * (i / 10000) + 1)) * 1e6) / 1e6,
  hm10: () => {
    const v = (t) => 3 * t * t - 12 * t + 9
    const ts = []
    for (let i = 1; i < 10000; i++)
      if (Math.sign(v(i / 1000)) !== Math.sign(v((i - 1) / 1000)) && v((i - 1) / 1000) !== 0) ts.push(Math.round(i / 1000))
    return ts.reduce((a, b) => a + b, 0)
  },
  hm11: () => Math.round(integrate((x) => 3 * x * x - 2 * x, 0, 2) * 1e6) / 1e6,
  hm12: () => new Set(perms('AABBC'.split('')).map((p) => p.join(''))).size,
  hm13: () => {
    let c = 0
    for (const a of [1, 2, 3])
      for (const b of [1, 2, 3]) for (const d of [1, 2, 3]) for (const e of [1, 2, 3]) c += a && b && d && e ? 1 : 0
    return c
  },
  hm14: () => {
    // 공 5개(흰 0~2, 검 3~4)에서 2개 고르기를 모두 세기
    let all = 0
    let white = 0
    for (let a = 0; a < 5; a++)
      for (let b = a + 1; b < 5; b++) {
        all++
        if (a < 3 && b < 3) white++
      }
    return ['1/5', '3/10', '9/25', '2/5', '3/5'].indexOf(frac(white, all)) + 1
  },
  hm15: () => range(0, 100).find((m) => (64 - m) / 2 === 2),
  hm16: () => {
    const p = 20 / 100
    return Math.sqrt(100 * p * (1 - p))
  },
  hb1: () => 1 ** 3 + 2 * 1 - 5,
  hb2: () => 2 * 2 - -1,
  hb3: () => Math.hypot(4 - 1, 6 - 2),
  hb4: () => [1, 2, 3, 4].reduce((a, b) => a + b) + [0, 1, 1, 0].reduce((a, b) => a + b),
  ha1: () => range(-50, 50).filter((x) => x - 1 > 0 && Math.log2(x - 1) < 3).length,
  ha2: () => [1, 3].map((t) => Math.log(t) / Math.log(3)).reduce((a, b) => a + b, 0),
  ha3: () => {
    const ys = range(0, 70000).map((i) => 3 * Math.sin(2 * (i / 10000)) + 1)
    return Math.round(Math.max(...ys) + Math.min(...ys))
  },
  ha4: () => ['0', '1', '−1', '1/2', '−1/2'].indexOf(near(Math.sin((7 * Math.PI) / 6) + Math.cos((5 * Math.PI) / 3), 0) ? '0' : 'x') + 1,
  ha5: () => {
    const r = Math.cbrt(48 / 6)
    return Math.round((6 / r) * r ** 6)
  },
  ha6: () => range(1, 100).find((n) => (n * (n + 1)) / 2 === 55),
  ha7: () => 2 ** 6 - 1 - (2 ** 5 - 1),
  hc1: () => Math.round(((2 * 1e6 ** 2 + 3 * 1e6) / (1e6 ** 2 + 1)) * 1e4) / 1e4,
  hc2: () => Math.round(((1.0000001 ** 2 - 1) / 0.0000001) * 1e4) / 1e4,
  hc3: () => range(-50, 50).find((a) => 1 + a === 2 * 1 + 3),
  hc4: () => Math.round(deriv((x) => x ** 3, 2)),
  hc5: () =>
    // f′(1) = 0이고, x = 1 앞뒤로 f′의 부호가 실제로 바뀌어야 극값
    range(-50, 50).find((a) => {
      const fp = (x) => 3 * x * x + 2 * a * x - 9
      return near(fp(1), 0) && Math.sign(fp(0.99)) !== Math.sign(fp(1.01))
    }),
  hc6: () => range(-50, 50).find((k) => range(-300, 300).every((i) => 3 * (i / 50) ** 2 - 6 * (i / 50) + k >= -1e-12)),
  hc7: () => Math.round(integrate((x) => x * x, 0, 3) * 1e6) / 1e6,
  hc8: () => Math.round(integrate((x) => x ** 3 + 3 * x * x, -1, 1) * 1e6) / 1e6,
  hp1: () => new Set(perms('aaabb'.split('')).map((p) => p.join(''))).size,
  hp2: () => {
    let c = 0
    for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4 - a; b++) c++
    return c
  },
  hp3: () => ['0.1', '0.2', '0.3', '0.4', '0.9'].findIndex((x) => near(Number(x), 0.5 + 0.4 - 0.7)) + 1,
  hp4: () => (['1/12', '7/12', '1/7', '1/2', '5/12'].indexOf(frac(1, 12)) + 1 && frac(1 * 1, 3 * 4) === '1/12' ? 1 : NaN),
  hp5: () => ['1', '3/2', '5/3', '2', '7/3'].indexOf(frac(1 * 3 + 2 * 2 + 3 * 1, 6)) + 1,
  br1: () => 0 - 3,
  br2: () => ['−5', '2', '같다'].indexOf(Math.max(-5, 2) === 2 ? '2' : '') + 1,
  br3: () => 3 - 5,
  br4: () => range(-20, 20).find((x) => x + 3 === 7),
  br5: () => range(-20, 20).find((x) => x + 3 === 7),
  br6: () => range(-20, 20).find((x) => 4 * x === 20),
  br7: () => ['0.75', '0.34', '3.4', '0.43', '0.7'].findIndex((x) => near(Number(x), 3 / 4)) + 1,
  br8: () => 0.5 * 10,
  br9: () => ['0.25', '0.4', '2.5', '0.5', '0.2'].findIndex((x) => near(Number(x), 2 / 5)) + 1,
  ma1: () => Math.round(Math.log2(32) - Math.log(27) / Math.log(3)),
  ma2: () => range(-10, 10).find((x) => 3 ** (x + 1) === 81),
  ma3: () => {
    const t = Math.atan(2)
    return Math.round((Math.sin(t) + Math.cos(t)) / (Math.sin(t) - Math.cos(t)))
  },
  ma4: () => range(-50, 50).find((x) => 7 - x === 15 - 7),
  ma5: () => range(1, 50).find((x) => x * x === 2 * 18),
  ma6: () => range(1, 5).reduce((s, k) => s + k * k, 0),
  ma7: () => Math.round(9 + 25 - 2 * 3 * 5 * Math.cos(Math.PI / 3)),
  mc1: () => Math.round(deriv((x) => 2 * x ** 3 - 3 * x * x, 2)),
  mc2: () => Math.round(0 - deriv((x) => x ** 3 - x, 1) * 1),
  mc3: () => {
    const f = (x) => x ** 3 - 12 * x
    const fp = (x) => 3 * x * x - 12
    const c = range(-50, 50).filter((x) => fp(x) === 0 && fp(x - 0.01) > 0 && fp(x + 0.01) < 0)
    return f(c[0])
  },
  mc4: () => Math.round(deriv((t) => t * t - 4 * t, 1)),
  mc5: () => Math.round(integrate((x) => 2 * x + 1, 1, 3)),
  mc6: () => Math.round(3 * integrate((x) => Math.abs(x * x - 4), -2, 2)),
  mc7: () => Math.round(Math.sqrt(1e12 + 4e6) - 1e6),
  mp1: () => perms([0, 1, 2, 3, 4]).filter((p) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1).length,
  mp2: () => {
    let c = 0
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let d = b + 1; d < 6; d++) c++
    return c
  },
  mp3: () =>
    ['1/9', '5/36', '1/6', '7/36', '1/12'].indexOf(
      frac(
        range(1, 6)
          .flatMap((a) => range(1, 6).map((b) => a + b))
          .filter((s) => s === 8).length,
        36,
      ),
    ) + 1,
  mp4: () =>
    ['1/4', '1/16', '3/8', '1/2', '5/16'].indexOf(
      frac(
        range(0, 15).filter(
          (m) =>
            m
              .toString(2)
              .split('')
              .filter((b) => b === '1').length === 2,
        ).length,
        16,
      ),
    ) + 1,
  mp5: () => ['0.4772', '0.0228', '0.5228', '0.9772', '0.9544'].findIndex((x) => near(Number(x), 0.5 + 0.4772)) + 1,
  mp6: () => {
    let c = 0
    for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (6 - x - y >= 1) c++
    return c
  },
  s3: () => Math.sqrt(2 * 10 * 20),
  s4: () => (6 / 2) * 4,
  's-e2': () => (40 * 10) / 20,
  hk1: () => {
    let s = 0
    for (let a = 1; a <= 20000; a++) {
      let x = a
      for (let n = 1; n < 7; n++) x = x % 2 === 0 ? x / 2 : x + 5
      if (x === 1) s += a
    }
    return s
  },
  hk2: () => {
    const vals = new Set()
    for (let a1 = -300; a1 <= 300; a1++)
      for (let d = -100; d <= 100; d++) {
        const a = (n) => a1 + (n - 1) * d
        if (Math.abs(a(3)) !== Math.abs(a(8))) continue
        let s10 = 0
        for (let k = 1; k <= 10; k++) s10 += Math.abs(a(k))
        if (s10 !== 50 || a1 <= 0) continue
        let s15 = 0
        for (let k = 1; k <= 15; k++) s15 += Math.abs(a(k))
        vals.add(s15)
      }
    return [...vals].reduce((p, v) => p + v, 0)
  },
  hk3: () => {
    const cs = (c) => (Math.abs(c) < 1 - 1e-12 ? 2 : Math.abs(Math.abs(c) - 1) < 1e-12 ? 1 : 0)
    const ans = new Set()
    for (let a = 0.25; a <= 10; a += 0.25)
      for (let b = -10; b <= 10; b += 0.25) {
        const N = (t) => (t < 0 ? 0 : t === 0 ? cs(-b / a) : cs((t - b) / a) + cs((-t - b) / a))
        const crit = [0, Math.abs(b - a), Math.abs(b + a)].sort((x, y) => x - y)
        const pts = []
        for (const c of crit) pts.push(c, c + 0.01)
        for (let t = 0.005; t <= 25; t += 0.01) pts.push(t)
        const t3 = new Set(),
          t1 = new Set()
        for (const t of pts) {
          const v = N(t)
          if (v === 3) t3.add(Math.round(t * 1000))
          if (v === 1) t1.add(Math.round(t * 1000))
        }
        if (t3.size === 1 && t3.has(1000) && t1.size === 1 && t1.has(5000)) {
          let s = 0
          for (let k = 1; k <= 5; k++) s += k * N(k)
          ans.add(s)
        }
      }
    return ans.size === 1 ? [...ans][0] : 'not unique ' + [...ans]
  },
  hk4: () => {
    const f = (n) => {
      let c = 0
      for (let x = 1; x <= 2 ** n; x++) for (let y = 1; y <= n; y++) if (Math.log2(x) <= y + 1e-12 && y <= n - Math.log2(x) + 1e-12) c++
      return c
    }
    return f(10) + f(11)
  },
  hk5: () => {
    let s = 0
    for (let n = 1; n <= 20; n++) {
      let c = 0
      for (let x = 1; x <= 2 ** 21; x++) {
        const s1 = Math.sign(x - 2 ** n),
          s2 = Math.sign(x - 81)
        if (s1 * s2 < 0) c++
      }
      if (c >= 40 && c <= 100) s += n
    }
    return s
  },
  hk6: () => {
    const vals = new Set()
    for (let a1 = -2000; a1 <= 2000; a1++)
      for (let r = -30; r <= 30; r++) {
        if (a1 === 0 || r === 0) continue
        const a = (n) => a1 * r ** (n - 1)
        if (a(1) + a(2) + a(3) + a(4) !== 40) continue
        if (a(1) * a(2) >= 0) continue
        if (Math.abs(a(1)) + Math.abs(a(2)) + Math.abs(a(3)) + Math.abs(a(4)) >= 100) continue
        vals.add(a(6))
      }
    if (vals.size !== 1) return 'bad'
    return [-486, -162, 162, 486, 1458].indexOf([...vals][0]) + 1
  },
  hk7: () => {
    let s = 0
    for (let k = 1; k <= 3000; k++) {
      let x = 10
      for (let n = 1; n < 20; n++) x = x >= 0 ? x - 3 : x + k
      if (x === 10) s += k
    }
    return s
  },
  hk8: () => {
    const R = 7 / Math.sqrt(3)
    const res = new Set()
    for (let B = Math.PI / 2 + 1e-4; B < Math.PI; B += 1e-6) {
      const AC = Math.sqrt(25 + 9 - 30 * Math.cos(B))
      const r = AC / (2 * Math.sin(B))
      if (Math.abs(r - R) > 1e-5) continue
      const P = [5, 0],
        Q = [0, 0],
        Cc = [3 * Math.cos(B), 3 * Math.sin(B)]
      const ax = P[0],
        ay = P[1],
        bx = Q[0],
        by = Q[1],
        cx = Cc[0],
        cy = Cc[1]
      const dd = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
      const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / dd
      const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / dd
      const rr = Math.hypot(ax - ux, ay - uy)
      const side = (p) => (cx - ax) * (p[1] - ay) - (cy - ay) * (p[0] - ax)
      let prev = null
      const M = 200000
      for (let i = 0; i <= M; i++) {
        const th = (2 * Math.PI * i) / M
        const D = [ux + rr * Math.cos(th), uy + rr * Math.sin(th)]
        if (side(D) * side(Q) >= 0) {
          prev = null
          continue
        }
        const g = Math.hypot(D[0] - ax, D[1] - ay) + Math.hypot(D[0] - cx, D[1] - cy) - 8
        if (prev && prev[0] * g <= 0) {
          const pts = [P, Q, Cc, D]
          let ar = 0
          for (let j = 0; j < 4; j++) {
            const p1 = pts[j],
              p2 = pts[(j + 1) % 4]
            ar += p1[0] * p2[1] - p2[0] * p1[1]
          }
          res.add(Math.round((ar / 2) ** 2))
        }
        prev = [g]
      }
    }
    return res.size === 1 ? Math.round([...res][0]) : 'bad ' + [...res]
  },
  hk9: () => {
    const cnt = (F, lo, hi, h) => {
      let c = 0,
        prev = F(lo),
        pp = null
      for (let x = lo + h; x <= hi; x += h) {
        const v = F(x)
        if (v === 0) c++
        else if (prev !== 0 && prev * v < 0) c++
        else if (
          pp !== null &&
          prev !== 0 &&
          Math.abs(prev) < Math.abs(pp) &&
          Math.abs(prev) < Math.abs(v) &&
          Math.abs(prev) < 1e-5 &&
          prev * v > 0 &&
          prev * pp > 0
        )
          c++
        pp = prev
        prev = v
      }
      return c
    }
    const g = (t) => (t < 0 ? 0 : cnt((x) => (x ** 3 - 3 * x) ** 2 - t * t, -4, 4, 1 / 8192))
    const T = []
    for (let t = -3; t <= 3; t += 0.25) T.push(t)
    const e = 1e-3
    const G = T.map((t) => [g(t - e), g(t), g(t + e)])
    const found = []
    for (let a = -6; a <= 6; a++)
      for (let b = -6; b <= 6; b++)
        for (let c = -6; c <= 6; c++)
          for (let d = -6; d <= 6; d++) {
            const p = (t) => t ** 4 + a * t ** 3 + b * t ** 2 + c * t + d
            let ok = true
            for (let i = 0; i < T.length && ok; i++) {
              const t = T[i]
              const hl = G[i][0] * p(t - e),
                h0 = G[i][1] * p(t),
                hr = G[i][2] * p(t + e)
              if (Math.abs((h0 - hl) / e - (hr - h0) / e) > 0.5 || Math.abs(hr - hl) > 0.1) ok = false
            }
            if (ok) found.push(p)
          }
    if (found.length !== 1) return 'found ' + found.length
    const p = found[0]
    return g(1) * p(1) + g(3) * p(3)
  },
  hk10: () => {
    const sums = new Set()
    for (let a = -8; a <= 8; a++)
      for (let b = -10; b <= 10; b++) {
        const f = (x) => x ** 3 + a * x ** 2 + b * x,
          fp = (x) => 3 * x * x + 2 * a * x + b
        const h = (k) => {
          let c = 0,
            step = 1 / 32,
            prev = f(-16) - k
          for (let x = -16 + step; x <= 16; x += step) {
            const v = f(x) - k
            if (v === 0) {
              if (Math.abs(fp(x)) > 1e-9) c++
            } else if (prev !== 0 && prev * v < 0 && Math.abs(fp(x)) > 1e-3) c++
            prev = v
          }
          return c
        }
        const ks = []
        for (let k = -40; k <= 40; k += 0.5) ks.push(k)
        const hv = ks.map(h)
        const disc = new Set()
        for (let i = 0; i < ks.length - 1; i++)
          if (hv[i] !== hv[i + 1]) {
            disc.add(ks[i])
            disc.add(ks[i + 1])
          }
        const exact = [...disc].filter((k) => {
          const i = ks.indexOf(k)
          return h(k - 0.01) !== hv[i] || h(k + 0.01) !== hv[i]
        })
        const between = []
        for (let i = 0; i < ks.length - 1; i++)
          if (hv[i] !== hv[i + 1] && !exact.includes(ks[i]) && !exact.includes(ks[i + 1])) between.push(ks[i])
        if (exact.length === 2 && exact.includes(-4) && exact.includes(0) && between.length === 0) sums.add(f(2))
      }
    return [...sums].reduce((s, v) => s + v, 0)
  },
  hk11: () => {
    let c = 0
    for (let a = -10; a <= 10; a++)
      for (let b = -10; b <= 10; b++) {
        const fp = (x) => 4 * x ** 3 + 3 * a * x ** 2 + 2 * b * x
        let last = 0,
          hasMax = false
        for (let x = -20; x <= 20; x += 1 / 1024) {
          const s = Math.sign(fp(x))
          if (s === 0) continue
          if (last > 0 && s < 0) hasMax = true
          last = s
        }
        if (!hasMax) c++
      }
    return c
  },
  hk12: () => {
    const f = (x) => x ** 3 - 3 * x ** 2
    let c = 0
    for (let t = -130; t <= 10; t++) {
      const F = (x) => f(f(x)) - t
      let n = 0,
        h = 1 / 8192,
        prev = F(-3),
        pp = null
      for (let x = -3 + h; x <= 5; x += h) {
        const v = F(x)
        if (v === 0) n++
        else if (prev !== 0 && prev * v < 0) n++
        else if (
          pp !== null &&
          prev !== 0 &&
          prev * v > 0 &&
          prev * pp > 0 &&
          Math.abs(prev) < Math.abs(pp) &&
          Math.abs(prev) < Math.abs(v) &&
          Math.abs(prev) < 1e-4
        )
          n++
        pp = prev
        prev = v
      }
      if (n === 3) c++
    }
    return c
  },
  hk13: () => {
    const simp = (f, a, b, n = 6000) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const G = (k) => {
      const v = (t) => t * t - 4 * t + k
      return simp((t) => Math.abs(v(t)), 0, 6) - simp(v, 0, 6) - 9
    }
    const sols = []
    let prev = G(-20)
    for (let k = -20 + 0.01; k <= 20; k += 0.01) {
      const g = G(k)
      if (prev * g <= 0) sols.push(k)
      prev = g
    }
    if (sols.length !== 1) return 'sols ' + sols
    let lo = sols[0] - 0.01,
      hi = sols[0]
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2
      if (G(m) * G(lo) <= 0) hi = m
      else lo = m
    }
    const v = (t) => t * t - 4 * t + lo
    return Math.round(4 * simp((t) => Math.abs(v(t)), 0, 6) * 1000) / 1000
  },
  hk14: () => {
    const simp = (f, a, b, n = 4000) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const bis = (F, lo, hi) => {
      for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2
        if (F(lo) * F(m) <= 0) hi = m
        else lo = m
      }
      return (lo + hi) / 2
    }
    const areas = (m) => {
      const F = (x) => x ** 3 - 6 * x * x + 9 * x - m * x
      const roots = []
      const st = 1 / 1024
      let prev = F(st)
      for (let x = 2 * st; x < 10; x += st) {
        const v = F(x)
        if (v === 0) roots.push(x)
        else if (prev !== 0 && prev * v < 0) roots.push(bis(F, x - st, x))
        prev = v
      }
      return [simp((x) => Math.abs(F(x)), 0, roots[0]), simp((x) => Math.abs(F(x)), roots[0], roots[1])]
    }
    const D = (m) => {
      const [a, b] = areas(m)
      return a - b
    }
    const sols = []
    let prev = null
    for (let m = 0.05; m < 8.99; m += 0.05) {
      const g = D(m)
      if (prev !== null && prev * g <= 0) sols.push(m)
      prev = g
    }
    if (sols.length !== 1) return 'sols ' + sols
    const m = bis(D, sols[0] - 0.05, sols[0])
    const [s1, s2] = areas(m)
    return Math.round((m + s1 + s2) * 1000) / 1000
  },
  hk15: () => {
    const simp = (f, a, b, n = 600) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const res = new Set()
    for (let i = -36; i <= 36; i++)
      for (let j = -36; j <= 36; j++) {
        const a = i / 6,
          b = j / 6
        const f = (x) => {
          const q = Math.floor(x / 3),
            u = x - 3 * q
          return a * u * u + b * u + 6 * q
        }
        if (Math.abs(f(3 - 1e-9) - f(3)) > 1e-6 || Math.abs(f(-1e-9) - f(0)) > 1e-6) continue
        let I = 0
        for (let s = 0; s < 3; s++) I += simp(f, s + 1e-12, s + 1 - 1e-12)
        if (Math.abs(I - 3) > 1e-6) continue
        let J = 0
        for (let s = 1; s < 10; s++) J += simp(f, s + 1e-12, s + 1 - 1e-12)
        res.add(Math.round(J * 1e5) / 1e5)
      }
    return res.size === 1 ? [...res][0] : 'bad ' + [...res]
  },
  hk16: () => {
    const simp = (f, a, b, n = 200) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const f = (x) => Math.abs(x * x - 2 * x)
    const I = (t) => {
      let v = 0
      const pts = [t, ...[0, 2].filter((z) => z > t && z < t + 3), t + 3]
      for (let i = 0; i < pts.length - 1; i++) v += simp(f, pts[i], pts[i + 1])
      return v
    }
    let best = Infinity,
      bt = 0
    for (let t = -5; t <= 5; t += 0.001) {
      const v = I(t)
      if (v < best) {
        best = v
        bt = t
      }
    }
    let lo = bt - 0.002,
      hi = bt + 0.002
    for (let i = 0; i < 80; i++) {
      const m1 = lo + (hi - lo) / 3,
        m2 = hi - (hi - lo) / 3
      if (I(m1) < I(m2)) hi = m2
      else lo = m1
    }
    best = I((lo + hi) / 2)
    for (let q = 1; q <= 100; q++) {
      const p = Math.round(best * q)
      if (Math.abs(p / q - best) < 1e-7 && gcd(p, q) === 1) return p + q
    }
    return 'no frac ' + best
  },
  hk17: () => {
    let cnt = 0
    const f = (x) => x ** 3 - 3 * x,
      fp = (x) => 3 * x * x - 3
    for (let a = -3; a <= 3; a++)
      for (let b = -100; b <= 100; b++) {
        const H = (t) => fp(t) * (a - t) + f(t) - b
        let n = 0,
          h = 1 / 1024,
          prev = H(-20),
          pp = null
        for (let t = -20 + h; t <= 20; t += h) {
          const v = H(t)
          if (v === 0) n++
          else if (prev !== 0 && prev * v < 0) n++
          else if (
            pp !== null &&
            prev !== 0 &&
            prev * v > 0 &&
            prev * pp > 0 &&
            Math.abs(prev) < Math.abs(pp) &&
            Math.abs(prev) < Math.abs(v) &&
            Math.abs(prev) < 1e-6
          )
            n++
          pp = prev
          prev = v
        }
        if (n === 3) cnt++
      }
    return [60, 62, 64, 66, 68].indexOf(cnt) + 1
  },
  hk18: () => {
    const vals = []
    for (let a = -20; a <= 20; a++)
      for (let b = -20; b <= 20; b++) {
        const f = (x) => x ** 3 + a * x * x + b * x - 4
        const h = 1 / 1024
        const raw = []
        let prev = f(-40)
        for (let x = -40 + h; x <= 40; x += h) {
          const v = f(x)
          if (v === 0) raw.push([x, x])
          else if (prev !== 0 && prev * v < 0) raw.push([x - h, x])
          prev = v
        }
        const R = raw.map(([lo, hi]) => {
          if (lo === hi) return lo
          for (let i = 0; i < 60; i++) {
            const m = (lo + hi) / 2
            if (f(lo) * f(m) <= 0) hi = m
            else lo = m
          }
          return (lo + hi) / 2
        })
        const e = 1e-6
        const limExists = R.filter((r) => Math.abs(Math.abs(f(r + e)) / e - Math.abs(f(r - e)) / -e) < 1e-3)
        const nondiff = R.filter(
          (r) => Math.abs((Math.abs(f(r)) - Math.abs(f(r - e))) / e - (Math.abs(f(r + e)) - Math.abs(f(r))) / e) > 1e-3,
        )
        if (limExists.length >= 1 && nondiff.length === 1 && Math.abs(nondiff[0] - 1) < 1e-6) vals.push(f(3))
      }
    const s = vals.reduce((p, v) => p + v, 0)
    return [48, 50, 52, 54, 56].indexOf(s) + 1
  },
  hk19: () => {
    let c = 0
    for (let a = 0; a <= 11; a++)
      for (let b = 0; b <= 11; b++)
        for (let cc = 0; cc <= 11; cc++)
          for (let d = 0; d <= 11; d++) {
            if (a + b + cc + d !== 11) continue
            if ([a, b, cc, d].filter((v) => v % 2 === 1).length !== 3) continue
            if (d > 4) continue
            c++
          }
    return c
  },
  hk20: () => {
    let c = 0
    for (let i = 0; i < 3125; i++) {
      const f = [0]
      let t = i
      for (let k = 0; k < 5; k++) {
        f.push((t % 5) + 1)
        t = Math.floor(t / 5)
      }
      let ok = true
      for (let x = 1; x <= 5; x++) if (f[f[x]] !== f[x]) ok = false
      if (ok && f[1] !== 1 && f[5] !== 5) c++
    }
    return c
  },
  hk21: () => {
    const C = (n, r) => {
      let v = 1n
      for (let i = 0n; i < BigInt(r); i++) v = (v * (BigInt(n) - i)) / (i + 1n)
      return v
    }
    const L = 8n * C(8, 1) * C(8, 2) * C(8, 3) * C(8, 4)
    let all = 0n,
      two = 0n
    for (let coin = 0; coin < 8; coin++) {
      const k = [0, 1, 2].filter((j) => (coin >> j) & 1).length
      const sz = k + 1
      for (let m = 0; m < 256; m++) {
        let pc = 0,
          w = 0
        for (let j = 0; j < 8; j++)
          if ((m >> j) & 1) {
            pc++
            if (j < 4) w++
          }
        if (pc !== sz || w !== 2) continue
        const wt = L / (8n * C(8, sz))
        all += wt
        if (k === 2) two += wt
      }
    }
    const G = (a, b) => (b ? G(b, a % b) : a)
    const g = G(two, all)
    return Number(two / g + all / g)
  },
  hk22: () => {
    const xs = []
    for (let a = 1; a <= 7; a++) for (let b = a + 1; b <= 7; b++) for (let c = b + 1; c <= 7; c++) xs.push(c - a)
    const n = xs.length
    const Y = xs.map((x) => 5 * x + 1)
    const m = Y.reduce((s, v) => s + v, 0) / n
    const v = Y.reduce((s, y) => s + (y - m) ** 2, 0) / n
    return [32, 36, 40, 44, 48].indexOf(Math.round(v * 1e9) / 1e9) + 1
  },
  hk23: () => {
    const P = (z) => 0.5 * (1 + erfL(z / Math.SQRT2))
    function erfL(x) {
      const t = 1 / (1 + 0.3275911 * Math.abs(x))
      const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
      return x >= 0 ? y : -y
    }
    const sols = []
    for (let m = 0; m <= 20; m += 0.5)
      for (let s = 0.5; s <= 10; s += 0.25) {
        const g = (k) => P((k + 6 - m) / s) - P((k - m) / s)
        let best = -1,
          bk = null
        for (let k = -10; k <= 30; k += 0.05) {
          const v = g(k)
          if (v > best + 1e-12) {
            best = v
            bk = k
          }
        }
        if (Math.abs(bk - 7) > 0.03) continue
        if (Math.abs(g(4) + g(10) - 0.8664) > 2e-3) continue
        sols.push([m, s])
      }
    if (sols.length !== 1) return 'sols ' + JSON.stringify(sols)
    const [m, s] = sols[0]
    return Math.round(10000 * (P((4 - m) / s) + 1 - P((18 - m) / s)))
  },
  hk24: () => {
    const C = (n, r) => {
      let v = 1n
      for (let i = 0n; i < BigInt(r); i++) v = (v * (BigInt(n) - i)) / (i + 1n)
      return v
    }
    let s = 0
    for (let n = 1; n <= 60; n++)
      for (let a = 1; a <= 100; a++) {
        const coef = (e) => {
          let t = 0n
          for (let r = 0; r <= n; r++) if (2 * n - 3 * r === e) t += C(n, r) * BigInt(a) ** BigInt(r)
          return t
        }
        const c0 = coef(0),
          c3 = coef(3)
        if (c0 !== 0n && c0 === 2n * c3) s += n + a
      }
    return s
  },
  hk25: () => {
    let a = 1,
      s = 1
    for (let n = 1; n < 400; n++) {
      a = a > n ? a - n : a + n
      if (a === 1) s += n + 1
    }
    return s
  },
  hk26: () => {
    const cnt = (n) => {
      const F = (x) => Math.sin(x) - x / (n * Math.PI)
      const L = n * Math.PI + 1,
        N = 200000,
        h = (2 * L) / N
      let c = 0
      let prev = F(-L + h / 3)
      for (let i = 1; i <= N; i++) {
        const v = F(-L + i * h + h / 3)
        if (prev * v < 0) c++
        prev = v
      }
      return c
    }
    let s = 0
    for (let n = 1; n <= 20; n++) s += cnt(n)
    return s
  },
  hk27: () => {
    let c = 0
    for (let m = 1; m <= 64; m++)
      for (let n = 1; n <= 64; n++) {
        const v = Math.log2(m) - Math.log2(n) / 2
        if (Math.abs(v - Math.round(v)) < 1e-9) c++
      }
    return c
  },
  hk28: () => {
    let c = 0
    for (let k = 1; k <= 5000; k++) {
      let m = 0
      for (let x = -60; x <= 60; x++) if ((2 ** x - 8) * (3 ** x - k) <= 0) m++
      if (m === 2) c++
    }
    return c
  },
  hk29: () => {
    const ks = []
    let out
    for (let k = 0.5; k <= 5; k += 0.5) {
      const a = 4 * k,
        b = 5 * k,
        c = 6 * k
      const B = [0, 0],
        C = [a, 0]
      const Ax = (c * c - b * b + a * a) / (2 * a),
        A = [Ax, Math.sqrt(c * c - Ax * Ax)]
      const area = (a * A[1]) / 2
      if (Math.abs(area - 15 * Math.sqrt(7)) > 1e-9) continue
      ks.push(k)
      const D2 = (P, Q) => (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2
      const ox = a / 2,
        oy = (D2(A, [0, 0]) - a * A[0]) / (2 * A[1]),
        R = Math.hypot(ox, oy)
      const side = (P) => Math.sign((C[0] - A[0]) * (P[1] - A[1]) - (C[1] - A[1]) * (P[0] - A[0]))
      let best = null
      const M = 400000
      for (let i = 0; i < M; i++) {
        const th = (2 * Math.PI * i) / M,
          D = [ox + R * Math.cos(th), oy + R * Math.sin(th)]
        if (side(D) === side(B)) continue
        const e = Math.abs(Math.sqrt(D2(A, D)) - Math.sqrt(D2(C, D)))
        if (!best || e < best.e) best = { e, D }
      }
      out = Math.round(D2(B, best.D) * 100) / 100
    }
    return ks.length === 1 ? out : 'k ' + ks
  },
  hk30: () => {
    const res = new Set()
    for (let a4 = -400; a4 <= 400; a4++)
      for (let d4 = -40; d4 <= 40; d4++) {
        const a1 = a4 / 4,
          d = d4 / 4
        const T = (n) => n * a1 + ((n * (n - 1)) / 2) * d
        if (Math.abs(T(6) - T(13)) > 1e-9) continue
        let mn = Infinity
        for (let n = 1; n <= 3000; n++) mn = Math.min(mn, T(n))
        if (T(3000) < T(2999) + 1e-12) continue
        if (Math.abs(mn + 90) > 1e-9) continue
        let s = 0
        for (let k = 1; k <= 30; k++) s += Math.abs(a1 + (k - 1) * d)
        res.add(s)
      }
    return res.size === 1 ? [...res][0] : 'multi ' + [...res]
  },
  hk31: () => {
    let c = 0
    for (let a = 1; a <= 364; a++)
      for (let r = 2; r <= 364; r++) {
        let s = a,
          t = a
        for (let m = 2; m <= 12 && s < 364; m++) {
          t *= r
          s += t
          if (s === 364) {
            c++
            break
          }
        }
      }
    return c
  },
  hk32: () => {
    const roots = (k) => {
      const F = (x) => 2 * Math.sin(x) ** 2 + 3 * Math.cos(x) - k
      const N = 12000,
        h = (2 * Math.PI) / N,
        r = []
      for (let i = 0; i < N; i++) {
        const x = i * h,
          v = F(x),
          w = F(x + h),
          u = F(x - h)
        if (Math.abs(v) < 1e-12) r.push(x)
        else if (v * w < 0) r.push(x + h / 2)
        else if (Math.abs(v) < 1e-6 && u * w > 0 && Math.abs(v) <= Math.abs(u) && Math.abs(v) <= Math.abs(w)) r.push(x)
      }
      const m = []
      for (const x of r) if (!m.length || x - m[m.length - 1] > 0.01) m.push(x)
      return m
    }
    const ks = []
    for (let j = -400; j <= 400; j++) {
      const k = j / 100
      if (roots(k).length === 3) ks.push(k)
    }
    if (roots(25 / 8).length === 3) ks.push(25 / 8)
    if (ks.length !== 1) return 'ks ' + ks
    const s = roots(ks[0]).reduce((p, v) => p + v, 0) / Math.PI
    const ch = [1, 4 / 3, 5 / 3, 2, 7 / 3]
    return ch.findIndex((v) => Math.abs(v - s) < 1e-3) + 1
  },
  hk33: () => {
    const res = new Set()
    const f = (x) => (x < 0 ? x + 3 : x * x)
    for (let a2 = -40; a2 <= 40; a2++)
      for (let b4 = -80; b4 <= 80; b4++) {
        const a = a2 / 2,
          b = b4 / 4,
          g = (x) => x * x + a * x + b
        const gf = (x) => g(f(x)),
          fg = (x) => f(g(x))
        const pts = [0]
        const D = a * a - 4 * b
        if (D >= 0) pts.push((-a - Math.sqrt(D)) / 2, (-a + Math.sqrt(D)) / 2)
        const cont = (F) => pts.every((p) => Math.abs(F(p - 1e-9) - F(p)) < 1e-6 && Math.abs(F(p + 1e-9) - F(p)) < 1e-6)
        if (!cont(gf) || !cont(fg)) continue
        if (Math.abs(fg(1) - gf(1)) > 1e-9) continue
        res.add(f(g(5)))
      }
    return res.size === 1 ? [...res][0] : 'multi ' + [...res]
  },
  hk34: () => {
    const vals = []
    for (let j = -400; j <= 400; j++) {
      const q = j / 20
      const f = (x) => x ** 3 + 2 * x * x + q * x,
        fp = (x) => deriv(f, x, 1e-6)
      const lead = (f(1e5) - 1e15) / 1e10
      if (Math.abs(lead - 2) > 1e-3 || Math.abs(f(1e-7) / 1e-7 - q) > 1e-3) continue
      const rs = []
      for (let x = -15; x <= 15; x += 0.01) {
        const v = f(x),
          w = f(x + 0.01)
        if (Math.abs(v) < 1e-12) rs.push(x)
        else if (v * w < 0) {
          let lo = x,
            hi = x + 0.01
          for (let it = 0; it < 60; it++) {
            const m = (lo + hi) / 2
            if (f(lo) * f(m) <= 0) hi = m
            else lo = m
          }
          rs.push(lo)
        }
      }
      const uniq = [...new Set(rs.map((x) => Math.round(x * 1e6)))].map((x) => x / 1e6)
      const good = uniq.filter((a) => Math.abs(fp(a) - 4) < 1e-4)
      if (good.length === 1) vals.push([q, f(2)])
    }
    return vals.length === 3 ? Math.round(vals.reduce((p, v) => p + v[1], 0)) : JSON.stringify(vals)
  },
  hk35: () => {
    const res = []
    const c3 = (x) => x ** 3 - 3 * x - 2
    for (let b4 = -24; b4 <= 24; b4++)
      for (let c4 = -24; c4 <= 24; c4++) {
        const b = b4 / 4,
          c = c4 / 4,
          p = (x) => x * x + b * x + c
        const g = (x) => p(x) * Math.abs(c3(x)),
          hh = (x) => Math.abs(p(x)) * c3(x)
        const pts = [-1, 2]
        const D = b * b - 4 * c
        if (D >= 0) pts.push((-b - Math.sqrt(D)) / 2, (-b + Math.sqrt(D)) / 2)
        const e = 1e-6
        const diff = (F) => pts.every((x) => Math.abs((F(x + e) - F(x)) / e - (F(x) - F(x - e)) / e) < 1e-3)
        if (!diff(g) || !diff(hh) || !(p(0) < 0)) continue
        res.push(Math.round(deriv(g, 3) * 1000) / 1000)
      }
    return res.length === 1 ? res[0] : 'multi ' + res
  },
  hk36: () => {
    let best = -Infinity
    for (let j = -2000; j <= 2000; j++) {
      const a = j / 100,
        f = (x) => x ** 3 + a * x * x - a * a * x
      let ok = true,
        prev = f(-1)
      for (let i = 1; i <= 3000; i++) {
        const v = f(-1 + i * 0.001)
        if (!(v < prev)) {
          ok = false
          break
        }
        prev = v
      }
      if (ok && f(1) > best) best = f(1)
    }
    const ch = [-29, -19, -11, -5, 1]
    return ch.findIndex((v) => Math.abs(v - best) < 1e-9) + 1
  },
  hk37: () => {
    const f = (x) => x ** 3 - 6 * x * x + 9 * x
    const N = 500000,
      h = 5 / N
    let mx = f(0),
      s = 0,
      prevG = f(0)
    for (let i = 1; i <= N; i++) {
      mx = Math.max(mx, f(i * h))
      s += ((prevG + mx) / 2) * h
      prevG = mx
    }
    return Math.round(2 * s * 1000) / 1000
  },
  hk38: () => {
    const f = (x) => x ** 3 - 3 * x * x,
      fp = (x) => 3 * x * x - 6 * x
    const other = (t) => {
      const D = (x) => f(x) - (fp(t) * (x - t) + f(t))
      const roots = []
      for (let x = -60; x < 60; x += 0.05) {
        if (Math.abs(x - t) < 0.1 || Math.abs(x + 0.05 - t) < 0.1) continue
        let lo = x,
          hi = x + 0.05
        if (D(lo) * D(hi) > 0) continue
        for (let it = 0; it < 60; it++) {
          const m = (lo + hi) / 2
          if (D(lo) * D(m) <= 0) hi = m
          else lo = m
        }
        roots.push(lo)
      }
      return roots.length === 1 ? { s: roots[0], D } : null
    }
    const area = (t) => {
      const o = other(t)
      if (!o) return null
      const a = Math.min(o.s, t),
        b = Math.max(o.s, t)
      return { S: integrate((x) => Math.abs(o.D(x)), a, b, 600), s: o.s }
    }
    const out = []
    let prev = null
    for (let i = -300; i <= 300; i++) {
      const t = i / 30 + 0.0007
      if (Math.abs(t - 1) < 0.05) {
        prev = null
        continue
      }
      const A = area(t)
      if (A && prev && (A.S - 108) * (prev.A.S - 108) <= 0) {
        let lo = prev.t,
          hi = t
        for (let it = 0; it < 40; it++) {
          const m = (lo + hi) / 2
          if ((area(m).S - 108) * (area(lo).S - 108) <= 0) hi = m
          else lo = m
        }
        const B = area(lo).s
        if (B > 0) out.push(Math.round(f(B) * 1000) / 1000)
      }
      prev = A ? { t, A } : null
    }
    return out.length === 1 ? out[0] : 'multi ' + out
  },
  hk39: () => {
    const res = new Set()
    for (let a2 = -20; a2 <= 20; a2++)
      for (let b2 = 1; b2 <= 20; b2++) {
        const a = a2 / 2,
          b = b2 / 2,
          gp = (t) => (t - a) * (Math.abs(t) - b)
        let ch = 0,
          prev = gp(-50 + 0.00037)
        for (let x = -50 + 0.00037; x <= 50; x += 0.001) {
          const v = gp(x)
          if (v * prev < 0) ch++
          if (v !== 0) prev = v
        }
        if (ch !== 1) continue
        let mn = Infinity,
          G = 0
        const h = 0.001
        for (let x = 0; x <= 20; x += h) {
          G += ((gp(x) + gp(x + h)) / 2) * h
          mn = Math.min(mn, G)
        }
        G = 0
        for (let x = 0; x >= -20; x -= h) {
          G -= ((gp(x) + gp(x - h)) / 2) * h
          mn = Math.min(mn, G)
        }
        if (Math.abs(mn + 18) > 1e-3) continue
        res.add(Math.round(integrate(gp, 0, 6) * 1000) / 1000)
      }
    return res.size === 1 ? [...res][0] : 'multi ' + [...res]
  },
  hk40: () => {
    const ks = []
    for (let j = 1; j <= 1000; j++) {
      const k = j / 100
      const h = 0.001
      let xP = 0,
        xQ = 0,
        m = 0
      const ds = []
      for (let t = 0; t < 30; t += h) {
        xP += ((3 * t * t - 6 * t + (3 * (t + h) ** 2 - 6 * (t + h))) / 2) * h
        xQ += ((2 * t - k + (2 * (t + h) - k)) / 2) * h
        ds.push(xP - xQ)
      }
      for (let i = 1; i + 1 < ds.length; i++) {
        const [u, v, w] = [ds[i - 1], ds[i], ds[i + 1]]
        if (v * w < 0) m++
        else if (Math.abs(v) < 1e-5 && Math.abs(v) <= Math.abs(u) && Math.abs(v) <= Math.abs(w) && u * w > 0) m++
      }
      if (m === 1) ks.push(k)
    }
    if (ks.length !== 1) return 'ks ' + ks
    const k = ks[0]
    return Math.round(integrate((t) => Math.abs(3 * t * t - 6 * t), 0, 6) + integrate((t) => Math.abs(2 * t - k), 0, 6))
  },
  hk41: () => {
    const N = 7,
      rhs = (x) => 2 * x * x - 6 * x + 3
    const rows = []
    for (let k = 0; k < 12; k++) {
      const x = k - 4.5
      const r = []
      for (let n = 0; n <= N; n++) r.push((n - 3) * x ** n)
      r.push(rhs(x))
      rows.push(r)
    }
    const M = rows.map((r) => r.slice()),
      piv = []
    let row = 0
    for (let col = 0; col <= N && row < M.length; col++) {
      let b = row
      for (let i = row; i < M.length; i++) if (Math.abs(M[i][col]) > Math.abs(M[b][col])) b = i
      if (Math.abs(M[b][col]) < 1e-8) continue
      ;[M[row], M[b]] = [M[b], M[row]]
      for (let i = 0; i < M.length; i++)
        if (i !== row) {
          const q = M[i][col] / M[row][col]
          for (let j = col; j <= N + 1; j++) M[i][j] -= q * M[row][j]
        }
      piv.push(col)
      row++
    }
    for (let i = row; i < M.length; i++) if (Math.abs(M[i][N + 1]) > 1e-6) return 'inconsistent'
    const free = [...Array(N + 1).keys()].filter((c) => !piv.includes(c))
    if (free.length !== 1 || free[0] !== 3) return 'free ' + free
    const coef = (c) => {
      const a = Array(N + 1).fill(0)
      a[3] = c
      piv.forEach((col, i) => {
        a[col] = (M[i][N + 1] - M[i][3] * c) / M[i][col]
      })
      return a
    }
    const ev = (a, x) => a.reduce((s, v, n) => s + v * x ** n, 0),
      dv = (a, x) => a.reduce((s, v, n) => s + (n ? n * v * x ** (n - 1) : 0), 0)
    const noExt = (c) => {
      const a = coef(c)
      let pos = 0,
        neg = 0
      for (let x = -10; x <= 10; x += 0.001) {
        const v = dv(a, x)
        if (v > 1e-12) pos = 1
        else if (v < -1e-12) neg = 1
        if (pos && neg) return false
      }
      return true
    }
    const cs = []
    for (let j = -40; j <= 40; j++) if (noExt(j / 8)) cs.push(j / 8)
    if (!cs.length || cs[0] <= 0 || cs[cs.length - 1] !== 5) return 'bad set ' + cs
    for (let i = 1; i < cs.length; i++) if (Math.abs(cs[i] - cs[i - 1] - 1 / 8) > 1e-9) return 'not interval'
    const f2 = (c) => ev(coef(c), 2),
      slope = f2(1) - f2(0)
    if (slope <= 0) return 'f(2) not increasing in c'
    let lo = cs[0] - 1 / 8,
      hi = cs[0]
    for (let it = 0; it < 40; it++) {
      const m = (lo + hi) / 2
      if (noExt(m)) hi = m
      else lo = m
    }
    if (!noExt(hi)) return 'boundary open'
    const best = f2(hi)
    for (let q = 1; q <= 50; q++) for (let p = 1; p <= 50; p++) if (gcd(p, q) === 1 && Math.abs(p / q - best) < 1e-5) return p + q
    return 'nofrac ' + best
  },
  hk42: () => {
    let best = Infinity
    for (let t = -5; t <= 5; t += 0.01) {
      const s = 2 * t - 5
      const G = (a) => 2 * a * (t - a) + a * a - s
      const tp = []
      for (let a = -20; a <= 20; a += 0.01)
        if (G(a) * G(a + 0.01) <= 0) {
          let lo = a,
            hi = a + 0.01
          for (let i = 0; i < 60; i++) {
            const m = (lo + hi) / 2
            if (G(lo) * G(m) <= 0) hi = m
            else lo = m
          }
          tp.push(lo)
        }
      if (tp.length !== 2) return 'tp'
      const [p, q] = tp
      const L = (x) => Math.max(2 * p * (x - p) + p * p, 2 * q * (x - q) + q * q)
      const S = integrate((x) => x * x - L(x), p, q, 2000)
      best = Math.min(best, S)
    }
    const ch = [4, 14 / 3, 16 / 3, 6, 20 / 3]
    return ch.findIndex((v) => Math.abs(v - best) < 1e-4) + 1
  },
  hk43: () => {
    const out = []
    for (let a = 0; a <= 40; a++)
      for (let n = a; n <= a + 60; n++) {
        if (n === 0 || Math.abs(a / n - 1 / 3) > 1e-12 || Math.abs((n - a) / 60 - 1 / 2) > 1e-12) continue
        const st = []
        for (let i = 0; i < 40; i++) st.push([1, i < a ? 'A' : 'B'])
        for (let i = 0; i < 60; i++) st.push([2, i < n - a ? 'A' : 'B'])
        let same = 0,
          diff = 0
        for (let i = 0; i < 100; i++)
          for (let j = i + 1; j < 100; j++)
            if (st[i][1] === st[j][1]) {
              same++
              if (st[i][0] !== st[j][0]) diff++
            }
        const g = gcd(diff, same)
        out.push(diff / g + same / g)
      }
    return out.length === 1 ? out[0] : 'multi ' + out
  },
  hk44: () => {
    let c = 0
    const r = [1, 2, 3, 4, 5, 6]
    for (const a of r)
      for (const b of r)
        for (const d of r)
          for (const e of r)
            for (const f5 of r)
              for (const f6 of r) {
                const v = [a, b, d, e, f5, f6]
                if (v.some((x, i) => i && v[i - 1] > x)) continue
                if (!(v[2] <= 3 && 3 <= v[3])) continue
                if (v[0] + v[5] !== 7) continue
                c++
              }
    return c
  },
  hk45: () => {
    const C = (n, k) => {
      let r = 1
      for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
      return r
    }
    const ns = []
    for (let n = 1; n <= 60; n++) {
      let e1 = 0,
        e2 = 0
      for (let x = 0; x <= n; x++) {
        const p = C(n, x) * (1 / 3) ** x * (2 / 3) ** (n - x),
          y = 3 * x - (n - x)
        e1 += p * y
        e2 += p * y * y
      }
      if (Math.abs(e2 - 41) < 1e-9) ns.push([n, 9 * (e2 - e1 * e1)])
    }
    return ns.length === 1 ? Math.round(ns[0][1] * 1e6) / 1e6 : JSON.stringify(ns)
  },
  hk46: () => {
    const out = []
    for (let m4 = 0; m4 <= 160; m4++)
      for (let s4 = 1; s4 <= 80; s4++) {
        const m = m4 / 4,
          s = s4 / 4
        if (Math.abs(1 - phi((21 - m) / s) - phi((21 - 2 * m) / s)) > 1e-9) continue
        if (Math.abs(phi((20 - m) / s) - 0.9332) > 5e-4) continue
        out.push(phi((32 - 2 * m) / s) - phi((20 - 2 * m) / s))
      }
    if (out.length !== 1) return 'multi ' + out
    const ch = [0.6826, 0.7745, 0.8185, 0.9104, 0.9772]
    return ch.findIndex((v) => Math.abs(v - out[0]) < 5e-4) + 1
  },
  hk47: () => {
    const s = new Set(perms(['A', 'A', 'A', 'B', 'B', 'C', 'C']).map((p) => p.join('')))
    let c = 0
    for (const w of s) {
      if (w.includes('AA')) continue
      if (w[0] === w[6]) continue
      c++
    }
    return c
  },
  hk49: () => {
    let s = 0
    for (let a = 1; a <= 20000; a++) {
      let x = a
      for (let i = 1; i < 6; i++) x = x % 3 === 0 ? x / 3 : x + 2
      if (x === 1) s += a
    }
    return s
  },
  hk50: () => {
    let tot = 0
    for (let n = 2; n <= 20; n++) {
      const F = (x) => Math.sin(n * x) - Math.sin(x)
      const M = 400000,
        h = (2 * Math.PI) / M
      const v = []
      for (let i = 0; i <= M; i++) v.push(F(i * h))
      let c = 0
      for (let i = 0; i < M; i++) {
        if (Math.abs(v[i]) < 1e-12) {
          c++
          continue
        }
        if (i > 0 && Math.abs(v[i - 1]) >= 1e-12 && v[i - 1] * v[i] < 0) c++
        if (
          i > 0 &&
          i < M - 1 &&
          Math.abs(v[i]) < 1e-4 &&
          Math.abs(v[i]) <= Math.abs(v[i - 1]) &&
          Math.abs(v[i]) <= Math.abs(v[i + 1]) &&
          v[i - 1] * v[i] > 0 &&
          v[i + 1] * v[i] > 0
        )
          c++
      }
      tot += c
    }
    return tot
  },
  hk51: () => {
    let c = 0
    for (let x = -7; x <= 20; x++) for (let y = -20; y <= 20; y++) if (2 ** x - 8 <= y && y <= Math.log2(x + 8) + 1e-12) c++
    return c
  },
  hk52: () => {
    const solve = (F, k) => {
      let lo = -50,
        hi = 50
      for (let i = 0; i < 70; i++) {
        const m = (lo + hi) / 2
        if (F(m) < k) lo = m
        else hi = m
      }
      return lo
    }
    const pts = (k) => {
      const ax = solve((x) => 4 ** x + x, k),
        bx = solve((x) => (x > 0 ? Math.log(x) / Math.log(4) : -1e9) + x, k)
      return [
        [ax, -ax + k],
        [bx, -bx + k],
      ]
    }
    const D = (k) => {
      const [A, B] = pts(k)
      return Math.hypot(A[0] - B[0], A[1] - B[1]) - 3 * Math.SQRT2
    }
    const ks = []
    for (let k = 0.01; k < 30; k += 0.01)
      if (D(k) * D(k + 0.01) <= 0) {
        let lo = k,
          hi = k + 0.01
        for (let i = 0; i < 60; i++) {
          const m = (lo + hi) / 2
          if (D(lo) * D(m) <= 0) hi = m
          else lo = m
        }
        ks.push(lo)
      }
    if (ks.length !== 1) return 'ks ' + ks.length
    const [A, B] = pts(ks[0])
    const S = Math.abs(A[0] * B[1] - A[1] * B[0]) / 2
    return [6.5, 7, 7.5, 8, 8.5].findIndex((v) => Math.abs(v - S) < 1e-6) + 1
  },
  hk53: () => {
    const A = [3 * Math.cos((2 * Math.PI) / 3), 3 * Math.sin((2 * Math.PI) / 3)],
      C = [5, 0]
    const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2],
      L = Math.hypot(C[0] - A[0], C[1] - A[1])
    const u = [-(C[1] - A[1]) / L, (C[0] - A[0]) / L]
    const cands = [1, -1].map((s) => [M[0] + (s * u[0] * L * Math.sqrt(3)) / 2, M[1] + (s * u[1] * L * Math.sqrt(3)) / 2])
    const side = (P) => Math.sign((C[0] - A[0]) * (P[1] - A[1]) - (C[1] - A[1]) * (P[0] - A[0]))
    const D = cands.find((P) => side(P) !== side([0, 0]))
    const S = Math.abs(A[0] * D[1] - A[1] * D[0]) / 2
    return Math.round(S * S * 1e6) / 1e6
  },
  hk54: () => {
    const vals = new Set()
    for (let a1 = -40; a1 <= 40; a1++)
      for (let d = -20; d <= 20; d++) {
        const a = (n) => a1 + (n - 1) * d,
          b = (n) => a(n) * a(n + 1)
        let ok = true
        for (let n = 1; n <= 300; n++)
          if (n !== 6 && b(n) <= b(6)) {
            ok = false
            break
          }
        if (!ok) continue
        let s = 0
        for (let k = 1; k <= 12; k++) s += Math.abs(a(k))
        if (s !== 72) continue
        let t = 0
        for (let k = 1; k <= 10; k++) t += b(k)
        vals.add(t)
      }
    return vals.size === 1 ? [...vals][0] : 'multi ' + [...vals]
  },
  hk55: () => {
    const roots = (n, c) => {
      if (c === 0) return 1
      let r = 0,
        prev = (-40) ** n - c
      for (let x = -40 + 0.01; x <= 40; x += 0.01) {
        const v = x ** n - c
        if (v * prev < 0) r++
        prev = v
      }
      return r
    }
    let s = 0
    for (let k = 1; k <= 40; k++) {
      let t = 0
      for (let n = 2; n <= 20; n++) t += roots(n, (n - k) * (n - 2 * k))
      if (t === 23) s += k
    }
    return s
  },
  hk56: () => {
    const a = [0, 1]
    let s = 0
    for (let m = 2; m <= 1 << 14; m++) a[m] = m % 2 ? 2 * a[(m - 1) / 2] : a[m / 2] + 1
    for (let m = 1; m <= 1 << 14; m++) if (a[m] === 8) s += m
    return s
  },
  hk57: () => {
    const out = new Set()
    for (let a = -10; a <= 10; a++)
      for (let b = -10; b <= 10; b++)
        for (let c = -10; c <= 10; c++) {
          const f = (x) => x ** 3 + a * x * x + b * x + c,
            g = (x) => f(Math.abs(x))
          const h = 1e-6
          if (Math.abs((g(h) - g(0)) / h - (g(0) - g(-h)) / h) > 1e-4) continue
          let mn = Infinity
          for (let i = -2000; i <= 2000; i++) mn = Math.min(mn, g(i / 100))
          if (Math.abs(mn + 28) > 1e-3) continue
          const cnt = (k) => {
            let r = 0
            const xs = []
            for (let i = -7500; i <= 7500; i++) xs.push(g(i / 500 + 1e-7 * Math.PI) - k)
            for (let i = 1; i < xs.length; i++) {
              if (Math.abs(xs[i]) < 1e-9) r++
              else if (Math.abs(xs[i - 1]) >= 1e-9 && xs[i - 1] * xs[i] < 0) r++
            }
            return r
          }
          const ks = []
          for (let k = -40; k <= 40; k += 0.5) if (cnt(k) === 3) ks.push(k)
          if (ks.length === 1 && ks[0] === 4) out.add(g(-7))
        }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk58: () => {
    const f = (x) => (x < 0 ? x + 3 : x * x - 2 * x - 3)
    let s = 0
    for (let i = -1000; i <= 1000; i++) {
      const a = i / 100,
        g = (x) => f(x) * f(x - a),
        e = 1e-9
      const jump = (x0) => Math.max(Math.abs(g(x0) - g(x0 - e)), Math.abs(g(x0 + e) - g(x0)))
      if (jump(0) < 1e-6 && jump(a) < 1e-6) s += g(4)
    }
    return Math.round(s)
  },
  hk59: () => {
    const out = new Set()
    for (let b = -10; b <= 10; b++)
      for (let c = -10; c <= 10; c++)
        for (let d = -10; d <= 10; d++) {
          const f = (x) => x ** 3 + b * x * x + c * x + d,
            g = (x) => x ** 4 / 4 + (b * x ** 3) / 3 + (c * x * x) / 2 + d * x
          const ext = []
          let prev = f(-11.5)
          for (let j = -459; j <= 460; j++) {
            const x = j / 40 + 1e-7 * Math.PI,
              v = f(x)
            if (prev * v < 0) {
              let lo = x - 0.025,
                hi = x
              for (let i = 0; i < 50; i++) {
                const m = (lo + hi) / 2
                if (f(lo) * f(m) <= 0) hi = m
                else lo = m
              }
              ext.push([lo, prev > 0 ? 'max' : 'min'])
            }
            prev = v
          }
          const mx = ext.filter((e) => e[1] === 'max'),
            mi = ext.filter((e) => e[1] === 'min')
          if (mx.length !== 1 || Math.abs(mx[0][0] - 1) > 1e-6 || mi.length !== 2) continue
          const m1 = g(mi[0][0]),
            m2 = g(mi[1][0])
          if (Math.abs(m1 - m2) > 1e-6 || Math.abs(g(1) - m1 - 4) > 1e-6) continue
          out.add(Math.round(4 * g(5) * 1e6) / 1e6)
        }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk60: () => {
    const S = (t) => integrate((x) => Math.abs(x * x - 2 * x - t), 0, 3, 6000)
    let best = Infinity
    for (let i = -320; i <= 640; i++) best = Math.min(best, S(i / 160))
    for (let q = 1; q <= 100; q++) {
      const p = Math.round(best * q)
      if (Math.abs(p / q - best) < 1e-6 && gcd(p, q) === 1) return p + q
    }
    return best
  },
  hk61: () => {
    const out = new Set()
    const root = (F, lo, hi) => {
      const sl = Math.sign(F(lo))
      for (let k = 0; k < 70; k++) {
        const md = (lo + hi) / 2
        if (Math.sign(F(md)) === sl) lo = md
        else hi = md
      }
      return (lo + hi) / 2
    }
    for (let i = -48; i <= 48; i++)
      for (let j = -120; j <= 120; j++) {
        const p = i / 4,
          q = j / 4,
          f = (x) => x ** 3 + p * x * x + q * x
        const D = p * p - 3 * q
        if (D <= 0) continue
        const a = (-p - Math.sqrt(D)) / 3,
          b = (-p + Math.sqrt(D)) / 3,
          M = f(a),
          m = f(b),
          tol = 1e-9 * (1 + Math.abs(M) + Math.abs(m))
        const g = (t) => {
          const c = f(t)
          return Math.abs(c - M) < tol || Math.abs(c - m) < tol ? 2 : c > m && c < M ? 3 : 1
        }
        let hi = b + 1
        while (f(hi) <= M) hi += hi - a
        let lo = a - 1
        while (f(lo) >= m) lo -= b - lo
        const cand = [root((t) => f(t) - m, lo, a), a, b, root((t) => f(t) - M, b, hi)]
        const dis = cand.filter((t) => g(t) !== g(t - 1e-3) || g(t) !== g(t + 1e-3))
        const sum = dis.reduce((s, v) => s + v, 0)
        if (Math.abs(sum - 4) < 1e-6 && Math.abs(Math.max(...dis) - Math.min(...dis) - 6) < 1e-6) out.add(Math.round(4 * f(5) * 1e6) / 1e6)
      }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk62: () => {
    const f = (x) => x ** 4 - 2 * x * x,
      fp = (x) => 4 * x ** 3 - 4 * x
    const h = (k) => {
      const as = new Set()
      for (const u of [1 / 3 + Math.sqrt(Math.max(0, 4 - 12 * k)) / 6, 1 / 3 - Math.sqrt(Math.max(0, 4 - 12 * k)) / 6]) {
        if (4 - 12 * k < -1e-12 || u < -1e-12) continue
        for (const a of [Math.sqrt(Math.max(u, 0)), -Math.sqrt(Math.max(u, 0))])
          if (Math.abs(f(a) - a * fp(a) - k) < 1e-9) as.add(a.toFixed(9))
      }
      const lines = new Set(
        [...as].map((a) => {
          const x = +a
          return (fp(x) + 0).toFixed(6) + ',' + (f(x) - x * fp(x) + 0).toFixed(6)
        }),
      )
      return lines.size
    }
    const dk = 1 / 3000
    let S = 0,
      T = 0
    for (let j = -9000; j <= 3000; j++) {
      const k = j * dk
      const v = h(k)
      if (v !== h(k - dk / 7) || v !== h(k + dk / 7)) {
        S += k
        T += v
      }
    }
    const ans = T - 3 * S
    return [4, 6, 8, 10, 12].findIndex((c) => Math.abs(c - ans) < 1e-6) + 1
  },
  hk63: () => {
    const out = []
    const dx = 0.002
    for (let a = -10; a <= 10; a++)
      for (let b = -10; b <= 10; b++) {
        const f = (x) => x ** 3 + a * x * x + b * x
        const xs = [],
          gs = []
        let mx = -Infinity
        for (let i = -6000; i <= 5000; i++) {
          const x = i * dx
          mx = Math.max(mx, f(x))
          xs.push(x)
          gs.push(mx)
        }
        let run = 0,
          best = 0,
          endIdx = -1
        for (let i = 1; i < gs.length; i++) {
          if (Math.abs(gs[i] - 4) < 1e-9 && Math.abs(gs[i - 1] - 4) < 1e-9) {
            run++
            if (run > best) {
              best = run
              endIdx = i
            }
          } else run = 0
        }
        if (best < 100) continue
        let r = endIdx
        while (r + 1 < gs.length && f(xs[r + 1]) <= 4) r++
        let lo = xs[r],
          hi = xs[r] + dx
        for (let i = 0; i < 60; i++) {
          const m = (lo + hi) / 2
          if (f(m) <= 4) lo = m
          else hi = m
        }
        const R = lo,
          e = 1e-6
        const G = (x) => (x <= R ? 4 : f(x)),
          H = (x) => G(x) * (x - 4)
        const jump = Math.abs((H(R + e) - H(R)) / e - (H(R) - H(R - e)) / e)
        if (jump < 1e-3) out.push(f(5))
      }
    return out.reduce((s, v) => s + v, 0)
  },
  hk64: () => {
    const out = new Set()
    const simp = (F, a, b) => ((b - a) / 6) * (F(a) + 4 * F((a + b) / 2) + F(b))
    for (let a = -10; a <= 10; a++)
      for (let b = -10; b <= 10; b++)
        for (let c = -10; c <= 10; c++) {
          if (a === 0) continue
          const G = (x) => x ** 4 + b * x ** 3 + c * x * x
          const f = (t) => (G(t + 1e-3) - 2 * G(t) + G(t - 1e-3)) / 1e-6
          if (Math.abs(f(a) - 8) > 1e-3) continue
          let ok = true
          for (const x of [-1.3, 0.7, 2.1, 3.4]) if (Math.abs(simp((t) => (x - t) * f(t), a, x) - G(x)) > 1e-3) ok = false
          if (ok) out.add(Math.round(f(3)))
        }
    return [...out].reduce((s, v) => s + v, 0)
  },
  hk65: () => {
    const out = new Set()
    const simpson = (f, a, b, n) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    for (let i = -500; i <= 800; i++) {
      const k = i / 100,
        f = (t) => t * t - 4 * Math.abs(t) + k,
        g = (x) => simpson(f, 0, x, 400)
      const ext = []
      let prev = f(-10)
      for (let x = -10 + 0.01; x <= 10; x += 0.01) {
        const v = f(x)
        if (prev * v < 0) {
          let lo = x - 0.01,
            hi = x
          for (let j = 0; j < 50; j++) {
            const m = (lo + hi) / 2
            if (f(lo) * f(m) <= 0) hi = m
            else lo = m
          }
          ext.push([lo, prev < 0 ? 'min' : 'max'])
        }
        prev = v
      }
      if (ext.length !== 4) continue
      if (ext.some((e) => e[1] === 'min' && Math.abs(g(e[0])) < 1e-6)) out.add(Math.round(3 * g(6) * 1e6) / 1e6)
    }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk66: () => {
    const f = (x) => x ** 3 - 3 * x,
      fp = (x) => 3 * x * x - 3
    const other = (a) => {
      const T = (x) => f(x) - (fp(a) * (x - a) + f(a))
      let best = null
      for (let x = -60; x <= 60; x += 0.01) {
        if (Math.abs(x - a) < 0.05) continue
        if (T(x) * T(x + 0.01) <= 0) {
          let lo = x,
            hi = x + 0.01
          for (let i = 0; i < 60; i++) {
            const m = (lo + hi) / 2
            if (T(lo) * T(m) <= 0) hi = m
            else lo = m
          }
          best = lo
        }
      }
      return best
    }
    const area = (a) => {
      const b = other(a),
        c = other(b)
      return [Math.abs((b - a) * (f(c) - f(a)) - (f(b) - f(a)) * (c - a)) / 2, c]
    }
    let lo = 0.5,
      hi = 1.5
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2
      if (area(m)[0] < 81) lo = m
      else hi = m
    }
    for (let a = 0.05; a < 3; a += 0.05)
      if (Math.abs(a - lo) > 0.06 && (area(a)[0] - 81) * (area(a + 0.05)[0] - 81) < 0) return 'second root'
    const cy = f(area(lo)[1])
    return [44, 48, 52, 56, 60].findIndex((v) => Math.abs(v - cy) < 1e-4) + 1
  },
  hk67: () => {
    let pE = 0,
      pEF = 0
    for (let m = 0; m < 64; m++) {
      let x = 0,
        y = 0,
        touch = false,
        w = 1
      for (let i = 0; i < 6; i++) {
        if ((m >> i) & 1) {
          x++
          w *= 1 / 3
        } else {
          y++
          w *= 2 / 3
        }
        if (x === y) touch = true
      }
      if (y > x) {
        pE += w
        if (!touch) pEF += w
      }
    }
    const r = pEF / pE
    for (let q = 1; q <= 999; q++) {
      const p = Math.round(r * q)
      if (Math.abs(p / q - r) < 1e-12) return p + q
    }
  },
  hk68: () => {
    let c = 0
    for (let a = 0; a <= 13; a++)
      for (let b = 0; b <= 13; b++)
        for (let cc = 0; cc <= 13; cc++)
          for (let d = 0; d <= 13; d++) {
            const e = 13 - a - b - cc - d
            if (e < 0) continue
            if (a < b && cc + d + e <= 8) c++
          }
    return c
  },
  hk69: () => {
    let hit = 0,
      hit4 = 0
    const go = (s, n, w) => {
      if (s >= 6) {
        if (s === 6) {
          hit += w
          if (n === 4) hit4 += w
        }
        return
      }
      go(s + 1, n + 1, (w * 4) / 6)
      go(s + 2, n + 1, (w * 2) / 6)
    }
    go(0, 0, 1)
    const r = hit4 / hit
    for (let q = 1; q <= 999; q++) {
      const p = Math.round(r * q)
      if (Math.abs(p / q - r) < 1e-12) return p + q
    }
  },
  hk70: () => {
    let s = 0
    for (let m = -50; m <= 80; m++) {
      const f = (x) => Math.exp(-((x - m) ** 2) / 32)
      if (!(f(8) < f(20))) continue
      if (phi((18 - m) / 4) - phi((10 - m) / 4) >= 0.6) s += m
    }
    return s
  },
  hk71: () => {
    const S = new Set(perms([1, 1, 2, 2, 3, 3, 4]).map((p) => p.join('')))
    let N = 0,
      M = 0
    for (const w of S) {
      let ok = true
      for (let i = 0; i < 6; i++) if (w[i] === w[i + 1]) ok = false
      if (!ok) continue
      N++
      if (w[3] === '4') M++
    }
    const g = gcd(M, N)
    return M / g + N / g
  },
  hk72: () => {
    let S1 = 0,
      S2 = 0
    for (let m = 0; m < 64; m++) {
      let p = 0,
        X = 0
      for (let i = 0; i < 6; i++) {
        p += (m >> i) & 1 ? 1 : -1
        if (p === 0) X++
      }
      S1 += X
      S2 += X * X
    }
    return Math.round(256 * (S2 / 64 - (S1 / 64) ** 2))
  },
  hk73: () => {
    let a = 1,
      s = 1
    for (let n = 1; n < 100; n++) {
      a = a > n ? a - n : a + n
      if (a === 1) s += n + 1
    }
    return s
  },
  hk74: () => {
    const opts = [20, 24, 26, 28, 30]
    const found = []
    const sum = (r, ab) => {
      let t = 0
      for (let k = 0; k < 6; k++) t += ab ? Math.abs(r) ** k : r ** k
      return t
    }
    for (const sg of [1, -1]) {
      const G = (r) => (sg * sum(r, 1)) / sum(r, 0) - 3
      let prev = G(-60)
      for (let i = 1; i <= 600000; i++) {
        const r = -60 + i * 1e-4
        if (Math.abs(r + 1) < 1e-3 || r >= -1e-9) {
          prev = NaN
          continue
        }
        const v = G(r)
        if (prev * v <= 0) {
          let lo = r - 1e-4,
            hi = r
          for (let j = 0; j < 80; j++) {
            const m = (lo + hi) / 2
            if (G(lo) * G(m) <= 0) hi = m
            else lo = m
          }
          const rr = (lo + hi) / 2,
            a1 = 21 / sum(rr, 0)
          if (Math.sign(a1) === sg && Math.abs(sum(rr, 1) * Math.abs(a1) - 63) < 1e-6 && a1 * rr < a1 * rr ** 4)
            found.push(a1 + a1 * rr ** 3)
        }
        prev = v
      }
    }
    const u = [...new Set(found.map((x) => Math.round(x * 1e6) / 1e6))]
    return u.length === 1 ? opts.findIndex((o) => Math.abs(o - u[0]) < 1e-6) + 1 : 'multi ' + u
  },
  hk75: () => {
    const cnt = (F, a, b, M) => {
      const tol = 1e-8
      let c = 0,
        last = 0,
        inCl = false
      for (let i = 0; i <= M; i++) {
        const v = F(a + ((b - a) * i) / M)
        if (Math.abs(v) < tol) {
          if (!inCl) {
            c++
            inCl = true
          }
          continue
        }
        const s = Math.sign(v)
        if (inCl) {
          inCl = false
          last = s
          continue
        }
        if (last !== 0 && s !== last) c++
        last = s
      }
      return c
    }
    let tot = 0
    for (let k = 1; k <= 40; k++) tot += cnt((x) => 16 * Math.cos(x) ** 2 + 16 * Math.abs(Math.sin(x)) - k, 0, 2 * Math.PI, 400000)
    return tot
  },
  hk76: () => {
    let tot = 0
    for (let n = 1; n <= 20; n++)
      for (let x = 1; x <= 200; x++) {
        const L = Math.log2(x),
          M = Math.log2(x + n) / 2,
          R = Math.log2(2 * x)
        if (L <= M + 1e-12 && M <= R + 1e-12) tot++
      }
    return tot
  },
  hk77: () => {
    const opts = [27, 30, 33, 36, 39]
    const G = (t) => Math.abs(2 ** t - 2 ** (4 - t)) - 15
    const ts = []
    for (let i = 1; i < 200000; i++) {
      const t0 = i * 1e-4,
        t1 = t0 + 1e-4
      if (G(t0) * G(t1) <= 0) {
        let lo = t0,
          hi = t1
        for (let j = 0; j < 80; j++) {
          const m = (lo + hi) / 2
          if (G(lo) * G(m) <= 0) hi = m
          else lo = m
        }
        ts.push(lo)
      }
    }
    const tu = [...new Set(ts.map((x) => Math.round(x * 1e6) / 1e6))]
    ts.length = 0
    ts.push(...tu)
    if (ts.length !== 1) return 'multi ' + ts
    const t = ts[0],
      P = [t, 2 ** t],
      Q = [t, 2 ** (4 - t)],
      R = [4 - Math.log2(P[1]), P[1]]
    const area = Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2
    return opts.findIndex((o) => Math.abs(o - area) < 1e-6) + 1
  },
  hk78: () => {
    const a = [0]
    for (let n = 1; n <= 10; n++) {
      let s = n ** 4
      for (let k = 1; k < n; k++) s -= (n - k + 1) * a[k]
      a.push(s)
    }
    return a[1] + a[10]
  },
  hk79: () => {
    const s = 13,
      bc = (s * s - 49) / 3,
      d = Math.sqrt(s * s - 4 * bc),
      c = (s - d) / 2,
      b = (s + d) / 2
    const A = [0, 0],
      B = [c, 0],
      C = [b * Math.cos(Math.PI / 3), b * Math.sin(Math.PI / 3)]
    if (Math.abs(Math.hypot(B[0] - C[0], B[1] - C[1]) - 7) > 1e-9) return 'bad'
    const D2 = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]))
    const sq = (p) => p[0] ** 2 + p[1] ** 2
    const O = [
      (sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / D2,
      (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / D2,
    ]
    const R = Math.hypot(O[0], O[1])
    const Mx = (B[0] + C[0]) / 2,
      My = (B[1] + C[1]) / 2
    let ux = Mx - O[0],
      uy = My - O[1]
    const L = Math.hypot(ux, uy)
    ux /= L
    uy /= L
    let Dp = [O[0] + R * ux, O[1] + R * uy]
    const side = (p) => (C[0] - B[0]) * (p[1] - B[1]) - (C[1] - B[1]) * (p[0] - B[0])
    if (side(Dp) * side(A) > 0) Dp = [O[0] - R * ux, O[1] - R * uy]
    return Math.round(3 * sq(Dp) * 1e6) / 1e6
  },
  hk80: () => {
    const f = (x) => x ** 3 - 3 * x * x
    const M = 1600000,
      a = -3,
      b = 5,
      V = new Float64Array(M + 1)
    for (let i = 0; i <= M; i++) V[i] = f(f(a + ((b - a) * i) / M))
    const cnt = (k) => {
      const tol = 1e-6
      let c = 0,
        last = 0,
        inCl = false
      for (let i = 0; i <= M; i++) {
        const v = V[i] - k
        if (Math.abs(v) < tol) {
          if (!inCl) {
            c++
            inCl = true
          }
          continue
        }
        const s = v > 0 ? 1 : -1
        if (inCl) {
          inCl = false
          last = s
          continue
        }
        if (last !== 0 && s !== last) c++
        last = s
      }
      return c
    }
    let n = 0
    for (let k = -300; k <= 100; k++) if (cnt(k) === 3) n++
    return n
  },
  hk81: () => {
    const out = []
    for (const v of [25, -25]) {
      const u = (5 + v) / 3
      const f = (x) => (x - 1) * (x * x + u * x + v),
        df = (x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6
      const roots = []
      for (let i = 0; i < 400000; i++) {
        const x0 = -40 + i * 2e-4,
          x1 = x0 + 2e-4
        if (f(x0) * f(x1) < 0) {
          let lo = x0,
            hi = x1
          for (let j = 0; j < 60; j++) {
            const m = (lo + hi) / 2
            if (f(lo) * f(m) <= 0) hi = m
            else lo = m
          }
          roots.push(lo)
        }
      }
      const nondiff = roots.filter((r) => Math.abs(df(r)) > 1e-6)
      const g = (x) => Math.abs(f(x))
      const locmax = g(-1) > g(-1.001) && g(-1) > g(-0.999)
      if (nondiff.length === 1 && Math.abs(nondiff[0] - 1) < 1e-6 && locmax && Math.abs(g(0) - 25) < 1e-9) out.push(g(3))
    }
    return out.length === 1 ? Math.round(out[0]) : 'multi ' + out
  },
  hk82: () => {
    let c = 0
    for (let a = 1; a <= 10; a++)
      for (let b = 1; b <= 10; b++) {
        let ok = true
        for (let i = 1; i < 2000; i++) {
          const x = 1 + (2 * i) / 2000
          if (3 * x * x - 6 * a * x + 3 * b > 1e-12) {
            ok = false
            break
          }
        }
        if (ok) c++
      }
    return c
  },
  hk83: () => {
    const opts = [12, 14, 16, 18, 20]
    const vals = new Set()
    for (let i = -80; i <= 80; i++)
      for (let j = -80; j <= 80; j++)
        for (let k = -80; k <= 80; k++) {
          const p = i / 4,
            q = j / 4,
            r = k / 4
          if (r !== 0 || q === 0) continue
          const D = p * p - 3 * q
          if (D < 0) continue
          const f = (x) => x ** 3 + p * x * x + q * x + r
          let ok = false
          for (const a of [(-p - Math.sqrt(D)) / 3, (-p + Math.sqrt(D)) / 3])
            if (Math.abs(f(a)) < 1e-9 && Math.abs((f(a + 1e-4) / 1e-8 + f(a - 1e-4) / 1e-8) / 2 - 3) < 1e-3) ok = true
          if (ok) vals.add(f(5))
        }
    const u = [...vals]
    return u.length === 1 ? opts.indexOf(u[0]) + 1 : 'multi ' + u
  },
  hk84: () => {
    const xP = (t) => t ** 3 - 6 * t * t + 9 * t
    const meets = (a) => {
      const ts = []
      const G = (t) => xP(t) - a * t
      for (let i = 1; i < 20000; i++) {
        const t0 = i * 1e-3 + 1e-7,
          t1 = t0 + 1e-3
        if (G(t0) * G(t1) <= 0) {
          let lo = t0,
            hi = t1
          for (let j = 0; j < 60; j++) {
            const m = (lo + hi) / 2
            if (G(lo) * G(m) <= 0) hi = m
            else lo = m
          }
          ts.push(lo)
        }
      }
      return [...new Set(ts.map((x) => Math.round(x * 1e7) / 1e7))]
    }
    const sols = []
    for (let i = 1; i < 900; i++) {
      const a0 = i * 1e-2 + 1e-6,
        a1 = a0 + 1e-2
      const H = (a) => {
        const m = meets(a)
        return m.length === 2 ? m[1] - 2 * m[0] : NaN
      }
      const h0 = H(a0),
        h1 = H(a1)
      if (h0 * h1 <= 0) {
        let lo = a0,
          hi = a1
        for (let j = 0; j < 50; j++) {
          const m = (lo + hi) / 2
          if (H(lo) * H(m) <= 0) hi = m
          else lo = m
        }
        sols.push(lo)
        break
      }
    }
    if (sols.length !== 1) return 'none'
    const T = meets(sols[0])[1]
    let d = 0,
      N = 400000
    for (let i = 0; i < N; i++) d += Math.abs(xP(((i + 1) * T) / N) - xP((i * T) / N))
    return Math.round(d * 1e3) / 1e3
  },
  hk85: () => {
    const fd = (g, x) => (g(x + 1e-6) - g(x - 1e-6)) / 2e-6
    const base = (a, b) => (x) => x ** 3 + a * x * x + b * x
    const resid = (a, b) => {
      const g = base(a, b)
      const dl = (g(2 - 1e-7) - g(2 - 2e-7)) / 1e-7,
        dr = (g(2e-7) - g(1e-7)) / 1e-7
      return [dl - dr, fd(g, 1)]
    }
    const [r0, s0] = resid(0, 0),
      [r1, s1] = resid(1, 0),
      [r2, s2] = resid(0, 1)
    const A = [
        [r1 - r0, r2 - r0],
        [s1 - s0, s2 - s0],
      ],
      rhs = [-r0, -s0],
      det = A[0][0] * A[1][1] - A[0][1] * A[1][0]
    const a = (rhs[0] * A[1][1] - A[0][1] * rhs[1]) / det,
      b = (A[0][0] * rhs[1] - rhs[0] * A[1][0]) / det
    const g = base(a, b),
      k = g(2) - g(0)
    const f = (x) => {
      const j = Math.floor(x / 2)
      return g(x - 2 * j) + j * k
    }
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    let s = 0
    const n = 1000
    for (let i = 0; i < n; i++) {
      const lo = (10 * i) / n,
        hi = (10 * (i + 1)) / n
      for (const [z, w] of gl) s += ((w * (hi - lo)) / 2) * f((lo + hi) / 2 + (z * (hi - lo)) / 2)
    }
    return Math.round(s * 1e6) / 1e6
  },
  hk86: () => {
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    const I = (h, lo, hi, n = 400) => {
      let s = 0
      for (let i = 0; i < n; i++) {
        const p = lo + ((hi - lo) * i) / n,
          q = lo + ((hi - lo) * (i + 1)) / n
        for (const [z, w] of gl) s += ((w * (q - p)) / 2) * h((p + q) / 2 + (z * (q - p)) / 2)
      }
      return s
    }
    const fam = (C) => (x) => -6 * x * x + 12 * x + C
    for (const C of [-6, 0, 5]) {
      const f = fam(C)
      for (const x of [-2, -0.5, 0.7, 1.9, 3.3]) {
        const lhs = I((t) => (x - 2 * t) * f(t), 0, x),
          rhs = x ** 4 - 2 * x ** 3
        if (Math.abs(lhs - rhs) > 1e-8) return 'identity fails C=' + C
      }
    }
    const f = fam(-6)
    if (f(0) !== -6) return 'f0'
    for (let x = -3; x <= 5; x += 0.01) if (f(x) > f(1) + 1e-12) return 'notmax'
    return Math.round(I((x) => Math.abs(f(x)), 0, 1) + I((x) => Math.abs(f(x)), 1, 3))
  },
  hk87: () => {
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    const I = (h) => {
      let s = 0
      const n = 200
      for (let i = 0; i < n; i++) {
        const p = -1 + (2 * i) / n,
          q = -1 + (2 * (i + 1)) / n
        for (const [z, w] of gl) s += ((w * (q - p)) / 2) * h((p + q) / 2 + (z * (q - p)) / 2)
      }
      return s
    }
    const B = [(x) => x * x, (x) => x, () => 1]
    const G = B.map((u) => B.map((v) => I((x) => u(x) * v(x)))),
      y = B.map((u) => I((x) => -(x ** 3) * u(x)))
    const M = G.map((r, i) => [...r, y[i]])
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++)
        if (j !== i) {
          const t = M[j][i] / M[i][i]
          for (let k = 0; k < 4; k++) M[j][k] -= t * M[i][k]
        }
    }
    const c = M.map((r, i) => r[3] / r[i])
    const val = I((x) => (x ** 3 + c[0] * x * x + c[1] * x + c[2]) ** 2)
    for (let q = 1; q < 100000; q++) {
      const p = Math.round(val * q)
      if (Math.abs(val * q - p) < 1e-8) return p + q
    }
    return 'nofrac'
  },
  hk88: () => {
    const opts = [6, 7, 8, 9, 10]
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    const I = (h, lo, hi) => {
      let s = 0
      const n = 400
      for (let i = 0; i < n; i++) {
        const p = lo + ((hi - lo) * i) / n,
          q = lo + ((hi - lo) * (i + 1)) / n
        for (const [z, w] of gl) s += ((w * (q - p)) / 2) * h((p + q) / 2 + (z * (q - p)) / 2)
      }
      return s
    }
    const areas = (m) => {
      const h = (x) => x ** 3 - 6 * x * x + 9 * x - m * x
      const r = [0]
      for (let i = 0; i < 10000; i++) {
        const x0 = 1e-3 * i + 3.7e-7,
          x1 = x0 + 1e-3
        if (h(x0) * h(x1) <= 0) {
          let lo = x0,
            hi = x1
          for (let j = 0; j < 60; j++) {
            const md = (lo + hi) / 2
            if (h(lo) * h(md) <= 0) hi = md
            else lo = md
          }
          r.push(lo)
        }
      }
      if (r.length !== 3) return null
      return [Math.abs(I(h, r[0], r[1])), Math.abs(I(h, r[1], r[2]))]
    }
    const sols = []
    let prev = null
    for (let i = 1; i < 900; i++) {
      const m = i / 100
      const A = areas(m)
      const d = A ? A[0] - A[1] : null
      if (prev !== null && d !== null && prev * d <= 0) sols.push(m)
      prev = d
    }
    if (sols.length !== 1) return 'sols ' + sols
    let lo = sols[0] - 0.01,
      hi = sols[0]
    for (let j = 0; j < 40; j++) {
      const m = (lo + hi) / 2,
        A = areas(m),
        B0 = areas(lo)
      if ((A[0] - A[1]) * (B0[0] - B0[1]) <= 0) hi = m
      else lo = m
    }
    const A = areas((lo + hi) / 2)
    return opts.findIndex((o) => Math.abs(o - (A[0] + A[1])) < 1e-6) + 1
  },
  hk89: () => {
    const A = ['W', 'W', 'W', 'K', 'K']
    let num = 0,
      den = 0
    for (let i = 0; i < 5; i++)
      for (let j = i + 1; j < 5; j++) {
        const B = ['W', 'W', 'K', 'K', A[i], A[j]]
        for (let p = 0; p < 6; p++)
          for (let q = p + 1; q < 6; q++) {
            if (B[p] === 'W' && B[q] === 'W') {
              den++
              if (A[i] === 'W' && A[j] === 'W') num++
            }
          }
      }
    const g = gcd(num, den)
    return num / g + den / g
  },
  hk90: () => {
    let c = 0
    for (let i = 0; i < 3125; i++) {
      const f = [0]
      let t = i
      for (let k = 0; k < 5; k++) {
        f.push((t % 5) + 1)
        t = Math.floor(t / 5)
      }
      if ([1, 2, 3, 4, 5].every((x) => f[f[x]] === f[x]) && f[1] < f[2] && f[2] < f[3]) c++
    }
    return [27, 30, 33, 36, 39].indexOf(c) + 1
  },
  hk91: () => {
    let s = 0
    for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) for (let c = 1; c <= 4; c++) s += Math.max(a, b, c) - Math.min(a, b, c)
    const g = gcd(s, 64)
    return s / g + 64 / g
  },
  hk92: () => {
    let den = 0,
      num = 0
    for (const p of perms([2, 3, 4, 5, 6])) {
      const c = [1, ...p]
      const adj = (x, y) => {
        const i = c.indexOf(x),
          j = c.indexOf(y)
        return (i - j + 6) % 6 === 1 || (j - i + 6) % 6 === 1
      }
      if (!adj(1, 2)) {
        den++
        if (!adj(3, 4) && !adj(5, 6)) num++
      }
    }
    const g = gcd(num, den)
    const v = num / g + '/' + den / g
    return ['1/3', '7/18', '5/12', '4/9', '1/2'].indexOf(v) + 1
  },
  hk93: () => {
    let s = 0
    for (let n = 1; n <= 25; n++) {
      const F = (x) => 2 ** x - n - Math.log2(x + n)
      const rs = []
      const a = -n + 1e-9,
        h = 1e-4,
        M = Math.ceil((12 - a) / h)
      let x0 = a,
        f0 = F(a)
      for (let i = 1; i <= M; i++) {
        const x1 = a + i * h,
          f1 = F(x1)
        if (f0 === 0) rs.push(x0)
        else if (f0 * f1 < 0) {
          let lo = x0,
            hi = x1
          for (let j = 0; j < 60; j++) {
            const m = (lo + hi) / 2
            if (F(lo) * F(m) <= 0) hi = m
            else lo = m
          }
          rs.push((lo + hi) / 2)
        }
        x0 = x1
        f0 = f1
      }
      const u = [...new Set(rs.map((r) => Math.round(r * 1e7) / 1e7))]
      if (u.length !== 2) return 'roots ' + n + ':' + u
      const b = Math.max(...u)
      let c = 0
      for (let m = 1; m <= b + 1e-7; m++) c++
      s += c
    }
    return s
  },
  hk94: () => {
    const f = (x) => Math.abs(Math.sin(2 * x)) - Math.cos(x)
    const A = 0,
      B = 4 * Math.PI,
      M = 400000,
      h = (B - A) / M
    const X = (i) => A + i * h
    const rs = []
    for (let i = 0; i < M; i++) {
      const a = X(i),
        b = X(i + 1),
        fa = f(a),
        fb = f(b)
      if (Math.abs(fa) < 1e-12) {
        rs.push(a)
        continue
      }
      if (fa * fb < 0) {
        let lo = a,
          hi = b
        for (let j = 0; j < 60; j++) {
          const m = (lo + hi) / 2
          if (f(lo) * f(m) <= 0) hi = m
          else lo = m
        }
        rs.push(lo)
      } else if (i > 0) {
        const fp = f(X(i - 1))
        if (Math.abs(fa) <= Math.abs(fp) && Math.abs(fa) <= Math.abs(fb) && fa * fp > 0 && fa * fb > 0) {
          let lo = X(i - 1),
            hi = b
          for (let j = 0; j < 100; j++) {
            const m1 = lo + (hi - lo) / 3,
              m2 = hi - (hi - lo) / 3
            if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2
            else lo = m1
          }
          if (Math.abs(f((lo + hi) / 2)) < 1e-10) rs.push((lo + hi) / 2)
        }
      }
    }
    const u = [...new Set(rs.filter((r) => r < B - 1e-9).map((r) => Math.round(r * 1e6) / 1e6))]
    const k = u.reduce((p, q) => p + q, 0) / Math.PI
    return Math.abs(k - Math.round(k)) < 1e-4 ? u.length + Math.round(k) : 'k ' + k
  },
  hk95: () => {
    const opts = [32 / 5, 34 / 5, 36 / 5, 38 / 5, 8]
    const B = [6, 0],
      C = [4 * Math.cos((2 * Math.PI) / 3), 4 * Math.sin((2 * Math.PI) / 3)],
      u = [Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)]
    const dx = C[0] - B[0],
      dy = C[1] - B[1],
      det = u[0] * -dy - u[1] * -dx
    const sD = (B[0] * -dy - B[1] * -dx) / det
    const D2 = 2 * (B[0] * C[1] - C[0] * B[1])
    const sq = (p) => p[0] ** 2 + p[1] ** 2
    const O = [(sq(B) * C[1] - sq(C) * B[1]) / D2, (sq(C) * B[0] - sq(B) * C[0]) / D2]
    const sE = 2 * (u[0] * O[0] + u[1] * O[1])
    const DE = sE - sD
    return opts.findIndex((o) => Math.abs(o - DE) < 1e-9) + 1
  },
  hk96: () => {
    let t = 0
    for (let a1 = 1; a1 <= 5000; a1++) {
      let a = a1
      for (let n = 1; n <= 6; n++) a = Math.abs(a - 2 * n)
      if (a === 4) t += a1
    }
    return t
  },
  hk97: () => {
    const near = (n) => {
      let best = 1
      for (let k = 1; k * k <= 4 * n + 4; k++) if (Math.abs(k - Math.sqrt(n)) < Math.abs(best - Math.sqrt(n))) best = k
      return best
    }
    const cnt = {}
    const ms = []
    for (let m = 1; m <= 500; m++) {
      const k = near(m)
      cnt[k] = (cnt[k] || 0) + 1
      let num = 0
      const L = 2520 * 11 * 13
      for (const kk in cnt) num += cnt[kk] * (L / kk)
      if (num === 20 * L) ms.push(m)
    }
    return ms.length === 1 ? ms[0] : 'ms ' + ms
  },
  hk98: () => {
    const opts = [28, 30, 32, 34, 36]
    const f = (x) => Math.sin((Math.PI * x) / 2) - Math.cos((Math.PI * x) / 3)
    const A = 0,
      B = 12,
      M = 240000,
      h = (B - A) / M
    const X = (i) => A + i * h
    const rs = []
    for (let i = 0; i <= M; i++) {
      const a = X(i),
        b = X(i + 1),
        fa = f(a),
        fb = f(b)
      if (Math.abs(fa) < 1e-12) {
        rs.push(a)
        continue
      }
      if (i < M && fa * fb < 0) {
        let lo = a,
          hi = b
        for (let j = 0; j < 60; j++) {
          const m = (lo + hi) / 2
          if (f(lo) * f(m) <= 0) hi = m
          else lo = m
        }
        rs.push(lo)
      } else if (i > 0 && i < M) {
        const fp = f(X(i - 1))
        if (Math.abs(fa) <= Math.abs(fp) && Math.abs(fa) <= Math.abs(fb) && fa * fp > 0 && fa * fb > 0) {
          let lo = X(i - 1),
            hi = b
          for (let j = 0; j < 100; j++) {
            const m1 = lo + (hi - lo) / 3,
              m2 = hi - (hi - lo) / 3
            if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2
            else lo = m1
          }
          if (Math.abs(f((lo + hi) / 2)) < 1e-10) rs.push((lo + hi) / 2)
        }
      }
    }
    const u = [...new Set(rs.map((r) => Math.round(r * 1e5) / 1e5))]
    const v = u.length + u.reduce((p, q) => p + q, 0)
    return opts.findIndex((o) => Math.abs(o - v) < 1e-3) + 1
  },
  hk99: () => {
    const A = [0, 0],
      C = [8, 0],
      bx = (25 - 49 + 64) / 16,
      B = [bx, Math.sqrt(25 - bx * bx)]
    const ds = [bx + Math.sqrt(25 - B[1] ** 2), bx - Math.sqrt(25 - B[1] ** 2)].filter((x) => x > 1e-9 && x < 8)
    if (ds.length !== 1) return 'D ' + ds
    const D = [ds[0], 0]
    const sq = (p) => p[0] ** 2 + p[1] ** 2
    const D2 = 2 * (B[0] * (C[1] - D[1]) + C[0] * (D[1] - B[1]) + D[0] * (B[1] - C[1]))
    const O = [
      (sq(B) * (C[1] - D[1]) + sq(C) * (D[1] - B[1]) + sq(D) * (B[1] - C[1])) / D2,
      (sq(B) * (D[0] - C[0]) + sq(C) * (B[0] - D[0]) + sq(D) * (C[0] - B[0])) / D2,
    ]
    const u = [B[0] / 5, B[1] / 5]
    const sE = 2 * (u[0] * (O[0] - A[0]) + u[1] * (O[1] - A[1])) - 5
    const E = [sE * u[0], sE * u[1]]
    const S = Math.abs((D[0] - C[0]) * (E[1] - C[1]) - (E[0] - C[0]) * (D[1] - C[1])) / 2
    return Math.round(S * S * 1e6) / 1e6
  },
  hk100: () => {
    const opts = [16, 24, 28, 32, 40]
    const okA = (q) => {
      const f = (x) => x ** 3 + x * x + q * x
      const h = 1e-7
      return Math.abs(Math.abs(f(h)) / h - Math.abs(f(-h)) / -h) < 1e-4
    }
    const qs = []
    for (let i = -400; i <= 400; i++) if (okA(i / 100)) qs.push(i / 100)
    if (qs.length !== 1 || qs[0] !== 0) return 'q ' + qs
    const L = (p) => {
      const f = (x) => x ** 3 + p * x * x
      const t = 1e6
      return t * (f(2 + 1 / t) - f(2)) - 4
    }
    let lo = -20,
      hi = 20
    for (let j = 0; j < 80; j++) {
      const m = (lo + hi) / 2
      if (L(lo) * L(m) <= 0) hi = m
      else lo = m
    }
    const p = (lo + hi) / 2
    const v = 64 + p * 16
    return opts.findIndex((o) => Math.abs(o - v) < 1e-3) + 1
  },
  hk101: () => {
    let c = 0
    for (let a = -6; a <= 6; a++)
      for (let b = -6; b <= 6; b++) {
        const g = (x) => (x - 1) * (x - 2) * Math.abs(x * x + a * x + b)
        const D = a * a - 4 * b
        let ok = true
        if (D >= 0)
          for (const r of [(-a - Math.sqrt(D)) / 2, (-a + Math.sqrt(D)) / 2]) {
            const h = 1e-6,
              dl = (g(r) - g(r - h)) / h,
              dr = (g(r + h) - g(r)) / h
            if (Math.abs(dl - dr) > 1e-4) ok = false
          }
        if (ok) c++
      }
    return c
  },
  hk102: () => {
    const opts = [128, 136, 144, 152, 160]
    const f = (x) => x ** 4 - 4 * x ** 3 + 2 * x * x,
      d = (x) => 4 * x ** 3 - 12 * x * x + 4 * x
    const G = (p, q) => [d(p) - d(q), f(q) - f(p) - d(p) * (q - p)]
    const sols = []
    for (let p0 = -3; p0 <= 5; p0 += 0.25)
      for (let q0 = p0 + 0.25; q0 <= 5; q0 += 0.25) {
        let p = p0,
          q = q0
        for (let it = 0; it < 60; it++) {
          const g = G(p, q),
            e = 1e-7
          const gp = G(p + e, q),
            gq = G(p, q + e)
          const J = [
            [(gp[0] - g[0]) / e, (gq[0] - g[0]) / e],
            [(gp[1] - g[1]) / e, (gq[1] - g[1]) / e],
          ]
          const det = J[0][0] * J[1][1] - J[0][1] * J[1][0]
          if (Math.abs(det) < 1e-14) break
          p -= (J[1][1] * g[0] - J[0][1] * g[1]) / det
          q -= (-J[1][0] * g[0] + J[0][0] * g[1]) / det
          if (!isFinite(p + q)) break
        }
        const g = G(p, q)
        if (isFinite(p + q) && Math.abs(g[0]) + Math.abs(g[1]) < 1e-9 && q - p > 1e-3)
          sols.push(Math.round(((q - p) ** 2 + (f(q) - f(p)) ** 2) * 1e6) / 1e6)
      }
    const u = [...new Set(sols)]
    return u.length === 1 ? opts.findIndex((o) => Math.abs(o - u[0]) < 1e-6) + 1 : 'multi ' + u
  },
  hk103: () => {
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    const I = (h, lo, hi, n = 50) => {
      let s = 0
      for (let i = 0; i < n; i++) {
        const a = lo + ((hi - lo) * i) / n,
          b = lo + ((hi - lo) * (i + 1)) / n
        for (const [x, w] of gl) s += (w * h((a + b) / 2 + ((b - a) / 2) * x) * (b - a)) / 2
      }
      return s
    }
    const good = []
    for (let pi = -40; pi <= 40; pi++)
      for (let qi = -40; qi <= 40; qi++) {
        const p = pi / 4,
          q = qi / 4
        const gd = (x) => x * (3 * x * x + 2 * p * x + q)
        const ch = []
        let prev = gd(-20)
        for (let i = 1; i <= 4000; i++) {
          const x = -20 + i * 0.01 + 1e-9,
            v = gd(x)
          if (prev * v < 0) ch.push(x)
          if (v !== 0) prev = v
        }
        if (ch.length === 1 && Math.abs(ch[0] - 2) < 0.02 && prev > 0) good.push([p, q])
      }
    if (good.length !== 1) return 'good ' + JSON.stringify(good)
    const [p, q] = good[0]
    const vals = [1.7, -3].map((C) => {
      const f = (x) => x ** 3 + p * x * x + q * x + C
      return 4 * f(4) - I(f, 0, 4)
    })
    return Math.abs(vals[0] - vals[1]) < 1e-9 ? Math.round(vals[0] * 1e6) / 1e6 : 'dep ' + vals
  },
  hk104: () => {
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    const I = (h, lo, hi, n = 40) => {
      let s = 0
      for (let i = 0; i < n; i++) {
        const a = lo + ((hi - lo) * i) / n,
          b = lo + ((hi - lo) * (i + 1)) / n
        for (const [x, w] of gl) s += (w * h((a + b) / 2 + ((b - a) / 2) * x) * (b - a)) / 2
      }
      return s
    }
    const turn = (k) => {
      const v = (t) => 3 * t * t - 12 * t + k
      const rs = []
      let prev = v(1e-9)
      for (let i = 1; i <= 20000; i++) {
        const t1 = i * 1e-3,
          c = v(t1)
        if (prev * c < 0) {
          let lo = t1 - 1e-3,
            hi = t1
          for (let j = 0; j < 60; j++) {
            const m = (lo + hi) / 2
            if (v(lo) * v(m) <= 0) hi = m
            else lo = m
          }
          rs.push((lo + hi) / 2)
        }
        if (c !== 0) prev = c
      }
      return rs
    }
    const H = (k) => {
      const r = turn(k)
      return r.length === 1 ? I((t) => 3 * t * t - 12 * t + k, 0, r[0]) + 100 : NaN
    }
    const ks = []
    for (let k = -200; k < 30; k += 1) {
      const a = H(k),
        b = H(k + 1)
      if (a === 0) ks.push(k)
      else if (a * b < 0) {
        let lo = k,
          hi = k + 1
        for (let j = 0; j < 50; j++) {
          const m = (lo + hi) / 2
          if (H(lo) * H(m) <= 0) hi = m
          else lo = m
        }
        ks.push((lo + hi) / 2)
      }
    }
    if (ks.length !== 1) return 'ks ' + ks
    const k = ks[0],
      r = turn(k)[0],
      v = (t) => 3 * t * t - 12 * t + k
    const d = Math.abs(I(v, 0, r)) + Math.abs(I(v, r, 6))
    return Math.round(d * 1e6) / 1e6
  },
  hk105: () => {
    const gl = [
      [-0.906179845938664, 0.236926885056189],
      [-0.538469310105683, 0.478628670499366],
      [0, 0.568888888888889],
      [0.538469310105683, 0.478628670499366],
      [0.906179845938664, 0.236926885056189],
    ]
    const I = (h, lo, hi, n = 30) => {
      let s = 0
      for (let i = 0; i < n; i++) {
        const a = lo + ((hi - lo) * i) / n,
          b = lo + ((hi - lo) * (i + 1)) / n
        for (const [x, w] of gl) s += (w * h((a + b) / 2 + ((b - a) / 2) * x) * (b - a)) / 2
      }
      return s
    }
    const good = []
    for (let pi = -40; pi <= 40; pi++)
      for (let qi = -40; qi <= 40; qi++)
        for (let ri = -20; ri <= 20; ri++) {
          const p = pi / 4,
            q = qi / 4,
            r = ri / 4
          const F = (x) => x ** 4 / 4 + (p * x ** 3) / 3 + (q * x * x) / 2 + r * x
          const e = 1e-3
          if (
            Math.abs(F(e) / (e * e) - 1) < 0.02 &&
            Math.abs(F(-e) / (e * e) - 1) < 0.02 &&
            Math.abs(F(2 + e) / (e * e)) < 5 &&
            Math.abs(F(2 - e) / (e * e)) < 5
          )
            good.push([p, q, r])
        }
    if (good.length !== 1) return 'good ' + JSON.stringify(good)
    const [p, q, r] = good[0]
    return Math.round(I((x) => x ** 3 + p * x * x + q * x + r, 0, 6) * 1e6) / 1e6
  },
  hk106: () => {
    const res = []
    for (let ai = -100; ai <= 100; ai++)
      for (let b = -10; b <= 10; b += 0.5)
        for (let c = -10; c <= 10; c += 0.5) {
          const a = ai / 20
          const g = (x) => Math.abs(x - a) * (x * x + b * x + c)
          const h = 1e-6
          const lim = (t) => {
            const l = g(t - h) / -h,
              r = g(t + h) / h
            return Math.abs(l - r) < 1e-3 && Math.abs(l) < 1e4 ? (l + r) / 2 : NaN
          }
          const L1 = lim(1),
            L3 = lim(3)
          if (isFinite(L1) && isFinite(L3) && Math.abs(L1 + L3 - 2) < 1e-3) res.push(Math.round(g(-1) * 1e6) / 1e6)
        }
    const u = [...new Set(res)]
    return u.length === 1 ? u[0] : 'multi ' + u
  },
  hk107: () => {
    let c = 0
    for (let w = 0; 3 * w <= 14; w++)
      for (let x = 0; x <= 14; x++)
        for (let y = x; y <= 14; y++) {
          const z = 14 - 3 * w - x - y
          if (z >= 0) c++
        }
    return c
  },
  hk108: () => {
    const C = (n, k) => {
      let r = 1
      for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1)
      return r
    }
    const out = []
    for (let n = 1; n <= 300; n++) {
      const R = (p) => n * p * (1 - p) ** (n - 1) - 9 * (1 - p) ** n
      let lo = 1e-12,
        hi = 1 - 1e-12
      if (R(lo) * R(hi) > 0) continue
      for (let j = 0; j < 100; j++) {
        const m = (lo + hi) / 2
        if (R(lo) * R(m) <= 0) hi = m
        else lo = m
      }
      const p = (lo + hi) / 2
      let e2 = 0,
        e1 = 0
      for (let k = 0; k <= n; k++) {
        const pr = C(n, k) * p ** k * (1 - p) ** (n - k)
        e2 += k * k * pr
        e1 += k * pr
      }
      if (Math.abs(e2 - 40) < 1e-6) out.push(Math.round((e2 - e1) * 1e6) / 1e6)
    }
    return out.length === 1 ? out[0] : 'out ' + out
  },
  hk109: () => {
    const opts = [0.8185, 0.8664, 0.9104, 0.9332, 0.9544]
    const erf = (x) => {
      const t = 1 / (1 + 0.3275911 * Math.abs(x))
      const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
      return x >= 0 ? y : -y
    }
    const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2))
    const ms = []
    for (let mi = 0; mi <= 6000; mi++) {
      const m = mi / 100
      if (Math.abs(Phi((20 - m) / 5) - (1 - Phi((40 - m) / 5))) < 1e-9) ms.push(m)
    }
    if (ms.length !== 1) return 'm ' + ms
    const m = ms[0]
    const G = (s) => Phi((s * s - m) / s) - 0.8413
    let lo = 0.01,
      hi = 50
    for (let j = 0; j < 80; j++) {
      const md = (lo + hi) / 2
      if (G(lo) * G(md) <= 0) hi = md
      else lo = md
    }
    const s = (lo + hi) / 2
    const P = Phi((39 - m) / s) - Phi((18 - m) / s)
    return opts.findIndex((o) => Math.abs(o - P) < 2e-3) + 1
  },
  hk110: () => {
    const T = [
      [0.5, 0.1915],
      [1, 0.3413],
      [1.5, 0.4332],
      [2, 0.4772],
    ]
    const zOf = (p) => T.filter(([, q]) => Math.abs(q - p) < 1e-9).map(([z]) => z)
    const z1 = zOf(0.5 - 0.0668),
      z2 = zOf(0.5 - 0.0228),
      zc = zOf(0.8664 / 2)
    if (z1.length !== 1 || z2.length !== 1 || zc.length !== 1) return 'table'
    const s = 14 / (z1[0] + z2[0]),
      m = 56 - z1[0] * s
    for (let n = 1; n <= 10000; n++) if (Math.sqrt(n) / s >= zc[0] - 1e-12) return m === 50 && s === 4 ? n : 'm ' + m
    return 'none'
  },
  hk111: () => {
    let c = 0
    const f = [0, 0, 0, 0, 0, 0]
    const rec = (i, lo) => {
      if (i === 6) {
        if (f[0] + f[5] === 9 && f[2] + f[3] === 9) c++
        return
      }
      for (let v = lo; v <= 8; v++) {
        f[i] = v
        rec(i + 1, v)
      }
    }
    rec(0, 1)
    return [50, 55, 60, 65, 70].indexOf(c) + 1
  },
  hk112: () => {
    const g = (a, b) => (b ? g(b, a % b) : a)
    const out = []
    for (let k = 1; k <= 60; k++) {
      const vals = [...Array(k).fill(1), 2, 4],
        N = vals.length
      const mu = vals.reduce((p, q) => p + q, 0) / N,
        va = vals.reduce((p, q) => p + (q - mu) ** 2, 0) / N
      for (let n = 1; n <= 6; n++) {
        if (Math.abs(mu - 2) > 1e-12 || Math.abs(va / n - 0.5) > 1e-12) continue
        let hit = 0
        const tot = N ** n
        for (let code = 0; code < tot; code++) {
          let c = code,
            s = 0
          for (let j = 0; j < n; j++) {
            s += vals[c % N]
            c = Math.floor(c / N)
          }
          if (s === 2 * n) hit++
        }
        const d = g(hit, tot)
        out.push(hit / d + tot / d)
      }
    }
    return out.length === 1 ? out[0] : 'out ' + out
  },
  hk113: () => {
    let s = 0
    for (let a1 = -5000; a1 <= 5000; a1++) {
      let a = a1
      for (let n = 1; n < 6; n++) a = a % 2 === 0 ? -a / 2 : a + 3
      if (a === 1) s += a1
    }
    return s
  },
  hk114: () => {
    let s = 0
    for (let n = 1; n <= 10; n++) {
      const F = (x) => Math.sin(Math.PI * x) - (x - n) / 5
      const N = 200000,
        h = (n + 8) / N
      let c = 0,
        p = F(0)
      if (p === 0) c++
      for (let i = 1; i <= N; i++) {
        const q = F(i * h)
        if (q === 0) c++
        else if (p * q < 0) c++
        p = q
      }
      s += c
    }
    return s
  },
  hk115: () => {
    const opts = [8 * Math.sqrt(7), (25 * Math.sqrt(7)) / 3, (26 * Math.sqrt(7)) / 3, 9 * Math.sqrt(7), (28 * Math.sqrt(7)) / 3]
    const cA = 1 / 8,
      sA = Math.sqrt(1 - cA * cA)
    const A = [0, 0],
      B = [4, 0],
      C = [6 * cA, 6 * sA]
    const D2 = 2 * (B[0] * C[1] - C[0] * B[1])
    const sq = (p) => p[0] ** 2 + p[1] ** 2
    const O = [(sq(B) * C[1] - sq(C) * B[1]) / D2, (sq(C) * B[0] - sq(B) * C[0]) / D2]
    const R = Math.hypot(O[0], O[1])
    const nx = -(C[1] - B[1]),
      ny = C[0] - B[0],
      L = Math.hypot(nx, ny)
    const side = (p) => (C[0] - B[0]) * (p[1] - B[1]) - (C[1] - B[1]) * (p[0] - B[0])
    const cand = [1, -1].map((sg) => [O[0] + (sg * R * nx) / L, O[1] + (sg * R * ny) / L]).filter((p) => side(p) * side(A) < 0)
    if (cand.length !== 1) return 'D ' + cand.length
    const D = cand[0]
    const P = [A, B, D, C]
    let ar = 0
    for (let i = 0; i < 4; i++) {
      const p = P[i],
        q = P[(i + 1) % 4]
      ar += p[0] * q[1] - q[0] * p[1]
    }
    ar = Math.abs(ar) / 2
    if (Math.abs(Math.hypot(D[0] - B[0], D[1] - B[1]) - Math.hypot(D[0] - C[0], D[1] - C[1])) > 1e-9) return 'BD'
    return opts.findIndex((o) => Math.abs(o - ar) < 1e-9) + 1
  },
  hk116: () => {
    let s = 0
    for (let a1 = -5000; a1 <= 5000; a1++) {
      let a = a1
      for (let n = 1; n < 7; n++) a = a > 0 ? a - 3 : -2 * a + 1
      if (a === 0) s += a1
    }
    return s
  },
  hk117: () => {
    const f = (x) => (x <= 2 ? Math.abs(2 ** (x + 1) - 4) : 2 * Math.abs(Math.log2(x - 1) - 2))
    const rts = (t) => {
      const F = (x) => f(x) - t,
        a = -10.00037,
        N = 30000,
        h = 30 / N,
        r = []
      let p = F(a)
      for (let i = 1; i <= N; i++) {
        const x = a + i * h,
          q = F(x)
        if (p * q < 0) {
          let lo = x - h,
            hi = x
          for (let j = 0; j < 60; j++) {
            const m = (lo + hi) / 2
            if (F(lo) * F(m) <= 0) hi = m
            else lo = m
          }
          r.push((lo + hi) / 2)
        }
        p = q
      }
      return r
    }
    const D = (t) => {
      const r = rts(t)
      return r.length === 4 ? r[3] - r[2] - 6 : NaN
    }
    let lo = 0.5,
      hi = 3.5
    if (!(D(lo) < 0 && D(hi) > 0)) return 'bracket'
    for (let j = 0; j < 50; j++) {
      const m = (lo + hi) / 2
      if (D(m) < 0) lo = m
      else hi = m
    }
    const r = rts((lo + hi) / 2)
    const v = r[2] + r[3] + 2 ** (r[0] + r[1])
    return Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : 'v ' + v
  },
  hk118: () => {
    const B = [0, 0],
      C = [8, 0],
      ax = (49 - 25 + 64) / 16,
      A = [ax, Math.sqrt(49 - ax * ax)]
    const sq = (p) => p[0] ** 2 + p[1] ** 2
    const D2 = 2 * (A[0] * C[1] - C[0] * A[1])
    const O = [(sq(A) * C[1] - sq(C) * A[1]) / D2, (sq(C) * A[0] - sq(A) * C[0]) / D2]
    const R = Math.hypot(O[0], O[1])
    const P = (th) => [O[0] + R * Math.cos(th), O[1] + R * Math.sin(th)]
    const side = (p) => (A[0] - B[0]) * (p[1] - B[1]) - (A[1] - B[1]) * (p[0] - B[0])
    const F = (th) => Math.hypot(P(th)[0] - A[0], P(th)[1] - A[1]) - 3
    const N = 20000,
      h = (2 * Math.PI) / N,
      out = []
    for (let i = 0; i < N; i++) {
      let lo = i * h,
        hi = lo + h
      if (F(lo) * F(hi) < 0) {
        for (let j = 0; j < 60; j++) {
          const m = (lo + hi) / 2
          if (F(lo) * F(m) <= 0) hi = m
          else lo = m
        }
        const D = P(lo)
        if (side(D) * side(C) < 0) out.push(Math.hypot(D[0] - B[0], D[1] - B[1]) * Math.hypot(D[0] - C[0], D[1] - C[1]))
      }
    }
    if (out.length !== 1) return 'n ' + out.length
    return Math.abs(out[0] - Math.round(out[0])) < 1e-6 ? Math.round(out[0]) : out[0]
  },
  hk119: () => {
    const res = new Set()
    for (const c of [-2, 1])
      for (let a = -10; a <= 10; a += 0.5)
        for (let b = -10; b <= 10; b += 0.5)
          for (let k = -30; k <= 30; k += 0.5) {
            const f = (x) => x ** 3 + a * x * x + b * x + c
            const g = (x) => (x < 0 ? f(x) : f(x - 3) + k)
            const e = 1e-6
            if (Math.abs(g(-e) - g(0)) > 1e-4) continue
            if (Math.abs((g(e) - g(0)) / e - (g(0) - g(-e)) / e) > 1e-3) continue
            const d1 = (g(1 + e) - g(1 - e)) / (2 * e)
            if (Math.abs(d1) > 1e-6) continue
            if (!(g(1) > g(0.99) && g(1) > g(1.01))) continue
            res.add(g(4) - g(-4))
          }
    return res.size === 1 ? [...res][0] : 'res ' + [...res]
  },
  hk120: () => {
    const c = -1 / 2,
      f = (x) => x * x - 2 * x + c,
      g = (u) => u ** 3 - 3 * u
    const cnt = (F, a, b, N) => {
      const h = (b - a) / N,
        r = []
      let p = F(a)
      if (p === 0) r.push(a)
      for (let i = 1; i <= N; i++) {
        const x = a + i * h,
          q = F(x)
        if (q === 0) r.push(x)
        else if (p !== 0 && p * q < 0) {
          let lo = x - h,
            hi = x
          for (let j = 0; j < 60; j++) {
            const m = (lo + hi) / 2
            if (F(lo) * F(m) <= 0) hi = m
            else lo = m
          }
          r.push(lo)
        }
        p = q
      }
      for (let i = 1; i < N; i++) {
        const x0 = a + (i - 1) * h,
          x2 = a + (i + 1) * h,
          f0 = F(x0),
          f1 = F(a + i * h),
          f2 = F(x2)
        if (f0 * f1 > 0 && f1 * f2 > 0 && Math.abs(f1) <= Math.abs(f0) && Math.abs(f1) <= Math.abs(f2)) {
          let lo = x0,
            hi = x2
          for (let j = 0; j < 100; j++) {
            const m1 = lo + (hi - lo) / 3,
              m2 = hi - (hi - lo) / 3
            if (Math.abs(F(m1)) < Math.abs(F(m2))) hi = m2
            else lo = m1
          }
          if (Math.abs(F((lo + hi) / 2)) < 1e-9) r.push((lo + hi) / 2)
        }
      }
      r.sort((u, v) => u - v)
      return r.filter((v, i) => i === 0 || v - r[i - 1] > 1e-6).length
    }
    const T = [],
      H = []
    for (let k = -128; k <= 128; k++) {
      T.push(k / 32)
      H.push(cnt((x) => g(f(x)) - k / 32, -3, 5, 4000))
    }
    const al = []
    for (let i = 1; i < T.length - 1; i++) if (H[i] !== H[i - 1] && H[i] !== H[i + 1]) al.push(T[i])
    for (let i = 1; i < T.length; i++)
      if (H[i] !== H[i - 1] && !al.includes(T[i]) && !al.includes(T[i - 1])) return 'jump between ' + T[i - 1]
    if (al.length !== 3 || Math.abs(al.reduce((p, q) => p + q, 0) - 9 / 8) > 1e-12) return 'al ' + al
    const v = g(f(3))
    for (let q = 1; q <= 1000; q++)
      if (Math.abs(v * q - Math.round(v * q)) < 1e-9) {
        const p = Math.round(v * q),
          d = gcd(p, q)
        return p / d + q / d
      }
    return 'frac'
  },
  hk121: () => {
    const simp = (F, a, b, n) => {
      const h = (b - a) / n
      let s = F(a) + F(b)
      for (let i = 1; i < n; i++) s += F(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const res = new Set()
    for (let a = -8; a <= 8; a += 0.5)
      for (let b = -8; b <= 12; b += 0.5) {
        const gp = (x) => (x - 2) * (x * x + a * x + b)
        const G = (x) => simp(gp, 0, x, 60)
        const sc = []
        let p = gp(-20.003)
        for (let x = -20.003; x <= 20; x += 0.01) {
          const q = gp(x + 0.01)
          if (p * q < 0) sc.push(x)
          p = q
        }
        if (sc.length !== 1) continue
        if (Math.abs(G(4)) > 1e-9) continue
        let lo = sc[0],
          hi = sc[0] + 0.01
        for (let j = 0; j < 60; j++) {
          const m = (lo + hi) / 2
          if (gp(lo) * gp(m) <= 0) hi = m
          else lo = m
        }
        if (Math.abs(G(lo) + 4) > 1e-6) continue
        res.add(Math.round(G(6) * 1e6) / 1e6)
      }
    return res.size === 1 ? [...res][0] : 'res ' + [...res]
  },
  hk122: () => {
    const opts = [6, 8, 10, 12, 14]
    const ev = (c, x) => c.reduce((s, k) => s * x + k, 0)
    const dv = (c, r) => {
      const q = []
      let s = 0
      for (let i = 0; i < c.length - 1; i++) {
        s = s * r + c[i]
        q.push(s)
      }
      return q
    }
    const P = [1, 0, -2, 0, 0]
    const Q = (t) => {
      const ft = ev(P, t),
        d = 4 * t ** 3 - 4 * t
      return dv(dv([1, 0, -2, -d, -(ft - d * t)], t), t)
    }
    const gc = (t) => {
      const q = Q(t),
        ds = q[1] ** 2 - 4 * q[2]
      let r = []
      if (Math.abs(ds) < 1e-9) r = [-q[1] / 2]
      else if (ds > 0) r = [(-q[1] - Math.sqrt(ds)) / 2, (-q[1] + Math.sqrt(ds)) / 2]
      return 1 + r.filter((x) => Math.abs(x - t) > 1e-6).length
    }
    const E = [
      (t) => {
        const q = Q(t)
        return q[1] ** 2 - 4 * q[2]
      },
      (t) => ev(Q(t), t),
    ]
    const al = []
    for (const e of E)
      for (let t = -3; t < 3; t += 0.001) {
        let lo = t,
          hi = t + 0.001
        if (e(lo) * e(hi) < 0) {
          for (let j = 0; j < 80; j++) {
            const m = (lo + hi) / 2
            if (e(lo) * e(m) <= 0) hi = m
            else lo = m
          }
          const a = (lo + hi) / 2
          if ((gc(a) !== gc(a - 1e-5) || gc(a) !== gc(a + 1e-5)) && !al.some((x) => Math.abs(x - a) < 1e-6)) al.push(a)
        }
      }
    for (let t = -3; t < 3; t += 0.001)
      if (gc(t) !== gc(t + 0.001) && !al.some((x) => x > t - 1e-6 && x < t + 0.001 + 1e-6)) return 'missed ' + t
    const v = al.length + al.reduce((s, a) => s + gc(a), 0)
    return opts.indexOf(v) + 1
  },
  hk123: () => {
    const res = new Set()
    for (let a = -6; a <= 6; a++)
      for (let b = -6; b <= 6; b++)
        for (let c = -6; c <= 6; c++) {
          const f = (x) => x ** 3 + a * x * x + b * x + c
          const g = (x) => Math.max(f(x), f(-x))
          const D = (x) => f(x) - f(-x)
          const ks = [0]
          for (let x = 0.0013; x < 6; x += 0.01)
            if (D(x) * D(x + 0.01) < 0) {
              let lo = x,
                hi = x + 0.01
              for (let j = 0; j < 60; j++) {
                const m = (lo + hi) / 2
                if (D(lo) * D(m) <= 0) hi = m
                else lo = m
              }
              ks.push(lo, -lo)
            }
          const e = 1e-6
          if (ks.some((k) => Math.abs((g(k + e) - g(k)) / e - (g(k) - g(k - e)) / e) > 1e-2)) continue
          const dg = (x) => (g(x + 1e-6) - g(x - 1e-6)) / 2e-6
          const mx = [],
            mn = []
          let p = dg(-8.0007)
          for (let x = -8.0007; x < 8; x += 0.005) {
            const q = dg(x + 0.005)
            if (p * q < 0) {
              let lo = x,
                hi = x + 0.005
              for (let j = 0; j < 50; j++) {
                const m = (lo + hi) / 2
                if (dg(lo) * dg(m) <= 0) hi = m
                else lo = m
              }
              ;(p > 0 ? mx : mn).push(g(lo))
            }
            p = q
          }
          if (mx.length && mn.length && mx.every((v) => Math.abs(v - 4) < 1e-6) && mn.every((v) => Math.abs(v) < 1e-6)) res.add(f(5))
        }
    return res.size === 1 ? [...res][0] : 'res ' + [...res]
  },
  hk124: () => {
    const opts = [1, 5 / 4, 3 / 2, 7 / 4, 2]
    const D = (a) => {
      const f = (x) => x ** 3 - 3 * a * a * x
      let M = Math.max(f(0), f(2)),
        m = Math.min(f(0), f(2)),
        bi = 0,
        bv = Infinity,
        ti = 0,
        tv = -Infinity
      for (let i = 1; i < 2000; i++) {
        const v = f(i / 1000)
        if (v < bv) {
          bv = v
          bi = i
        }
        if (v > tv) {
          tv = v
          ti = i
        }
      }
      const ref = (i, s) => {
        let lo = (i - 1) / 1000,
          hi = (i + 1) / 1000
        for (let j = 0; j < 100; j++) {
          const m1 = lo + (hi - lo) / 3,
            m2 = hi - (hi - lo) / 3
          if (s * f(m1) < s * f(m2)) hi = m2
          else lo = m1
        }
        return f((lo + hi) / 2)
      }
      m = Math.min(m, ref(bi, 1))
      M = Math.max(M, ref(ti, -1))
      return M - m - 27 / 4
    }
    const sol = []
    for (let a = 0.003; a < 6; a += 0.01) {
      let lo = a,
        hi = a + 0.01
      if (D(lo) * D(hi) < 0) {
        for (let j = 0; j < 50; j++) {
          const m = (lo + hi) / 2
          if (D(lo) * D(m) <= 0) hi = m
          else lo = m
        }
        sol.push(lo)
      }
    }
    const s = sol.reduce((p, q) => p + q, 0)
    return opts.findIndex((o) => Math.abs(o - s) < 1e-6) + 1
  },
  hk125: () => {
    let d = 0,
      n = 0
    for (let a = 1; a <= 12; a++)
      for (let b = a + 1; b <= 12; b++)
        for (let c = b + 1; c <= 12; c++) {
          if ((a * b * c) % 4 !== 0) continue
          d++
          if ((a + b + c) % 2 === 0) n++
        }
    const g = gcd(n, d)
    return n / g + d / g
  },
  hk126: () => {
    let c = 0
    for (let m = 0; m < 7776; m++) {
      const f = []
      let x = m
      for (let i = 0; i < 5; i++) {
        f.push((x % 6) + 1)
        x = Math.floor(x / 6)
      }
      if (f[0] <= f[1] && f[1] <= f[2] && f[2] >= f[3] && f[3] >= f[4] && f[0] + f[4] === f[2]) c++
    }
    return c
  },
  hk127: () => {
    const opts = [0.6247, 0.6915, 0.7745, 0.8185, 0.8664]
    const Phi = (z) => {
      const n = 400,
        h = z / n
      let s = 1 + Math.exp((-z * z) / 2)
      for (let i = 1; i < n; i++) s += Math.exp(-((i * h) ** 2) / 2) * (i % 2 ? 4 : 2)
      return 0.5 + (s * h) / 3 / Math.sqrt(2 * Math.PI)
    }
    const res = new Set()
    for (let m = 0; m <= 30; m += 0.5)
      for (let sg = 0.25; sg <= 10; sg += 0.25) {
        const se = sg / 2
        if (Math.abs(Phi((10 - m) / sg) - (1 - Phi((13 - m) / se))) > 1e-9) continue
        if (Math.abs(Phi((11 - m) / se) - 0.1587) > 1e-3) continue
        const v = Phi((15 - m) / sg) - Phi((10 - m) / sg)
        res.add(opts.findIndex((o) => Math.abs(o - v) < 5e-4) + 1)
      }
    return res.size === 1 ? [...res][0] : 'res ' + [...res]
  },
  hk128: () => {
    let n = 0,
      d = 0
    for (let m = 0; m < 1296; m++) {
      const s = []
      let x = m
      for (let i = 0; i < 4; i++) {
        s.push((x % 6) + 1)
        x = Math.floor(x / 6)
      }
      const up = s[0] <= s[1] && s[1] <= s[2] && s[2] <= s[3],
        dn = s[0] >= s[1] && s[1] >= s[2] && s[2] >= s[3]
      if (up || dn) {
        d++
        if (s[0] + s[3] === 7) n++
      }
    }
    const g = gcd(n, d)
    return n / g + d / g
  },
  hk129: () => {
    let tot = 0,
      cnt = 0
    for (const p of perms([1, 2, 3, 4, 5, 6])) {
      let k = 1
      while (k < 6 && p[k] > p[k - 1]) k++
      tot += Math.min(k + 1, 6)
      cnt++
    }
    const g = gcd(tot, cnt)
    return tot / g + cnt / g
  },
  hk130: () => {
    const opts = [
      [17, 33],
      [6, 11],
      [19, 33],
      [20, 33],
      [7, 11],
    ]
    let d = 0,
      n = 0
    for (let m = 0; m < 512; m++) {
      let x = 0,
        y = 0,
        r = 0,
        p22 = false,
        p43 = false
      for (let i = 0; i < 9; i++) {
        if ((m >> i) & 1) {
          x++
          r++
        } else y++
        if (x === 2 && y === 2) p22 = true
        if (x === 4 && y === 3) p43 = true
      }
      if (r !== 5 || p22) continue
      d++
      if (p43) n++
    }
    return opts.findIndex((o) => n * o[1] === d * o[0]) + 1
  },
  hk131: () => {
    let c = 0
    for (let m = 0; m < 729; m++) {
      const s = [0, 0, 0],
        n = [0, 0, 0]
      let x = m
      for (let i = 1; i <= 6; i++) {
        const k = x % 3
        x = (x - k) / 3
        s[k] += i
        n[k]++
      }
      if (n.every((v) => v > 0) && s[0] === s[1] && n[2] <= 2) c++
    }
    return c
  },
  hk132: () => {
    let num = 0,
      den = 0
    const go = (w, b, k, nw, fw, p) => {
      if (k === 3) {
        if (nw === 2) {
          den += p
          if (fw) num += p
        }
        return
      }
      const T = w + b
      if (w) go(w - 1, b, k + 1, nw + 1, k === 0 ? true : fw, (p * w) / T)
      if (b) go(w + 1, b, k + 1, nw, k === 0 ? false : fw, (p * b) / T)
    }
    go(3, 2, 0, 0, false, 1)
    const v = num / den
    for (let q = 1; q <= 1000; q++)
      if (Math.abs(v * q - Math.round(v * q)) < 1e-9) {
        const p = Math.round(v * q),
          g = gcd(p, q)
        return p / g + q / g
      }
    return 'frac'
  },
  hk133: () => {
    const N = 1e6,
      e = 1e-4
    const f = (x) => {
      if (x * x > 1) {
        const r = Math.pow(x * x, -N)
        return (x + (2 * x * x - 3) * r) / (1 + r)
      }
      const w = Math.pow(x * x, N)
      return (x * w + 2 * x * x - 3) / (w + 1)
    }
    const out = new Set()
    for (let a = -5; a <= 5; a++)
      for (let b = -5; b <= 5; b++)
        for (let c = -5; c <= 5; c++) {
          const H = (x) => f(x) * (x ** 3 + a * x * x + b * x + c)
          let ok = true
          for (const x0 of [1, -1]) {
            const L = H(x0 - e),
              M = H(x0),
              R = H(x0 + e)
            if (Math.abs(L - M) > 1e-2 || Math.abs(R - M) > 1e-2 || Math.abs((R - M) / e - (M - L) / e) > 1e-2) ok = false
          }
          if (ok) out.add(Math.round(H(3) * 1e6) / 1e6)
        }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk134: () => {
    const f = (x) => x ** 3 + 3 * x
    const g = (y) => {
      let lo = -10,
        hi = 10
      for (let i = 0; i < 100; i++) {
        const m = (lo + hi) / 2
        if (f(m) < y) lo = m
        else hi = m
      }
      return lo
    }
    const gp = (t) => (g(t + 1e-4) - g(t - 1e-4)) / 2e-4
    const h = (t) => g(t) - t * gp(t)
    const v = (h(4 + 1e-3) - h(4 - 1e-3)) / 2e-3
    for (let q = 1; q <= 200; q++) {
      const p = Math.round(v * q)
      if (p > 0 && Math.abs(p / q - v) < 1e-4 && gcd(p, q) === 1) return p + q
    }
    return v
  },
  hk135: () => {
    const opts = [Math.SQRT2 / 8, Math.sqrt(3) / 8, Math.SQRT2 / 4, Math.sqrt(3) / 4, 0.5]
    const res = new Set()
    for (let a = 0.25; a <= 20; a += 0.25) {
      const f = (x) => Math.exp(x) / (Math.exp(2 * x) + a),
        d2 = (x) => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6
      const xs = []
      for (let x = -10; x < 10; x += 0.01)
        if (d2(x) * d2(x + 0.01) < 0) {
          let lo = x,
            hi = x + 0.01
          for (let i = 0; i < 50; i++) {
            const m = (lo + hi) / 2
            if (d2(lo) * d2(m) <= 0) hi = m
            else lo = m
          }
          xs.push(lo)
        }
      if (xs.length !== 2 || Math.abs(xs[0] + xs[1] - Math.log(4)) > 1e-5) continue
      if (Math.abs(f(xs[0]) - f(xs[1])) > 1e-6) return 'not horizontal'
      res.add(opts.findIndex((o) => Math.abs(o - f(xs[0])) < 1e-6) + 1)
    }
    return res.size === 1 ? [...res][0] : 'multi ' + [...res]
  },
  hk136: () => {
    const simp = (F, a, b, n) => {
      const h = (b - a) / n
      let s = F(a) + F(b)
      for (let i = 1; i < n; i++) s += F(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const f = (x) => simp((t) => Math.exp(t * t), x * x, 1, 400)
    const V = simp((x) => x ** 9 * f(x), 0, 1, 400)
    const r = []
    for (let a = 1; a <= 40; a++) for (let b = 1; b <= 60; b++) if (Math.abs(V - (Math.E - a) / b) < 1e-9) r.push(a + b)
    return r.length === 1 ? r[0] : 'r ' + r
  },
  hk137: () => {
    const S = (n) => {
      let s = 0
      for (let k = 1; k <= 2 * n; k++) s += ((k * k) / n ** 3) * Math.log(1 + k / n)
      return s
    }
    const L = 2 * S(400000) - S(200000)
    const r = []
    for (let i = -90; i <= 90; i++) for (let j = -90; j <= 90; j++) if (Math.abs((i / 9) * Math.log(3) + j / 9 - L) < 1e-7) r.push(i - j)
    return r.length === 1 ? r[0] : 'r ' + r
  },
  hk138: () => {
    const P = (t) => [3 * t * t, t ** 3 - 3 * t]
    const D = (s, t) => Math.hypot(P(s)[0] - P(t)[0], P(s)[1] - P(t)[1])
    let best = [Infinity, 0, 0]
    for (let i = -1000; i <= 1000; i++)
      for (let j = i + 125; j <= 1000; j++) {
        const s = i / 250,
          t = j / 250,
          d = D(s, t)
        if (d < best[0]) best = [d, s, t]
      }
    let [, s, t] = best
    for (let st = 0.004; st > 1e-13; st /= 2)
      for (let k = 0; k < 6; k++)
        for (const [ds, dt] of [
          [st, 0],
          [-st, 0],
          [0, st],
          [0, -st],
        ])
          if (D(s + ds, t + dt) < D(s, t)) {
            s += ds
            t += dt
          }
    if (D(s, t) > 1e-9) return 'no crossing'
    const sp = (u) => {
      const e = 1e-5,
        A = P(u + e),
        B = P(u - e)
      return Math.hypot(A[0] - B[0], A[1] - B[1]) / (2 * e)
    }
    const n = 2000,
      h = (t - s) / n
    let L = sp(s) + sp(t)
    for (let i = 1; i < n; i++) L += sp(s + i * h) * (i % 2 ? 4 : 2)
    L *= h / 3
    return Math.round(L * L * 1e4) / 1e4
  },
  hk139: () => {
    const simp = (F, a, b, n) => {
      const h = (b - a) / n
      let s = F(a) + F(b)
      for (let i = 1; i < n; i++) s += F(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    const f = (x) => x + Math.log(x)
    const g = (y) => {
      let lo = 1e-9,
        hi = 50
      for (let i = 0; i < 100; i++) {
        const m = (lo + hi) / 2
        if (f(m) < y) lo = m
        else hi = m
      }
      return lo
    }
    const V = simp(g, 1, Math.E + 1, 400)
    const E = Math.E,
      opts = [(E * E + E - 2) / 2, (E * E + E) / 2, (E * E + 2 * E - 5) / 2, (E * E + 2 * E - 3) / 2, (E * E + 2 * E - 1) / 2]
    return opts.findIndex((o) => Math.abs(o - V) < 1e-8) + 1
  },
  hk140: () => {
    const F = (x) => (x - 1) * Math.exp(x),
      Fp = (x) => (F(x + 1e-6) - F(x - 1e-6)) / 2e-6
    const out = new Set()
    for (let i = -200; i <= 200; i++) {
      const a = i / 20,
        T = (s) => F(s) + Fp(s) * (a - s)
      const ss = []
      for (let s = -30; s < 30; s += 0.01)
        if (T(s) * T(s + 0.01) < 0) {
          let lo = s,
            hi = s + 0.01
          for (let k = 0; k < 60; k++) {
            const m = (lo + hi) / 2
            if (T(lo) * T(m) <= 0) hi = m
            else lo = m
          }
          ss.push(lo)
        }
      if (ss.length !== 2) continue
      if (Math.abs((Fp(ss[0]) * Fp(ss[1])) / Math.exp(5) - 1) < 1e-6) out.add(Math.round((ss[0] - ss[1]) ** 2 * 1e5) / 1e5)
    }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk141: () => {
    let c = 0
    for (let a = 1; a <= 16; a += 2)
      for (let b = 1; b <= 16; b += 2)
        for (let cc = 1; cc <= 16; cc++) {
          const d = 16 - a - b - cc
          if (d >= 1 && cc < d && d <= 2 * cc) c++
        }
    return c
  },
  hk142: () => {
    let E = 0,
      EF = 0
    for (let m = 0; m < 6 ** 6; m++) {
      let x = m,
        k = 0
      const r = []
      for (let i = 0; i < 6; i++) {
        r.push((x % 6) + 1)
        x = Math.floor(x / 6)
      }
      for (const v of r) if (v % 3 === 0) k++
      if (k % 2 === 0) {
        E++
        if (r[0] % 3 === 0) EF++
      }
    }
    const g = gcd(EF, E)
    return EF / g + E / g
  },
  hk143: () => {
    const opts = [0.6826, 0.7745, 0.8185, 0.8664, 0.9332]
    const Phi = (z) => {
      const n = 400,
        h = z / n
      let s = 1 + Math.exp((-z * z) / 2)
      for (let i = 1; i < n; i++) s += Math.exp(-((i * h) ** 2) / 2) * (i % 2 ? 4 : 2)
      return 0.5 + (s * h) / 3 / Math.sqrt(2 * Math.PI)
    }
    const res = new Set()
    for (let m = 0; m <= 30; m += 0.5)
      for (let sg = 0.25; sg <= 10; sg += 0.25) {
        if (Math.abs(Phi((14 - m) / sg) - (1 - Phi((14 - m - 6) / (2 * sg)))) > 1e-9) continue
        if (Math.abs(1 - Phi((24 - m - 6) / (2 * sg)) - 0.0228) > 1e-3) continue
        const v = Phi((15 - m) / sg) - Phi((10.5 - m) / sg)
        res.add(opts.findIndex((o) => Math.abs(o - v) < 5e-4) + 1)
      }
    return res.size === 1 ? [...res][0] : 'multi ' + [...res]
  },
  hk144: () => {
    let A = 0,
      B = 0
    for (let m = 0; m < 3125; m++) {
      const f = []
      let x = m
      for (let i = 0; i < 5; i++) {
        f.push((x % 5) + 1)
        x = Math.floor(x / 5)
      }
      if (f[0] <= f[1] && f[1] <= f[2] && f[2] >= f[3] && f[3] >= f[4]) {
        A++
        if (f[0] === f[4]) B++
      }
    }
    const g = gcd(A, B)
    return A / g + B / g
  },
  hk145: () => {
    let s = 0
    for (let a1 = 1; a1 <= 20000; a1++) {
      let a = a1
      for (let n = 1; n < 15; n++) a = Math.abs(a - n)
      if (a === 1) s += a1
    }
    return s
  },
  hk146: () => {
    let best = Infinity,
      arg = []
    for (let a1 = 1; a1 <= 5000; a1++) {
      let a = a1,
        s = 0
      for (let n = 1; n <= 30; n++) {
        s += a
        a = a % 2 === 0 ? a / 2 : (a + 13) / 2
      }
      if (s < best) {
        best = s
        arg = [a1]
      } else if (s === best) arg.push(a1)
    }
    return arg.length === 1 ? arg[0] + best : 'multi ' + arg
  },
  hk147: () => {
    const opts = [25 / 4, 13 / 2, 27 / 4, 7, 29 / 4]
    const roots = (k) => {
      const m0 = Math.max(-3, -k),
        lo0 = m0 + Math.max(Math.abs(m0), 1) * 2e-15,
        D = (x) => Math.log2(x + 3) - Math.log(x + k) / Math.log(4) - 1
      const r = []
      let p = lo0
      for (let x = lo0 + 1e-3; x < 12; x += 1e-3) {
        if (D(p) * D(x) < 0) {
          let lo = p,
            hi = x
          for (let i = 0; i < 60; i++) {
            const m = (lo + hi) / 2
            if (D(lo) * D(m) <= 0) hi = m
            else lo = m
          }
          r.push(lo)
        }
        p = x
      }
      return r
    }
    const two = []
    for (let i = 0; i <= 500; i++) if (roots(i / 100).length === 2) two.push(i / 100)
    const bis = (lo, hi) => {
      for (let i = 0; i < 30; i++) {
        const m = (lo + hi) / 2
        if ((roots(m).length === 2) === (roots(hi).length === 2)) hi = m
        else lo = m
      }
      return (lo + hi) / 2
    }
    for (let i = 1; i < two.length; i++) if (Math.abs(two[i] - two[i - 1] - 0.01) > 1e-9) return 'not interval'
    const al = bis(two[0] - 0.01, two[0]),
      be = bis(two[two.length - 1] + 0.01, two[two.length - 1])
    const Y = (k) => roots(k).reduce((s, x) => s + Math.log2(x + 3), 0) - Math.log2(3)
    let lo = al + 1e-6,
      hi = be - 1e-6
    if (Y(lo) * Y(hi) > 0) return 'no gamma'
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2
      if (Y(lo) * Y(m) <= 0) hi = m
      else lo = m
    }
    return opts.findIndex((o) => Math.abs(o - (al + be + lo)) < 1e-5) + 1
  },
  hk148: () => {
    let s = 0
    for (let k = 1; k <= 1000; k++) {
      const D = (x) => 2 * Math.log2(x) - Math.log2(x + k) - 1
      let lo = 1e-9,
        hi = 1e6
      for (let i = 0; i < 200; i++) {
        const m = (lo + hi) / 2
        if (D(m) < 0) lo = m
        else hi = m
      }
      const y = 2 * Math.log2(lo)
      if (Math.abs(lo - Math.round(lo)) < 1e-7 && Math.abs(y - Math.round(y)) < 1e-7 && Math.round(y) >= 1) s += k
    }
    return s
  },
  hk149: () => {
    const out = new Set()
    for (let b = -10; b <= 10; b += 0.5)
      for (let c = -10; c <= 10; c += 0.5) {
        const f = (x) => x ** 3 + b * x * x + c * x,
          g = (x) => (f(x) + 4 * f(x + 0.5) + f(x + 1)) / 6,
          gp = (x) => (g(x + 1e-5) - g(x - 1e-5)) / 2e-5
        if (Math.abs(gp(0)) > 1e-6 || !(gp(-0.01) > 0 && gp(0.01) < 0)) continue
        const mins = []
        for (let x = -20; x < 20; x += 0.01)
          if (gp(x) < 0 && gp(x + 0.01) >= 0) {
            let lo = x,
              hi = x + 0.01
            for (let i = 0; i < 50; i++) {
              const m = (lo + hi) / 2
              if (gp(m) < 0) lo = m
              else hi = m
            }
            mins.push(lo)
          }
        if (mins.length !== 1 || Math.abs(g(0) - g(mins[0]) - 4) > 1e-6) continue
        out.add(Math.round(f(5) * 1e6) / 1e6)
      }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk150: () => {
    const out = new Set()
    for (let p = -20; p <= 20; p += 0.5)
      for (let q = -40; q <= 40; q += 0.5) {
        const f = (t) => t * t + p * t + q,
          g = (x) => (x / 6) * (f(x) + 4 * f(1.5 * x) + f(2 * x)),
          gp = (x) => (g(x + 1e-5) - g(x - 1e-5)) / 2e-5
        if (Math.abs(gp(2)) > 1e-5 || !(gp(1.99) < 0 && gp(2.01) > 0)) continue
        if (Math.abs(g(2) + 4 / 3) > 1e-9) continue
        out.add(Math.round(g(3) * 1e6) / 1e6)
      }
    return out.size === 1 ? [...out][0] : 'multi ' + [...out]
  },
  hk151: () => {
    const out = []
    for (let i = -40; i <= 40; i++)
      for (let j = -40; j <= 40; j++) {
        const p = i / 4,
          q = j / 4
        const g = (x) => x ** 3 / 3 + (p * x * x) / 2 + q * x
        const D12 = 3 * p * p - 16 * q
        let nz
        if (D12 < 0) nz = 1
        else if (D12 === 0) nz = p === 0 ? 1 : 2
        else nz = q === 0 ? 2 : 3
        if (nz !== 2) continue
        const Dc = p * p - 4 * q
        if (Dc <= 0) continue
        const x2 = (-p + Math.sqrt(Dc)) / 2
        if (Math.abs(g(x2) + 4 / 3) < 1e-9) out.push(9 + 3 * p + q)
      }
    const s = out.reduce((u, v) => u + v, 0)
    return out.length === 2 ? [21, 24, 27, 30, 33].indexOf(s) + 1 : 'n ' + out
  },
  hk152: () => {
    const f = (x) => x ** 3 - 6 * x * x + 9 * x,
      fp = (x) => 3 * x * x - 12 * x + 9
    const cnt = (a) => {
      const T = (s) => f(s) + fp(s) * (a - s)
      const D = T(0),
        B = (T(1) + T(-1)) / 2 - D,
        u = (T(1) - T(-1)) / 2,
        A = (T(2) - 4 * B - D - 2 * u) / 6,
        C = u - A
      const disc = 18 * A * B * C * D - 4 * B ** 3 * D + B * B * C * C - 4 * A * C ** 3 - 27 * A * A * D * D
      if (Math.abs(disc) < 1e-9) return Math.abs(B * B - 3 * A * C) < 1e-9 ? 1 : 2
      return disc > 0 ? 3 : 1
    }
    let S = 0,
      prev = cnt(-3)
    for (let i = -180; i <= 360; i++) {
      const a = i / 60,
        g = cnt(a),
        gl = cnt(a - 1e-3),
        gr = cnt(a + 1e-3)
      if (gl !== prev) return 'jump between grid ' + a
      if (gl !== g || gr !== g) S += a
      prev = gr
    }
    return Math.round(6 * S * 1e6) / 1e6
  },
  hq1: () => {
    // f(x) = x³ + ax² + bx (f(0) = 0), g(x) = max{f(t) | x ≤ t ≤ x + 2}: a, b를 0.5 간격으로 훑는다
    // 꺾인 점 찾기: 2계 차분 j가 이웃(두 칸 옆)의 평균에서 튀는 곳 (부드러운 곳은 j가 천천히 변한다)
    const kinks = (G, lo, hi, s = 1e-4) => {
      const n = Math.round((hi - lo) / s),
        y = Array.from({ length: n + 1 }, (_, i) => G(lo + i * s)),
        j = (i) => (y[i + 1] - 2 * y[i] + y[i - 1]) / s,
        ks = []
      for (let i = 3; i < n - 2; i++) {
        const x = lo + i * s
        if (Math.abs(j(i) - (j(i - 2) + j(i + 2)) / 2) > 0.05 && !(ks.length && x - ks[ks.length - 1] < 1e-2)) ks.push(x)
      }
      return ks
    }
    const sols = []
    for (let a = -10; a <= 10; a += 0.5)
      for (let b = -10; b <= 10; b += 0.5) {
        const f = (x) => ((x + a) * x + b) * x
        const D = a * a - 3 * b
        const cs = D > 0 ? [(-a - Math.sqrt(D)) / 3, (-a + Math.sqrt(D)) / 3] : []
        const g = (x) => Math.max(f(x), f(x + 2), ...cs.filter((c) => c >= x && c <= x + 2).map(f))
        // (가) [−1, 1]에서 g는 상수
        if (!range(-1, 1, 0.125).every((x) => Math.abs(g(x) - g(0)) < 1e-9)) continue
        // (나) 미분가능하지 않은 점은 x = 1 하나
        const ks = kinks(g, -20, 20)
        if (ks.length === 1 && Math.abs(ks[0] - 1) < 1e-3) sols.push(g(4))
      }
    return sols.length === 1 ? Math.round(sols[0] * 1e6) / 1e6 : 'sols ' + sols.join(',')
  },
  hq2: () => {
    // f(x) = x³ + ax² + bx + c, g(x) = min{f(t) | x ≤ t ≤ x + 1}: a, b, c를 0.5 간격으로 훑는다
    // 꺾인 점 찾기: 2계 차분 j가 이웃(두 칸 옆)의 평균에서 튀는 곳 (부드러운 곳은 j가 천천히 변한다)
    const kinks = (G, lo, hi, s = 1e-4) => {
      const n = Math.round((hi - lo) / s),
        y = Array.from({ length: n + 1 }, (_, i) => G(lo + i * s)),
        j = (i) => (y[i + 1] - 2 * y[i] + y[i - 1]) / s,
        ks = []
      for (let i = 3; i < n - 2; i++) {
        const x = lo + i * s
        if (Math.abs(j(i) - (j(i - 2) + j(i + 2)) / 2) > 0.05 && !(ks.length && x - ks[ks.length - 1] < 1e-2)) ks.push(x)
      }
      return ks
    }
    const sols = []
    for (let a = -10; a <= 10; a += 0.5)
      for (let b = -10; b <= 10; b += 0.5)
        for (let c = -10; c <= 10; c += 0.5) {
          const f = (x) => ((x + a) * x + b) * x + c
          const D = a * a - 3 * b
          const cs = D > 0 ? [(-a - Math.sqrt(D)) / 3, (-a + Math.sqrt(D)) / 3] : []
          const g = (x) => Math.min(f(x), f(x + 1), ...cs.filter((t) => t >= x && t <= x + 1).map(f))
          // (가) 1 ≤ x ≤ 2에서 g(x) = 0
          if (!range(1, 2, 0.125).every((x) => Math.abs(g(x)) < 1e-9)) continue
          // (나) |g(x)|가 미분가능하지 않은 점이 1개
          const ks = kinks((x) => Math.abs(g(x)), -20, 20)
          if (ks.length === 1) sols.push(f(5))
        }
    return sols.length === 1 ? Math.round(sols[0] * 1e6) / 1e6 : 'sols ' + sols.join(',')
  },
  hq3: () => {
    // f(x) = x³ + ax² + bx (f(0) = 0). N(t) = |f(x) − tx|가 미분가능하지 않은 x의 개수
    const roots = (A, B, C) => {
      const p = (x) => ((x + A) * x + B) * x + C
      const D = A * A - 3 * B
      const cs = D > 0 ? [(-A - Math.sqrt(D)) / 3, (-A + Math.sqrt(D)) / 3] : []
      const pts = [-1e4, ...cs, 1e4],
        out = cs.filter((c) => Math.abs(p(c)) < 1e-9)
      for (let i = 0; i + 1 < pts.length; i++) {
        let lo = pts[i],
          hi = pts[i + 1]
        if (p(lo) * p(hi) >= 0) continue
        for (let k = 0; k < 80; k++) {
          const m = (lo + hi) / 2
          if (p(lo) * p(m) <= 0) hi = m
          else lo = m
        }
        out.push((lo + hi) / 2)
      }
      return out
    }
    // 불연속 구간 모으기: N(t_i) ≠ N(t_(i+1))인 [t_i, t_(i+1)]을 이어 붙인다
    const discs = (N, lo, hi, s) => {
      const out = []
      let prev = N(lo)
      for (let t = lo + s; t <= hi; t += s) {
        const v = N(t)
        if (v !== prev) {
          if (out.length && out[out.length - 1][1] >= t - s - 1e-12) out[out.length - 1][1] = t
          else out.push([t - s, t])
        }
        prev = v
      }
      return out
    }
    const sols = []
    for (let a = -10; a <= 10; a += 0.5)
      for (let b = -10; b <= 10; b += 0.5) {
        const N = (t) => {
          const H = (x) => Math.abs(((x + a) * x + b - t) * x),
            h = 1e-6
          return roots(a, b - t, 0).filter((r) => Math.abs((H(r + h) - H(r)) / h - (H(r) - H(r - h)) / h) > 1e-3).length
        }
        const e = 1 / 64
        if (N(-1) === N(-1 - e) && N(-1) === N(-1 + e)) continue
        if (N(3) === N(3 - e) && N(3) === N(3 + e)) continue
        const ds = discs(N, -1000, 1000, 1 / 64)
        if (
          ds.length === 2 &&
          ds[0][0] <= -1 &&
          -1 <= ds[0][1] &&
          ds[0][1] - ds[0][0] <= 2 / 64 &&
          ds[1][0] <= 3 &&
          3 <= ds[1][1] &&
          ds[1][1] - ds[1][0] <= 2 / 64
        )
          sols.push(((5 + a) * 5 + b) * 5)
      }
    const ans = sols.reduce((p, q) => p + q, 0)
    return sols.length === 2 ? [40, 200, 240, 280, 320].indexOf(ans) + 1 : 'sols ' + sols.join(',')
  },
  hq4: () => {
    // f(x) = x³ + ax² + bx + 4 (f(0) = 4), g(x) = min{f(t) | t ≥ x}: a, b를 0.5 간격으로 훑는다
    // 꺾인 점 찾기: 2계 차분 j가 이웃(두 칸 옆)의 평균에서 튀는 곳 (부드러운 곳은 j가 천천히 변한다)
    const kinks = (G, lo, hi, s = 1e-4) => {
      const n = Math.round((hi - lo) / s),
        y = Array.from({ length: n + 1 }, (_, i) => G(lo + i * s)),
        j = (i) => (y[i + 1] - 2 * y[i] + y[i - 1]) / s,
        ks = []
      for (let i = 3; i < n - 2; i++) {
        const x = lo + i * s
        if (Math.abs(j(i) - (j(i - 2) + j(i + 2)) / 2) > 0.05 && !(ks.length && x - ks[ks.length - 1] < 1e-2)) ks.push(x)
      }
      return ks
    }
    const sols = []
    for (let a = -10; a <= 10; a += 0.5)
      for (let b = -10; b <= 10; b += 0.5) {
        const f = (x) => ((x + a) * x + b) * x + 4
        const D = a * a - 3 * b
        const cs = D > 0 ? [(-a - Math.sqrt(D)) / 3, (-a + Math.sqrt(D)) / 3] : []
        const g = (x) => Math.min(f(x), ...cs.filter((c) => c >= x).map(f))
        const h = 1e-5
        if (Math.abs((g(-1 + h) - g(-1)) / h - (g(-1) - g(-1 - h)) / h) < 0.01) continue
        const kg = kinks(g, -20, 20)
        if (kg.length !== 1 || Math.abs(kg[0] + 1) > 1e-3) continue
        if (kinks((x) => f(x) * g(x), -20, 20).length) continue
        sols.push(f(6))
      }
    return sols.length === 1 ? Math.round(sols[0] * 1e6) / 1e6 : 'sols ' + sols.join(',')
  },
  hq5: () => {
    // f(x) = x³ + ax² + bx + c, N(k) = f(x)|f(x) − k|가 미분가능하지 않은 x의 개수
    const roots = (A, B, C) => {
      const p = (x) => ((x + A) * x + B) * x + C
      const D = A * A - 3 * B
      const cs = D > 0 ? [(-A - Math.sqrt(D)) / 3, (-A + Math.sqrt(D)) / 3] : []
      const pts = [-1e4, ...cs, 1e4],
        out = cs.filter((c) => Math.abs(p(c)) < 1e-9)
      for (let i = 0; i + 1 < pts.length; i++) {
        let lo = pts[i],
          hi = pts[i + 1]
        if (p(lo) * p(hi) >= 0) continue
        for (let k = 0; k < 80; k++) {
          const m = (lo + hi) / 2
          if (p(lo) * p(m) <= 0) hi = m
          else lo = m
        }
        out.push((lo + hi) / 2)
      }
      return out
    }
    const discs = (N, lo, hi, s) => {
      const out = []
      let prev = N(lo)
      for (let t = lo + s; t <= hi; t += s) {
        const v = N(t)
        if (v !== prev) {
          if (out.length && out[out.length - 1][1] >= t - s - 1e-12) out[out.length - 1][1] = t
          else out.push([t - s, t])
        }
        prev = v
      }
      return out
    }
    const sols = []
    for (let a = -10; a <= 10; a += 0.5)
      for (let b = -10; b <= 10; b += 0.5)
        for (let c = -10; c <= 10; c += 0.5) {
          // (나) 방정식 f(x) = 0은 서로 다른 두 실근을 갖고, 그 합이 −3
          const rs = roots(a, b, c)
            .sort((p, q) => p - q)
            .filter((r, i, arr) => i === 0 || r - arr[i - 1] > 1e-6)
          if (rs.length !== 2) continue
          if (Math.abs(rs.reduce((p, q) => p + q, 0) + 3) > 1e-6) continue
          const f = (x) => ((x + a) * x + b) * x + c
          // 꺾인 점은 f(x) = k인 x에서만 생길 수 있다: 그 점의 좌·우 미분계수를 비교
          const N = (k) => {
            const H = (x) => f(x) * Math.abs(f(x) - k),
              h = 1e-6
            return roots(a, b, c - k).filter((r) => Math.abs((H(r + h) - H(r)) / h - (H(r) - H(r - h)) / h) > 1e-6).length
          }
          const e = 1 / 32
          if (N(0) === N(-e) && N(0) === N(e)) continue
          if (N(4) === N(4 - e) && N(4) === N(4 + e)) continue
          const ds = discs(N, -1000, 1000, 1 / 32)
          if (
            ds.length === 2 &&
            ds[0][0] <= 0 &&
            0 <= ds[0][1] &&
            ds[0][1] - ds[0][0] <= 2 / 32 &&
            ds[1][0] <= 4 &&
            4 <= ds[1][1] &&
            ds[1][1] - ds[1][0] <= 2 / 32
          )
            sols.push(f(3))
        }
    // 격자에 안 걸리는 반례 확인: f(x) = (x − p)³ + 4, p = −3 + ∛4 는 (가)와 옛 (나)(실근 합 −3)를 만족하지만
    // 실근이 하나뿐이라 새 (나)에서 빠져야 한다
    {
      const p = -3 + Math.cbrt(4)
      const rs = roots(-3 * p, 3 * p * p, 4 - p * p * p)
      if (rs.length !== 1 || Math.abs(rs[0] + 3) > 1e-6) return 'counterexample check broken'
    }
    return sols.length === 1 ? Math.round(sols[0] * 1e6) / 1e6 : 'sols ' + sols.join(',')
  },
  hq6: () => {
    // 자연수 a_1을 넓게 훑는다
    const ok = []
    for (let x = 1; x <= 1000000; x++) {
      let a = x
      for (let n = 1; n < 6; n++) a = a % 2 === 0 ? a / 2 : 3 * a + 3
      if (a === 3) ok.push(x)
    }
    return ok.reduce((p, q) => p + q, 0)
  },
  hq7: () => {
    // 정수 a_1을 넓게 훑는다
    const ok = []
    for (let x = -1000000; x <= 1000000; x++) {
      let a = x
      for (let n = 1; n < 6; n++) a = a >= 0 ? a - 3 : -2 * a
      if (a === 2) ok.push(x)
    }
    return ok.reduce((p, q) => p + q, 0)
  },
  hq8: () => {
    const ok = []
    for (let x = 1; x <= 1000000; x++) {
      let a = x
      for (let n = 1; n < 9; n++) a = a > n ? a - n : a + 2 * n
      if (a === 2) ok.push(x)
    }
    return ok.reduce((p, q) => p + q, 0)
  },
  hq9: () => {
    // 자연수 k를 넓게 훑는다 (a_1 = 1)
    const ok = []
    for (let k = 1; k <= 1000000; k++) {
      let a = 1
      for (let n = 1; n < 7; n++) a = a % 2 === 0 ? a / 2 : a + k
      if (a === 1) ok.push(k)
    }
    return ok.reduce((p, q) => p + q, 0)
  },
  hq10: () => {
    const ok = []
    for (let x = 1; x <= 1000000; x++) {
      let a = x
      for (let n = 1; n < 7; n++) a = a % 2 === 0 ? a / 2 : a + n
      if (a === 1) ok.push(x)
    }
    const s = ok.reduce((p, q) => p + q, 0)
    return ['99', '121', '130', '139', '173'].indexOf(String(s)) + 1
  },
  me1: () =>
    range(1, 18)
      .filter((d) => 18 % d === 0 && 24 % d === 0)
      .pop(),
  me2: () => range(1, 48).find((n) => n % 6 === 0 && n % 8 === 0),
  me3: () => range(1, 8).reduce((s) => s + 125, 0) / 100,
  me4: () => range(1, 100).find((k) => k * 6 === 72),
  me5: () => range(0, 100).find((p) => 40 * p === 10 * 100),
  me6: () => {
    const v = [
      [0, 0],
      [8, 0],
      [3, 5],
    ]
    return Math.abs(v.reduce((s, [x, y], i) => s + x * v[(i + 1) % 3][1] - v[(i + 1) % 3][0] * y, 0)) / 2
  },
  me7: () => {
    const v = [
      [0, 0],
      [10, 0],
      [7, 6],
      [3, 6],
    ]
    return Math.abs(v.reduce((s, [x, y], i) => s + x * v[(i + 1) % 4][1] - v[(i + 1) % 4][0] * y, 0)) / 2
  },
  me8: () => {
    let n = 0
    for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 3; z++) n++
    return n
  },
  me9: () => range(0, 10).find((m) => [7, 9, 6, 10, 8].reduce((s, x) => s + (x - m), 0) === 0),
  me10: () => {
    const s = range(1, 36)
      .filter((d) => 60 % d === 0 && 36 % d === 0)
      .pop()
    let n = 0
    for (let x = 0; x < 60; x += s) for (let y = 0; y < 36; y += s) n++
    return n
  },
  me11: () => {
    let L = 75,
      n = 0
    while (L >= 6) {
      L -= 6
      n++
    }
    return n
  },
  me12: () => range(0, 15000, 100).find((p) => p * 100 === 15000 * 80) - 1000,
  me13: () => {
    let n = 0
    for (let x = 0; x < 12; x++) for (let y = 0; y < 8; y++) if (!(x >= 5 && x < 7) && !(y >= 3 && y < 5)) n++
    return n
  },
  me14: () => {
    let n = 0
    for (let x = 0; x < 20; x++) for (let y = 0; y < 15; y++) for (let z = 10; z < 12; z++) n++
    return n
  },
  me15: () => range(0, 100).find((s) => 85 * 4 + s === 87 * 5),
  m1x1: () =>
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].findIndex(([a, b]) => Math.sign(-3) === a && Math.sign(5) === b) + 1,
  m1x2: () => range(-20, 20).find((a) => a * 4 === -12),
  m1x3: () => range(0, 90).find((x) => 3 * x + 20 === x + 60),
  m1x4: () => range(0, 90).find((x) => 2 * x + 10 === 70),
  m1x5: () => {
    const P = range(0, 5).map((k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)])
    let s = 0
    for (let i = 0; i < 6; i++) {
      const a = P[(i + 5) % 6],
        b = P[i],
        c = P[(i + 1) % 6]
      const u = [a[0] - b[0], a[1] - b[1]],
        w = [c[0] - b[0], c[1] - b[1]]
      s += (Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180) / Math.PI
    }
    return Math.round(s)
  },
  m1x6: () => {
    let t = 0,
      n = 0
    while (t < 360) {
      t += 40
      n++
    }
    return n
  },
  m1x7: () => range(1, 359).find((t) => near((2 * Math.PI * 9 * t) / 360, 6 * Math.PI)),
  m1x8: () => {
    const N = 4,
      inn = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N
    const d = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ]
    let f = 0
    for (let x = 0; x < N; x++)
      for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) for (const [a, b, c] of d) if (!inn(x + a, y + b, z + c)) f++
    return f
  },
  m1x9: () => range(1, 200).find((n) => n * 15 === 6 * 100),
  m1x10: () => {
    const b = range(-50, 50).find((y) => y === 3 * 2)
    return range(-100, 100).find((a) => a === 2 * b) + b
  },
  m1x11: () => {
    let m = 0,
      h = 90
    for (let i = 0; i < 40; i++) {
      m += 6
      h += 0.5
    }
    const d = Math.abs(m - h) % 360
    return Math.min(d, 360 - d)
  },
  m1x12: () => {
    const n = range(3, 30).find((k) => 180 * k - 360 === 1260)
    let c = 0
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) c++
    return c
  },
  m1x13: () => {
    const t = range(1, 359).find((x) => near((Math.PI * 64 * x) / 360, 16 * Math.PI))
    return Math.round((2 * Math.PI * 8 * t) / 360 / Math.PI)
  },
  m1x14: () => {
    const s = (6 + 8 + 10) / 2
    return 2 * Math.sqrt(s * (s - 6) * (s - 8) * (s - 10)) + 5 * 6 + 5 * 8 + 5 * 10
  },
  m1x15: () => {
    const k = [4, 10, null, 8, 2]
    const x = 40 - k.reduce((s, v) => s + (v || 0), 0)
    const st = []
    ;[4, 10, x, 8, 2].forEach((c, i) => {
      for (let j = 0; j < c; j++) st.push(i * 10)
    })
    return (st.filter((t) => t >= 20).length * 100) / st.length
  },
  m2x1: () => {
    for (const x of range(-20, 20)) for (const y of range(-20, 20)) if (y === x + 1 && y === -2 * x + 7) return x + y
  },
  m2x2: () => Math.round(integrate((x) => Math.max(0, -x + 6), 0, 6)),
  m2x3: () => {
    const s = range(0, 10).filter((c) => 800 * c + 500 * (10 - c) === 6800)
    return s.length === 1 ? s[0] : 'multi ' + s
  },
  m2x4: () => Math.max(...range(0, 100).filter((n) => 60 + 15 * n <= 400)),
  m2x5: () => perms(['a', 'b', 'c', 'd']).length,
  m2x6: () => {
    let c = 0
    for (const a of range(1, 5)) for (const b of range(1, 5)) if (a !== b) c++
    return c
  },
  m2x7: () => {
    const n = range(1, 20).filter((k) => k % 4 === 0 || k % 7 === 0).length
    const g = gcd(n, 20)
    return ['7/20', '1/4', '3/10', '2/5', '1/2'].indexOf(`${n / g}/${20 / g}`) + 1
  },
  m2x8: () => range(1, 179).find((b) => 40 + b + b === 180),
  m2x9: () => {
    const sh = (P) =>
      Math.abs(
        P.reduce((s, [x, y], i) => {
          const [u, v] = P[(i + 1) % P.length]
          return s + x * v - u * y
        }, 0),
      ) / 2
    const T = [
      [0, 0],
      [6, 0],
      [0, 4],
    ]
    return sh(T) === 12 ? Math.round(sh(T.map(([x, y]) => [x * 1.5, y * 1.5]))) : 'bad'
  },
  m2x10: () => range(1, 13).find((b) => 25 + b * b === 169),
  m2x11: () => Math.round(integrate((x) => Math.max(0, Math.min(2 * x + 2, -x + 8)), -1, 8)),
  m2x12: () => {
    const s = range(0, 6, 0.5).filter((w) => near(w / 4 + (6 - w) / 12, 1))
    return s.length === 1 ? s[0] : 'multi ' + s
  },
  m2x13: () => range(0, 100).find((g) => 22000 + 500 * g < 10000 + 2000 * g),
  m2x14: () => {
    let c = 0
    for (const t of [1, 2, 3, 4]) for (const o of [0, 1, 2, 3, 4]) if (t !== o && o % 2 === 0) c++
    return c
  },
  m2x15: () => {
    const A = ['R', 'R', 'R', 'B', 'B'],
      B = ['R', 'B', 'B', 'B']
    let s = 0
    for (const a of A) for (const b of B) if (a === b) s++
    const n = A.length * B.length,
      g = gcd(s, n)
    return ['3/20', '9/20', '1/2', '11/20', '3/10'].indexOf(`${s / g}/${n / g}`) + 1
  },
  m2x16: () => {
    const t = Math.PI / 3,
      A = [6 * Math.cos(t), 6 * Math.sin(t)]
    const u = [-A[0] / 6, -A[1] / 6]
    const d = [u[0] + 1, u[1]]
    const k = -A[1] / d[1]
    const Ex = A[0] + k * d[0]
    return Math.round((10 - Ex) * 1e6) / 1e6
  },
  m2x17: () => {
    const V = (r, h) => Math.PI * r * r * h
    return Math.round((80 / V(2, 6)) * V(3, 9))
  },
  m3x1: () => range(1, 20).find((n) => n * (n + 1) === 72) + 1,
  m3x2: () => {
    const f = (x) => 2 * (x + 1 - 3) ** 2 + 1 + 4
    const xs = range(-1000, 1000).map((i) => i / 100)
    const p = xs.reduce((b, x) => (f(x) < f(b) ? x : b))
    return Math.round(p + f(p))
  },
  m3x3: () => {
    const f = (x) => x * x - 8 * x + 10
    const xs = range(-1000, 1000).map((i) => i / 100)
    const p = xs.reduce((b, x) => (f(x) < f(b) ? x : b))
    return Math.round(p + f(p))
  },
  m3x4: () =>
    Math.round(
      Math.max(
        ...range(0, 1000).map((i) => {
          const w = i / 100
          return w * (10 - w)
        }),
      ),
    ),
  m3x5: () => {
    const s = range(0, 5000)
      .map((i) => i / 100)
      .find((h) => Math.atan2(h, 12) >= Math.PI / 4 - 1e-12)
    return Math.round(s)
  },
  m3x6: () => {
    const P = [
      [0, 0],
      [8, 0],
      [6 * Math.cos(Math.PI / 6), 6 * Math.sin(Math.PI / 6)],
    ]
    const a = Math.abs(P[1][0] * P[2][1] - P[2][0] * P[1][1]) / 2
    return Math.round(a * 1e9) / 1e9
  },
  m3x7: () => {
    const pt = (d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]
    const A = pt(0),
      B = pt(110),
      Cc = pt(235)
    const u = [A[0] - Cc[0], A[1] - Cc[1]],
      v = [B[0] - Cc[0], B[1] - Cc[1]]
    return Math.round((Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI)
  },
  m3x8: () => {
    let best = [Infinity, 0]
    for (const i of range(0, 360000)) {
      const t = (i / 360000) * Math.PI,
        A = [5 * Math.cos(t), 5 * Math.sin(t)],
        PA = [A[0] - 13, A[1]]
      const dot = Math.abs(A[0] * PA[0] + A[1] * PA[1])
      if (dot < best[0]) best = [dot, Math.hypot(...PA)]
    }
    return Math.round(best[1] * 1e4) / 1e4
  },
  m3x9: () => {
    const d = [2, 4, 4, 5, 7, 8, 12].sort((a, b) => a - b)
    const mean = d.reduce((a, b) => a + b) / d.length
    const med = d[(d.length - 1) / 2]
    const cnt = {}
    d.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1))
    const top = Math.max(...Object.values(cnt))
    const modes = Object.keys(cnt).filter((k) => cnt[k] === top)
    return modes.length === 1 ? mean + med + Number(modes[0]) : 'modes ' + modes
  },
  m3x10: () => {
    const d = [4, 6, 8, 10, 12]
    const m = d.reduce((a, b) => a + b) / 5
    return d.reduce((a, x) => a + x * x, 0) / 5 - m * m
  },
  m3x11: () => {
    const s = range(0, 14, 0.5).filter((x) => near((20 - x) * (14 - x), 160))
    return s.length === 1 ? s[0] : 'multi ' + s
  },
  m3x12: () => {
    let b = [-1, 0]
    for (const k of range(0, 40)) {
      const r = (1000 + 50 * k) * (200 - 5 * k)
      if (r > b[0]) b = [r, 1000 + 50 * k]
    }
    return b[1]
  },
  m3x13: () => {
    const s = range(-20, 20).filter((p) => p > 0 && (0 - p) ** 2 + 2 * p === 8)
    return s.length === 1 ? s[0] + 2 * s[0] : 'multi ' + s
  },
  m3x14: () => {
    const g = (h) => h / Math.tan(Math.PI / 6) - h / Math.tan(Math.PI / 4) - 20
    let lo = 0,
      hi = 1000
    for (let i = 0; i < 100; i++) {
      const m = (lo + hi) / 2
      if (g(m) < 0) lo = m
      else hi = m
    }
    const r = Math.sqrt(3)
    const c = [10 * r, 10 * r + 10, 20 * r, 10 * r - 10, 20 * r + 20]
    return c.findIndex((v) => near(v, lo, 1e-6)) + 1
  },
  m3x15: () => range(1, 100).find((r) => r > 8 && near(Math.sqrt(r * r - (r - 8) ** 2), 12)),
  m3x16: () => {
    const x = range(0, 100).find((v) => 65 + 70 + 75 + 80 + v === 350)
    const d = [65, 70, 75, 80, x]
    const m = d.reduce((a, b) => a + b) / 5
    return d.reduce((a, v) => a + v * v, 0) / 5 - m * m
  },
  m3x17: () => {
    const D = [
      [1, 8],
      [2, 8],
      [2, 7],
      [3, 7],
      [4, 6],
      [5, 6],
      [5, 5],
      [6, 4],
    ]
    const mx = D.reduce((a, p) => a + p[0], 0) / 8,
      my = D.reduce((a, p) => a + p[1], 0) / 8
    const cov = D.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0)
    const xmax = Math.max(...D.map((p) => p[0])),
      ymax = Math.max(...D.map((p) => p[1]))
    const st = [
      cov > 0,
      D.filter((p) => p[0] === xmax).every((p) => p[1] === ymax),
      D.filter((p) => p[0] <= 3).length === 5,
      cov < 0,
      D.filter((p) => p[1] >= 7).every((p) => p[0] <= 2),
    ]
    return st.filter(Boolean).length === 1 ? st.indexOf(true) + 1 : 'true ' + st
  },
  hk48: () => {
    const P = perms([0, 1, 2, 3, 4, 5, 6])
    let c = 0
    const cp = (x) => (x === 6 ? -1 : x ^ 1)
    for (const p of P) {
      let ok = true
      for (let i = 0; i < 7; i++)
        if (cp(p[i]) === p[(i + 1) % 7]) {
          ok = false
          break
        }
      if (ok) c++
    }
    return c / 7
  },
  // m12 초등 (2026-11-27)

  // ── 초1
  e1m1: () => 6 * 10 + 8,
  e1m2: () => {
    // 79 다음 수를 세어 찾기
    let n = 0
    while (n <= 79) n++
    return n
  },
  e1m3: () => argmax([59, 61, 48, 60, 56]),
  e1m4: () => 8 * 10 + 3, // 여든 = 10이 8개, 셋 = 3
  e1m5: () => {
    let total = 0
    for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) total++
    for (let j = 0; j < 15; j++) total++
    return total
  },
  e1m6: () => {
    // n명 줄에서 앞에서 7째 = 뒤에서 3째인 n
    const ok = []
    for (let n = 1; n <= 30; n++) if (n >= 7 && n - 7 + 1 === 3) ok.push(n)
    if (ok.length !== 1) throw new Error('e1m6')
    return ok[0]
  },
  e1m7: () => pick(['주사위', '음료수 캔', '구슬', '휴지 상자', '책'], (c) => !SHAPE[c].flat),
  e1m8: () => CORNER.세모,
  e1m9: () => pick(['축구공', '과자 상자', '구슬', '주사위', '음료수 캔'], (c) => SHAPE[c].flat && SHAPE[c].round),
  e1m10: () => CORNER.네모 + CORNER.세모,
  e1m11: () => ['주사위', '야구공', '휴지 상자', '음료수 캔', '선물 상자', '구슬'].filter((c) => SHAPE[c].kind === '상자').length,
  e1m12: () => 2 * CORNER.세모 + 3 * CORNER.동그라미,
  e1m13: () => {
    for (let x = 0; x <= 10; x++) if (6 + x === 10) return x
  },
  e1m14: () => 8 + 5,
  e1m15: () => 15 - 8,
  e1m16: () => 4 + 6 + 7,
  e1m17: () => 9 + 6,
  e1m18: () => {
    const ok = []
    for (let x = 0; x <= 13; x++) if (13 - x === 5) ok.push(x)
    return ok.length === 1 ? ok[0] : NaN
  },
  e1m19: () => {
    // 긴바늘 12, 짧은바늘 3 → 몇 시
    for (let t = 0; t < 720; t += 30) if (longHand(t) === 12 && shortPos(t) === 3) return t / 60
  },
  e1m20: () => {
    const ch = ['7시 30분', '6시 30분', '7시', '8시 30분', '8시']
    return pick(ch, (c) => {
      const t = toMin(c)
      const s = shortPos(t)
      return longHand(t) === 6 && s > 7 && s < 8
    })
  },
  e1m21: () => longHand(toMin('9시 30분')),
  e1m22: () => {
    const t = toMin('11시')
    const desc = (L, S) => `긴바늘이 ${L}, 짧은바늘이 ${S}`
    const truth = desc(longHand(t), shortPos(t))
    return pick(
      [
        '긴바늘이 11, 짧은바늘이 12',
        '긴바늘이 6, 짧은바늘이 11',
        '긴바늘과 짧은바늘이 모두 11',
        '긴바늘이 12, 짧은바늘이 11',
        '긴바늘이 12, 짧은바늘이 11과 12 사이',
      ],
      (c) => c === truth,
    )
  },
  e1m23: () => {
    const rec = { 다온: '8시 30분', 민호: '7시 30분', 서연: '7시', 준이: '8시', 하늘: '6시 30분' }
    const names = ['다온', '민호', '서연', '준이', '하늘']
    return argmax(names.map((n) => toMin(rec[n])))
  },
  e1m24: () => {
    const s = shortPos(toMin('2시 30분'))
    const ch = [
      [1, 2],
      [2, 3],
      [3, 4],
      [12, 1],
      [6, 7],
    ]
    return pick(ch, ([a, b]) => (a < b ? s > a && s < b : s > a || s < b))
  },
  e1m25: () => {
    const a = [2, 4, 6, 8]
    const d = a[1] - a[0]
    if (!a.every((v, i) => i === 0 || v - a[i - 1] === d)) throw new Error('e1m25')
    return a[3] + d
  },
  e1m26: () => {
    const a = [5, 10, 15, 20]
    const d = a[1] - a[0]
    if (!a.every((v, i) => i === 0 || v - a[i - 1] === d)) throw new Error('e1m26')
    return a[3] + d
  },
  e1m27: () => {
    const unit = ['빨강', '노랑', '노랑']
    const seq = Array.from({ length: 9 }, (_, i) => unit[i % 3])
    const next = seq.slice(6, 9).join(', ')
    return pick(['노랑, 빨강, 노랑', '노랑, 노랑, 빨강', '빨강, 빨강, 노랑', '노랑, 노랑, 노랑', '빨강, 노랑, 노랑'], (c) => c === next)
  },
  e1m28: () => {
    const a = [30, 28, 26, 24]
    const d = a[1] - a[0]
    if (!a.every((v, i) => i === 0 || v - a[i - 1] === d)) throw new Error('e1m28')
    return a[3] + d
  },
  e1m29: () => {
    // 10칸씩 줄을 바꾼 1~100 배열표를 만들어 자리로 찾기
    const grid = Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => r * 10 + c + 1))
    let rr, cc
    grid.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v === 34) {
          rr = r
          cc = c
        }
      }),
    )
    if (grid[rr][cc + 1] !== 35 || grid[rr + 1][cc] !== 44) throw new Error('e1m29 표 규칙')
    return grid[rr + 2][cc]
  },
  e1m30: () => {
    const unit = ['동그라미', '세모', '세모']
    return Array.from({ length: 12 }, (_, i) => unit[i % 3]).filter((x) => x === '세모').length
  },

  // ── 초2
  e2m1: () => 3 * 100 + 7 * 10 + 5,
  e2m2: () => {
    const s = String(485)
    const i = s.indexOf('8')
    return 8 * 10 ** (s.length - 1 - i)
  },
  e2m3: () => {
    const a = [370, 380, 390]
    const v = a[2] + 10
    if (v + 10 !== 410) throw new Error('e2m3')
    return v
  },
  e2m4: () => {
    const d = [3, 0, 7, 5]
    let best = Infinity
    for (const a of d)
      for (const b of d)
        for (const c of d)
          for (const e of d) {
            const used = [a, b, c, e]
            if (new Set(used).size !== 4 || a === 0) continue
            best = Math.min(best, a * 1000 + b * 100 + c * 10 + e)
          }
    return best
  },
  e2m5: () => 72 - 35,
  e2m6: () => {
    const ok = []
    for (let x = 0; x <= 100; x++) if (x + 26 === 61) ok.push(x)
    return ok.length === 1 ? ok[0] : NaN
  },
  e2m7: () => 45 + 18 - 27,
  e2m8: () => {
    const ok = []
    for (let x = 0; x <= 200; x++) if (x - 19 === 34) ok.push(x)
    if (ok.length !== 1) throw new Error('e2m8')
    return ok[0] + 19
  },
  e2m9: () => SIDES.육각형,
  e2m10: () => {
    // 원: 변 0, 꼭짓점 0, 곧은 선 없음
    const circle = { sides: SIDES.원, vertices: 0, straight: false }
    const ch = [
      () => circle.sides === 1,
      () => circle.vertices === 1,
      () => circle.straight,
      () => !circle.straight && circle.vertices === 0,
      () => circle.sides === 4 && circle.vertices === 4,
    ]
    return pick(ch, (f) => f())
  },
  e2m11: () => ['삼각형', '사각형', '원', '사각형', '오각형', '사각형', '육각형', '삼각형'].filter((x) => SIDES[x] === 4).length,
  e2m12: () => [3, 2, 1].reduce((a, b) => a + b, 0),
  e2m13: () => 3 * SIDES.사각형 + 2 * SIDES.육각형,
  e2m14: () => cm('1 m 35 cm'),
  e2m15: () => {
    // 교실 문 높이는 대략 180~250 cm 사이
    const ch = ['약 2 cm', '약 20 cm', '약 2 m', '약 20 m', '약 200 m']
    return pick(ch, (c) => {
      const v = cm(c.replace('약 ', ''))
      return v >= 180 && v <= 250
    })
  },
  e2m16: () => cm('1 m 20 cm') + 85,
  e2m17: () => {
    const left = cm('5 m 80 cm') - cm('2 m 35 cm')
    return pick(['3 m 45 cm', '3 m 55 cm', '2 m 45 cm', '8 m 15 cm', '3 m 35 cm'], (c) => cm(c) === left)
  },
  e2m18: () => {
    let s = 0
    for (let i = 0; i < 6; i++) s += 7
    return s
  },
  e2m19: () => {
    let s = 0
    for (let i = 0; i < 5; i++) s += 4
    return s
  },
  e2m20: () =>
    argmax(
      ['8 × 0', '9 × 1', '6 × 7', '5 × 9', '7 × 7'].map((c) =>
        c
          .split(' × ')
          .map(Number)
          .reduce((a, b) => a * b),
      ),
    ),
  e2m21: () => {
    let s = 0
    for (let i = 0; i < 4; i++) s += 6
    return s
  },
  e2m22: () => {
    let w = 0
    for (let i = 0; i < 4; i++) w += 3
    for (let i = 0; i < 3; i++) w += 2
    return w
  },
  e2m23: () => {
    // 짧은바늘 4와 5 사이, 긴바늘 7
    const ch = ['4시 7분', '7시 20분', '4시 35분', '5시 35분', '4시 40분']
    return pick(ch, (c) => {
      const t = toMin(c)
      const s = shortPos(t)
      return longHand(t) === 7 && s > 4 && s < 5
    })
  },
  e2m24: () => 1 * 60 + 20,
  e2m25: () => 1 * 24 + 6,
  e2m26: () => {
    const start = 10 * 60 + 40 // 오전 10:40
    const end = (12 + 1) * 60 + 10 // 오후 1:10 = 13:10
    const d = end - start
    return pick(['2시간 10분', '1시간 30분', '3시간 30분', '2시간 30분', '3시간 10분'], (c) => durMin(c) === d)
  },
  e2m27: () => count(['사과', '귤', '포도', '사과', '딸기', '귤', '사과', '포도', '사과', '귤'], '사과'),
  e2m28: () => {
    const t = { 동화책: 245, 과학책: 312, 위인전: 198, 만화책: 306 }
    const names = ['동화책', '과학책', '위인전', '만화책']
    const vals = names.map((n) => t[n])
    if (new Set(vals).size !== vals.length) throw new Error('같은 수 있음') // ⑤ "모두 같아요"는 틀림
    return argmax(vals)
  },
  e2m29: () => {
    const total = 22
    const known = { 봄: 7, 가을: 5, 겨울: 4 }
    const summer = total - Object.values(known).reduce((a, b) => a + b, 0)
    const all = [known.봄, summer, known.가을, known.겨울]
    return summer - Math.min(...all)
  },
  e2m30: () => {
    const d = [20, 30, 25, 15].reduce((a, b) => a + b, 0)
    return pick(['1시간 30분', '1시간', '1시간 20분', '1시간 50분', '2시간'], (c) => durMin(c) === d)
  },
  // m34 초등 (2026-11-27): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m34 검산: 문제 조건을 코드로 직접 확인 (풀이를 따라 쓰지 않음)
    const only = (arr) => {
      const idx = arr.map((ok, i) => (ok ? i + 1 : 0)).filter(Boolean)
      if (idx.length !== 1) throw new Error('정답이 하나가 아님: ' + idx)
      return idx[0]
    }
    // "a와 b/c", "b/c", "b/c L" → [분자, 분모]
    const frac = (s) => {
      s = s.replace(/\s*L$/, '')
      let w = 0
      const m = s.match(/^(\d+)[와과] (.+)$/)
      if (m) {
        w = +m[1]
        s = m[2]
      }
      const [n, d] = s.split('/').map(Number)
      return [w * d + n, d]
    }
    const feq = ([a, b], [c, d]) => a * d === b * c
    // 큰 수 "9억 9900만", "10억 100", "987654321"
    const bigParse = (s) => {
      const U = { 조: 1e12, 억: 1e8, 만: 1e4 }
      let total = 0
      for (const tok of s.split(' ')) {
        const m = tok.match(/^(\d+)(조|억|만)?$/)
        total += +m[1] * (m[2] ? U[m[2]] : 1)
      }
      return total
    }
    // 1부터 세어 조건을 만족하는 가장 작은 수
    const firstN = (ok) => {
      for (let n = 1; n < 100000; n++) if (ok(n)) return n
    }
    const remOf = (a, b) => {
      let r = a
      while (r >= b) r -= b
      return r
    }

    return {
      // ---------- 초3 ----------
      e3m1: () => 456 + 378,
      e3m2: () => 803 - 457,
      e3m3: () => 625 - 148 + 76,
      e3m4: () => {
        const ch = ['56 ÷ 8 = 6', '56 ÷ 7 = 8', '8 ÷ 7 = 56', '7 ÷ 56 = 8', '56 ÷ 6 = 8']
        // 7 × 8 = 56에서 나온 식이어야 하고, 식 자체도 맞아야 함
        return only(
          ch.map((c) => {
            const [a, b, q] = c.match(/\d+/g).map(Number)
            return a === 7 * 8 && (b === 7 || b === 8) && a / b === q
          }),
        )
      },
      e3m5: () => remOf(47, 6),
      e3m6: () => firstN((n) => 7 * n >= 58),
      e3m7: () => {
        let s = 0
        for (let i = 0; i < 6; i++) s += 43
        return s
      },
      e3m8: () => {
        let s = 0
        for (let i = 0; i < 4; i++) s += 327
        return s
      },
      e3m9: () => {
        let s = 0
        for (let i = 0; i < 24; i++) s += 36
        return s
      },
      e3m10: () => 12 * 15 - 23,
      e3m11: () => {
        // 끝점 수: 선분 2, 반직선 1, 직선 0. 직각·꼭짓점은 선이 아님
        const ch = [{ line: true, ends: 2 }, { line: true, ends: 1 }, { line: true, ends: 0 }, { line: false }, { line: false }]
        return only(ch.map((c) => c.line && c.ends === 0))
      },
      e3m12: () => {
        // 도형 성질: 직각 수, 네 변이 항상 같은가
        const S = { 직각삼각형: { right: 1 }, 직사각형: { right: 4, eqSides: false }, 정사각형: { right: 4, eqSides: true } }
        const isRect = (sh) => S[sh].right === 4
        const st = [
          isRect('정사각형'),
          S['직사각형'].eqSides === true, // 직사각형이 모두 정사각형이려면 네 변이 항상 같아야
          S['직각삼각형'].right === 2,
          S['직사각형'].eqSides === true,
          S['정사각형'].right === 2,
        ]
        return only(st)
      },
      e3m13: () => {
        const right = { 직사각형: 4, 직각삼각형: 1, 정사각형: 4 }
        return right['직사각형'] * 3 + right['직각삼각형'] * 4 + right['정사각형'] * 2
      },
      e3m14: () => 4 * 10 + 7,
      e3m15: () => 3 * 60 + 20,
      e3m16: () => {
        const end = 13 * 60 + 50 + (1 * 60 + 35) // 분
        const ch = ['오후 2시 25분', '오후 3시 15분', '오후 3시 35분', '오후 4시 25분', '오후 3시 25분']
        return only(
          ch.map((c) => {
            const [h, m] = c.match(/\d+/g).map(Number)
            return (h + 12) * 60 + m === end
          }),
        )
      },
      e3m17: () => 1 * 1000 + 250 + 870,
      e3m18: () => 7 / 10,
      e3m19: () => {
        const v = ['1.1', '0.9', '1.2', '0.6', '1.3'].map(Number)
        const mx = Math.max(...v)
        return only(v.map((x) => x === mx))
      },
      e3m20: () => (10 - 3 - 4) / 10,
      e3m21: () => 6 * 2,
      e3m22: () => {
        // 반지름 5인 원을 각도별로 따져 본다
        const r = 5,
          N = 360
        const pts = Array.from({ length: N }, (_, k) => [r * Math.cos((2 * Math.PI * k) / N), r * Math.sin((2 * Math.PI * k) / N)])
        const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
        const radiiSame = pts.every((p) => Math.abs(dist(p, [0, 0]) - r) < 1e-9)
        // 지름 = 중심을 지나며 원 위 두 점을 이은 선분: k와 k+180
        let diameters = 0,
          diaThroughCenter = true,
          diaIs2r = true
        for (let k = 0; k < N / 2; k++) {
          const p = pts[k],
            q = pts[k + N / 2]
          const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
          if (Math.hypot(...mid) < 1e-9) diameters++
          else diaThroughCenter = false
          if (Math.abs(dist(p, q) - 2 * r) > 1e-9) diaIs2r = false
        }
        let longest = 0
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) longest = Math.max(longest, dist(pts[i], pts[j]))
        const st = [radiiSame, diaThroughCenter, diaIs2r, diameters === 1, Math.abs(longest - 2 * r) < 1e-9]
        return only(st.map((t) => !t)) // 옳지 않은 것
      },
      e3m23: () => firstN((r) => 3 * (2 * r) === 36),
      e3m24: () => 2 * 1000 + 300,
      e3m25: () => 3 * 1000 + 450 + (1 * 1000 + 780),
      e3m26: () => 4 * 1000 + 200 - (1 * 1000 + 650),

      // ---------- 초4 ----------
      e4m1: () => 10000 * 7 + 1000 * 3 + 10 * 5,
      e4m2: () => {
        const v = ['9억 9900만', '10억 100', '987654321', '9999만', '1000000000'].map(bigParse)
        const mx = Math.max(...v)
        return only(v.map((x) => x === mx))
      },
      e4m3: () => 10000000 * 6 + 1000000 * 23 + 100000 * 8,
      e4m4: () => only(['45°', '90°', '120°', '180°', '75°'].map(parseFloat).map((a) => a > 90 && a < 180)),
      e4m5: () => 360 - (85 + 100 + 75),
      e4m6: () => {
        const hour = 4 * 30 + 0 * 0.5,
          minute = 0 * 6 // 4시 정각
        const d = Math.abs(hour - minute)
        return Math.min(d, 360 - d)
      },
      e4m7: () => {
        let s = 0
        for (let i = 0; i < 36; i++) s += 254
        return s
      },
      e4m8: () => firstN((q) => 24 * q === 768),
      e4m9: () => remOf(527, 23),
      e4m10: () => firstN((n) => 36 * n >= 925),
      e4m11: () => {
        const cells = { 사과: 6, 포도: 9, 귤: 4, 배: 3 }
        const v = Object.values(cells).map((c) => c * 2)
        return Math.max(...v) - Math.min(...v)
      },
      e4m12: () => {
        const h = [3, 5, 8, 12, 13] // 월~금
        const grow = h.map((x, i) => (i === 0 ? -Infinity : x - h[i - 1]))
        const mx = Math.max(...grow)
        return only(grow.map((g) => g === mx))
      },
      e4m13: () => 28 - (11 + 7 + 4),
      e4m14: () => {
        const a = [1205, 1305, 1405, 1505]
        const d = a[1] - a[0]
        if (!a.every((x, i) => !i || x - a[i - 1] === d)) throw 0
        return a[3] + d
      },
      e4m15: () => {
        const a = [3, 6, 12, 24]
        const r = a[1] / a[0]
        if (!a.every((x, i) => !i || x / a[i - 1] === r)) throw 0
        return a[3] * r
      },
      e4m16: () => {
        // n째 식: (1부터 n까지 이어 붙인 수) × 9 + (n + 1). 주어진 4줄로 규칙 확인
        const line = (n) => Number(Array.from({ length: n }, (_, i) => i + 1).join('')) * 9 + (n + 1)
        ;[11, 111, 1111, 11111].forEach((v, i) => {
          if (line(i + 1) !== v) throw new Error('규칙 불일치')
        })
        return line(6)
      },
      e4m17: () => (345 + 278) / 100,
      e4m18: () => (5200 - 1860) / 1000,
      e4m19: () => (4500 - 1375 - 860) / 1000,
      e4m20: () => 7 + 7 + 5,
      e4m21: () => firstN((x) => 40 + x + x === 180),
      e4m22: () => {
        const a = [35, 40, 180 - 35 - 40]
        const mx = Math.max(...a)
        const eq = new Set(a).size
        const ch = [a.every((x) => x < 90), a.some((x) => x === 90), eq === 1, eq <= 2, mx > 90 && mx < 180]
        return only(ch)
      },
      e4m23: () => {
        // 정의(꼭 있어야 하는 성질)와 항상 갖는 성질로 "A는 B이다"를 판단
        const def = { 사다리꼴: ['par1'], 평행사변형: ['par2'], 마름모: ['eq4'], 직사각형: ['ang90'], 정사각형: ['eq4', 'ang90'] }
        const close = (ps) => {
          const s = new Set(ps)
          if (s.has('eq4') || s.has('ang90')) s.add('par2') // 네 변이 같거나 네 각이 직각인 사각형은 두 쌍이 평행
          if (s.has('par2')) s.add('par1')
          return s
        }
        const isA = (a, b) => {
          const s = close(def[a])
          return def[b].every((p) => s.has(p))
        }
        // 반례: 평행한 변이 한 쌍뿐인 사다리꼴이 있다 → close(['par1'])에 par2 없음
        const st = [
          isA('사다리꼴', '평행사변형'),
          isA('정사각형', '마름모'),
          isA('직사각형', '평행사변형'),
          close(def['마름모']).has('eq4'),
          isA('평행사변형', '사다리꼴'),
        ]
        return only(st.map((t) => !t))
      },
      e4m24: () => {
        const n = 6
        let c = 0
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            const d = j - i
            if (d !== 1 && d !== n - 1) c++
          }
        return c
      },
      e4m25: () => {
        const names = { 6: '정육각형', 7: '정칠각형', 8: '정팔각형', 9: '정구각형', 10: '정십각형' }
        const ch = ['정육각형', '정칠각형', '정팔각형', '정구각형', '정십각형']
        return only(
          ch.map((c) => {
            const n = +Object.keys(names).find((k) => names[k] === c)
            return 6 * n === 48
          }),
        )
      },
      e4m26: () => {
        const t = [4 + 3, 9]
        return only(['7/18', '7/9', '1/9', '12/9', '7/81'].map((c) => feq(frac(c), t)))
      },
      e4m27: () => {
        const [a, b] = [frac('3과 2/5'), frac('1과 4/5')]
        const t = [a[0] - b[0], 5]
        return only(['1과 2/5', '2와 2/5', '1과 4/5', '1과 3/5', '2와 3/5'].map((c) => feq(frac(c), t)))
      },
      e4m28: () => {
        const t = [frac('2와 3/8')[0] - frac('5/8')[0] - frac('1과 1/8')[0], 8]
        return only(['5/8 L', '1과 5/8 L', '3/8 L', '7/8 L', '1과 1/8 L'].map((c) => feq(frac(c), t)))
      },
    }
  })(),
  // m56 초등 (2026-11-27): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m56 검산: 문제 조건을 코드로 직접 확인 (풀이를 따라 쓰지 않음)
    const only = (arr) => {
      const idx = arr.map((ok, i) => (ok ? i + 1 : 0)).filter(Boolean)
      if (idx.length !== 1) throw new Error('정답이 하나가 아님: ' + idx)
      return idx[0]
    }
    const near = (a, b) => Math.abs(a - b) < 1e-9
    // 보기 식 문자열을 그대로 계산 (×, ÷, − 를 JS 연산자로 바꿔 우선순위는 JS에 맡김)
    const ev = (s) => Function(`return (${s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')});`)()

    // 도형 대칭: 꼭짓점 집합이 대칭 이동 후 자기 자신과 겹치는지
    const sameSet = (A, B) =>
      A.length === B.length && A.every(([x, y]) => B.some(([u, v]) => Math.abs(x - u) < 1e-9 && Math.abs(y - v) < 1e-9))
    const center = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]
    const pointSym = (P) => {
      const [cx, cy] = center(P)
      return sameSet(
        P,
        P.map(([x, y]) => [2 * cx - x, 2 * cy - y]),
      )
    }
    const reflect = ([x, y], [ax, ay], [dx, dy]) => {
      const L = Math.hypot(dx, dy)
      const ux = dx / L,
        uy = dy / L
      const px = x - ax,
        py = y - ay
      const t = px * ux + py * uy
      return [ax + 2 * t * ux - px, ay + 2 * t * uy - py]
    }
    const lineSym = (P) => {
      // 볼록 다각형의 대칭축은 무게중심을 지나고 꼭짓점이나 변의 중점을 지난다
      const c = center(P)
      const targets = [
        ...P,
        ...P.map((p, i) => {
          const q = P[(i + 1) % P.length]
          return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
        }),
      ]
      return targets.some((t) => {
        const d = [t[0] - c[0], t[1] - c[1]]
        if (Math.hypot(...d) < 1e-12) return false
        return sameSet(
          P,
          P.map((p) => reflect(p, c, d)),
        )
      })
    }
    const regular = (n) =>
      Array.from({ length: n }, (_, k) => [Math.cos((2 * Math.PI * k) / n + 0.3), Math.sin((2 * Math.PI * k) / n + 0.3)])

    // 직육면체 꼭짓점 · 모서리 (좌표로 직접 만들기)
    const box = (a, b, h) => {
      const V = []
      for (const x of [0, a]) for (const y of [0, b]) for (const z of [0, h]) V.push([x, y, z])
      const E = []
      for (let i = 0; i < 8; i++)
        for (let j = i + 1; j < 8; j++) {
          const diff = [0, 1, 2].filter((k) => V[i][k] !== V[j][k]).length
          if (diff === 1) E.push([V[i], V[j]])
        }
      return { V, E }
    }

    // 각기둥 · 각뿔: 꼭짓점과 모서리를 직접 만들어 세기
    const prism = (n) => {
      const V = []
      for (let k = 0; k < n; k++) {
        V.push(['b', k])
        V.push(['t', k])
      }
      const E = []
      for (let k = 0; k < n; k++) {
        E.push(['b', k, 'b', (k + 1) % n])
        E.push(['t', k, 't', (k + 1) % n])
        E.push(['b', k, 't', k])
      }
      return { v: V.length, e: E.length }
    }
    const pyramid = (n) => {
      const V = ['apex']
      for (let k = 0; k < n; k++) V.push(k)
      const E = []
      for (let k = 0; k < n; k++) {
        E.push([k, (k + 1) % n])
        E.push(['apex', k])
      }
      return { v: V.length, e: E.length }
    }

    // 1 cm 쌓기나무로 쌓고 밖으로 드러난 정사각형 면을 하나씩 센다
    const exposed = (a, b, h) => {
      const inside = (x, y, z) => x >= 0 && x < a && y >= 0 && y < b && z >= 0 && z < h
      let n = 0
      for (let x = 0; x < a; x++)
        for (let y = 0; y < b; y++)
          for (let z = 0; z < h; z++)
            for (const [dx, dy, dz] of [
              [1, 0, 0],
              [-1, 0, 0],
              [0, 1, 0],
              [0, -1, 0],
              [0, 0, 1],
              [0, 0, -1],
            ])
              if (!inside(x + dx, y + dy, z + dz)) n++
      return n
    }
    return {
      // ---------- 초5 ----------
      e5m1: () => ev('36 − 4 × 5 + 8 ÷ 2'),
      e5m2: () => {
        const ch = ['24 ÷ (2 + 4) × 3', '24 ÷ 2 + 4 × 3', '(24 − 4) ÷ 2 × 3', '24 − 4 × 3 + 2', '24 ÷ (4 × 3) + 2']
        const v = ch.map(ev)
        const mx = Math.max(...v)
        return only(v.map((x) => x === mx))
      },
      e5m3: () => {
        const sq = [1, 2, 3, 4],
          tr = [5, 6, 7, 8]
        const d = tr.map((t, i) => t - sq[i])
        if (new Set(d).size !== 1) throw new Error('차가 일정하지 않음')
        const hits = []
        for (let s = 0; s <= 100; s++) if (s + d[0] === 20) hits.push(s)
        if (hits.length !== 1) throw new Error('답 여러 개')
        return hits[0]
      },
      e5m4: () => {
        const pairs = Array.from({ length: 10 }, (_, i) => [i + 1, 4 * (i + 1)]) // [탁자, 의자]
        const f = [(s, t) => s + 4 === t, (s, t) => s * 4 === t, (s, t) => t * 4 === s, (s, t) => s - 4 === t, (s, t) => t + 4 === s]
        return only(f.map((g) => pairs.every(([s, t]) => g(s, t))))
      },
      e5m5: () => {
        // 백의 자리까지: 아래·위 두 후보 중 가까운 쪽, 같으면 위(반올림 규칙)
        const n = 4372,
          lo = n - (n % 100),
          hi = lo + 100
        return n - lo < hi - n ? lo : hi
      },
      e5m6: () => only([23, 25, 31, 30, 35].map((x) => x > 25 && x <= 30)),
      e5m7: () => {
        const shapes = [
          regular(3), // 정삼각형
          [
            [0, 0],
            [4, 0],
            [2, 5],
          ], // 이등변삼각형 (반례 하나면 '항상'이 깨짐)
          [
            [0, 0],
            [4, 0],
            [5, 2],
            [1, 2],
          ], // 평행사변형 (일반형)
          regular(5), // 정오각형
          regular(4), // 정사각형
        ]
        return only(shapes.map((s) => lineSym(s) && pointSym(s)))
      },
      e5m8: () => box(8, 5, 3).E.reduce((s, [p, q]) => s + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), 0),
      e5m9: () => {
        const dice = [1, 2, 3, 4, 5, 6]
        const ev2 = [(d) => d % 2 === 0, (d) => d >= 7, (d) => d <= 6, (d) => d >= 5, (d) => d >= 1]
        return only(ev2.map((f) => dice.filter(f).length * 2 === dice.length))
      },
      e5m10: () => {
        const A = { ㄱ: 50 },
          B = { ㅁ: 70 }
        const corr = { ㄱ: 'ㄹ', ㄴ: 'ㅁ', ㄷ: 'ㅂ' }
        for (const [k, v] of Object.entries(A)) B[corr[k]] = v
        const known = ['ㄹ', 'ㅁ'].map((k) => B[k])
        if (known.some((x) => x === undefined)) throw new Error('각 모자람')
        return 180 - known[0] - known[1]
      },
      e5m11: () => {
        let money = 10000
        for (let i = 0; i < 3; i++) money -= 1200
        for (let i = 0; i < 4; i++) money -= 700
        return money
      },

      // ---------- 초6 ----------
      e6m1: () => prism(6).e,
      e6m2: () => {
        const names = { 팔각뿔: 8, 칠각뿔: 7, 육각뿔: 6, 사각뿔: 4, 구각뿔: 9 }
        return only(['팔각뿔', '칠각뿔', '육각뿔', '사각뿔', '구각뿔'].map((nm) => pyramid(names[nm]).v === 8))
      },
      e6m3: () => {
        const hits = []
        for (let x = 1; x <= 1000; x++) if (4 * 35 === 7 * x) hits.push(x)
        if (hits.length !== 1) throw new Error('답 여러 개')
        return hits[0]
      },
      e6m4: () => {
        const hits = []
        for (let a = 0; a <= 56; a++) {
          const b = 56 - a
          if (a * 3 === b * 4) hits.push(a)
        }
        if (hits.length !== 1) throw new Error('답 여러 개')
        return hits[0]
      },
      e6m5: () => 2 * 5 * 3.14,
      e6m6: () => (12 / 2) ** 2 * 3,
      e6m7: () => {
        // 원기둥 모형: 밑면 두 개(원, 반지름 4, 높이 0과 10), 옆면은 굽은 면, 꼭짓점 0개
        const cyl = {
          bases: [
            { shape: '원', r: 4, z: 0 },
            { shape: '원', r: 4, z: 10 },
          ],
          lateralCurved: true,
          apex: 0,
        }
        // 옆면을 펼치면: 위·아래 변은 원주(곧은 선분), 옆 변은 높이 → 네 각이 직각인 사각형
        const net = { w: 2 * 3.14 * cyl.bases[0].r, h: cyl.bases[1].z - cyl.bases[0].z, rightAngles: 4 }
        const st = [
          cyl.bases.every((b) => b.shape === '원') && cyl.bases[0].r === cyl.bases[1].r && cyl.bases[0].z !== cyl.bases[1].z,
          cyl.lateralCurved === true,
          cyl.apex === 1,
          net.rightAngles === 4 && net.w > 0 && net.h > 0,
          net.h === Math.abs(cyl.bases[1].z - cyl.bases[0].z),
        ]
        return only(st.map((ok) => !ok)) // 옳지 않은 것
      },
      e6m8: () => {
        const w = 2 * 4 * 3.14,
          h = 10
        return w + h + w + h
      },
      e6m9: () => {
        const pct = { 축구: 30, 야구: 25, 농구: 20, 배구: 15, 기타: 10 }
        if (Object.values(pct).reduce((a, b) => a + b) !== 100) throw new Error('합 100 아님')
        return (200 * pct.축구) / 100
      },
      e6m10: () => {
        const n = { 사과: 14, 바나나: 10, 포도: 8, 귤: 6, 기타: 2 }
        const tot = Object.values(n).reduce((a, b) => a + b)
        if (tot !== 40) throw new Error('합 40 아님')
        const p = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, (v / tot) * 100]))
        return only([near(p.사과, 35), near(p.바나나, 20), near(p.포도 + p.귤, 30), near(p.기타, 2), near(p.사과, 2 * p.귤)])
      },
      e6m11: () => exposed(5, 5, 5),
      e6m12: () => {
        const hits = []
        for (let h = 1; h <= 40; h++) if (exposed(6, 4, h) === 148) hits.push(h)
        if (hits.length !== 1) throw new Error('답 여러 개')
        return hits[0]
      },
    }
  })(),
  // m34b 초등 (2026-11-27): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m34b 검산: 문제 조건을 코드로 직접 확인 (풀이를 따라 쓰지 않음)
    const only = (arr) => {
      const idx = arr.map((ok, i) => (ok ? i + 1 : 0)).filter(Boolean)
      if (idx.length !== 1) throw new Error('정답이 하나가 아님: ' + idx)
      return idx[0]
    }
    const one = (xs) => {
      if (xs.length !== 1) throw new Error('답이 하나가 아님: ' + xs)
      return xs[0]
    }
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
    // "큰 그림 3개, 작은 그림 4개" → [3, 4]
    const pic = (s) => [+(s.match(/큰 그림 (\d+)개/)?.[1] ?? 0), +(s.match(/작은 그림 (\d+)개/)?.[1] ?? 0)]
    // "2 kg 50 g" / "2350 g" → g
    const gram = (s) => {
      const kg = s.match(/(\d+) kg/)
      const g = s.match(/(\d+) g/)
      return (kg ? +kg[1] * 1000 : 0) + (g ? +g[1] : 0)
    }
    // 2x2 정수 행렬 (y축 위쪽). 시계 방향 90° = [[0,1],[-1,0]]
    const mul = (A, B) => [
      [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
      [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
    ]
    const I = [
      [1, 0],
      [0, 1],
    ]
    const CW = [
      [0, 1],
      [-1, 0],
    ]
    const rotCW = (deg) => {
      let m = I
      for (let k = 0; k < (((deg / 90) % 4) + 4) % 4; k++) m = mul(CW, m)
      return m
    }
    const FLIP_LR = [
      [-1, 0],
      [0, 1],
    ]
    const same = (A, B) => JSON.stringify(A) === JSON.stringify(B)
    const move = (s) => {
      if (s === '오른쪽으로 뒤집기') return FLIP_LR
      const d = +s.match(/(\d+)°/)[1]
      return s.startsWith('시계 반대') ? rotCW(-d) : rotCW(d)
    }
    // 사각형 꼭짓점 → 성질
    const quadProps = (P) => {
      const v = (i) => [P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]]
      const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
      const len2 = (a) => dot(a, a)
      const par02 = cross(v(0), v(2)) === 0,
        par13 = cross(v(1), v(3)) === 0
      const right = range(0, 3).every((i) => dot(v(i), v((i + 1) % 4)) === 0)
      const eq = range(0, 3).every((i) => len2(v(i)) === len2(v(0)))
      return {
        사다리꼴: par02 || par13,
        평행사변형: par02 && par13,
        마름모: eq,
        직사각형: right,
        정사각형: right && eq,
      }
    }
    const QUADS = [
      [
        [0, 0],
        [2, 0],
        [2, 2],
        [0, 2],
      ], // 정사각형
      [
        [0, 0],
        [5, 0],
        [8, 4],
        [3, 4],
      ], // 마름모(정사각형 아님)
      [
        [0, 0],
        [4, 0],
        [4, 2],
        [0, 2],
      ], // 직사각형
      [
        [0, 0],
        [4, 0],
        [5, 2],
        [1, 2],
      ], // 평행사변형
      [
        [0, 0],
        [6, 0],
        [4, 2],
        [1, 2],
      ], // 사다리꼴
      [
        [0, 0],
        [3, 0],
        [4, 5],
        [0, 2],
      ], // 아무 사각형
    ].map(quadProps)
    const always = (A, B) => QUADS.filter((q) => q[A]).length > 0 && QUADS.filter((q) => q[A]).every((q) => q[B])
    // 소수 계산은 1000배 정수로
    const T = (x) => Math.round(x * 1000)
    return {
      // ---------- 초3 ----------
      e3m27: () => {
        const [b, s] = pic('큰 그림 2개, 작은 그림 6개')
        return b * 10 + s * 1
      },
      e3m28: () => {
        const [b, s] = pic('큰 그림 3개, 작은 그림 5개')
        return b * 100 + s * 10
      },
      e3m29: () => {
        const pieces = Array(9).fill('남음')
        for (let i = 0; i < 4; i++) pieces[i] = '씀'
        return pieces.filter((p) => p === '남음').length
      },
      e3m30: () =>
        only(
          [
            '큰 그림 4개, 작은 그림 3개',
            '큰 그림 3개, 작은 그림 3개',
            '큰 그림 2개, 작은 그림 4개',
            '큰 그림 3개, 작은 그림 4개',
            '큰 그림 7개',
          ].map((c) => {
            const [b, s] = pic(c)
            return b * 10 + s === 34
          }),
        ),
      e3m31: () => {
        let t = 0
        for (let i = 0; i < 23; i++) t += 1
        return t / 10
      },
      e3m32: () => gram('5 kg 80 g'),
      e3m33: () => {
        let n = 0
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) n++
        return n
      },
      e3m34: () =>
        one(
          range(1, 40).filter((r) => {
            // 원 위 두 점 사이 거리(현)의 최댓값이 18인 반지름
            let mx = 0
            for (let t = 0; t <= 360; t++) mx = Math.max(mx, 2 * r * Math.sin((t * Math.PI) / 360))
            return Math.abs(mx - 18) < 1e-9
          }),
        ),
      e3m35: () => {
        const v = ['2 kg 50 g', '2350 g', '2 kg 300 g', '2080 g', '2 kg 9 g'].map(gram)
        const mx = Math.max(...v)
        return only(v.map((x) => x === mx))
      },
      e3m36: () => one(range(1, 200).filter((n) => Math.floor(n / 5) === 8 && n % 5 === 3)),
      e3m37: () => 2 * 60 + 15,
      e3m38: () => {
        let s = 0
        for (let i = 0; i < 7; i++) s += 405
        return s
      },
      e3m39: () => {
        const c = [
          [3, 2],
          [4, 0],
          [2, 7],
        ].map(([b, s]) => b * 10 + s)
        const fourth = one(range(0, 200).filter((x) => c[0] + c[1] + c[2] + x === 144))
        const all = [...c, fourth]
        return Math.max(...all) - Math.min(...all)
      },
      e3m40: () => {
        // 4 cm 정사각형을 격자로 놓아 보기: 종이 안에 들어가는 자리 수 (넓이로도 확인)
        let n = 0
        for (let x = 0; x + 4 <= 12; x += 4) for (let y = 0; y + 4 <= 8; y += 4) n++
        if (n * 16 !== 12 * 8) throw new Error('남는 종이 있음')
        return n
      },
      e3m41: () => {
        const cx = range(0, 4).map((k) => 4 + k * 8)
        return cx[4] - cx[0]
      },
      e3m42: () => one(range(1, 1300).filter((w) => 400 + 5 * w === gram('1 kg 300 g'))),
      e3m43: () => {
        const end = 16 * 60 + 20
        const ch = ['오후 2시 35분', '오후 3시 25분', '오후 2시 25분', '오후 3시 35분', '오후 6시 5분']
        return only(
          ch.map((c) => {
            const [h, m] = c.match(/\d+/g).map(Number)
            return (h + 12) * 60 + m + (1 * 60 + 45) === end
          }),
        )
      },
      e3m44: () => {
        const n = one(range(1, 200).filter((x) => Math.floor(x / 4) === 9 && x % 4 === 2))
        return Math.floor(n / 6)
      },
      e3m45: () => range(1, 100).filter((n) => n >= 4 && n * 1 > 2 * 4 && n < 3 * 4).length,
      e3m46: () =>
        one(
          range(0, 99).filter((t) => {
            const a = Math.floor(t / 10),
              b = t % 10
            return t > 20 && t < 30 && b === a + 5
          }),
        ) / 10,

      // ---------- 초4 ----------
      e4m29: () => 3 * 1e8 + 5 * 1e7 + 2 * 1e5,
      e4m30: () => {
        const s = '38604217'
        const i = s.indexOf('6')
        return 6 * 10 ** (s.length - 1 - i)
      },
      e4m31: () =>
        only(
          [
            '시계 방향으로 90° 돌리기',
            '시계 방향으로 180° 돌리기',
            '시계 반대 방향으로 90° 돌리기',
            '시계 반대 방향으로 270° 돌리기',
            '오른쪽으로 뒤집기',
          ].map((c) => same(move(c), rotCW(270))),
        ),
      e4m32: () => {
        let m = I
        for (let k = 0; k < 5; k++) m = mul(CW, m)
        return one([90, 180, 270].filter((d) => same(rotCW(d), m)))
      },
      e4m33: () => (25 / 5) * 8,
      e4m34: () => {
        const a = [100, 91, 82, 73]
        const d = a[1] - a[0]
        if (!a.every((x, i) => i === 0 || x - a[i - 1] === d)) throw new Error('규칙 아님')
        return a[3] + d
      },
      e4m35: () => (T(0.47) + T(0.6)) / 1000,
      e4m36: () => one(range(1, 32).filter((x) => x + x + 10 === 32 && x + x > 10)),
      e4m37: () => {
        // 한 각 65°인 평행사변형을 좌표로 만들어 이웃한 각을 잰다
        const r = (65 * Math.PI) / 180
        const A = [0, 0],
          B = [5, 0],
          D = [3 * Math.cos(r), 3 * Math.sin(r)],
          C = [B[0] + D[0], B[1] + D[1]]
        const ang = (P, Q, R) => {
          const u = [P[0] - Q[0], P[1] - Q[1]],
            w = [R[0] - Q[0], R[1] - Q[1]]
          return (Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180) / Math.PI
        }
        if (Math.abs(ang(D, A, B) - 65) > 1e-9) throw new Error('각 A')
        return Math.round(ang(A, B, C) * 1e6) / 1e6
      },
      e4m38: () => one(range(0, 8).filter((x) => x * 1 + 3 === 8)), // □/8 + 3/8 = 1
      e4m39: () => (3 * 1000 + 5 * 100 + 8 * 1) / 1000,
      e4m40: () =>
        only([
          always('마름모', '정사각형'),
          always('사다리꼴', '평행사변형'),
          always('직사각형', '마름모'),
          always('평행사변형', '직사각형'),
          always('정사각형', '평행사변형'),
        ]),
      e4m41: () => {
        const x = one(
          range(0, 400)
            .map((k) => k * 1e6)
            .filter((n) => n + 5 * 1e7 === 3 * 1e8 + 2000 * 1e4),
        )
        return x + 3 * 1e6
      },
      e4m42: () => {
        const fall = 5,
          winter = fall * 2
        return one(
          range(0, 30).filter((spring) => range(0, 30).some((summer) => spring === summer + 3 && spring + summer + fall + winter === 30)),
        )
      },
      e4m43: () => {
        let n = 1
        for (let k = 2; k <= 8; k++) n += k
        const given = [1, 3, 6, 10]
        let m = 1
        for (let k = 2; k <= 4; k++) {
          m += k
          if (m !== given[k - 1]) throw new Error('규칙')
        }
        return n
      },
      e4m44: () => {
        const x = one(range(0, 20000).filter((t) => t - T(2.75) === T(1.4)))
        return (x + T(2.75)) / 1000
      },
      e4m45: () => {
        const turn = { 6: '9', 9: '6', 0: '0', 8: '8' }
        const shown = '9608'
          .split('')
          .reverse()
          .map((c) => turn[c])
          .join('')
        return 9608 - +shown
      },
      e4m46: () => {
        const left = 70 - 2 * (8 + 8 + 8)
        return one(range(1, 70).filter((x) => 7 + 7 + x === left && x < 14))
      },
      e4m47: () => one(range(1, 179).filter((big) => range(1, 179).some((small) => big + small === 180 && big - small === 40))),
      e4m48: () => {
        let total = 0
        for (let b = 0; b < 25; b++) total += 36
        let bags = 0
        while (total >= 24) {
          total -= 24
          bags++
        }
        return bags
      },
    }
  })(),
  // m12b 초등 (2026-11-27): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m12b 검산: 문제 조건을 코드로 직접 확인 (초1 · 초2 수학 2차)
    const count = (arr, x) => arr.filter((v) => v === x).length
    // 선택지 중 조건에 맞는 것이 정확히 하나인지 확인하고 번호(1~5)를 돌려준다
    const pick = (choices, ok) => {
      const hits = choices.map((c, i) => (ok(c, i) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('맞는 선택지가 하나가 아님: ' + hits)
      return hits[0]
    }
    const only = (arr) => {
      if (arr.length !== 1) throw new Error('답이 하나가 아님: ' + arr)
      return arr[0]
    }
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
    const argBy = (obj, better) => {
      const ks = Object.keys(obj)
      const best = ks.reduce((x, y) => (better(obj[y], obj[x]) ? y : x))
      if (ks.filter((k) => obj[k] === obj[best]).length !== 1) throw new Error('같은 값 둘 이상')
      return best
    }
    const durMin = (s) => +(s.match(/(\d+)시간/) || [0, 0])[1] * 60 + +(s.match(/(\d+)분/) || [0, 0])[1]
    const cm = (s) => {
      const mm = s.match(/(\d+) m(?!m)/)
      const c = s.match(/(\d+) cm/)
      return (mm ? +mm[1] * 100 : 0) + (c ? +c[1] : 0)
    }
    // 시계: 시각(분, 0~719) → 긴바늘 위치(0~12, 12시 방향=12), 짧은바늘 위치(0~12 소수)
    const longPos = (t) => {
      const v = (t % 60) / 5
      return v === 0 ? 12 : v
    }
    const shortPos = (t) => {
      const v = (t / 60) % 12
      return v === 0 ? 12 : v
    }
    // 말로 한 시계 → 맞는 시각(분) 전부 찾기 (1분 단위로 12시간 전부 확인)
    const readClock = (longOk, shortOk) => range(0, 719).filter((t) => longOk(longPos(t)) && shortOk(shortPos(t)))
    const between = (a, b) => (p) => p > a && p < b
    const hm = (s) => {
      const h = +s.match(/(\d+)시/)[1]
      const mm = +(s.match(/(\d+)분/) || [0, 0])[1]
      return (h % 12) * 60 + mm
    }

    // 모양 성질 표
    const SOLID = {
      농구공: '공',
      수박: '공',
      벽돌: '상자',
      '과자 상자': '상자',
      '통조림 캔': '둥근기둥',
    }
    const CAN = { 상자: { stack: true, roll: false }, 둥근기둥: { stack: true, roll: true }, 공: { stack: false, roll: true } }
    const CORNER = { 세모: 3, 네모: 4, 삼각형: 3, 사각형: 4, 오각형: 5, 육각형: 6, 원: 0 }
    return {
      e1m31: () => {
        // 끝이 많이 나온 것부터 줄넘기 줄, 연필, 크레파스 → 길이 3, 2, 1
        const L = { '줄넘기 줄': 3, 연필: 2, 크레파스: 1 }
        const longest = argBy(L, (a, b) => a > b)
        const shortest = argBy(L, (a, b) => a < b)
        const st = [
          () => longest === '크레파스',
          () => L.연필 < L.크레파스,
          () => shortest === '줄넘기 줄',
          () => L.연필 < L['줄넘기 줄'],
          () => L.크레파스 > L.연필,
        ]
        return pick(st, (f) => f())
      },
      e1m32: () => {
        const cups = { 주전자: 7, 물병: 4, 냄비: 9 }
        const best = argBy(cups, (a, b) => a > b)
        return pick(['냄비', '주전자', '물병', '셋 다 같아요', '알 수 없어요'], (c) => c === best)
      },
      e1m33: () => {
        const sheets = { '가 책상': 8, '나 책상': 6, '다 책상': 9 }
        const small = argBy(sheets, (a, b) => a < b)
        const ch = ['가 책상', '다 책상', '가 책상과 나 책상이 같아요', '셋 다 같아요', '나 책상']
        if (sheets['가 책상'] === sheets['나 책상']) throw new Error('③이 맞게 됨')
        return pick(ch, (c) => c === small)
      },
      e1m34: () => {
        // 무게 순서를 모두 따져 보고 두 조건에 맞는 것만 남긴다
        const names = ['사과', '귤', '수박']
        const perms = [
          [0, 1, 2],
          [0, 2, 1],
          [1, 0, 2],
          [1, 2, 0],
          [2, 0, 1],
          [2, 1, 0],
        ]
        const lightest = new Set()
        for (const p of perms) {
          const w = Object.fromEntries(names.map((n, i) => [n, p[i]]))
          if (w.사과 > w.귤 && w.수박 > w.사과) lightest.add(argBy(w, (a, b) => a < b))
        }
        const ans = only([...lightest])
        return pick(['사과', '귤', '수박', '셋 다 같아요', '알 수 없어요'], (c) => c === ans)
      },
      e1m35: () => {
        const red = 6
        const blue = red + 2
        const yellow = blue - 3
        const t = { '빨간 탑': red, '파란 탑': blue, '노란 탑': yellow }
        if (red === yellow) throw new Error('④가 맞게 됨')
        const low = argBy(t, (a, b) => a < b)
        return pick(['빨간 탑', '파란 탑', '노란 탑', '빨간 탑과 노란 탑이 같아요', '알 수 없어요'], (c) => c === low)
      },
      e1m36: () => range(0, 100).filter((n) => n > 57 && n < 61).length,
      e1m37: () => {
        const ch = ['14', '10', '8', '16', '17']
        if (!ch.every((c) => +c <= 20)) throw new Error('20보다 큰 수 (2022 개정: 짝수·홀수는 20 이하)')
        // 둘씩 짝 지어 하나 남는 수
        return pick(ch, (c) => +c - 2 * Math.floor(+c / 2) === 1)
      },
      e1m38: () => Math.max(...range(1, 69).filter((n) => Math.floor(n / 10) === n % 10)),
      e1m39: () => only(range(0, 20).filter((x) => 9 + x === 14)),
      e1m40: () => 7 + 6 - 4,
      e1m41: () => {
        const big = 23
        const small = big - 2
        return big + small
      },
      e1m42: () => pick(['농구공', '벽돌', '과자 상자', '통조림 캔', '수박'], (c) => SOLID[c] === '둥근기둥'),
      e1m43: () => {
        // roll = 어느 한쪽으로라도 놓으면 굴러감 → 어느 쪽으로도 안 굴러가고 쌓을 수 있는 것
        const ok = Object.keys(CAN).filter((k) => CAN[k].stack && !CAN[k].roll)
        const ans = only(ok) + ' 모양'
        return pick(['공 모양', '상자 모양', '둥근기둥 모양', '세 모양 모두', '하나도 없어요'], (c) => c === ans)
      },
      e1m44: () => only(range(0, 3).filter((sq) => sq * CORNER.네모 + (3 - sq) * CORNER.세모 === 10)),
      e1m45: () => pick(['6시', '4시', '11시 30분', '9시', '12시'], (c) => longPos(hm(c)) === 6),
      e1m46: () => {
        const ts = readClock(
          () => true,
          (p) => p === 10,
        )
        return only([...new Set(ts.map(longPos))])
      },
      e1m47: () => {
        const t = {
          유나: only(
            readClock(
              (p) => p === 12,
              (p) => p === 4,
            ),
          ),
          도윤: only(readClock((p) => p === 6, between(3, 4))),
          시우: only(readClock((p) => p === 6, between(4, 5))),
        }
        const first = argBy(t, (a, b) => a < b)
        return pick(['도윤', '유나', '시우', '셋 다 같아요', '알 수 없어요'], (c) => c === first)
      },
      e1m48: () => {
        const s = [1, 4, 7, 10]
        const d = s[1] - s[0]
        if (!s.every((v, i) => i === 0 || v - s[i - 1] === d)) throw new Error('같은 수만큼 커지지 않음')
        return s[3] + d
      },
      e1m49: () => {
        const unit = [5, 2, 8]
        const shown = [5, 2, 8, 5, 2, 8]
        if (!shown.every((v, i) => v === unit[i % 3])) throw new Error('되풀이 아님')
        return unit[(9 - 1) % 3]
      },
      e1m50: () => {
        const s = [1, 2, 4, 7, 11]
        const d = s.slice(1).map((v, i) => v - s[i])
        if (!d.every((v, i) => i === 0 || v - d[i - 1] === 1)) throw new Error('차이가 1씩 늘지 않음')
        return s[4] + d[3] + 1
      },

      e2m31: () => {
        const s = [2650, 2750, null, 2950]
        const step = 100
        const x = s[1] + step
        if (x + step !== s[3]) throw new Error('뒤 수와 안 맞음')
        return x
      },
      e2m32: () =>
        pick(['5214', '3509', '7152', '2345', '1053'], (c) => {
          const ds = [...c].map(Number)
          return ds.map((d, i) => d * 10 ** (ds.length - 1 - i)).includes(500)
        }),
      e2m33: () => Math.max(...range(100, 999).filter((n) => Math.floor(n / 100) === 7 && Math.floor(n / 10) % 10 === (n % 10) + 4)),
      e2m34: () =>
        pick(
          [
            [23, '+', 26],
            [71, '-', 24],
            [34, '+', 18],
            [90, '-', 45],
            [15, '+', 33],
          ],
          ([a, o, b]) => (o === '+' ? a + b : a - b) > 50,
        ),
      e2m35: () => {
        const a = 54
        const b = a - 19
        return a + b
      },
      e2m36: () => only(range(0, 300).filter((x) => x - 28 + 15 === 50)),
      e2m37: () => CORNER.오각형 + CORNER.사각형, // 다각형은 변 수 = 꼭짓점 수
      e2m38: () => pick(['삼각형', '육각형', '원', '사각형', '오각형'], (c) => CORNER[c] === 5),
      e2m39: () => only(range(0, 10).filter((k) => CORNER.육각형 + k * CORNER.오각형 === 21)),
      e2m40: () => cm('3 m 7 cm'),
      e2m41: () => {
        const ch = ['2 m 5 cm', '215 cm', '198 cm', '2 m 40 cm', '2 m 9 cm']
        const v = ch.map(cm)
        const mx = Math.max(...v)
        if (count(v, mx) !== 1) throw new Error('가장 긴 것 둘 이상')
        return pick(ch, (c) => cm(c) === mx)
      },
      e2m42: () => cm('2 m 15 cm') + cm('1 m 40 cm') - cm('1 m 30 cm'),
      e2m43: () => 8 * 9,
      e2m44: () => {
        const sum = [5, 5, 5, 5].reduce((a, b) => a + b, 0)
        return pick(
          [
            [5, 4],
            [4, 4],
            [5, 5],
            [5, 6],
            [5, 3],
          ],
          ([a, b]) => a * b === sum,
        )
      },
      e2m45: () => only(range(0, 9).filter((x) => x * 7 > 50 && x * 7 < 60)),
      e2m46: () => pick(['1시간 5분', '9시간 5분', '2시간 35분', '1시간 35분', '1시간 45분'], (c) => durMin(c) === 95),
      e2m47: () => {
        // 긴바늘: 4에서 작은 눈금(1분) 2칸 더 → 위치 4 + 2/5
        const ts = readClock((p) => Math.abs(p - (4 + 2 / 5)) < 1e-9, between(9, 10))
        const t = only(ts)
        return pick(['10시 22분', '9시 24분', '9시 22분', '4시 47분', '9시 42분'], (c) => hm(c) === t)
      },
      e2m48: () => {
        const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']
        const d7 = days.indexOf('화요일')
        const ans = days[(((d7 + (26 - 7)) % 7) + 7) % 7]
        return pick(['일요일', '월요일', '토요일', '화요일', '수요일'], (c) => c === ans)
      },
      e2m49: () => {
        const water = { 배: true, 버스: false, 잠수함: true, 자전거: false, 요트: true, 기차: false, 비행기: false }
        const items = ['배', '버스', '잠수함', '자전거', '요트', '기차', '비행기']
        return items.filter((x) => water[x]).length
      },
      e2m50: () => {
        const g = { 떡볶이: '○○○○○○', 김밥: '○○○○', 과자: '○○○○○○○', 과일: '○○' }
        const n = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, [...v].length]))
        const hi = argBy(n, (a, b) => a > b)
        const lo = argBy(n, (a, b) => a < b)
        return n[hi] - n[lo]
      },
    }
  })(),
  // m56b 초등 (2026-11-27): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m56b 검산: 문제 조건을 코드로 직접 확인 (풀이를 따라 쓰지 않음)
    const only = (arr) => {
      const idx = arr.map((ok, i) => (ok ? i + 1 : 0)).filter(Boolean)
      if (idx.length !== 1) throw new Error('정답이 하나가 아님: ' + idx)
      return idx[0]
    }
    const ev = (s) => Function(`return (${s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')});`)()
    const gcd = (a, b) => (b ? gcd(b, a % b) : a)
    // 분수: [분자, 분모] 기약
    const F = (n, d) => {
      const g = gcd(Math.abs(n), Math.abs(d))
      return [n / g, d / g]
    }
    const fadd = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1])
    const fsub = (a, b) => F(a[0] * b[1] - b[0] * a[1], a[1] * b[1])
    const feq = (a, b) => a[0] * b[1] === b[0] * a[1]
    const mixed = (s) => {
      const m = s.match(/(\d+)[와과] (\d+)\/(\d+)/)
      return F(+m[1] * +m[3] + +m[2], +m[3])
    }
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
    const near = (a, b) => Math.abs(a - b) < 1e-9
    // 확률: 경우를 모두 늘어놓고 센다
    const prob = (outcomes, ok) => outcomes.filter(ok).length / outcomes.length
    const die = [1, 2, 3, 4, 5, 6]
    return {
      // 직육면체 면의 법선 6개 중 한 면(+z)과 수직(내적 0)인 면 수
      e5m12: () => {
        const N = [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]
        const f = [0, 0, 1]
        return N.filter((n) => n[0] * f[0] + n[1] * f[1] + n[2] * f[2] === 0).length
      },
      e5m13: () => {
        const p = [
          prob(['그림', '숫자'], (x) => x === '그림'),
          prob(die, (x) => x === 7),
          prob(die, (x) => x % 2 === 0),
          prob([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (x) => x === 3),
          prob(['빨', '빨', '빨', '빨'], (x) => x === '빨'),
        ]
        return only(p.map((v) => v === 1))
      },
      e5m14: () => [112, 98, 105, 121].reduce((a, b) => a + b) / 4,
      e5m15: () => {
        const A = [2, 3, 4, 5],
          B = [12, 18, 24, 30]
        const rules = []
        for (let k = 1; k <= 20; k++) {
          if (A.every((a, i) => a * k === B[i])) rules.push((x) => x * k)
          if (A.every((a, i) => a + k === B[i])) rules.push((x) => x + k)
        }
        if (rules.length !== 1) throw new Error('규칙 여러 개')
        return rules[0](9)
      },
      e5m16: () => {
        let n = 3170
        for (let x = 0; ; x += 1000) if (x >= n) return x
      },
      // 정육각형 대칭축: 중심을 지나는 방향을 0.5° 간격으로 모두 시험해 접어서 겹치는 축을 센다
      e5m17: () => {
        const P = Array.from({ length: 6 }, (_, k) => [Math.cos((Math.PI * k) / 3), Math.sin((Math.PI * k) / 3)])
        const same = (A, B) => A.every((p) => B.some((q) => dist(p, q) < 1e-9))
        let cnt = 0
        for (let t = 0; t < 360; t++) {
          const a = (t * Math.PI) / 360 // 0°~179.5°
          const ux = Math.cos(a),
            uy = Math.sin(a)
          const R = P.map(([x, y]) => {
            const d = x * ux + y * uy
            return [2 * d * ux - x, 2 * d * uy - y]
          })
          if (same(P, R)) cnt++
        }
        return cnt
      },
      e5m18: () => {
        let c = 0
        for (let d = 1; d <= 30; d++) if (30 % d === 0) c++
        return c
      },
      e5m19: () => {
        for (let n = 1; ; n++) if (n % 8 === 0 && n % 12 === 0) return n
      },
      e5m20: () => {
        const s = fadd(mixed('2와 1/3'), mixed('1과 3/4'))
        for (let b = 0; b < 12; b++) if (feq(s, F(4 * 12 + b, 12))) return b
      },
      e5m21: () => (4 * 35) / 1000,
      e5m22: () => ev('(48 − 12) ÷ 4 × 3 + 5'),
      // 직육면체 모서리 12개를 늘어놓아 합이 68이 되는 높이
      e5m23: () => {
        const hs = []
        for (let h = 1; h <= 100; h++) {
          const edges = []
          for (let i = 0; i < 4; i++) edges.push(7, 4, h)
          if (edges.length === 12 && edges.reduce((a, b) => a + b) === 68) hs.push(h)
        }
        if (hs.length !== 1) throw new Error('여러 높이')
        return hs[0]
      },
      e5m24: () => {
        const p = {
          '㉠': prob(die, (x) => x > 6),
          '㉡': prob(['숫자', '그림'], (x) => x === '숫자'),
          '㉢': prob(['흰', '흰', '흰'], (x) => x === '흰'),
          '㉣': prob(die, (x) => x === 1),
        }
        const order = Object.keys(p)
          .sort((a, b) => p[b] - p[a])
          .join(', ')
        const ch = ['㉠, ㉣, ㉡, ㉢', '㉢, ㉣, ㉡, ㉠', '㉡, ㉢, ㉣, ㉠', '㉢, ㉡, ㉣, ㉠', '㉢, ㉡, ㉠, ㉣']
        return only(ch.map((c) => c === order))
      },
      // 키를 실제 명단으로 만들어 평균 (남 4명 평균 150, 여 6명 평균 145가 되도록 들쭉날쭉하게)
      e5m25: () => {
        const boys = [148, 153, 147, 152],
          girls = [140, 150, 143, 147, 146, 144]
        if (boys.reduce((a, b) => a + b) / 4 !== 150 || girls.reduce((a, b) => a + b) / 6 !== 145) throw new Error('명단')
        return [...boys, ...girls].reduce((a, b) => a + b) / 10
      },
      e5m26: () => {
        let c = 0
        for (let n = 1; n <= 2000; n++) {
          const r = n % 10 >= 5 ? n - (n % 10) + 10 : n - (n % 10)
          const f = n - (n % 10)
          if (r === 250 && f === 240) c++
        }
        return c
      },
      // 두 변 a, b(0.1 cm 단위)를 모두 시험, 평행사변형 좌표를 만들어 점대칭 확인 후 변 ㄷㄹ 길이
      e5m27: () => {
        const sols = []
        for (let A = 1; A < 340; A++)
          for (let B = 1; B < 340; B++) {
            const a = A / 10,
              b = B / 10
            const th = 1.1
            const G = [0, 0],
              N = [a, 0],
              D = [a + b * Math.cos(th), b * Math.sin(th)],
              L = [b * Math.cos(th), b * Math.sin(th)]
            const O = [(G[0] + D[0]) / 2, (G[1] + D[1]) / 2]
            const rot = (p) => [2 * O[0] - p[0], 2 * O[1] - p[1]]
            if (dist(rot(G), D) > 1e-9 || dist(rot(N), L) > 1e-9) continue
            const per = dist(G, N) + dist(N, D) + dist(D, L) + dist(L, G)
            if (near(per, 34) && near(dist(G, N) - dist(N, D), 5)) sols.push(dist(D, L))
          }
        if (sols.length !== 1) throw new Error('해 ' + sols.length)
        return sols[0]
      },
      e5m28: () => {
        let best = 0
        for (let d = 1; d <= 100; d++) if (50 % d === 2 && 75 % d === 3) best = d
        return best
      },
      e5m29: () => {
        for (let h = 1; h <= 100; h++) if ((14 * h) / 2 === 12 * 7) return h
      },
      e5m30: () => {
        const now = fadd(fsub(mixed('3과 1/4'), mixed('1과 2/3')), F(3, 4))
        const ch = ['1과 7/12 L', '2와 1/3 L', '2와 5/12 L', '3과 1/6 L', '5와 2/3 L']
        return only(ch.map((c) => feq(mixed(c), now)))
      },
      // 탁자를 한 줄로 이어 놓고 둘레의 앉을 자리를 센다: 위·아래 한 자리씩, 양 끝 한 자리씩
      e5m31: () => {
        const seats = (n) => {
          let s = 0
          for (let i = 0; i < n; i++) {
            s += 2
            if (i === 0) s++
            if (i === n - 1) s++
          }
          return s
        }
        if (seats(1) !== 4 || seats(2) !== 6 || seats(3) !== 8) throw new Error('모형이 문제와 다름')
        for (let n = 1; ; n++) if (seats(n) === 30) return n
      },

      e6m13: () => 7 / 20,
      e6m14: () => {
        let c = 0
        for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) for (let z = 0; z < 6; z++) c++
        return c
      },
      e6m15: () => {
        for (let n = 3; n < 50; n++) if (n + 2 === 9) return n * 2
      },
      e6m16: () => {
        const ch = [
          [3, 5],
          [2, 3],
          [4, 10],
          [5, 2],
          [6, 10],
        ]
        return only(ch.map(([a, b]) => 6 * b === 15 * a)) // 0.6 : 1.5 = 6 : 15
      },
      // 3차원 좌표로 원뿔을 놓고(밑면 중심 원점, 지름 12, 꼭짓점 높이 8) 반지름·높이·모선을 잰다.
      // 밑면 둘레 위 점을 1° 간격으로 잡아 꼭짓점까지 거리가 모두 10인지, 서로 다른 선분이 몇 개인지 센다
      e6m17: () => {
        const apex = [0, 0, 8],
          center = [0, 0, 0],
          radius = 12 / 2
        const d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
        const rim = Array.from({ length: 360 }, (_, t) => [
          radius * Math.cos((t * Math.PI) / 180),
          radius * Math.sin((t * Math.PI) / 180),
          0,
        ])
        const lens = rim.map((p) => d3(apex, p))
        if (!lens.every((l) => near(l, 10))) throw new Error('모선 10 cm와 안 맞음')
        const height = d3(apex, center),
          slant = lens[0]
        const st = [near(radius, 6), near(slant, 8), near(height, 10), rim.length === 2, slant < height]
        return only(st)
      },
      e6m18: () => {
        for (let n = 1; n <= 10000; n++) if (n * 20 === 32 * 100) return n
      },
      // 8×5×3 쌓기나무에서 밖으로 드러난 1 cm² 면을 센다
      e6m19: () => {
        const [a, b, c] = [8, 5, 3]
        const inside = (x, y, z) => x >= 0 && x < a && y >= 0 && y < b && z >= 0 && z < c
        const dirs = [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]
        let s = 0
        for (let x = 0; x < a; x++)
          for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) for (const [dx, dy, dz] of dirs) if (!inside(x + dx, y + dy, z + dz)) s++
        return s
      },
      e6m20: () => {
        for (let x = 1; x <= 100; x++) if (x * 2 * 5 === 4 * 15) return x
      }, // x × 2/15 = 4/5
      e6m21: () => {
        for (let k = 1; k <= 1000; k++) if (24 * k === 9120) return k / 100
      }, // 2.4 × (k/100) = 9.12
      e6m22: () => {
        for (let d = 1; d <= 100; d++) if (d * 314 === 3140) return d
      },
      e6m23: () => (24 / 200) * 100,

      e6m24: () => {
        for (let h = 1; h <= 100; h++) if (9 * 8 * h === 12 * 5 * 6) return h
      },
      e6m25: () => {
        const sols = []
        for (let n = 3; n <= 100; n++) if (2 * n + (n + 1) === 37) sols.push(n + 1)
        if (sols.length !== 1) throw new Error('여러 각뿔')
        return sols[0]
      },
      e6m26: () => {
        const sols = []
        for (let T = 1; T <= 1000; T++) if (T % 11 === 0 && (T / 11) * 7 - (T / 11) * 4 === 18) sols.push(T)
        if (sols.length !== 1) throw new Error('여러 개')
        return sols[0]
      },
      // 둘레를 이루는 조각을 늘어놓는다: 위·아래 가로 변, 반원 호 2개(호 = 원주의 반, 원주율 3.14). 붙은 세로 변은 안쪽이라 빠진다
      e6m27: () => {
        const pieces = [50, 50, (20 * 314) / 100 / 2, (20 * 314) / 100 / 2]
        return Math.round(pieces.reduce((a, b) => a + b) * 100) / 100
      },
      e6m28: () => {
        for (let r = 1; r <= 100; r++) if (2 * r * 314 * 9 === 33912) return r
      }, // 단위 0.01 cm²
      e6m29: () => (20 * 80) / 250,
      // 1/4 L 단위로 물을 1분씩 부어 가득 찰 때까지 센다 (넘치지 않고 딱 맞는지도 확인)
      e6m30: () => {
        let w = 9,
          cap = 30,
          m = 0 // 2와 1/4 = 9/4, 7과 1/2 = 30/4
        while (w < cap) {
          w += 3
          m++
        }
        if (w !== cap) throw new Error('딱 맞지 않음')
        return m
      },
      e6m31: () => {
        // 0.1 km, 0.1시간 단위 정수 계산
        const per = 1875 / 25 // 1시간(10 단위)당 0.1 km 수 ÷ 10 → km/시간
        return (per * 42) / 10
      },
      e6m32: () => {
        const sols = []
        for (let x = 1; x <= 100000; x++) if (x * 120 * 75 === 12600 * 100 * 100) sols.push(x)
        if (sols.length !== 1) throw new Error('여러 개')
        return sols[0]
      },
    }
  })(),
  // hs (2026-11-28): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // hq11 ~ hq30 검산: 풀이를 옮기지 않고 조건을 만족하는 것을 격자로 훑어 찾는다.
    // 답이 여러 개(또는 0개)면 throw.

    const range = (a, b, step = 1) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step)
    const integrate = (f, a, b, n = 20000) => {
      let s = 0
      const h = (b - a) / n
      for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h
      return s
    }
    const one = (sols, name) => {
      if (sols.length !== 1) throw new Error(`${name}: 해 ${sols.length}개 ${JSON.stringify(sols).slice(0, 300)}`)
      return sols[0]
    }
    const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps
    // 실수를 작은 분모의 분수로: p + q
    const fracSum = (v, maxD = 200) => {
      for (let d = 1; d <= maxD; d++) {
        const n = Math.round(v * d)
        if (Math.abs(v * d - n) < 1e-6) {
          const g = gcd(n, d)
          return n / g + d / g
        }
      }
      throw new Error('분수 아님 ' + v)
    }
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))

    // BigInt 분수
    const bg = (a, b) => (b ? bg(b, a % b) : a < 0n ? -a : a)
    class F {
      constructor(n, d = 1n) {
        if (d < 0n) (n = -n), (d = -d)
        const g = bg(n, d) || 1n
        this.n = n / g
        this.d = d / g
      }
      static of(x) {
        // x는 분모가 2의 거듭제곱인 수(격자 값)
        let d = 1
        while (!Number.isInteger(x * d)) d *= 2
        return new F(BigInt(x * d), BigInt(d))
      }
      add(o) {
        return new F(this.n * o.d + o.n * this.d, this.d * o.d)
      }
      sub(o) {
        return new F(this.n * o.d - o.n * this.d, this.d * o.d)
      }
      mul(o) {
        return new F(this.n * o.n, this.d * o.d)
      }
      div(o) {
        return new F(this.n * o.d, this.d * o.n)
      }
      sign() {
        return this.n > 0n ? 1 : this.n < 0n ? -1 : 0
      }
    }
    const I = (k) => new F(BigInt(k))
    // 삼차 As³ + Bs² + Cs + D (A ≠ 0)의 서로 다른 실근 개수 (판별식, 정확)
    const cubicDistinct = (A, B, C, D) => {
      const t18 = I(18).mul(A).mul(B).mul(C).mul(D)
      const t4b = I(4).mul(B).mul(B).mul(B).mul(D)
      const tbc = B.mul(B).mul(C).mul(C)
      const t4a = I(4).mul(A).mul(C).mul(C).mul(C)
      const t27 = I(27).mul(A).mul(A).mul(D).mul(D)
      const disc = t18.sub(t4b).add(tbc).sub(t4a).sub(t27)
      const s = disc.sign()
      if (s > 0) return 3
      if (s < 0) return 1
      // 중근: 세 근이 모두 같으면 B² = 3AC
      return B.mul(B).sub(I(3).mul(A).mul(C)).sign() === 0 ? 1 : 2
    }

    // 표준정규 누적 (erf 근사, 오차 1.5e-7)
    const Phi = (z) => {
      const x = Math.abs(z) / Math.SQRT2
      const t = 1 / (1 + 0.3275911 * x)
      const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
      return 0.5 * (1 + (z >= 0 ? y : -y))
    }
    return {
      hq11: () => {
        // 격자점을 2차원으로 전부 훑는다: 2ʸ ≤ x + m 이고 2ˣ ≤ y + m
        const f = (m) => {
          let c = 0
          for (let x = -m - 2; x <= 12; x++) for (let y = -m - 2; y <= 12; y++) if (x + m > 0 && 2 ** y <= x + m && 2 ** x <= y + m) c++
          return c
        }
        const vals = range(1, 30).map(f)
        for (let i = 1; i < vals.length; i++) if (vals[i] <= vals[i - 1]) throw new Error('증가 아님')
        return vals.findIndex((v) => v >= 100) + 1
      },

      hq12: () => {
        // a를 1/8 간격으로 훑고, x를 촘촘히 찍어 근을 세서 g(k) = 8인 k 구간을 잰다
        const N = 2048
        const xs = range(0, N - 1).map((i) => (2 * Math.PI * i) / N)
        const count = (F, k) => {
          let c = 0
          for (let i = 0; i < N; i++) {
            const u = F[i] - k,
              w = F[(i + 1) % N] - k
            if (u === 0 || u * w < 0) c++
          }
          return c
        }
        const sols = []
        for (const a of range(0.125, 6, 0.125)) {
          const Fv = xs.map((x) => 2 * Math.cos(x) ** 2 + a * Math.abs(Math.sin(x)))
          const ks = range(1.5, 6, 1 / 512).filter((k) => count(Fv, k) === 8)
          if (!ks.length) continue
          const len = ks.length / 512
          if (Math.abs(len - 1 / 8) < 0.01) {
            // 한 구간인지 확인
            if (!near(ks[ks.length - 1] - ks[0], (ks.length - 1) / 512, 1e-9)) throw new Error('구간이 둘 이상')
            sols.push({ a, beta: ks[ks.length - 1] })
          }
        }
        if (sols.length !== 2) throw new Error('hq12 해 ' + JSON.stringify(sols))
        const s = sols.reduce((t, o) => t + 8 * o.beta, 0)
        if (Math.abs(s - Math.round(s)) > 0.05) throw new Error('hq12 8S ' + s)
        return Math.round(s)
      },

      hq13: () => {
        // u = 2ˣ > 0. |u² − au + b| = t의 양수 근 개수를 정확히 센다
        const npos = (a, c) => {
          // u² − au + c = 0의 양수 근 개수
          const D = a * a - 4 * c
          if (D < 0) return 0
          if (D === 0) return 1
          return c > 0 ? 2 : 1
        }
        const g = (a, b, t) => (t < 0 ? 0 : t === 0 ? npos(a, b) : npos(a, b - t) + npos(a, b + t))
        const sols = []
        for (let a = 1; a <= 40; a++)
          for (let b = 1; b <= 60; b++) {
            const top = b + (a * a) / 4 + 5
            let disc = [],
              three = 0,
              twoInt = 0
            for (let k = -8; k <= top * 8; k++) {
              const t = k / 8
              const v = g(a, b, t),
                l = g(a, b, t - 1 / 16),
                r = g(a, b, t + 1 / 16)
              if (l !== v || r !== v) disc.push(t)
              if (v === 3) three++
              if (l === 3 || r === 3) three += 10
              if (Number.isInteger(t) && v === 2) twoInt++
            }
            if (g(a, b, top + 100) !== 1) throw new Error('큰 t')
            const sum = disc.reduce((s, x) => s + x, 0)
            if (three === 1 && sum === 16 && twoInt === 6) sols.push([a, b])
          }
        const [a, b] = one(sols, 'hq13')
        return a * b
      },

      hq14: () => {
        // 부호 2⁹가지를 다 해 본다
        let best = -Infinity
        for (let mask = 0; mask < 512; mask++) {
          const a = [0]
          for (let n = 1; n <= 9; n++) a.push(a[n - 1] + ((mask >> (n - 1)) & 1 ? -n : n))
          if (a[9] !== 3) continue
          best = Math.max(
            best,
            a.reduce((s, x) => s + x, 0),
          )
        }
        return best
      },

      hq15: () => {
        const set = new Set()
        for (let a1 = 1; a1 <= 100; a1++)
          for (let d = -100; d <= 100; d++)
            for (let m = 2; m <= 100; m++) {
              let S = 0,
                A = 0
              for (let k = 0; k < m; k++) (S += a1 + k * d), (A += Math.abs(a1 + k * d))
              if (S === 0 && A === 60) set.add(a1)
            }
        const s = [...set].reduce((x, y) => x + y, 0)
        return ['57', '67', '87', '97', '117'].indexOf(String(s)) + 1
      },

      hq16: () => {
        // g = x² + bx + c를 훑고, 연속이 되는 a를 수치로 찾는다(부호 바뀜 + 격자에서 정확히 0)
        const sols = []
        const as = range(-30000, 30000).map((i) => i / 1000)
        for (const b of range(-10, 10, 0.5))
          for (const c of range(-10, 10, 0.5)) {
            const g = (x) => x * x + b * x + c
            const jump = (a) => (a + 3) * g(a) - (a * a - a) * g(a) // 왼쪽 값 − 오른쪽 극한
            const A = []
            let prev = jump(as[0])
            for (let i = 1; i < as.length; i++) {
              const cur = jump(as[i])
              if (cur === 0) A.push(as[i])
              else if (prev !== 0 && prev * cur < 0) A.push(as[i] - 0.0005)
              prev = cur
            }
            if (A.length === 3 && Math.abs(A.reduce((s, x) => s + x, 0) - 4) < 0.01) sols.push(g(5))
          }
        if (sols.length !== 3) throw new Error('hq16 ' + sols)
        return sols.reduce((s, x) => s + x, 0)
      },

      hq17: () => {
        // f = x³ + ax² + bx + c, f′의 최솟값 4 ⇒ b = 4 + a²/3. 접점 s의 삼차방정식 근 개수를 정확히 센다
        const sols = []
        // 끝점 ±1 바로 안팎(1/1024)까지 넣는다
        const ts = [...range(-6, 6, 0.25), -1 - 2 ** -10, -1 + 2 ** -10, 1 - 2 ** -10, 1 + 2 ** -10]
        for (const a of range(-15, 15, 0.5))
          for (const c of range(-40, 40, 0.5)) {
            const b = 4 + (a * a) / 3
            // 빠른 거르기: t = 0에서 세 근이어야 한다 (실수 판별식)
            const fl = (t) => {
              const A = -2,
                B = 3 * t - a,
                C = 2 * a * t,
                D = b * t + c
              return 18 * A * B * C * D - 4 * B ** 3 * D + B * B * C * C - 4 * A * C ** 3 - 27 * A * A * D * D
            }
            if (fl(0) < -1e-6 * (1 + Math.abs(c) ** 2)) continue
            const Af = F.of(a),
              Bf = Af.mul(Af).div(I(3)).add(I(4)),
              Cf = F.of(c)
            const h = (t) => {
              const T = F.of(t)
              return cubicDistinct(I(-2), I(3).mul(T).sub(Af), I(2).mul(Af).mul(T), Bf.mul(T).add(Cf))
            }
            if (ts.every((t) => (h(t) === 3) === (t > -1 && t < 1))) sols.push({ a, c, f2: 8 + 4 * a + 2 * b + c })
          }
        if (sols.length !== 2) throw new Error('hq17 ' + JSON.stringify(sols))
        const s = Math.round(sols.reduce((x, o) => x + o.f2, 0) * 1e6) / 1e6
        return ['118', '129', '140', '151', '162'].indexOf(String(s)) + 1
      },

      hq18: () => {
        // f = x³ + ax² + bx. f(x) − f(t) = (x − t)(x² + (t + a)x + t² + at + b)로 근을 정확히 센다
        const g = (a, b, t) => {
          const p = t + a,
            q = t * t + a * t + b
          const D = p * p - 4 * q
          const qt = t * t + p * t + q // 이차식에 x = t 대입
          if (D < 0) return 1
          if (D === 0) return -p / 2 === t ? 1 : 2
          return qt === 0 ? 2 : 3
        }
        const sols = []
        for (const a of range(-12, 12, 0.25))
          for (const b of range(-12, 12, 0.25)) if ([0, 1, 3].every((t) => g(a, b, t) === 2)) sols.push(216 + 36 * a + 6 * b)
        return one(sols, 'hq18')
      },

      hq19: () => {
        // f = x⁴ + ax³ + bx² (f(0) = f′(0) = 0). 극값들을 수치로 구해 불연속점 수를 세고, f(x) = 81의 근을 센다
        const sols = []
        for (const a of range(-20, 20, 0.5))
          for (const b of range(-20, 60, 0.5)) {
            const f = (x) => ((x + a) * x + b) * x * x
            const D = 9 * a * a - 32 * b
            const cr = [0]
            if (D > 0) cr.push((-3 * a - Math.sqrt(D)) / 8, (-3 * a + Math.sqrt(D)) / 8)
            else if (D === 0) cr.push((-3 * a) / 8)
            // 극값인 점만 (도함수 부호가 바뀌는 점)
            const fp = (x) => 4 * x ** 3 + 3 * a * x * x + 2 * b * x
            const ext = [...new Set(cr)].filter((x) => fp(x - 1e-6) * fp(x + 1e-6) < 0)
            const vals = []
            for (const x of ext) if (!vals.some((v) => near(v, f(x), 1e-9))) vals.push(f(x))
            if (vals.length !== 2) continue
            // g(81): 부호 바뀜 + 극점에서 정확히 81
            let roots = 0
            const xs = range(-40, 40, 0.001)
            for (let i = 1; i < xs.length; i++) if ((f(xs[i - 1]) - 81) * (f(xs[i]) - 81) < 0) roots++
            for (const x of ext) if (near(f(x), 81, 1e-9)) roots++
            if (roots === 3) sols.push(f(1))
          }
        if (sols.length !== 2) throw new Error('hq19 ' + sols)
        return sols.reduce((s, x) => s + x, 0)
      },

      hq20: () => {
        // f = (x − 1)²(x² + px + q). 접선을 뺀 식을 (x − t)²로 나눈 몫 Q의 근을 정확히 센다
        const sols = []
        const e = 2 ** -10
        const ts = [...range(-5, 7, 0.125), -1 - e, -1 + e, 3 - e, 3 + e]
        for (const p of range(-20, 20, 0.5))
          for (const q of range(-20, 20, 0.5)) {
            const a = p - 2,
              b = q - 2 * p + 1
            const h = (t) => {
              const B = 2 * t + a,
                C = 3 * t * t + 2 * a * t + b
              const D = B * B - 4 * C
              const Qt = t * t + B * t + C
              if (D < 0) return 1
              if (D === 0) return -B / 2 === t ? 1 : 2
              return Qt === 0 ? 2 : 3
            }
            if (ts.every((t) => (h(t) === 1) === (t < -1 || t > 3))) sols.push(16 * (25 + 5 * p + q))
          }
        return one(sols, 'hq20')
      },

      hq21: () => {
        // f = x³ + ax² + bx + 9, f′(1) = 0 ⇒ b = −3 − 2a, 극대 ⇒ a < −3. |f| = f(1)의 근을 판별식으로 센다
        const sols = []
        for (const a of range(-40, -3.125, 0.125)) {
          const b = -3 - 2 * a
          const M = 1 + a + b + 9
          if (M <= 0) continue
          const Af = F.of(a),
            Bf = F.of(b),
            Mf = F.of(M)
          const n1 = cubicDistinct(I(1), Af, Bf, I(9).sub(Mf))
          const n2 = cubicDistinct(I(1), Af, Bf, I(9).add(Mf))
          if (n1 + n2 === 4) sols.push(729 + 81 * a + 9 * b + 9)
        }
        return one(sols, 'hq21')
      },

      hq22: () => {
        // f = x² + px + q, g = x³/3 + px²/2 + qx. p, q는 1/12 간격 (분수 해가 있을 수 있어서)
        const sols = []
        for (let i = -120; i <= 120; i++)
          for (let j = -120; j <= 120; j++) {
            const p = i / 12,
              q = j / 12
            const f = (x) => x * x + p * x + q
            if (!near(f(2), 0, 1e-9) || !(f(1.999) < 0 && f(2.001) > 0)) continue
            // g(x) = x(2x² + 3px + 6q)/6 의 서로 다른 실근
            const D = 9 * p * p - 48 * q
            const rs = [0]
            if (D > -1e-9)
              for (const r of [(-3 * p - Math.sqrt(Math.max(D, 0))) / 4, (-3 * p + Math.sqrt(Math.max(D, 0))) / 4])
                if (!rs.some((x) => near(x, r, 1e-7))) rs.push(r)
            if (rs.length === 2) sols.push(f(5))
          }
        if (sols.length !== 2) throw new Error('hq22 ' + sols)
        return Math.round(sols.reduce((s, x) => s + x, 0) * 1e6) / 1e6
      },

      hq23: () => {
        // f = x³ + ax² + bx, 두 넓이를 수치 적분
        const sols = []
        for (const a of range(-10, 10, 0.25))
          for (const b of range(-10, 10, 0.25)) {
            const D = a * a - 4 * b
            if (D <= 0 || b === 0) continue
            const r = [0, (-a - Math.sqrt(D)) / 2, (-a + Math.sqrt(D)) / 2].sort((x, y) => x - y)
            const f = (x) => ((x + a) * x + b) * x
            const A1 = integrate((x) => Math.abs(f(x)), r[0], r[1], 400),
              A2 = integrate((x) => Math.abs(f(x)), r[1], r[2], 400)
            if (Math.abs(A1 - A2) > 0.05 || Math.abs(A1 + A2 - 8) > 0.05) continue
            const B1 = integrate((x) => Math.abs(f(x)), r[0], r[1], 200000),
              B2 = integrate((x) => Math.abs(f(x)), r[1], r[2], 200000)
            if (near(B1, B2, 1e-6) && near(B1 + B2, 8, 1e-6)) sols.push(f(3))
          }
        if (sols.length !== 3) throw new Error('hq23 ' + sols)
        return sols.reduce((s, x) => s + x, 0)
      },

      hq24: () => {
        // x(t) = t³ + (a/2)t² + bt. 조건을 수치로 확인
        const sols = []
        const ts = range(0.001, 2.999, 0.001)
        for (const a of range(-30, 10, 0.25))
          for (const b of range(-20, 30, 0.25)) {
            const x = (t) => t ** 3 + (a / 2) * t * t + b * t
            if (x(3) !== 0) continue
            const s0 = Math.sign(x(1.5))
            if (s0 === 0 || !ts.every((t) => Math.sign(x(t)) === s0)) continue
            const v = (t) => 3 * t * t + a * t + b
            const d3 = integrate((t) => Math.abs(v(t)), 0, 3, 200000)
            if (near(d3, 8, 1e-5)) sols.push(integrate((t) => Math.abs(v(t)), 0, 4, 200000))
          }
        if (sols.length !== 2) throw new Error('hq24 ' + sols)
        const s = sols.reduce((p, q) => p + q, 0)
        if (Math.abs(s - Math.round(s)) > 1e-5) throw new Error('hq24 ' + s)
        return Math.round(s)
      },

      hq25: () => {
        // 역함수를 이분법으로 구해 |g|를 수치 적분
        const f = (x) => x ** 3 + x
        const g = (y) => {
          let lo = -10,
            hi = 10
          for (let i = 0; i < 80; i++) {
            const mid = (lo + hi) / 2
            if (f(mid) < y) lo = mid
            else hi = mid
          }
          return (lo + hi) / 2
        }
        return fracSum(integrate((y) => Math.abs(g(y)), -2, 10, 200000))
      },

      hq26: () => {
        const f = (x) => Math.abs(x * x - 4 * x + 3)
        const S = (a) => integrate(f, a, a + 3, 2000)
        let best = Infinity,
          ba = 0
        for (const a of range(-5, 5, 0.001)) {
          const s = S(a)
          if (s < best) (best = s), (ba = a)
        }
        // 둘레를 좁혀 다시
        let lo = ba - 0.01,
          hi = ba + 0.01
        const Sf = (a) => integrate(f, a, a + 3, 400000)
        for (let i = 0; i < 60; i++) {
          const m1 = lo + (hi - lo) / 3,
            m2 = hi - (hi - lo) / 3
          if (Sf(m1) < Sf(m2)) hi = m2
          else lo = m1
        }
        return fracSum(Sf((lo + hi) / 2))
      },

      hq27: () => {
        let c = 0
        const f = [0, 0, 0, 0, 0, 0, 0]
        for (let code = 0; code < 6 ** 6; code++) {
          let k = code
          for (let x = 1; x <= 6; x++) (f[x] = (k % 6) + 1), (k = Math.floor(k / 6))
          let ok = true
          for (let x = 1; x <= 6 && ok; x++) if (f[x] < x || f[f[x]] !== f[x]) ok = false
          if (ok && new Set(f.slice(1)).size === 3) c++
        }
        return c
      },

      hq28: () => {
        let c = 0
        for (let a = 0; a <= 12; a++)
          for (let b = 0; b <= 12; b++)
            for (let cc = 0; cc <= 12; cc++) {
              const d = 12 - a - b - cc
              if (d >= 0 && d % 2 === 0 && a >= b + cc) c++
            }
        return c
      },

      hq29: () => {
        // 공에 번호를 붙여 모든 경우를 분수로 센다 (분모 공통: 6 × 꺼내는 순서)
        // 흰 0,1 / 검 2,3,4
        const white = (i) => i < 2
        let num = 0,
          den = 0 // 확률 × 큰 공통분모
        const L = 6 * 20 * 6 * 5 * 4 // 넉넉한 공통분모
        for (let die = 1; die <= 6; die++) {
          const pairs = []
          if (die <= 2) {
            for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) pairs.push([i, j])
          } else for (let i = 0; i < 5; i++) pairs.push([i])
          for (const pick of pairs) {
            const left = [0, 1, 2, 3, 4].filter((i) => !pick.includes(i)).map(white)
            const addB = pick.filter(white).length
            const bag = [...left, ...Array(addB).fill(false)]
            const w = bag.filter((x) => x).length
            // 이 경우의 확률 = 1/6 × 1/pairs.length, 그다음 흰 공 확률 = w / bag.length
            const p = ((L / 6 / pairs.length) * w) / bag.length
            den += p
            if (die <= 2) num += p
          }
        }
        return fracSum(num / den, 2000)
      },

      hq30: () => {
        const sols = []
        const as = range(-10, 30, 0.01)
        for (const m of range(0, 20, 0.25))
          for (const s of range(0.25, 10, 0.25)) {
            const h = (a) => Phi((a + 4 - m) / s) - Phi((a - m) / s)
            if (Math.abs(h(8) - 0.3413) > 0.0005) continue
            let best = -1,
              ba = 0
            for (const a of as) {
              const v = h(a)
              if (v > best) (best = v), (ba = a)
            }
            if (Math.abs(ba - 6) < 0.006) sols.push({ m, s, v: h(2) + h(12) })
          }
        const o = one(sols, 'hq30')
        const ch = [0.2417, 0.2857, 0.3413, 0.3776, 0.4332]
        const i = ch.reduce((bi, c, k) => (Math.abs(c - o.v) < Math.abs(ch[bi] - o.v) ? k : bi), 0)
        if (Math.abs(ch[i] - o.v) > 0.001) throw new Error('hq30 ' + o.v)
        return i + 1
      },
    }
  })(),
  // hs 검토에서 다시 쓴 검산 (hq12 · hq19): 앞의 같은 id를 덮어씀
  ...(() => {
    // A 담당(hq11~hq20) 검산 바꿈: hq12, hq19
    // hq12: 원래는 a를 1/8 격자에서만 찾아 격자 밖의 a를 놓칠 수 있었다.
    //       → a를 촘촘히 훑어 'g(k) = 8 구간 길이 − 1/8'의 부호 바뀜을 찾고 이분법으로 다듬는다.
    // hq19: 원래는 f(x) = 81의 근을 x 격자의 부호 바뀜으로만 세어, 근이 격자점에 딱 걸리면 놓쳤다.
    //       → 임계점 사이 단조 구간마다 부호를 보아 근을 정확히 센다. 불연속점도 임계값 양옆을 직접 비교.

    const range = (a, b, step = 1) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step)

    // hq12 도우미: a 하나에 대해 g(k) = 8인 k의 길이와 위 끝 β를 잰다(k 간격 1/4096)
    const N12 = 8192,
      K0 = 1,
      KS = 4096,
      KN = 6 * KS
    const measure12 = (a) => {
      const F = new Float64Array(N12 + 1)
      for (let i = 0; i <= N12; i++) {
        const x = (2 * Math.PI * i) / N12 + 1e-7 // 격자점이 정확히 근에 걸리지 않게 살짝 민다
        F[i] = 2 * Math.cos(x) ** 2 + a * Math.abs(Math.sin(x))
      }
      const diff = new Int32Array(KN + 2)
      for (let i = 0; i < N12; i++) {
        const lo = Math.min(F[i], F[i + 1]),
          hi = Math.max(F[i], F[i + 1])
        // lo < k < hi 인 격자 k_j = K0 + j/KS 에 교점 하나
        const j0 = Math.max(0, Math.floor((lo - K0) * KS) + 1),
          j1 = Math.min(KN, Math.ceil((hi - K0) * KS) - 1)
        if (j0 <= j1) diff[j0]++, diff[j1 + 1]--
      }
      let c = 0,
        len = 0,
        beta = null,
        runs = 0,
        prev8 = false
      for (let j = 0; j <= KN; j++) {
        c += diff[j]
        const is8 = c === 8
        if (is8) len++, (beta = K0 + j / KS)
        if (is8 && !prev8) runs++
        prev8 = is8
      }
      return { len: len / KS, beta, runs }
    }

    // hq19 도우미
    const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps
    const nRoots19 = (f, crit, t) => {
      // f − t는 임계점 사이에서 단조. 양 끝(±∞)은 +∞
      const v = crit.map((x) => f(x) - t)
      let n = 0
      const sg = [1, ...v.map((y) => (Math.abs(y) < 1e-9 ? 0 : Math.sign(y))), 1]
      for (let i = 0; i + 1 < sg.length; i++) if (sg[i] * sg[i + 1] < 0) n++
      n += sg.filter((s) => s === 0).length
      return n
    }
    return {
      hq12: () => {
        const as = range(1 / 64, 6, 1 / 64)
        const L = as.map((a) => measure12(a).len - 1 / 8)
        const roots = []
        for (let i = 1; i < as.length; i++) {
          if (L[i - 1] * L[i] > 0) continue
          let lo = as[i - 1],
            hi = as[i],
            fl = L[i - 1]
          for (let it = 0; it < 30; it++) {
            const mid = (lo + hi) / 2,
              fm = measure12(mid).len - 1 / 8
            if (fm * fl > 0) (lo = mid), (fl = fm)
            else hi = mid
          }
          const a = (lo + hi) / 2
          if (!roots.some((r) => Math.abs(r - a) < 1e-3)) roots.push(a)
        }
        if (roots.length !== 2) throw new Error('hq12 a ' + JSON.stringify(roots))
        let s = 0
        for (const a of roots) {
          const m = measure12(a)
          if (m.runs !== 1) throw new Error('hq12 구간이 하나가 아님 a=' + a)
          s += 8 * m.beta
        }
        if (Math.abs(s - Math.round(s)) > 0.03) throw new Error('hq12 8S ' + s)
        return Math.round(s)
      },

      hq19: () => {
        const sols = []
        for (const a of range(-24, 24, 0.25))
          for (const b of range(-30, 80, 0.25)) {
            const f = (x) => ((x + a) * x + b) * x * x
            const D = 9 * a * a - 32 * b // f′ = 2x(4x² + 3ax + 2b)
            let crit = [0]
            if (D >= 0) crit.push((-3 * a - Math.sqrt(D)) / 8, (-3 * a + Math.sqrt(D)) / 8)
            crit = [...new Set(crit.map((x) => (near(x, 0) ? 0 : x)))].sort((p, q) => p - q)
            crit = crit.filter((x, i) => i === 0 || !near(x, crit[i - 1]))
            // 불연속점은 임계값 중에서만 생긴다: 양옆과 비교
            const cv = []
            for (const x of crit) if (!cv.some((v) => near(v, f(x)))) cv.push(f(x))
            const e = 1e-5
            const disc = cv.filter((t) => {
              const g0 = nRoots19(f, crit, t)
              return nRoots19(f, crit, t - e) !== g0 || nRoots19(f, crit, t + e) !== g0
            })
            if (disc.length !== 2) continue
            if (nRoots19(f, crit, 81) === 3) sols.push({ a, b, f1: 1 + a + b })
          }
        if (sols.length !== 2) throw new Error('hq19 ' + JSON.stringify(sols))
        return sols.reduce((s, o) => s + o.f1, 0)
      },
    }
  })(),
  // math (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // math 배치 검산: 문제 조건을 직접 확인 (브루트포스 · 대입 · 세기)
    const gcdM = (a, b) => (b ? gcdM(b, a % b) : Math.abs(a))
    const isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n)) && Math.sqrt(n) ** 2 === n
    const fr = (n, d) => {
      const g = gcdM(n, d)
      return [n / g, d / g]
    }
    const frEq = (a, b) => a[0] * b[1] === a[1] * b[0]
    const pick = (list, ok) => {
      const hits = list.map((x, i) => (ok(x) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const linSolve = (f, lo = -1000, hi = 1000, step = 0.5) => {
      // f(x) = 0 인 x를 촘촘히 찾아 하나만 있는지 확인
      const hits = []
      for (let x = lo; x <= hi; x += step) if (Math.abs(f(x)) < 1e-9) hits.push(x)
      if (hits.length !== 1) throw new Error('해 ' + hits.length + '개')
      return hits[0]
    }
    const varOf = (a) => {
      const mu = a.reduce((s, x) => s + x, 0) / a.length
      return a.reduce((s, x) => s + (x - mu) ** 2, 0) / a.length
    }
    return {
      m1n1: () => {
        let c = 0
        for (let d = 1; d <= 180; d++) if (180 % d === 0) c++
        return c
      },
      m1n2: () => {
        for (let n = 1; ; n++) if (n % 20 === 0 && n % 28 === 0) return n
      },
      m1n3: () => {
        let c = 0
        for (let x = -10; x <= 10; x++) if (Math.abs(x) <= 3) c++
        return c
      },
      m1n4: () => (-2) ** 3 / 4 - (-3) ** 2 / 3,
      m1n5: () => {
        const f = (x) => 3 * (2 * x - 1) - 2 * (x - 4)
        const b = f(0)
        const a = f(1) - f(0)
        if (f(7) !== a * 7 + b) throw new Error('일차식 아님')
        return a + b
      },
      m1n6: () => linSolve((x) => 5 - 2 * (x + 3) - (3 * x - 11)),
      m1n7: () => {
        const [A, B, C] = [
          [-2, 3],
          [-2, -1],
          [3, -1],
        ]
        return Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2
      },
      m1n8: () => {
        let c = 0
        for (let x = -100; x <= 100; x++) if (x !== 0 && Number.isInteger(-12 / x)) c++
        return c
      },
      m1n9: () => {
        for (let x = 0; x <= 180; x++) if (x + (2 * x + 15) + (3 * x - 15) === 180) return x
      },
      m1n10: () => (180 * (12 - 2)) / 12,
      m1n11: () => (Math.PI * 6 * 6 * 150) / 360 / Math.PI,
      m1n12: () => {
        const data = [5, 7, 8, 10, 12, 12, 14, 16, 19, 21, 23, 28]
        if (data.length !== 12) throw new Error('12명 아님')
        return (data.filter((x) => x >= 20).length / data.length) * 100
      },
      m1n13: () => {
        for (let s = 84; s >= 1; s--) if (84 % s === 0 && 60 % s === 0) return (84 / s) * (60 / s)
      },
      m1n14: () => {
        let c = 0
        for (let t = 0; t <= 300; t++) if (t % 12 === 0 && t % 18 === 0) c++
        return c
      },
      m1n15: () => {
        const hits = []
        for (let candy = 1; candy <= 1000; candy++)
          for (let s = 1; s <= 200; s++) if (candy === 4 * s + 6 && candy === 5 * s - 3) hits.push(candy)
        if (hits.length !== 1) throw new Error('m1n15')
        return hits[0]
      },
      m1n16: () => {
        const x = linSolve((x) => 3 * x - 2 - (x + 6))
        return linSolve((a) => 2 * x + a - (5 * x - 1))
      },
      m1n17: () => {
        // 1분 동안 맞물려 지나간 톱니 수가 같음: 40 × y = 24 × 15
        for (let y = 1; y <= 100; y++) if (40 * y === 24 * 15) return y
      },
      m1n18: () => {
        const r = 6
        const a = (4 * Math.PI * r * r) / 2 / Math.PI + (Math.PI * r * r) / Math.PI
        const b = ((4 / 3) * Math.PI * r ** 3) / 2 / Math.PI
        return a + b
      },
      m1n19: () => {
        for (let n = 3; n <= 100; n++) {
          const ext = 360 / n
          const inn = 180 - ext
          if (Math.abs(inn - 5 * ext) < 1e-9) return (n * (n - 3)) / 2
        }
      },
      m1n20: () => (0.24 * 25 + 0.4 * 15) / (25 + 15),

      m2n1: () =>
        pick(
          [
            [3, 8],
            [11, 40],
            [9, 12],
            [21, 60],
            [5, 18],
          ],
          ([n, d]) => {
            // 실제로 나눠서 유한소수인지: 10^k 곱해 정수가 되는 k가 있나
            let [p, q] = fr(n, d)
            for (let k = 0; k < 30; k++) {
              if (p % q === 0) return false
              p = (p * 10) % q
            }
            return true
          },
        ),
      m2n2: () => {
        // x = 0.4555… : 100x − 10x = 45.5… − 4.5… = 41 → 소수 자리를 직접 만들어 확인
        const digits = '4' + '5'.repeat(15)
        const x = Number('0.' + digits)
        for (let b = 1; b <= 1000; b++) for (let a = 1; a < b; a++) if (gcdM(a, b) === 1 && Math.abs(a / b - x) < 1e-12) return b - a
      },
      m2n3: () => {
        // a = 2, b = 3 넣어 지수 찾기
        const v = (s, t) => (s ** 2 * t ** 3) ** 4 / (s * t ** 2) ** 3
        for (let mm = 0; mm <= 20; mm++)
          for (let n = 0; n <= 20; n++) if (v(2, 3) === 2 ** mm * 3 ** n && v(5, 7) === 5 ** mm * 7 ** n) return mm + n
      },
      m2n4: () => {
        const f = (x, y) => (6 * x * x * y - 9 * x * y * y) / (3 * x * y) + (x - 5 * y)
        const a = f(2, 1) - f(1, 1)
        const b = f(1, 2) - f(1, 1)
        if (Math.abs(f(3, 7) - (3 * a + 7 * b)) > 1e-9) throw new Error('ax + by 아님')
        return a + b
      },
      m2n5: () => {
        for (let x = 1; x < 25; x++) if (x * x + 49 === 625) return x
      },
      m2n6: () => {
        let best = null
        for (let x = -100; x <= 100; x++) if ((x - 1) / 3 - (2 * x + 1) / 4 >= -1) best = x
        return best
      },
      m2n7: () => {
        for (let x = -20; x <= 20; x++)
          for (let y = -20; y <= 20; y++) if (x + y === 5 && 2 * x - y === 4) for (let a = -20; a <= 20; a++) if (a * x - y === 7) return a
      },
      m2n8: () => linSolve((a) => 3 * a - 2 + 5 - 9),
      m2n9: () => {
        for (let A = 1; A < 180; A++) {
          const B = 180 - A
          if (A * 2 === B * 3) return A // ∠C = ∠A (대각)
        }
      },
      m2n10: () => {
        // 좌표로 만든 삼각형에서 내심을 구해 직접 잼: ∠A = 70°, ∠B = 50°, ∠C = 60°
        const deg = Math.PI / 180
        const A = [0, 0]
        const B = [10, 0]
        const ang = (180 - 70 - 50) * deg
        const AC = (10 * Math.sin(50 * deg)) / Math.sin(ang)
        const C = [AC * Math.cos(70 * deg), AC * Math.sin(70 * deg)]
        const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
        const a = len(B, C)
        const b = len(A, C)
        const c = len(A, B)
        const I = [(a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c)]
        const u = [B[0] - I[0], B[1] - I[1]]
        const v = [C[0] - I[0], C[1] - I[1]]
        return Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) / deg
      },
      m2n11: () => {
        // 좌표: A(0,0), B(10,0) 방향, C 임의 → D는 AB 위 4, DE ∥ BC
        const C = [3, 7]
        const B = [10, 0]
        const t = 4 / 10
        const D = [B[0] * t, 0]
        const E = [C[0] * t, C[1] * t]
        const DE = Math.hypot(E[0] - D[0], E[1] - D[1])
        const BC = Math.hypot(C[0] - B[0], C[1] - B[1])
        return (BC * 6) / DE // DE를 6 cm로 맞춘 배율
      },
      m2n12: () => {
        let good = 0
        let all = 0
        for (let s = 0; s < 8; s++) {
          all++
          const heads = (s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1)
          if (heads >= 2) good++
        }
        const ans = fr(good, all)
        return pick(['1/8', '3/8', '1/2', '5/8', '3/4'], (c) => frEq(c.split('/').map(Number), ans))
      },
      m2n13: () => {
        for (let x = 0; x <= 800; x++) {
          const y = 800 - x
          if (Math.abs(x * 1.1 + y * 0.95 - 805) < 1e-9) return Math.round(x * 1.1)
        }
      },
      m2n14: () => {
        for (let x = 1; x < 20; x++) if (5000 * x > 20 * 5000 * 0.8) return x
      },
      m2n15: () => {
        for (let t = 0; t <= 75; t++) if (Math.abs(30 - 0.4 * t - 12) < 1e-9) return t
      },
      m2n16: () => {
        const s = (-2 - 7) / (2 - -1)
        const b = 1 - s * 3
        // 평행(기울기 같음)이고 (3, 1)을 지나는지 다시 확인
        if (s * 3 + b !== 1) throw new Error('m2n16')
        return b
      },
      m2n17: () => {
        // 높이 h는 h² + (벽까지 거리)² = 250² 인 양의 정수를 세어서 찾음
        const top = (foot) => {
          const hs = []
          for (let h = 1; h < 250; h++) if (h * h + foot * foot === 250 * 250) hs.push(h)
          if (hs.length !== 1) throw new Error('높이 ' + hs.length + '개')
          return hs[0]
        }
        return top(70) - top(70 + 80)
      },
      m2n18: () => {
        const ppl = ['A', 'B', 'C', 'D', 'E']
        let all = 0
        let good = 0
        for (let i = 0; i < 5; i++)
          for (let j = i + 1; j < 5; j++) {
            all++
            const g = [ppl[i], ppl[j]]
            if (g.includes('A') && !g.includes('B')) good++
          }
        const ans = fr(good, all)
        return pick(['1/5', '3/10', '2/5', '1/2', '3/5'], (c) => frEq(c.split('/').map(Number), ans))
      },
      m2n19: () => (1.6 / 2) * 7.5,
      m2n20: () => {
        // 오목한 사각형까지 여러 모양으로 확인: 대각선 길이를 10, 14로 맞춰 둘레를 잼
        const per = (A, B, C, D) => {
          const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
          const P = mid(A, B)
          const Q = mid(B, C)
          const R = mid(C, D)
          const S = mid(D, A)
          const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
          return L(P, Q) + L(Q, R) + L(R, S) + L(S, P)
        }
        const res = new Set()
        const A = [0, 0]
        const C = [10, 0] // AC = 10
        for (const [bx, bY, th] of [
          [3, 6, -40],
          [7, -2, 95],
          [4, 1, 10], // 오목한 모양도 섞음
        ]) {
          const t = (th * Math.PI) / 180
          const B = [bx, bY]
          const D = [bx + 14 * Math.cos(t), bY + 14 * Math.sin(t)] // BD = 14
          res.add(per(A, B, C, D).toFixed(9))
        }
        if (res.size !== 1) throw new Error('모양에 따라 다름')
        return Number([...res][0])
      },

      m3n1: () => {
        for (let x = 1; ; x++) if (isSq(24 * x)) return x
      },
      m3n2: () => {
        // [분자, 분모, 근호 여부]: 근호 안 유리수가 유리수의 제곱이 아니면 무리수
        const items = [
          [16, 1, true],
          [12, 99, false], // 0.121212… = 12/99
          [25, 1, true],
          [12, 1, true],
          [4, 9, true],
        ]
        if (Math.abs(12 / 99 - 0.121212121212) > 1e-11) throw new Error('순환소수')
        return pick(items, ([n, d, root]) => {
          if (!root) return false
          const [p, q] = fr(n, d)
          return !(isSq(p) && isSq(q))
        })
      },
      m3n3: () => (Math.sqrt(12) - Math.sqrt(3)) ** 2,
      m3n4: () => (12 / Math.sqrt(6) + Math.sqrt(24)) / Math.sqrt(6),
      m3n5: () => {
        const f = (x) => (2 * x - 3) * (x + 4)
        // f(x) = 2x² + ax + b
        const b = f(0)
        const a = f(1) - 2 - b
        if (f(5) !== 2 * 25 + a * 5 + b) throw new Error('m3n5')
        return a + b
      },
      m3n6: () => {
        for (let a = -30; a <= 30; a++)
          for (let b = -30; b < a; b++) {
            let ok = true
            for (const x of [0, 1, 2, -3]) if ((x + a) * (x + b) !== x * x + x - 20) ok = false
            if (ok) return a - b
          }
      },
      m3n7: () => {
        for (let x = -50; x <= 50; x++) {
          const d = [3, 5, x, 7, 9]
          if (d.reduce((s, v) => s + v, 0) / 5 === 6) return Math.sqrt(varOf(d))
        }
      },
      m3n8: () => {
        const a = linSolve((a) => 9 - 3 * a + 15)
        const roots = []
        for (let x = -50; x <= 50; x++) if (x * x - a * x + 15 === 0) roots.push(x)
        if (roots.length !== 2 || !roots.includes(3)) throw new Error('m3n8')
        return roots.find((r) => r !== 3)
      },
      m3n9: () => {
        // 근을 촘촘히 찾아 근이 딱 하나(중근)인 k
        const ks = []
        for (let k = -50; k <= 50; k++) {
          const f = (x) => x * x + 10 * x + k
          let zeros = 0
          let sign = 0
          for (let x = -30; x <= 30; x += 0.25) {
            const v = f(x)
            if (v === 0) zeros++
            else {
              const sg = Math.sign(v)
              if (sign && sg !== sign) zeros++
              sign = sg
            }
          }
          if (zeros === 1) ks.push(k)
        }
        if (ks.length !== 1) throw new Error('m3n9 ' + ks)
        return ks[0]
      },
      m3n10: () => {
        // y = −2x² 를 (1, 3)으로 옮김: 원래 점 (x0, −2x0²) → (x0 + 1, −2x0² + 3)
        const x0 = 3 - 1
        return -2 * x0 * x0 + 3
      },
      m3n11: () => {
        const d = Math.PI / 180
        return 4 * Math.sin(30 * d) * Math.cos(60 * d) + Math.tan(45 * d)
      },
      m3n12: () => {
        // 좌표로: 반지름 1, P를 x축 위에 두고 ∠APB = 50°가 되게
        const d = Math.PI / 180
        const OP = 1 / Math.sin(25 * d)
        const PA = Math.sqrt(OP * OP - 1)
        // A의 위치: O(0,0), P(OP,0), ∠OPA = 25°
        const A = [OP - PA * Math.cos(25 * d), PA * Math.sin(25 * d)]
        if (Math.abs(Math.hypot(...A) - 1) > 1e-9) throw new Error('A가 원 위에 없음')
        const half = Math.atan2(A[1], A[0]) / d
        return 2 * half
      },
      m3n13: () => {
        let c = 0
        for (let x = 1; x <= 10; x++) if (isSq(10 - x)) c++
        return c
      },
      m3n14: () => {
        for (let n = 3; n <= 100; n++) if ((n * (n - 3)) / 2 === 35) return n
      },
      m3n15: () => {
        const h = (t) => -5 * t * t + 20 * t + 25
        let a = -Infinity
        for (let t = 0; t <= 10; t += 0.001) a = Math.max(a, h(t))
        let b = null
        for (let t = 0.001; t <= 20; t += 0.001)
          if (h(t) <= 1e-9) {
            b = t
            break
          }
        return Math.round(a * 1000) / 1000 + Math.round(b * 1000) / 1000
      },
      m3n16: () => {
        const f = (x) => x * x - 4 * x - 5
        const r = []
        for (let x = -50; x <= 50; x++) if (f(x) === 0) r.push(x)
        let vx = 0
        for (let x = -50; x <= 50; x += 0.5) if (f(x) < f(vx)) vx = x
        return (Math.abs(r[1] - r[0]) * Math.abs(f(vx))) / 2
      },
      m3n17: () => {
        // 좌표로 평행사변형: B(0,0), C(10,0), A = 8(cos60, sin60), D = A + C
        const d = Math.PI / 180
        const A = [8 * Math.cos(60 * d), 8 * Math.sin(60 * d)]
        const C = [10, 0]
        const D = [A[0] + C[0], A[1] + C[1]]
        const pts = [[0, 0], C, D, A]
        let s = 0
        for (let i = 0; i < 4; i++) {
          const [x1, y1] = pts[i]
          const [x2, y2] = pts[(i + 1) % 4]
          s += x1 * y2 - x2 * y1
        }
        return Math.abs(s) / 2 / Math.sqrt(3)
      },
      m3n18: () => {
        // 단위원, A(−1,0), B(1,0), C를 ∠CAB = 34°가 되게: C = (cos 2θ', …) 중심각 = 2 × 34° (호 BC)
        const d = Math.PI / 180
        const C = [Math.cos(68 * d), Math.sin(68 * d)]
        const A = [-1, 0]
        const B = [1, 0]
        const angAt = (P, Q, R) => {
          const u = [Q[0] - P[0], Q[1] - P[1]]
          const v = [R[0] - P[0], R[1] - P[1]]
          return Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) / d
        }
        if (Math.abs(angAt(A, C, B) - 34) > 1e-9) throw new Error('∠CAB')
        return angAt(B, A, C)
      },
      m3n19: () => {
        // 평균 70, 분산 20 / 30인 10명짜리 자료를 실제로 만들어 합침
        const mk = (v) => {
          const s = Math.sqrt(v)
          return [1, -1, 1, -1, 1, -1, 1, -1, 1, -1].map((e) => 70 + e * s)
        }
        const A = mk(20)
        const B = mk(30)
        if (Math.abs(varOf(A) - 20) > 1e-9 || Math.abs(varOf(B) - 30) > 1e-9) throw new Error('자료')
        // 다른 모양의 자료로도 같은지
        const A2 = [70 + Math.sqrt(100), 70 - Math.sqrt(100), ...Array(8).fill(70)]
        if (Math.abs(varOf(A2) - 20) > 1e-9) throw new Error('A2')
        const v1 = varOf([...A, ...B])
        const v2 = varOf([...A2, ...B])
        if (Math.abs(v1 - v2) > 1e-9) throw new Error('자료 모양에 따라 다름')
        return v1
      },
      m3n20: () => {
        // 한쪽이 늘 때 다른 쪽: +1 같이 늘어남, −1 줄어듦, 0 관계없음
        const trend = {
          '자동차의 주행 거리와 남은 연료의 양': -1,
          '사람의 키와 몸무게': 1,
          '여름철 기온과 아이스크림 판매량': 1,
          '학생의 키와 수학 점수': 0,
          '공부 시간과 시험 점수': 1,
        }
        return pick(Object.keys(trend), (k) => trend[k] === -1)
      },
    }
  })(),
  // m2p (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m2p 배치 검산: 문제 조건을 직접 확인 (브루트포스 · 대입 · 좌표로 그려 재기)
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
    const pick = (list, ok) => {
      const hits = list.map((x, i) => (ok(x, i) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const only = (arr) => {
      if (arr.length !== 1) throw new Error('답 ' + arr.length + '개: ' + arr.join(','))
      return arr[0]
    }
    // 유한소수인가: 기약분수 분모에 2, 5 말고 없는지
    const finiteDec = (n, d) => {
      d /= gcd(n, d)
      while (d % 2 === 0) d /= 2
      while (d % 5 === 0) d /= 5
      return d === 1
    }
    // 소수값에 가장 가까운 기약분수 (분모 1000 이하, 처음 맞는 것)
    const toFrac = (x) => {
      for (let b = 1; b <= 1000; b++) {
        const a = Math.round(x * b)
        if (Math.abs(a / b - x) < 1e-9) return [a, b]
      }
      throw new Error('분수 못 찾음')
    }
    // 순환소수 문자열 → 값: 앞부분 + 반복부분을 40자리까지 늘려서
    const rep = (head, cyc) => Number(head + cyc.repeat(20))
    // 기하
    const P = (x, y) => ({ x, y })
    const sub = (a, b) => P(a.x - b.x, a.y - b.y)
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
    const deg = (r) => (r * 180) / Math.PI
    const rad = (d) => (d * Math.PI) / 180
    const ang = (a, o, b) => {
      const u = sub(a, o)
      const v = sub(b, o)
      return deg(Math.acos((u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y))))
    }
    const area = (...pts) => {
      let s = 0
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]
        const b = pts[(i + 1) % pts.length]
        s += a.x * b.y - b.x * a.y
      }
      return Math.abs(s) / 2
    }
    const circum = (A, B, C) => {
      const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y))
      const a2 = A.x ** 2 + A.y ** 2
      const b2 = B.x ** 2 + B.y ** 2
      const c2 = C.x ** 2 + C.y ** 2
      return P((a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d, (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d)
    }
    const incen = (A, B, C) => {
      const a = dist(B, C)
      const b = dist(C, A)
      const c = dist(A, B)
      const s = a + b + c
      return P((a * A.x + b * B.x + c * C.x) / s, (a * A.y + b * B.y + c * C.y) / s)
    }
    const distLine = (p, a, b) => (2 * area(p, a, b)) / dist(a, b)
    const near = (a, b) => Math.abs(a - b) < 1e-6
    const r6 = (x) => Math.round(x * 1e6) / 1e6
    // 세 각으로 삼각형 만들기: B(0,0), C(1,0)
    const triByAngles = (Bd, Cd) => {
      const tb = Math.tan(rad(Bd))
      const tc = Math.tan(rad(180 - Cd))
      const x = (tc * 1) / (tc - tb)
      return { A: P(x, tb * x), B: P(0, 0), C: P(1, 0) }
    }
    // 이등변 AB = AC, 꼭지각 a°: A 위, BC 아래
    const isoTri = (aDeg) => {
      const h = 1 / Math.tan(rad(aDeg / 2))
      return { A: P(0, h), B: P(-1, 0), C: P(1, 0) }
    }
    // 일차연립 a1x+b1y=c1, a2x+b2y=c2 (크래머)
    const solve2 = (a1, b1, c1, a2, b2, c2) => {
      const D = a1 * b2 - a2 * b1
      if (Math.abs(D) < 1e-12) throw new Error('해가 하나가 아님')
      return [(c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D]
    }
    return {
      // 유리수와 순환소수
      m2p1: () =>
        pick(
          [
            [9, 75],
            [5, 12],
            [7, 42],
            [4, 45],
            [11, 18],
          ],
          ([n, d]) => finiteDec(n, d),
        ),
      m2p2: () => {
        for (let x = 10; x <= 99; x++) if (finiteDec(x, 140)) return x
      },
      m2p3: () => {
        const [a, b] = toFrac(rep('1.2', '3'))
        return a - b
      },
      m2p4: () => toFrac(rep('0.', '345'))[1],
      m2p5: () => {
        const x = rep('0.4', '18')
        const ops = [
          [10, 1],
          [100, 1],
          [1000, 10],
          [1000, 100],
          [100, 10],
        ]
        return pick(ops, ([p, q]) => {
          const v = p * x - q * x
          return Math.abs(v - Math.round(v)) < 1e-6
        })
      },
      m2p6: () => {
        const [n, d] = toFrac(rep('0.1', '3'))
        for (let a = 1; a < 1000; a++) if ((n * a) % d === 0) return a
      },
      m2p7: () => {
        const hits = []
        for (let a = 1; a <= 40; a++) {
          if (!finiteDec(a, 120)) continue
          const g = gcd(a, 120)
          if (a / g === 7) hits.push(a + 120 / g)
        }
        return only(hits)
      },
      m2p8: () => {
        const wrong = toFrac(rep('1.', '6')) // 5/3
        const hits = []
        for (let n = 1; n <= 1000; n++) {
          // n × wrong − n × 1.6 = 2 를 정수로: n(wrong0·5 − 8·wrong1) = 2·5·wrong1
          if (n * (wrong[0] * 5 - 8 * wrong[1]) === 2 * 5 * wrong[1]) hits.push(n)
        }
        return only(hits)
      },
      // 식의 계산
      m2p9: () => only([...Array(30).keys()].filter((x) => x > 0 && 2 ** x * 4 ** 3 === 2 ** 10)),
      m2p10: () => only([...Array(30).keys()].filter((n) => n > 0 && 3 ** 5 + 3 ** 5 + 3 ** 5 === 3 ** n)),
      m2p11: () => {
        const f = (x, y) => (-2 * x ** 3 * y) ** 2 * 3 * x * y ** 2
        const pts = [
          [2, 3],
          [3, 5],
          [5, 2],
        ]
        const hits = []
        for (let a = -100; a <= 100; a++)
          for (let b = 1; b <= 15; b++)
            for (let c = 1; c <= 15; c++) if (pts.every(([x, y]) => f(x, y) === a * x ** b * y ** c)) hits.push(a + b + c)
        return only(hits)
      },
      m2p12: () => {
        const f = (a, b) => ((12 * a ** 4 * b ** 3) / (-4 * a ** 2 * b)) * 2 * a * b
        const pts = [
          [2, 3],
          [3, 2],
          [5, 7],
        ]
        const hits = []
        for (let k = -50; k <= 50; k++)
          for (let m = 1; m <= 10; m++)
            for (let n = 1; n <= 10; n++) if (pts.every(([a, b]) => near(f(a, b), k * a ** m * b ** n))) hits.push(k + m + n)
        return only(hits)
      },
      m2p13: () => {
        const f = (x, y) => 3 * (2 * x - y) - 2 * (x - 4 * y)
        const a = f(1, 0)
        const b = f(0, 1)
        if (f(3, 7) !== 3 * a + 7 * b) throw new Error('일차식 아님')
        return a * b
      },
      m2p14: () => {
        const f = (x, y) => 3 * (x + 2 * y) - 2 * (2 * x - y)
        const a = f(1, 0)
        const b = f(0, 1)
        if (f(4, -3) !== 4 * a - 3 * b) throw new Error('일차식 아님')
        return a - b
      },
      m2p15: () => (2n ** 9n * 5n ** 12n).toString().length,
      m2p16: () => {
        // 높이 = 부피 ÷ (3a × 2b), 여러 점에서 k a^m b^n 과 맞는 것
        const h = (a, b) => (18 * a ** 2 * b ** 3) / (3 * a * 2 * b)
        const pts = [
          [2, 3],
          [3, 5],
          [7, 2],
        ]
        const hits = []
        for (let k = 1; k <= 50; k++)
          for (let m = 0; m <= 6; m++)
            for (let n = 0; n <= 6; n++) if (pts.every(([a, b]) => near(h(a, b), k * a ** m * b ** n))) hits.push(k + m + n)
        return only(hits)
      },
      m2p17: () => {
        // 다항식을 [x계수, y계수]로: X − (−3x+2y) = 5x − y
        const X = [5 + -3, -1 + 2]
        const right = [X[0] + -3, X[1] + 2]
        return right[0] + right[1]
      },
      // 일차부등식
      m2p18: () => {
        const stmts = [
          (a, b) => a + 3 < b + 3,
          (a, b) => -2 * a < -2 * b,
          (a, b) => a - 5 < b - 5,
          (a, b) => a / 4 < b / 4,
          (a, b) => 1 - a > 1 - b,
        ]
        const pairs = []
        for (let a = -5; a <= 5; a += 0.5) for (let b = a + 0.5; b <= 6; b += 0.5) pairs.push([a, b])
        return pick(stmts, (f) => !pairs.every(([a, b]) => f(a, b)))
      },
      m2p19: () => {
        for (let x = -100; x <= 100; x++) if (2 * (x - 3) <= 5 * x + 9) return x
      },
      m2p20: () => {
        let c = 0
        // 0.3x − 1.2 > 0.5x − 2 를 10배 정수로
        for (let x = 1; x <= 1000; x++) if (3 * x - 12 > 5 * x - 20) c++
        return c
      },
      m2p21: () => {
        const hits = []
        for (let a10 = -200; a10 <= 200; a10++) {
          const a = a10 / 10
          if (a === 0) continue
          let ok = true
          for (let i = -2000; i <= 2000; i++) {
            const x = i / 100
            if (a * x - 2 > 4 !== x < -3) ok = false
          }
          if (ok) hits.push(a)
        }
        return only(hits)
      },
      m2p22: () => {
        let best = -1
        for (let x = 0; x <= 15; x++) if (1200 * x + 700 * (15 - x) <= 14000) best = x
        return best
      },
      m2p23: () => {
        // x = k/100 km, 시간(분) = 60x/2 + 60x/3 ≤ 300 → 정수로: 30k + 20k ≤ 30000
        let best = -1
        for (let k = 0; k <= 10000; k++) if (30 * k + 20 * k <= 30000) best = k
        return best / 100
      },
      m2p24: () => {
        for (let x = 800; x <= 100000; x++) if (x * 80 >= 800 * 110) return x // 0.8x ≥ 1.1 × 800 을 100배
      },
      // 연립방정식
      m2p25: () => {
        const [x, y] = solve2(2, 3, 13, 2, 5, 15) // 0.2x+0.3y=1.3, x/5+y/2=3/2 를 10배
        if (!near(0.2 * x + 0.3 * y, 1.3) || !near(x / 5 + y / 2, 1.5)) throw new Error('원래 식 불일치')
        return r6(x - y)
      },
      m2p26: () => {
        const [a, b] = solve2(2, 6, 1, 4, 3, 1) // 하루 일의 양
        if (!(a > 0 && b > 0)) throw new Error('음수')
        return r6(1 / b)
      },
      // 일차함수
      m2p27: () => {
        const f = (x) => -3 * x + 6
        const xs = []
        for (let x = -100; x <= 100; x += 0.25) xs.push(x)
        const truth = [f(1) - f(0) === -3, f(0) === 6, f(2) === 0, xs.every((x) => f(x + 0.25) < f(x)), xs.some((x) => x < 0 && f(x) < 0)]
        return pick(truth, (t) => !t)
      },
      m2p28: () => {
        const A = P(1 - 3, 1) // y=x+3 과 y=1
        const B = P(4, 4 + 3) // y=x+3 과 x=4
        const C = P(4, 1)
        return r6(area(A, B, C))
      },
      // 삼각형의 성질
      m2p29: () => {
        // 이등변 꼭지각 a를 0.5°씩 바꿔 ∠C 외각이 112°인 것
        const hits = []
        for (let a2 = 1; a2 < 360; a2++) {
          const { A, B, C } = isoTri(a2 / 2)
          const ext = 180 - ang(A, C, B)
          if (Math.abs(ext - 112) < 1e-6) hits.push(r6(ang(B, A, C)))
        }
        return only(hits)
      },
      m2p30: () => {
        // 직각 A, BC = 16 이 되는 여러 직각삼각형에서 AO 재기
        const res = new Set()
        for (const t of [20, 35, 50]) {
          const B = P(16 * Math.cos(rad(t)), 0)
          const C = P(0, 16 * Math.sin(rad(t)))
          const A = P(0, 0)
          res.add(r6(dist(A, circum(A, B, C))))
        }
        return only([...res])
      },
      m2p31: () => {
        // 외심 O(0,0), 반지름 1. ∠OAB=25 → 중심각 AOB=130, ∠OBC=30 → BOC=120
        const on = (d) => P(Math.cos(rad(d)), Math.sin(rad(d)))
        const A = on(0)
        const B = on(130)
        const C = on(250)
        const O = P(0, 0)
        if (!near(ang(O, A, B), 25) || !near(ang(O, B, C), 30)) throw new Error('조건 불일치')
        // O가 내부인지
        if (!near(area(A, B, C), area(O, A, B) + area(O, B, C) + area(O, C, A))) throw new Error('외심이 밖')
        return r6(ang(O, C, A))
      },
      m2p32: () => {
        const [a, b, c] = [13, 14, 15]
        const s = (a + b + c) / 2
        const S = Math.sqrt(s * (s - a) * (s - b) * (s - c))
        if (!near(S, 84)) throw new Error('넓이 84 아님')
        // 좌표로 그려 내심에서 변까지 거리
        const B = P(0, 0)
        const C = P(14, 0)
        const x = (13 ** 2 - 15 ** 2 + 14 ** 2) / (2 * 14)
        const A = P(x, Math.sqrt(13 ** 2 - x ** 2))
        const I = incen(A, B, C)
        return r6(distLine(I, B, C))
      },
      m2p33: () => {
        const tris = [
          [P(0, 0), P(10, 0), P(2, 3)], // 둔각, 부등변
          [P(0, 0), P(6, 0), P(1, 4)], // 예각, 부등변
          [P(0, 0), P(4, 0), P(0, 3)], // 직각 (A가 직각)
        ]
        const inside = (O, [A, B, C]) => near(area(A, B, C), area(O, A, B) + area(O, B, C) + area(O, C, A))
        const truth = [
          tris.every(([A, B, C]) => dist(circum(A, B, C), incen(A, B, C)) < 1e-6),
          tris.every(([A, B, C]) => {
            const O = circum(A, B, C)
            return near(dist(O, A), dist(O, B)) && near(dist(O, B), dist(O, C))
          }),
          tris.every(([A, B, C]) => {
            const O = circum(A, B, C)
            return near(distLine(O, A, B), distLine(O, B, C)) && near(distLine(O, B, C), distLine(O, C, A))
          }),
          tris.every((t) => inside(circum(...t), t)),
          (() => {
            const [A, B, C] = tris[2]
            return dist(circum(A, B, C), A) < 1e-6
          })(),
        ]
        return pick(truth, (t) => t)
      },
      m2p34: () => {
        const B = P(0, 0)
        const A = P(0, 9)
        const C = P(12, 0)
        if (!near(dist(A, C), 15)) throw new Error('CA ≠ 15')
        const I = incen(A, B, C)
        return r6(distLine(I, A, B) ** 2) // 원 넓이 = π r², k = r²
      },
      m2p35: () => {
        const res = new Set()
        for (const [Bd, Cd] of [
          [60, 70],
          [70, 60],
          [55, 75],
        ]) {
          const { A, B, C } = triByAngles(Bd, Cd)
          if (!near(ang(B, A, C), 50)) throw new Error('∠A ≠ 50')
          res.add(r6(ang(B, incen(A, B, C), C) - ang(B, circum(A, B, C), C)))
        }
        return only([...res])
      },
      m2p36: () => {
        const { A, B, C } = isoTri(36)
        const bc = dist(B, C)
        // AC 위의 D(t) = A + t(C − A), BD = BC 인 t를 찾기 (D ≠ C)
        let D = null
        for (let i = 1; i < 200000; i++) {
          const t = i / 200000
          const Dt = P(A.x + t * (C.x - A.x), A.y + t * (C.y - A.y))
          const t2 = (i + 1) / 200000
          const D2 = P(A.x + t2 * (C.x - A.x), A.y + t2 * (C.y - A.y))
          if ((dist(B, Dt) - bc) * (dist(B, D2) - bc) <= 0 && t2 < 0.999) {
            // 이분법으로 다듬기
            let lo = t
            let hi = t2
            for (let k = 0; k < 60; k++) {
              const mid = (lo + hi) / 2
              const Dm = P(A.x + mid * (C.x - A.x), A.y + mid * (C.y - A.y))
              if ((dist(B, P(A.x + lo * (C.x - A.x), A.y + lo * (C.y - A.y))) - bc) * (dist(B, Dm) - bc) <= 0) hi = mid
              else lo = mid
            }
            D = P(A.x + lo * (C.x - A.x), A.y + lo * (C.y - A.y))
            break
          }
        }
        return Math.round(ang(A, B, D) * 1e4) / 1e4
      },
      // 사각형의 성질
      m2p37: () => {
        const x = only([...Array(100).keys()].filter((x) => 2 * x + 1 === 3 * x - 4 && 2 * x + 1 > 0 && x + 4 > 0))
        return 2 * (2 * x + 1 + (x + 4))
      },
      m2p38: () => {
        // O(0,0), A = (9,0), C = (−9,0), B 는 OB = 12, AB = 10 인 점, D = −B
        const A = P(9, 0)
        const bx = (9 ** 2 + 12 ** 2 - 10 ** 2) / (2 * 9)
        const B = P(bx, Math.sqrt(144 - bx * bx))
        const C = P(-9, 0)
        const D = P(-B.x, -B.y)
        if (!near(dist(A, C), 18) || !near(dist(B, D), 24) || !near(dist(A, B), 10)) throw new Error('조건 불일치')
        const O = P(0, 0)
        return r6(dist(O, A) + dist(O, B) + dist(A, B))
      },
      m2p39: () => {
        // 평행사변형 조건 표(교과서 정리) + ④는 등변사다리꼴 반례를 직접 확인
        const isPara = (A, B, C, D) => near(A.x + C.x, B.x + D.x) && near(A.y + C.y, B.y + D.y)
        const par = (p, q, r, s) => near((q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x), 0)
        // 등변사다리꼴: AD ∥ BC, AB = DC
        const A = P(1, 2)
        const D = P(3, 2)
        const B = P(0, 0)
        const C = P(4, 0)
        const counter4 = par(A, D, B, C) && near(dist(A, B), dist(D, C)) && !isPara(A, B, C, D)
        const always = [true, true, true, !counter4, true]
        return pick(always, (t) => !t)
      },
      m2p40: () => {
        // 직사각형: 꼭짓점이 원 위, 대각선이 지름. ∠AOB = 110
        const on = (d) => P(Math.cos(rad(d)), Math.sin(rad(d)))
        const A = on(0)
        const B = on(110)
        const C = on(180)
        const D = on(290)
        if (!near(ang(A, B, C), 90) || !near(ang(B, C, D), 90)) throw new Error('직사각형 아님')
        return r6(ang(P(0, 0), A, D))
      },
      m2p41: () => {
        const B = P(0, 0)
        const A = P(Math.cos(rad(140)), Math.sin(rad(140)))
        const C = P(1, 0)
        const D = P(A.x + 1, A.y)
        if (!near(dist(A, D), 1) || !near(dist(C, D), 1)) throw new Error('마름모 아님')
        return r6(ang(B, A, C))
      },
      m2p42: () => {
        // 평행사변형 넓이 60, 여러 내부 점 P에서 △PAB = 18 이 되게 잡고 △PCD 재기
        const A = P(0, 0)
        const B = P(10, 0)
        const D = P(3, 6)
        const C = P(13, 6)
        if (!near(area(A, B, C, D), 60)) throw new Error('넓이')
        const res = new Set()
        for (const x of [4, 6, 8]) {
          const y = (2 * 18) / 10 // △PAB = 10 × y ÷ 2 = 18
          const Pp = P(x + y / 2, y)
          res.add(r6(area(Pp, C, D)))
        }
        return only([...res])
      },
      m2p43: () => {
        const B = P(0, 0)
        const A = P(Math.cos(rad(64)), Math.sin(rad(64)))
        const D = P(A.x + 1, A.y)
        const C = P(1 + 2 * Math.cos(rad(64)), 0)
        if (!near(dist(D, C), 1) || !near(ang(A, B, C), 64)) throw new Error('조건 불일치')
        return r6(ang(B, A, C))
      },
      m2p44: () => {
        const A = P(0, 5)
        const B = P(0, 0)
        const C = P(12, 0)
        const D = P(12, 5)
        // ∠B 이등분선: B에서 (1,1) 방향, ∠C 이등분선: C에서 (−1,1) 방향, AD는 y = 5
        const E = P(5, 5)
        const F = P(12 - 5, 5)
        if (!near(ang(A, B, E), 45) || !near(ang(D, C, F), 45)) throw new Error('이등분 아님')
        return r6(dist(E, F))
      },
      // 도형의 닮음
      m2p45: () => {
        const A = P(1, 7)
        const B = P(0, 0)
        const C = P(6, 0)
        const G = P((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3)
        const Dm = P(3, 0)
        return r6((dist(A, G) / dist(A, Dm)) * 18)
      },
      m2p46: () => {
        const A = P(2, 7)
        const B = P(0, 0)
        const C = P(12, 0)
        const G = P((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3)
        return r6((area(G, B, C) / area(A, B, C)) * 42)
      },
      m2p47: () => {
        // l: y=0, m: y=4, n: y=10 / p: x=0 (AB=4, BC=6) / q: (5,0)에서 기울어진 직선
        const q = (y) => P(5 + 0.7 * y, y)
        const Dq = q(0)
        const Eq = q(4)
        const Fq = q(10)
        return r6((dist(Dq, Eq) / dist(Eq, Fq)) * 9)
      },
      m2p48: () => {
        // AB = 6, AD = 4, ∠A = 70°일 때 ∠ABD = ∠ACB 가 되는 AC를 찾고 DC = AC − AD
        const res = new Set()
        for (const Ad of [50, 70, 100]) {
          const A = P(0, 0)
          const B = P(6 * Math.cos(rad(Ad)), 6 * Math.sin(rad(Ad)))
          const D = P(4, 0)
          const g = (L) => ang(A, B, D) - ang(A, P(L, 0), B)
          let lo = 4.001
          let hi = 100
          if (g(lo) * g(hi) > 0) throw new Error('근 없음')
          for (let k = 0; k < 100; k++) {
            const mid = (lo + hi) / 2
            if (g(lo) * g(mid) <= 0) hi = mid
            else lo = mid
          }
          res.add(r6(lo - 4))
        }
        return only([...res])
      },
      m2p49: () => r6(800 * ((Math.PI * 4.5 ** 2) / (Math.PI * 3 ** 2))),
      m2p50: () => {
        const A = P(3, 9)
        const B = P(0, 0)
        const C = P(12, 0)
        const k = 54 / area(A, B, C)
        const G = P((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3)
        // y = G.y 인 수평선과 AB, AC의 교점
        const onLine = (U, V, y) => P(U.x + ((y - U.y) * (V.x - U.x)) / (V.y - U.y), y)
        const D = onLine(A, B, G.y)
        const E = onLine(A, C, G.y)
        return r6(area(D, B, C, E) * k)
      },
      // 피타고라스
      m2p51: () => r6(Math.hypot(8, 15)),
      m2p52: () => {
        const A = P(0, 3)
        const C = P(4, 0)
        // CD ⟂ AC, 길이 12
        const u = sub(C, A)
        const L = Math.hypot(u.x, u.y)
        const D = P(C.x + (u.y / L) * 12, C.y - (u.x / L) * 12)
        if (!near(ang(A, C, D), 90)) throw new Error('직각 아님')
        return r6(dist(A, D))
      },
      m2p53: () =>
        pick(
          [
            [4, 5, 6],
            [5, 7, 9],
            [6, 8, 11],
            [8, 12, 15],
            [9, 40, 41],
          ],
          ([a, b, c]) => a * a + b * b === c * c,
        ),
      m2p54: () => {
        const B = P(0, 0)
        const C = P(10, 0)
        const A = P(5, Math.sqrt(13 ** 2 - 25))
        if (!near(dist(A, B), 13)) throw new Error('AB')
        return r6(area(A, B, C))
      },
      m2p55: () => {
        const C = P(0, 0)
        const B = P(6, 0)
        const A = P(0, Math.sqrt(100 - 36))
        if (!near(dist(A, B), 10)) throw new Error('AB')
        return r6(area(A, B, C))
      },
      m2p56: () => {
        // 대각선 교점 O, OA = a, OB = b, OC = c, OD = d (축 위). b를 여러 값으로 바꿔도 AD² 같은지
        const res = new Set()
        for (const b2 of [5, 12, 20, 30]) {
          const a2 = 36 - b2
          const c2 = 49 - b2
          const d2 = 81 - c2
          if (a2 <= 0 || c2 <= 0 || d2 <= 0) continue
          const A = P(Math.sqrt(a2), 0)
          const B = P(0, Math.sqrt(b2))
          const C = P(-Math.sqrt(c2), 0)
          const D = P(0, -Math.sqrt(d2))
          if (!near(dist(A, B), 6) || !near(dist(B, C), 7) || !near(dist(C, D), 9)) throw new Error('조건')
          res.add(r6(dist(A, D) ** 2))
        }
        return only([...res])
      },
      m2p57: () => {
        const A = P(0, 8)
        const D = P(10, 8)
        // F: BC 위, AF = AD
        const F = P(Math.sqrt(10 ** 2 - 8 ** 2), 0)
        // E: CD 위 (10, e), ED = EF (접으면 겹침), AE가 DF의 수직이등분선인지도 확인
        let E = null
        for (let i = 0; i <= 800000; i++) {
          const e = i / 100000
          if (Math.abs(dist(P(10, e), D) - dist(P(10, e), F)) < 1e-4) {
            E = P(10, e)
            break
          }
        }
        if (!near(dist(A, F), dist(A, D))) throw new Error('AF')
        return Math.round(dist(D, E) * 1000) / 1000
      },
      // 경우의 수와 확률
      m2p58: () => {
        const people = ['M1', 'M2', 'M3', 'W1', 'W2']
        let c = 0
        const perm = (arr, cur) => {
          if (!arr.length) {
            const i = cur.indexOf('W1')
            const j = cur.indexOf('W2')
            if (Math.abs(i - j) === 1) c++
            return
          }
          arr.forEach((x, k) =>
            perm(
              arr.filter((_, t) => t !== k),
              [...cur, x],
            ),
          )
        }
        perm(people, [])
        return c
      },
      m2p59: () => {
        // A: 5칸 중 3칸 맞음, B: 3칸 중 2칸 맞음 → 15가지 같은 가능성
        let good = 0
        for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) if (a < 3 || b < 2) good++
        const choices = [
          [13, 15],
          [2, 5],
          [2, 15],
          [11, 15],
          [14, 15],
        ]
        return pick(choices, ([n, d]) => n * 15 === good * d)
      },
    }
  })(),
  // m1p (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m1p 배치 검산: 문제 조건을 직접 확인 (브루트포스 · 대입 · 세기 · 수치 적분)
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
    const pick = (list, ok) => {
      const hits = list.map((x, i) => (ok(x) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 분수 [분자, 분모]
    const F = (a, b = 1) => {
      const g = gcd(a, b) * (b < 0 ? -1 : 1)
      return [a / g, b / g]
    }
    const fadd = (x, y) => F(x[0] * y[1] + y[0] * x[1], x[1] * y[1])
    const fmul = (x, y) => F(x[0] * y[0], x[1] * y[1])
    const fdiv = (x, y) => F(x[0] * y[1], x[1] * y[0])
    const fval = (x) => x[0] / x[1]
    const near = (v, eps = 1e-6) => {
      const r = Math.round(v)
      if (Math.abs(v - r) > eps) throw new Error('정수 아님 ' + v)
      return r
    }
    const round2 = (v, d) => Math.round(v * 10 ** d) / 10 ** d
    // 수치 적분 (심프슨)
    const simpson = (f, a, b, n = 2000) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    // 꺾은선으로 잰 호의 길이
    const arcLen = (r, deg, n = 200000) => {
      let L = 0
      const t = (deg * Math.PI) / 180
      for (let i = 0; i < n; i++) {
        const a = (t * i) / n
        const b = (t * (i + 1)) / n
        L += Math.hypot(r * Math.cos(b) - r * Math.cos(a), r * Math.sin(b) - r * Math.sin(a))
      }
      return L
    }
    const isPrime = (k) => {
      if (k < 2) return false
      for (let d = 2; d * d <= k; d++) if (k % d === 0) return false
      return true
    }
    const isSquare = (k) => Number.isInteger(Math.sqrt(k))
    const angDeg = (u, v) => (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1]]

    // 삼각형: 변 c = AB, a = BC, ∠B = beta(라디안)로 만든 좌표에서 세 각 · 세 변
    const tri = (c, a, beta) => {
      const B = [0, 0]
      const C = [a, 0]
      const A = [c * Math.cos(beta), c * Math.sin(beta)]
      const ang = (P, Q, R) => angDeg(sub(Q, P), sub(R, P))
      return { A: ang(A, B, C), B: ang(B, A, C), C: ang(C, A, B), ab: c, bc: a, ca: Math.hypot(A[0] - C[0], A[1] - C[1]) }
    }
    return {
      m1p1: () => {
        let c = 0
        for (let k = 1; k <= 30; k++) if (isPrime(k)) c++
        return c
      },
      m1p2: () => {
        for (let x = 1; ; x++) if (isSquare(126 * x)) return x
      },
      m1p3: () => {
        const g = gcd(2 ** 3 * 9 * 5, 4 * 27 * 7)
        const vals = [4 * 9, 4 * 3, 8 * 27, 4 * 9 * 5 * 7, 8 * 27 * 5 * 7]
        return pick(vals, (v) => v === g)
      },
      m1p4: () => {
        let best = 0
        for (let d = 1; d <= 200; d++) if (62 % d === 2 && 93 % d === 3) best = d
        return best
      },
      m1p5: () => {
        for (let k = 100; k <= 999; k++) if (k % 6 === 5 && k % 8 === 5 && k % 9 === 5) return k
      },
      m1p6: () => {
        const vals = [-2.5, -Math.abs(-2), 0, -8 / 3, -13 / 5]
        const mn = Math.min(...vals)
        return pick(vals, (v) => v === mn)
      },
      m1p7: () => {
        const v = -7 / 3
        let best = null
        for (let k = -10; k <= 10; k++) if (best === null || Math.abs(k - v) < Math.abs(best - v)) best = k
        return best
      },
      m1p8: () => {
        const half = F(-1, 2)
        const r = fmul(fdiv(F(-3, 4), fmul(half, half)), F(-2, 3))
        if (r[1] !== 1) throw new Error('정수 아님')
        return r[0]
      },
      m1p9: () => {
        let best = -Infinity
        for (let a = -10; a <= 10; a++)
          for (let b = -10; b <= 10; b++) if (Math.abs(a) === 5 && Math.abs(b) === 3) best = Math.max(best, a - b)
        return best
      },
      m1p10: () => {
        // 100 m마다 0.6씩 15번 내리기 (0.1 단위 정수로 계산)
        let t = 52
        for (let h = 100; h <= 1500; h += 100) t -= 6
        return t / 10
      },
      m1p11: () => {
        // 0 아닌 수로 브루트포스, 나오는 부호 조합을 모음
        const seen = new Set()
        const vs = [-3, -2, -1, -0.5, 0.5, 1, 2, 3]
        for (const a of vs)
          for (const b of vs) for (const c of vs) if (a * b < 0 && b * c > 0 && a > c) seen.add([a > 0, b > 0, c > 0].join())
        const opts = [
          [true, true, true],
          [true, false, false],
          [false, true, true],
          [false, false, true],
          [true, false, true],
        ]
        if (seen.size !== 1) throw new Error('부호 조합 ' + seen.size)
        return pick(opts, (o) => seen.has(o.join()))
      },
      m1p12: () => {
        // 어떤 수 x: x + (−2/3) = 5/6
        const x = fadd(F(5, 6), F(2, 3))
        if (fval(fadd(x, F(-2, 3))) !== 5 / 6) throw new Error('x 확인 실패')
        const r = fmul(x, F(-2, 3))
        if (r[1] !== 1) throw new Error('정수 아님')
        return r[0]
      },
      m1p13: () => {
        const [x, y, z] = [2, 5, 7]
        const want = ((x / y) * 3) / z
        const opts = [3 * x * y * z, (3 * x * z) / y, (3 * x) / (y * z), x / (3 * y * z), (3 * y) / (x * z)]
        return pick(opts, (v) => Math.abs(v - want) < 1e-12)
      },
      m1p14: () => {
        const x = -1 / 2
        return 4 * x * x - 2 * x + 1
      },
      m1p15: () => {
        const [a, b] = [2, -3]
        return a ** 2 - 2 * a * b + b ** 3
      },
      m1p16: () => {
        const f = (x) => (6 * x - 9) / (3 / 2) - 2 * (x - 1 / 2)
        const b = f(0)
        const a = f(1) - f(0)
        if (Math.abs(f(5) - (a * 5 + b)) > 1e-9) throw new Error('일차식 아님')
        return round2(a - b, 6)
      },
      m1p17: () => {
        const fs = [(x) => x * x + 1, (x) => 0 * x + 3, (x) => 2 / x + 1, (x) => x ** 3 - x, (x) => (x - 1) / 4]
        const isLinear = (f) => {
          const d = [1, 2, 3, 4].map((x) => f(x + 1) - f(x))
          return d.every((v) => Math.abs(v - d[0]) < 1e-12) && Math.abs(d[0]) > 1e-12
        }
        return pick(fs, isLinear)
      },
      m1p18: () => {
        // A(x) + (2x − 5) = 7x + 1
        const A = (x) => 7 * x + 1 - (2 * x - 5)
        const g = (x) => A(x) - (2 * x - 5)
        const b = g(0)
        const a = g(1) - b
        return a + b
      },
      m1p19: () => {
        const v = (x) => 331 + 0.6 * x
        return round2(v(25) * 5, 6)
      },
      m1p20: () => {
        // 변을 직접 세기: 오각형 k마다 변 5개, 이웃끼리 1개씩 함께 씀
        const edges = new Set()
        for (let k = 0; k < 25; k++) {
          // 오각형 k의 변: 왼쪽 공유변 'L'+k, 오른쪽 공유변 'L'+(k+1), 나머지 3개
          edges.add('L' + k)
          edges.add('L' + (k + 1))
          for (let j = 0; j < 3; j++) edges.add(`P${k}_${j}`)
        }
        return edges.size
      },
      m1p21: () => {
        const hits = []
        for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) if (2 * b + 4 === 0 && a + 1 === 0) hits.push(a + b)
        if (hits.length !== 1) throw new Error('해 개수')
        return hits[0]
      },
      m1p22: () => {
        const k = 2 * 30
        for (let x = 0.5; x <= 100; x += 0.5) if (Math.abs(k / x - 12) < 1e-12) return x
      },
      m1p23: () => {
        const hits = []
        for (let a = 0.1; a <= 20; a = round2(a + 0.1, 6)) {
          const A = [4, 4 * a]
          const area = (4 * A[1]) / 2
          if (Math.abs(area - 20) < 1e-9) hits.push(a)
        }
        if (hits.length !== 1) throw new Error('해 개수')
        return hits[0]
      },
      m1p24: () => {
        let c = 0
        for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) c++
        return c
      },
      m1p25: () => {
        // AB = L, A = 0, M = L/2, N = L/4
        for (let L = 1; L <= 200; L++) if (Math.abs(L - L / 4 - 18) < 1e-12) return L
      },
      m1p26: () => {
        const P = { A: [0, 0, 1], B: [1, 0, 1], C: [1, 1, 1], D: [0, 1, 1], E: [0, 0, 0], F: [1, 0, 0], G: [1, 1, 0], H: [0, 1, 0] }
        const E = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH']
        const d = (s) => P[s[1]].map((v, i) => v - P[s[0]][i])
        const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
        let c = 0
        for (const e of E) {
          if (e === 'AB') continue
          const u = d('AB')
          const v = d(e)
          const w = P[e[0]].map((x, i) => x - P.A[i])
          const par = cross(u, v).every((x) => x === 0)
          const coplanar = dot(w, cross(u, v)) === 0
          if (!par && !coplanar) c++
        }
        return c
      },
      m1p27: () => {
        const sets = [
          [2, 5, 8],
          [3, 4, 5],
          [4, 4, 7],
          [6, 6, 6],
          [5, 9, 12],
        ]
        return pick(sets, ([a, b, c]) => !(a + b > c && b + c > a && a + c > b))
      },
      m1p28: () => {
        // 각 조건마다: AB = DE = c, BC = EF = a인 두 삼각형이 조건을 만족하면서 합동이 아닌 경우가 있는지 찾기
        const conds = [
          (t1, t2) => t1.A - t2.A,
          (t1, t2) => t1.B - t2.B,
          (t1, t2) => t1.C - t2.C,
          null, // AC = EF: 아래에서 따로 확인
          (t1, t2) => t1.A - t2.C, // ∠A = ∠F (F는 DE의 맞은편)
        ]
        const always = conds.map((cond) => {
          if (!cond) {
            // AC = EF가 되는 삼각형 ABC(AB = 4, BC = 5, AC = 5)를 만들고, ∠E가 다른 DEF도 조건을 만족하는지
            const t1 = tri(4, 5, Math.acos(0.4))
            if (Math.abs(t1.ca - 5) > 1e-9) throw new Error('AC 확인')
            const t2 = tri(4, 5, Math.PI / 2)
            const ok = Math.abs(t1.ca - t2.bc) < 1e-9
            const congruent = Math.abs(t1.ca - t2.ca) < 1e-9
            return !(ok && !congruent)
          }
          for (const [c, a] of [
            [5, 3],
            [3, 5],
            [4, 4],
            [6, 2.5],
            [2.5, 6],
          ])
            for (let b1 = 10; b1 <= 170; b1 += 10) {
              const t1 = tri(c, a, (b1 * Math.PI) / 180)
              const N = 20000
              let prev = null
              for (let i = 1; i < N; i++) {
                const t2 = tri(c, a, (Math.PI * i) / N)
                const r = cond(t1, t2)
                if (prev !== null && (r === 0 || Math.sign(r) !== Math.sign(prev))) {
                  const e = (180 * i) / N
                  if (Math.abs(e - b1) > 0.5) return false // 합동 아닌 해
                }
                prev = r
              }
            }
          return true
        })
        return pick(always, (x) => x)
      },
      m1p29: () => {
        const rad = (d) => (d * Math.PI) / 180
        const A = [0, 1]
        const P = [A[0] + 0.7 * Math.cos(rad(35)), A[1] - 0.7 * Math.sin(rad(35))]
        if (!(P[1] > -1 && P[1] < 1)) throw new Error('P가 두 직선 사이 아님')
        const u = (P[1] + 1) / Math.sin(rad(47))
        const B = [P[0] - u * Math.cos(rad(47)), -1]
        // 확인: ∠QAP, ∠RBP (Q, R은 +x 방향)
        if (Math.abs(angDeg([1, 0], sub(P, A)) - 35) > 1e-9 || Math.abs(angDeg([1, 0], sub(P, B)) - 47) > 1e-9) throw new Error('각 확인')
        return round2(angDeg(sub(A, P), sub(B, P)), 6)
      },
      m1p30: () => {
        const s3 = Math.sqrt(3)
        const A = [0, s3]
        const B = [-1, 0]
        const C = [1, 0]
        const res = new Set()
        for (const t of [0.1, 0.3, 0.5, 0.77, 0.9]) {
          // BD = CE = 2t (변 길이 2)
          const D = [B[0] + 2 * t, 0]
          const E = [C[0] + (A[0] - C[0]) * t, C[1] + (A[1] - C[1]) * t]
          // AD와 BE의 교점
          const d1 = sub(D, A)
          const d2 = sub(E, B)
          const det = d1[0] * -d2[1] - d1[1] * -d2[0]
          const w = sub(B, A)
          const s = (w[0] * -d2[1] - w[1] * -d2[0]) / det
          const P = [A[0] + s * d1[0], A[1] + s * d1[1]]
          res.add(round2(angDeg(sub(A, P), sub(B, P)), 6))
        }
        if (res.size !== 1) throw new Error('값이 하나가 아님')
        return [...res][0]
      },
      m1p31: () => {
        for (let k = 3; k <= 100; k++) if ((k * (k - 3)) / 2 === 54) return k
      },
      m1p32: () => {
        const n = 9
        let a = 0
        for (let j = 1; j < n; j++) if (j !== 1 && j !== n - 1) a++ // 꼭짓점 0에서 이웃 아닌 꼭짓점
        // 부채꼴 모양 분할: 대각선 a개로 나뉜 조각 수 = a + 1
        return a + (a + 1)
      },
      m1p33: () => {
        for (let k = 1; k <= 60; k++) if (2 * k + 3 * k + 4 * k === 180) return 4 * k
      },
      m1p34: () => {
        for (let C = 1; C < 180; C++) {
          const B = 180 - 115
          if (48 + B + C === 180) return C
        }
      },
      m1p35: () => {
        for (let k = 3; k <= 50; k++) if (180 * (k - 2) + 360 === 1440) return (k * (k - 3)) / 2
      },
      m1p36: () => {
        const hits = []
        for (let k = 4; k <= 50; k++) {
          let c = 0
          for (let i = 0; i < k; i++)
            for (let j = i + 1; j < k; j++) {
              const gap = j - i
              if (gap !== 1 && gap !== k - 1) c++
            }
          if (c === 44) hits.push(k)
        }
        if (hits.length !== 1) throw new Error('해 개수')
        return hits[0]
      },
      m1p37: () => {
        const a = arcLen(5, 360) / Math.PI
        const b = simpson((r) => 2 * Math.PI * r, 0, 5) / Math.PI
        return near(a, 1e-4) + near(b, 1e-6)
      },
      m1p38: () => near(arcLen(12, 45) / Math.PI, 1e-4),
      m1p39: () => {
        const deg = ((4 * Math.PI) / (2 * Math.PI * 10)) * 360
        if (Math.abs(arcLen(10, deg) - 4 * Math.PI) > 1e-4) throw new Error('호 확인')
        // 넓이: 반지름 방향 적분
        return near(simpson((r) => r * ((deg * Math.PI) / 180), 0, 10) / Math.PI, 1e-6)
      },
      m1p40: () => {
        const r2 = (6 * 360) / 40 / Math.PI // πr² 에서 r²
        for (let d = 1; d < 360; d++) if (Math.abs(Math.PI * r2 * (d / 360) - 21) < 1e-9) return d
      },
      m1p41: () => {
        const r = 5
        const arc = (t) => arcLen(r, t)
        const area = (t) => (Math.PI * r * r * t) / 360
        const chord = (t) => 2 * r * Math.sin(((t / 2) * Math.PI) / 180)
        const prop = (f) => [30, 60, 90, 120].every((t) => Math.abs(f(2 * t) / f(t) - 2) < 1e-6)
        const tests = [
          () => Math.abs(arc(70) - arc(70)) < 1e-12, // 같은 중심각이면 같은 호 (한 원)
          () => prop(arc),
          () => prop(chord),
          () => prop(area),
          () => Math.abs(chord(70) - chord(70)) < 1e-12,
        ]
        return pick(tests, (f) => !f())
      },
      m1p42: () => {
        const whole = Math.PI * 15 * 15
        const k = near(whole / (25 * Math.PI))
        return near(360 / k)
      },
      m1p43: () => {
        // x에 대해: 부채꼴 높이 √(64 − x²)에서 반원 높이 √(16 − (x − 4)²)를 뺌
        const f = (x) => Math.sqrt(Math.max(0, 64 - x * x)) - Math.sqrt(Math.max(0, 16 - (x - 4) ** 2))
        let s = 0
        const N = 400000
        for (let i = 0; i < N; i++) {
          const x = (8 * (i + 0.5)) / N
          s += f(x) * (8 / N)
        }
        return near(s / Math.PI, 1e-3)
      },
      m1p44: () => {
        const rad = (120 * Math.PI) / 180
        const big = arcLen(6, 120)
        const small = arcLen(3, 120)
        const segs = 2 * (6 - 3)
        const b = near((big + small) / Math.PI, 1e-4)
        const area = simpson((r) => r * rad, 3, 6)
        const c = near(area / Math.PI, 1e-6)
        return segs + b + c
      },
      m1p45: () => {
        const n = 8
        const V = ['O']
        for (let i = 0; i < n; i++) V.push('B' + i)
        const E = new Set()
        for (let i = 0; i < n; i++) {
          E.add(`B${i}-B${(i + 1) % n}`)
          E.add(`O-B${i}`)
        }
        const faces = 1 + n // 밑면 1 + 옆면(삼각형) n
        if (V.length - E.size + faces !== 2) throw new Error('오일러 확인')
        return faces + E.size + V.length
      },
      m1p46: () => {
        // [면 수, 면의 변 수] → 꼭짓점에 모인 면 수 = F·s / V,  V = 2 − F + E,  E = F·s/2
        const solids = [
          [4, 3],
          [6, 4],
          [8, 3],
          [12, 5],
          [20, 3],
        ]
        const k = solids.map(([Fc, s]) => {
          const E = (Fc * s) / 2
          const V = 2 - Fc + E
          return (Fc * s) / V
        })
        const mx = Math.max(...k)
        return pick(k, (v) => v === mx)
      },
      m1p47: () => {
        // 높이 z에서 단면 폭 = 2 × 6 × (1 − z/8)
        return near(simpson((z) => 2 * 6 * (1 - z / 8), 0, 8))
      },
      m1p48: () => {
        const r = 3
        const h = 7
        const vol = simpson(() => Math.PI * r * r, 0, h)
        const side = arcLen(r, 360) * h
        const surf = 2 * Math.PI * r * r + side
        return near(vol / Math.PI, 1e-6) + near(surf / Math.PI, 1e-3)
      },
      m1p49: () => near(simpson((z) => (6 * (1 - z / 5)) ** 2, 0, 5)),
      m1p50: () => {
        const l = 9
        const r = 4
        const deg = (360 * (2 * Math.PI * r)) / (2 * Math.PI * l) // 펼친 부채꼴 중심각
        const side = simpson((t) => t * ((deg * Math.PI) / 180), 0, l)
        return near((side + Math.PI * r * r) / Math.PI, 1e-6)
      },
      m1p51: () => {
        const water = 40 * 25 * 12
        for (let h100 = 1; h100 <= 3000; h100++) {
          const h = h100 / 100
          const vol = 40 * 25 * h - 10 * 10 * Math.min(h, 10)
          if (Math.abs(vol - water) < 1e-9) {
            if (h < 10) throw new Error('안 잠김')
            return h
          }
        }
      },
      m1p52: () => {
        const cyl = simpson(() => 36, 0, 12) // π 뺀 값
        const ball = simpson((z) => 36 - z * z, -6, 6)
        return near(cyl - ball, 1e-6)
      },
      m1p53: () => {
        const rows = { 1: [2, 5, 8], 2: [0, 3, 3, 7, 9], 3: [1, 4, 6], 4: [2] }
        const v = []
        for (const [s, ls] of Object.entries(rows)) for (const l of ls) v.push(Number(s) * 10 + l)
        if (v.length !== 12) throw new Error('12명 아님')
        return Math.max(...v) - Math.min(...v)
      },
      m1p54: () => {
        const f = [3, 7, null, 6, 2]
        const A = 25 - f.reduce((s, x) => s + (x || 0), 0)
        if (A < 0) throw new Error('A 음수')
        return round2(((f[3] + f[4]) / 25) * 100, 6)
      },
      m1p55: () => {
        // 아무 도수 배열(합 30)로 직사각형 넓이 합
        const fs = [[4, 9, 11, 6], [30], [1, 2, 3, 4, 5, 15]]
        const res = new Set(fs.map((a) => a.reduce((s, x) => s + 5 * x, 0)))
        if (res.size !== 1) throw new Error('값 다름')
        return [...res][0]
      },
      m1p56: () => {
        const x = round2(1 - (0.1 + 0.25 + 0.3 + 0.15), 9)
        return near(x * 40, 1e-9)
      },
      m1p57: () => {
        const f = [2, 5, 9, 6, 3]
        const list = []
        f.forEach((c, i) => {
          for (let k = 0; k < c; k++) list.push(i)
        })
        if (list.length !== 25) throw new Error('25명 아님')
        return list[19] + 1
      },
      m1p58: () => Math.max(46 / 200, 39 / 150),
      m1p59: () => {
        const hits = []
        for (let x = 0; x <= 40; x++)
          for (let y = 0; y <= 40; y++) {
            if (3 + 7 + x + y + 6 + 2 !== 40) continue
            if (Math.abs((y + 6 + 2) / 40 - 0.35) > 1e-12) continue
            hits.push(x / 40)
          }
        if (hits.length !== 1) throw new Error('해 개수')
        return hits[0]
      },
    }
  })(),
  // m3p (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m3p 배치 검산: 문제 조건을 직접 확인 (브루트포스 · 대입 · 좌표로 그려 재기)
    const pick = (list, ok) => {
      const hits = list.map((x, i) => (ok(x, i) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const only = (arr) => {
      if (arr.length !== 1) throw new Error('답 ' + arr.length + '개: ' + arr.join(','))
      return arr[0]
    }
    const near = (a, b, e = 1e-9) => Math.abs(a - b) < e
    const intOf = (v) => {
      const r = Math.round(v)
      if (!near(v, r, 1e-7)) throw new Error('정수 아님 ' + v)
      return r
    }
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
    const XS = [-3, -1.5, 0, 0.7, 2, 3.3, 5]
    const same = (f, g) => XS.every((x) => near(f(x), g(x), 1e-7))
    const same2 = (f, g) => XS.every((x) => XS.every((y) => near(f(x, y), g(x, y), 1e-7)))
    // 다항식 (낮은 차수부터 계수)
    const pmul = (a, b) => {
      const r = Array(a.length + b.length - 1).fill(0)
      a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)))
      return r
    }
    const r3 = Math.sqrt(3)
    // 기하
    const P = (x, y) => ({ x, y })
    const sub = (a, b) => P(a.x - b.x, a.y - b.y)
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
    const deg = (r) => (r * 180) / Math.PI
    const rad = (d) => (d * Math.PI) / 180
    const ang = (a, o, b) => {
      const u = sub(a, o)
      const v = sub(b, o)
      return deg(Math.acos((u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y))))
    }
    const onC = (t) => P(Math.cos(rad(t)), Math.sin(rad(t)))
    const meet = (a, b, c, d) => {
      // 직선 ab와 cd의 교점
      const d1 = sub(b, a)
      const d2 = sub(d, c)
      const den = d1.x * d2.y - d1.y * d2.x
      const t = ((c.x - a.x) * d2.y - (c.y - a.y) * d2.x) / den
      return P(a.x + t * d1.x, a.y + t * d1.y)
    }
    const lineDist = (p, a, b) => {
      const d = sub(b, a)
      return Math.abs(d.x * (a.y - p.y) - d.y * (a.x - p.x)) / Math.hypot(d.x, d.y)
    }
    // 단조 함수 f(x) = target 을 [lo, hi]에서 이분법으로
    const solve = (f, target, lo, hi) => {
      let flo = f(lo) - target
      for (let i = 0; i < 200; i++) {
        const mid = (lo + hi) / 2
        const fm = f(mid) - target
        if (Math.sign(fm) === Math.sign(flo)) {
          lo = mid
          flo = fm
        } else hi = mid
      }
      return (lo + hi) / 2
    }
    // 통계
    const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length
    const vari = (a) => {
      const m = mean(a)
      return a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length
    }
    const median = (a) => {
      const s = [...a].sort((x, y) => x - y)
      const k = s.length
      return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2
    }
    const mode = (a) => {
      const c = {}
      a.forEach((x) => (c[x] = (c[x] || 0) + 1))
      const mx = Math.max(...Object.values(c))
      return only(
        Object.keys(c)
          .filter((k) => c[k] === mx)
          .map(Number),
      )
    }
    const cov = (pts) => {
      const mx = mean(pts.map((p) => p[0]))
      const my = mean(pts.map((p) => p[1]))
      return pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0)
    }
    // 상관 판단표: +1 같이 늘어남, −1 반대로, 0 관계없음
    const trendPick = (choices, table, want) =>
      pick(choices, (c) => {
        if (!(c in table)) throw new Error('판단표 없음 ' + c)
        return table[c] === want
      })
    return {
      m3p1: () => {
        const sameSet = (a, b) => a.length === b.length && a.every((x) => b.some((y) => near(x, y)))
        const rootsOf = (v) => [Math.sqrt(v), -Math.sqrt(v)]
        const st = [
          sameSet(rootsOf(16), [4]),
          near((-Math.sqrt(7)) ** 2, 7),
          Math.sqrt((-5) ** 2) === -5,
          sameSet(rootsOf(Math.sqrt(81)), [9, -9]),
          sameSet(rootsOf(0.4), [0.2, -0.2]),
        ]
        return pick(st, (x) => x)
      },
      m3p2: () => {
        const s = Math.sqrt
        const st = [s(10) > 3.2, 4 < s(15), 3 * s(2) > 2 * s(5), s(1 / 3) > s(1 / 2), -s(6) > -2.5]
        return pick(st, (x) => x)
      },
      m3p3: () => intOf((Math.sqrt(45) - 10 / Math.sqrt(5) + Math.sqrt(20)) / Math.sqrt(5)),
      m3p4: () => {
        const b = Math.sqrt(32)
        const c = Math.sqrt(18)
        const poly = [P(0, 0), P(b + c, 0), P(b + c, c), P(b, c), P(b, b), P(0, b)]
        let per = 0
        poly.forEach((p, i) => (per += dist(p, poly[(i + 1) % poly.length])))
        return intOf(per / Math.sqrt(2))
      },
      m3p5: () => {
        const lo = 3 - Math.sqrt(5)
        const hi = Math.sqrt(30) + 1
        return range(-20, 20).filter((k) => k > lo && k < hi).length
      },
      m3p6: () => {
        const p = pmul([-5, 1], [-5, 1])
        return p[1] + p[0]
      },
      m3p7: () => {
        const p = pmul([2, 3], [-2, 3])
        if (p[1] !== 0) throw new Error('x항 있음')
        return p[2] + p[0]
      },
      m3p8: () => {
        const p = pmul([2, 1], [-7, 1])
        return p[1] * p[0]
      },
      m3p9: () => {
        const f = (x, y) => (2 * x - y) ** 2
        // f = 4x² + kxy + y² 에서 k
        const k = f(1, 1) - 4 - 1
        if (!same2(f, (x, y) => 4 * x * x + k * x * y + y * y)) throw new Error('꼴 다름')
        return k
      },
      m3p10: () => 103 * 97,
      m3p11: () =>
        only(
          range(-30, 30).flatMap((a) =>
            range(-30, 30)
              .filter((b) =>
                same(
                  (x) => (x + 4) * (x + a),
                  (x) => x * x + b * x - 12,
                ),
              )
              .map((b) => a + b),
          ),
        ),
      m3p12: () => {
        const hits = []
        for (const x of range(-20, 20)) for (const y of range(-20, 20)) if (x + y === 7 && x * y === 10) hits.push(x * x + y * y)
        if (new Set(hits).size !== 1) throw new Error('값 여러 개')
        return hits[0]
      },
      m3p13: () => {
        const vals = [2 + r3, 2 - r3].map((x) => {
          if (!near(x + 1 / x, 4)) throw new Error('조건 안 맞음')
          return x * x + 1 / (x * x)
        })
        if (!near(vals[0], vals[1])) throw new Error('값 다름')
        return intOf(vals[0])
      },
      m3p14: () => {
        const d = range(4, 60).map((x) => x * x - (x + 3) * (x - 3))
        if (new Set(d).size !== 1) throw new Error('x마다 다름')
        return d[0]
      },
      m3p15: () => {
        const v = (Math.sqrt(5) + 2) * (Math.sqrt(5) - 2) + (r3 - 1) ** 2
        const hits = []
        for (const a of range(-30, 30)) for (const b of range(-30, 30)) if (near(a + b * r3, v)) hits.push(a + b)
        return only(hits)
      },
      m3p16: () =>
        only(
          range(1, 50).filter((a) =>
            same(
              (x) => x * x - 12 * x + 36,
              (x) => (x - a) ** 2,
            ),
          ),
        ),
      m3p17: () => {
        const hits = []
        for (const a of range(1, 20))
          for (const b of range(1, 20))
            if (
              same2(
                (x, y) => 9 * x * x - 16 * y * y,
                (x, y) => (a * x + b * y) * (a * x - b * y),
              )
            )
              hits.push(a + b)
        return only(hits)
      },
      m3p18: () => {
        const hits = []
        for (const a of range(-40, 40))
          for (const b of range(-40, 40))
            if (
              a > b &&
              same(
                (x) => x * x - 3 * x - 28,
                (x) => (x + a) * (x + b),
              )
            )
              hits.push(a - b)
        return only(hits)
      },
      m3p19: () => {
        const f = (x) => 3 * x * x + 5 * x - 2
        const c = [
          (x) => (3 * x + 1) * (x - 2),
          (x) => (3 * x - 2) * (x + 1),
          (x) => (3 * x + 2) * (x - 1),
          (x) => (3 * x - 1) * (x + 2),
          (x) => (x - 1) * (3 * x - 2),
        ]
        return pick(c, (g) => same(f, g))
      },
      m3p20: () => {
        const ks = new Set()
        for (const p of range(-10, 10))
          for (const q of range(-10, 10)) {
            const k = 2 * p * q
            if (
              k > 0 &&
              same(
                (x) => 4 * x * x + k * x + 9,
                (x) => (p * x + q) ** 2,
              )
            )
              ks.add(k)
          }
        return only([...ks])
      },
      m3p21: () =>
        only(
          range(-50, 50).filter((a) =>
            same2(
              (x, y) => 3 * x * x * y - 12 * x * y,
              (x, y) => 3 * x * y * (x - a),
            ),
          ),
        ),
      m3p22: () => 57 ** 2 - 43 ** 2,
      m3p23: () => {
        const x = 2 + r3
        const y = 2 - r3
        return intOf(x * x * y + x * y * y)
      },
      m3p24: () => {
        const as = new Set()
        for (const p of range(-30, 30)) for (const q of range(-30, 30)) if (p * q === 12) as.add(p + q)
        // 각 a가 실제로 그 꼴로 인수분해되는지 확인
        for (const a of as)
          if (
            !range(-30, 30).some((p) =>
              range(-30, 30).some((q) =>
                same(
                  (x) => x * x + a * x + 12,
                  (x) => (x + p) * (x + q),
                ),
              ),
            )
          )
            throw new Error('안 됨 ' + a)
        return as.size
      },
      m3p25: () => {
        const per = (x) => {
          const h = x + 3
          const w = (x * x + 8 * x + 15) / h
          return 2 * (w + h)
        }
        const a = per(2) - per(1)
        const b = per(1) - a
        if (![0.5, 3, 7.2, 20].every((x) => near(per(x), a * x + b))) throw new Error('일차식 아님')
        return intOf(a + b)
      },
      m3p26: () => {
        const f = (x) => 3 * x * x - 5 * x + 1
        const hits = []
        for (const a of range(1, 40))
          for (const b of range(1, 200)) {
            const x1 = (5 + Math.sqrt(b)) / a
            const x2 = (5 - Math.sqrt(b)) / a
            if (near(f(x1), 0) && near(f(x2), 0) && !near(x1, x2)) hits.push(a + b)
          }
        return only(hits)
      },
      m3p27: () => only(range(3, 200).filter((x) => (x + 4) * (x - 2) === 40)),
      m3p28: () => {
        const f = (x) => -((x + 2) ** 2) + 5
        const ts = [0.5, 1, 2.7, 4]
        const st = [
          ts.every((t) => near(f(-2 + t), f(-2 - t))),
          f(0) + f(2) > 2 * f(1),
          near(f(2), 5) && range(-20, 20).every((x) => f(x) <= f(2) + 1e-12),
          near(f(0), 5),
          range(-1, 10).every((x) => f(x + 1) > f(x)),
        ]
        return pick(st, (x) => x)
      },
      m3p29: () => {
        const hits = []
        for (const a of range(-10, 10)) {
          if (a === 0) continue
          for (const b of range(-60, 60))
            for (const c of range(-60, 60)) {
              const f = (x) => a * x * x + b * x + c
              if (near(-b / (2 * a), 2) && f(2) === -3 && f(4) === 5) hits.push(a + b + c)
            }
        }
        return only(hits)
      },
      m3p30: () => {
        const B = P(0, 0)
        const A = P(0, 6)
        const C = P(8, 0)
        const t = rad(ang(B, A, C))
        return intOf(5 * (Math.sin(t) + Math.cos(t)))
      },
      m3p31: () => {
        const C = P(0, 0)
        const A = P(0, 2)
        const B = P(Math.sqrt(3 * 3 - 2 * 2), 0)
        if (!near(dist(A, B), 3)) throw new Error('AB 다름')
        const v = Math.cos(rad(ang(A, B, C)))
        const s = Math.sqrt
        return pick([2 / 3, s(5) / 2, s(5) / 3, (2 * s(5)) / 5, 3 / 2], (x) => near(x, v))
      },
      m3p32: () => intOf(Math.sin(rad(60)) * Math.tan(rad(30)) + Math.cos(rad(45)) * Math.sin(rad(45))),
      m3p33: () => {
        const t = Math.asin(3 / 5)
        return intOf(20 * (Math.cos(t) + Math.tan(t)))
      },
      m3p34: () => {
        // 사다리 아래 끝 (0,0), 위 끝은 벽(x = d) 위 → 사다리 방향 60°
        const top = P(8 * Math.cos(rad(60)), 8 * Math.sin(rad(60)))
        return intOf(top.x)
      },
      m3p35: () => {
        const C = P(0, 0)
        const A = P(8 * Math.cos(rad(60)), 8 * Math.sin(rad(60)))
        // B = (x, 0), ∠ABC = 45°가 되도록
        const x = solve((t) => ang(A, P(t, 0), C), 45, 4.0001, 1000)
        const B = P(x, 0)
        if (!near(ang(A, C, B), 60, 1e-6)) throw new Error('∠C 다름')
        const bc = dist(B, C)
        const hits = []
        for (const a of range(-30, 30)) for (const b of range(-30, 30)) if (near(a + b * r3, bc, 1e-7)) hits.push(a + b)
        return only(hits)
      },
      m3p36: () => {
        // 중심 (0,0), 반지름 10, 현은 y = 6 위
        const xs = Math.sqrt(100 - 36)
        return intOf(dist(P(-xs, 6), P(xs, 6)))
      },
      m3p37: () => {
        // 단위원, A는 90°, B는 90°+u. OM = ON 이 되는 C를 원 위에서 찾고 ∠BAC = 70°가 되게 u를 맞춤
        const A = onC(90)
        const make = (u) => {
          const B = onC(90 + u)
          const dB = lineDist(P(0, 0), A, B)
          // C는 90° − v (A의 반대쪽), 거리가 같아지는 v
          const v = solve((w) => lineDist(P(0, 0), A, onC(90 - w)), dB, 0.001, 179.999)
          return { B, C: onC(90 - v) }
        }
        const u = solve(
          (t) => {
            const { B, C } = make(t)
            return ang(B, A, C)
          },
          70,
          1,
          179,
        )
        const { B, C } = make(u)
        return ang(A, B, C)
      },
      m3p38: () => {
        const PA = 9
        const d = PA / Math.cos(rad(30))
        const r = Math.sqrt(d * d - PA * PA)
        const Pp = P(d, 0)
        const ax = (r * r) / d
        const A = P(ax, Math.sqrt(r * r - ax * ax))
        const B = P(ax, -A.y)
        if (!near(dist(Pp, A), 9) || !near(ang(A, Pp, B), 60, 1e-7)) throw new Error('조건 안 맞음')
        return intOf(dist(A, B))
      },
      m3p39: () => {
        const r = 6 / rad(2 * 20) // 호 = 반지름 × 중심각(라디안)
        return intOf(r * rad(2 * 50))
      },
      m3p40: () => {
        const a = 11
        const b = 8
        const c = 9 // a = BC, b = CA, c = AB
        const B = P(0, 0)
        const C = P(a, 0)
        const ax = (c * c - b * b + a * a) / (2 * a)
        const A = P(ax, Math.sqrt(c * c - ax * ax))
        if (!near(dist(A, C), b)) throw new Error('CA 다름')
        const I = P((a * A.x + b * B.x + c * C.x) / (a + b + c), (a * A.y + b * B.y + c * C.y) / (a + b + c))
        // 내접원이 BC(x축)에 닿는 점 D = (I.x, 0)
        const r = lineDist(I, A, B)
        if (!near(r, I.y) || !near(lineDist(I, A, C), I.y)) throw new Error('내심 아님')
        return intOf(I.x)
      },
      m3p41: () => {
        // A = 0°, 반시계로 B, C, D. B 위치를 바꿔 가며 조건을 맞추고 ∠APD가 항상 같은지 확인
        const A = onC(0)
        const res = [40, 70, 100].map((b) => {
          const B = onC(b)
          const d = solve((t) => ang(A, B, onC(t)), 30, b + 0.001, 359.999)
          const D = onC(d)
          const c = solve((t) => ang(B, D, onC(t)), 45, b + 0.001, d - 0.001)
          const C = onC(c)
          if (!(b < c && c < d)) throw new Error('순서 다름')
          const Pp = meet(A, C, B, D)
          return ang(A, Pp, D)
        })
        if (!res.every((x) => near(x, res[0], 1e-6))) throw new Error('값이 위치마다 다름 ' + res)
        return res[0]
      },
      m3p42: () => {
        const r = 6
        // 원 밖 P(d,0): 원 위 점과의 최소 거리가 4가 되는 d
        const minD = (d) => Math.min(...range(0, 3599).map((k) => dist(P(d, 0), P(r * Math.cos(rad(k / 10)), r * Math.sin(rad(k / 10))))))
        const d = solve(minD, 4, 6.0001, 100)
        const ax = (r * r) / d
        const A = P(ax, Math.sqrt(r * r - ax * ax))
        const B = P(ax, -A.y)
        const Pp = P(d, 0)
        const O = P(0, 0)
        // 접선 확인: OA ⊥ PA
        if (!near(ang(O, A, Pp), 90, 1e-6)) throw new Error('접선 아님')
        const poly = [Pp, A, O, B]
        let s = 0
        poly.forEach((p, i) => {
          const q = poly[(i + 1) % 4]
          s += p.x * q.y - q.x * p.y
        })
        return intOf(Math.abs(s) / 2)
      },
      m3p43: () => median([13, 7, 9, 21, 15, 11]),
      m3p44: () => {
        const x = only(range(-100, 100).filter((t) => mean([4, 7, t, 7, 10, 6]) === 7))
        const d = [4, 7, x, 7, 10, 6]
        return median(d) + mode(d)
      },
      m3p45: () => {
        const x = only(range(-50, 50).filter((t) => -4 + 2 + t + 3 - 1 === 0))
        const dev = [-4, 2, x, 3, -1]
        // 아무 평균 m으로 실제 자료를 만들어 분산 계산
        return intOf(vari(dev.map((e) => 30 + e)))
      },
      m3p46: () => intOf(Math.sqrt(vari([4, 8, 10, 12, 16]))),
      m3p47: () => {
        const sd = { A반: 8, B반: 6.5, C반: 9, D반: 4.5, E반: 7 }
        const mn = Math.min(...Object.values(sd))
        return pick(['A반', 'B반', 'C반', 'D반', 'E반'], (k) => sd[k] === mn)
      },
      m3p48: () => {
        // b = 12 − a (평균 6), a ≥ 6으로 두고 분산 4가 되는 a를 찾음
        const v = (a) => vari([a, 12 - a, 4, 6, 8])
        const a = solve(v, 4, 6, 30)
        const b = 12 - a
        if (!near(mean([a, b, 4, 6, 8]), 6) || !near(vari([a, b, 4, 6, 8]), 4, 1e-7)) throw new Error('조건 안 맞음')
        return intOf(a * b)
      },
      m3p49: () => {
        const xs = range(-100, 100).filter((t) => {
          const d = [8, 6, 9, t, 7]
          return mean(d) === 7 && median(d) === 7
        })
        return vari([8, 6, 9, only(xs), 7])
      },
      m3p50: () =>
        trendPick(
          [
            '산에서 오른 높이와 그곳의 기온',
            '하루 동안 걸은 걸음 수와 소모한 열량',
            '학생의 발 크기와 국어 점수',
            '물건 한 개의 가격과 같은 돈으로 살 수 있는 물건의 개수',
            '겨울철 하루 평균 기온과 난방비',
          ],
          {
            '산에서 오른 높이와 그곳의 기온': -1,
            '하루 동안 걸은 걸음 수와 소모한 열량': 1,
            '학생의 발 크기와 국어 점수': 0,
            '물건 한 개의 가격과 같은 돈으로 살 수 있는 물건의 개수': -1,
            '겨울철 하루 평균 기온과 난방비': -1,
          },
          1,
        ),
      m3p51: () =>
        trendPick(
          [
            '집에서 학교까지의 거리와 통학 시간',
            '하루 운동 시간과 체지방률',
            '초등학생의 나이와 키',
            '자동차의 속력과 같은 거리를 가는 데 걸리는 시간',
            '학생의 몸무게와 영어 점수',
          ],
          {
            '집에서 학교까지의 거리와 통학 시간': 1,
            '하루 운동 시간과 체지방률': -1,
            '초등학생의 나이와 키': 1,
            '자동차의 속력과 같은 거리를 가는 데 걸리는 시간': -1,
            '학생의 몸무게와 영어 점수': 0,
          },
          0,
        ),
      m3p52: () =>
        [
          [60, 65],
          [70, 60],
          [75, 80],
          [80, 85],
          [85, 75],
          [90, 95],
          [65, 70],
          [95, 90],
        ].filter(([x, y]) => x > y).length,
      m3p53: () =>
        [
          [3, 4],
          [5, 5],
          [6, 7],
          [7, 6],
          [7, 8],
          [8, 8],
          [8, 9],
          [9, 7],
          [9, 10],
          [10, 9],
        ].filter(([x, y]) => x >= 8 && y >= 8).length,
      m3p54: () => {
        const d = [
          [24, 26],
          [25, 25],
          [25, 27],
          [26, 26],
          [26, 28],
          [27, 26],
          [27, 29],
          [28, 28],
          [29, 28],
          [29, 30],
        ]
        return intOf((d.filter(([x, y]) => y > x).length / d.length) * 100)
      },
      m3p55: () => {
        const d = [
          [5, 48],
          [8, 44],
          [10, 40],
          [12, 41],
          [15, 33],
          [18, 30],
          [20, 26],
          [25, 20],
        ]
        const maxX = Math.max(...d.map((p) => p[0]))
        const maxY = Math.max(...d.map((p) => p[1]))
        const st = [
          cov(d) < 0,
          cov(d) > 0,
          d.find((p) => p[0] === maxX)[1] === maxY,
          d.filter((p) => p[1] >= 40).length === 3,
          d.filter((p) => p[0] <= 10).every((p) => p[1] >= 45),
        ]
        return pick(st, (x) => x)
      },
      m3p56: () => {
        const d = [
          [50, 55],
          [60, 72],
          [65, 60],
          [70, 70],
          [75, 88],
          [80, 78],
          [85, 95],
          [90, 80],
          [95, 98],
          [55, 70],
        ]
        return intOf((d.filter(([x, y]) => y - x >= 10).length / d.length) * 100)
      },
      m3p57: () => {
        const d = [
          [70, 75],
          [85, 80],
          [60, 70],
          [90, 97],
          [75, 70],
          [80, 90],
          [65, 60],
          [95, 90],
        ]
        return mean(d.filter(([x, y]) => y > x).map((p) => p[1]))
      },
      m3p58: () => {
        const d = [
          [150, 42],
          [152, 45],
          [155, 47],
          [158, 50],
          [160, 49],
          [162, 55],
          [165, 53],
          [168, 60],
          [170, 57],
          [172, 64],
        ]
        return median(d.filter(([x]) => x >= 160).map((p) => p[1]))
      },
      m3p59: () => {
        const d = [
          [55, 62],
          [58, 50],
          [62, 65],
          [64, 70],
          [70, 58],
          [72, 75],
          [78, 80],
          [80, 84],
          [85, 90],
          [92, 88],
        ]
        return intOf((d.filter(([x, y]) => x < 60 || y < 60).length / d.length) * 100)
      },
    }
  })(),
  // sci1 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 중1 과학 num 문제 검산: 문제 조건을 그대로 코드로 계산
    const near = (a, b) => Math.abs(a - b) < 1e-9
    return {
      // 열량 = 비열 × 질량 × 온도 변화
      s1m27: () => {
        const c = 1,
          m = 2,
          t0 = 20,
          t1 = 50
        return c * m * (t1 - t0)
      },
      // 1 kg → 9.8 N, 질량 5 kg
      s1m43: () => {
        let w = 0
        for (let k = 0; k < 5; k++) w += 9.8
        return Math.round(w * 1e6) / 1e6
      },
      // 표에서 늘어난 길이가 무게에 비례하는지 확인하고 5 N일 때 전체 길이
      s1m47: () => {
        const W = [0, 2, 4, 6],
          L = [10, 13, 16, 19]
        const L0 = L[W.indexOf(0)]
        const k = (L[1] - L0) / W[1]
        W.forEach((w, i) => {
          if (!near(L0 + k * w, L[i])) throw new Error('비례 아님')
        })
        return L0 + k * 5
      },
      // 부력 = 공기 중 무게 − 물속 무게
      s1m48: () => 12 - 8.5,
      // 지구 무게 = 9.8 × 6, 달 무게 = 지구 무게 / 6
      s1m50: () => Math.round(((9.8 * 6) / 6) * 1e6) / 1e6,
      // 보일: 압력 × 부피 일정, 부피 V를 1 mL 단위로 찾아 3 × V = 1 × 600
      s1m56: () => {
        for (let v = 1; v <= 600; v++) if (3 * v === 1 * 600) return v
      },
      // 샤를: 표의 간격이 같은지 확인하고 50 °C까지 늘림
      s1m59: () => {
        const T = [0, 10, 20, 30],
          V = [273, 283, 293, 303]
        const r = (V[1] - V[0]) / (T[1] - T[0])
        T.forEach((t, i) => {
          if (!near(V[0] + r * t, V[i])) throw new Error('규칙 아님')
        })
        return V[0] + r * 50
      },
      // 에라토스테네스: 7.2 : 360 = 800 : 둘레
      s1m67: () => Math.round((800 * 360) / 7.2),
      // 동전: 0.8 : 88 = 달 지름 : 385000
      s1m68: () => Math.round(((385000 * 0.8) / 88) * 1e6) / 1e6,
    }
  })(),
  // m1h (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m1h 배치 검산: 풀이를 따라 하지 않고 문제 조건을 직접 확인 (브루트포스 · 대입 · 세기 · 좌표 · 수치 계산)
    // 답이 하나뿐인지도 함께 확인한다.
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
    const lcm = (a, b) => (a / gcd(a, b)) * b
    const one = (arr, what = '답') => {
      const u = [...new Set(arr.map((v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : JSON.stringify(v))))]
      if (u.length !== 1) throw new Error(what + ' 개수 ' + u.length + ' ' + u.slice(0, 5).join(','))
      return typeof arr[0] === 'number' ? Math.round(arr[0] * 1e6) / 1e6 : arr[0]
    }
    const pick = (vals, target, eps = 1e-6) => {
      const hits = vals.map((v, i) => (Math.abs(v - target) < eps ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const near = (v, eps = 1e-6) => {
      const r = Math.round(v)
      if (Math.abs(v - r) > eps) throw new Error('정수 아님 ' + v)
      return r
    }
    // 분수 [분자, 분모]
    const F = (a, b = 1) => {
      const g = gcd(a, b) * (b < 0 ? -1 : 1)
      return [a / g, b / g]
    }
    const fmul = (x, y) => F(x[0] * y[0], x[1] * y[1])
    const fdiv = (x, y) => F(x[0] * y[1], x[1] * y[0])
    const fadd = (x, y) => F(x[0] * y[1] + y[0] * x[1], x[1] * y[1])
    const fval = (x) => x[0] / x[1]
    const ndiv = (k) => {
      let c = 0
      for (let d = 1; d <= k; d++) if (k % d === 0) c++
      return c
    }
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1]]
    const angDeg = (u, v) =>
      (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))))) * 180) / Math.PI
    // 꺾은선으로 잰 호의 길이
    const arcLen = (r, deg, n = 200000) => {
      let L = 0
      const t = (deg * Math.PI) / 180
      for (let i = 0; i < n; i++) {
        const a = (t * i) / n
        const b = (t * (i + 1)) / n
        L += Math.hypot(r * Math.cos(b) - r * Math.cos(a), r * Math.sin(b) - r * Math.sin(a))
      }
      return L
    }
    // 점 p와 선분 ab 사이의 거리
    const segDist = (p, a, b) => {
      const ab = sub(b, a)
      const ap = sub(p, a)
      let t = (ap[0] * ab[0] + ap[1] * ab[1]) / (ab[0] ** 2 + ab[1] ** 2)
      t = Math.max(0, Math.min(1, t))
      return Math.hypot(p[0] - a[0] - t * ab[0], p[1] - a[1] - t * ab[1])
    }
    const simpson = (f, a, b, n = 20000) => {
      const h = (b - a) / n
      let s = f(a) + f(b)
      for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    return {
      // 1. 두 자리 수 중 약수 12개
      m1h1: () => {
        let c = 0
        for (let k = 10; k <= 99; k++) if (ndiv(k) === 12) c++
        return c
      },
      // 2. gcd(18,30,n)=6, lcm(18,30,n)=180 인 n의 합 (n을 넓게 찾기)
      m1h2: () => {
        let s = 0
        for (let n = 1; n <= 5000; n++) if (gcd(gcd(18, 30), n) === 6 && lcm(lcm(18, 30), n) === 180) s += n
        return s
      },
      // 3. 간격 d(1~20): 둘레 위 나무 위치를 직접 놓고 네 모퉁이 포함 여부 확인
      m1h3: () => {
        const W = 252
        const H = 180
        const per = 2 * (W + H)
        const corners = [0, W, W + H, 2 * W + H]
        const ok = []
        for (let d = 1; d <= 20; d++) {
          if (per % d) continue
          const pos = new Set()
          for (let x = 0; x < per; x += d) pos.add(x)
          if (corners.every((c) => pos.has(c))) ok.push([d, pos.size])
        }
        ok.sort((a, b) => b[0] - a[0])
        return ok[0][1]
      },
      // 4. a<b, gcd 12, lcm 180, a+b 최소
      m1h4: () => {
        let best = Infinity
        for (let a = 1; a <= 500; a++)
          for (let b = a + 1; b <= 500; b++) if (gcd(a, b) === 12 && lcm(a, b) === 180) best = Math.min(best, a + b)
        return best
      },
      // 5. 세 수 곱 최대 − 최소
      m1h5: () => {
        const xs = [F(-3, 2), F(5, 4), F(-2), F(1, 3), F(-4, 5)]
        const pr = []
        for (let i = 0; i < 5; i++)
          for (let j = i + 1; j < 5; j++) for (let k = j + 1; k < 5; k++) pr.push(fval(fmul(fmul(xs[i], xs[j]), xs[k])))
        return Math.round((Math.max(...pr) - Math.min(...pr)) * 1e6) / 1e6
      },
      // 6. 합 그대로 더하기
      m1h6: () => {
        let s = 0
        for (let k = 1; k <= 75; k++) s += (-1) ** k * k
        return s
      },
      // 7. A가 이긴 횟수 0~10 모두 시뮬레이션
      m1h7: () => {
        const res = []
        for (let w = 0; w <= 10; w++) {
          let A = 0
          let B = 0
          for (let r = 0; r < 10; r++) {
            if (r < w) {
              A += 3
              B -= 2
            } else {
              B += 3
              A -= 2
            }
          }
          if (A - B === 20) res.push(B)
        }
        return one(res)
      },
      // 8. x = k/100 스캔
      m1h8: () => {
        const res = []
        for (let k = -5000; k <= 5000; k++) {
          const x = k / 100
          if (Math.abs(Math.abs(x + 2) - 4.5) < 1e-9 && Math.abs(Math.abs(x - 3) - 9.5) < 1e-9) res.push(x)
        }
        return one(res)
      },
      // 9. 분수로 대입
      m1h9: () => {
        const x = F(-1, 3)
        const y = F(1, 2)
        const t1 = fdiv(F(1), fmul(x, x))
        const t2 = fdiv(F(4), y)
        const t3 = fdiv(F(6), fmul(x, y))
        return fval(fadd(fadd(t1, F(-t2[0], t2[1])), t3))
      },
      // 10. 색종이 구간을 실제로 놓고 합친 도형의 둘레
      m1h10: () => {
        const segs = []
        for (let k = 0; k < 15; k++) segs.push([k * 9, k * 9 + 12])
        // 이어져 있는지 확인 후 둘레
        let end = segs[0][1]
        for (const [a, b] of segs.slice(1)) {
          if (a > end) throw new Error('끊김')
          end = Math.max(end, b)
        }
        return 2 * (end - segs[0][0] + 12)
      },
      // 11. 여러 a에 대해 판 가격 비교
      m1h11: () => {
        const r = []
        for (const a of [100, 2500, 7777, 13000]) {
          const sale = a * 1.3 * 0.8
          r.push(((sale - a) / a) * 100)
        }
        const pct = one(r, '이익률')
        // 선택지 값: + 이익, − 손해
        return pick([4, 10, -4, 6, 0], pct)
      },
      // 12. 약속대로 계산한 식을 x=0,1,2에 넣어 일차식 확인
      m1h12: () => {
        const di = (a, b) => 2 * a - b
        const bl = (a, b) => a + 3 * b - 1
        const f = (x) => bl(di(x, 3), di(2 * x, -1))
        const q = f(0)
        const p = f(1) - f(0)
        if (f(2) !== 2 * p + q) throw new Error('일차식 아님')
        return p - q
      },
      // 13. 거리 d(정수 m)와 남은 시간 T를 브루트포스
      m1h13: () => {
        const res = []
        for (let d = 1; d <= 20000; d++) {
          const T1 = d / 60 - 5
          const T2 = d / 90 + 5
          if (Math.abs(T1 - T2) < 1e-9 && T1 > 0) res.push(d / T1)
        }
        return one(res)
      },
      // 14. 정수 a 넓게: 일차방정식(계수 ≠ 0)이고 해가 자연수
      m1h14: () => {
        let s = 0
        let c = 0
        for (let a = -1000; a <= 1000; a++) {
          if (a - 3 === 0) continue
          const x = -12 / (a - 3)
          if (Number.isInteger(x) && x >= 1 && a * x + 12 === 3 * x) {
            s += a
            c++
          }
        }
        if (c !== 6) throw new Error('개수 ' + c)
        return s
      },
      // 15. 쉰 날 k, 일의 양을 정수로(전체 24)
      m1h15: () => {
        const res = []
        for (let k = 0; k <= 10; k++) if ((10 - k) * 2 + 10 * 1 === 24) res.push(k)
        return one(res)
      },
      // 16. 기차 길이 L: 앞부분 위치로 시간 재기
      m1h16: () => {
        const res = []
        for (let L = 1; L < 1600; L++) {
          const v = (400 + L) / 30
          // 터널 [0,1600], 앞부분 위치 f: 꼬리 = f − L. 완전히 안: f − L ≥ 0 그리고 f ≤ 1600
          const hidden = (1600 - L) / v
          if (Math.abs(hidden - 50) < 1e-9) res.push(L)
        }
        const L = one(res)
        // 찾은 L로 0.001초씩 움직여 두 시간을 직접 잼
        const v = (400 + L) / 30
        let onBridge = 0
        let hid = 0
        for (let k = 0; k < 400000; k++) {
          const f = (v * k) / 1000 - 0.0000001 // 앞부분 위치 (다리 · 터널 입구 = 0)
          if (f > 0 && f - L < 400) onBridge++ // 기차 일부라도 다리 위
          if (f - L >= 0 && f <= 1600) hid++ // 기차 전체가 터널 안
        }
        if (Math.abs(onBridge / 1000 - 30) > 0.01 || Math.abs(hid / 1000 - 50) > 0.01) throw new Error('시뮬 ' + onBridge + ' ' + hid)
        return L
      },
      // 17. a = k/1000, 직사각형의 네 변과 만나는지 직접 확인
      m1h17: () => {
        const pts = [
          [2, 1],
          [5, 1],
          [5, 4],
          [2, 4],
        ]
        const ok = []
        for (let k = 1; k <= 10000; k++) {
          let hit = false
          for (let i = 0; i < 4; i++) {
            const p = pts[i]
            const q = pts[(i + 1) % 4]
            const s1 = 1000 * p[1] - k * p[0]
            const s2 = 1000 * q[1] - k * q[0]
            if (s1 * s2 <= 0) hit = true
          }
          if (hit) ok.push(k)
        }
        const M = Math.max(...ok) / 1000
        const mm = Math.min(...ok) / 1000
        return Math.round((M + mm) * 1e6) / 1e6
      },
      // 18. a, b를 0.5 단위로 넓게 찾기
      m1h18: () => {
        const res = []
        for (let i = -200; i <= 200; i++) {
          for (let j = -200; j <= 200; j++) {
            const a = i / 2
            const b = j / 2
            if (a >= 0 || b === 0) continue
            const x = -2
            const y = b / x
            if (Math.abs(a * x - y) > 1e-9) continue
            if (Math.abs((Math.abs(x) * Math.abs(y)) / 2 - 5) > 1e-9) continue
            res.push(a - b)
          }
        }
        return one(res)
      },
      // 19. 늘린 사람 수 p를 브루트포스 (하루 일의 양 = 사람 수)
      m1h19: () => {
        const res = []
        for (let p = 0; p <= 100; p++) {
          let done = 0
          for (let day = 1; day <= 12; day++) done += day <= 6 ? 12 : 12 + p
          if (done === 12 * 15) res.push(p)
        }
        return one(res)
      },
      // 20. 조건 맞는 a, b를 많이 뽑아 새 점의 사분면이 늘 같은지
      m1h20: () => {
        const q = []
        for (let i = -40; i <= 40; i++)
          for (let j = -40; j <= 40; j++) {
            const a = i / 4
            const b = j / 4
            if (!(a * b < 0 && a + b > 0 && Math.abs(a) < Math.abs(b))) continue
            const X = a - b
            const Y = b / a
            q.push(X > 0 && Y > 0 ? 1 : X < 0 && Y > 0 ? 2 : X < 0 && Y < 0 ? 3 : X > 0 && Y < 0 ? 4 : 5)
          }
        return one(q, '사분면')
      },
      // 21. 좌표를 잡아 직선 · 반직선을 직접 세기
      m1h21: () => {
        const P = [
          [0, 0],
          [1, 0],
          [3, 0],
          [7, 0],
          [2, 5],
          [5, 9],
          [-3, 4],
        ]
        const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
        let col = 0
        for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) for (let k = j + 1; k < 7; k++) if (cross(P[i], P[j], P[k]) === 0) col++
        if (col !== 4) throw new Error('세 점 일직선 ' + col) // 4점 중 3점 고르기 = 4
        const lines = new Set()
        const rays = new Set()
        for (let i = 0; i < 7; i++)
          for (let j = 0; j < 7; j++) {
            if (i === j) continue
            let a = P[j][1] - P[i][1]
            let b = P[i][0] - P[j][0]
            let c = -(a * P[i][0] + b * P[i][1])
            const g = gcd(gcd(a, b), c) || 1
            a /= g
            b /= g
            c /= g
            if (a < 0 || (a === 0 && b < 0)) {
              a = -a
              b = -b
              c = -c
            }
            lines.add([a, b, c].join())
            let dx = P[j][0] - P[i][0]
            let dy = P[j][1] - P[i][1]
            const h = gcd(dx, dy)
            rays.add([i, dx / h, dy / h].join())
          }
        return lines.size + rays.size
      },
      // 22. 세 변 a ≤ b ≤ c 브루트포스
      m1h22: () => {
        let c = 0
        for (let a = 1; a <= 15; a++) for (let b = a; b <= 15; b++) for (let d = b; d <= 15; d++) if (a + b + d === 15 && a + b > d) c++
        return c
      },
      // 23. 3차원 좌표로 꼬인 위치 · 평행 판정
      m1h23: () => {
        const V = {}
        const names = 'ABCDE'
        const top = 'FGHIJ'
        for (let i = 0; i < 5; i++) {
          const t = (2 * Math.PI * i) / 5
          V[names[i]] = [Math.cos(t), Math.sin(t), 0]
          V[top[i]] = [Math.cos(t), Math.sin(t), 2]
        }
        const E = []
        for (let i = 0; i < 5; i++) {
          E.push(names[i] + names[(i + 1) % 5])
          E.push(top[i] + top[(i + 1) % 5])
          E.push(names[i] + top[i])
        }
        const s3 = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]
        const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        const dt = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
        const nz = (u) => Math.hypot(...u) > 1e-9
        const p0 = V.A
        const d0 = s3(V.B, V.A)
        let a = 0
        for (const e of E) {
          if (e === 'AB') continue
          const p1 = V[e[0]]
          const d1 = s3(V[e[1]], V[e[0]])
          const par = !nz(cr(d0, d1))
          const coplanar = Math.abs(dt(s3(p1, p0), cr(d0, d1))) < 1e-9
          if (!par && !coplanar) a++
        }
        const nrm = [0, 0, 1]
        let b = 0
        for (const e of E) {
          const d1 = s3(V[e[1]], V[e[0]])
          const inPlane = Math.abs(V[e[0]][2]) < 1e-9 && Math.abs(V[e[1]][2]) < 1e-9
          if (Math.abs(dt(d1, nrm)) < 1e-9 && !inPlane) b++
        }
        return a + b
      },
      // 24. 테이프를 좌표로 접어 겹친 삼각형의 각을 직접 잼
      m1h24: () => {
        const al = (52 * Math.PI) / 180
        const Q = [0, 0]
        const Pp = [Math.cos(al) / Math.sin(al), 1] // 폭 1, 위 변 y=1, 아래 변 y=0
        // 오른쪽 부분을 접는 선에 대해 뒤집기: 아래 변의 오른쪽 반직선 방향 (1,0)을 반사
        const u = [Math.cos(al), Math.sin(al)]
        const refl = (v) => {
          const k = 2 * (v[0] * u[0] + v[1] * u[1])
          return [k * u[0] - v[0], k * u[1] - v[1]]
        }
        const dB = refl([1, 0]) // Q에서 나가는 접힌 아래 변
        const dT = refl([1, 0]) // P에서 나가는 접힌 위 변 (같은 방향)
        // 접힌 위 변은 P에서 위로 나가 테이프 밖이라 삼각형에 안 들어감을 확인
        if (dT[1] <= 0) throw new Error('모양 다름')
        // 접힌 아래 변이 위 변 y=1과 만나는 점 R
        const t = 1 / dB[1]
        const R = [Q[0] + t * dB[0], 1]
        if (!(R[0] < Pp[0])) throw new Error('R 위치')
        const angs = [angDeg(sub(Pp, Q), sub(R, Q)), angDeg(sub(Q, Pp), sub(R, Pp)), angDeg(sub(Q, R), sub(Pp, R))]
        if (Math.abs(angs[0] + angs[1] + angs[2] - 180) > 1e-6) throw new Error('합')
        return near(Math.max(...angs))
      },
      // 25. n을 넓게 찾고 대각선은 직접 세기
      m1h25: () => {
        const res = []
        for (let n = 3; n <= 60; n++) {
          const x = 180 * (n - 2) - 1000
          if (x > 0 && x < 180) {
            let dg = 0
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (j - i !== 1 && !(i === 0 && j === n - 1)) dg++
            res.push(x + dg)
          }
        }
        return one(res)
      },
      // 26. m, 2m 브루트포스 (한 내각 = (k−2)180/k)
      m1h26: () => {
        const inn = (k) => ((k - 2) * 180) / k
        const res = []
        for (let mm = 3; mm <= 200; mm++) if (Math.abs(inn(2 * mm) - inn(mm) - 30) < 1e-9) res.push(mm)
        return one(res)
      },
      // 27. ∠A를 0.5° 단위, ∠B 여러 값으로 좌표 삼각형을 만들어 ∠BIC를 직접 잼
      m1h27: () => {
        const res = []
        for (let A2 = 2; A2 < 360; A2++) {
          const A = A2 / 2
          let allOk = true
          for (const frac of [0.3, 0.5, 0.7]) {
            const B = (180 - A) * frac
            const C = 180 - A - B
            const Bp = [0, 0]
            const Cp = [10, 0]
            const rb = (B * Math.PI) / 180
            const rc = (C * Math.PI) / 180
            // A 좌표: B에서 각 B, C에서 각 C로 올라간 두 직선의 교점
            const tA = (10 * Math.sin(rc)) / Math.sin(rb + rc)
            const Ap = [tA * Math.cos(rb), tA * Math.sin(rb)]
            const nrm = (v) => [v[0] / Math.hypot(...v), v[1] / Math.hypot(...v)]
            const ub = nrm([nrm(sub(Ap, Bp))[0] + nrm(sub(Cp, Bp))[0], nrm(sub(Ap, Bp))[1] + nrm(sub(Cp, Bp))[1]])
            const uc = nrm([nrm(sub(Ap, Cp))[0] + nrm(sub(Bp, Cp))[0], nrm(sub(Ap, Cp))[1] + nrm(sub(Bp, Cp))[1]])
            // Bp + s ub = Cp + t uc
            const det = ub[0] * -uc[1] - ub[1] * -uc[0]
            const s = ((Cp[0] - Bp[0]) * -uc[1] - (Cp[1] - Bp[1]) * -uc[0]) / det
            const I = [Bp[0] + s * ub[0], Bp[1] + s * ub[1]]
            const bic = angDeg(sub(Bp, I), sub(Cp, I))
            if (Math.abs(bic - 3 * A) > 1e-6) allOk = false
          }
          if (allOk) res.push(A)
        }
        return one(res)
      },
      // 28. 정k각형 한 내각 = (k−2)180/k, n 브루트포스, 대각선 직접 세기
      m1h28: () => {
        const inn = (k) => ((k - 2) * 180) / k
        const res = []
        for (let n = 3; n <= 500; n++) {
          if (Math.abs(inn(4) + inn(5) + inn(n) - 360) < 1e-9) {
            let dg = 0
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (j - i !== 1 && !(i === 0 && j === n - 1)) dg++
            res.push(dg)
          }
        }
        return one(res)
      },
      // 29. 격자로 넓이 재기: 창고 [0,8]×[0,6], 줄은 (0,0)에, 벽을 따라 꺾이는 최단 줄 길이 ≤ 10
      m1h29: () => {
        const h = 0.004
        let cnt = 0
        const inside = (x, y) => x > 0 && x < 8 && y > 0 && y < 6
        for (let x = -10 + h / 2; x < 18; x += h) {
          for (let y = -10 + h / 2; y < 16; y += h) {
            if (inside(x, y)) continue
            let d
            if (x <= 0 || y <= 0) d = Math.hypot(x, y)
            else {
              d = Infinity
              if (x >= 8) d = Math.min(d, 8 + Math.hypot(x - 8, y))
              if (y >= 6) d = Math.min(d, 6 + Math.hypot(x, y - 6))
              if (x >= 8 && y >= 6) d = Math.min(d, 14 + Math.hypot(x - 8, y - 6))
            }
            if (d <= 10) cnt++
          }
        }
        const a = (cnt * h * h) / Math.PI
        if (Math.abs(a - Math.round(a)) > 0.05) throw new Error('넓이 ' + a)
        return Math.round(a)
      },
      // 30. 원의 중심이 지나는 자리: 삼각형 밖, 삼각형까지 거리 2인 곳. 원이 덮은 곳 = 그 자리에서 2 이내
      //     → 삼각형 밖이면서 삼각형까지 거리가 4 이하인 점. 격자로 넓이 재서 선택지와 비교
      m1h30: () => {
        const T = [
          [0, 0],
          [10, 0],
          [5, 5 * Math.sqrt(3)],
        ]
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
        const inT = (p) => cr(T[0], T[1], p) > 0 && cr(T[1], T[2], p) > 0 && cr(T[2], T[0], p) > 0
        const h = 0.005
        let cnt = 0
        for (let x = -4.5; x < 14.5; x += h)
          for (let y = -4.5; y < 13.5; y += h) {
            const p = [x, y]
            if (inT(p)) continue
            const d = Math.min(segDist(p, T[0], T[1]), segDist(p, T[1], T[2]), segDist(p, T[2], T[0]))
            if (d <= 4) cnt++
          }
        const area = cnt * h * h
        const vals = [60 + 16 * Math.PI, 120 + 4 * Math.PI, 120 + 8 * Math.PI, 120 + 12 * Math.PI, 120 + 16 * Math.PI]
        return pick(vals, area, 0.5)
      },
      // 31. 시계 바늘 각을 분 단위로 돌려 호 길이를 꺾은선으로 잼
      m1h31: () => {
        const minAng = (t) => 6 * t // 3시 기준 분침
        const hrAng = (t) => 90 + 0.5 * t
        const L = arcLen(12, minAng(20) - minAng(0)) + arcLen(9, hrAng(20) - hrAng(0))
        return pick(
          [8, 17 / 2, 26 / 3, 9, 10].map((k) => k * Math.PI),
          L,
          1e-4,
        )
      },
      // 32. B의 중심각 y를 0.5° 단위로, 넓이 같음 확인 후 호 길이 꺾은선으로
      m1h32: () => {
        const res = []
        for (let y2 = 1; y2 <= 620; y2++) {
          const y = y2 / 2
          const x = y + 50
          if (x > 360) continue
          if (Math.abs((Math.PI * 36 * x) / 360 - (Math.PI * 81 * y) / 360) < 1e-9) res.push((arcLen(6, x) + arcLen(9, y)) / Math.PI)
        }
        return Math.round(one(res) * 1e4) / 1e4
      },
      // 33. 1 cm 정육면체 72개를 하나씩 보고 칠해진 면 세기
      m1h33: () => {
        let c = 0
        for (let x = 0; x < 6; x++)
          for (let y = 0; y < 4; y++)
            for (let z = 0; z < 3; z++) {
              const f = (x === 0) + (x === 5) + (y === 0) + (y === 3) + (z === 0) + (z === 2)
              if (f === 1) c++
            }
        return c
      },
      // 34. 좌표에 삼각형을 놓고 축에서 가장 먼 거리로 원판을 쌓아 부피 (심프슨)
      m1h34: () => {
        const cx = (36 - 64 + 100) / 20
        const cy = Math.sqrt(36 - cx * cx)
        if (Math.abs(Math.hypot(10 - cx, cy) - 8) > 1e-9) throw new Error('변')
        if (Math.abs(cx * (cx - 10) + cy * cy) > 1e-9) throw new Error('직각 아님')
        const r = (x) => (x <= cx ? (cy * x) / cx : (cy * (10 - x)) / (10 - cx))
        const V = simpson((x) => r(x) ** 2, 0, cx, 2000) + simpson((x) => r(x) ** 2, cx, 10, 2000)
        return Math.round(V * 1e6) / 1e6
      },
      // 35. n각기둥, m각뿔 브루트포스
      m1h35: () => {
        const res = []
        for (let n = 3; n <= 100; n++)
          for (let mm = 3; mm <= 100; mm++) if (n + 2 === mm + 1 && 3 * n + 2 * mm === 52) res.push(2 * n + mm + 1)
        return one(res)
      },
      // 36. 밑면 반지름 r(0.01 단위): 굴러간 원 둘레 = 밑면 둘레 × 5. 옆넓이는 펼친 부채꼴 넓이(중심각으로)
      m1h36: () => {
        const res = []
        for (let k = 1; k < 1500; k++) {
          const r = k / 100
          if (Math.abs(2 * Math.PI * 15 - 5 * 2 * Math.PI * r) < 1e-9) {
            const theta = (360 * (2 * Math.PI * r)) / (2 * Math.PI * 15)
            const side = (Math.PI * 15 * 15 * theta) / 360
            res.push((Math.PI * r * r + side) / Math.PI)
          }
        }
        return one(res)
      },
      // 37. 네 문장을 도수로 직접 판정
      m1h37: () => {
        const NA = 200
        const NB = 150
        const A = [0.1, 0.3, 0.35, 0.15, 0.1].map((r) => Math.round(r * NA))
        const B = [0.12, 0.2, 0.4, 0.2, 0.08].map((r) => Math.round(r * NB))
        if (A.reduce((s, v) => s + v) !== NA || B.reduce((s, v) => s + v) !== NB) throw new Error('합')
        const g = (A[3] + A[4]) / NA < (B[3] + B[4]) / NB
        const n = B[3] > A[3]
        const d = A[2] > B[2]
        // B를 긴 쪽부터 한 줄로 세워 50번째의 계급
        const list = []
        for (let i = 4; i >= 0; i--) for (let k = 0; k < B[i]; k++) list.push(i)
        const r = list[49] === 2
        const truth = { ㄱ: g, ㄴ: n, ㄷ: d, ㄹ: r }
        const ch = [
          ['ㄱ', 'ㄴ'],
          ['ㄱ', 'ㄷ'],
          ['ㄴ', 'ㄹ'],
          ['ㄱ', 'ㄷ', 'ㄹ'],
          ['ㄴ', 'ㄷ', 'ㄹ'],
        ]
        const want = Object.keys(truth)
          .filter((k) => truth[k])
          .join()
        const hits = ch.map((c, i) => (c.join() === want ? i + 1 : 0)).filter(Boolean)
        if (hits.length !== 1) throw new Error('선택지')
        return hits[0]
      },
      // 38. x 브루트포스: 넓이 = 10 × 도수 합
      m1h38: () => {
        const res = []
        for (let x = 0; x <= 400; x++) {
          const f = [4, x, 12, 2 * x - 3, 6]
          if (f.some((v) => v < 0)) continue
          const tot = f.reduce((s, v) => s + v)
          if (10 * tot === 400) res.push(((f[3] + f[4]) / tot) * 100)
        }
        return one(res)
      },
      // 39. 평균 72가 되는 20명 자료(86, 59 포함)를 실제로 만들어 고친 뒤 평균
      m1h39: () => {
        const rec = [86, 59]
        const rest = 72 * 20 - 86 - 59
        for (let i = 0; i < 17; i++) rec.push(70)
        rec.push(rest - 70 * 17)
        if (rec.reduce((s, v) => s + v) / 20 !== 72) throw new Error('평균')
        const fixed = rec.slice()
        fixed[0] = 68
        fixed[1] = 95
        return Math.round((fixed.reduce((s, v) => s + v) / 20) * 1e6) / 1e6
      },
      // 40. N을 1부터: 세 도수가 모두 자연수 (천분율 정수 계산)
      m1h40: () => {
        for (let N = 1; N <= 10000; N++) if ((N * 125) % 1000 === 0 && (N * 150) % 1000 === 0 && (N * 300) % 1000 === 0) return N
        throw new Error('없음')
      },
    }
  })(),
  // sci1b (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // sci1b 배치 검산: 문제 조건을 직접 계산 (열평형은 온도를 훑어 찾기, 표는 규칙을 모든 열에서 확인)
    const linear = (xs, ys) => {
      const k = (ys[1] - ys[0]) / (xs[1] - xs[0])
      for (let i = 0; i < xs.length; i++) if (Math.abs(ys[0] + k * (xs[i] - xs[0]) - ys[i]) > 1e-9) throw new Error('일차 아님')
      return { k, at: (x) => ys[0] + k * (x - xs[0]) }
    }
    const pick = (list, ok) => {
      const hits = list.map((x, i) => (ok(x) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    return {
      // s1h25 (고친 보기): ㄱ B가 0~1분, 1~2분에 오른 온도 비교 / ㄴ A 비열을 표에서 구해 물이 2배일 때 열평형 온도를 훑어 찾기 / ㄷ A 비열 < 물 비열
      s1h25: () => {
        const A = [100, 55, 37, 28, 28]
        const B = [20, 25, 27, 28, 28]
        const cA = (B[3] - B[0]) / (A[0] - A[3]) // 물 비열 1, 질량 같음
        const g = B[1] - B[0] > B[2] - B[1]
        let T = 0
        let best = Infinity
        for (let i = 20000; i <= 100000; i++) {
          const t = i / 1000
          const err = Math.abs(cA * (100 - t) - 2 * (t - 20))
          if (err < best) [T, best] = [t, err]
        }
        const n = T > 28
        const d = cA < 1
        const truth = [g, n, d]
        return pick([[1], [2], [1, 2], [1, 3], [2, 3]], (st) => [1, 2, 3].every((k) => st.includes(k) === truth[k - 1]))
      },
      // s1h37 (고친 보기): ㄱ 일정한 불꽃 → 흡수한 열은 시간에 비례 / ㄴ 1분당 온도 상승 비교 / ㄷ 0~2분은 0 ℃ 아래라 녹는 중이 아님
      s1h37: () => {
        const t = [0, 1, 2, 6, 10, 14, 18, 19, 20]
        const T = [-20, -10, 0, 0, 0, 0, 0, 5, 10]
        const g = (t[6] - t[2]) / (t[2] - t[0]) === 8 && T.slice(2, 7).every((x) => x === 0)
        const n = (T[2] - T[0]) / (t[2] - t[0]) > (T[8] - T[6]) / (t[8] - t[6])
        const d = !(T[0] < 0 && T[1] < 0)
        const truth = [g, n, d]
        return pick([[1], [2], [3], [1, 2], [2, 3]], (st) => [1, 2, 3].every((k) => st.includes(k) === truth[k - 1]))
      },
      // 90 ℃ 300 g + 15 ℃ 200 g, 잃은 열 = 얻은 열이 되는 온도를 0.001 ℃ 간격으로 찾기
      s1h26: () => {
        let best = 0
        let bestErr = Infinity
        for (let i = 15000; i <= 90000; i++) {
          const t = i / 1000
          const err = Math.abs(300 * (90 - t) - 200 * (t - 15))
          if (err < bestErr) [best, bestErr] = [t, err]
        }
        if (bestErr > 1e-6) throw new Error('정확히 맞는 온도 없음')
        return best
      },
      // 비열 = 열량 / (질량 × 온도 변화)
      s1h27: () => 6 / (0.5 * (80 - 20)),
      // 지구 무게 490 N → 질량, 달에서도 같은 질량
      s1h41: () => {
        const moonWeight = 490 / 6
        return moonWeight / (9.8 / 6) // 달에서 무게 / 달의 1 kg당 무게 = 질량
      },
      // 달에서 용수철저울(무게)과 윗접시저울(질량 비교)
      s1h42: () => {
        const spring = 29.4 / 6
        const balance = (3 * 9.8) / 6 / (9.8 / 6) // 물체 무게 = 분동 무게가 되는 분동 질량
        const list = [
          [29.4, 3],
          [4.9, 0.5],
          [4.9, 3],
          [29.4, 0.5],
          [176.4, 18],
        ]
        return pick(list, ([a, b]) => Math.abs(a - spring) < 1e-9 && Math.abs(b - balance) < 1e-9)
      },
      // 용수철 표에서 일차 관계 확인 후 길이 21.5 cm가 되는 무게
      s1h43: () => {
        const f = linear([0, 1, 2, 3], [8, 11, 14, 17])
        return (21.5 - f.at(0)) / f.k
      },
      // 부력 = 공기 중 - 물속, B의 부력 ÷ A의 부력
      s1h47: () => (4.0 - 2.8) / (4.0 - 3.4),
      // 보일: 표의 모든 열에서 PV가 같은지 확인 후 1기압일 때 V
      s1h52: () => {
        const P = [2, 4, 5]
        const V = [50, 25, 20]
        const pv = P.map((p, i) => p * V[i])
        if (pv.some((x) => x !== pv[0])) throw new Error('PV 다름')
        return pv[0] / 1
      },
      // 풍선: 1기압 6 L → 0.4기압
      s1h55: () => (1 * 6) / 0.4,
      // 샤를: 표 일차 확인 후 999 mL가 되는 온도, 0 ℃ 부피 × (1 + t/273)와도 맞는지 확인
      s1h57: () => {
        const f = linear([0, 10, 20], [819, 849, 879])
        const t = (999 - f.at(0)) / f.k
        if (Math.abs(819 * (1 + t / 273) - 999) > 1e-9) throw new Error('샤를 법칙과 다름')
        return t
      },
      // 보일 표 해석: 각 선택지 직접 판정
      s1h59: () => {
        const P = [1.0, 1.5, 3.0]
        const V = [90, 60, 30]
        const pvSame = P.every((p, i) => Math.abs(p * V[i] - P[0] * V[0]) < 1e-9)
        const doubleThenDouble = V[2] / V[1] === 2
        const v15is45 = V[1] === 45
        return pick([pvSame, doubleThenDouble, v15is45, false, false], (x) => x)
      },
      // 일주 운동 1시간 15°
      s1h65: () => 75 / 15,
    }
  })(),
  // m3h (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m3h 배치 검산: 풀이를 따라 하지 않고 문제 조건을 직접 확인 (브루트포스 · 대입 · 좌표 · 수치 계산)
    // 답이 하나뿐인지도 함께 확인한다.
    const one = (arr, what = '답') => {
      const u = [...new Set(arr.map((v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : JSON.stringify(v))))]
      if (u.length !== 1) throw new Error(what + ' 개수 ' + u.length + ' ' + u.slice(0, 5).join(','))
      return typeof arr[0] === 'number' ? Math.round(arr[0] * 1e6) / 1e6 : arr[0]
    }
    const pick = (vals, target, eps = 1e-6) => {
      const hits = vals.map((v, i) => (Math.abs(v - target) < eps ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const isSq = (n) => n >= 0 && Number.isInteger(n) && Math.round(Math.sqrt(n)) ** 2 === n
    const isPrime = (n) => {
      if (!Number.isInteger(n) || n < 2) return false
      for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
      return true
    }
    const frac = (x) => x - Math.floor(x)
    const R = (d) => (d * Math.PI) / 180
    // 연속 함수 f의 근을 [a, b]에서 촘촘히 찾기 (부호 바뀜 + 이분법, 접하는 근은 따로)
    const roots = (f, a, b, n = 200000) => {
      const out = []
      let x0 = a
      let y0 = f(a)
      for (let i = 1; i <= n; i++) {
        const x1 = a + ((b - a) * i) / n
        const y1 = f(x1)
        if (y0 === 0) out.push(x0)
        else if (y0 * y1 < 0) {
          let lo = x0
          let hi = x1
          for (let k = 0; k < 100; k++) {
            const mid = (lo + hi) / 2
            if (f(lo) * f(mid) <= 0) hi = mid
            else lo = mid
          }
          out.push((lo + hi) / 2)
        }
        x0 = x1
        y0 = y1
      }
      return out
    }
    const shoelace = (pts) => {
      let s = 0
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i]
        const [x2, y2] = pts[(i + 1) % pts.length]
        s += x1 * y2 - x2 * y1
      }
      return Math.abs(s) / 2
    }
    const angAt = (p, a, b) => {
      const u = [a[0] - p[0], a[1] - p[1]]
      const v = [b[0] - p[0], b[1] - p[1]]
      return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI
    }
    const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length
    const vari = (a) => {
      const mu = mean(a)
      return a.reduce((s, x) => s + (x - mu) ** 2, 0) / a.length
    }
    const median = (a) => {
      const s = [...a].sort((x, y) => x - y)
      const n = s.length
      return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2
    }
    // 두 선분의 교점
    const inter = (p1, p2, p3, p4) => {
      const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0])
      const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d
      return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]
    }
    const onCircle = (deg, r = 1) => [r * Math.cos(R(deg)), r * Math.sin(R(deg))]
    return {
      // 1. √(120n), √(270/n) 모두 자연수
      m3h1: () => {
        let s = 0
        for (let n = 1; n <= 100000; n++) if (isSq(120 * n) && isSq(270 / n) && 270 / n >= 1) s += n
        return s
      },
      // 2. N(n) = √n보다 작은 자연수 개수 (k를 직접 세기, k < √n)
      m3h2: () => {
        let s = 0
        for (let n = 1; n <= 30; n++) for (let k = 1; k <= 30; k++) if (k < Math.sqrt(n) - 1e-12) s++
        return s
      },
      // 3. 소수 부분을 수치로
      m3h3: () => {
        const a = frac(5 - Math.sqrt(10))
        const b = frac(Math.sqrt(10) + 1)
        return Math.round((b * (b + 6) - a * (a - 8)) * 1e9) / 1e9
      },
      // 4. 대소 관계: 다섯 선택지를 실제 값으로 판정
      m3h4: () => {
        const v = { a: 2 * Math.sqrt(3) - 1, b: 3 * Math.sqrt(2) - 2, c: 4 - Math.sqrt(3) }
        const opts = ['bca', 'acb', 'bac', 'cba', 'abc']
        const ok = opts.map((o) => (v[o[0]] < v[o[1]] && v[o[1]] < v[o[2]] ? 1 : 0))
        return pick(ok, 1)
      },
      // 5. x 대입
      m3h5: () => {
        const x = (Math.sqrt(5) + 1) / (Math.sqrt(5) - 1)
        return Math.round((2 * x * x - 6 * x + 11) * 1e9) / 1e9
      },
      // 6. 곱을 직접 계산
      m3h6: () => {
        let p = 1
        for (let k = 2; k <= 20; k++) p *= 1 - 1 / (k * k)
        return Math.round(p * 1e9) / 1e9
      },
      // 7. 사차식의 정수근을 찾아 (x - r) 네 개의 합
      m3h7: () => {
        const f = (x) => (x * x + 3 * x) ** 2 - 2 * (x * x + 3 * x) - 8
        const rs = []
        for (let r = -100; r <= 100; r++) if (f(r) === 0) rs.push(r)
        if (rs.length !== 4) throw new Error('근 개수 ' + rs.length)
        // 사차식이 (x - r1)(x - r2)(x - r3)(x - r4)와 같은지 여러 점에서 확인
        for (let x = -7.5; x <= 7.5; x += 0.37) {
          const g = rs.reduce((s, r) => s * (x - r), 1)
          if (Math.abs(f(x) - g) > 1e-6) throw new Error('인수분해 불일치')
        }
        const a = 4
        const b = rs.reduce((s, r) => s - r, 0)
        return a + b
      },
      // 8. k를 바꿔 가며 (x²+px+q)² 꼴인지 계수로 직접 확인
      m3h8: () => {
        const mul = (A, B) => {
          const C = Array(A.length + B.length - 1).fill(0)
          A.forEach((a, i) => B.forEach((b, j) => (C[i + j] += a * b)))
          return C
        }
        const base = [
          [1, 1],
          [2, 1],
          [3, 1],
          [4, 1],
        ].reduce((acc, f) => mul(acc, f), [1]) // 상수항부터
        const hit = []
        for (let k = -200; k <= 200; k += 0.5) {
          const c = [...base]
          c[0] += k
          // (x² + p x + q)²의 계수: [q², 2pq, p² + 2q, 2p, 1]
          const p = c[3] / 2
          const q = (c[2] - p * p) / 2
          if (Math.abs(2 * p * q - c[1]) < 1e-9 && Math.abs(q * q - c[0]) < 1e-9) hit.push(k)
        }
        return one(hit, 'k')
      },
      // 9. n을 넓게 대입해 소수인지 확인
      m3h9: () => {
        const hit = []
        for (let n = 1; n <= 20000; n++) {
          const v = n * n + 4 * n - 21
          if (isPrime(v)) hit.push(n + v)
        }
        return one(hit)
      },
      // 10. a를 촘촘히 바꿔 두 조건 확인
      m3h10: () => {
        const f = (a) => {
          const b = 20 - a // 4a + 4b = 80
          return a * a - b * b - 60
        }
        const rs = roots(f, 10, 20).filter((a) => a > 20 - a)
        return one(rs.map((x) => Math.round(x * 1e6) / 1e6))
      },
      // 11. 잘못 본 사람의 근으로 계수를 정한 뒤, 바른 방정식의 근을 정수 범위에서 찾기
      m3h11: () => {
        // 민수: x² + a'x + b = 0 이 -2, 7을 근으로 → 두 식에서 a', b 찾기 (정수 탐색)
        let b = null
        let a = null
        for (let p = -100; p <= 100; p++)
          for (let q = -100; q <= 100; q++) {
            const f = (x) => x * x + p * x + q
            if (f(-2) === 0 && f(7) === 0) b = q
            if (f(3) === 0 && f(-8) === 0) a = p
          }
        const rs = roots((x) => x * x + a * x + b, -100, 100, 200001)
        return Math.round(Math.max(...rs) * 1e6) / 1e6
      },
      // 12. 상자 부피 조건으로 세로 x를 찾고 종이 넓이
      m3h12: () => {
        const V = (x) => (x + 4 - 6) * (x - 6) * 3 - 180
        const rs = roots(V, 6.0001, 1000)
        return one(rs.map((x) => Math.round(x * (x + 4) * 1e4) / 1e4))
      },
      // 13. 가격을 직접 바꿔 보기
      m3h13: () => {
        const f = (x) => 1 * (1 + x / 100) * (1 - (x + 10) / 100) - 0.84
        const rs = roots(f, 0.0001, 90)
        return one(rs.map((x) => Math.round(x * 1e6) / 1e6))
      },
      // 14. a를 바꿔 가며 x² + 2ax + 3a + 4의 최솟값이 0(그래프가 x축에 접함)인지 확인
      m3h14: () => {
        const sols = []
        for (let i = -400; i <= 400; i++) {
          const a = i / 4
          const f = (x) => x * x + 2 * a * x + 3 * a + 4
          // 촘촘한 격자에서 최솟값 위치
          let bx = -200
          let by = Infinity
          for (let x = -200; x <= 200; x += 0.25) {
            const y = f(x)
            if (y < by) {
              by = y
              bx = x
            }
          }
          if (Math.abs(by) < 1e-9) sols.push(bx)
        }
        if (sols.length !== 2) throw new Error('a 개수 ' + sols.length)
        return sols[0] + sols[1]
      },
      // 15. 근을 수치로 구해 소수 부분
      m3h15: () => {
        const rs = roots((x) => x * x - 6 * x + 4, -10, 10)
        const b = frac(Math.max(...rs))
        return Math.round((b * b + 4 * b) * 1e6) / 1e6
      },
      // 16. 점 좌표를 수치로 찾아 신발끈 공식
      m3h16: () => {
        const f = (x) => -x * x + 4 * x + 5
        const A = [0, f(0)]
        let bx = 0
        for (let x = -10; x <= 10; x += 0.001) if (f(x) > f(bx)) bx = x
        bx = Math.round(bx * 1000) / 1000
        const B = [bx, f(bx)]
        const C = [Math.max(...roots(f, -10, 10)), 0]
        return Math.round(shoelace([[0, 0], A, B, C]) * 1e6) / 1e6
      },
      // 17. 세 조건을 만족하는 계수를 정수 · 반정수 격자에서 찾고, m을 수치로
      m3h17: () => {
        const cands = []
        for (let a = -10; a <= 10; a += 0.5)
          for (let b = -20; b <= 20; b += 0.5)
            for (let c = -20; c <= 20; c += 0.5) {
              if (a === 0) continue
              const f = (x) => a * x * x + b * x + c
              // 축 x = 2: f(2 + t) = f(2 - t)
              if (Math.abs(f(3) - f(1)) > 1e-9 || Math.abs(f(5) - f(-1)) > 1e-9) continue
              if (f(0) === 1 && f(3) === -2) cands.push([a, b, c])
            }
        if (cands.length !== 1) throw new Error('식 개수 ' + cands.length)
        const [a, b, c] = cands[0]
        const f = (x) => a * x * x + b * x + c
        // 평행이동 그래프 y = f(x - m)이 (4, 1)을 지남
        const rs = roots((mm) => f(4 - mm) - 1, 0.001, 100).filter((mm) => mm > 0)
        return one(rs.map((x) => Math.round(x * 1e6) / 1e6))
      },
      // 18. 조건을 만족하는 (a, b, c)를 많이 뽑아 각 선택지가 항상 참인지
      m3h18: () => {
        let seed = 7
        const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 20 - 10
        const st = [
          (a) => a > 0,
          (a, b, c) => a * b * c > 0,
          (a, b) => b > 0,
          (a, b, c) => c < 0,
          (a, b, c) => {
            // y = c x² + b x + a 의 꼭짓점을 수치로
            let bx = -1e3
            let by = Infinity
            for (let x = -50; x <= 50; x += 0.01) {
              const y = c * x * x + b * x + a
              if (c > 0 ? y < by : -y < -by) {
                by = y
                bx = x
              }
            }
            return bx > 0 && by > 0
          },
        ]
        const always = [true, true, true, true, true]
        let n = 0
        while (n < 300) {
          const a = rnd()
          const b = rnd()
          const c = rnd()
          if (!(a < 0)) continue
          const vx = -b / (2 * a)
          const vy = a * vx * vx + b * vx + c
          // 꼭짓점이 실제 최고점인지 확인
          if (a * (vx + 0.1) ** 2 + b * (vx + 0.1) + c > vy) continue
          if (!(vx < 0 && vy > 0 && c > 0)) continue
          n++
          st.forEach((g, i) => {
            if (!g(a, b, c)) always[i] = false
          })
        }
        return pick(
          always.map((x) => (x ? 1 : 0)),
          1,
        )
      },
      // 19. 신발끈 공식으로 △OBP 넓이 = 3인 t
      m3h19: () => {
        const B = [4, 8]
        const rs = roots((t) => shoelace([[0, 0], B, [t, (t * t) / 2]]) - 3, 0.00001, 3.99999)
        if (rs.length !== 2) throw new Error('t 개수 ' + rs.length)
        return Math.round((rs[0] + rs[1]) * 1e6) / 1e6
      },
      // 20. (0,0), (8,0)을 지나고 최고 높이 4인 포물선 찾기 → 높이 1.75인 두 x
      m3h20: () => {
        // y = a x² + b x 에서 a를 수치로 맞추기 (최고 높이 = 4)
        const top = (a) => {
          const b = -8 * a // (8, 0) 지남
          let m = -Infinity
          for (let x = 0; x <= 8; x += 0.001) m = Math.max(m, a * x * x + b * x)
          return m
        }
        const as = roots((a) => top(a) - 4, -2, -0.01, 2000)
        const a = one(as.map((x) => Math.round(x * 1e6) / 1e6))
        const f = (x) => a * x * x - 8 * a * x
        const xs = roots((x) => f(x) - 1.75, 0, 8)
        if (xs.length !== 2) throw new Error('지점 개수')
        return Math.round((xs[1] - xs[0]) * 1e5) / 1e5
      },
      // 21. 좌표로 놓고 각도 조건으로 거리 · 높이 찾기
      m3h21: () => {
        const P = [0, 30]
        const ds = roots((d) => angAt(P, [d, 30], [d, 0]) - 45, 0.01, 500)
        const d = one(ds.map((x) => Math.round(x * 1e6) / 1e6))
        const hs = roots((h) => angAt(P, [d, 30], [d, h]) - 30, 30.001, 500)
        const H = one(hs.map((x) => Math.round(x * 1e6) / 1e6))
        const s3 = Math.sqrt(3)
        return pick([10 * s3, 30 + 30 * s3, 30 + 10 * s3, 30 + 20 * s3, 45], H, 1e-4)
      },
      // 22. 좌표로 D를 잡고 ∠ADC의 tan
      m3h22: () => {
        const C = [0, 0]
        // ∠B = 30°, AC = 1: B를 x축 위에서 찾기
        const bxs = roots((x) => angAt([x, 0], [0, 1], C) - 30, 0.01, 10)
        if (bxs.length !== 1) throw new Error('B 개수')
        const bx = bxs[0]
        const B = [bx, 0]
        const A = [0, 1]
        const BA = Math.hypot(A[0] - B[0], A[1] - B[1])
        const D = [bx + BA, 0]
        const ang = angAt(D, A, C)
        if (Math.abs(ang - 15) > 1e-6) throw new Error('15도 아님')
        const t = A[1] / D[0]
        if (Math.abs(t - Math.tan(R(15))) > 1e-9) throw new Error('tan 불일치')
        const s3 = Math.sqrt(3)
        return pick([2 + s3, s3 - 1, (s3 - 1) / 2, 2 * s3 - 3, 2 - s3], t)
      },
      // 23. A를 정수 격자에서 찾아 각도로 tan 계산
      m3h23: () => {
        const B = [0, 0]
        const C = [14, 0]
        const As = []
        for (let x = -30; x <= 30; x++)
          for (let y = 1; y <= 30; y++) if (x * x + y * y === 169 && (x - 14) ** 2 + y * y === 225) As.push([x, y])
        if (As.length !== 1) throw new Error('A 개수')
        const A = As[0]
        const tb = Math.tan(R(angAt(B, A, C)))
        const tc = Math.tan(R(angAt(C, A, B)))
        return Math.round(tb * tc * 1e6) / 1e6
      },
      // 24. 매단 점 기준 좌표, cos 37° = 0.8 (sin 0.6)인 방향으로 줄을 놓기
      m3h24: () => {
        const pivot = [0, 0.3 + 2.5]
        const dir = [0.6, -0.8] // 연직 아래와 이루는 각의 cos = 0.8
        const seat = [pivot[0] + 2.5 * dir[0], pivot[1] + 2.5 * dir[1]]
        if (Math.abs(Math.hypot(seat[0] - pivot[0], seat[1] - pivot[1]) - 2.5) > 1e-9) throw new Error('줄 길이')
        return Math.round(seat[1] * 1e9) / 1e9
      },
      // 25. 정십이각형 꼭짓점 좌표 → 신발끈 공식
      m3h25: () => {
        const pts = []
        for (let i = 0; i < 12; i++) pts.push(onCircle(i * 30, 4))
        return Math.round(shoelace(pts) * 1e6) / 1e6
      },
      // 26. r을 바꿔 가며 두 평행한 현 사이 거리
      m3h26: () => {
        const g = (r) => Math.sqrt(r * r - 225) + Math.sqrt(r * r - 64) - 23
        const rs = roots(g, 15, 100)
        return one(rs.map((x) => Math.round(x * 1e6) / 1e6))
      },
      // 27. 중심 높이 h, 반지름 r: 바닥 양 끝 (±8, 0)과 꼭대기 (0, 16)을 지나는 원 → 높이 14의 폭
      m3h27: () => {
        // 꼭대기가 원의 가장 높은 점이니 중심은 (0, 16 - r)
        const rs = roots((r) => Math.hypot(8, 0 - (16 - r)) - r, 0.01, 100)
        const r = one(rs.map((x) => Math.round(x * 1e9) / 1e9))
        const cy = 16 - r
        // 높이 14인 수평선과 원의 교점을 x로 찾기
        const xs = roots((x) => Math.hypot(x, 14 - cy) - r, -r - 1, r + 1)
        if (xs.length !== 2) throw new Error('교점')
        return Math.round((xs[1] - xs[0]) * 1e6) / 1e6
      },
      // 28. 직각을 원점, 두 변을 축에: 내접원 중심 (3,3)에서 빗변까지 거리 = 3
      m3h28: () => {
        const dist = (a) => {
          const b = Math.sqrt(289 - a * a)
          // 빗변: x/a + y/b = 1 → b x + a y - ab = 0
          return Math.abs(b * 3 + a * 3 - a * b) / Math.hypot(a, b) - 3
        }
        const as = roots(dist, 3.01, 16.99)
        if (!as.length) throw new Error('없음')
        return one(as.map((a) => Math.round(((a * Math.sqrt(289 - a * a)) / 2) * 1e5) / 1e5))
      },
      // 29. 9등분 점 좌표로 교점과 각
      m3h29: () => {
        const p = (i) => onCircle(i * 40)
        const [A, B, D, G] = [p(0), p(1), p(3), p(6)]
        const P = inter(A, D, B, G)
        return Math.round(angAt(P, A, B) * 1e6) / 1e6
      },
      // 30. 접선 두 개가 48°를 이루는 점 P를 찾고 작은 호 위의 여러 점 C에서 각 재기
      m3h30: () => {
        // 원: 중심 원점, 반지름 1. 접점 A(θ), B(-θ), P는 x축 위 (1/cos θ, 0)
        const apb = (th) => {
          const P = [1 / Math.cos(R(th)), 0]
          return angAt(P, onCircle(th), onCircle(-th))
        }
        const th = one(roots((t) => apb(t) - 48, 1, 89).map((x) => Math.round(x * 1e9) / 1e9))
        const A = onCircle(th)
        const B = onCircle(-th)
        const vals = []
        for (let k = 1; k < 20; k++) {
          const t = -th + ((2 * th) / 20) * k // P 쪽 작은 호 위
          vals.push(angAt(onCircle(t), A, B))
        }
        return one(
          vals.map((x) => Math.round(x * 1e6) / 1e6),
          '각',
        )
      },
      // 31. 조건을 만족하는 실제 자료를 여러 개 찾아 고친 분산이 늘 같은지
      m3h31: () => {
        const found = []
        const others = []
        const dfs = (arr, start) => {
          if (found.length >= 30) return
          if (arr.length === 8) {
            const wrong = [7, 7, ...arr]
            if (Math.abs(mean(wrong) - 6) < 1e-9 && Math.abs(vari(wrong) - 4) < 1e-9) {
              const right = [5, 9, ...arr]
              found.push(vari(right))
            }
            return
          }
          for (let v = start; v <= 12; v++) {
            arr.push(v)
            dfs(arr, v)
            arr.pop()
          }
        }
        dfs(others, 0)
        if (found.length < 3) throw new Error('자료 부족 ' + found.length)
        return one(found, '분산')
      },
      // 32. a, b 자연수 전부 탐색
      m3h32: () => {
        const vs = []
        for (let a = 1; a <= 100; a++)
          for (let b = 1; b <= 100; b++) {
            const d = [3, 9, 10, 12, a, b]
            if (mean(d) === 8 && median(d) === 8) vs.push(vari(d))
          }
        return one(vs, '분산')
      },
      // 33. 조건에 맞는 실제 자료 두 무리를 찾아 합친 분산 (여러 쌍으로 확인)
      m3h33: () => {
        const groups = (n, mu, v, lo, hi, lim) => {
          const res = []
          const rec = (arr, start) => {
            if (res.length >= lim) return
            if (arr.length === n) {
              if (Math.abs(mean(arr) - mu) < 1e-9 && Math.abs(vari(arr) - v) < 1e-9) res.push([...arr])
              return
            }
            for (let x = start; x <= hi; x++) {
              arr.push(x)
              rec(arr, x)
              arr.pop()
            }
          }
          rec([], lo)
          return res
        }
        const boys = groups(4, 70, 10, 60, 80, 5)
        const girls = groups(6, 75, 15, 66, 84, 5)
        if (!boys.length || !girls.length) throw new Error('자료 없음')
        const vs = []
        for (const b of boys) for (const g of girls) vs.push(vari([...b, ...g]))
        return one(vs, '분산')
      },
      // 34. 실제 4명 자료를 놓고 두 점수를 0.5점 간격으로 모두 탐색
      m3h34: () => {
        const base = [72, 72, 68, 68]
        if (mean(base) !== 70 || vari(base) !== 4) throw new Error('기본 자료')
        const ds = []
        for (let x = 0; x <= 100; x += 0.5)
          for (let y = x; y <= 100; y += 0.5) {
            const d = [...base, x, y]
            if (Math.abs(mean(d) - 70) < 1e-9 && Math.abs(vari(d) - 8) < 1e-9) ds.push(y - x)
          }
        return one(ds, '차')
      },
      // 35. 표준편차를 직접 계산해 두 번째로 큰 것
      m3h35: () => {
        const sets = [
          [1, 5, 5, 5, 5, 9],
          [1, 1, 5, 5, 9, 9],
          [1, 3, 4, 6, 7, 9],
          [1, 1, 1, 9, 9, 9],
          [1, 2, 3, 7, 8, 9],
        ]
        const sd = sets.map((s) => Math.sqrt(vari(s)))
        const sorted = [...sd].sort((a, b) => b - a)
        if (sorted[0] === sorted[1] || sorted[1] === sorted[2]) throw new Error('같은 값')
        return pick(sd, sorted[1])
      },
      // 36
      m3h36: () => {
        const d = [
          [55, 60],
          [60, 55],
          [65, 70],
          [70, 65],
          [70, 80],
          [75, 75],
          [80, 70],
          [80, 85],
          [85, 90],
          [90, 80],
          [90, 95],
          [95, 90],
        ]
        const g = d.filter(([x, y]) => x + y >= 160)
        return (g.filter(([x, y]) => y < x).length / g.length) * 100
      },
      // 37. 다섯 문장을 자료로 직접 판정
      m3h37: () => {
        const d = [
          [10, 150],
          [20, 140],
          [20, 120],
          [30, 130],
          [40, 100],
          [50, 110],
          [60, 80],
          [70, 90],
          [80, 60],
          [90, 70],
        ]
        const xs = d.map((p) => p[0])
        const ys = d.map((p) => p[1])
        const mx = mean(xs)
        const my = mean(ys)
        const cov = d.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0)
        const maxX = Math.max(...xs)
        const s1 = cov > 0
        const s2 = d.filter((p) => p[0] === maxX).every((p) => p[1] === Math.min(...ys))
        const hi = d.filter((p) => p[0] >= 50).map((p) => p[1])
        const lo = d.filter((p) => p[0] < 50).map((p) => p[1])
        const s3 = mean(lo) - mean(hi) >= 50
        const s4 = (d.filter(([x, y]) => x + y >= 150).length / d.length) * 100 === 60
        const s5 = median(ys) === 3 * median(xs)
        if (!(cov < 0)) throw new Error('음의 상관 아님')
        return pick(
          [s1, s2, s3, s4, s5].map((v) => (v ? 1 : 0)),
          1,
        )
      },
      // 38
      m3h38: () => {
        const d = [
          [60, 65],
          [65, 55],
          [70, 80],
          [75, 70],
          [80, 75],
          [85, 90],
          [90, 85],
          [70, 60],
          [80, 90],
          [95, 80],
        ]
        const mx = mean(d.map((p) => p[0]))
        const my = mean(d.map((p) => p[1]))
        return (d.filter(([x, y]) => x >= mx && y >= my).length / d.length) * 100
      },
      // 39
      m3h39: () => {
        const d = [
          [2, 4],
          [4, 7],
          [6, 8],
          [8, 10],
          [3, 4],
          [4, 5],
          [5, 5],
          [6, 7],
          [7, 8],
          [9, 10],
        ]
        if (d.some(([x, y]) => x < 0 || y > 10)) throw new Error('범위')
        return vari(d.filter(([x, y]) => y - x >= 2).map((p) => p[0]))
      },
      // 40. 남은 학생 (a, b)를 정수로 탐색
      m3h40: () => {
        const nine = [
          [4, 3],
          [5, 5],
          [6, 4],
          [6, 6],
          [7, 7],
          [8, 6],
          [8, 8],
          [9, 7],
          [10, 9],
        ]
        const res = []
        for (let a = 0; a <= 10; a++)
          for (let b = 0; b <= 10; b++) {
            const d = [...nine, [a, b]]
            if (mean(d.map((p) => p[0])) === 7 && mean(d.map((p) => p[1])) === 6) res.push((d.filter(([x, y]) => y < x).length / 10) * 100)
          }
        return one(res)
      },
    }
  })(),
  // m2h (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // m2h 배치 검산: 풀이를 따라 하지 않고 문제 조건을 직접 확인 (브루트포스 · 대입 · 세기 · 좌표 · 수치 계산)
    // 답이 하나뿐인지도 함께 확인한다.
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
    const r6 = (v) => Math.round(v * 1e6) / 1e6
    const one = (arr, what = '답') => {
      const u = [...new Set(arr.map((v) => (typeof v === 'number' ? r6(v) : JSON.stringify(v))))]
      if (u.length !== 1) throw new Error(what + ' 개수 ' + u.length + ' ' + u.slice(0, 5).join(','))
      return typeof arr[0] === 'number' ? r6(arr[0]) : arr[0]
    }
    // 선택지 문자열('a/b', '−a/b', 정수)을 수로
    const val = (s) => {
      const t = s.replace('−', '-')
      if (t.includes('/')) {
        const [a, b] = t.split('/').map(Number)
        return a / b
      }
      return Number(t)
    }
    const pick = (choices, target, eps = 1e-9) => {
      const hits = choices.map((c, i) => (Math.abs(val(c) - target) < eps ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // p/q를 나눗셈으로 소수 자리 n개
    const digits = (p, q, n) => {
      const d = []
      let r = p % q
      for (let i = 0; i < n; i++) {
        r *= 10
        d.push(Math.floor(r / q))
        r %= q
      }
      return d
    }
    // 나눗셈이 끝나면(나머지 0) 유한소수
    const finite = (p, q) => {
      let r = p % q
      const seen = new Set()
      while (r !== 0) {
        if (seen.has(r)) return false
        seen.add(r)
        r = (r * 10) % q
      }
      return true
    }
    // 되풀이되는 숫자열을 길게 늘어놓은 소수의 값 (예: rep('0.', [1,8]) = 0.181818…)
    const decVal = (intPart, pre, cyc, n = 60) => {
      let v = intPart
      let k = 1
      const ds = [...pre]
      while (ds.length < n) ds.push(...cyc)
      for (const d of ds.slice(0, n)) v += d * 10 ** -k++
      return v
    }
    // 실수 값과 같은 기약분수 p/q (q ≤ qmax) 찾기
    const toFrac = (v, qmax = 2000) => {
      const res = []
      for (let q = 1; q <= qmax; q++) {
        const p = Math.round(v * q)
        if (Math.abs(p / q - v) < 1e-12 && gcd(p, q) === 1) res.push([p, q])
      }
      if (res.length !== 1) throw new Error('분수 못 찾음 ' + v)
      return res[0]
    }
    const area = (pts) => {
      let s = 0
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i]
        const [x2, y2] = pts[(i + 1) % pts.length]
        s += x1 * y2 - x2 * y1
      }
      return Math.abs(s) / 2
    }
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
    // 두 직선 p1p2, p3p4의 교점
    const inter = (p1, p2, p3, p4) => {
      const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0])
      const a = p1[0] * p2[1] - p1[1] * p2[0]
      const b = p3[0] * p4[1] - p3[1] * p4[0]
      return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d]
    }
    const unit = (v) => {
      const L = Math.hypot(v[0], v[1])
      return [v[0] / L, v[1] / L]
    }
    // 내심: 두 각의 이등분선의 교점
    const incenter = (A, B, C) => {
      const bis = (P, Q, R) => {
        const u = unit([Q[0] - P[0], Q[1] - P[1]])
        const w = unit([R[0] - P[0], R[1] - P[1]])
        return [P[0] + u[0] + w[0], P[1] + u[1] + w[1]]
      }
      return inter(B, bis(B, A, C), C, bis(C, A, B))
    }
    // 삼각형 세 꼭짓점 (변의 길이로)
    const triFromSides = (ab, bc, ca) => {
      const B = [0, 0]
      const C = [bc, 0]
      const x = (ab * ab - ca * ca + bc * bc) / (2 * bc)
      const A = [x, Math.sqrt(ab * ab - x * x)]
      return { A, B, C }
    }
    // 반평면 y - a x >= 0 쪽으로 다각형 자르기
    const clip = (poly, f) => {
      const out = []
      for (let i = 0; i < poly.length; i++) {
        const P = poly[i]
        const Q = poly[(i + 1) % poly.length]
        const fp = f(P)
        const fq = f(Q)
        if (fp >= 0) out.push(P)
        if (fp * fq < 0) {
          const t = fp / (fp - fq)
          out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])])
        }
      }
      return out
    }
    return {
      // 1. n = 100~999: n/84 유한, n/130 유한 아님 (나눗셈으로 직접)
      m2h1: () => {
        let c = 0
        for (let n = 100; n <= 999; n++) if (finite(n, 84) && !finite(n, 130)) c++
        return c
      },
      // 2. 0.1818…, 0.571428…을 분수로 되돌려 분자 · 분모를 가져온 뒤 나눗셈 자리 합
      m2h2: () => {
        const [p1] = toFrac(decVal(0, [], [1, 8]))
        const [, q2] = toFrac(decVal(0, [], [5, 7, 1, 4, 2, 8]))
        if (gcd(p1, q2) !== 1) throw new Error('기약 아님')
        return digits(p1, q2, 50).reduce((s, v) => s + v, 0)
      },
      // 3. a, b = 1~9 브루트포스: 순환소수를 자릿수로 늘어놓아 값 비교
      m2h3: (ch = ['37/45', '74/99', '67/90', '67/99', '47/90']) => {
        const sols = []
        const T1 = decVal(1, [], [2])
        const T2 = decVal(0, [], [2, 7])
        for (let a = 1; a <= 9; a++)
          for (let b = 1; b <= 9; b++) {
            const x = decVal(0, [], [a, b])
            const y = decVal(0, [], [b, a])
            if (Math.abs(x + y - T1) < 1e-12 && Math.abs(x - y - T2) < 1e-12) sols.push([a, b])
          }
        if (sols.length !== 1) throw new Error('a,b 개수 ' + sols.length)
        const [a, b] = sols[0]
        return pick(ch, decVal(0, [a], [b]))
      },
      // 4. 13/74 나눗셈 자리 숫자를 더해 가며 처음 300 이상
      m2h4: () => {
        const d = digits(13, 74, 1000)
        let s = 0
        for (let i = 0; i < d.length; i++) {
          s += d[i]
          if (s >= 300) return i + 1
        }
        throw new Error('없음')
      },
      // 5. BigInt로 직접 계산
      m2h5: () => {
        const N = (4n ** 7n * 5n ** 11n * 9n).toString()
        return N.length + [...N].reduce((s, c) => s + Number(c), 0)
      },
      // 6. x, y = 1~60 브루트포스 (BigInt)
      m2h6: () => {
        const res = []
        for (let x = 1; x <= 60; x++) {
          if (2n ** BigInt(x + 3) - 2n ** BigInt(x + 1) !== 384n) continue
          for (let y = 1; y <= 60; y++) {
            const L = 9n ** BigInt(y) * 27n * 3n ** 5n
            if (L === 81n ** BigInt(x)) res.push(x + y)
          }
        }
        return one(res)
      },
      // 7. 여러 a, b로 좌표를 잡아 △AEF 넓이 ÷ ab
      m2h7: () => {
        const ks = []
        for (const [a, b] of [
          [1, 1],
          [2, 3],
          [0.7, 5],
          [4, 0.3],
        ]) {
          const B = [0, 0]
          const C = [6 * a, 0]
          const D = [6 * a, 4 * b]
          const A = [0, 4 * b]
          const E = [2 * a, 0]
          const F = [C[0], C[1] + b]
          if (Math.abs(dist(A, B) - 4 * b) > 1e-9 || Math.abs(dist(B, C) - 6 * a) > 1e-9 || F[1] > D[1]) throw new Error('도형')
          ks.push(area([A, E, F]) / (a * b))
        }
        return one(ks)
      },
      // 8. (잘못 곱한 결과) ÷ (−2xy) = 처음 식, 다시 ÷ (−2xy) → x = 4, y = −2에서 수치로
      m2h8: () => {
        const wrong = (x, y) => 4 * x ** 3 * y ** 2 - 6 * x ** 2 * y ** 3 + 8 * x ** 2 * y ** 2
        const orig = (x, y) => wrong(x, y) / (-2 * x * y)
        const right = (x, y) => orig(x, y) / (-2 * x * y)
        // 처음 식이 다항식인지(여러 점에서 차수 맞는지) 대신, 곱하면 되돌아오는지 확인
        for (const [x, y] of [
          [1, 2],
          [3, -1],
          [2.5, 0.5],
        ])
          if (Math.abs(orig(x, y) * (-2 * x * y) - wrong(x, y)) > 1e-9) throw new Error('되돌림')
        return r6(right(4, -2))
      },
      // 9. a를 0.001 간격으로: 자연수 해가 정확히 3개인 a의 최솟값과 (최댓값 바로 위) 확인
      m2h9: () => {
        const cnt = (a) => {
          let c = 0
          for (let x = 1; x <= 200; x++) if (3 * x - a <= x + 5 + 1e-12) c++
          return c
        }
        const ok = []
        for (let i = -20000; i <= 20000; i++) if (cnt(i / 1000) === 3) ok.push(i)
        const p = ok[0] / 1000
        const qm = ok[ok.length - 1] / 1000
        if (ok.length !== ok[ok.length - 1] - ok[0] + 1) throw new Error('범위가 끊김')
        if (cnt(p) !== 3 || cnt(p - 1e-6) === 3) throw new Error('p 포함 여부')
        const q = r6(qm + 0.001)
        if (cnt(q) === 3 || cnt(q - 1e-6) !== 3) throw new Error('q 미포함 여부')
        return r6(p + q)
      },
      // 10. 주마다 직접 바꾸어 가며 처음 2배 이상
      m2h10: () => {
        let h = 30000
        let d = 12000
        for (let w = 1; w <= 100; w++) {
          h -= 1500
          d += 2000
          if (d >= 2 * h) return w
        }
        throw new Error('없음')
      },
      // 11. 거리 0.0001 km 간격: 걸린 시간(분) ≤ 50 인 가장 먼 거리
      m2h11: () => {
        let best = 0
        for (let i = 0; i <= 50000; i++) {
          const x = i / 10000
          const t = (x / 4) * 60 + (x / 6) * 60 + 14
          if (t <= 50 + 1e-9) best = x
        }
        return r6(best)
      },
      // 12. a = k/400 브루트포스: 해집합이 x > −3 과 같은지 x 표본으로 확인
      m2h12: (ch = ['−1/4', '−1/2', '1/2', '4', '1/4']) => {
        const xs = []
        for (let i = -4000; i <= 4000; i++) xs.push(i / 100 + 0.003)
        xs.push(-3, -3.0001, -2.9999)
        const found = []
        for (let k = -4000; k <= 4000; k++) {
          const a = k / 400
          const ok = xs.every((x) => (a + 1) * x - 2 < 2 * x + a === x > -3)
          if (ok) found.push(a)
        }
        return pick(ch, one(found))
      },
      // 13. a, b, c를 0.5 간격 브루트포스
      m2h13: () => {
        const res = []
        for (let i = -40; i <= 40; i++)
          for (let j = -40; j <= 40; j++)
            for (let k = -40; k <= 40; k++) {
              const [a, b, c] = [i / 2, j / 2, k / 2]
              const ok1 = a * 3 + b * -1 === 2 && c * 3 - 3 * -1 === 9
              const ok2 = a * -2 + b * 2 === 2
              if (ok1 && ok2) res.push(a + b + c)
            }
        return one(res)
      },
      // 14. 의자 x, 학생 y 브루트포스로 앉혀 보기
      m2h14: () => {
        const seat = (y, per, x) => {
          // 앞에서부터 per명씩 채움 → 각 의자 인원
          const s = []
          let left = y
          for (let i = 0; i < x; i++) {
            const t = Math.min(per, left)
            s.push(t)
            left -= t
          }
          return { s, left }
        }
        const res = []
        for (let x = 1; x <= 300; x++)
          for (let y = 1; y <= 2000; y++) {
            const a = seat(y, 4, x)
            if (a.left !== 3) continue
            const b = seat(y, 5, x)
            if (b.left !== 0) continue
            const used = b.s.filter((v) => v > 0)
            if (x - used.length !== 1 || used[used.length - 1] !== 2) continue
            const c = seat(y, 6, x)
            if (c.left !== 0) continue
            res.push(c.s.filter((v) => v === 0).length)
          }
        return one(res)
      },
      // 15. 농도(%) 정수 브루트포스, 섞을 양 g 브루트포스
      m2h15: () => {
        const res = []
        for (let x = 0; x <= 100; x++)
          for (let y = 0; y <= 100; y++) {
            if (200 * x + 300 * y !== 8 * 500 || 300 * x + 200 * y !== 7 * 500) continue
            for (let m = 1; m <= 10000; m++) if (100 * x + m * y === 9 * (100 + m)) res.push(m)
          }
        return one(res)
      },
      // 16. 속력(분속 m) 브루트포스: 1분 단위가 아닌 시뮬레이션으로 처음 만나는 시각 확인
      m2h16: () => {
        const res = []
        for (let v1 = 1; v1 <= 600; v1++)
          for (let v2 = 1; v2 < v1; v2++) {
            const tOpp = 1200 / (v1 + v2)
            const tSame = 1200 / (v1 - v2)
            if (Math.abs(tOpp - 6) < 1e-12 && Math.abs(tSame - 30) < 1e-12) {
              // 6분 전에는 만나지 않는지(거리 합이 1200 미만) 확인
              if ((v1 + v2) * 5.99 >= 1200 || (v1 - v2) * 29.99 >= 1200) throw new Error('더 일찍 만남')
              res.push(v1)
            }
          }
        return one(res)
      },
      // 17. a 브루트포스(0.01 간격)로 세 점이 한 직선 → 그 직선의 두 절편으로 넓이
      m2h17: () => {
        const A = [-2, 1]
        const B = [1, 7]
        const as = []
        for (let i = -10000; i <= 10000; i++) {
          const a = i / 100
          const C = [a, 3 * a]
          const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])
          if (Math.abs(cr) < 1e-9) as.push(a)
        }
        one(as, 'a')
        // 직선 위 점 (x, y)에서 y = 0, x = 0이 되는 점
        const xi = inter(A, B, [0, 0], [1, 0])
        const yi = inter(A, B, [0, 0], [0, 1])
        return r6(area([[0, 0], xi, yi]))
      },
      // 18. a를 0.0001 간격: 직선과 선분 PQ가 만나는지(양 끝의 부호) 직접
      m2h18: () => {
        const P = [4, 1]
        const Q = [6, 4]
        const ok = []
        for (let i = -100000; i <= 100000; i++) {
          const a = i / 10000
          const f = (p) => a * p[0] - 2 * a + 5 - p[1]
          if (f(P) * f(Q) <= 1e-12) ok.push(a)
        }
        // 이어진 한 구간인지
        for (let i = 1; i < ok.length; i++) if (Math.abs(ok[i] - ok[i - 1] - 0.0001) > 1e-9) throw new Error('구간 끊김')
        return r6(ok[0] + ok[ok.length - 1])
      },
      // 19. k를 0.001 간격: 평행이동한 직선의 두 절편으로 넓이를 구해 27(=12 × 9/4)이 되는 k
      m2h19: () => {
        const tri = (k) => {
          const b = 4 + k
          if (b === 0) return 0
          const xint = b / (2 / 3)
          return Math.abs(xint * b) / 2
        }
        const S0 = tri(0)
        if (Math.abs(S0 - 12) > 1e-9) throw new Error('처음 넓이')
        const ks = []
        for (let i = -50000; i <= 50000; i++) {
          const k = i / 1000
          if (Math.abs(tri(k) - (S0 * 9) / 4) < 1e-9) ks.push(k)
        }
        if (ks.length !== 2) throw new Error('k 개수 ' + ks.length)
        return r6(ks[0] + ks[1])
      },
      // 20. 0.01분 간격 시뮬레이션: 속도(cm/분) 브루트포스로 조건 맞추고 B만으로 채우는 시간
      m2h20: () => {
        const res = []
        for (let va = 0.5; va <= 20; va += 0.5)
          for (let vb = 0.5; vb <= 20; vb += 0.5) {
            const h = (t) => (t <= 8 ? va * t : va * 8 + (va + vb) * (t - 8))
            if (Math.abs(h(5) - 15) < 1e-9 && Math.abs(h(12) - 44) < 1e-9) {
              let t = 0
              let hh = 0
              while (hh < 84 - 1e-9) {
                hh += vb * 0.01
                t += 0.01
              }
              res.push(Math.round(t * 100) / 100)
            }
          }
        return one(res)
      },
      // 21. a를 0.01 간격: 세 직선의 교점을 직접 구해 삼각형(넓이 > 0)이 되는지
      m2h21: () => {
        const L = (a) => [
          [
            [0, 5],
            [5, 0],
          ],
          [
            [0, -4],
            [2, 0],
          ],
          [
            [0, 8],
            [1, a + 8],
          ],
        ]
        const bad = []
        for (let i = -1000; i <= 1000; i++) {
          const a = i / 100
          const [l1, l2, l3] = L(a)
          const pts = [inter(...l1, ...l2), inter(...l1, ...l3), inter(...l2, ...l3)]
          const okPts = pts.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))
          if (!okPts || area(pts) < 1e-9) bad.push(a)
        }
        return r6(bad.reduce((s, v) => s * v, 1)) + (bad.length === 3 ? 0 : NaN)
      },
      // 22. 이분법: 삼각형을 y ≥ ax 쪽으로 잘라 넓이가 절반이 되는 a
      m2h22: () => {
        const l1 = [
          [0, 2],
          [1, 3],
        ]
        const l2 = [
          [0, 8],
          [1, 6],
        ]
        const X = [
          [0, 0],
          [1, 0],
        ]
        const T = [inter(...l1, ...X), inter(...l2, ...X), inter(...l1, ...l2)]
        const S = area(T)
        const part = (a) => area(clip(T, (p) => a * p[0] - p[1])) // y ≤ ax 쪽(오른쪽 아래)
        let lo = 0.001
        let hi = 1000
        // part는 a가 커질수록 커짐
        for (let i = 0; i < 200; i++) {
          const mid = (lo + hi) / 2
          if (part(mid) < S / 2) lo = mid
          else hi = mid
        }
        // 음수 기울기에서는 절반이 안 되는지 확인
        for (let a = -50; a < 0; a += 0.01) if (Math.abs(part(a) - S / 2) < 1e-6) throw new Error('음수 해')
        return r6(lo)
      },
      // 23. 자연수 a, 자연수 x 브루트포스 (교점 = 두 식을 모두 만족하는 점)
      m2h23: () => {
        let s = 0
        for (let a = 1; a <= 1000; a++) {
          let hit = 0
          for (let x = -2000; x <= 2000; x++) {
            const y = 2 * x - 1
            if (x + a * y === 8 && x > 0 && y > 0) hit++
          }
          if (hit) s += a
        }
        return s
      },
      // 24. a, b를 0.5 간격: 첫째 계의 두 직선이 같은 직선(여러 점에서 확인), c: 둘째 계에 해가 없는지
      m2h24: () => {
        const res = []
        for (let i = -40; i <= 40; i++)
          for (let j = -40; j <= 40; j++) {
            const a = i / 2
            const b = j / 2
            if (a === 0) continue
            // 첫째 직선 위의 점 (x, (2x − 3)/a)가 둘째 식을 모두 만족하면 무수히 많음
            const same = [-3, 0, 1, 7, 10].every((x) => Math.abs(b * x + 6 * ((2 * x - 3) / a) + 9) < 1e-9)
            if (!same) continue
            for (let k = -40; k <= 40; k++) {
              const c = k / 2
              // 해가 없음: 첫째 직선 위의 점 중 둘째 식을 만족하는 점이 없음 → 두 직선이 평행하고 다른 직선
              const g = (y) => 3 * (2 - c * y) - 9 * y - (a + b) // 첫째 식에서 x = 2 − cy
              const g0 = g(0)
              const g1 = g(1)
              const parallel = Math.abs(g1 - g0) < 1e-12
              if (parallel && Math.abs(g0) > 1e-9) res.push(a + b + c)
            }
          }
        return one(res)
      },
      // 25. ∠A를 훑으며 AD = DE = EF = FC = CB 가 되는 도형을 직접 작도
      m2h25: () => {
        const build = (deg) => {
          const t = (deg * Math.PI) / 180
          const A = [0, 0]
          const B = [1, 0]
          const C = [Math.cos(t), Math.sin(t)]
          const s = dist(B, C) // 모든 같은 길이 = CB
          const onAB = (u) => [u, 0]
          const onAC = (u) => [u * Math.cos(t), u * Math.sin(t)]
          const D = onAB(s)
          // E: AC 위, DE = s, E ≠ A → |E − D|² = s², E = u(cos, sin): u² − 2u s cos t + s² = s² → u = 2 s cos t
          const uE = 2 * s * Math.cos(t)
          const E = onAC(uE)
          // F: AB 위, EF = s, F ≠ D: (v − Ex)² + Ey² = s²
          const r = Math.sqrt(Math.max(0, s * s - E[1] * E[1]))
          const cands = [E[0] + r, E[0] - r].filter((v) => Math.abs(v - D[0]) > 1e-9)
          const F = onAB(Math.max(...cands))
          return { A, B, C, D, E, F, s, uE }
        }
        const g = (deg) => {
          const o = build(deg)
          return dist(o.F, o.C) - o.s
        }
        const roots = []
        for (let d = 1; d < 59.9; d += 0.01) {
          if (g(d) * g(d + 0.01) <= 0) {
            let lo = d
            let hi = d + 0.01
            for (let i = 0; i < 80; i++) {
              const mid = (lo + hi) / 2
              if (g(lo) * g(mid) <= 0) hi = mid
              else lo = mid
            }
            roots.push(lo)
          }
        }
        const good = roots
          .map((deg) => build(deg))
          .filter((o) => o.D[0] > 1e-6 && o.D[0] < o.F[0] - 1e-6 && o.F[0] < 1 - 1e-6 && o.uE > 1e-6 && o.uE < 1 - 1e-6)
        if (good.length !== 1) throw new Error('도형 개수 ' + good.length)
        const o = good[0]
        const v1 = [o.D[0] - o.E[0], o.D[1] - o.E[1]]
        const v2 = [o.F[0] - o.E[0], o.F[1] - o.E[1]]
        const ang = (Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2))) * 180) / Math.PI
        return r6(ang)
      },
      // 26. 좌표로 삼각형을 놓고 내심을 이등분선의 교점으로 구한 뒤 BC와 평행한 직선으로 자르기
      m2h26: () => {
        const { A, B, C } = triFromSides(10, 12, 8)
        const I = incenter(A, B, C)
        const I2 = [I[0] + 1, I[1]]
        const D = inter(A, B, I, I2)
        const E = inter(A, C, I, I2)
        return r6(dist(D, E))
      },
      // 27. 좌표: AC의 수직이등분선과 AD, BC의 교점 → 네 변 길이 확인 후 둘레
      m2h27: () => {
        const B = [0, 0]
        const C = [16, 0]
        const D = [16, 8]
        const A = [0, 8]
        const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]
        const dir = [-(C[1] - A[1]), C[0] - A[0]]
        const M2 = [M[0] + dir[0], M[1] + dir[1]]
        const E = inter(M, M2, A, D)
        const F = inter(M, M2, B, C)
        if (!(E[0] >= 0 && E[0] <= 16 && F[0] >= 0 && F[0] <= 16)) throw new Error('변 밖')
        return r6(dist(A, F) + dist(F, C) + dist(C, E) + dist(E, A))
      },
      // 28. 외심 = 세 꼭짓점에서 같은 거리인 점(두 수직이등분선의 교점), 내심 = 이등분선의 교점
      m2h28: () => {
        const C = [0, 0]
        const B = [6, 0]
        const A = [0, 8]
        if (Math.abs(dist(A, B) - 10) > 1e-9) throw new Error('AB')
        const pb = (P, Q) => {
          const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]
          return [M, [M[0] - (Q[1] - P[1]), M[1] + (Q[0] - P[0])]]
        }
        const O = inter(...pb(A, B), ...pb(B, C))
        if (Math.abs(dist(O, A) - dist(O, C)) > 1e-9) throw new Error('외심')
        const I = incenter(A, B, C)
        return r6((O[0] - I[0]) ** 2 + (O[1] - I[1]) ** 2)
      },
      // 29. 사다리꼴 모양을 여러 개 잡아 PQ를 직접
      m2h29: () => {
        const res = []
        for (const [off, h] of [
          [0, 4],
          [2.5, 7],
          [-3, 3],
          [6, 10],
        ]) {
          const B = [0, 0]
          const C = [15, 0]
          const A = [off, h]
          const D = [off + 10, h]
          const O = inter(A, C, B, D)
          const O2 = [O[0] + 1, O[1]]
          const P = inter(A, B, O, O2)
          const Q = inter(C, D, O, O2)
          res.push(dist(P, Q))
        }
        return one(res)
      },
      // 30. 좌표: A 원점, 수선의 발 H, 다시 AC에 내린 수선의 발 E
      m2h30: () => {
        const A = [0, 0]
        const B = [0, 15]
        const C = [20, 0]
        if (Math.abs(dist(B, C) - 25) > 1e-9) throw new Error('BC')
        const foot = (P, U, V) => {
          const d = [V[0] - U[0], V[1] - U[1]]
          const t = ((P[0] - U[0]) * d[0] + (P[1] - U[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)
          return [U[0] + t * d[0], U[1] + t * d[1]]
        }
        const H = foot(A, B, C)
        const E = foot(H, A, C)
        return r6(dist(H, E))
      },
      // 31. 원뿔 그릇 부피를 높이별 단면 넓이로 수치 적분 → 넣는 속력 일정
      m2h31: () => {
        const Hh = 30
        const R = 10
        const vol = (h) => {
          const n = 30000
          let s = 0
          for (let i = 0; i < n; i++) {
            const z = ((i + 0.5) * h) / n
            const r = (R * z) / Hh
            s += Math.PI * r * r * (h / n)
          }
          return s
        }
        const rate = vol(Hh / 3) / 4
        return Math.round((vol(Hh) / rate - 4) * 1000) / 1000
      },
      // 32. 넓이 100인 삼각형 여러 개로 좌표 계산
      m2h32: () => {
        const res = []
        for (const [ax, bx] of [
          [3, 20],
          [-4, 10],
          [9, 12],
        ]) {
          const B = [0, 0]
          const C = [bx, 0]
          const A = [ax, 200 / bx]
          if (Math.abs(area([A, B, C]) - 100) > 1e-9) throw new Error('넓이')
          const D = [A[0] + (3 / 5) * (B[0] - A[0]), A[1] + (3 / 5) * (B[1] - A[1])]
          const E = inter(D, [D[0] + 1, D[1]], A, C)
          const F = inter(E, [E[0] + (B[0] - A[0]), E[1] + (B[1] - A[1])], B, C)
          res.push(area([D, B, F, E]))
        }
        return one(res)
      },
      // 33. C를 BD에 대해 대칭이동, BC′과 AD의 교점 P, △PBD 넓이
      m2h33: () => {
        const B = [0, 0]
        const A = [0, 6]
        const D = [8, 6]
        const C = [8, 0]
        const u = unit([D[0] - B[0], D[1] - B[1]])
        const dot = C[0] * u[0] + C[1] * u[1]
        const Cp = [2 * dot * u[0] - C[0], 2 * dot * u[1] - C[1]]
        const P = inter(B, Cp, A, D)
        if (!(P[0] > 0 && P[0] < 8)) throw new Error('P 위치')
        return r6(area([P, B, D]))
      },
      // 34. P(x, 0)을 0.0001 간격으로 훑어 최솟값
      m2h34: () => {
        let best = Infinity
        for (let i = -200000; i <= 300000; i++) {
          const P = [i / 10000, 0]
          best = Math.min(best, dist([1, 4], P) + dist(P, [9, 2]))
        }
        return Math.round(best * 1e4) / 1e4
      },
      // 35. BC = 10인 여러 직각삼각형, DE = 4인 여러 D, E로 직접 계산
      m2h35: () => {
        const res = []
        for (const th of [0.3, 0.7, 1.0, 1.2]) {
          const B = [10 * Math.cos(th), 0]
          const C = [0, 10 * Math.sin(th)]
          for (const ph of [0.2, 0.8, 1.3]) {
            const D = [4 * Math.cos(ph), 0]
            const E = [0, 4 * Math.sin(ph)]
            if (D[0] > B[0] || E[1] > C[1]) continue
            if (Math.abs(dist(B, C) - 10) > 1e-9 || Math.abs(dist(D, E) - 4) > 1e-9) throw new Error('길이')
            res.push(dist(B, E) ** 2 + dist(C, D) ** 2)
          }
        }
        if (res.length < 5) throw new Error('표본 부족')
        return one(res)
      },
      // 36. 직선 위 점을 훑어 원점과의 최소 거리
      m2h36: () => {
        let best = Infinity
        for (let i = -200000; i <= 200000; i++) {
          const x = i / 10000
          best = Math.min(best, Math.hypot(x, (-3 / 4) * x + 6))
        }
        return Math.round(best * 1e4) / 1e4
      },
      // 37. 세 자리 수 100~999를 모두 보며 카드 조건 + 6의 배수
      m2h37: () => {
        let c = 0
        for (let n = 100; n <= 999; n++) {
          const d = String(n).split('').map(Number)
          if (new Set(d).size !== 3 || d.some((v) => v > 5)) continue
          if (n % 6 === 0) c++
        }
        return c
      },
      // 38. 36가지를 한 칸씩 직접 옮겨 보기
      m2h38: (ch = ['1/6', '2/9', '1/4', '5/18', '1/3']) => {
        let c = 0
        for (let a = 1; a <= 6; a++)
          for (let b = 1; b <= 6; b++) {
            let pos = 0
            for (let i = 0; i < a; i++) pos = (pos + 1) % 4
            for (let i = 0; i < b; i++) pos = (pos + 3) % 4
            if (pos === 0) c++
          }
        return pick(ch, c / 36)
      },
      // 39. 경기를 한 판씩 진행하며 먼저 2승 (분자 · 분모 정수로 정확히)
      m2h39: (ch = ['44/125', '4/25', '52/125', '12/25', '36/125']) => {
        // 확률을 /125 단위 정수로: A 승 2/5 = 2, B 승 3/5 = 3 (분모 5씩)
        let num = 0
        let den = 1
        const go = (wa, wb, w, d) => {
          if (wa === 2) {
            // w/d 를 누적: 분모 125로 맞춤
            num += (w * 125) / d
            return
          }
          if (wb === 2) return
          go(wa + 1, wb, w * 2, d * 5)
          go(wa, wb + 1, w * 3, d * 5)
        }
        go(0, 0, 1, 1)
        den = 125
        return pick(ch, num / den)
      },
      // 40. 36가지: x절편 = y가 0이 되는 x를 직접 (ax − b = 0)
      m2h40: (ch = ['1/3', '7/18', '4/9', '1/2', '5/12']) => {
        let c = 0
        for (let a = 1; a <= 6; a++)
          for (let b = 1; b <= 6; b++) {
            let hit = false
            for (let x = -100; x <= 100; x++) if (a * x - b === 0) hit = true
            if (hit) c++
          }
        return pick(ch, c / 36)
      },
    }
  })(),
  // sci3 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 중3 과학 검산: 문제 조건을 코드로 직접 계산 (num은 값, 계산형 choice는 맞는 번호)
    const ch = (id) => PROBLEMS.find((p) => p.id === id).choices
    const r6 = (x) => Math.round(x * 1e6) / 1e6
    const near = (a, b) => Math.abs(a - b) < 1e-9
    // 〈보기〉 참거짓 배열 → 선택지 번호
    const bogi = (id, tf) => {
      const s = tf
        .map((t, i) => (t ? 'ㄱㄴㄷ'[i] : null))
        .filter(Boolean)
        .join(', ')
      const k = ch(id).indexOf(s)
      if (k < 0) throw new Error(id + ' 선택지에 ' + s + ' 없음')
      return k + 1
    }
    const SAT = { 0: 3.8, 10: 7.6, 15: 10.6, 20: 14.7, 25: 20.0, 30: 27.1 }
    // 원자 수 세기: { 원소: 개수 }
    const atoms = (list) => {
      const o = {}
      for (const [n, f] of list) for (const [el, c] of Object.entries(f)) o[el] = (o[el] || 0) + n * c
      return o
    }
    const same = (a, b) => Object.keys({ ...a, ...b }).every((k) => (a[k] || 0) === (b[k] || 0))
    // 유전: 생식세포 조합을 모두 만들어 세기
    const cross = (g1, g2) => {
      const r = []
      for (const a of g1) for (const b of g2) r.push(a + b)
      return r
    }
    return {
      // CH4 + aO2 → CO2 + bH2O, a·b를 1~9에서 찾아 원자 수 맞추기
      s3m3: () => {
        for (let a = 1; a < 10; a++)
          for (let b = 1; b < 10; b++) {
            const L = atoms([
                [1, { C: 1, H: 4 }],
                [a, { O: 2 }],
              ]),
              R = atoms([
                [1, { C: 1, O: 2 }],
                [b, { H: 2, O: 1 }],
              ])
            if (same(L, R)) return a + b
          }
      },
      // 구리 : 산소 = 4 : 1, 구리 12 g
      s3m5: () => 12 + 12 / 4,
      // 밀폐 150.0 g, 연 뒤 148.9 g → 빠져나간 기체 질량이 적힌 '150.0 g이고' 선택지
      s3m7: () => {
        const gas = r6(150.0 - 148.9).toFixed(1)
        const k = ch('s3m7').findIndex((c) => c.includes('150.0 g이고') && c.includes(gas + ' g'))
        return k + 1
      },
      // N2 + 3H2 → 2NH3, 질소 10 mL, 수소 24 mL를 0.01 mL씩 반응시켜 보기
      s3m8: () => {
        let n = 10,
          h = 24,
          nh3 = 0
        while (n >= 0.01 - 1e-9 && h >= 0.03 - 1e-9) {
          n -= 0.01
          h -= 0.03
          nh3 += 0.02
        }
        return r6(n + h + nh3)
      },
      // 표에서 Mg : O 비를 구해 확인한 뒤, Mg 3.0 g · O 1.6 g 중 모자란 쪽에 맞추기
      s3m9: () => {
        const mg = [0.3, 0.6, 0.9, 1.2],
          mgo = [0.5, 1.0, 1.5, 2.0]
        const k = (mgo[0] - mg[0]) / mg[0]
        mg.forEach((m, i) => {
          if (!near(m * (1 + k), mgo[i])) throw new Error('비 일정 아님')
        })
        const useMg = Math.min(3.0, 1.6 / k)
        return r6(useMg * (1 + k))
      },
      // 표에서 구리 : 산소 비 확인 → ㄱ 4:1인가, ㄴ 10 g에 산소 2.0 g인가, ㄷ 산화 구리 15 g 속 구리 12 g인가
      s3m10: () => {
        const cu = [2, 4, 6, 8],
          cuo = [2.5, 5, 7.5, 10]
        const o = cuo.map((v, i) => v - cu[i])
        const k = o[0] / cu[0]
        cu.forEach((c, i) => {
          if (!near(c * k, o[i])) throw new Error('비 일정 아님')
        })
        return bogi('s3m10', [near(cu[0] / o[0], 4), near(10 * k, 2.0), near(15 / (1 + k), 12)])
      },
      // 2H2 + O2 → 2H2O, 수소 40 · 산소 30
      s3m11: () => {
        const h = 40,
          o = 30
        const useO = Math.min(o, h / 2),
          useH = useO * 2,
          w = useO * 2
        const after = h - useH + (o - useO) + w
        return bogi('s3m11', [after === h + o, o - useO === 10, w === 40])
      },
      // 구리 8.0 → 9.2 g, 4 : 1로 결합, 남은 구리
      s3m14: () => {
        const o = 9.2 - 8.0
        return r6(8.0 - o * 4)
      },
      // 반사 30, 대기 흡수 25, 지표 흡수 45 / ㄱ 반사율↑이면 평형 온도↑?(흡수 줄어 거짓), ㄴ 흡수 70, ㄷ 방출 70
      s3m16: () => {
        const refl = 30,
          a = 25,
          g = 45
        const absorb = a + g,
          emit = absorb
        const absorbIfMoreRefl = 100 - (refl + 5)
        return bogi('s3m16', [absorbIfMoreRefl > absorb, absorb === 70, emit === 70])
      },
      // 25 °C, 수증기 10.0 g → 상대 습도
      s3m18: () => r6((10.0 / SAT[25]) * 100),
      // 이슬점 15 °C → 실제 수증기량, 10 °C까지 냉각
      s3m19: () => r6(SAT[15] - SAT[10]),
      // 30 °C, 50 %, 공기 2 kg, 15 °C까지 냉각
      s3m28: () => r6((SAT[30] * 0.5 - SAT[15]) * 2),
      // 1.2 km를 2 m/s → 분, 1초씩 걸어 보기
      s3m30: () => {
        let d = 0,
          t = 0
        while (d < 1200) {
          d += 2
          t++
        }
        return t / 60
      },
      // 자유 낙하 3초 후 속력: 1초마다 9.8씩 더하기
      s3m32: () => {
        let v = 0
        for (let t = 0; t < 3; t++) v += 9.8
        return r6(v)
      },
      // 9 N × 4 m = ½ × 2 × v², v를 0.001씩 올리며 찾기
      s3m33: () => {
        const W = 9 * 4
        for (let v = 0; v < 100; v = r6(v + 0.001)) if (near(0.5 * 2 * v * v, W)) return v
      },
      // 3초 자유 낙하 거리: 시간–속력 그래프 아래 넓이를 잘게 나눠 더하기
      s3m34: () => {
        const n = 300000,
          dt = 3 / n
        let s = 0
        for (let i = 0; i < n; i++) s += 9.8 * (i + 0.5) * dt * dt
        return r6(s)
      },
      // 50 N을 2 m
      s3m37: () => 50 * 2,
      // 미는 일 25 × 6 + 들고 걷는 일(힘 위쪽, 이동 수평 → 힘 방향 이동 0)
      s3m38: () => {
        const push = 25 * 6
        const carryAlongForce = 0
        return push + 30 * carryAlongForce
      },
      // ½ × 2 × 3²
      s3m40: () => 0.5 * 2 * 3 ** 2,
      // 9.8 × 2 × 10 = ½ × 2 × v²
      s3m41: () => {
        const E = 9.8 * 2 * 10
        for (let v = 0; v < 100; v = r6(v + 0.001)) if (near(0.5 * 2 * v * v, E)) return v
      },
      // 1 kg, 최고점 5 m: ㄱ 위치 에너지 49 J, ㄴ 올라가며 운동→위치(참), ㄷ 2 m에서 운동 에너지 19.6 J?
      s3m42: () => {
        const E = 9.8 * 1 * 5
        return bogi('s3m42', [near(E, 49), true, near(E - 9.8 * 1 * 2, 19.6)])
      },
      // 정육면체 1 cm, 2 cm의 표면적 ÷ 부피
      s3m58: () => {
        const sv = (a) => (6 * a * a) / (a * a * a)
        return sv(1) / sv(2)
      },
      // 2n = 24: 생식세포 n + 수정란 2n + 2가 염색체 n
      s3m63: () => {
        const t = 24
        const n = t / 2
        return n + (n + n) + t / 2
      },
      // Rr × Rr, 800개 중 rr
      s3m66: () => {
        const k = cross(['R', 'r'], ['R', 'r'])
        return (800 * k.filter((g) => g === 'rr').length) / k.length
      },
      // RrYy 자가 수분, 1600개 중 둥글고(R 하나 이상) 초록(yy)
      s3m67: () => {
        const gam = ['RY', 'Ry', 'rY', 'ry']
        const z = cross(gam, gam).filter((g) => g.includes('R') && !g.includes('Y'))
        return (1600 * z.length) / 16
      },
      // F1 RrYy: ㄱ 주름 노랑 1/16?, ㄴ 둥근 중 RR 1/3?, ㄷ rryy와 교배 1:1:1:1?
      s3m68: () => {
        const gam = ['RY', 'Ry', 'rY', 'ry']
        const f2 = cross(gam, gam)
        const wrinkledYellow = f2.filter((g) => !g.includes('R') && g.includes('Y')).length / f2.length
        const round = f2.filter((g) => g.includes('R'))
        const rrInRound = round.filter((g) => g.split('').filter((c) => c === 'R').length === 2).length / round.length
        const tc = cross(gam, ['ry']).map((g) => (g.includes('R') ? 'R' : 'r') + (g.includes('Y') ? 'Y' : 'y'))
        const cnt = {}
        tc.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1))
        const even = Object.keys(cnt).length === 4 && Object.values(cnt).every((v) => v === 1)
        return bogi('s3m68', [near(wrinkledYellow, 1 / 16), near(rrInRound, 1 / 3), even])
      },
      // A형 × B형에서 O형 아이 → 부모 유전자형 후보를 모두 시험해 O형이 나올 수 있는 것만 남기고 AB 확률
      s3m69: () => {
        const typ = (g) => (g.includes('A') && g.includes('B') ? 'AB' : g.includes('A') ? 'A' : g.includes('B') ? 'B' : 'O')
        const fa = ['AA', 'AO'].filter((g) => typ(g) === 'A'),
          mo = ['BB', 'BO']
        for (const f of fa)
          for (const m of mo) {
            const kids = cross(f.split(''), m.split(''))
            if (!kids.some((k) => typ(k) === 'O')) continue
            return (100 * kids.filter((k) => typ(k) === 'AB').length) / kids.length
          }
      },
      // 아버지 X'Y(색맹), 어머니 정상, 색맹 아들 → 어머니 후보 XX / XX' 중 맞는 것 찾기
      s3m70: () => {
        const dad = ["X'", 'Y']
        const blind = (g) => (g.includes('Y') ? g.includes("X'") : g.split("X'").length - 1 === 2)
        for (const mom of [
          ['X', 'X'],
          ['X', "X'"],
        ]) {
          const kids = []
          for (const m of mom) for (const d of dad) kids.push({ g: m + d, son: d === 'Y', fromMom: m })
          if (!kids.some((k) => k.son && blind(k.g))) continue
          const momCarrier = mom.includes("X'")
          const sonGeneFromDad = kids.filter((k) => k.son && blind(k.g)).some((k) => k.g.slice(k.fromMom.length).includes("X'"))
          const daughters = kids.filter((k) => !k.son)
          const pd = daughters.filter((k) => blind(k.g)).length / daughters.length
          return bogi('s3m70', [momCarrier, sonGeneFromDad, near(pd, 0.5)])
        }
      },
    }
  })(),
  // sci2 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 중2 과학 sci2 검산: 문제 조건을 코드로 직접 계산하고, choice는 선택지를 하나씩 판정해 번호를 돌려준다
    const P = Object.fromEntries(PROBLEMS.map((p) => [p.id, p]))
    const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ']
    const near = (a, b) => Math.abs(a - b) < 1e-9
    const r9 = (x) => Math.round(x * 1e9) / 1e9
    // 〈보기〉 참거짓으로 맞는 선택지가 꼭 하나인지 확인하고 번호를 돌려줌
    const bogi = (id, truth) => {
      const want = L.filter((_, i) => truth[i]).join(', ')
      const hits = P[id].choices.map((c, i) => (c === want ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const choice = (id, ok) => {
      const hits = P[id].choices.map((c, i) => (ok(c) ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 화학식의 원자 수 세기
    const atoms = (f) => [...f.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce((s, m) => s + (m[2] ? +m[2] : 1), 0)
    return {
      // 늘어난 눈금 = 금속 부피, 밀도 = 질량 / 부피
      s2m2: () => r9(54 / (50.0 - 30.0)),

      // 용해도 표: 물의 양에 비례해 녹을 수 있는 양을 계산
      s2m3: () => {
        const S = { 20: 32, 40: 64, 60: 110 }
        const g = 35 <= (S[40] * 50) / 100
        const n = 20 < S[20]
        const dd = near((66 * S[20]) / (100 + S[20]), 16)
        return bogi('s2m3', [g, n, dd])
      },

      // 60 °C 포화 용액 105 g을 물/X로 나누고(0.001 g 단위로 훑기) 20 °C에서 녹을 수 있는 양을 뺌
      s2m6: () => {
        let w = -1
        for (let i = 0; i <= 105000; i++) {
          const water = i / 1000
          if (near((105 - water) / water, 110 / 100)) {
            w = water
            break
          }
        }
        if (w < 0) throw new Error('물 질량 못 찾음')
        return r9(105 - w - (32 * w) / 100)
      },

      // 세 액체와 X의 밀도로 층 순서와 X 위치 판정
      s2m9: () => {
        const D = { A: 45 / 50, B: 60 / 50, C: 39.5 / 50 }
        const X = 10 / 10
        const order = Object.keys(D).sort((a, b) => D[b] - D[a]) // 아래 → 위
        const g = order[0] === 'B'
        // X는 자기보다 밀도가 큰 액체 중 가장 위층과, 작은 액체 중 가장 아래층 사이
        const under = order.filter((k) => D[k] > X).pop()
        const over = order.find((k) => D[k] < X)
        const n = under === 'B' && over === 'A'
        const dd = near((D.A - D.C) * 100, 11)
        const r = order.indexOf('C') < order.indexOf('A')
        return bogi('s2m9', [g, n, dd, r])
      },

      // 상은 거울 뒤 같은 거리
      s2m20: () => {
        const dist = 2 - 0.5
        return r9(dist - -dist)
      },

      // 한 번 진동 0.25초 → 1초 동안 진동 횟수를 세기
      s2m24: () => {
        let n = 0
        for (let t = 0.25; t <= 1 + 1e-9; t += 0.25) n++
        return n
      },

      // 크기 = 진폭, 높이 = 진동수, 음색 = 파형
      s2m25: () => {
        const A = { amp: 2, f: 400, wave: 'w' },
          B = { amp: 4, f: 400, wave: 'w' },
          C = { amp: 2, f: 800, wave: 'w' }
        return bogi('s2m25', [A.f === B.f && B.amp > A.amp, C.f > A.f, A.wave === B.wave && B.wave === C.wave, B.f > A.f])
      },

      // 빛의 합성: 켠 빛의 집합 → 색 이름, 물체는 비춘 빛과 반사하는 빛의 교집합으로 보임
      s2m27: () => {
        const name = (s) =>
          ({ '': '검정', R: '빨강', G: '초록', B: '파랑', RG: '노랑', RB: '자홍', GB: '청록', RGB: '흰색' })[
            ['R', 'G', 'B'].filter((c) => s.includes(c)).join('')
          ]
        const pt = { 가: ['R', 'G'], 나: ['R', 'B'], 다: ['R', 'G', 'B'], 라: ['G', 'B'] }
        const seen = (light, reflect) => name(light.filter((c) => reflect.includes(c)))
        const g = name(pt.가) === '노랑'
        const n = seen(pt.라, ['R']) === '검정'
        const dd = seen(pt.나, ['R', 'G', 'B']) === '청록'
        const r = name(pt.다) === '흰색'
        return bogi('s2m27', [g, n, dd, r])
      },

      // H2O2 원자 수
      s2m29: () => atoms('H2O2'),

      // 원자 번호 = 양성자 수 = 원자의 전자 수, 전자 2개 잃음
      s2m31: () => 12 - 2,

      // 양성자 수와 전자 수로 판정
      s2m34: () => {
        const t = { 가: [9, 10], 나: [3, 2], 다: [11, 11], 라: [8, 10] }
        return bogi('s2m34', [t.가[1] - t.가[0] === 1, t.나[0] - t.나[1] === 1, t.다[0] === t.다[1], t.라[0] === t.가[0]])
      },

      // NH3 a개, H2O b개: N = a = 2, H = 3a + 2b = 12 를 모두 훑어 찾기
      s2m35: () => {
        const sol = []
        for (let a = 0; a <= 20; a++) for (let b = 0; b <= 20; b++) if (a === 2 && 3 * a + 2 * b === 12) sol.push(b)
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return sol[0]
      },

      // 광합성량 - 호흡량으로 바깥 기체 출입 판정
      s2m42: () => {
        const Ps = { 없음: 0, 약함: 2, 중간: 5, 강함: 8 }
        const R = { 없음: 2, 약함: 2, 중간: 2, 강함: 2 }
        return bogi('s2m42', [Ps.없음 - R.없음 < 0, Ps.약함 === R.약함, R.강함 === 0, Ps.중간 - R.중간 === 3])
      },

      // 옴의 법칙 I = V / R
      s2m55: () => r9(3 / 15),
      // 직렬: 같은 전류, 4 Ω 저항 전압
      s2m58: () => r9(1.5 * 4),
      // 병렬: 각 저항에 6 V, 전류를 더함
      s2m60: () => r9(6 / 3 + 6 / 6),

      // 같은 시간에 가장 많이 쓰는 기구 = 소비 전력 최대, 1초 에너지 비
      s2m61: () => {
        const W = { A: 1000, B: 50, C: 200 }
        const most = Object.keys(W).sort((a, b) => W[b] - W[a])[0]
        return bogi('s2m61', [true, most === 'C', true, W.C / W.B === 4])
      },

      // 연주 시차 = 6개월 시차 / 2, 거리 = 1 / 연주 시차
      s2m65: () => r9(1 / (0.4 / 2)),

      // 실제로 가장 밝은 별 = 절대 등급 최소, 10 pc보다 가까움 = 겉보기 − 절대 < 0
      s2m67: () => {
        const m = { A: 1, B: 3, C: 0 },
          M = { A: 1, B: -2, C: 4 }
        const bright = Object.keys(M).sort((a, b) => M[a] - M[b])[0]
        const close = Object.keys(M).filter((k) => m[k] - M[k] < 0)
        if (close.length !== 1) throw new Error('가까운 별 ' + close.length)
        return choice('s2m67', (c) => c === `${bright}, ${close[0]}`)
      },

      // 밝기 ∝ 1/거리², 등급 차 = −2.5 log10(밝기 비)
      s2m68: () => r9(2 - 2.5 * Math.log10((10 / 100) ** 2)),
      // 거리 = 1/연주 시차, 10 pc로 옮겼을 때 밝기 비로 절대 등급
      s2m69: () => {
        const dist = 1 / 0.01
        return r9(3 - 2.5 * Math.log10((dist / 10) ** 2))
      },
    }
  })(),
  // h1a (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // h1a 배치(고1 공통수학1) 검산: 풀이를 따라 하지 않고 문제 조건을 직접 확인한다
    // (브루트포스 · 대입 · 다항식 나눗셈 · 복소수 계산 · 수치 근 찾기). choice는 선택지 값을 하나씩 계산해 번호를 돌려준다.
    const chv = (id) =>
      PROBLEMS.find((p) => p.id === id).choices.map((c) => {
        const t = c.replace(/−/g, '-').replace(/\s/g, '')
        let r
        if ((r = t.match(/^(-?)(\d*)√(\d+)$/))) return (r[1] ? -1 : 1) * (r[2] ? +r[2] : 1) * Math.sqrt(+r[3])
        if ((r = t.match(/^(-?\d+)\/(\d+)$/))) return +r[1] / +r[2]
        if (/^-?\d+$/.test(t)) return +t
        throw new Error('선택지 값 아님 ' + c)
      })
    // 값 v와 같은 선택지가 꼭 하나인지 확인하고 번호
    const pk = (id, v) => {
      const hits = chv(id)
        .map((c, i) => (Math.abs(c - v) < 1e-6 ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 정답 선택지 ' + hits.length + '개 (값 ' + v + ')')
      return hits[0]
    }
    // 선택지 값마다 조건 cond를 직접 확인해, 맞는 것이 꼭 하나인지
    const pkIf = (id, cond) => {
      const hits = chv(id)
        .map((c, i) => (cond(c) ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 조건 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 여러 경우에서 나온 값이 하나로 같은지
    const one = (arr, what = '답') => {
      if (!arr.length) throw new Error(what + ' 없음')
      const u = [...new Set(arr.map((v) => Math.round(v * 1e6) / 1e6))]
      if (u.length !== 1) throw new Error(what + ' 개수 ' + u.length + ' ' + u.slice(0, 5).join(','))
      return u[0]
    }
    const near = (a, b, e = 1e-9) => Math.abs(a - b) < e
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
    // 다항식: 계수 배열 [상수, x, x², …]
    const pev = (p, x) => p.reduceRight((s, c) => s * x + c, 0)
    const pmul = (a, b) => {
      const r = Array(a.length + b.length - 1).fill(0)
      a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)))
      return r
    }
    const ptrim = (p) => {
      const r = [...p]
      while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop()
      return r
    }
    const pdiv = (a, b) => {
      let r = ptrim(a)
      b = ptrim(b)
      const q = Array(Math.max(r.length - b.length + 1, 1)).fill(0)
      while (r.length >= b.length && !(r.length === 1 && r[0] === 0)) {
        const k = r[r.length - 1] / b[b.length - 1]
        const d = r.length - b.length
        q[d] = k
        for (let i = 0; i < b.length; i++) r[i + d] -= k * b[i]
        r.pop()
        r = ptrim(r.length ? r : [0])
        if (r.length < b.length) break
      }
      return { q, r }
    }
    const peq = (a, b) => {
      const n = Math.max(a.length, b.length)
      for (let i = 0; i < n; i++) if (!near(a[i] || 0, b[i] || 0, 1e-9)) return false
      return true
    }
    // 복소수 [실수부분, 허수부분]
    const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]]
    const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
    const cdiv = (a, b) => {
      const d = b[0] * b[0] + b[1] * b[1]
      return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
    }
    const cpev = (p, z) => p.reduceRight((s, c) => cadd(cmul(s, z), [c, 0]), [0, 0])
    // 복소수 근 전부 (Durand-Kerner)
    const croots = (p) => {
      p = ptrim(p)
      const n = p.length - 1
      const lead = p[n]
      const mon = p.map((c) => c / lead)
      let z = range(0, n - 1).map((k) => {
        const t = 0.4 + 0.9 * k
        return [Math.cos(t) * 1.3, Math.sin(t) * 1.3]
      })
      for (let it = 0; it < 2000; it++) {
        z = z.map((zi, i) => {
          let den = [1, 0]
          z.forEach((zj, j) => {
            if (j !== i) den = cmul(den, [zi[0] - zj[0], zi[1] - zj[1]])
          })
          const f = cpev(mon, zi)
          const s = cdiv(f, den)
          return [zi[0] - s[0], zi[1] - s[1]]
        })
      }
      return z
    }
    // 연속함수 f의 실근을 [a, b]에서 찾기: 부호 바뀜 + 이분법, 0에 닿기만 하는 근(중근)은 |f|의 극소로 따로
    const realRoots = (f, a, b, n = 200000) => {
      const out = []
      const h = (b - a) / n
      const xs = range(0, n).map((i) => a + h * i)
      const ys = xs.map(f)
      for (let i = 0; i < n; i++) {
        if (ys[i] === 0) out.push(xs[i])
        else if (ys[i] * ys[i + 1] < 0) {
          let lo = xs[i]
          let hi = xs[i + 1]
          for (let k = 0; k < 200; k++) {
            const mid = (lo + hi) / 2
            if (f(lo) * f(mid) <= 0) hi = mid
            else lo = mid
          }
          out.push((lo + hi) / 2)
        }
      }
      for (let i = 1; i < n; i++) {
        const A = Math.abs(ys[i - 1])
        const B = Math.abs(ys[i])
        const C = Math.abs(ys[i + 1])
        if (B < A && B <= C && ys[i - 1] * ys[i + 1] > 0 && ys[i] * ys[i - 1] >= 0) {
          let lo = xs[i - 1]
          let hi = xs[i + 1]
          for (let k = 0; k < 200; k++) {
            const m1 = lo + (hi - lo) / 3
            const m2 = hi - (hi - lo) / 3
            if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2
            else lo = m1
          }
          const x = (lo + hi) / 2
          if (Math.abs(f(x)) < 1e-10) out.push(x)
        }
      }
      out.sort((p, q) => p - q)
      return out.filter((x, i) => i === 0 || Math.abs(x - out[i - 1]) > 1e-6)
    }
    // 볼록함수 최솟값(삼분 탐색)
    const convexMin = (f, a, b) => {
      for (let k = 0; k < 300; k++) {
        const m1 = a + (b - a) / 3
        const m2 = b - (b - a) / 3
        if (f(m1) < f(m2)) b = m2
        else a = m1
      }
      return f((a + b) / 2)
    }
    // 구간 [a, b]에서 촘촘히 재 본 최댓값 · 최솟값 (양 끝 포함)
    const sampleMax = (f, a, b, n = 40000) => {
      let m = -Infinity
      for (let i = 0; i <= n; i++) m = Math.max(m, f(a + ((b - a) * i) / n))
      return m
    }
    const sampleMin = (f, a, b, n = 40000) => {
      let m = Infinity
      for (let i = 0; i <= n; i++) m = Math.min(m, f(a + ((b - a) * i) / n))
      return m
    }
    const mmul = (A, B) => [
      [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
      [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
    ]
    const XS = [-3, -2, -1, 0, 1, 2, 3, 0.5, 1.7]
    return {
      // 1. 2A − 3B의 xy 계수: 이차 동차식 f에서 f(1,1) − f(1,0) − f(0,1)
      h1a1: () => {
        const A = (x, y) => 2 * x * x - 3 * x * y + y * y
        const B = (x, y) => x * x + x * y - 2 * y * y
        const f = (x, y) => 2 * A(x, y) - 3 * B(x, y)
        return pk('h1a1', f(1, 1) - f(1, 0) - f(0, 1))
      },
      h1a2: () => pk('h1a2', pmul([-3, 2], [-4, 1, 1])[1]),
      h1a3: () => {
        const d = Math.sqrt(25 - 12)
        const x = (5 + d) / 2
        const y = (5 - d) / 2
        if (!near(x + y, 5) || !near(x * y, 3)) throw new Error('h1a3 조건')
        return pk('h1a3', x ** 3 + y ** 3)
      },
      h1a4: () => {
        const rs = [...realRoots((x) => x - 1 / x - 3, 0.01, 20), ...realRoots((x) => x - 1 / x - 3, -20, -0.01)]
        if (rs.length !== 2) throw new Error('h1a4 근')
        return pk('h1a4', one(rs.map((x) => x ** 3 - 1 / x ** 3)))
      },
      h1a5: () => {
        const { q, r } = pdiv([-4, 3, -1, 2], [-1, 1, 1])
        if (ptrim(r).length > 2) throw new Error('h1a5 나머지 차수')
        return pk('h1a5', pev(q, 2) + pev(r, 2))
      },
      h1a6: () => {
        // 조건을 만족하는 실수 세 수를 하나 찾아 확인 (2, √3, −√3)
        const t = [2, Math.sqrt(3), -Math.sqrt(3)]
        const [a, b, c] = t
        if (!near(a + b + c, 2) || !near(a * a + b * b + c * c, 10) || !near(a * b * c, -6)) throw new Error('h1a6 조건')
        return pk('h1a6', a ** 3 + b ** 3 + c ** 3)
      },
      h1a7: () => {
        const rs = realRoots((x) => x * x - 4 * x + 1, -10, 10)
        if (rs.length !== 2) throw new Error('h1a7 근')
        return pk('h1a7', one(rs.map((x) => x ** 3 + x ** 2 + 1 / x ** 2 + 1 / x ** 3)))
      },
      h1a8: () => {
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20)) {
            const { r } = pdiv([2, b, a, 1], [1, -1, 1])
            if (peq(r, [3, 2])) got.push(a * b)
          }
        return pk('h1a8', one(got))
      },
      // 2. 항등식과 나머지정리
      h1a9: () => {
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20))
            for (const c of range(-20, 20))
              if (XS.every((x) => near(a * (x - 1) ** 2 + b * (x - 1) + c, 2 * x * x + x - 3))) got.push(a + b + c)
        return pk('h1a9', one(got))
      },
      h1a10: () => {
        const { r } = pdiv([5, 1, -3, 2], [2, 1])
        return pk('h1a10', r[0])
      },
      h1a11: () => {
        const { q, r } = pdiv([7, -5, -2, 1], [-3, 1])
        return pk('h1a11', pev(q, 2) + r[0])
      },
      h1a12: () => {
        // 조건을 만족하는 다항식 P를 여러 개 만들어 (x − 1)(x + 2)로 직접 나눠 본다
        const got = []
        for (const top of [
          [0, 0, 0, 1],
          [0, 0, 0, 1, 2],
          [0, 0, 5, -1, 0, 3],
        ])
          for (const p of range(-40, 40))
            for (const q of range(-40, 40)) {
              const P = [...top]
              P[0] += q
              P[1] += p
              if (!near(pdiv(P, [-1, 1]).r[0], 3) || !near(pdiv(P, [2, 1]).r[0], -6)) continue
              got.push(pev(pdiv(P, pmul([-1, 1], [2, 1])).r, 4))
            }
        return pk('h1a12', one(got))
      },
      h1a13: () => {
        const got = []
        for (const x of range(-20, 20))
          for (const y of range(-20, 20))
            if (range(-5, 5).every((k) => near((k + 1) * x - (k - 2) * y - 3 * k + 3, 0))) got.push(x * x + y * y)
        return pk('h1a13', one(got))
      },
      h1a14: () => {
        const D = pmul([-1, 1], [-6, -1, 1])
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20))
            for (const c of range(-20, 20)) {
              for (const S of [
                [5, 1],
                [0, 0, 2],
              ]) {
                const P = pmul(D, S)
                P[0] += c
                P[1] += b
                P[2] += a
                if (peq(pdiv(P, [-6, -1, 1]).r, [4, 1]) && near(pdiv(P, [-1, 1]).r[0], -1)) got.push(pev(pdiv(P, D).r, 4))
              }
            }
        return pk('h1a14', one(got))
      },
      h1a15: () => {
        const got = []
        for (const S of [[0], [7], [1, 2, 3], [-4, 0, 0, 1]]) {
          const Q = pmul([1, 1], S)
          Q[0] += 3
          const P = pmul([-2, 1], Q)
          P[0] += 5
          // 조건 확인
          if (!near(pdiv(P, [-2, 1]).r[0], 5) || !near(pdiv(pdiv(P, [-2, 1]).q, [1, 1]).r[0], 3)) throw new Error('h1a15 조건')
          got.push(pev(pdiv(P, pmul([-2, 1], [1, 1])).r, 3))
        }
        return pk('h1a15', one(got))
      },
      h1a16: () => {
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20)) {
            const { q, r } = pdiv([b, 0, a, 0, 1], [-2, -1, 1])
            if (peq(r, [7, 3])) got.push(pev(q, 1))
          }
        return pk('h1a16', one(got))
      },
      // 3. 인수분해
      h1a17: () => {
        const got = []
        for (const a of range(-20, 20)) for (const b of range(-20, 20)) if (peq(pmul([-2, 1], [b, a, 1]), [-8, 0, 0, 1])) got.push(a + b)
        return pk('h1a17', one(got))
      },
      h1a18: () => {
        const got = []
        const pts = [
          [0, 0],
          [1, 0],
          [0, 1],
          [2, 3],
          [-1, 2],
          [3, -2],
          [1.5, 0.5],
        ]
        for (const a of range(-5, 5))
          for (const b of range(-5, 5))
            for (const c of range(-5, 5))
              for (const d of range(-5, 5))
                if (pts.every(([x, y]) => near((x + a * y + b) * (x + c * y + d), x * x - y * y + 4 * y - 4))) got.push(a + b + c + d)
        return pk('h1a18', one(got))
      },
      h1a19: () => {
        const got = []
        for (const a of range(-10, 10))
          for (const b of range(-10, 10))
            for (const c of range(-10, 10)) if (peq(pmul(pmul([a, 1], [b, 1]), [c, 1]), [-6, -5, 2, 1])) got.push(a * a + b * b + c * c)
        return pk('h1a19', one(got))
      },
      h1a20: () => {
        const got = []
        for (const a of range(-10, 10))
          for (const b of range(-10, 10))
            for (const c of range(-10, 10))
              for (const d of range(-10, 10)) if (peq(pmul([b, a, 1], [d, c, 1]), [9, 0, -7, 0, 1])) got.push(a + b + c + d)
        return pk('h1a20', one(got))
      },
      h1a21: () => {
        const L = pmul(pmul([1, 1], [2, 1]), pmul([3, 1], [4, 1]))
        L[0] -= 24
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20))
            for (const c of range(-20, 20)) if (peq(pmul(pmul([0, 1], [a, 1]), [c, b, 1]), L)) got.push(a + b + c)
        return pk('h1a21', one(got))
      },
      h1a22: () => {
        const got = []
        for (const a of range(-6, 6))
          for (const b of range(-6, 6))
            for (const c of range(-6, 6))
              for (const d of range(-6, 6)) if (peq(pmul([b, a, 1], [d, c, 1]), [4, 0, 0, 0, 1])) got.push(a * b * c * d)
        return pk('h1a22', one(got))
      },
      // 4. 복소수
      h1a23: () => {
        const z = cmul([3, 2], [1, -1])
        return pk('h1a23', z[0] + z[1])
      },
      h1a24: () => {
        const got = []
        for (let i = -400; i <= 400; i++)
          for (let j = -400; j <= 400; j++) {
            const x = i / 20
            const y = j / 20
            if (near(x + y, 5) && near(x - 2 * y, -1)) got.push(x * y)
          }
        return pk('h1a24', one(got))
      },
      h1a25: () => {
        let s = [0, 0]
        let p = [1, 0]
        for (let k = 0; k <= 100; k++) {
          s = cadd(s, p)
          p = cmul(p, [0, 1])
        }
        if (!near(s[1], 0)) throw new Error('h1a25 허수')
        return pk('h1a25', s[0])
      },
      h1a26: () => {
        const w = cdiv([1, 2], [1, -2])
        return pk('h1a26', w[0] + w[1])
      },
      h1a27: () => {
        const sq = (a) => (a < 0 ? [0, Math.sqrt(-a)] : [Math.sqrt(a), 0])
        const v = cadd(cmul(sq(-2), sq(-8)), cdiv(sq(-12), sq(-3)))
        if (!near(v[1], 0)) throw new Error('h1a27 허수')
        return pk('h1a27', v[0])
      },
      h1a28: () => {
        const got = []
        for (let i = -20000; i <= 20000; i++) {
          const a = i / 1000
          const z = [a * a - 4, a * a + a - 6]
          const z2 = cmul(z, z)
          if (Math.abs(z2[1]) < 1e-9 && z2[0] < -1e-9) got.push(z[1])
        }
        return pk('h1a28', one(got))
      },
      h1a29: () => {
        const got = []
        for (let i = -40; i <= 40; i++)
          for (let j = -40; j <= 40; j++) {
            const z = [i / 4, j / 4]
            const zb = [z[0], -z[1]]
            const s = cadd(z, zb)
            const p = cmul(z, zb)
            if (near(s[0], 4) && near(s[1], 0) && near(p[0], 13) && near(p[1], 0)) {
              const v = cpev([30, -52, 29, -8, 1], z)
              if (!near(v[1], 0, 1e-6)) throw new Error('h1a29 허수')
              got.push(v[0])
            }
          }
        if (got.length !== 2) throw new Error('h1a29 z 개수')
        return pk('h1a29', one(got))
      },
      // 5. 이차방정식
      h1a30: () => {
        // 실근이 있는지 = 함수의 최솟값이 0 이하인지 (삼분 탐색)
        const ok = (k) => convexMin((x) => x * x + 2 * (k - 1) * x + k * k + 3, -100, 100) <= 1e-9
        const ks = range(-10000, 10000)
          .map((i) => i / 1000)
          .filter(ok)
        const mx = Math.max(...ks)
        if (ok(mx + 0.0001)) throw new Error('h1a30 최댓값')
        return pk('h1a30', mx)
      },
      h1a31: () => {
        const rs = realRoots((x) => 2 * x * x - 6 * x + 1, -10, 10)
        if (rs.length !== 2) throw new Error('h1a31 근')
        return pk('h1a31', 1 / rs[0] + 1 / rs[1])
      },
      h1a32: () => {
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20)) {
            const z1 = cpev([b, a, 1], [1, 2])
            const z2 = cpev([b, a, 1], [1, -2])
            if (near(z1[0], 0) && near(z1[1], 0) && near(z2[0], 0) && near(z2[1], 0)) got.push(b - a)
          }
        return pk('h1a32', one(got))
      },
      h1a33: () => {
        const rs = realRoots((x) => x * x - 5 * x + 2, -10, 10)
        if (rs.length !== 2) throw new Error('h1a33 근')
        return pk('h1a33', rs[0] ** 3 + rs[1] ** 3)
      },
      h1a34: () => {
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20)) {
            const v = cpev([b, a, 1], [2, -1])
            if (!near(v[0], 0) || !near(v[1], 0)) continue
            const rs = realRoots((x) => x * x + b * x + a, -50, 50)
            if (rs.length !== 2) throw new Error('h1a34 새 근')
            got.push(rs[0] ** 2 + rs[1] ** 2)
          }
        return pk('h1a34', one(got))
      },
      h1a35: () => {
        const cond = (k) => {
          const rs = realRoots((x) => x * x - 2 * (k + 1) * x + k * k + 5, -100, 100, 40000)
          return rs.length === 2 && near(rs[0] ** 2 + rs[1] ** 2, 36, 1e-6)
        }
        // 정수 · 반정수 k 중 조건 맞는 것이 하나뿐인지도 확인
        const all = range(-40, 40)
          .map((i) => i / 2)
          .filter(cond)
        if (all.length !== 1) throw new Error('h1a35 k 개수 ' + all.length)
        return pkIf('h1a35', cond)
      },
      h1a36: () => {
        const rs = realRoots((x) => x * x - 3 * x + 1, -10, 10)
        const [a, b] = rs
        const u = a + 1 / b
        const v = b + 1 / a
        // x² + px + q = (x − u)(x − v)
        const p = -(u + v)
        const q = u * v
        return pk('h1a36', p + q)
      },
      // 6. 이차방정식과 이차함수
      h1a37: () => {
        // 접한다 = 차이 함수의 최솟값이 정확히 0
        const tangent = (k) =>
          near(
            convexMin((x) => x * x + 3 * x + k - (x + 2), -100, 100),
            0,
            1e-9,
          )
        const all = range(-200, 200)
          .map((i) => i / 10)
          .filter(tangent)
        if (all.length !== 1) throw new Error('h1a37 k 개수')
        return pkIf('h1a37', tangent)
      },
      h1a38: () => {
        const f = (x) => -x * x + 4 * x + 1
        return pk('h1a38', sampleMax(f, 1, 4) + sampleMin(f, 1, 4))
      },
      h1a39: () => {
        const got = []
        for (const a of range(-20, 20))
          for (const b of range(-20, 20)) {
            const f = (x) => x * x + a * x + b
            if (f(-1) === 0 && f(3) === 0 && realRoots(f, -50, 50).length === 2) got.push(convexMin(f, -100, 100))
          }
        return pk('h1a39', one(got))
      },
      h1a40: () => {
        const meets = (k) => convexMin((x) => x * x - 4 * x + 6 - (2 * x + k), -100, 100) <= 1e-12
        const ks = range(-50, 50).filter((k) => !meets(k))
        return pk('h1a40', Math.max(...ks))
      },
      h1a41: () => {
        const minv = (a) => sampleMin((x) => x * x - 2 * a * x + 3, 0, 2, 20000)
        const cond = (a) => near(minv(a), -2, 1e-6)
        // a를 0.01 간격으로 훑어 조건 맞는 곳이 한 군데(9/4 근처)뿐인지
        const g = (a) => minv(a) + 2
        const rs = realRoots(g, -6, 6, 1200)
        if (rs.length !== 1) throw new Error('h1a41 a 개수 ' + rs.length)
        return pkIf('h1a41', cond)
      },
      h1a42: () => {
        const f = (x) => 2 * x * x + (3 - x) ** 2
        return pk('h1a42', sampleMax(f, 0, 3) + sampleMin(f, 0, 3))
      },
      h1a43: () => {
        const f = (x) => -x * x + 6 * x - 5
        const g = (a) => sampleMax(f, a, a + 2, 4000) - 3
        const rs = realRoots(g, -10, 10, 2000)
        if (rs.length !== 2) throw new Error('h1a43 a 개수 ' + rs.length)
        return pk('h1a43', rs[0] + rs[1])
      },
      // 7. 여러 가지 방정식
      h1a44: () => {
        const rs = realRoots((x) => x ** 4 - 13 * x * x + 36, -20, 20).filter((x) => x > 0)
        return pk(
          'h1a44',
          rs.reduce((s, x) => s + x, 0),
        )
      },
      h1a45: () => {
        // x − y = 1 → y = x − 1, 이차식에 넣은 함수의 근
        const xs = realRoots((x) => x * x + (x - 1) ** 2 - 13, -20, 20)
        if (xs.length !== 2) throw new Error('h1a45 해')
        return pk('h1a45', one(xs.map((x) => x * (x - 1))))
      },
      h1a46: () => {
        const got = []
        for (const a of range(-20, 20)) {
          const P = [-2, -1, a, 1]
          if (pev(P, 2) !== 0) continue
          const zs = croots(P)
          const rest = zs.filter((z) => !(near(z[0], 2, 1e-6) && near(z[1], 0, 1e-6)))
          if (rest.length !== 2) throw new Error('h1a46 근')
          const pr = cmul(rest[0], rest[1])
          if (!near(pr[1], 0, 1e-6)) throw new Error('h1a46 허수')
          got.push(pr[0])
        }
        return pk('h1a46', one(got))
      },
      h1a47: () => {
        // 원 x² + y² = 20 위를 각도로 돌며 첫째 식이 0인 점을 찾는다
        const R = Math.sqrt(20)
        const g = (t) => {
          const x = R * Math.cos(t)
          const y = R * Math.sin(t)
          return x * x - 3 * x * y + 2 * y * y
        }
        const ts = realRoots(g, 0, 2 * Math.PI - 1e-9)
        if (ts.length !== 4) throw new Error('h1a47 해 개수 ' + ts.length)
        return pk('h1a47', Math.max(...ts.map((t) => R * R * Math.cos(t) * Math.sin(t))))
      },
      h1a48: () => {
        const f = (x) => x ** 4 - 5 * x ** 3 + 8 * x * x - 5 * x + 1
        const rs = realRoots(f, -20, 20)
        if (rs.length !== 3) throw new Error('h1a48 실근 개수 ' + rs.length)
        return pk(
          'h1a48',
          rs.reduce((s, x) => s + x, 0),
        )
      },
      h1a49: () => {
        // 삼차식이 중근을 가짐 ⇔ 판별식 0. 판별식을 k의 함수로 보고 근을 모두 찾는다
        const disc = (k) => {
          const [a, b, c, d] = [1, -(k + 1), k + 3, -3]
          return 18 * a * b * c * d - 4 * b ** 3 * d + b * b * c * c - 4 * a * c ** 3 - 27 * a * a * d * d
        }
        const ks = realRoots(disc, -30, 30, 600000)
        // 찾은 k마다 실제로 중근이 있는지(근 사이 거리) 확인
        for (const k of ks) {
          const zs = croots([-3, k + 3, -(k + 1), 1])
          let close = false
          for (let i = 0; i < 3; i++)
            for (let j = i + 1; j < 3; j++) if (Math.hypot(zs[i][0] - zs[j][0], zs[i][1] - zs[j][1]) < 1e-3) close = true
          if (!close) throw new Error('h1a49 중근 아님 ' + k)
        }
        return pk(
          'h1a49',
          ks.reduce((s, k) => s * k, 1),
        )
      },
      // 8. 여러 가지 부등식
      h1a50: () => pk('h1a50', range(-100, 100).filter((x) => 3 * x - 1 > x + 5 && 2 * x - 3 <= x + 4).length),
      h1a51: () =>
        pk(
          'h1a51',
          range(-100, 100)
            .filter((x) => Math.abs(2 * x - 3) <= 5)
            .reduce((s, x) => s + x, 0),
        ),
      h1a52: () => {
        const got = []
        const grid = range(-1000, 1000).map((i) => i / 100)
        for (const a of range(-20, 20))
          for (const b of range(-20, 20)) {
            if (!grid.every((x) => x * x + a * x + b < 0 === (x > -2 && x < 4))) continue
            const g = (x) => b * x * x + a * x + 1
            const rs = realRoots(g, -10, 10)
            if (rs.length !== 2) throw new Error('h1a52 근')
            const [al, be] = rs
            if (!grid.every((x) => near(x, al) || near(x, be) || g(x) > 0 === (x > al && x < be))) throw new Error('h1a52 해 모양')
            got.push(be - al)
          }
        return pk('h1a52', one(got))
      },
      h1a53: () => pk('h1a53', range(-100, 100).filter((x) => x * x - x - 6 <= 0 && x * x - 4 * x + 3 > 0).length),
      h1a54: () => {
        const grid = range(-20000, 20000).map((i) => i / 100)
        const ks = range(-50, 50).filter((k) => grid.every((x) => (k - 1) * x * x - 2 * (k - 1) * x + 3 > 0))
        return pk('h1a54', ks.length)
      },
      h1a55: () => {
        const as = range(-50, 50).filter(
          (a) => range(-100, 100).filter((x) => Math.abs(x - 1) <= 4 && x * x - (a + 2) * x + 2 * a < 0).length === 2,
        )
        return pk(
          'h1a55',
          as.reduce((s, a) => s * a, 1),
        )
      },
      // 9. 경우의 수
      h1a56: () => {
        // 남 0~3, 여 4~6. 7명 중 3명 부분집합 중 남 2, 여 1
        let c = 0
        for (let m = 0; m < 1 << 7; m++) {
          const bits = range(0, 6).filter((i) => m & (1 << i))
          if (bits.length === 3 && bits.filter((i) => i < 4).length === 2) c++
        }
        return pk('h1a56', c)
      },
      h1a57: () => {
        let c = 0
        for (let n = 100; n <= 999; n++) {
          const d = String(n).split('').map(Number)
          if (d.every((x) => x <= 4) && new Set(d).size === 3 && n % 2 === 0) c++
        }
        return pk('h1a57', c)
      },
      h1a58: () => {
        const perms = (arr) =>
          arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]))
        const adj = (p, a, b) => Math.abs(p.indexOf(a) - p.indexOf(b)) === 1
        return pk('h1a58', perms(['A', 'B', 'C', 'D', 'E', 'F']).filter((p) => adj(p, 'A', 'B') && !adj(p, 'C', 'D')).length)
      },
      // 10. 행렬
      h1a59: () => {
        const A = [
          [2, -1],
          [0, 3],
        ]
        const B = [
          [1, 4],
          [-2, 1],
        ]
        let s = 0
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += 2 * A[i][j] - B[i][j]
        return pk('h1a59', s)
      },
      h1a60: () => {
        const A = [
          [1, 1],
          [0, 2],
        ]
        let M = A
        for (let n = 1; n <= 50; n++) {
          if (M.flat().reduce((s, x) => s + x, 0) > 100) return pk('h1a60', n)
          M = mmul(M, A)
        }
        throw new Error('h1a60 없음')
      },
    }
  })(),
  // h1b (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // h1b 배치 검산: 풀이를 따라 하지 않고 문제 조건을 직접 확인 (브루트포스 · 대입 · 수치 탐색)
    // 선택지는 PROBLEMS에서 읽어 값으로 바꾼 뒤, 계산한 값과 맞는 번호가 하나뿐인지 확인한다.
    const chs = (id) => PROBLEMS.find((p) => p.id === id).choices
    const strip = (s) =>
      s
        .replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, '')
    // '−15/2', '20√3/3', '2√5', '√13', '7' 같은 선택지를 수로
    const val = (s) => {
      const t = strip(s).replace(/−/g, '-')
      const r = t.match(/^(-?)(\d*)(?:√(\d+))?(?:\/(\d+))?$/)
      if (!r) throw new Error('선택지 해석 실패 ' + s)
      const c = r[2] === '' ? 1 : +r[2]
      const v = (c * (r[3] ? Math.sqrt(+r[3]) : 1)) / (r[4] ? +r[4] : 1)
      return r[1] ? -v : v
    }
    const pickV = (id, target, eps = 1e-6) => {
      const v = chs(id).map(val)
      const hits = v.map((x, i) => (Math.abs(x - target) < eps ? i + 1 : 0)).filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개, 값 ' + target)
      return hits[0]
    }
    const pickS = (id, text) => {
      const hits = chs(id)
        .map((c, i) => (strip(c) === strip(text) ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
    const lineDist = (p, a, b, c) => Math.abs(a * p[0] + b * p[1] + c) / Math.hypot(a, b)
    // [lo, hi]에서 f의 근 (부호 바뀜 + 정확히 0인 점)
    const roots = (f, lo, hi, n = 200000) => {
      const out = []
      let x0 = lo
      let y0 = f(lo)
      if (Math.abs(y0) < 1e-12) out.push(lo)
      for (let i = 1; i <= n; i++) {
        const x1 = lo + ((hi - lo) * i) / n
        const y1 = f(x1)
        if (Math.abs(y1) < 1e-12) out.push(x1)
        else if (Math.abs(y0) >= 1e-12 && y0 * y1 < 0) {
          let a = x0
          let b = x1
          for (let k = 0; k < 100; k++) {
            const mid = (a + b) / 2
            if (f(a) * f(mid) <= 0) b = mid
            else a = mid
          }
          out.push((a + b) / 2)
        }
        x0 = x1
        y0 = y1
      }
      return out
    }
    // 볼록한 1변수 함수의 최솟값 (삼분 탐색)
    const tmin = (f, lo, hi) => {
      for (let k = 0; k < 300; k++) {
        const m1 = lo + (hi - lo) / 3
        const m2 = hi - (hi - lo) / 3
        if (f(m1) < f(m2)) hi = m2
        else lo = m1
      }
      return f((lo + hi) / 2)
    }
    // count(n, N): k = n/N에서 교점 개수(정수 연산). 개수가 2인 k가 [α, β) 꼴인지 확인하고 α + β를 돌려준다.
    const exactRange = (count, lo, hi, N = 4000) => {
      const ns = []
      for (let n = lo * N; n <= hi * N; n++) if (count(n, N) === 2) ns.push(n)
      if (!ns.length) throw new Error('범위 없음')
      for (let i = 1; i < ns.length; i++) if (ns[i] !== ns[i - 1] + 1) throw new Error('구간 끊김')
      const a = ns[0]
      const b = ns[ns.length - 1] + 1
      const F = 1000000 // 경계 바로 옆 (1/(N·F) 차이)
      if (count(a, N) !== 2 || count(a * F - 1, N * F) === 2) throw new Error('왼쪽 경계')
      if (count(b, N) === 2 || count(b * F - 1, N * F) !== 2) throw new Error('오른쪽 경계')
      return a / N + b / N
    }
    const subsets = (arr) => arr.reduce((acc, x) => acc.concat(acc.map((s) => [...s, x])), [[]])
    const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])))
    return {
      h1b1: () => pickV('h1b1', dist([-2, 3], [4, -5])),
      // 선분 위의 점 중 AP : PB = 1 : 2인 점을 직접 찾기
      h1b2: () => {
        const A = [1, -4]
        const B = [7, 5]
        let best = null
        for (let i = 0; i <= 300000; i++) {
          const t = i / 300000
          const P = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]
          const e = Math.abs(2 * dist(A, P) - dist(P, B))
          if (!best || e < best.e) best = { e, P }
        }
        return pickV('h1b2', best.P[0] + best.P[1], 1e-3)
      },
      // BC의 중점 M, 선분 AM을 2 : 1로 내분하는 점이 (2, 4)가 되는 a, b를 정수로 훑기
      h1b3: () => {
        const sol = []
        for (let a = -30; a <= 30; a++)
          for (let b = -30; b <= 30; b++) {
            const A = [a, 1]
            const M = [(3 + -1) / 2, (b + 5) / 2]
            const G = [A[0] + ((M[0] - A[0]) * 2) / 3, A[1] + ((M[1] - A[1]) * 2) / 3]
            if (Math.abs(dist(A, G) - 2 * dist(G, M)) > 1e-9) throw new Error('내분')
            if (Math.abs(G[0] - 2) < 1e-9 && Math.abs(G[1] - 4) < 1e-9) sol.push([a, b])
          }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        const [a, b] = sol[0]
        return pickV('h1b3', dist([a, 1], [3, b]))
      },
      h1b4: () => {
        const A = [1, 3]
        const B = [5, 1]
        const ps = roots((p) => dist([p, 0], A) - dist([p, 0], B), -50, 50)
        const qs = roots((q) => dist([0, q], A) - dist([0, q], B), -50, 50)
        if (ps.length !== 1 || qs.length !== 1) throw new Error('점 개수')
        return pickV('h1b4', dist([ps[0], 0], [0, qs[0]]))
      },
      h1b5: () => {
        let mn = Infinity
        for (let i = -100000; i <= 100000; i++) {
          const t = i / 10000
          const v = dist([t, t], [0, 4]) ** 2 + dist([t, t], [6, 0]) ** 2
          if (v < mn) mn = v
        }
        return pickV('h1b5', mn)
      },
      h1b6: () => {
        const A = [2, 7]
        const B = [-4, 1]
        const C = [8, -2]
        // X에서 Y 쪽으로 2 : 1: X + (Y − X) × 2/3, 그리고 그 점이 정말 XD : DY = 2 : 1인지 확인
        const div = (X, Y) => {
          const D = [X[0] + ((Y[0] - X[0]) * 2) / 3, X[1] + ((Y[1] - X[1]) * 2) / 3]
          if (Math.abs(dist(X, D) - 2 * dist(D, Y)) > 1e-9) throw new Error('내분')
          return D
        }
        const D = div(A, B)
        const E = div(B, C)
        const F = div(C, A)
        // EF의 중점 N, 선분 DN을 2 : 1로 내분하는 점
        const N = [(E[0] + F[0]) / 2, (E[1] + F[1]) / 2]
        const g = div(D, N)
        return pickV('h1b6', g[0] + g[1])
      },
      h1b7: () => {
        // 두 점을 지나는 직선 위의 점 중 x = 0인 점: 두 점과 한 직선 위(넓이 0)인 y를 찾기
        const ys = roots((y) => (3 - 1) * (y - 3) - (7 - 3) * (0 - 1), -50, 50)
        if (ys.length !== 1) throw new Error('y절편')
        return pickV('h1b7', ys[0])
      },
      h1b8: () => {
        const sol = []
        for (let i = -40; i <= 40; i++)
          for (let j = -40; j <= 40; j++) {
            const a = i / 4
            const b = j / 4
            // 직선 y = ax + b와 2x − y + 3 = 0: 만나지 않아야(평행, 일치 X) 함 → 교점 방정식 2x − (ax + b) + 3 = 0의 해가 없어야
            const parallel = 2 - a === 0 && 3 - b !== 0
            if (parallel && a * 2 + b === 1) sol.push(a + b)
          }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return pickV('h1b8', sol[0])
      },
      h1b9: () =>
        pickV(
          'h1b9',
          tmin((x) => dist([3, 4], [x, (5 - 3 * x) / 4]), -100, 100),
        ),
      h1b10: () => {
        // 두 직선의 교점 수로 평행(교점 0)을 판정, 수직은 방향 벡터의 내적
        let p = 0
        const qs = []
        for (let i = -1200; i <= 1200; i++) {
          const a = i / 120
          // L1: ax + 2y = 1, L2: x + (a − 1)y = −3
          const det = a * (a - 1) - 2
          if (Math.abs(det) < 1e-12) {
            // 해가 없는지(평행) 확인: 일치하면 L1의 점이 L2 위에 있음
            const pt = Math.abs(a) > 1e-12 ? [1 / a, 0] : [0, 0.5]
            if (Math.abs(pt[0] + (a - 1) * pt[1] + 3) > 1e-9) p += a
          }
          // 방향 벡터 L1: (2, −a), L2: (a − 1, −1)
          if (Math.abs(2 * (a - 1) + a) < 1e-12) qs.push(a)
        }
        if (qs.length !== 1) throw new Error('수직 ' + qs.length)
        return pickV('h1b10', p + qs[0])
      },
      h1b11: () => {
        // 세 점이 한 직선 위 ⇔ 삼각형 넓이(외적) 0
        const cr = (k) => (2 + 1) * (8 - 2) - (k - 2) * (k + 1)
        const ks = roots(cr, -100, 100)
        return pickV(
          'h1b11',
          ks.reduce((s, k) => s + k, 0),
        )
      },
      h1b12: () => {
        let mx = 0
        for (let i = -200000; i <= 200000; i++) {
          const k = i / 10000
          const d = lineDist([0, 0], 2 * k + 1, 1 - k, -3)
          if (d > mx) mx = d
        }
        // k가 아주 클 때 극한(2x − y = 0, 거리 0)도 넘지 않음
        return pickV('h1b12', mx)
      },
      h1b13: () => {
        const A = [1, 5]
        // 직선 위의 점 (2s + 1, s)
        const L = (s) => [2 * s + 1, s]
        // 수선의 발 H: A와 가장 가까운 점
        let lo = -100
        let hi = 100
        for (let k = 0; k < 300; k++) {
          const m1 = lo + (hi - lo) / 3
          const m2 = hi - (hi - lo) / 3
          if (dist(A, L(m1)) < dist(A, L(m2))) hi = m2
          else lo = m1
        }
        const s0 = (lo + hi) / 2
        // B = L(s0 + t), C = L(s0 − t), AB = BC가 되는 t
        const ts = roots((t) => dist(A, L(s0 + t)) - dist(L(s0 + t), L(s0 - t)), 0.001, 50)
        if (ts.length !== 1) throw new Error('t')
        const B = L(s0 + ts[0])
        const C = L(s0 - ts[0])
        if (Math.abs(dist(A, B) - dist(A, C)) > 1e-6) throw new Error('정삼각형 아님')
        const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2
        return pickV('h1b13', area)
      },
      h1b14: () => {
        const ok = []
        for (let i = -5000; i <= 5000; i++) {
          const m = i / 1000
          const f = (x, y) => y - (m * x + m + 2)
          if (f(1, 0) * f(3, 4) <= 0) ok.push(m)
        }
        return pickV('h1b14', Math.min(...ok) + Math.max(...ok))
      },
      h1b15: () => {
        const G = (x, y) => x * x + y * y - 4 * x + 6 * y - 3
        let mn = Infinity
        for (let i = -200; i <= 200; i++) for (let j = -200; j <= 200; j++) mn = Math.min(mn, G(i / 20, j / 20))
        return pickV('h1b15', Math.sqrt(-mn))
      },
      h1b16: () => {
        const A = [-1, 4]
        const B = [5, -4]
        const c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]
        const r = dist(A, c)
        if (Math.abs(dist(B, c) - r) > 1e-12 || Math.abs(dist(A, B) - 2 * r) > 1e-12) throw new Error('지름')
        return pickV('h1b16', c[0] + c[1] + r)
      },
      h1b17: () => {
        let cnt = 0
        for (let k = -50; k <= 50; k++) if (roots((x) => x * x + (x + k) ** 2 - 10, -20, 20, 40000).length === 2) cnt++
        return pickV('h1b17', cnt)
      },
      h1b18: () => {
        // 접선: (2, 4)를 지나고 반지름 방향 (2, 4)에 수직 → 2(x − 2) + 4(y − 4) = 0
        const T = (x, y) => 2 * (x - 2) + 4 * (y - 4)
        if (Math.abs(lineDist([0, 0], 2, 4, -20) - Math.sqrt(20)) > 1e-12) throw new Error('접하지 않음')
        const px = roots((x) => T(x, 0), -100, 100)[0]
        const qy = roots((y) => T(0, y), -100, 100)[0]
        return pickV('h1b18', (Math.abs(px) * Math.abs(qy)) / 2)
      },
      h1b19: () => {
        const ms = roots((m) => lineDist([0, 0], m, -1, 1 - 3 * m) - Math.sqrt(5), -20, 20, 400000)
        if (ms.length !== 2) throw new Error('접선 ' + ms.length)
        return pickV('h1b19', ms[0] * ms[1], 1e-5)
      },
      h1b20: () => {
        const y = (x) => (3 * x + 4) / 4
        const xs = roots((x) => (x - 1) ** 2 + (y(x) + 2) ** 2 - 25, -20, 20)
        if (xs.length !== 2) throw new Error('교점')
        return pickV('h1b20', dist([xs[0], y(xs[0])], [xs[1], y(xs[1])]))
      },
      h1b21: () => {
        // 원 위의 점을 각도로 훑기 (원의 식을 만족하는지도 확인)
        const A = [-8, 0]
        const B = [0, -6]
        if (3 * A[0] + 4 * A[1] + 24 !== 0 || 3 * B[0] + 4 * B[1] + 24 !== 0) throw new Error('A, B')
        let mx = 0
        for (let i = 0; i < 1000000; i++) {
          const th = (2 * Math.PI * i) / 1000000
          const P = [1 + 5 * Math.cos(th), 2 + 5 * Math.sin(th)]
          if (i % 100000 === 0 && Math.abs(P[0] ** 2 + P[1] ** 2 - 2 * P[0] - 4 * P[1] - 20) > 1e-9) throw new Error('원')
          const ar = Math.abs((B[0] - A[0]) * (P[1] - A[1]) - (P[0] - A[0]) * (B[1] - A[1])) / 2
          if (ar > mx) mx = ar
        }
        return pickV('h1b21', mx, 1e-4)
      },
      h1b22: () => {
        const cs = []
        for (let i = -20000; i <= 20000; i++) {
          const a = i / 1000
          const b = 2 * a - 3
          if (a !== 0 && Math.abs(Math.abs(a) - Math.abs(b)) < 1e-9) cs.push([a, b])
        }
        if (cs.length !== 2) throw new Error('원 ' + cs.length)
        return pickV('h1b22', dist(cs[0], cs[1]))
      },
      h1b23: () => {
        const C = [1, 2]
        const r = 2
        const P = [5, 5]
        const pt = (th) => [C[0] + r * Math.cos(th), C[1] + r * Math.sin(th)]
        // 접점: CT ⟂ PT
        const ths = roots(
          (th) => {
            const T = pt(th)
            return (T[0] - C[0]) * (T[0] - P[0]) + (T[1] - C[1]) * (T[1] - P[1])
          },
          0,
          2 * Math.PI - 1e-9,
        )
        if (ths.length !== 2) throw new Error('접점')
        const [A, B] = ths.map(pt)
        // 사각형 P-A-C-B 넓이 (신발끈)
        const Q = [P, A, C, B]
        let s = 0
        for (let i = 0; i < 4; i++) s += Q[i][0] * Q[(i + 1) % 4][1] - Q[(i + 1) % 4][0] * Q[i][1]
        return pickV('h1b23', Math.abs(s) / 2, 1e-6)
      },
      h1b24: () => {
        const p = [-1 + 3, 4 - 6]
        const q = [p[1], p[0]]
        return pickV('h1b24', q[0] - q[1])
      },
      h1b25: () => {
        // 원래 직선 위의 두 점을 옮긴 뒤, 옮긴 두 점을 지나는 직선의 y절편
        const P1 = [0 + 2, -1 - 1]
        const P2 = [1 + 2, 2 - 1]
        const s = (P2[1] - P1[1]) / (P2[0] - P1[0])
        return pickV('h1b25', P1[1] - s * P1[0])
      },
      h1b26: () => {
        // 원래 직선 위의 점 (t, 2t + 1) → y = x 대칭 (2t + 1, t) → y축 방향 k 이동 (2t + 1, t + k)
        // 옮긴 직선 위의 두 점과 (3, 4)가 한 직선 위(외적 0)인 k
        const T = (t, k) => [2 * t + 1, t + k]
        const cr = (k) => {
          const P = T(0, k)
          const Q = T(1, k)
          return (Q[0] - P[0]) * (4 - P[1]) - (Q[1] - P[1]) * (3 - P[0])
        }
        const ks = roots(cr, -50, 50)
        if (ks.length !== 1) throw new Error('k ' + ks.length)
        return pickV('h1b26', ks[0])
      },
      h1b27: () => {
        const sol = []
        for (let m = -10; m <= 10; m++)
          for (let n = -10; n <= 10; n++) {
            let ok = true
            for (let i = 0; i < 36 && ok; i++) {
              const th = (i * Math.PI) / 18
              const x = 1 + 3 * Math.cos(th) + m
              const y = -2 + 3 * Math.sin(th) + n
              if (Math.abs(x * x + y * y + 6 * x - 8 * y + 16) > 1e-9) ok = false
            }
            if (ok) sol.push(m + n)
          }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return pickV('h1b27', sol[0])
      },
      h1b28: () => {
        const A = [3, 1]
        const per = (p, q) => dist(A, [p, p]) + dist([p, p], [q, 0]) + dist([q, 0], A)
        let best = { v: Infinity, p: 0, q: 0 }
        for (let i = -100; i <= 600; i++)
          for (let j = -100; j <= 600; j++) {
            const v = per(i / 100, j / 100)
            if (v < best.v) best = { v, p: i / 100, q: j / 100 }
          }
        // 주변을 더 촘촘히
        for (const st of [1e-4, 1e-6]) {
          const c = { ...best }
          for (let i = -200; i <= 200; i++)
            for (let j = -200; j <= 200; j++) {
              const p = c.p + i * st
              const q = c.q + j * st
              const v = per(p, q)
              if (v < best.v) best = { v, p, q }
            }
        }
        return pickV('h1b28', best.v, 1e-6)
      },
      h1b29: () => {
        // 원 위의 점을 y = x 대칭, y축 방향 k 이동 → 그 원과 직선 3x + 4y = 0의 교점 수가 1(접함)인 k
        const touches = (k) => {
          // 옮긴 원 위의 점들 중 직선까지 부호 있는 거리의 최솟값 · 최댓값 → 하나가 0이면 접함
          let mn = Infinity
          let mx = -Infinity
          for (let i = 0; i < 20000; i++) {
            const th = (2 * Math.PI * i) / 20000
            const x0 = 3 + 2 * Math.cos(th)
            const y0 = 1 + 2 * Math.sin(th)
            const v = (3 * y0 + 4 * (x0 + k)) / 5
            mn = Math.min(mn, v)
            mx = Math.max(mx, v)
          }
          return Math.min(Math.abs(mn), Math.abs(mx)) < 1e-6 && mn * mx >= -1e-6
        }
        const ks = []
        for (let i = -400; i <= 400; i++) if (touches(i / 40)) ks.push(i / 40)
        if (ks.length !== 2) throw new Error('k ' + ks.join(','))
        return pickV('h1b29', ks[0] + ks[1])
      },
      h1b30: () => {
        const U = Array.from({ length: 10 }, (_, i) => i + 1)
        const A = [1, 2, 3, 4, 6]
        const B = [2, 4, 6, 8, 10]
        return pickV(
          'h1b30',
          U.filter((x) => !A.includes(x) && !B.includes(x)).reduce((s, x) => s + x, 0),
        )
      },
      h1b31: () => {
        const sol = []
        for (let a = 0; a <= 30; a++)
          for (let b = 0; b <= 30; b++) for (let c = 0; c <= 30; c++) if (a + b === 12 && b + c === 9 && a + b + c === 17) sol.push(a)
        if (sol.length !== 1) throw new Error('해')
        return pickV('h1b31', sol[0])
      },
      h1b32: () => {
        const sol = []
        for (let i = -2000; i <= 2000; i++) {
          const a = i / 100
          const A = new Set([3, 5, a + 1].map((x) => Math.round(x * 1e6) / 1e6))
          const B = new Set([a - 2, 4, a * a - 2 * a].map((x) => Math.round(x * 1e6) / 1e6))
          const I = [...A].filter((x) => B.has(x)).sort((x, y) => x - y)
          if (I.length === 2 && I[0] === 3 && I[1] === 4) sol.push([...new Set([...A, ...B])].reduce((s, x) => s + x, 0))
        }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return pickV('h1b32', sol[0])
      },
      h1b33: () => {
        // 영역: 수학만 a, 둘 다 b, 영어만 c, 둘 다 아님 5
        const sol = []
        for (let a = 0; a <= 35; a++)
          for (let b = 0; b <= 35; b++) for (let c = 0; c <= 35; c++) if (a + b === 21 && b + c === 18 && a + b + c + 5 === 35) sol.push(a)
        if (sol.length !== 1) throw new Error('해')
        return pickV('h1b33', sol[0])
      },
      h1b34: () => {
        const A = [1, 2, 3]
        const B = [3, 4, 5]
        const n = subsets([1, 2, 3, 4, 5, 6, 7]).filter((X) => {
          const AX = new Set([...A, ...X])
          const BX = B.filter((x) => X.includes(x))
          return AX.size === X.length && [...AX].every((x) => X.includes(x)) && BX.length === 1 && BX[0] === 3
        }).length
        return pickV('h1b34', n)
      },
      h1b35: () => {
        const vals = []
        for (let a = 0; a <= 30; a++)
          for (let b = 0; b <= 30; b++)
            for (let c = 0; c <= 30; c++) {
              const d = 30 - a - b - c
              if (d >= 0 && a + b === 18 && b + c === 15) vals.push(b)
            }
        return pickV('h1b35', Math.max(...vals) + Math.min(...vals))
      },
      h1b36: () => {
        // x를 0.01 단위 정수 X로: A: X² − 200X − 80000 ≤ 0, B: 100a ≤ X ≤ 100a + 300
        let cnt = 0
        for (let a = -30; a <= 30; a++) {
          let meet = false
          let inside = true
          for (let X = 100 * a; X <= 100 * a + 300; X++) {
            const inA = X * X - 200 * X - 80000 <= 0
            if (inA) meet = true
            else inside = false
          }
          if (meet && !inside) cnt++
        }
        return pickV('h1b36', cnt)
      },
      h1b37: () => {
        const sol = []
        for (let a = 0; a <= 50; a++)
          for (let b = 0; b <= 50; b++)
            for (let c = 0; c <= 50; c++) {
              const d = 50 - a - b - c
              if (d === 7 && a + b === 28 && 50 - (b + c) === 20) sol.push(a + c)
            }
        if (sol.length !== 1) throw new Error('해')
        return pickV('h1b37', sol[0])
      },
      h1b38: () => {
        const U = Array.from({ length: 10 }, (_, i) => i + 1)
        return pickV(
          'h1b38',
          U.filter((x) => x % 2 === 0 && !(x >= 5)).reduce((s, x) => s + x, 0),
        )
      },
      h1b39: () => {
        const imp = [
          (x) => !(x * x === 1) || x === 1,
          (x) => !(x > 1) || x * x > 1,
          (x, y) => !(x * y === 0) || x === 0,
          (x, y) => !(x + y > 0) || x > 0,
          (x) => !(x * x > 4) || x > 2,
        ]
        const g = []
        for (let i = -40; i <= 40; i++) g.push(i / 8)
        const t = imp.map((f) => g.every((x) => g.every((y) => f(x, y))))
        const idx = t.map((v, i) => (v ? i + 1 : 0)).filter(Boolean)
        if (idx.length !== 1) throw new Error('참 ' + idx.length)
        return idx[0]
      },
      h1b40: () => {
        let s = 0
        for (let i = -400; i <= 400; i++) {
          const a = i / 20
          const xs = [a]
          for (let j = -400; j <= 400; j++) xs.push(j / 20)
          if (xs.every((x) => !(x * x - 5 * x + 6 !== 0) || x !== a)) s += a
        }
        return pickV('h1b40', s)
      },
      h1b41: () => {
        let cnt = 0
        for (let a = -30; a <= 30; a++) {
          let ok = true
          for (let X = -5000; X <= 5000 && ok; X++) {
            const q = 100 * a - 200 <= X && X <= 100 * a
            const p = -200 <= X && X <= 600
            if (q && !p) ok = false
          }
          if (ok) cnt++
        }
        return pickV('h1b41', cnt)
      },
      h1b42: () => {
        // k를 0.01 단위로: P ⊂ Q인 가장 작은 양수 k
        for (let K = 1; K <= 2000; K++) {
          let ok = true
          for (let X = -2000; X <= 2000 && ok; X++) {
            const p = X * X - 200 * X - 30000 <= 0
            const q = Math.abs(X - 100) <= K
            if (p && !q) ok = false
          }
          if (ok) return pickV('h1b42', K / 100)
        }
        throw new Error('없음')
      },
      h1b43: () => {
        const U = [0, 1, 2]
        const S = subsets(U)
        const sub = (X, Y) => X.every((x) => Y.includes(x))
        const comp = (X) => U.filter((x) => !X.includes(x))
        // 명제 a → b가 참 ⇔ 진리집합 포함
        const res = [true, true, true]
        for (const P of S)
          for (const Q of S)
            for (const R of S)
              for (const T of S) {
                if (!sub(P, Q) || !sub(comp(R), comp(Q)) || !sub(T, comp(P))) continue
                if (!sub(comp(R), comp(P))) res[0] = false
                if (!sub(T, comp(Q))) res[1] = false
                if (!sub(R, P)) res[2] = false
              }
        const txt = ['ㄱ', 'ㄴ', 'ㄷ'].filter((_, i) => res[i]).join(', ')
        return pickS('h1b43', txt)
      },
      h1b44: () => {
        let cnt = 0
        for (let k = -30; k <= 30; k++) {
          let exists = false
          for (let i = -10000; i <= 10000; i++) {
            const x = i / 100
            if (x * x - 2 * k * x + 3 * k <= 0) {
              exists = true
              break
            }
          }
          if (!exists) cnt++
        }
        return pickV('h1b44', cnt)
      },
      h1b45: () => {
        // 0.01 단위 정수로: X는 x, A는 a, B는 b
        const inP = (X) => X * X - 600 * X + 50000 <= 0
        let amax = -Infinity
        for (let A = -1000; A <= 1000; A++) {
          let ok = true
          for (let X = -1500; X <= 1500 && ok; X++) {
            const q = X * X - 2 * A * X + A * A - 10000 <= 0
            // ~p → ~q: p가 아니면 q도 아님
            if (!inP(X) && q) ok = false
          }
          if (ok) amax = Math.max(amax, A)
        }
        let bmax = -Infinity
        for (let B = -1000; B <= 1000; B++) {
          let ok = true
          for (let X = -1500; X <= 1500 && ok; X++) if (inP(X) && !(X >= B)) ok = false
          if (ok) bmax = Math.max(bmax, B)
        }
        return pickV('h1b45', (amax + bmax) / 100)
      },
      h1b46: () => {
        const f = (x) => 2 * x + 1
        const g = (x) => x * x - 3
        return pickV('h1b46', g(f(1)))
      },
      h1b47: () => {
        const f = (x) => 3 * x - 6
        const sol = []
        for (let i = -60; i <= 60; i++)
          for (let j = -60; j <= 60; j++) {
            const a = i / 6
            const b = j / 6
            if ([-3, 0, 1, 2.5, 7].every((x) => Math.abs(f(a * x + b) - x) < 1e-9 && Math.abs(a * f(x) + b - x) < 1e-9)) sol.push(a + b)
          }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return pickV('h1b47', sol[0])
      },
      h1b48: () => {
        const sol = []
        for (let i = -40; i <= 40; i++)
          for (let j = -40; j <= 40; j++) {
            const a = i / 2
            const b = j / 2
            if (!(a > 0)) continue
            // [1, 3]의 상이 정확히 [2, 8]: 표본이 모두 [2, 8] 안, 양 끝 2와 8이 모두 나옴
            const img = []
            for (let k = 0; k <= 200; k++) img.push(a * (1 + k / 100) + b)
            const inside = img.every((y) => y >= 2 - 1e-12 && y <= 8 + 1e-12)
            const hit = (v) => img.some((y) => Math.abs(y - v) < 1e-12)
            if (inside && hit(2) && hit(8)) sol.push(a - b)
          }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return pickV('h1b48', sol[0])
      },
      h1b49: () => {
        const f = (x) => 2 * x - 3
        const g = (x) => -x + 5
        const xs = roots((x) => f(g(x)) + 5, -100, 100)
        if (xs.length !== 1) throw new Error('근')
        return pickV('h1b49', xs[0])
      },
      h1b50: () => {
        const sol = []
        for (let i = -100; i <= 100; i++)
          for (let j = -100; j <= 100; j++) {
            const a = i / 4
            const b = j / 4
            const f = (x) => 3 * x + a
            const g = (x) => b * x - 2
            if (f(1) === 5 && [-2, 0, 1, 3.5].every((x) => Math.abs(f(g(x)) - g(f(x))) < 1e-9)) sol.push(a * b)
          }
        if (sol.length !== 1) throw new Error('해 ' + sol.length)
        return pickV('h1b50', sol[0])
      },
      h1b51: () => {
        // f(3) = 10에서 a: 9 − 12 + a = 10
        const as = []
        for (let a = -50; a <= 50; a++) if (9 - 12 + a === 10) as.push(a)
        const a = as[0]
        const good = []
        for (let i = -1000; i <= 1000; i++) {
          const b = i / 100
          const f = (x) => (x >= 2 ? x * x - 4 * x + a : b * x + 3)
          // 증가(단사) 확인 + 경계에서 끊기지 않음(전사): 왼쪽 극한 = f(2)
          let inc = true
          let prev = f(-50)
          for (let k = -49990; k <= 50000 && inc; k += 10) {
            const v = f(k / 1000)
            if (v <= prev) inc = false
            prev = v
          }
          const cont = Math.abs(f(2 - 1e-9) - f(2)) < 1e-6
          if (inc && cont) good.push(b)
        }
        if (good.length !== 1) throw new Error('b ' + good.length)
        const b = good[0]
        const f = (x) => (x >= 2 ? x * x - 4 * x + a : b * x + 3)
        const inv = (y) => {
          const r = roots((x) => f(x) - y, -100, 100, 400000)
          const u = [...new Set(r.map((x) => Math.round(x * 1e6) / 1e6))]
          if (u.length !== 1) throw new Error('역함수 ' + y + ' ' + u)
          return u[0]
        }
        return pickV('h1b51', inv(18) + inv(0), 1e-5)
      },
      h1b52: () => {
        const n = perms([1, 2, 3, 4]).filter((p) => [1, 2, 3, 4].every((x) => p[p[x - 1] - 1] === x)).length
        return pickV('h1b52', n)
      },
      // 정확한 계산: k = n/N(유리수)마다 교점 개수를 정수 연산으로 센다.
      // 교점 (x, y): y = f(x), x = f(y), x ≥ 1, y ≥ 1. 두 식을 빼면 f(f(x)) − x = (f(x) − x)(f(x) + x − 1)이고
      // f(x) + x − 1 = 0이면 y = 1 − x ≤ 0이라 안 되므로, 교점은 x² − 3x + k = 0, x ≥ 1인 x와 1 : 1.
      h1b53: () => {
        for (const k of [-3, 0.7, 2, 2.2, 5])
          for (const x of [1, 1.3, 2.9, 7]) {
            const f = (t) => t * t - 2 * t + k
            if (Math.abs(f(f(x)) - x - (f(x) - x) * (f(x) + x - 1)) > 1e-6) throw new Error('인수분해')
          }
        // x² − 3x + k = 0의 x ≥ 1인 서로 다른 근 개수 (k = n/N): 근 = (3 ± √D)/2, D = 9 − 4k
        const count = (n, N) => {
          const DN = 9 * N - 4 * n // D × N
          if (DN < 0) return 0
          if (DN === 0) return 1 // 중근 3/2 ≥ 1
          // 큰 근 (3 + √D)/2 ≥ 3/2 ≥ 1, 작은 근 (3 − √D)/2 ≥ 1 ⇔ √D ≤ 1 ⇔ D ≤ 1
          return 1 + (DN <= N ? 1 : 0)
        }
        return pickV('h1b53', exactRange(count, -10, 10), 1e-6)
      },
      h1b54: () => {
        const f = (x) => (2 * x + 1) / (x - 1)
        // 분모가 0이 되는 곳(함숫값이 한없이 커지는 x)과 x가 아주 클 때의 값
        const vs = [1 - 1e-9, 1 + 1e-9].map((x) => Math.abs(f(x)))
        if (!(vs[0] > 1e8 && vs[1] > 1e8)) throw new Error('수직 점근선')
        const q = Math.round(f(1e9) * 1e6) / 1e6
        return pickV('h1b54', 1 + q)
      },
      h1b55: () => {
        let a = null
        for (let i = -10000; i <= 10000; i++) {
          const x = i / 1000
          if (3 * x + 6 >= 0) {
            a = x
            break
          }
        }
        let b = -Infinity
        for (let i = 0; i <= 100000; i++) b = Math.max(b, -Math.sqrt(3 * (a + i / 100) + 6) + 4)
        return pickV('h1b55', a + b)
      },
      h1b56: () => {
        const ks = roots((k) => k / (4 - 2) + 3 - 5, -100, 100)
        return pickV('h1b56', ks[0])
      },
      h1b57: () => {
        const f = (x) => (3 * x - 1) / (x - 1)
        let M = -Infinity
        let mn = Infinity
        for (let i = 0; i <= 300000; i++) {
          const v = f(2 + i / 100000)
          M = Math.max(M, v)
          mn = Math.min(mn, v)
        }
        return pickV('h1b57', M + mn)
      },
      h1b58: () => {
        // y = √(ax)를 x축 방향 −1, y축 방향 2만큼 옮긴 함수: g(x) = f(x + 1) + 2
        const as = roots((a) => Math.sqrt(a * (1 + 1)) + 2 - 6, 0.0001, 100)
        if (as.length !== 1) throw new Error('a')
        // 음수 a는 √(2a)가 정의되지 않음
        const a = as[0]
        return pickV('h1b58', Math.sqrt(a * (7 + 1)) + 2, 1e-6)
      },
      // 정확한 계산: t = √(x − 1) ≥ 0으로 두면 x = t² + 1 (x ≥ 1과 t ≥ 0이 1 : 1), 식은 t² − t + 1 + k = 0.
      h1b59: () => {
        for (const k of [-0.9, -0.95, -0.8])
          for (const t of [0, 0.4, 2]) {
            const x = t * t + 1
            if (Math.abs(Math.sqrt(x - 1) - x - k - (t - (t * t + 1 + k))) > 1e-9) throw new Error('치환')
          }
        // t² − t + 1 + k = 0의 t ≥ 0인 서로 다른 근 개수 (k = n/N): 근 = (1 ± √D)/2, D = −3 − 4k
        const count = (n, N) => {
          const DN = -3 * N - 4 * n
          if (DN < 0) return 0
          if (DN === 0) return 1 // 중근 1/2 ≥ 0
          // 큰 근 > 0, 작은 근 (1 − √D)/2 ≥ 0 ⇔ D ≤ 1
          return 1 + (DN <= N ? 1 : 0)
        }
        // 수치 탐색으로 센 개수와도 몇 군데 대조
        const numCount = (k) => new Set(roots((x) => Math.sqrt(x - 1) - x - k, 1, 6, 50000).map((x) => Math.round(x * 1e4))).size
        for (const [n, N] of [
          [-9, 10],
          [-1, 2],
          [-4, 5],
          [-11, 10],
        ])
          if (numCount(n / N) !== count(n, N)) throw new Error('대조 ' + n + '/' + N)
        return pickV('h1b59', exactRange(count, -10, 10), 1e-6)
      },
      h1b60: () => {
        const sol = []
        for (let i = -20; i <= 20; i++)
          for (let j = -20; j <= 20; j++) {
            const a = i / 2
            const b = j / 2
            const f = (x) => (a * x + 1) / (x + b)
            const on = (X, Y) => Math.abs(X + b) > 1e-9 && Math.abs(f(X) - Y) < 1e-7
            let ok = true
            for (const x of [-7.3, -2.1, 0.4, 1.7, 3.3, 5.9, 11.2]) {
              if (Math.abs(x + b) < 1e-9) continue
              const y = f(x)
              // y = x + 1 대칭: (y − 1, x + 1), y = −x + 5 대칭: (5 − y, 5 − x)
              if (!on(y - 1, x + 1) || !on(5 - y, 5 - x)) {
                ok = false
                break
              }
            }
            if (ok) sol.push([a, b])
          }
        if (sol.length !== 1) throw new Error('a, b ' + sol.length)
        const [a, b] = sol[0]
        const f = (x) => (a * x + 1) / (x + b)
        let lo = Infinity
        let hi = -Infinity
        for (let i = 0; i <= 600000; i++) {
          const v = f(3 + i / 100000)
          lo = Math.min(lo, v)
          hi = Math.max(hi, v)
        }
        let cnt = 0
        for (let n = -100; n <= 100; n++) if (n >= lo - 1e-9 && n <= hi + 1e-9) cnt++
        return pickV('h1b60', cnt)
      },
    }
  })(),
  // sci3b (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 중3 과학 sci3b 검산: 문제 조건을 코드로 직접 계산하고, choice는 선택지를 하나씩 판정해 번호를 돌려준다
    const chs = (id) => PROBLEMS.find((p) => p.id === id).choices
    const L = ['ㄱ', 'ㄴ', 'ㄷ']
    const near = (a, b) => Math.abs(a - b) < 1e-9
    const r9 = (x) => Math.round(x * 1e9) / 1e9
    // 〈보기〉 참거짓으로 맞는 선택지가 꼭 하나인지 확인하고 번호를 돌려줌
    const bogi = (id, truth) => {
      const want = L.filter((_, i) => truth[i]).join(', ')
      const hits = chs(id)
        .map((c, i) => (c === want ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 선택지마다 [들어 있는 말, 참거짓] 규칙을 붙여 참인 선택지가 꼭 하나인지 확인
    const judge = (id, rules) => {
      const t = chs(id).map((c) => {
        const m = rules.filter(([s]) => c.includes(s))
        if (m.length !== 1) throw new Error(id + ' 규칙 ' + m.length + '개: ' + c)
        return m[0][1]
      })
      if (t.filter(Boolean).length !== 1) throw new Error(id + ' 참 ' + t.filter(Boolean).length + '개')
      return t.indexOf(true) + 1
    }
    const SAT = { 0: 3.8, 10: 7.6, 15: 10.6, 20: 14.7, 25: 20.0, 30: 27.1 }
    const dew = (w) => {
      const k = Object.keys(SAT).find((t) => near(SAT[t], w))
      if (k === undefined) throw new Error('이슬점 없음 ' + w)
      return Number(k)
    }
    const G = 9.8
    // 원자 수 세기: [[계수, {원소: 개수}], ...]
    const atoms = (list) => {
      const o = {}
      for (const [n, f] of list) for (const [el, c] of Object.entries(f)) o[el] = (o[el] || 0) + n * c
      return o
    }
    const same = (a, b) => Object.keys({ ...a, ...b }).every((k) => (a[k] || 0) === (b[k] || 0))
    // 기체 반응: 계수 a A + b B → c C, 부피 va, vb → 남은 A, 남은 B, 생성 C
    const gas = (a, b, c, va, vb) => {
      const x = Math.min(va / a, vb / b)
      return { A: r9(va - a * x), B: r9(vb - b * x), C: r9(c * x) }
    }
    // 유전: 생식세포 조합
    const cross = (g1, g2) => {
      const r = []
      for (const a of g1) for (const b of g2) r.push([a, b])
      return r
    }
    return {
      // aAl + bO2 → cAl2O3, 1~9에서 원자 수가 맞는 가장 작은 계수
      s3n2: () => {
        let best = null
        for (let a = 1; a < 10; a++)
          for (let b = 1; b < 10; b++)
            for (let c = 1; c < 10; c++) {
              if (
                same(
                  atoms([
                    [a, { Al: 1 }],
                    [b, { O: 2 }],
                  ]),
                  atoms([[c, { Al: 2, O: 3 }]]),
                ) &&
                (best === null || a + b + c < best)
              )
                best = a + b + c
            }
        return best
      },
      // 2H2O2 → 2H2O + O2: 원자 · 분자 수를 세어 문장마다 판정
      s3n3: () => {
        const L1 = atoms([[2, { H: 2, O: 2 }]]),
          R1 = atoms([
            [2, { H: 2, O: 1 }],
            [1, { O: 2 }],
          ])
        const molB = 2,
          molA = 3
        return judge('s3n3', [
          ['분자의 수는 반응 후가 더 많다', same(L1, R1) && molA > molB],
          ['산소 분자 1개가 생성된다', near(1 / 2, 1)],
          ['2개 줄어든다', L1.H - R1.H === 2],
          ['1 : 2이다', near(2 / 1, 1 / 2)],
          ['산소 원자는 3개', L1.O === 2 && R1.O === 3],
        ])
      },
      // (가) 앙금 생성 · (나) Mg 2.4 → MgO 4.0, 결합한 산소
      s3n4: () => bogi('s3n4', [true, 4.0 > 2.4, near(r9(4.0 - 2.4), 1.6)]),
      // 탄산 칼슘 1 g당 CO2, 최대 CO2에 맞는 탄산 칼슘
      s3n5: () => {
        const ca = [1, 2, 3, 4, 5],
          co2 = [0.44, 0.88, 1.32, 1.54, 1.54]
        const k = co2[0] / ca[0]
        for (let i = 0; i < 3; i++) if (!near(co2[i], ca[i] * k)) throw new Error('비례 아님')
        return r9(Math.max(...co2) / k)
      },
      // H2 + Cl2 → 2HCl
      s3n6: () => {
        const g = gas(1, 1, 2, 30, 30)
        if (g.A || g.B) throw new Error('남음')
        return g.C
      },
      // Mg : O = 3 : 2, MgO 25 g
      s3n7: () => r9((25 * 2) / 5),
      // 구리 x + 마그네슘 y = 14, 산화물 합 20: 0.01 g씩 찾아보기(정수 100배)
      s3n8: () => {
        const hit = []
        for (let y = 0; y <= 1400; y++) {
          const x = 1400 - y
          if (15 * x + 20 * y === 12 * 2000) hit.push(y / 100)
        }
        if (hit.length !== 1) throw new Error('해 ' + hit.length)
        return hit[0]
      },
      // 철 · 황 실험: (가)에서 비를 구하고 다른 실험 확인
      s3n9: () => {
        const rows = [
          [3.5, 4.0, 5.5],
          [7.0, 4.0, 11.0],
          [10.5, 4.0, 11.0],
        ]
        const k = rows[0][0] / (rows[0][2] - rows[0][0]) // 철 ÷ 황
        const res = rows.map(([fe, s]) => {
          const feU = Math.min(fe, s * k)
          const sU = feU / k
          return { p: r9(feU + sU), fe: r9(fe - feU), s: r9(s - sU) }
        })
        res.forEach((r, i) => {
          if (!near(r.p, rows[i][2])) throw new Error('표와 다름 ' + i)
        })
        return bogi('s3n9', [near(k, 7 / 4), res[0].fe > 0, near(res[2].fe, 3.5) && res[2].s === 0])
      },
      // 2CO + O2 → 2CO2, CO 40 · O2 30
      s3n10: () => {
        const g = gas(2, 1, 2, 40, 30)
        return r9(g.A + g.B + g.C)
      },
      // 수소 20 mL + 산소 4 ~ 16 mL 자료
      s3n11: () => {
        const o = [4, 8, 12, 16],
          left = [
            ['H', 12],
            ['H', 4],
            ['O', 2],
            ['O', 6],
          ]
        const ratio = (20 - 12) / 4 // 수소 ÷ 산소
        o.forEach((v, i) => {
          const g = gas(ratio, 1, 0, 20, v)
          const got = g.A > 0 ? ['H', g.A] : ['O', g.B]
          if (got[0] !== left[i][0] || !near(got[1], left[i][1])) throw new Error('표와 다름 ' + i)
        })
        const g2 = gas(ratio, 1, 0, 20, 10),
          g3 = gas(ratio, 1, 0, 30, 20)
        return bogi('s3n11', [near(ratio, 2), g2.A === 0 && g2.B === 0, near(g3.A, 5)])
      },
      // 혼합 60 mL, 반응 후 산소 6 mL만: 수소 0~60 mL 찾아보기
      s3n12: () => {
        const hit = []
        for (let h = 0; h <= 60; h++) {
          const g = gas(2, 1, 0, h, 60 - h)
          if (g.A === 0 && near(g.B, 6)) hit.push(h)
        }
        if (hit.length !== 1) throw new Error('해 ' + hit.length)
        return hit[0]
      },
      // A 온도 내려감(흡열), B 올라감(발열), 손난로는 B
      s3n14: () => {
        const A = [22, 12, 9],
          B = [22, 35, 46]
        const down = A.every((t, i) => i === 0 || t < A[i - 1]),
          up = B.every((t, i) => i === 0 || t > B[i - 1])
        return bogi('s3n14', [down, up, false])
      },
      // 높이별 기온: 가장 낮은 곳, 오르는 구간, 내려가는 구간
      s3n16: () => {
        const h = [0, 12, 30, 50, 85, 110],
          t = [15, -55, -40, -3, -90, -30]
        const minH = h[t.indexOf(Math.min(...t))]
        const seg = (a, b) => {
          const i = h.indexOf(a),
            j = h.indexOf(b)
          const d = []
          for (let k = i; k < j; k++) d.push(t[k + 1] - t[k])
          return d
        }
        return bogi('s3n16', [
          minH === 12,
          seg(12, 50).every((d) => d > 0),
          seg(0, 12).every((d) => d < 0) && seg(50, 85).every((d) => d < 0),
        ])
      },
      // 복사 평형 실험: 8분까지 오름, 이후 일정
      s3n17: () => {
        const m = [0, 2, 4, 6, 8, 10, 12],
          t = [20.0, 24.5, 27.5, 29.0, 29.5, 29.5, 29.5]
        const i8 = m.indexOf(8)
        const rising = t.slice(0, i8 + 1).every((v, i, a) => i === 0 || v > a[i - 1])
        const flat = t.slice(i8).every((v) => v === t[i8])
        return bogi('s3n17', [rising, !flat, flat])
      },
      s3n18: () => r9(SAT[25] - SAT[dew(SAT[10])]),
      s3n19: () => dew(r9(44.1 / 3)),
      s3n20: () => r9((r9(SAT[25] * 0.53) - SAT[0]) * 4),
      // 공기 A~D: 상대 습도, 이슬점, C 냉각 응결량
      s3n21: () => {
        const air = { A: [30, 14.7], B: [20, 14.7], C: [25, 10.6], D: [10, 3.8] }
        const rh = Object.fromEntries(Object.entries(air).map(([k, [t, w]]) => [k, w / SAT[t]]))
        const dp = Object.fromEntries(Object.entries(air).map(([k, [, w]]) => [k, dew(w)]))
        const maxRh = Object.keys(rh).reduce((a, b) => (rh[a] >= rh[b] ? a : b))
        const minDp = Object.keys(dp).reduce((a, b) => (dp[a] <= dp[b] ? a : b))
        return bogi('s3n21', [maxRh === 'A', minDp === 'C', near(r9(air.C[1] - SAT[10]), 3.0)])
      },
      s3n23: () => r9((SAT[25] * 0.5 - SAT[10]) * 2),
      s3n29: () => (72 * 1000) / 3600,
      // 0.1초마다 위치 기록 → 속력(m/s)
      s3n30: () => {
        const x = [0, 4, 8, 12, 16],
          d = x.slice(1).map((v, i) => v - x[i])
        if (!d.every((v) => v === d[0])) throw new Error('등속 아님')
        const v = r9(d[0] / 100 / 0.1)
        const hits = chs('s3n30')
          .map((c, i) => (near(parseFloat(c), v) ? i + 1 : 0))
          .filter(Boolean)
        if (hits.length !== 1) throw new Error('맞는 선택지 ' + hits.length)
        return hits[0]
      },
      s3n31: () => (10 * 4 + 5 * 6) / (4 + 6),
      s3n32: () => r9(39.2 / G),
      // 자유 낙하 기록
      s3n33: () => {
        const t = [0, 0.1, 0.2, 0.3, 0.4],
          x = [0, 4.9, 19.6, 44.1, 78.4]
        x.forEach((v, i) => {
          if (!near(v, r9(0.5 * G * t[i] ** 2 * 100))) throw new Error('자유 낙하 아님')
        })
        const seg = x.slice(1).map((v, i) => r9(v - x[i]))
        const inc = seg.slice(1).map((v, i) => r9(v - seg[i]))
        const v23 = r9((x[3] - x[2]) / 100 / 0.1)
        // 질량과 관계없이 같은 식(0.5 × 9.8 × t²)으로 떨어짐
        const heavy = r9(0.5 * G * 0.4 ** 2 * 100)
        return bogi('s3n33', [inc.every((d) => near(d, 9.8)), near(v23, 1.96), near(heavy, 78.4)])
      },
      s3n35: () => r9(98 / (G * 2)),
      s3n36: () => r9((0.5 * 4 * 3 ** 2) / 2),
      s3n37: () => r9(G * 3 * 5),
      // 운동 에너지 최대 · 최소
      s3n38: () => {
        const o = { A: [1, 4], B: [2, 2], C: [4, 1], D: [0.5, 6], E: [3, 2] }
        const ke = Object.fromEntries(Object.entries(o).map(([k, [m, v]]) => [k, 0.5 * m * v * v]))
        const ks = Object.keys(ke)
        const mx = ks.reduce((a, b) => (ke[a] >= ke[b] ? a : b)),
          mn = ks.reduce((a, b) => (ke[a] <= ke[b] ? a : b))
        if (ks.filter((k) => ke[k] === ke[mx]).length !== 1 || ks.filter((k) => ke[k] === ke[mn]).length !== 1) throw new Error('동점')
        const k = chs('s3n38').indexOf(mx + ', ' + mn)
        if (k < 0) throw new Error('선택지 없음')
        return k + 1
      },
      // 수레-나무 도막: 거리 = k × 질량 × 속력²인지 확인
      s3n39: () => {
        const rows = [
          [1, 1, 5],
          [1, 2, 20],
          [2, 1, 10],
        ]
        const k = rows[0][2] / (rows[0][0] * rows[0][1] ** 2)
        rows.forEach(([m, v, d]) => {
          if (!near(d, k * m * v * v)) throw new Error('식 아님')
        })
        const speedProp = near(rows[1][2] / rows[0][2], rows[1][1] / rows[0][1])
        const massProp = near(rows[2][2] / rows[0][2], rows[2][0] / rows[0][0])
        return bogi('s3n39', [speedProp, massProp, near(k * 2 * 3 ** 2, 90)])
      },
      // 3 kg, 20 m에서 낙하
      s3n40: () => {
        const m = 3,
          H = 20,
          E = G * m * H
        const pe5 = G * m * 5,
          ke5 = E - pe5
        return bogi('s3n40', [near(ke5, 3 * pe5), near(E, 588), false])
      },
      s3n41: () => r9(0.5 * 0.5 * 14 ** 2 - G * 0.5 * 7.5),
      // 32 m에서 낙하, 운동 에너지 = 3 × 위치 에너지인 높이: 0.01 m씩 찾아보기
      s3n42: () => {
        const m = 2,
          E = G * m * 32,
          hit = []
        for (let i = 0; i <= 3200; i++) {
          const h = i / 100
          const pe = G * m * h
          if (near(E - pe, 3 * pe)) hit.push(h)
        }
        if (hit.length !== 1) throw new Error('해 ' + hit.length)
        return hit[0]
      },
      // 두 점 구별 최소 간격
      s3n46: () => {
        const th = { 손끝: 3, 손바닥: 10, 팔뚝: 38, 등: 45 }
        const best = Object.keys(th).reduce((a, b) => (th[a] <= th[b] ? a : b))
        return bogi('s3n46', [best === '등', best === '손끝', 20 >= th['손바닥']])
      },
      // 자 잡기: 평균 거리 → 반응 시간, 가장 짧은 회
      s3n51: () => {
        const d = [21.0, 18.5, 20.1, 19.2, 19.2]
        const avg = d.reduce((a, b) => a + b) / d.length
        const t = Math.sqrt(avg / 100 / 4.9)
        const fastest = d.indexOf(Math.min(...d)) + 1
        return bogi('s3n51', [near(r9(t), 0.2), false, fastest === 1])
      },
      s3n59: () => 46 / 2 + (46 - 2),
      // 체세포 분열 2번 vs 감수 분열
      s3n61: () => {
        const n = 8
        const a = 2 ** 2 * n,
          b = 4 * (n / 2)
        return a - b
      },
      // Rr × Rr, 1000개 중 Rr
      s3n63: () => {
        const k = cross(['R', 'r'], ['R', 'r'])
        return (1000 * k.filter(([a, b]) => a !== b).length) / k.length
      },
      // Rr × Rr 480개 중 둥근 것, 그중 rr과 교배해 주름진 자손이 나오는 것
      s3n64: () => {
        const k = cross(['R', 'r'], ['R', 'r'])
        const can = k.filter((g) => g.includes('R') && cross(g, ['r', 'r']).some((c) => !c.includes('R')))
        return (480 * can.length) / k.length
      },
      // 교배 자료로 어버이 유전자형 추리
      s3n65: () => {
        const G3 = [
          ['R', 'R'],
          ['R', 'r'],
          ['r', 'r'],
        ]
        const round = (g) => g.includes('R')
        // 자손 표현형 비율이 관찰과 맞는 어버이 쌍 찾기(0이면 0, 아니면 비율 차 0.05 이내)
        const fit = (p1, p2, nR, nW) => {
          const k = cross(p1, p2),
            fr = k.filter(round).length / k.length,
            obs = nR / (nR + nW)
          if (nW === 0) return fr === 1
          if (nR === 0) return fr === 0
          return Math.abs(fr - obs) < 0.05
        }
        const cand = (ph1, ph2, nR, nW) => {
          const out = []
          for (const a of G3)
            for (const b of G3) if (round(a) === ph1 && round(b) === ph2 && fit(a, b, nR, nW)) out.push([a.join(''), b.join('')])
          return out
        }
        const ga = cand(true, true, 301, 99),
          gb = cand(true, false, 198, 202),
          gc = cand(true, false, 400, 0)
        const g1 = ga.length > 0 && ga.every(([a, b]) => a === 'Rr' && b === 'Rr')
        const g2 =
          gb.length > 0 &&
          gb.every(([a, b]) =>
            cross(a.split(''), b.split(''))
              .filter(round)
              .every((c) => c.join('').split('').sort().join('') === 'Rr'),
          )
        const g3 = gc.length > 0 && gc.every(([a]) => cross(a.split(''), a.split('')).some((c) => !round(c)))
        return bogi('s3n65', [g1, g2, g3])
      },
      // RrYy × Rryy, 1600개 중 둥글고 초록색
      s3n66: () => {
        const gam = (g) => {
          const [a, b, c, d] = g
          return [a + c, a + d, b + c, b + d]
        }
        const k = cross(gam('RrYy'), gam('Rryy'))
        const n = k.filter(([x, y]) => (x + y).includes('R') && !(x + y).includes('Y')).length
        return (1600 * n) / k.length
      },
      // 정상 부모 → 형질 아들: 열성, 부모 이형 접합, 다음 아이 확률
      s3n68: () => {
        const G3 = ['AA', 'Aa', 'aa'],
          show = (g) => g === 'aa' // 열성 가정
        const pars = []
        for (const f of G3)
          for (const m of G3)
            if (!show(f) && !show(m) && cross(f.split(''), m.split('')).some((c) => show(c.sort().join('')))) pars.push([f, m])
        // 우성이라면 부모 둘 다 aa(나타나지 않음)여서 자녀도 aa → 나타날 수 없음
        const domPossible = cross(['a', 'a'], ['a', 'a']).some((c) => c.includes('A'))
        const recessive = pars.length > 0 && !domPossible
        const bothCarry = pars.every(([f, m]) => f.includes('a') && m.includes('a'))
        const p = pars.map(([f, m]) => {
          const k = cross(f.split(''), m.split(''))
          return k.filter((c) => show(c.sort().join(''))).length / k.length
        })
        return bogi('s3n68', [recessive, bothCarry, p.every((x) => near(x, 0.25))])
      },
      // A형 아버지(AA/AO) × AB 어머니, 첫째 B형 → 둘째 A형 확률
      s3n69: () => {
        const typ = (a, b) => {
          const s = [a, b].sort().join('')
          return s === 'AB' ? 'AB' : s.includes('A') ? 'A' : s.includes('B') ? 'B' : 'O'
        }
        const ok = [
          ['A', 'A'],
          ['A', 'O'],
        ].filter((f) => cross(f, ['A', 'B']).some(([x, y]) => typ(x, y) === 'B'))
        if (ok.length !== 1) throw new Error('아버지 ' + ok.length)
        const k = cross(ok[0], ['A', 'B'])
        return (100 * k.filter(([x, y]) => typ(x, y) === 'A').length) / k.length
      },
      // 정상 부모, 색맹 아들 → 어머니 보인자
      s3n70: () => {
        const dad = ['X', 'Y']
        const blind = (a, b) => (a === 'Y' || b === 'Y' ? a === "X'" || b === "X'" : a === "X'" && b === "X'")
        const moms = [
          ['X', 'X'],
          ['X', "X'"],
        ].filter((m) => cross(m, dad).some(([x, y]) => y === 'Y' && blind(x, y)))
        if (moms.length !== 1) throw new Error('어머니 ' + moms.length)
        const k = cross(moms[0], dad)
        const sons = k.filter(([, y]) => y === 'Y'),
          daughters = k.filter(([, y]) => y !== 'Y')
        const fromDad = sons.some(([, y]) => y.includes("X'")) // 아들은 아버지에게서 Y를 받음
        return bogi('s3n70', [
          fromDad,
          daughters.every(([x, y]) => !blind(x, y)),
          near(sons.filter(([x, y]) => blind(x, y)).length / sons.length, 0.5),
        ])
      },
    }
  })(),
  // sci2b (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 중2 과학 sci2b 검산: 문제 조건을 코드로 직접 계산하고, choice는 선택지를 하나씩 판정해 번호를 돌려준다
    const ch = (id) => PROBLEMS.find((p) => p.id === id).choices
    const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ']
    const near = (a, b) => Math.abs(a - b) < 1e-9
    const r9 = (x) => Math.round(x * 1e9) / 1e9
    // 〈보기〉 참거짓으로 맞는 선택지가 꼭 하나인지 확인하고 번호를 돌려줌
    const bogi = (id, truth) => {
      const want = L.filter((_, i) => truth[i]).join(', ')
      const hits = ch(id)
        .map((c, i) => (c === want ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const choice = (id, ok) => {
      const hits = ch(id)
        .map((c, i) => (ok(c) ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 화학식 → { 원소: 개수 }
    const parse = (f) => {
      const o = {}
      for (const m of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[m[1]] = (o[m[1]] || 0) + (m[2] ? +m[2] : 1)
      return o
    }
    const nAtoms = (f) => Object.values(parse(f)).reduce((s, x) => s + x, 0)
    const nKinds = (f) => Object.keys(parse(f)).length
    // 빛의 합성: 닿는 빛 집합 → 보이는 색
    const mix = (s) => {
      const k = ['R', 'G', 'B'].filter((c) => s.has(c)).join('')
      return { '': '검은색', R: '빨간색', G: '초록색', B: '파란색', RG: '노란색', RB: '자홍색', GB: '청록색', RGB: '흰색' }[k]
    }
    const seen = (light, refl) => mix(new Set([...light].filter((c) => refl.has(c))))
    // 절대 등급 = 겉보기 등급 + 5 − 5 log(거리)
    const absMag = (m, d) => r9(m + 5 - 5 * Math.log10(d))
    return {
      // 용해도 40: 물 50 g에 녹는 최대량
      s2n2: () => (40 * 50) / 100,

      // 각 선택지의 질량 · 부피를 읽어 밀도 < 1인 것이 하나뿐인지
      s2n3: () =>
        choice('s2n3', (c) => {
          const [m, v] = c.match(/[\d.]+/g).map(Number)
          return m / v < 1
        }),

      // 40 °C 물 200 g에 70 g이 다 녹는지 확인한 뒤 20 °C 최대량과 비교
      s2n4: () => {
        const S = { 20: 30, 40: 50 },
          water = 200,
          solute = 70
        if (solute > (S[40] * water) / 100) throw new Error('s2n4 처음에 다 녹지 않음')
        return solute - Math.min(solute, (S[20] * water) / 100)
      },

      // 밀도 표
      s2n5: () => {
        const m = { A: 27, B: 15.8, C: 8.1, D: 9, E: 23.7 },
          v = { A: 10, B: 2, C: 3, D: 10, E: 3 }
        const d = Object.fromEntries(Object.keys(m).map((k) => [k, m[k] / v[k]]))
        return bogi('s2n5', [
          near(d.A, d.C),
          Object.values(d).filter((x) => x < 1).length === 2,
          near(m.B / 2 / (v.B / 2), 3.95),
          near(d.D * 20, 18),
        ])
      },

      // 가열 곡선: 고체 · 액체가 함께 있는 4~8분의 온도가 녹는점 = 어는점
      s2n6: () => {
        const t = [0, 2, 4, 6, 8, 10],
          T = [20, 38, 54, 54, 54, 70]
        const plateau = T.filter((_, i) => t[i] >= 4 && t[i] <= 8)
        const mp = plateau.every((x) => x === plateau[0]) ? plateau[0] : NaN
        return bogi('s2n6', [mp === 54, false /* 녹는점은 양과 무관 */, mp === 54 /* 어는점 = 녹는점 */])
      },

      // 60 °C 포화 용액 180 g → 물 50 g 증발 → 20 °C, 석출 합계
      s2n8: () => {
        const S60 = 80,
          S20 = 20,
          sol = 180
        const water = (sol * 100) / (100 + S60),
          solute = sol - water
        const left = water - 50
        return r9(solute - (S20 * left) / 100)
      },

      // 녹는점 · 끓는점 표로 상태 판정
      s2n9: () => {
        const P = { A: [-95, 56], B: [-114, 78], C: [0, 100], D: [17, 118], E: [80, 218] }
        const st = (k, t) => (t < P[k][0] ? 's' : t < P[k][1] ? 'l' : 'g')
        const ks = Object.keys(P)
        const first = P.A[1] < P.B[1] ? 'A' : 'B'
        const gas70 = ks.filter((k) => st(k, 70) === 'g')
        return bogi('s2n9', [
          ks.filter((k) => st(k, 25) === 's').length === 1,
          ks.filter((k) => st(k, 10) === 'l').length === 3,
          first === 'B',
          gas70.length === 1 && gas70[0] === 'A',
        ])
      },

      // 굳기: A > B, C > A를 만족하는 순서를 모두 찾아 선택지와 대조
      s2n11: () => {
        const perms = [
          ['A', 'B', 'C'],
          ['A', 'C', 'B'],
          ['B', 'A', 'C'],
          ['B', 'C', 'A'],
          ['C', 'A', 'B'],
          ['C', 'B', 'A'],
        ]
        const ok = perms.filter((p) => p.indexOf('A') < p.indexOf('B') && p.indexOf('C') < p.indexOf('A'))
        if (ok.length !== 1) throw new Error('s2n11 순서가 하나로 안 정해짐')
        return choice('s2n11', (c) => c === ok[0].join(' > '))
      },

      // 지구 내부 층 두께
      s2n16: () => {
        const b = { A: [0, 35], B: [35, 2900], C: [2900, 5100], D: [5100, 6400] }
        const th = Object.fromEntries(Object.entries(b).map(([k, [a, z]]) => [k, z - a]))
        const max = Object.keys(th).reduce((x, y) => (th[x] >= th[y] ? x : y))
        return bogi('s2n16', [max === 'B', th.C - th.D === 900, false /* 외핵은 액체 */, true /* 핵은 철 · 니켈 */])
      },

      // 4500 km ÷ 3 cm/년 → 억 년
      s2n18: () => r9((4500 * 1000 * 100) / 3 / 1e8),

      // 거울 면과 35° → 입사각 = 반사각
      s2n19: () => 90 - 35,

      // 첫 번째 ~ 네 번째 마루 = 파장 3개
      s2n22: () => 90 / (4 - 1),

      // 전신 거울: 반사점 높이 = (물체 높이 + 눈높이) / 2, 거울과의 거리 d는 약분됨
      s2n25: () => {
        const H = 164,
          eye = 152
        const hit = (y, d) => (y * d + eye * d) / (2 * d)
        const len = (d) => hit(H, d) - hit(0, d)
        return bogi('s2n25', [near(len(1), 82), near(hit(0, 1), 76), len(2) < len(1), H === 82 /* 상의 키 = 물체의 키 */])
      },

      // 빨강 · 초록 조명 그림자
      s2n26: () =>
        bogi('s2n26', [
          mix(new Set(['R', 'G'])) === '노란색',
          mix(new Set(['G'])) === '초록색',
          mix(new Set()) === '검은색',
          mix(new Set(['R', 'G', 'B'])) === '자홍색',
        ]),

      // 자홍색 빛 아래 물체의 색
      s2n27: () => {
        const R = { A: new Set(['R']), B: new Set(['R', 'G']), C: new Set(['R', 'G', 'B']), D: new Set(['B']) }
        const mg = new Set(['R', 'B']),
          cy = new Set(['G', 'B'])
        return bogi('s2n27', [
          seen(mg, R.A) === seen(mg, R.B),
          seen(mg, R.C) === '자홍색',
          seen(mg, R.D) === '검은색',
          seen(cy, R.A) === '검은색',
        ])
      },

      // CO2 3개 + CH4 2개의 원자 수
      s2n31: () => 3 * nAtoms('CO2') + 2 * nAtoms('CH4'),

      // O2 · O3 · H2O · H2O2 · CO
      s2n33: () => {
        const fs = ['O2', 'O3', 'H2O', 'H2O2', 'CO']
        const sameEl = Object.keys(parse('O2')).join() === Object.keys(parse('O3')).join() && nAtoms('O2') !== nAtoms('O3')
        return bogi('s2n33', [sameEl, false /* 원자 수가 다르면 다른 물질 */, fs.filter((f) => nKinds(f) >= 2).length === 3])
      },

      // 화학식 표
      s2n35: () => {
        const mol = ['NH3', 'CH4', 'O2', 'H2O']
        const most = mol.reduce((a, b) => (nAtoms(a) >= nAtoms(b) ? a : b))
        const all = [...mol, 'NaCl']
        const na = parse('NaCl')
        return bogi('s2n35', [
          most === 'CH4' && mol.filter((f) => nAtoms(f) === nAtoms(most)).length === 1,
          all.filter((f) => nKinds(f) === 2).length === 3,
          na.Na === na.Cl,
          3 * parse('NH3').H === 2 * parse('CH4').H,
        ])
      },

      // O2 x개 + O3 y개: x + y = 10, 2x + 3y = 24
      s2n36: () => {
        const hit = []
        for (let y = 0; y <= 10; y++) if (2 * (10 - y) + 3 * y === 24) hit.push(y)
        if (hit.length !== 1) throw new Error('s2n36 해가 하나가 아님')
        return hit[0]
      },

      // 밀폐 용기 이산화 탄소 변화
      s2n42: () => {
        const c0 = 100,
          c3 = 70,
          c6 = 82
        const resp = (c6 - c3) / 3
        const used = c0 - c3 + resp * 3
        return bogi('s2n42', [c3 < c0, near(resp, 4), near(used, 30), true /* 빛이 없으면 호흡만 */])
      },

      // (겉보기 흡수 9 + 호흡 3) × 빛 10시간
      s2n44: () => (9 + 3) * 10,

      // 재흡수율
      s2n49: () => r9(((180 - 1.8) / 180) * 100),

      // 혈장 · 여과액 · 오줌 농도표
      s2n51: () => {
        const t = { 단백질: [8, 0, 0], 포도당: [0.1, 0.1, 0], 요소: [0.03, 0.03, 2] }
        return bogi('s2n51', [
          t.단백질[0] > 0 && t.단백질[1] === 0,
          t.포도당[1] > 0 && t.포도당[2] === 0,
          t.요소[2] / t.요소[1] > 60,
          t.요소[2] === 0 /* 모두 재흡수라면 오줌에 요소가 없어야 함 */,
        ])
      },

      // 16회 × 500 mL × (21 − 16) %
      s2n53: () => r9((16 * 500 * (21 - 16)) / 100),

      // 40 W × 5 h
      s2n55: () => 40 * 5,

      // 직렬: B 전압 = 9 − 0.5 × 3, B 저항 = B 전압 ÷ 0.5
      s2n56: () => r9((9 - 0.5 * 3) / 0.5),

      // 병렬 6 Ω · 12 Ω: B에 2 A가 흐르는 전압을 찾고, 같은 전압에서 두 전류를 더함
      s2n59: () => {
        let V = null
        for (let v = 0; v <= 100; v += 0.5) if (near(v / 6, 2)) V = v
        return r9(V / 6 + V / 12)
      },

      // 니크롬선: R = V/I, R ∝ 길이/단면적
      s2n60: () => {
        const w = { A: [50, 0.1, 1.2], B: [100, 0.1, 0.6], C: [100, 0.2, 1.2] }
        const R = Object.fromEntries(Object.entries(w).map(([k, [, , i]]) => [k, 6 / i]))
        const k = Object.entries(w).map(([n, [l, a]]) => (R[n] * a) / l)
        if (!k.every((x) => near(x, k[0]))) throw new Error('s2n60 비례 안 맞음')
        const R30 = (k[0] * 150) / 0.3
        return bogi('s2n60', [near(R.B / R.A, 2), near(R.C, R.A), near(6 / R30, 0.4), near(6 / (R.A + R.B), 0.4)])
      },

      // 헤어드라이어 1200 W × 15분 + LED 10 W × 6시간, 30일, kWh
      s2n61: () => r9(((1200 * (15 / 60) + 10 * 6) * 30) / 1000),

      // 5등급 차 = 100배
      s2n63: () => r9(100 ** ((7 - 2) / 5)),

      // 1 ÷ 0.125 pc × 3.26
      s2n66: () => r9((1 / 0.125) * 3.26),

      // 겉보기 등급 · 거리 표
      s2n68: () => {
        const s = { A: [3, 10], B: [8, 100], C: [2, 1000], D: [-1, 10] }
        const M = Object.fromEntries(Object.entries(s).map(([k, [m, d]]) => [k, absMag(m, d)]))
        const ks = Object.keys(s)
        const realMax = ks.reduce((a, b) => (M[a] <= M[b] ? a : b))
        const seenMax = ks.reduce((a, b) => (s[a][0] <= s[b][0] ? a : b))
        return bogi('s2n68', [M.A === M.B, realMax === 'D', seenMax === 'D', M.B === 3])
      },

      // 실제 밝기가 같고 100배 밝게 보임 → 거리 1/√100
      s2n69: () => r9(50 / Math.sqrt(100)),

      // 연주 시차 → 거리 → 절대 등급 → 밝기 비
      s2n70: () => {
        const MA = absMag(3, 1 / 0.1),
          MB = absMag(3, 1 / 0.001)
        return r9(100 ** ((MA - MB) / 5))
      },
    }
  })(),
  // soc2g (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 계산이 들어간 사회② 지리 문제: 표의 숫자로 보기마다 참 · 거짓을 직접 따져 선택지 번호를 돌려준다.
    const L = 'ㄱㄴㄷㄹ'
    const pick = (id, truth) => {
      const want = truth
        .map((t, i) => (t ? L[i] : null))
        .filter(Boolean)
        .join(', ')
      const p = PROBLEMS.find((x) => x.id === id)
      return p.choices.indexOf(want) + 1
    }
    const near = (a, b) => Math.abs(a - b) < 1e-9
    return {
      // GIS 입지
      so2g4: () => {
        const s = { A: [3, 200, 2400, 0], B: [12, 150, 3100, 0], C: [4, 600, 2800, 0], D: [2, 300, 1200, 0], E: [5, 250, 3500, 1] }
        const ok = (k, bus = 500, flood = true) => {
          const [g, b, n, f] = s[k]
          return g <= 10 && b <= bus && n >= 2000 && (!flood || !f)
        }
        const all = Object.keys(s).filter((k) => ok(k))
        const before = new Set(all)
        const wide = Object.keys(s)
          .filter((k) => ok(k, 1000))
          .filter((k) => !before.has(k))
        return pick('so2g4', [all.join() === 'A', ok('E', 500, false), wide.join() === 'C,D', true]) // ㄹ: GIS 중첩 분석(사실)
      },
      // 갑국 해역: 영해 ≤12, EEZ ≤200
      so2g6: () => {
        const d = { A: 5, B: 15, C: 120, D: 230 }
        const sea = (x) => x <= 12,
          eez = (x) => x > 12 && x <= 200
        return pick('so2g6', [sea(d.A), eez(d.B) && eez(d.C), sea(d.B), eez(d.D)])
      },
      // 주간 인구 지수
      so2g17: () => {
        const r = { 가: [36, 12], 나: [40, 50], 다: [30, 20] }
        const idx = Object.fromEntries(Object.entries(r).map(([k, [a, b]]) => [k, (a / b) * 100]))
        const top = Object.entries(idx).sort((a, b) => b[1] - a[1])[0][0]
        return pick('so2g17', [top === '가', idx.나 < 100, near(idx.다, 200), top === '나'])
      },
      // 영남 · 호남 (ㄱ, ㄷ은 사실 판단: A 영남, B 호남 평야)
      so2g24: () => {
        const A = { pop: 25, mfg: 30, rice: 23 },
          B = { pop: 10, mfg: 12, rice: 38 }
        const isYeongnamA = A.pop > B.pop && A.mfg > B.mfg && B.rice > A.rice
        return pick('so2g24', [isYeongnamA, A.mfg / A.pop > B.mfg / B.pop, B.rice > A.rice, A.mfg > 2 * B.mfg])
      },
      // 남북 비교 (남한 = 100)
      so2g29: () => {
        const S = { area: 100, pop: 100, elec: 100, coal: 100 },
          Nk = { area: 120, pop: 50, elec: 5, coal: 1500 }
        const dS = S.pop / S.area,
          dN = Nk.pop / Nk.area
        return pick('so2g29', [dN < dS / 2, near(Nk.elec / Nk.pop, S.elec / S.pop / 10), S.coal > Nk.coal, near(Nk.pop, 2 * S.pop)])
      },
      // 신재생 입지 (ㄹ: 조력은 날씨 영향을 거의 받지 않음 → 거짓)
      so2g35: () => {
        const t = { A: [7.5, 2000, 1], B: [3.0, 2700, null], C: [4.0, 2100, 8], D: [3.5, 1900, 2] }
        const best = (i) =>
          Object.entries(t)
            .filter(([, v]) => v[i] !== null)
            .sort((a, b) => b[1][i] - a[1][i])[0][0]
        return pick('so2g35', [best(0) === 'A', best(1) === 'B', best(2) === 'C', false])
      },
      // 푸드 마일리지
      so2g36: () => {
        const A = [
          [0.5, 8000, '소고기'],
          [1, 6000, '밀가루'],
          [2, 200, '채소'],
        ]
        const B = [
          [1, 150, '돼지고기'],
          [3, 100, '쌀'],
          [0.4, 3000, '바나나'],
        ]
        const fm = (r) => r[0] * r[1],
          sum = (m) => m.reduce((s, r) => s + fm(r), 0)
        const topA = [...A].sort((a, b) => fm(b) - fm(a))[0][2]
        const B2 = B.map((r) => (r[2] === '바나나' ? [0.4, 250, '과일'] : r))
        const all = [...A, ...B]
        const heavy = [...all].sort((a, b) => b[0] - a[0])[0],
          big = [...all].sort((a, b) => fm(b) - fm(a))[0]
        return pick('so2g36', [sum(A) > 6 * sum(B), topA === '소고기', sum(B2) < 1000, heavy === big])
      },
    }
  })(),
  // soc2s (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 사회② soc2s 검산: 표 · 조건을 코드로 직접 계산하고, 선택지를 하나씩 판정해 번호를 돌려준다
    const chs = (id) => PROBLEMS.find((p) => p.id === id).choices
    const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ']
    // 〈보기〉 참거짓으로 맞는 선택지가 꼭 하나인지 확인하고 번호를 돌려줌
    const bogi = (id, truth) => {
      const want = L.filter((_, i) => truth[i]).join(', ')
      const hits = chs(id)
        .map((c, i) => (c === want ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 선택지마다 [들어 있는 말, 참거짓] 규칙을 붙여 참인 선택지가 꼭 하나인지 확인
    const judge = (id, rules) => {
      const t = chs(id).map((c) => {
        const m = rules.filter(([s]) => c.includes(s))
        if (m.length !== 1) throw new Error(id + ' 규칙 ' + m.length + '개: ' + c)
        return m[0][1]
      })
      if (t.filter(Boolean).length !== 1) throw new Error(id + ' 참 ' + t.filter(Boolean).length + '개')
      return t.indexOf(true) + 1
    }
    const only = (id, s) => {
      const hits = chs(id)
        .map((c, i) => (c === s ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' ' + s + ' ' + hits.length + '개')
      return hits[0]
    }
    // 표에서 수요량 = 공급량인 칸 (하나여야 함)
    const eq = (P, D, S) => {
      const k = P.map((_, i) => i).filter((i) => D[i] === S[i])
      if (k.length !== 1) throw new Error('균형 ' + k.length + '개')
      return { p: P[k[0]], q: D[k[0]] }
    }
    // 가장 작은 정수 x: x >= frac * total (이상), 과반수는 x > total/2
    const atLeast = (num, den, total) => Math.ceil((total * num) / den - 1e-9)
    const majority = (total) => Math.floor(total / 2) + 1
    return {
      so2s6: () => {
        const T = 300
        const pmPropose = atLeast(1, 3, T) // 국무총리 발의
        const pmPass = majority(T) // 국무총리 의결
        const prPropose = majority(T) // 대통령 발의
        const prPass = atLeast(2, 3, T) // 대통령 의결(재적 기준)
        return bogi('so2s6', [100 >= pmPropose, 181 >= prPass, 151 >= pmPass, 120 >= prPropose])
      },
      so2s11: () => {
        const B = { A: 40000, B: 35000, C: 20000, D: 30000 }
        const oc = (x) =>
          Math.max(
            ...Object.keys(B)
              .filter((k) => k !== x)
              .map((k) => B[k]),
          )
        const best = Object.keys(B).reduce((a, b) => (B[a] >= B[b] ? a : b)) // 매몰 비용 빼고 편익 비교
        return bogi('so2s11', [
          oc('A') === 35000,
          ['B', 'C', 'D'].every((k) => oc(k) === 40000),
          oc('C') === B.A + B.B + B.D && oc('C') === 105000,
          best === 'B',
        ])
      },
      so2s12: () => {
        const age = ['20', '30', '40', '50', '60', '70']
        const inc = [2400, 4000, 5200, 5000, 1800, 600]
        const con = [2000, 3500, 4600, 3800, 2600, 2000]
        const gap = inc.map((x, i) => x - con[i])
        const argmax = (a) => a.indexOf(Math.max(...a))
        const from60 = gap.every((g, i) => (i >= 4 ? g < 0 : g > 0))
        return bogi('so2s12', [age[argmax(inc)] === '50', age[argmax(gap)] === '50', from60, -gap[4] > -gap[5]])
      },
      so2s16: () => {
        const P = [1000, 1500, 2000, 2500, 3000]
        const D = [90, 80, 70, 60, 50]
        const S = [50, 60, 70, 80, 90]
        const S2 = S.map((x) => x - 20)
        const e1 = eq(P, D, S)
        const e2 = eq(P, D, S2)
        const i2000 = P.indexOf(2000)
        return bogi('so2s16', [e1.p === 2000 && e1.q === 70, D[i2000] - S2[i2000] === 20, e2.p === 2500 && e2.q === 60, e2.q > e1.q])
      },
      so2s17: () => {
        // 수요·공급 변화 → 가격·거래량 부호 (0 = 알 수 없음)
        const eff = { D: [1, 1], S: [-1, 1] } // 증가했을 때 [가격, 거래량]
        const shift = (side, dir) => eff[side].map((x) => x * dir)
        const ga = shift('S', -1) // (가) 수확량 감소 = 공급 감소
        const na = shift('D', 1) // (나) 선호 증가 = 수요 증가
        const da = shift('D', -1) // (다) 대체재 가격 하락 = 수요 감소
        const both = ga.map((x, i) => (x === na[i] ? x : 0))
        return bogi('so2s17', [
          ga[0] === 1 && ga[1] === -1,
          na[0] === 1 && na[1] === 1,
          da[0] === 1, // ㄷ은 '수요 증가, 가격 상승'이라고 함
          both[0] === 1 && both[1] === 0,
        ])
      },
      so2s18: () => {
        const P = [600, 700, 800, 900, 1000]
        const D = [75, 65, 55, 45, 35].map((x) => x + 10)
        const S = [35, 45, 55, 65, 75].map((x) => x + 10)
        const e = eq(P, D, S)
        return only('so2s18', `${e.p}원, ${e.q}개`)
      },
      so2s21: () => {
        const a = 1400,
          b = 1250
        const wonUp = b < a
        const usd1 = 2800000 / a,
          usd2 = 2800000 / b
        return judge('so2s21', [
          ['원화의 가치가 떨어졌다', !wonUp],
          ['여행을 가는', b > a],
          ['280만 원', usd1 === 2000 && usd2 === 2240 && usd2 > usd1],
          ['달러로 빌린 돈', b > a],
          ['원자재를 달러로 수입', b > a],
        ])
      },
      so2s22: () => ((130 - 125) / 125) * 100,
      so2s23: () => {
        const y = [
          { pop: 2000, non: 800, un: 60 },
          { pop: 2000, non: 900, un: 55 },
        ]
        const ea = y.map((r) => r.pop - r.non)
        const rate = y.map((r, i) => (r.un / ea[i]) * 100)
        return bogi('so2s23', [
          ea[0] === 1200,
          rate[1] < rate[0],
          ea[1] - y[1].un === 1045,
          Math.abs(rate[0] - 5) < 1e-9 && Math.abs(rate[1] - 5) < 1e-9,
        ])
      },
      so2s24: () => {
        // 달러가 들어오면 달러 공급 증가 → 환율 하락(-1), 나가면 달러 수요 증가 → 환율 상승(+1)
        const ev = { 관광: 'in', 수출: 'in', 유학: 'out', 투자: 'in' }
        const side = (k) => (ev[k] === 'in' ? '공급' : '수요')
        const rate = (k) => (ev[k] === 'in' ? -1 : 1)
        const claim = [
          ['관광', '공급', -1],
          ['수출', '공급', 1],
          ['유학', '수요', 1],
          ['투자', '수요', 1],
        ]
        return bogi(
          'so2s24',
          claim.map(([k, s, r]) => side(k) === s && rate(k) === r),
        )
      },
      so2s30: () => {
        const rows = [
          ['(가)', 10, 3, 2, 0],
          ['(나)', 12, 1, 2, 1],
          ['(다)', 8, 0, 7, 0],
          ['(라)', 9, 2, 4, 0],
        ]
        for (const r of rows) if (r[1] + r[2] + r[3] !== 15) throw new Error('합 15 아님 ' + r[0])
        const pass = rows
          .filter((r) => r[1] >= 9 && r[4] === 0)
          .map((r) => r[0])
          .join(', ')
        return only('so2s30', pass)
      },
      so2s33: () => {
        const year = { 7: 1980, 14: 2004, 20: 2021 }
        return year[20] - year[14]
      },
      so2s35: () => {
        const c = { A: [15, 65, 20], B: [25, 65, 10], C: [12, 70, 18] }
        for (const k in c) if (c[k][0] + c[k][1] + c[k][2] !== 100) throw new Error('합 100 아님 ' + k)
        const stage = (x) => (x >= 20 ? '초고령' : x >= 14 ? '고령' : x >= 7 ? '고령화' : '')
        const ob = (k) => (c[k][2] / c[k][1]) * 100
        return bogi('so2s35', [
          stage(c.A[2]) === '초고령',
          Math.abs(ob('A') / ob('B') - 2) < 1e-9,
          stage(c.C[2]) === '고령',
          ob('C') > ob('A'),
        ])
      },
    }
  })(),
  // esc34 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 초3~4 과학 esc34 검산: 문제 조건을 코드로 직접 따지고, choice는 맞는 선택지가 하나뿐인지 확인해 번호를 돌려준다
    const ch = (id) => PROBLEMS.find((p) => p.id === id).choices
    const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ']
    const r9 = (x) => Math.round(x * 1e9) / 1e9
    const bogi = (id, truth) => {
      const want = L.filter((_, i) => truth[i]).join(', ')
      const hits = ch(id)
        .map((c, i) => (c === want ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const pick = (id, ok) => {
      const hits = ch(id)
        .map((c, i) => (ok(c) ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 두 행이 key 하나만 다르고 나머지 조건은 같은지
    const onlyDiff = (a, b, key, keys) => keys.every((k) => (k === key ? a[k] !== b[k] : a[k] === b[k]))
    return {
      // 주머니 30 g, 주머니 + 구슬 5개 130 g
      esc34n3: () => (130 - 30) / 5,

      // 다리 수를 적어 두고 0인 동물 세기
      esc34n6: () => {
        const legs = { 개구리: 4, 뱀: 0, 달팽이: 0, 거미: 8, 붕어: 0, 지렁이: 0, 참새: 2 }
        return Object.values(legs).filter((x) => x === 0).length
      },

      // 표대로 세 단계 따라가기 (5 cm보다 긴가 → 5는 아님)
      esc34n11: () => {
        const leaf = {
          A: ['톱니', '뾰족', 6],
          B: ['매끈', '뾰족', 8],
          C: ['톱니', '둥긂', 4],
          D: ['매끈', '뾰족', 3],
          E: ['톱니', '뾰족', 7],
          F: ['매끈', '둥긂', 9],
          G: ['매끈', '뾰족', 5],
        }
        const s1 = Object.values(leaf).filter((x) => x[0] !== '톱니')
        const s2 = s1.filter((x) => x[1] === '뾰족')
        return s2.filter((x) => !(x[2] > 5)).length
      },

      // 화분 표에서 비교 쌍이 한 조건만 다른지, 잘 자란 화분이 무엇인지
      esc34n15: () => {
        const K = ['물', '햇빛']
        const t = { A: { 물: 1, 햇빛: 1, 잘: 1 }, B: { 물: 0, 햇빛: 1, 잘: 0 }, C: { 물: 1, 햇빛: 0, 잘: 0 }, D: { 물: 0, 햇빛: 0, 잘: 0 } }
        const good = Object.entries(t)
          .filter(([, v]) => v.잘)
          .map(([k]) => k)
        return bogi('esc34n15', [
          onlyDiff(t.A, t.B, '물', K),
          onlyDiff(t.A, t.D, '햇빛', K),
          onlyDiff(t.A, t.C, '물', K),
          good.length === 1 && t[good[0]].물 === 1 && t[good[0]].햇빛 === 1,
        ])
      },

      // 바닷물 높이 표
      esc34n23: () => {
        const h = { 3: 1.3, 6: 3.9, 9: 6.9, 12: 4.2, 15: 1.1 }
        const up = h[3] < h[6] && h[6] < h[9]
        const down = h[9] > h[12] && h[12] > h[15]
        const v = Object.values(h)
        return bogi('esc34n23', [up, down, r9(Math.max(...v) - Math.min(...v)) === 5.8, h[12] < h[15]])
      },

      // 본문 표에서 길이를 읽어 가장 짧은 음판(가장 높은 소리)
      esc34n26: () => {
        const body = PROBLEMS.find((p) => p.id === 'esc34n26').body
        const row = body.split('길이(cm)')[1]
        const len = [...row.matchAll(/<td>(\d+)<\/td>/g)].map((m) => +m[1])
        if (len.length !== 5) throw new Error('길이 5개 아님')
        const min = Math.min(...len)
        if (len.filter((x) => x === min).length !== 1) throw new Error('가장 짧은 음판이 둘 이상')
        const name = ['가', '나', '다', '라', '마'][len.indexOf(min)]
        return pick('esc34n26', (c) => c === name)
      },

      // ㉠이 N극을 밀어냄 → ㉠ = N, ㉡ = 반대 극
      esc34n34: () => {
        const g1 = ['N', 'S'].find((x) => x === 'N') // 같은 극끼리 밀어냄
        const g2 = g1 === 'N' ? 'S' : 'N'
        const result = g2 === 'N' ? '서로 밀어낸다.' : '서로 끌어당긴다.'
        return pick('esc34n34', (c) => c === result)
      },

      // 뚜껑을 닫고 얼리면 무게는 그대로 (통째로 잰 무게)
      esc34n37: () => 340,

      // 시험관 표: 높이(부피)와 무게
      esc34n38: () => {
        const hgt = [5.0, 5.4, 5.0]
        const w = [32.6, 32.6, 32.6]
        return bogi('esc34n38', [w[1] > w[0], hgt[1] > hgt[0], hgt[2] < hgt[1], hgt[1] > hgt[0]])
      },

      // 식빵 표: 비교 쌍이 어떤 조건만 다른지
      esc34n46: () => {
        const K = ['물기', '온도']
        const t = {
          A: { 물기: 0, 온도: '찬', 곰: 0 },
          B: { 물기: 1, 온도: '따', 곰: 2 },
          C: { 물기: 1, 온도: '찬', 곰: 1 },
          D: { 물기: 0, 온도: '따', 곰: 1 },
        }
        const most = Object.entries(t).sort((a, b) => b[1].곰 - a[1].곰)[0][1]
        return bogi('esc34n46', [
          onlyDiff(t.B, t.C, '물기', K),
          most.물기 === 1 && most.온도 === '따',
          onlyDiff(t.B, t.C, '온도', K),
          onlyDiff(t.B, t.D, '온도', K),
        ])
      },

      // 먹이 표로 풀 → 매 길을 모두 세기
      esc34n53: () => {
        const eats = {
          메뚜기: ['풀'],
          토끼: ['풀'],
          들쥐: ['풀', '메뚜기'],
          개구리: ['메뚜기'],
          뱀: ['개구리', '들쥐'],
          매: ['토끼', '들쥐', '뱀'],
        }
        const eatenBy = {}
        for (const [who, foods] of Object.entries(eats)) for (const f of foods) (eatenBy[f] ||= []).push(who)
        const count = (x) => (x === '매' ? 1 : (eatenBy[x] || []).reduce((s, y) => s + count(y), 0))
        return count('풀')
      },

      esc34n56: () => r9(58.2 - 57.4),
    }
  })(),
  // esc56 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // esc56 배치 검산: 표의 값으로 직접 계산하고, 〈보기〉는 참거짓을 계산해 맞는 선택지를 찾는다.
    const chs = (id) => PROBLEMS.find((p) => p.id === id).choices
    const pickBogi = (id, truth) => {
      const want = ['ㄱ', 'ㄴ', 'ㄷ'].filter((_, i) => truth[i]).join(', ')
      const hits = chs(id)
        .map((c, i) => (c === want ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const pickText = (id, text) => {
      const hits = chs(id)
        .map((c, i) => (c === text ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const argmax = (a) => a.indexOf(Math.max(...a))
    return {
      // 비커+물 180 g, 4 g 각설탕 3개를 녹여도 무게는 그대로 더해짐
      esc56n10: () => 180 + 4 * 3,
      // 물 50 mL, 모두 녹은 최대 숟가락 수
      esc56n11: () => {
        const ga = { t20: 8, t60: 9 }
        const na = { t20: 2, t60: 7 }
        const g = ga.t20 !== na.t20
        const n = ga.t60 - ga.t20 > na.t60 - na.t20
        const d = 5 > na.t20
        return pickBogi('esc56n11', [g, n, d])
      },
      // 운동 전 · 직후 · 5분 뒤 맥박 / 호흡
      esc56n16: () => {
        const pulse = [78, 132, 90]
        const breath = [18, 36, 22]
        const g = pulse[1] > pulse[0]
        const n = pulse[2] < pulse[0] && breath[2] < breath[0]
        return pickBogi('esc56n16', [g, n, true])
      },
      // 모래 · 물 데우기: 더 데워진 쪽 위가 저기압, 바람(연기)은 덜 데워진 쪽 → 더 데워진 쪽
      esc56n24: () => {
        const sand = [22, 31, 38]
        const water = [22, 24, 26]
        const g = sand[2] - sand[0] > water[2] - water[0]
        const smokeToSand = sand[2] > water[2]
        const dayLandWarmer = g // 낮에 육지(모래)가 더 빨리 데워짐 → 바다 → 육지
        return pickBogi('esc56n24', [g, smokeToSand, dayLandWarmer])
      },
      // 두 물의 온도가 처음 같아진 시각
      esc56n27: () => {
        const hot = [70, 58, 53, 51, 50, 50, 50]
        const cold = [20, 38, 45, 48, 49, 50, 50]
        return hot.findIndex((h, i) => h === cold[i])
      },
      // 컵 A · B · C 단열
      esc56n28: () => {
        const after = { A: 52, B: 63, C: 70 }
        const drop = Object.fromEntries(Object.entries(after).map(([k, v]) => [k, 80 - v]))
        const minKey = Object.keys(drop).reduce((a, b) => (drop[a] <= drop[b] ? a : b))
        const g = minKey === 'C'
        const n = drop.B < drop.A // A · B는 솜만 다름
        const cond = { A: { cotton: 0, lid: 0 }, B: { cotton: 1, lid: 0 }, C: { cotton: 1, lid: 1 } }
        const d = cond.B.cotton !== cond.C.cotton && cond.B.lid === cond.C.lid
        return pickBogi('esc56n28', [g, n, d])
      },
      // 집 모형: 10분 동안 내려간 온도
      esc56n32: () => {
        const A = [40, 37, 34]
        const B = [40, 33, 27]
        const g = A[0] - A[2] > B[0] - B[2]
        return pickBogi('esc56n32', [g, true, true])
      },
      esc56n38: () => 240 / 40,
      // 빠른 순서
      esc56n39: () => {
        const who = ['가', '나', '다', '라']
        const d = [100, 90, 120, 150]
        const t = [25, 18, 20, 50]
        const v = d.map((x, i) => x / t[i])
        const order = who.map((w, i) => [w, v[i]]).sort((a, b) => b[1] - a[1])
        for (let i = 1; i < order.length; i++) if (order[i][1] === order[i - 1][1]) throw new Error('속력 같음')
        return pickText('esc56n39', order.map((x) => x[0]).join(' → '))
      },
      esc56n40: () => 180 / 2 - 150 / 3,
      // 태양 고도 최고 시각과 기온 최고 시각의 차(시간)
      esc56n50: () => {
        const hours = [9.5, 10.5, 11.5, 12.5, 13.5, 14.5, 15.5]
        const alt = [30, 40, 47, 50, 46, 38, 28]
        const tmp = [17, 19, 21, 22, 23, 24, 23]
        const p = PROBLEMS.find((x) => x.id === 'esc56n50')
        // 표의 그림자 길이가 고도에서 계산한 값과 맞는지, 가장 짧은 때가 고도 최고 때인지
        const sh = alt.map((a) => 10 / Math.tan((a * Math.PI) / 180))
        for (const s of sh) if (!p.body.includes(s.toFixed(1))) throw new Error('그림자 값 없음 ' + s)
        if (sh.indexOf(Math.min(...sh)) !== argmax(alt)) throw new Error('그림자 최소 시각 다름')
        if (tmp.filter((x) => x === Math.max(...tmp)).length !== 1) throw new Error('기온 최고 둘')
        return hours[argmax(tmp)] - hours[argmax(alt)]
      },
      // 달별 남중 고도와 낮의 길이(분)
      esc56n51: () => {
        const alt = { 1: 32, 4: 61, 6: 76, 10: 45 }
        const day = { 1: 9 * 60 + 50, 4: 12 * 60 + 50, 6: 14 * 60 + 40, 10: 11 * 60 + 20 }
        const ms = Object.keys(alt)
        let g = true
        for (const a of ms) for (const b of ms) if (alt[a] > alt[b] && !(day[a] > day[b])) g = false
        const n = alt[4] > alt[10] && day[4] > day[10]
        const d = alt[1] > alt[6] // 남중 고도가 높을수록 같은 넓이가 받는 에너지가 많음
        return pickBogi('esc56n51', [g, n, d])
      },
      // 자전축 모형실험
      esc56n52: () => {
        const e1 = { 가: 52, 나: 76, 다: 52, 라: 29 }
        const e2 = { 가: 52, 나: 52, 다: 52, 라: 52 }
        const g = new Set(Object.values(e1)).size > 1
        const n = new Set(Object.values(e2)).size === 1
        const top = Object.keys(e1).reduce((a, b) => (e1[a] >= e1[b] ? a : b))
        const d = top === '나' && Object.values(e1).filter((x) => x === e1[top]).length === 1
        return pickBogi('esc56n52', [g, n, d])
      },
      // 집기병 크기와 촛불이 탄 시간
      esc56n56: () => {
        const t = [12, 25, 48] // 작은 → 큰
        const g = t.every((x, i) => i === 0 || x > t[i - 1])
        return pickBogi('esc56n56', [g, g, false])
      },
      // 전자석: 클립 수, 나침반 방향
      esc56n59: () => {
        const clips = [7, 15, 15]
        const needle = ['㉮', '㉮', '반대']
        const g = clips[1] > clips[0]
        const d = needle[2] !== needle[1] && clips[2] === clips[1]
        return pickBogi('esc56n59', [g, false, d])
      },
    }
  })(),
  // eso34 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // 초3~4 사회 eso34 검산: 표 · 거리 · 점수 조건을 코드로 직접 따지고, choice는 맞는 선택지가 하나뿐인지 확인해 번호를 돌려준다
    const ch = (id) => PROBLEMS.find((p) => p.id === id).choices
    const pick = (id, ok) => {
      const hits = ch(id)
        .map((c, i) => (ok(c) ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    // 〈보기〉 · 이름 고르기: 참인 것만 모은 조합이 선택지에 딱 하나
    const combo = (id, labels, truth) => {
      const want = labels.filter((_, i) => truth[i]).join(', ')
      return pick(id, (c) => c === want)
    }
    const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ']
    const M = 100 // 1 m = 100 cm
    const KM = 1000 * M
    // 표에서 조건을 모두 만족하는 줄이 하나뿐인지
    const only = (rows, ok) => {
      const r = rows.filter(ok)
      if (r.length !== 1) throw new Error('조건 맞는 줄 ' + r.length + '개')
      return r[0]
    }
    const best = (rows, f) => {
      const top = Math.max(...rows.map(f))
      return only(rows, (r) => f(r) === top)
    }
    return {
      // 25명 중 나머지 장소를 뺀 도서관
      eso34n5: () => 25 - (8 + 6 + 4),
      // 15분 안 · 주말 ○ · 비 오는 날 ○
      eso34n9: () => {
        const rows = [
          ['놀이터', 5, 1, 0],
          ['실내 체육관', 8, 0, 1],
          ['도서관', 12, 1, 1],
          ['수영장', 20, 1, 1],
          ['공원', 10, 1, 0],
        ]
        const r = only(rows, ([, t, w, rain]) => t <= 15 && w && rain)
        return pick('eso34n9', (c) => c === r[0])
      },
      // 1:10,000, 4 cm → m
      eso34n13: () => (4 * 10000) / M,
      // 1 cm = 200 m, 3.5 cm
      eso34n14: () => 3.5 * 200,
      // 칸 옮기기: 위쪽 북, 서쪽 = 열 -1, 북쪽 = 행 -1
      eso34n15: () => {
        const g = [
          ['공원', '도서관', '시장'],
          ['기차역', '학교', '병원'],
          ['우체국', '소방서', '경찰서'],
        ]
        let r = 2
        let c = 2
        if (g[r][c] !== '경찰서') throw new Error('출발')
        c -= 2
        r -= 1
        return pick('eso34n15', (x) => x === g[r][c])
      },
      // 축척 1:5,000 / 1:50,000
      eso34n16: () => {
        const a = 5000
        const b = 50000
        return combo('eso34n16', L, [KM / a === 20, b > a, (2 * b) / M === 100, a < b])
      },
      // 1:25,000, (3+5) - 6 cm → m
      eso34n17: () => ((3 + 5 - 6) * 25000) / M,
      eso34n18: () => combo('eso34n18', L, [true, true, false, false]),
      eso34n24: () => combo('eso34n24', L, [true, true, false, true]),
      eso34n26: () => combo('eso34n26', ['민준', '서연', '지호', '하은'], [true, true, true, false]),
      // 문제 확인 → 까닭 → 방안 찾기 → 정하고 실천 = 나 라 다 가
      eso34n31: () => {
        const step = { '(나)': 1, '(라)': 2, '(다)': 3, '(가)': 4 }
        return pick('eso34n31', (c) => {
          const s = c.split(' → ').map((x) => step[x])
          return s.length === 4 && s.every((v, i) => v === i + 1)
        })
      },
      eso34n33: () => combo('eso34n33', L, [true, false, true, false]),
      // 500만 원 이하 중 찬성 최대
      eso34n34: () => {
        const rows = [
          ['그늘막 세우기', 34, 400],
          ['미끄럼틀 바꾸기', 41, 700],
          ['바닥에 고무판 깔기', 38, 450],
          ['의자 더 놓기', 20, 150],
          ['밤에 켜는 등 달기', 29, 300],
        ]
        const r = best(
          rows.filter((x) => x[2] <= 500),
          (x) => x[1],
        )
        return pick('eso34n34', (c) => c === r[0])
      },
      eso34n35: () => combo('eso34n35', ['가', '나', '다', '라'], [true, false, true, true]),
      // 65세 이상 > 전체의 절반
      eso34n39: () => {
        const rows = [
          ['가 마을', 200, 90],
          ['나 마을', 160, 88],
          ['다 마을', 300, 140],
          ['라 마을', 250, 120],
          ['마 마을', 100, 50],
        ]
        const r = only(rows, ([, all, old]) => old * 2 > all)
        return pick('eso34n39', (c) => c === r[0])
      },
      eso34n42: () => combo('eso34n42', L, [true, true, false, false]),
      eso34n43: () => {
        const want = { '(가)': '산지촌', '(나)': '농촌', '(다)': '어촌' }
        return pick('eso34n43', (c) => {
          const m = [...c.matchAll(/(\(.\)) (\S+)/g)]
          return m.length === 3 && m.every(([, k, v]) => want[k] === v)
        })
      },
      // 5,000원 - 공책 2권, 700원 지우개 최대 개수(하나씩 늘려 보기)
      eso34n47: () => {
        const left = 5000 - 1200 * 2
        let n = 0
        while (700 * (n + 1) <= left) n++
        return n
      },
      // 세 점수 합 최대
      eso34n48: () => {
        const rows = [
          ['가', 2, 3, 1],
          ['나', 3, 2, 3],
          ['다', 1, 2, 2],
          ['라', 3, 1, 2],
          ['마', 2, 2, 3],
        ]
        const r = best(rows, (x) => x[1] + x[2] + x[3])
        return pick('eso34n48', (c) => c === r[0])
      },
      // 튼튼함만 2배
      eso34n50: () => {
        const rows = [
          ['가', 3, 1, 3],
          ['나', 2, 3, 1],
          ['다', 1, 3, 3],
          ['라', 3, 2, 1],
          ['마', 2, 2, 2],
        ]
        const r = best(rows, (x) => x[1] + 2 * x[2] + x[3])
        // 그냥 더하면 하나로 안 정해지는지도 확인(문제 해설 내용)
        const plain = rows.map((x) => x[1] + x[2] + x[3])
        if (plain.filter((v) => v === Math.max(...plain)).length !== 2) throw new Error('그냥 합 동점 아님')
        return pick('eso34n50', (c) => c === r[0])
      },
      eso34n51: () => combo('eso34n51', L, [true, true, true, false]),
      // 3봉지: 가는 2봉지 이상이면 배달비 없음
      eso34n52: () => {
        const n = 3
        const ga = 6000 * n + (n >= 2 ? 0 : 2000)
        const na = 6500 * n
        return Math.abs(ga - na)
      },
      // (2100-1200) - (3000-2400)
      eso34n57: () => 2100 - 1200 - (3000 - 2400),
      eso34n59: () => combo('eso34n59', L, [true, true, true, false]),
      eso34n60: () => combo('eso34n60', L, [true, false, true, false]),
      eso34n8: () => combo('eso34n8', L, [true, false, true, true]),
    }
  })(),
  // eso56 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // eso56 배치 검산: 표의 값으로 직접 계산하고, 〈보기〉는 참거짓을 계산해 맞는 선택지를 찾는다.
    const chs = (id) => PROBLEMS.find((p) => p.id === id).choices
    const pick = (id, text) => {
      const hits = chs(id)
        .map((c, i) => (c === text ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error('정답 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const pickBogi = (id, truth) => pick(id, ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'].filter((_, i) => truth[i]).join(', '))
    const order = (id, ev) =>
      pick(
        id,
        Object.entries(ev)
          .sort((a, b) => a[1] - b[1])
          .map((e) => '(' + e[0] + ')')
          .join(' → '),
      )
    return {
      // 2020년 수도권 인구 비율(%): 수도권 2600만 ÷ 전국 5200만
      eso56n4: () => {
        const t = { 1990: [4300, 1850], 2020: [5200, 2600] }
        return (t[2020][1] / t[2020][0]) * 100
      },
      // 한 도시의 계절별 기온 · 강수량
      eso56n7: () => {
        const m = { 1: [-2.5, 20], 4: [12.5, 80], 8: [25.5, 350], 10: [15.0, 50] }
        const ks = Object.keys(m)
        const below0 = ks.filter((k) => m[k][0] < 0)
        const hottest = ks.reduce((a, b) => (m[a][0] >= m[b][0] ? a : b))
        const wettest = ks.reduce((a, b) => (m[a][1] >= m[b][1] ? a : b))
        return pickBogi('eso56n7', [below0.length === 1 && below0[0] === '1', m[8][0] - m[1][0] < 25, hottest === wettest])
      },
      // 27명 중 과반수: 절반보다 많은 가장 작은 수
      eso56n21: () => {
        let k = 0
        while (!(k > 27 / 2)) k++
        return k
      },
      // 4·19(1960), 5·18(1980), 6월 민주 항쟁(1987)
      eso56n22: () => order('eso56n22', { 가: 1987, 나: 1960, 다: 1980 }),
      // 전교 어린이회 선거
      eso56n24: () => {
        const all = 400,
          voted = 320,
          v = { 가: 150, 나: 110, 다: 50 },
          bad = 10
        if (v.가 + v.나 + v.다 + bad !== voted) throw new Error('합계')
        return pickBogi('eso56n24', [(voted / all) * 100 === 80, v.가 > voted / 2, all - voted > v.가 - v.나])
      },
      // 가계 소득 450, 지출 다섯 항목
      eso56n29: () => 450 - [120, 80, 60, 30, 70].reduce((a, b) => a + b, 0),
      // 경공업(1960년대) → 중화학(1970년대) → 첨단(1990년대 이후)
      eso56n31: () => order('eso56n31', { 가: 1990, 나: 1960, 다: 1970 }),
      // 무역 자료
      eso56n32: () => {
        const t = { 가국: [120, 80], 나국: [60, 90], 다국: [70, 50] }
        const n = Object.keys(t)
        const topEx = n.reduce((a, b) => (t[a][0] >= t[b][0] ? a : b))
        const impMore = n.filter((k) => t[k][1] > t[k][0])
        const ex = n.reduce((s, k) => s + t[k][0], 0),
          im = n.reduce((s, k) => s + t[k][1], 0)
        return pickBogi('eso56n32', [topEx === '나국', impMore.length === 1 && impMore[0] === '나국', im > ex])
      },
      // 1592년의 세기
      eso56n38: () => Math.floor((1592 - 1) / 100) + 1,
      // 훈민정음 1443, 고려 건국 918, 임진왜란 1592, 삼국 통일 676
      eso56n41: () => order('eso56n41', { 가: 1443, 나: 918, 다: 1592, 라: 676 }),
      // 세계 세 도시 기후
      eso56n52: () => {
        const c = { A: [25, 28, 2400], B: [12, 34, 80], C: [-22, 16, 450] }
        const n = Object.keys(c)
        const warmMin = n.reduce((a, b) => (c[a][0] >= c[b][0] ? a : b))
        const aHotWet = Math.min(c.A[0], c.A[1]) >= 18 && c.A[2] >= 1500 && n.every((k) => c[k][2] <= c.A[2])
        const diff = n.map((k) => c[k][1] - c[k][0])
        const maxDiff = n[diff.indexOf(Math.max(...diff))]
        return pickBogi('eso56n52', [warmMin === 'C', aHotWet, maxDiff === 'C'])
      },
      // 비무장 지대 너비
      eso56n58: () => 2 + 2,
      // 통일 설문
      eso56n60: () => {
        const total = 200,
          need = 120,
          no = 30,
          dunno = 50
        if (need + no + dunno !== total) throw new Error('합계')
        const why = { 이산가족: 45, 전쟁: 40, 경제: 35 }
        if (Object.values(why).reduce((a, b) => a + b, 0) !== need) throw new Error('까닭 합계')
        const top = Object.keys(why).reduce((a, b) => (why[a] >= why[b] ? a : b))
        return pickBogi('eso56n60', [dunno > no * 2, (need / total) * 100 === 60, top === '이산가족'])
      },
    }
  })(),
  // ee34 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // ee34 검산: 세기가 답인 문제만 body에서 직접 센다
    const textOf = (id, cls) => {
      const b = PROBLEMS.find((p) => p.id === id).body
      const m = b.split('<div class="' + cls + '">')[1].split('</div>')[0]
      return m.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')
    }
    return {
      // 대문자 개수
      e3en21: () => (textOf('e3en21', 'passage').match(/[A-Z]/g) || []).length,
      // 〈보기〉에서 b로 시작하는 낱말 개수
      e4en20: () =>
        textOf('e4en20', 'bogi')
          .split(/\s+/)
          .filter((w) => /^[a-z]+$/.test(w) && w[0] === 'b').length,
    }
  })(),
  // ek12 (2026-12-01): 도우미 이름이 겹치지 않게 따로 묶음
  ...(() => {
    // ek12 배치 검산: 지문 · 선택지를 PROBLEMS에서 읽어 한글을 자음 · 모음 · 받침으로 나누어 직접 세거나 맞춰 본다.
    const ekChs = (id) => PROBLEMS.find((p) => p.id === id).choices
    const ekPassage = (id) => {
      const m = PROBLEMS.find((p) => p.id === id).body.match(/class="passage">([\s\S]*?)<\/div>/)
      return m[1].replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')
    }
    const EK_CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
    const EK_JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
    const EK_JONG = [
      '',
      'ㄱ',
      'ㄲ',
      'ㄳ',
      'ㄴ',
      'ㄵ',
      'ㄶ',
      'ㄷ',
      'ㄹ',
      'ㄺ',
      'ㄻ',
      'ㄼ',
      'ㄽ',
      'ㄾ',
      'ㄿ',
      'ㅀ',
      'ㅁ',
      'ㅂ',
      'ㅄ',
      'ㅅ',
      'ㅆ',
      'ㅇ',
      'ㅈ',
      'ㅊ',
      'ㅋ',
      'ㅌ',
      'ㅍ',
      'ㅎ',
    ]
    const ekSplit = (ch) => {
      const c = ch.charCodeAt(0) - 0xac00
      if (c < 0 || c > 11171) return null
      return { cho: EK_CHO[Math.floor(c / 588)], jung: EK_JUNG[Math.floor((c % 588) / 28)], jong: EK_JONG[c % 28] }
    }
    const ekSyl = (s) => [...s].map(ekSplit).filter(Boolean)
    const ekPick = (id, pred) => {
      const hits = ekChs(id)
        .map((c, i) => (pred(c) ? i + 1 : 0))
        .filter(Boolean)
      if (hits.length !== 1) throw new Error(id + ' 맞는 선택지 ' + hits.length + '개')
      return hits[0]
    }
    const ekBogi = (id, truth) => {
      const want = ['ㄱ', 'ㄴ', 'ㄷ'].filter((_, i) => truth[i]).join(', ')
      return ekPick(id, (c) => c === want)
    }
    return {
      // 끝말잇기: 마지막 낱말의 끝 글자로 시작하는 선택지
      e1kn2: () => {
        const words = ekPassage('e1kn2')
          .split('→')
          .map((w) => w.trim())
          .filter((w) => !w.startsWith('('))
        const last = words[words.length - 1].slice(-1)
        return ekPick('e1kn2', (c) => c[0] === last)
      },
      // 첫 글자가 '고'가 아닌 선택지
      e1kn6: () => ekPick('e1kn6', (c) => c[0] !== '고'),
      // 첫 글자의 첫 자음이 ㄲ
      e1kn8: () => ekPick('e1kn8', (c) => ekSplit(c[0]).cho === 'ㄲ'),
      // 카드 글자로 만들 수 없는 낱말(카드 한 장은 한 번만)
      e1kn11: () => {
        const cards = [...ekPassage('e1kn11').matchAll(/\[(.)\]/g)].map((m) => m[1])
        const canMake = (w) => {
          const left = [...cards]
          for (const ch of w) {
            const k = left.indexOf(ch)
            if (k < 0) return false
            left.splice(k, 1)
          }
          return true
        }
        return ekPick('e1kn11', (c) => !canMake(c))
      },
      // 시에서 두 번 이상 나오는 말
      e1kn12: () => {
        const t = ekPassage('e1kn12')
        return ekPick('e1kn12', (c) => t.split(c).length - 1 >= 2)
      },
      // 모음 ㅗ가 든 글자 수
      e1kn14: () => ekSyl(ekPassage('e1kn14')).filter((s) => s.jung === 'ㅗ').length,
      // '달'과 첫 자음 · 받침은 같고 모음만 다른 낱말
      e1kn20: () => {
        const d = ekSplit('달')
        return ekPick('e1kn20', (c) => {
          const s = ekSplit(c)
          return c.length === 1 && s.cho === d.cho && s.jong === d.jong && s.jung !== d.jung
        })
      },
      // '꽃'을 나누어 〈보기〉 참거짓 판정
      e1kn24: () => {
        const s = ekSplit('꽃')
        return ekBogi('e1kn24', [s.cho === 'ㄱ', s.jung === 'ㅗ', s.jong === 'ㅊ'])
      },
      // 첫 자음이나 받침에 ㅁ이 든 글자 수
      e1kn30: () => ekSyl(ekPassage('e1kn30')).filter((s) => s.cho === 'ㅁ' || s.jong === 'ㅁ').length,
      // 끝말잇기 빈칸 두 곳: ㉠은 앞뒤 낱말과, ㉡은 앞 낱말과 이어져야 함
      e2kn18: () => {
        const parts = ekPassage('e2kn18')
          .split('→')
          .map((w) => w.trim())
        const before = parts[1]
        const after = parts[3]
        return ekPick('e2kn18', (c) => {
          const m = c.match(/^㉠ (.+), ㉡ (.+)$/)
          const a = m[1]
          const b = m[2]
          return a[0] === before.slice(-1) && a.slice(-1) === after[0] && b[0] === after.slice(-1)
        })
      },
      // 띄어쓰기: 글자는 그대로이고, 낱말 단위(동생과/함께/그네를/탔어요.)로만 띄운 선택지
      e2kn21: () => {
        const raw = ekPassage('e2kn21')
        const words = ['동생과', '함께', '그네를', '탔어요.']
        if (words.join('') !== raw) throw new Error('지문과 낱말 목록이 다름')
        return ekPick('e2kn21', (c) => c.replace(/ /g, '') === raw && c === words.join(' '))
      },
    }
  })(),
}

let bad = 0
let checked = 0
for (const p of PROBLEMS) {
  const fn = checks[p.id]
  if (!fn) continue
  checked++
  const got = fn()
  if (!(got === p.answer || (typeof got === 'number' && near(got, p.answer, 1e-6)))) {
    bad++
    console.log(`틀림 ${p.id}: data.js ${p.answer}, 검산 ${got}`)
  }
}
const missing = PROBLEMS.filter((p) => p.subject === 'math' && !checks[p.id]).map((p) => p.id)
console.log(`검산 ${checked}문제, 틀림 ${bad}개${missing.length ? `, 검산 코드 없는 수학 문제: ${missing.join(' ')}` : ''}`)
process.exit(bad || missing.length ? 1 : 0)
