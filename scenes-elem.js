// 초등 · 중등 개념 장면 (초1~고1 수학 · 국어 · 영어)
// m1 초등 개념 장면 (초1~초3 수학): 수 모형 · 시계 · 자 · 도형으로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI

  // 시계: h시 m분 (짧은바늘은 m에 따라 조금씩 움직임)
  function clock(a, cx, cy, r, h, m, o = {}) {
    const { c } = a
    a.box(cx - r, cy - r, r * 2, r * 2, { fill: c.paper2, r })
    a.ring(cx, cy, r, { color: c.ink, width: 4 })
    for (let i = 0; i < 60; i++) {
      const an = (i / 60) * PI * 2 - PI / 2
      const r1 = i % 5 === 0 ? r - 14 : r - 7
      a.line(cx + r1 * Math.cos(an), cy + r1 * Math.sin(an), cx + (r - 2) * Math.cos(an), cy + (r - 2) * Math.sin(an), {
        color: c.sub,
        width: i % 5 === 0 ? 3 : 1,
      })
    }
    for (let n = 1; n <= 12; n++) {
      const an = (n / 12) * PI * 2 - PI / 2
      a.text(n, cx + (r - 38) * Math.cos(an), cy + (r - 38) * Math.sin(an), { size: o.num || 26, weight: 800, align: 'center' })
    }
    const ha = (((h % 12) + m / 60) / 12) * PI * 2 - PI / 2
    const ma = (m / 60) * PI * 2 - PI / 2
    a.line(cx, cy, cx + r * 0.5 * Math.cos(ha), cy + r * 0.5 * Math.sin(ha), { color: c.ink, width: 10 })
    a.line(cx, cy, cx + (r - 58) * Math.cos(ma), cy + (r - 58) * Math.sin(ma), { color: c.math, width: 6 })
    a.dot(cx, cy, { r: 8, color: c.ink })
  }
  // 정다각형 꼭짓점 (위쪽부터), rot로 돌리기
  function ngon(cx, cy, R, n, rot = 0) {
    const pts = []
    for (let i = 0; i < n; i++) {
      const an = -PI / 2 + rot + (i / n) * PI * 2
      pts.push([cx + R * Math.cos(an), cy + R * Math.sin(an)])
    }
    return pts
  }
  const closed = (pts) => pts.concat([pts[0]])
  // 타원 위의 점들 (a0~a1)
  function ell(cx, cy, rx, ry, a0 = 0, a1 = PI * 2, n = 40) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)])
    }
    return pts
  }
  // 세로 막대 수 모형(10칸)
  function rodV(a, x, y, w, h, col, al = 1) {
    const { c } = a
    a.box(x, y, w, h, { fill: col, alpha: 0.7 * al, r: 0 })
    for (let i = 1; i < 10; i++) a.line(x, y + (h / 10) * i, x + w, y + (h / 10) * i, { color: c.ink, width: 1, alpha: al })
    a.box(x, y, w, h, { stroke: c.ink, width: 2, r: 0, alpha: al })
  }
  // 가로 막대 수 모형(10칸)
  function rodH(a, x, y, w, h, col, al = 1) {
    const { c } = a
    a.box(x, y, w, h, { fill: col, alpha: 0.7 * al, r: 0 })
    for (let i = 1; i < 10; i++) a.line(x + (w / 10) * i, y, x + (w / 10) * i, y + h, { color: c.ink, width: 1, alpha: al })
    a.box(x, y, w, h, { stroke: c.ink, width: 2, r: 0, alpha: al })
  }
  const unit = (a, x, y, s, col, al = 1) => {
    a.box(x, y, s, s, { fill: col, alpha: 0.75 * al, r: 0 })
    a.box(x, y, s, s, { stroke: a.c.ink, width: 2, r: 0, alpha: al })
  }
  const mono = (a, s, x, y, o = {}) => a.text(s, x, y, { size: 50, weight: 800, font: a.MONO, align: 'center', ...o })

  // ───────── 초1 ─────────
  S['e1-num'] = {
    len: 10,
    steps: [
      [0, '낱개 10개를 모으면 <b>10개씩 묶음 1개</b>예요.'],
      [3.5, '10개씩 묶음 6개와 낱개 8개를 세어요.'],
      [7, '10개씩 묶음 6개, 낱개 8개 → <b>68</b> (육십팔, 예순여덟)'],
    ],
    draw(a) {
      const { c, k, t } = a
      const cell = 28
      // 첫 묶음: 한 칸씩 쌓기
      const n0 = Math.min(10, Math.floor(10 * a.lin(0.2, 2.6) + 0.0001))
      for (let i = 0; i < n0; i++) unit(a, 50, 100 + (9 - i) * cell, cell, c.math)
      if (n0 === 10) rodV(a, 50, 100, cell, cell * 10, c.math)
      if (t < 3.5) {
        a.text(`${n0}개`, 64, 66, { size: 26, weight: 800, align: 'center' })
        a.text('→ 10개씩 묶음 1개', 110, 66, { size: 26, weight: 800, color: c.math, alpha: k(2.6, 3) })
      }
      // 나머지 묶음 5개
      for (let j = 1; j < 6; j++) {
        const al = k(3.5 + (j - 1) * 0.35, 3.9 + (j - 1) * 0.35)
        if (al > 0) rodV(a, 50 + j * 44, 100, cell, cell * 10, c.math, al)
      }
      // 낱개 8개
      for (let j = 0; j < 8; j++) {
        const al = k(5.4 + j * 0.15, 5.7 + j * 0.15)
        if (al > 0) unit(a, 340 + (j % 4) * 38, 304 + Math.floor(j / 4) * 40, cell, c.amber, al)
      }
      a.text('10개씩 묶음 6개', 174, 420, { size: 26, weight: 800, align: 'center', color: c.math, alpha: k(5.2, 5.6) })
      a.text('낱개 8개', 411, 420, { size: 26, weight: 800, align: 'center', color: c.amber, alpha: k(6.6, 7) })
      const al = k(7, 7.6)
      a.text('6', 607, 190, { size: 110, weight: 900, align: 'center', color: c.math, alpha: al })
      a.text('8', 673, 190, { size: 110, weight: 900, align: 'center', color: c.amber, alpha: al })
      a.text('육십팔', 640, 310, { size: 32, weight: 800, align: 'center', alpha: k(7.6, 8) })
      a.text('예순여덟', 640, 360, { size: 32, weight: 800, align: 'center', alpha: k(8, 8.4) })
    },
  }

  S['e1-shape'] = {
    len: 10,
    steps: [
      [0, '상자 · 둥근기둥 · 공 모양은 <b>평평한지 둥근지</b>로 나눠요.'],
      [3.5, '네모 · 세모 · 동그라미는 <b>뾰족한 곳</b>을 세어요.'],
      [7, '뾰족한 곳: 네모 <b>4군데</b>, 세모 <b>3군데</b>, 동그라미 <b>0군데</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const al = k(0, 1)
      // 상자
      const bx = 140
      const front = [
        [bx - 55, 90],
        [bx + 35, 90],
        [bx + 35, 170],
        [bx - 55, 170],
      ]
      const top = [
        [bx - 55, 90],
        [bx - 33, 68],
        [bx + 57, 68],
        [bx + 35, 90],
      ]
      const side = [
        [bx + 35, 90],
        [bx + 57, 68],
        [bx + 57, 148],
        [bx + 35, 170],
      ]
      a.fillPoly(front, c.math, 0.35 * al)
      a.fillPoly(top, c.math, 0.2 * al)
      a.fillPoly(side, c.math, 0.5 * al)
      ;[front, top, side].forEach((p) => a.poly(closed(p), { color: c.ink, width: 3, alpha: al }))
      // 둥근기둥
      const cx = 400
      const body = ell(cx, 80, 45, 14, PI, 0).concat(ell(cx, 156, 45, 14, 0, PI))
      a.fillPoly(body, c.amber, 0.35 * al)
      a.fillPoly(ell(cx, 80, 45, 14), c.amber, 0.55 * al)
      a.poly(ell(cx, 80, 45, 14), { color: c.ink, width: 3, alpha: al })
      a.poly(ell(cx, 156, 45, 14, 0, PI), { color: c.ink, width: 3, alpha: al })
      a.line(cx - 45, 80, cx - 45, 156, { color: c.ink, width: 3, alpha: al })
      a.line(cx + 45, 80, cx + 45, 156, { color: c.ink, width: 3, alpha: al })
      // 공
      a.box(660 - 52, 120 - 52, 104, 104, { fill: c.green, alpha: 0.35 * al, r: 52 })
      a.ring(660, 120, 52, { color: c.ink, width: 3, alpha: al })
      a.poly(ell(660, 120, 52, 15, 0, PI), { color: c.ink, width: 2, alpha: al })
      const lab = [
        [140, '상자 모양', '평평한 부분만'],
        [400, '둥근기둥 모양', '평평 + 둥근 부분'],
        [660, '공 모양', '둥근 부분만'],
      ]
      lab.forEach(([x, n, d], i) => {
        const la = k(0.8 + i * 0.6, 1.3 + i * 0.6)
        a.text(n, x, 200, { size: 24, weight: 800, align: 'center', alpha: la })
        a.text(d, x, 232, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: la })
      })
      a.line(40, 258, 760, 258, { color: c.rule, width: 2, alpha: k(3.5, 4) })
      // 평면 모양
      const al2 = k(3.5, 4.3)
      const sq = [
        [80, 270],
        [200, 270],
        [200, 390],
        [80, 390],
      ]
      const tri = [
        [400, 270],
        [470, 390],
        [330, 390],
      ]
      a.fillPoly(sq, c.math, 0.25 * al2)
      a.poly(closed(sq), { color: c.ink, width: 3, alpha: al2 })
      a.fillPoly(tri, c.amber, 0.3 * al2)
      a.poly(closed(tri), { color: c.ink, width: 3, alpha: al2 })
      a.box(600, 270, 120, 120, { fill: c.green, alpha: 0.25 * al2, r: 60 })
      a.ring(660, 330, 60, { color: c.ink, width: 3, alpha: al2 })
      sq.concat(tri).forEach(([x, y], i) => a.dot(x, y, { r: 9, color: c.marker, alpha: k(4.6 + i * 0.3, 4.9 + i * 0.3) }))
      const names = [
        [140, '네모', '4군데'],
        [400, '세모', '3군데'],
        [660, '동그라미', '0군데'],
      ]
      names.forEach(([x, n, v], i) => {
        a.text(n, x, 420, { size: 24, weight: 800, align: 'center', alpha: al2 })
        a.text(v, x, 456, { size: 26, weight: 900, align: 'center', color: c.marker, alpha: k(7 + i * 0.3, 7.4 + i * 0.3) })
      })
    },
  }

  S['e1-addsub'] = {
    len: 11,
    steps: [
      [0, '8 + 5를 해요. 10칸 틀에 8개가 있어요.'],
      [3, '5를 <b>2와 3</b>으로 갈라서 2개로 10을 채워요.'],
      [6.5, '10과 3을 모으면 <b>13</b>이에요. 8 + 5 = 13'],
    ],
    draw(a) {
      const { c, k, t } = a
      const C = 66
      const pos = (x0, idx) => [x0 + (idx % 5) * C + C / 2, 110 + Math.floor(idx / 5) * C + C / 2]
      for (const x0 of [60, 420])
        for (let i = 0; i < 10; i++) a.box(x0 + (i % 5) * C, 110 + Math.floor(i / 5) * C, C, C, { stroke: c.ink, width: 2, r: 0 })
      for (let i = 0; i < 8; i++) {
        const [x, y] = pos(60, i)
        a.dot(x, y, { r: 24, color: c.math, alpha: k(0.2 + i * 0.15, 0.5 + i * 0.15) })
      }
      const mv = k(3.6, 5.2)
      for (let j = 0; j < 5; j++) {
        let [x, y] = pos(420, j)
        if (j >= 3) {
          const [x2, y2] = pos(60, j + 5)
          x += (x2 - x) * mv
          y += (y2 - y) * mv
        }
        a.dot(x, y, { r: 24, color: c.amber, alpha: k(1.6 + j * 0.15, 1.9 + j * 0.15) })
      }
      const done = t >= 5.2
      a.text(done ? '10' : '8', 225, 76, { size: 34, weight: 900, align: 'center', color: c.math })
      a.text(done ? '3' : '5', 585, 76, { size: 34, weight: 900, align: 'center', color: c.amber, alpha: k(1.6, 2) })
      a.text('5 = 2 + 3', 585, 280, { size: 28, weight: 800, align: 'center', color: c.amber, alpha: k(3, 3.5) })
      a.text(t < 3 ? '8 + 5 = ?' : '8 + 5 = 8 + 2 + 3', 400, 345, { size: 38, weight: 900, align: 'center' })
      a.text('= 10 + 3 = 13', 400, 420, { size: 44, weight: 900, align: 'center', color: c.math, alpha: k(6.5, 7.1) })
    },
  }

  S['e1-clock'] = {
    len: 10,
    steps: [
      [0, '긴바늘이 <b>12</b>, 짧은바늘이 3 → <b>3시</b>'],
      [3.5, '긴바늘이 반 바퀴 돌아 6으로 가요. 짧은바늘도 조금 움직여요.'],
      [6.5, '긴바늘 <b>6</b>, 짧은바늘은 3과 4 가운데 → <b>3시 30분</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const m = 30 * k(3.6, 6.2)
      clock(a, 250, 250, 200, 3, m)
      a.text('긴바늘 12', 620, 110, { size: 30, weight: 800, align: 'center', color: c.math, alpha: k(0.4, 0.9) })
      a.text('3시', 620, 170, { size: 52, weight: 900, align: 'center', alpha: k(0.8, 1.3) })
      a.text('긴바늘 6', 620, 290, { size: 30, weight: 800, align: 'center', color: c.math, alpha: k(6.5, 7) })
      a.text('3시 30분', 620, 350, { size: 52, weight: 900, align: 'center', alpha: k(6.8, 7.3) })
      a.text('짧은바늘: 3과 4 가운데', 620, 425, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(7.3, 7.8) })
    },
  }

  S['e1-pattern'] = {
    len: 10,
    steps: [
      [0, '똑같이 <b>되풀이되는 묶음</b>을 찾아요.'],
      [3.5, '동그라미, 세모, 세모가 되풀이 → 다음은 <b>동그라미</b>'],
      [6.5, '수 배열표: 오른쪽으로 <b>1</b>씩, 아래로 <b>10</b>씩 커져요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const Y = 100
      for (let i = 0; i < 9; i++) {
        const x = 70 + i * 70
        const al = k(0.1 + i * 0.18, 0.4 + i * 0.18)
        if (i % 3 === 0) a.dot(x, Y, { r: 24, color: c.math, alpha: al })
        else
          a.fillPoly(
            [
              [x, Y - 24],
              [x + 26, Y + 22],
              [x - 26, Y + 22],
            ],
            c.amber,
            al,
          )
      }
      for (let g = 0; g < 3; g++)
        a.box(38 + g * 210, 62, 204, 76, { stroke: c.marker, width: 3, dash: [8, 6], alpha: k(2 + g * 0.4, 2.4 + g * 0.4) })
      const x9 = 700
      if (t < 3.6) {
        a.box(x9 - 30, 70, 60, 60, { stroke: c.ink, width: 3, alpha: k(1.8, 2.2) })
        a.text('?', x9, Y, { size: 34, weight: 900, align: 'center', alpha: k(1.8, 2.2) })
      } else {
        a.dot(x9, Y, { r: 24, color: c.math, alpha: k(3.6, 4.2) })
        a.ring(x9, Y, 32, { color: c.red, width: 3, alpha: k(4, 4.4) })
      }
      // 수 배열표 조각
      const al = k(6.5, 7.1)
      const X0 = 60
      const Y0 = 230
      for (let r = 0; r < 3; r++)
        for (let q = 0; q < 5; q++) {
          const n = 31 + r * 10 + q
          a.box(X0 + q * 84, Y0 + r * 60, 84, 60, { stroke: c.ink, width: 2, r: 0, alpha: al })
          a.text(n, X0 + q * 84 + 42, Y0 + r * 60 + 30, { size: 26, weight: 800, align: 'center', alpha: al })
        }
      const c33 = [X0 + 2 * 84 + 42, Y0 + 30]
      a.ring(c33[0], c33[1], 26, { color: c.ink, width: 3, alpha: k(7.2, 7.5) })
      a.ring(c33[0] + 84, c33[1], 26, { color: c.red, width: 3, alpha: k(7.6, 7.9) })
      a.ring(c33[0], c33[1] + 60, 26, { color: c.green, width: 3, alpha: k(8.2, 8.5) })
      a.text('오른쪽 한 칸: 1 커져요', 520, 270, { size: 26, weight: 800, color: c.red, alpha: k(7.6, 8) })
      a.text('아래로 한 칸: 10 커져요', 520, 330, { size: 26, weight: 800, color: c.green, alpha: k(8.2, 8.6) })
      a.text('33 → 34, 33 → 43', 520, 390, { size: 26, weight: 800, color: c.sub, alpha: k(8.6, 9) })
    },
  }

  S['e1-compare'] = {
    len: 10,
    steps: [
      [0, '연필과 크레파스의 <b>한쪽 끝을 맞춰</b> 나란히 놓아요.'],
      [3, '다른 쪽 끝이 더 나온 연필이 <b>더 길어요</b>.'],
      [6.5, '셋을 비교하면 <b>가장 길다</b>, <b>가장 짧다</b>라고 말해요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const X = 170
      const rows = [
        ['연필', 120, 360, c.amber, 0],
        ['크레파스', 220, 220, c.math, 0.6],
        ['줄넘기 줄', 320, 580, c.green, 6.5],
      ]
      rows.forEach(([n, y, L, col, t0]) => {
        const al = k(t0, t0 + 0.6)
        const w = t0 >= 6.5 ? L * k(6.5, 7.6) : L
        a.text(n, 40, y, { size: 26, weight: 800, alpha: al })
        if (w > 2) a.box(X, y - 20, w, 40, { fill: col, alpha: 0.7 * al, r: 8 })
      })
      a.line(X, 80, X, 360, { color: c.red, width: 3, dash: [8, 6], alpha: k(1, 1.5) })
      a.line(390, 100, 390, 240, { color: c.sub, width: 2, dash: [6, 5], alpha: k(3, 3.5) })
      a.hl(390, 100, 140, 40, k(3.2, 4.2))
      const lbl = t < 6.5
      a.text('더 길어요', 545, 120, { size: 26, weight: 800, color: c.amber, alpha: lbl ? k(3.5, 4) : 1 - k(6.5, 7) })
      a.text(lbl ? '더 짧아요' : '가장 짧아요', 405, 220, { size: 26, weight: 800, color: c.math, alpha: k(4, 4.5) })
      a.text('가장 길어요', 750, 372, { size: 26, weight: 800, align: 'right', color: c.green, alpha: k(7.6, 8) })
    },
  }

  // ───────── 초2 ─────────
  S['e2-num'] = {
    len: 10,
    steps: [
      [0, '375를 <b>자리</b>별로 나눠요.'],
      [3, '백의 자리 3은 <b>300</b>, 십의 자리 7은 <b>70</b>, 일의 자리 5는 <b>5</b>'],
      [7, '같은 숫자도 자리에 따라 값이 달라요. <b>375 = 300 + 70 + 5</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const cols = [
        [160, '백의 자리', '3', c.math, '300'],
        [400, '십의 자리', '7', c.amber, '70'],
        [640, '일의 자리', '5', c.green, '5'],
      ]
      a.line(280, 30, 280, 380, { color: c.rule, width: 2 })
      a.line(520, 30, 520, 380, { color: c.rule, width: 2 })
      cols.forEach(([x, h, d, col, v], i) => {
        const al = k(0.2 + i * 0.4, 0.6 + i * 0.4)
        a.text(h, x, 50, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: al })
        a.text(d, x, 115, { size: 64, weight: 900, align: 'center', font: a.MONO, color: col, alpha: al })
        a.text(v, x, 340, { size: 34, weight: 900, align: 'center', color: col, alpha: k(3.2 + i * 0.8, 3.7 + i * 0.8) })
      })
      // 백 모형 3개
      for (let i = 0; i < 3; i++) {
        const al = k(1.2 + i * 0.2, 1.5 + i * 0.2)
        const x = 54 + i * 74
        const y = 200
        a.box(x, y, 64, 64, { fill: c.math, alpha: 0.35 * al, r: 0 })
        for (let j = 1; j < 10; j++) {
          a.line(x + 6.4 * j, y, x + 6.4 * j, y + 64, { color: c.ink, width: 1, alpha: 0.5 * al })
          a.line(x, y + 6.4 * j, x + 64, y + 6.4 * j, { color: c.ink, width: 1, alpha: 0.5 * al })
        }
        a.box(x, y, 64, 64, { stroke: c.ink, width: 2, r: 0, alpha: al })
      }
      for (let i = 0; i < 7; i++) {
        const al = k(1.8 + i * 0.1, 2.1 + i * 0.1)
        rodV(a, 321 + i * 24, 180, 14, 100, c.amber, al)
      }
      for (let i = 0; i < 5; i++) unit(a, 589 + i * 22, 226, 14, c.green, k(2.5 + i * 0.1, 2.8 + i * 0.1))
      a.text('375 = 300 + 70 + 5', 400, 430, { size: 40, weight: 900, align: 'center', alpha: k(7, 7.6) })
    },
  }

  S['e2-addsub'] = {
    len: 11,
    steps: [
      [0, '자리를 맞춰 쓰고 <b>일의 자리부터</b> 계산해요.'],
      [3, '7 + 8 = 15 → 5를 쓰고 1을 <b>받아올려요</b>. 47 + 38 = 85'],
      [7, '2에서 8을 못 빼면 십의 자리에서 10을 <b>받아내려요</b>. 52 − 18 = 34'],
    ],
    draw(a) {
      const { c, k } = a
      // 왼쪽 덧셈
      const L = [170, 230]
      a.hl(L[1] - 24, 130, 48, 140, k(1, 1.8), c.hl)
      let al = k(0.2, 0.8)
      mono(a, '4', L[0], 165, { alpha: al })
      mono(a, '7', L[1], 165, { alpha: al })
      mono(a, '+', 110, 235, { alpha: al })
      mono(a, '3', L[0], 235, { alpha: al })
      mono(a, '8', L[1], 235, { alpha: al })
      a.line(90, 275, 260, 275, { width: 3, alpha: al })
      mono(a, '1', L[0], 102, { size: 30, color: c.amber, alpha: k(3.4, 3.9) })
      mono(a, '5', L[1], 330, { color: c.math, alpha: k(3.2, 3.7) })
      mono(a, '8', L[0], 330, { color: c.math, alpha: k(4.6, 5.1) })
      a.text('7 + 8 = 15', 175, 405, { size: 26, weight: 800, align: 'center', alpha: k(3.2, 3.7) })
      a.text('1 + 4 + 3 = 8', 175, 450, { size: 26, weight: 800, align: 'center', alpha: k(4.6, 5.1) })
      // 오른쪽 뺄셈
      const R = [570, 630]
      al = k(7, 7.5)
      mono(a, '5', R[0], 165, { alpha: al })
      mono(a, '2', R[1], 165, { alpha: al })
      mono(a, '−', 510, 235, { alpha: al })
      mono(a, '1', R[0], 235, { alpha: al })
      mono(a, '8', R[1], 235, { alpha: al })
      a.line(490, 275, 660, 275, { width: 3, alpha: al })
      a.strike(R[0] - 16, 165, 32, k(7.6, 8))
      mono(a, '4', R[0], 102, { size: 30, color: c.amber, alpha: k(7.8, 8.2) })
      mono(a, '10', R[1], 102, { size: 30, color: c.amber, alpha: k(8, 8.4) })
      mono(a, '4', R[1], 330, { color: c.math, alpha: k(8.4, 8.9) })
      mono(a, '3', R[0], 330, { color: c.math, alpha: k(9.2, 9.7) })
      a.text('12 − 8 = 4', 575, 405, { size: 26, weight: 800, align: 'center', alpha: k(8.4, 8.9) })
      a.text('4 − 1 = 3', 575, 450, { size: 26, weight: 800, align: 'center', alpha: k(9.2, 9.7) })
      a.line(400, 60, 400, 470, { color: c.rule, width: 2, alpha: al })
    },
  }

  S['e2-shape'] = {
    len: 10,
    steps: [
      [0, '곧은 선이 <b>변</b>, 두 변이 만나는 점이 <b>꼭짓점</b>이에요.'],
      [3.5, '삼각형부터 육각형까지 변과 꼭짓점을 세어요.'],
      [7, '원은 굽은 선뿐이라 변도 꼭짓점도 <b>없어요</b>.'],
    ],
    draw(a) {
      const { c, k } = a
      const CY = 210
      const shapes = [
        [90, 3, '삼각형', 0],
        [240, 4, '사각형', PI / 4],
        [390, 5, '오각형', 0],
        [540, 6, '육각형', 0],
      ]
      a.text('빨간 곧은 선 = 변,  분홍 점 = 꼭짓점', 400, 60, { size: 26, weight: 800, align: 'center', alpha: k(0.6, 1.2) })
      shapes.forEach(([x, n, name, rot], i) => {
        const pts = ngon(x, CY, n === 4 ? 66 : 64, n, rot)
        const al = k(0.1 + i * 0.2, 0.5 + i * 0.2)
        a.fillPoly(pts, c.math, 0.15 * al)
        a.poly(closed(pts), { color: c.ink, width: 3, alpha: al })
        a.text(name, x, 315, { size: 26, weight: 800, align: 'center', alpha: al })
        const t0 = 3.6 + i * 0.8
        if (i === 0) {
          a.line(pts[1][0], pts[1][1], pts[2][0], pts[2][1], { color: c.red, width: 6, alpha: k(1, 1.5) })
          a.dot(pts[0][0], pts[0][1], { r: 9, color: c.marker, alpha: k(1.5, 2) })
        }
        pts.forEach(([px, py], j) => a.dot(px, py, { r: 8, color: c.marker, alpha: k(t0 + j * 0.08, t0 + 0.3 + j * 0.08) }))
        a.text(`변 ${n}`, x, 362, { size: 24, weight: 800, align: 'center', color: c.red, alpha: k(t0 + 0.4, t0 + 0.7) })
        a.text(`꼭짓점 ${n}`, x, 402, { size: 24, weight: 800, align: 'center', color: c.marker, alpha: k(t0 + 0.4, t0 + 0.7) })
      })
      a.box(690 - 62, CY - 62, 124, 124, { fill: c.math, alpha: 0.15 * k(0.9, 1.3), r: 62 })
      a.ring(690, CY, 62, { color: c.ink, width: 3, alpha: k(0.9, 1.3) })
      a.text('원', 690, 315, { size: 26, weight: 800, align: 'center', alpha: k(0.9, 1.3) })
      a.text('변 없음', 690, 362, { size: 24, weight: 800, align: 'center', color: c.red, alpha: k(7, 7.4) })
      a.text('꼭짓점 없음', 690, 402, { size: 24, weight: 800, align: 'center', color: c.marker, alpha: k(7.3, 7.7) })
    },
  }

  S['e2-length'] = {
    len: 10,
    steps: [
      [0, '100 cm를 이으면 <b>1 m</b>예요. 1 m = 100 cm'],
      [3.5, '1 m보다 25 cm 더 긴 길이를 재요.'],
      [6.5, '1 m 25 cm = 100 cm + 25 cm = <b>125 cm</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const X = 60
      const P = 5
      const w1 = 100 * P * k(0.3, 2.2)
      if (w1 > 1) a.box(X, 190, w1, 50, { fill: c.math, alpha: 0.6, r: 0 })
      const w2 = 25 * P * k(3.6, 5)
      if (w2 > 1) a.box(X + 100 * P, 190, w2, 50, { fill: c.amber, alpha: 0.7, r: 0 })
      a.box(X, 190, 125 * P, 50, { stroke: c.ink, width: 2, r: 0, alpha: k(3.6, 4) })
      for (let cm = 0; cm <= 120; cm += 10) {
        const x = X + cm * P
        const show = cm <= 100 ? k(0, 0.5) : k(3.6, 4.2)
        a.line(x, 240, x, cm % 50 === 0 ? 262 : 252, { color: c.ink, width: 2, alpha: show })
      }
      a.line(X + 125 * P, 240, X + 125 * P, 262, { color: c.ink, width: 2, alpha: k(4.6, 5) })
      a.text('0', X, 285, { size: 22, weight: 800, align: 'center', alpha: k(0, 0.5) })
      a.text('50', X + 50 * P, 285, { size: 22, weight: 800, align: 'center', alpha: k(0, 0.5) })
      a.text('100', X + 100 * P, 285, { size: 22, weight: 800, align: 'center', alpha: k(1.8, 2.2) })
      a.text('125', X + 125 * P, 285, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(4.6, 5) })
      // 위 괄호
      const b1 = k(2, 2.6)
      a.line(X, 160, X + 100 * P, 160, { color: c.math, width: 3, alpha: b1 })
      a.line(X, 150, X, 170, { color: c.math, width: 3, alpha: b1 })
      a.line(X + 100 * P, 150, X + 100 * P, 170, { color: c.math, width: 3, alpha: b1 })
      a.text('1 m = 100 cm', X + 50 * P, 128, { size: 28, weight: 900, align: 'center', color: c.math, alpha: b1 })
      const b2 = k(5, 5.5)
      a.line(X + 100 * P + 4, 160, X + 125 * P, 160, { color: c.amber, width: 3, alpha: b2 })
      a.line(X + 125 * P, 150, X + 125 * P, 170, { color: c.amber, width: 3, alpha: b2 })
      a.text('25 cm', X + 112.5 * P, 128, { size: 28, weight: 900, align: 'center', color: c.amber, alpha: b2 })
      a.text('1 m 25 cm = 100 cm + 25 cm', 400, 360, { size: 32, weight: 800, align: 'center', alpha: k(6.5, 7) })
      a.text('= 125 cm', 400, 430, { size: 44, weight: 900, align: 'center', color: c.math, alpha: k(7.2, 7.7) })
    },
  }

  S['e2-times'] = {
    len: 10,
    steps: [
      [0, '사과가 <b>4개씩 5묶음</b> 있어요.'],
      [3, '4를 5번 더하면 4 + 4 + 4 + 4 + 4 = 20'],
      [6, '4씩 5묶음 = <b>4의 5배</b> = <b>4 × 5 = 20</b>'],
    ],
    draw(a) {
      const { c, k } = a
      for (let i = 0; i < 5; i++) {
        const x = 40 + i * 148
        const al = k(0.2 + i * 0.4, 0.6 + i * 0.4)
        a.box(x, 70, 128, 130, { stroke: c.math, width: 3, alpha: al })
        ;[
          [40, 105],
          [88, 105],
          [40, 165],
          [88, 165],
        ].forEach(([dx, dy]) => a.dot(x + dx, dy, { r: 18, color: c.red, alpha: 0.85 * al }))
        a.text('4', x + 64, 232, { size: 28, weight: 900, align: 'center', color: c.math, alpha: al })
      }
      a.text('4 + 4 + 4 + 4 + 4 = 20', 400, 300, { size: 36, weight: 900, align: 'center', alpha: k(3, 3.6) })
      a.text('4씩 5묶음 = 4의 5배', 400, 370, { size: 30, weight: 800, align: 'center', color: c.sub, alpha: k(6, 6.5) })
      a.text('4 × 5 = 20', 400, 438, { size: 46, weight: 900, align: 'center', color: c.math, alpha: k(6.6, 7.2) })
    },
  }

  S['e2-time'] = {
    len: 11,
    steps: [
      [0, '긴바늘이 가리키는 숫자 한 칸마다 <b>5분</b>씩 커져요.'],
      [3.5, '긴바늘 8 → 40분, 짧은바늘 2와 3 사이 → 2시'],
      [7, '<b>2시 40분</b>이에요. 1시간 = 60분, 하루 = 24시간'],
    ],
    draw(a) {
      const { c, k } = a
      const CX = 245
      const CY = 250
      const m = 40 * k(3.6, 6.2)
      clock(a, CX, CY, 165, 2, m, { num: 24 })
      for (let n = 1; n <= 11; n++) {
        const an = (n / 12) * PI * 2 - PI / 2
        a.text(n * 5, CX + 195 * Math.cos(an), CY + 195 * Math.sin(an), {
          size: 22,
          weight: 800,
          align: 'center',
          color: c.math,
          alpha: k(0.3 + n * 0.2, 0.6 + n * 0.2),
        })
      }
      a.text('긴바늘 8 → 40분', 480, 110, { size: 28, weight: 800, color: c.math, alpha: k(5, 5.5) })
      a.text('짧은바늘 2와 3 사이 → 2시', 480, 165, { size: 24, weight: 800, alpha: k(5.6, 6.1) })
      a.text('2시 40분', 480, 245, { size: 50, weight: 900, alpha: k(7, 7.6) })
      a.text('1시간 = 60분', 480, 335, { size: 26, weight: 800, color: c.sub, alpha: k(7.8, 8.2) })
      a.text('하루 = 24시간', 480, 385, { size: 26, weight: 800, color: c.sub, alpha: k(8.2, 8.6) })
      a.text('1주일 = 7일', 480, 435, { size: 26, weight: 800, color: c.sub, alpha: k(8.6, 9) })
    },
  }

  S['e2-graph'] = {
    len: 12,
    steps: [
      [0, '친구 9명이 좋아하는 과일을 조사했어요.'],
      [3.5, '종류별로 세어 <b>표</b>로 나타내요.'],
      [7, '합계 = 4 + 3 + 2 = <b>9명</b>'],
      [9, '○로 <b>그래프</b>를 그리면 가장 많은 것이 한눈에 보여요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const data = ['사과', '귤', '포도', '사과', '귤', '사과', '포도', '귤', '사과']
      const kinds = ['사과', '귤', '포도']
      const cnt = { 사과: 0, 귤: 0, 포도: 0 }
      data.forEach((d, i) => {
        const tc = 3.7 + i * 0.32
        const counted = t >= tc
        if (counted) cnt[d]++
        const al = k(0.1 + i * 0.15, 0.4 + i * 0.15) * (counted ? 0.4 : 1)
        const x = 26 + i * 84
        a.box(x, 50, 76, 50, { fill: c.paper2, stroke: c.ink, width: 2, alpha: al })
        a.text(d, x + 38, 75, { size: 24, weight: 800, align: 'center', alpha: al })
      })
      // 표
      const tal = k(3.5, 4)
      const head = ['과일', '사과', '귤', '포도', '합계']
      head.forEach((h, j) => {
        const x = 100 + j * 120
        a.box(x, 160, 120, 52, { fill: c.paper2, stroke: c.ink, width: 2, r: 0, alpha: tal })
        a.box(x, 212, 120, 52, { stroke: c.ink, width: 2, r: 0, alpha: tal })
        a.text(h, x + 60, 186, { size: 24, weight: 800, align: 'center', alpha: tal })
      })
      a.text('학생 수', 160, 238, { size: 24, weight: 800, align: 'center', alpha: tal })
      kinds.forEach((f, j) =>
        a.text(cnt[f], 100 + (j + 1) * 120 + 60, 238, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(3.7, 4) }),
      )
      a.text('9', 100 + 4 * 120 + 60, 238, { size: 26, weight: 900, align: 'center', color: c.marker, alpha: k(7, 7.4) })
      a.text('합계 4 + 3 + 2 = 9', 600, 430, { size: 28, weight: 900, align: 'center', color: c.marker, alpha: k(7.2, 7.7) })
      // ○ 그래프
      const g = k(9, 9.4)
      kinds.forEach((f, r) => {
        const y = 320 + r * 52
        a.text(f, 100, y, { size: 24, weight: 800, alpha: g })
        const n = [4, 3, 2][r]
        for (let j = 0; j < n; j++) a.ring(200 + j * 50, y, 18, { color: c.math, width: 3, alpha: k(9.2 + j * 0.2, 9.5 + j * 0.2) })
      })
      a.text('가장 많아요', 390, 320, { size: 24, weight: 800, color: c.red, alpha: k(10.2, 10.6) })
    },
  }

  // ───────── 초3 ─────────
  S['e3-addsub'] = {
    len: 11,
    steps: [
      [0, '일의 자리부터: 8 + 5 = 13 → 3을 쓰고 1을 <b>받아올려요</b>.'],
      [3.5, '십의 자리 1 + 6 + 7 = 14, 백의 자리 1 + 5 + 2 = 8 → <b>843</b>'],
      [7, '모자라면 윗자리에서 10을 <b>받아내려요</b>. 724 − 358 = <b>366</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const L = [120, 172, 224]
      let al = k(0.1, 0.6)
      ;['5', '6', '8'].forEach((d, i) => mono(a, d, L[i], 160, { alpha: al }))
      ;['2', '7', '5'].forEach((d, i) => mono(a, d, L[i], 225, { alpha: al }))
      mono(a, '+', 66, 225, { alpha: al })
      a.line(46, 262, 250, 262, { width: 3, alpha: al })
      mono(a, '3', L[2], 315, { color: c.math, alpha: k(1.6, 2.1) })
      mono(a, '1', L[1], 100, { size: 28, color: c.amber, alpha: k(2, 2.5) })
      mono(a, '4', L[1], 315, { color: c.math, alpha: k(3.8, 4.3) })
      mono(a, '1', L[0], 100, { size: 28, color: c.amber, alpha: k(4.2, 4.7) })
      mono(a, '8', L[0], 315, { color: c.math, alpha: k(5.4, 5.9) })
      a.text('8 + 5 = 13', 150, 380, { size: 24, weight: 800, align: 'center', alpha: k(1.6, 2.1) })
      a.text('1 + 6 + 7 = 14', 150, 420, { size: 24, weight: 800, align: 'center', alpha: k(3.8, 4.3) })
      a.text('1 + 5 + 2 = 8', 150, 460, { size: 24, weight: 800, align: 'center', alpha: k(5.4, 5.9) })
      a.line(400, 60, 400, 470, { color: c.rule, width: 2, alpha: k(7, 7.4) })
      // 뺄셈 724 − 358
      const R = [520, 574, 628]
      al = k(7, 7.4)
      ;['7', '2', '4'].forEach((d, i) => mono(a, d, R[i], 160, { alpha: al }))
      ;['3', '5', '8'].forEach((d, i) => mono(a, d, R[i], 225, { alpha: al }))
      mono(a, '−', 466, 225, { alpha: al })
      a.line(446, 262, 654, 262, { width: 3, alpha: al })
      const p = k(7.5, 8.3)
      ;[0, 1, 2].forEach((i) => a.strike(R[i] - 15, 160, 30, p))
      ;['6', '11', '14'].forEach((d, i) => mono(a, d, R[i], 100, { size: 28, color: c.amber, alpha: k(7.9 + i * 0.15, 8.3 + i * 0.15) }))
      mono(a, '6', R[2], 315, { color: c.math, alpha: k(8.6, 9) })
      mono(a, '6', R[1], 315, { color: c.math, alpha: k(9.1, 9.5) })
      mono(a, '3', R[0], 315, { color: c.math, alpha: k(9.6, 10) })
      a.text('14 − 8 = 6', 560, 380, { size: 24, weight: 800, align: 'center', alpha: k(8.6, 9) })
      a.text('11 − 5 = 6', 560, 420, { size: 24, weight: 800, align: 'center', alpha: k(9.1, 9.5) })
      a.text('6 − 3 = 3', 560, 460, { size: 24, weight: 800, align: 'center', alpha: k(9.6, 10) })
    },
  }

  S['e3-div'] = {
    len: 11,
    steps: [
      [0, '사탕 14개를 4개씩 묶어 덜어 내요.'],
      [3.5, '4개씩 <b>3묶음</b>이 되고 <b>2개</b>가 남아요.'],
      [7, '14 ÷ 4 = 3 … 2. 나머지 2는 나누는 수 4보다 <b>작아요</b>.'],
    ],
    draw(a) {
      const { c, k } = a
      const x = (i) => 88 + i * 48
      for (let i = 0; i < 14; i++) {
        const col = i >= 12 ? c.amber : c.math
        a.dot(x(i), 160, { r: 16, color: col, alpha: k(0.1 + i * 0.12, 0.4 + i * 0.12) })
      }
      for (let g = 0; g < 3; g++) {
        const al = k(3.6 + g * 0.7, 4 + g * 0.7)
        a.box(x(g * 4) - 22, 128, 3 * 48 + 44, 64, { stroke: c.math, width: 3, alpha: al })
        a.text(`${g + 1}묶음`, x(g * 4) + 72, 225, { size: 24, weight: 800, align: 'center', color: c.math, alpha: al })
      }
      const lal = k(5.8, 6.3)
      a.ring(x(12), 160, 24, { color: c.red, width: 3, alpha: lal })
      a.ring(x(13), 160, 24, { color: c.red, width: 3, alpha: lal })
      a.text('남음', (x(12) + x(13)) / 2, 225, { size: 24, weight: 800, align: 'center', color: c.red, alpha: lal })
      a.text('4개씩 3묶음, 남은 것 2개', 400, 300, { size: 28, weight: 800, align: 'center', alpha: k(6.3, 6.8) })
      a.text('14 ÷ 4 = 3 … 2', 400, 370, { size: 46, weight: 900, align: 'center', color: c.math, alpha: k(7, 7.6) })
      a.text('나머지 2 < 나누는 수 4 · 확인 4 × 3 + 2 = 14', 400, 440, {
        size: 26,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(7.8, 8.4),
      })
    },
  }

  S['e3-mul'] = {
    len: 11,
    steps: [
      [0, '34씩 5줄: 한 줄에 십 모형 3개, 일 모형 4개'],
      [3.5, '자리별로 곱해요. 30 × 5 = 150, 4 × 5 = 20'],
      [7, '두 곱을 더해요. <b>34 × 5 = 170</b>'],
    ],
    draw(a) {
      const { c, k } = a
      for (let i = 0; i < 5; i++) {
        const y = 70 + i * 46
        const al = k(0.2 + i * 0.4, 0.6 + i * 0.4)
        for (let j = 0; j < 3; j++) rodH(a, 50 + j * 112, y, 100, 26, c.math, al)
        for (let j = 0; j < 4; j++) unit(a, 400 + j * 34, y, 26, c.amber, al)
      }
      a.text('34 × 5', 670, 160, { size: 42, weight: 900, align: 'center', alpha: k(1.5, 2) })
      a.text('한 줄 = 34', 670, 220, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(1.8, 2.3) })
      const b1 = k(3.6, 4.1)
      a.box(40, 60, 344, 230, { stroke: c.math, width: 3, dash: [8, 6], alpha: b1 })
      a.text('30 × 5 = 150', 212, 322, { size: 28, weight: 900, align: 'center', color: c.math, alpha: b1 })
      const b2 = k(4.8, 5.3)
      a.box(392, 60, 144, 230, { stroke: c.amber, width: 3, dash: [8, 6], alpha: b2 })
      a.text('4 × 5 = 20', 464, 322, { size: 28, weight: 900, align: 'center', color: c.amber, alpha: b2 })
      a.text('150 + 20 = 170', 400, 410, { size: 44, weight: 900, align: 'center', alpha: k(7, 7.6) })
    },
  }

  S['e3-plane'] = {
    len: 10,
    steps: [
      [0, '<b>선분</b>은 두 점을 곧게 이은 선이에요.'],
      [3, '<b>반직선</b>은 한쪽, <b>직선</b>은 양쪽으로 끝없이 늘인 선이에요.'],
      [6.5, '직각 표시: 직각삼각형 1개, 직사각형 · 정사각형 4개'],
    ],
    draw(a) {
      const { c, k } = a
      // 선분
      let al = k(0.2, 0.8)
      a.text('선분', 40, 70, { size: 26, weight: 800, alpha: al })
      a.line(200, 70, 200 + 320 * k(0.5, 1.6), 70, { color: c.math, width: 4, alpha: al })
      a.dot(200, 70, { r: 7, alpha: al })
      a.dot(520, 70, { r: 7, alpha: k(1.4, 1.7) })
      a.text('ㄱ', 200, 40, { size: 24, weight: 800, align: 'center', alpha: al })
      a.text('ㄴ', 520, 40, { size: 24, weight: 800, align: 'center', alpha: k(1.4, 1.7) })
      a.text('끝 2개', 660, 70, { size: 24, weight: 800, color: c.sub, alpha: k(1.8, 2.2) })
      // 반직선
      al = k(3, 3.5)
      a.text('반직선', 40, 150, { size: 26, weight: 800, alpha: al })
      a.arrow(200, 150, 200 + 400 * k(3.2, 4.2), 150, { color: c.amber, width: 4, head: 14, p: 1, alpha: al })
      a.dot(200, 150, { r: 7, alpha: al })
      a.dot(400, 150, { r: 7, alpha: al })
      a.text('ㄱ', 200, 120, { size: 24, weight: 800, align: 'center', alpha: al })
      a.text('ㄴ', 400, 120, { size: 24, weight: 800, align: 'center', alpha: al })
      a.text('끝 1개', 660, 150, { size: 24, weight: 800, color: c.sub, alpha: k(4.2, 4.6) })
      // 직선
      al = k(4.4, 4.9)
      const sp = 240 * k(4.6, 5.6)
      a.text('직선', 40, 230, { size: 26, weight: 800, alpha: al })
      a.arrow(400, 230, 400 - sp, 230, { color: c.green, width: 4, head: 14, alpha: al })
      a.arrow(400, 230, 400 + sp, 230, { color: c.green, width: 4, head: 14, alpha: al })
      a.dot(280, 230, { r: 7, alpha: al })
      a.dot(520, 230, { r: 7, alpha: al })
      a.text('ㄱ', 280, 200, { size: 24, weight: 800, align: 'center', alpha: al })
      a.text('ㄴ', 520, 200, { size: 24, weight: 800, align: 'center', alpha: al })
      a.text('끝 없음', 660, 230, { size: 24, weight: 800, color: c.sub, alpha: k(5.6, 6) })
      a.line(30, 270, 770, 270, { color: c.rule, width: 2, alpha: k(6.5, 6.9) })
      // 도형
      al = k(6.5, 7.1)
      const tri = [
        [70, 430],
        [230, 430],
        [70, 300],
      ]
      const rect = [
        [300, 310],
        [520, 310],
        [520, 430],
        [300, 430],
      ]
      const sq = [
        [590, 300],
        [720, 300],
        [720, 430],
        [590, 430],
      ]
      a.fillPoly(tri, c.amber, 0.25 * al)
      a.fillPoly(rect, c.math, 0.2 * al)
      a.fillPoly(sq, c.green, 0.2 * al)
      ;[tri, rect, sq].forEach((p) => a.poly(closed(p), { color: c.ink, width: 3, alpha: al }))
      const ra = k(7.3, 7.9)
      const mark = (x, y, dx, dy) =>
        a.poly(
          [
            [x + dx * 16, y],
            [x + dx * 16, y + dy * 16],
            [x, y + dy * 16],
          ],
          { color: c.red, width: 2, alpha: ra },
        )
      mark(70, 430, 1, -1)
      mark(300, 310, 1, 1)
      mark(520, 310, -1, 1)
      mark(520, 430, -1, -1)
      mark(300, 430, 1, -1)
      mark(590, 300, 1, 1)
      mark(720, 300, -1, 1)
      mark(720, 430, -1, -1)
      mark(590, 430, 1, -1)
      // 정사각형 네 변 같음 표시
      const eq = k(8.2, 8.6)
      a.line(655, 292, 655, 308, { color: c.ink, width: 3, alpha: eq })
      a.line(655, 422, 655, 438, { color: c.ink, width: 3, alpha: eq })
      a.line(582, 365, 598, 365, { color: c.ink, width: 3, alpha: eq })
      a.line(712, 365, 728, 365, { color: c.ink, width: 3, alpha: eq })
      a.text('직각삼각형', 150, 462, { size: 22, weight: 800, align: 'center', alpha: al })
      a.text('직사각형', 410, 462, { size: 22, weight: 800, align: 'center', alpha: al })
      a.text('정사각형', 655, 462, { size: 22, weight: 800, align: 'center', alpha: al })
    },
  }

  S['e3-lentime'] = {
    len: 11,
    steps: [
      [0, '1 cm를 똑같이 10칸으로 나눈 한 칸이 <b>1 mm</b>예요.'],
      [3.5, '3 cm 6 mm = 30 mm + 6 mm = <b>36 mm</b>'],
      [7, '시간은 <b>60</b>이 되면 윗단위로 올려요. 70분 = 1시간 10분'],
    ],
    draw(a) {
      const { c, k } = a
      const X = 80
      const P = 100
      a.text('1 cm = 10칸 → 한 칸 1 mm', 260, 56, { size: 26, weight: 800, align: 'center', color: c.marker, alpha: k(0.8, 1.3) })
      const tp = k(3.6, 5)
      if (tp > 0) a.box(X, 92, 360 * tp, 34, { fill: c.amber, alpha: 0.75, r: 0 })
      a.box(X - 10, 140, 620, 72, { fill: c.paper2, stroke: c.sub, width: 2, r: 4 })
      a.hl(X, 140, P, 34, k(0.5, 1.5), c.hl)
      for (let mm = 0; mm <= 60; mm++) {
        const x = X + mm * 10
        const L = mm % 10 === 0 ? 32 : mm % 5 === 0 ? 22 : 12
        a.line(x, 140, x, 140 + L, { color: c.ink, width: mm % 10 === 0 ? 2.5 : 1.5 })
      }
      for (let cm = 0; cm <= 6; cm++) a.text(cm, X + cm * P, 194, { size: 22, weight: 800, align: 'center' })
      a.text('3 cm 6 mm = 30 mm + 6 mm = 36 mm', 400, 260, { size: 30, weight: 900, align: 'center', color: c.amber, alpha: k(5, 5.6) })
      const ua = k(7, 7.5)
      a.text('1 km = 1000 m', 140, 330, { size: 26, weight: 800, align: 'center', alpha: ua })
      a.text('1분 = 60초', 400, 330, { size: 26, weight: 800, align: 'center', alpha: ua })
      a.text('1시간 = 60분', 660, 330, { size: 26, weight: 800, align: 'center', alpha: ua })
      a.text('40분 + 30분 = 70분 = 1시간 10분', 400, 410, { size: 30, weight: 900, align: 'center', color: c.math, alpha: k(7.8, 8.4) })
    },
  }

  S['e3-dec'] = {
    len: 10,
    steps: [
      [0, '1을 똑같이 10칸으로 나눈 한 칸이 <b>0.1</b>이에요.'],
      [3.5, '0.1이 7개면 <b>0.7</b>이에요.'],
      [6.5, '1과 0.3만큼은 <b>1.3</b>. 소수점 앞의 수가 더 큰 1.3이 더 커요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const X = 80
      const CW = 64
      const n = t < 3.5 ? (t > 0.8 ? 1 : 0) : Math.max(1, Math.round(7 * k(3.6, 5.4)))
      for (let i = 0; i < 10; i++) {
        a.box(X + i * CW, 80, CW, 60, { fill: i < n ? (t < 3.5 ? c.amber : c.math) : c.paper2, alpha: i < n ? 0.7 : 1, r: 0 })
        a.box(X + i * CW, 80, CW, 60, { stroke: c.ink, width: 2, r: 0 })
      }
      a.text('0', X, 165, { size: 24, weight: 800, align: 'center' })
      a.text('1', X + 10 * CW, 165, { size: 24, weight: 800, align: 'center' })
      a.text('0.1', X + CW / 2, 50, {
        size: 24,
        weight: 800,
        align: 'center',
        color: c.amber,
        alpha: t < 3.5 ? k(1, 1.4) : 1 - k(3.5, 3.9),
      })
      a.text('0.1이 7개 = 0.7', 400, 210, { size: 30, weight: 900, align: 'center', color: c.math, alpha: k(5.2, 5.7) })
      // 수직선 0~2
      const al = k(6.5, 7)
      const NX = (v) => X + v * 320
      a.line(NX(0), 330, NX(2), 330, { color: c.ink, width: 3, alpha: al })
      for (let i = 0; i <= 20; i++)
        a.line(NX(i / 10), 330, NX(i / 10), i % 10 === 0 ? 352 : 342, { color: c.ink, width: i % 10 === 0 ? 3 : 1.5, alpha: al })
      ;[0, 1, 2].forEach((v) => a.text(v, NX(v), 375, { size: 24, weight: 800, align: 'center', alpha: al }))
      a.dot(NX(0.7), 330, { r: 9, color: c.math, alpha: k(7, 7.4) })
      a.text('0.7', NX(0.7), 296, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(7, 7.4) })
      a.dot(NX(1.3), 330, { r: 9, color: c.amber, alpha: k(7.5, 7.9) })
      a.text('1.3', NX(1.3), 296, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(7.5, 7.9) })
      a.text('0.7 < 1.3  (소수점 앞의 수 0 < 1)', 400, 435, { size: 34, weight: 900, align: 'center', alpha: k(8.2, 8.7) })
    },
  }

  S['e3-circle'] = {
    len: 10,
    steps: [
      [0, '원의 한가운데 점이 <b>중심</b>이에요.'],
      [3, '중심과 원 위의 한 점을 이은 선분이 <b>반지름</b>. 길이가 모두 같아요.'],
      [6, '중심을 지나는 선분이 <b>지름</b>이에요. 지름 = 반지름 × 2'],
    ],
    draw(a) {
      const { c, k } = a
      const CX = 270
      const CY = 250
      const R = 190
      a.ring(CX, CY, R, { color: c.ink, width: 4, p: k(0, 1.4) })
      a.dot(CX, CY, { r: 8, color: c.red, alpha: k(1.2, 1.6) })
      a.text('중심', CX - 34, CY + 32, { size: 24, weight: 800, align: 'center', color: c.red, alpha: k(1.4, 1.8) })
      // 반지름 여러 개
      const angs = [-PI / 4, -PI / 2, (-3 * PI) / 4, (-7 * PI) / 8]
      angs.forEach((an, i) => {
        const p = k(3.2 + i * 0.5, 3.7 + i * 0.5)
        a.line(CX, CY, CX + R * p * Math.cos(an), CY + R * p * Math.sin(an), {
          color: c.math,
          width: i === 0 ? 5 : 3,
          alpha: i === 0 ? 1 : 0.6,
        })
      })
      a.text('5 cm', CX + 95 * Math.cos(-PI / 4) + 30, CY + 95 * Math.sin(-PI / 4) + 26, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.math,
        alpha: k(3.8, 4.2),
      })
      // 지름
      const d = k(6.2, 7.2)
      a.line(CX - R, CY, CX - R + 2 * R * d, CY, { color: c.amber, width: 5 })
      a.text('10 cm', CX + 110, CY + 30, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(7.2, 7.6) })
      a.text('중심: 한가운데 점', 510, 110, { size: 26, weight: 800, color: c.red, alpha: k(1.6, 2) })
      a.text('반지름 5 cm', 510, 190, { size: 30, weight: 900, color: c.math, alpha: k(4, 4.4) })
      a.text('지름 10 cm', 510, 270, { size: 30, weight: 900, color: c.amber, alpha: k(7.2, 7.6) })
      a.text('지름 = 반지름 × 2', 510, 370, { size: 30, weight: 900, alpha: k(7.8, 8.3) })
    },
  }

  S['e3-capwt'] = {
    len: 11,
    steps: [
      [0, '1 L 그릇 눈금 10칸: 한 칸이 <b>100 mL</b>, 1 L = 1000 mL'],
      [3.5, '2 L 600 mL = 2000 mL + 600 mL = <b>2600 mL</b>'],
      [7, '무게도 1000씩: <b>1 kg = 1000 g</b>, 1 t = 1000 kg'],
    ],
    draw(a) {
      const { c, k } = a
      const Y0 = 120
      const H = 260
      const cups = [
        [70, 10, k(0.3, 2)],
        [220, 10, k(1, 2.6)],
        [370, 6, k(3.6, 5)],
      ]
      cups.forEach(([x, full, p], i) => {
        const al = i < 2 ? 1 : k(3.4, 3.8)
        const h = (H * full * p) / 10
        if (h > 1) a.box(x + 3, Y0 + H - h, 104, h, { fill: c.math, alpha: 0.45 * al, r: 0 })
        a.poly(
          [
            [x, Y0],
            [x, Y0 + H],
            [x + 110, Y0 + H],
            [x + 110, Y0],
          ],
          { color: c.ink, width: 3, alpha: al },
        )
        for (let j = 1; j < 10; j++)
          a.line(x, Y0 + H - (H / 10) * j, x + (j === 5 ? 30 : 18), Y0 + H - (H / 10) * j, { color: c.ink, width: 2, alpha: al })
        a.text(i < 2 ? '1 L' : '600 mL', x + 55, 410, {
          size: 26,
          weight: 900,
          align: 'center',
          alpha: k(i < 2 ? 2 + i * 0.4 : 5, i < 2 ? 2.4 + i * 0.4 : 5.4),
        })
      })
      a.text('1 L = 1000 mL', 145, 70, { size: 28, weight: 900, align: 'center', color: c.math, alpha: k(2, 2.5) })
      a.text('2 L 600 mL', 520, 150, { size: 32, weight: 900, alpha: k(5, 5.4) })
      a.text('= 2000 mL + 600 mL', 520, 205, { size: 24, weight: 800, color: c.sub, alpha: k(5.4, 5.8) })
      a.text('= 2600 mL', 520, 258, { size: 36, weight: 900, color: c.math, alpha: k(5.8, 6.2) })
      a.text('1 kg = 1000 g', 520, 345, { size: 30, weight: 900, color: c.amber, alpha: k(7, 7.5) })
      a.text('1 t = 1000 kg', 520, 405, { size: 30, weight: 900, color: c.amber, alpha: k(7.6, 8.1) })
    },
  }

  S['e3-data'] = {
    len: 11,
    steps: [
      [0, '큰 그림 1개는 <b>10명</b>, 작은 그림 1개는 <b>1명</b>이에요.'],
      [3.5, '1반: 큰 그림 2개, 작은 그림 3개 → 20 + 3 = <b>23명</b>'],
      [7, '그림 개수가 아니라 <b>나타내는 수</b>로 비교해요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const la = k(0.1, 0.6)
      a.dot(70, 50, { r: 20, color: c.math, alpha: la })
      a.text('10명', 100, 50, { size: 26, weight: 800, alpha: la })
      a.dot(230, 50, { r: 10, color: c.math, alpha: la })
      a.text('1명', 250, 50, { size: 26, weight: 800, alpha: la })
      const rows = [
        ['1반', 2, 3],
        ['2반', 3, 1],
        ['3반', 1, 6],
      ]
      ;[95, 185, 275, 365].forEach((y) => a.line(40, y, 760, y, { color: c.rule, width: 2 }))
      a.line(130, 95, 130, 365, { color: c.rule, width: 2 })
      a.line(640, 95, 640, 365, { color: c.rule, width: 2 })
      rows.forEach(([n, big, small], r) => {
        const y = 140 + r * 90
        const al = k(0.5 + r * 0.6, 0.9 + r * 0.6)
        a.text(n, 85, y, { size: 26, weight: 800, align: 'center', alpha: al })
        let x = 165
        for (let i = 0; i < big; i++) {
          a.dot(x + 20, y, { r: 20, color: c.math, alpha: al })
          x += 50
        }
        for (let i = 0; i < small; i++) {
          a.dot(x + 10, y, { r: 10, color: c.math, alpha: al })
          x += 28
        }
        const v = big * 10 + small
        const va = r === 0 ? k(4, 4.5) : k(5.6 + (r - 1) * 0.5, 6 + (r - 1) * 0.5)
        a.text(`${v}명`, 700, y, { size: 28, weight: 900, align: 'center', color: c.marker, alpha: va })
      })
      if (t < 7) a.text('1반: 10 + 10 + 1 + 1 + 1 = 23', 400, 425, { size: 28, weight: 900, align: 'center', alpha: k(3.6, 4.1) })
      else
        a.text('3반은 그림 7개지만 16명, 2반은 4개지만 31명', 400, 425, {
          size: 26,
          weight: 900,
          align: 'center',
          color: c.red,
          alpha: k(7, 7.5),
        })
    },
  }
})()

// m2 초등 개념 장면 (초4~초6 수학): 수직선 · 모눈 · 도형 · 그래프로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  const closed = (pts) => pts.concat([pts[0]])
  // 타원 위의 점들 (a0~a1)
  function ell(cx, cy, rx, ry, a0 = 0, a1 = PI * 2, n = 48) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)])
    }
    return pts
  }
  // 부채꼴: 가운데 점 + 호 (a0~a1)
  function sector(cx, cy, r, a0, a1, n = 18) {
    const pts = [[cx, cy]]
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)])
    }
    return pts
  }
  // 꼭짓점 v에서 p1, p2 쪽 사이(작은 쪽) 각을 칠하고, 가운데 방향을 돌려준다
  function angleMark(a, v, p1, p2, r, col, al = 1) {
    const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0])
    const a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0])
    let d = a2 - a1
    while (d > PI) d -= 2 * PI
    while (d < -PI) d += 2 * PI
    a.fillPoly(sector(v[0], v[1], r, a1, a1 + d), col, 0.6 * al)
    return a1 + d / 2
  }
  // 숫자 상자 (hi: 강조 색)
  function nbox(a, s, x, y, w, h, o = {}) {
    const { c } = a
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.box(x - w / 2, y - h / 2, w, h, { fill: c.paper2, alpha: al, r: 8 })
    if (o.hi) a.box(x - w / 2, y - h / 2, w, h, { fill: o.hi, alpha: 0.45 * al, r: 8 })
    a.box(x - w / 2, y - h / 2, w, h, { stroke: o.hi || c.rule, width: o.hi ? 3 : 2, alpha: al, r: 8 })
    a.text(s, x, y, { size: o.size || 26, weight: 800, align: 'center', alpha: al, font: o.font, color: o.color })
  }
  // 아래 괄호 (끝이 위로)
  function under(a, x1, x2, y, o = {}) {
    a.poly(
      [
        [x1, y - 12],
        [x1, y],
        [x2, y],
        [x2, y - 12],
      ],
      { color: o.color || a.c.sub, width: 3, alpha: o.alpha ?? 1 },
    )
  }
  // 위 괄호 (끝이 아래로)
  function over(a, x1, x2, y, o = {}) {
    a.poly(
      [
        [x1, y + 12],
        [x1, y],
        [x2, y],
        [x2, y + 12],
      ],
      { color: o.color || a.c.sub, width: 3, alpha: o.alpha ?? 1 },
    )
  }
  // 한 글자씩 같은 간격으로 쓰기
  function monoRow(a, str, x0, y, cw, o = {}) {
    ;[...str].forEach((ch, i) => {
      if (ch !== ' ')
        a.text(ch, x0 + (i + 0.5) * cw, y, {
          size: o.size || 50,
          weight: 800,
          font: a.MONO,
          align: 'center',
          color: o.color,
          alpha: o.alpha ?? 1,
        })
    })
  }
  // 모눈
  function grid(a, x, y, cols, rows, u, al = 1) {
    const { c } = a
    for (let i = 0; i <= cols; i++) a.line(x + i * u, y, x + i * u, y + rows * u, { color: c.rule, width: 1, alpha: 0.8 * al })
    for (let j = 0; j <= rows; j++) a.line(x, y + j * u, x + cols * u, y + j * u, { color: c.rule, width: 1, alpha: 0.8 * al })
  }
  // 칸 칠한 막대 (n칸 중 k칸)
  function bar(a, x, y, w, h, n, k, col, al = 1) {
    const { c } = a
    for (let i = 0; i < n; i++) {
      a.box(x + (w / n) * i, y, w / n, h, { fill: i < k ? col : c.paper2, alpha: (i < k ? 0.75 : 1) * al, r: 0 })
      a.box(x + (w / n) * i, y, w / n, h, { stroke: c.ink, width: 2, r: 0, alpha: al })
    }
  }
  // 불투명하게 칠하기 (겹쳐 그릴 때 뒤가 비치지 않게)
  function solid(a, pts, col, f, al = 1) {
    a.fillPoly(pts, a.c.paper2, al)
    a.fillPoly(pts, col, f * al)
    a.poly(closed(pts), { color: a.c.ink, width: 1.5, alpha: al })
  }
  // 곡선 화살표 (x1 → x2, 위로 볼록)
  function hop(a, x1, x2, y, h, o = {}) {
    const pts = []
    for (let i = 0; i <= 20; i++) {
      const u = i / 20
      pts.push([x1 + (x2 - x1) * u, y - 4 * h * u * (1 - u)])
    }
    const p = o.p ?? 1
    if (p <= 0) return
    a.poly(pts, { color: o.color || a.c.sub, width: 3, p })
    if (p >= 0.98) a.arrow(pts[18][0], pts[18][1], pts[20][0], pts[20][1], { color: o.color || a.c.sub, width: 3, head: 10 })
  }
  // 변 가운데 같은 길이 표시
  function tick(a, p, q, o = {}) {
    const mx = (p[0] + q[0]) / 2
    const my = (p[1] + q[1]) / 2
    const L = Math.hypot(q[0] - p[0], q[1] - p[1])
    const nx = -(q[1] - p[1]) / L
    const ny = (q[0] - p[0]) / L
    a.line(mx - nx * 9, my - ny * 9, mx + nx * 9, my + ny * 9, { color: o.color || a.c.red, width: 3, alpha: o.alpha ?? 1 })
  }
  // 직각 표시 (꼭짓점 v, 두 방향 단위 벡터)
  function rightMark(a, v, d1, d2, s = 14, al = 1) {
    a.poly(
      [
        [v[0] + d1[0] * s, v[1] + d1[1] * s],
        [v[0] + d1[0] * s + d2[0] * s, v[1] + d1[1] * s + d2[1] * s],
        [v[0] + d2[0] * s, v[1] + d2[1] * s],
      ],
      { color: a.c.ink, width: 2, alpha: al },
    )
  }

  // ───────── 초4 ─────────
  S['e4-big'] = {
    len: 10,
    steps: [
      [0, '720503000을 오른쪽부터 <b>네 자리씩</b> 끊어요.'],
      [3.5, '끊은 자리에 오른쪽부터 차례로 <b>만, 억</b>을 붙여요.'],
      [6.5, '<b>7억 2050만 3000</b> → 칠억 이천오십만 삼천'],
    ],
    draw(a) {
      const { c, k } = a
      const groups = [['7'], ['2', '0', '5', '0'], ['3', '0', '0', '0']]
      const places = ['억', '천만', '백만', '십만', '만', '천', '백', '십', '일']
      const W = 60
      const xs = []
      const gx = []
      let x = 68
      groups.forEach((g) => {
        const st = x
        g.forEach((d, di) => {
          xs.push(x + W / 2)
          x += W + (di < g.length - 1 ? 6 : 0)
        })
        gx.push([st, x])
        x += 44
      })
      const ds = groups.flat()
      ds.forEach((d, i) => {
        nbox(a, d, xs[i], 230, 58, 70, { size: 40, font: a.MONO, alpha: k(0.2 + i * 0.1, 0.5 + i * 0.1) })
        a.text(places[i], xs[i], 300, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: k(1, 1.5) })
      })
      // 끊는 선: 오른쪽부터
      const cut2 = (gx[1][1] + gx[2][0]) / 2
      const cut1 = (gx[0][1] + gx[1][0]) / 2
      a.line(cut2, 180, cut2, 330, { color: c.red, width: 3, dash: [8, 6], alpha: k(1.6, 2) })
      a.line(cut1, 180, cut1, 330, { color: c.red, width: 3, dash: [8, 6], alpha: k(2.3, 2.7) })
      a.text('만', (gx[1][0] + gx[1][1]) / 2, 160, { size: 32, weight: 900, align: 'center', color: c.math, alpha: k(3.7, 4.1) })
      a.text('억', (gx[0][0] + gx[0][1]) / 2, 160, { size: 32, weight: 900, align: 'center', color: c.math, alpha: k(4.3, 4.7) })
      a.text('1만이 10000개 → 1억,  1억이 10000개 → 1조', 400, 80, {
        size: 24,
        weight: 700,
        align: 'center',
        color: c.sub,
        alpha: k(5, 5.4),
      })
      a.text('7억 2050만 3000', 400, 385, { size: 36, weight: 900, align: 'center', alpha: k(6.6, 7) })
      a.text('칠억 이천오십만 삼천', 400, 440, { size: 30, weight: 800, align: 'center', color: c.math, alpha: k(7.4, 7.8) })
    },
  }

  S['e4-angle'] = {
    len: 10.5,
    steps: [
      [0, '삼각형의 세 각에 색을 칠해요: 50°, 60°, 70°'],
      [3, '세 각을 한 점에 모으면 일직선 → 합은 <b>180°</b>'],
      [6.5, '사각형은 삼각형 2개로 나뉘어서 <b>360°</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const A = [40, 380]
      const B = [300, 380]
      const AC = (260 * Math.sin((60 * PI) / 180)) / Math.sin((70 * PI) / 180)
      const C = [40 + AC * Math.cos((50 * PI) / 180), 380 - AC * Math.sin((50 * PI) / 180)]
      const marks = [
        [A, B, C, c.amber, '50°'],
        [B, A, C, c.green, '60°'],
        [C, A, B, c.math, '70°'],
      ]
      marks.forEach(([v, p, q, col, lab], i) => {
        const al = k(1.2 + i * 0.4, 1.6 + i * 0.4)
        const mid = angleMark(a, v, p, q, 36, col, al)
        a.text(lab, v[0] + 64 * Math.cos(mid), v[1] + 64 * Math.sin(mid), { size: 22, weight: 800, align: 'center', alpha: al })
      })
      a.poly(closed([A, B, C]), { color: c.ink, width: 3, p: k(0.2, 1.2) })
      a.text('삼각형', 170, 410, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(1, 1.4) })
      // 세 각을 모은 반원
      const O = [450, 360]
      const parts = [
        [50, c.amber, '50°'],
        [70, c.math, '70°'],
        [60, c.green, '60°'],
      ]
      let st = PI
      parts.forEach(([deg, col, lab], i) => {
        const al = k(3.2 + i * 0.5, 3.6 + i * 0.5)
        const en = st + (deg * PI) / 180
        a.fillPoly(sector(O[0], O[1], 120, st, en), col, 0.6 * al)
        a.line(O[0], O[1], O[0] + 120 * Math.cos(st), O[1] + 120 * Math.sin(st), { color: c.ink, width: 2, alpha: al })
        const m = (st + en) / 2
        a.text(lab, O[0] + 80 * Math.cos(m), O[1] + 80 * Math.sin(m), { size: 22, weight: 800, align: 'center', alpha: al })
        st = en
      })
      a.line(320, 360, 580, 360, { color: c.ink, width: 4, alpha: k(4.6, 5) })
      a.text('50° + 60° + 70° = 180°', 450, 410, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(4.8, 5.2) })
      // 사각형 = 삼각형 2개
      const al3 = k(6.6, 7.2)
      const Q = [
        [600, 380],
        [770, 380],
        [745, 215],
        [625, 250],
      ]
      a.fillPoly([Q[0], Q[1], Q[2]], c.amber, 0.4 * al3)
      a.fillPoly([Q[0], Q[2], Q[3]], c.green, 0.4 * al3)
      a.poly(closed(Q), { color: c.ink, width: 3, alpha: al3 })
      a.line(Q[0][0], Q[0][1], Q[2][0], Q[2][1], { color: c.red, width: 3, dash: [8, 6], alpha: k(7.4, 7.8) })
      a.text('180°', 708, 330, { size: 22, weight: 800, align: 'center', alpha: k(7.8, 8.2) })
      a.text('180°', 654, 280, { size: 22, weight: 800, align: 'center', alpha: k(7.8, 8.2) })
      a.text('180° × 2 = 360°', 685, 445, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(8.4, 8.8) })
    },
  }

  S['e4-muldiv'] = {
    len: 10.5,
    steps: [
      [0, '312 × 24는 24를 <b>20과 4</b>로 나눠 곱해요.'],
      [3.5, '312 × 20 = 6240, 312 × 4 = 1248'],
      [6.8, '두 부분을 더하면 6240 + 1248 = <b>7488</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const al = k(0.3, 1)
      a.box(100, 80, 420, 250, { fill: c.math, alpha: 0.3 * al, r: 0 })
      a.box(100, 330, 420, 50, { fill: c.amber, alpha: 0.45 * al, r: 0 })
      a.box(100, 80, 420, 300, { stroke: c.ink, width: 3, r: 0, alpha: al })
      a.line(100, 330, 520, 330, { color: c.ink, width: 3, dash: [8, 6], alpha: k(1.2, 1.8) })
      a.text('312', 310, 56, { size: 28, weight: 900, align: 'center', alpha: al })
      a.text('20', 72, 205, { size: 28, weight: 900, align: 'center', color: c.math, alpha: k(1.2, 1.8) })
      a.text('4', 72, 355, { size: 28, weight: 900, align: 'center', color: c.amber, alpha: k(1.2, 1.8) })
      a.text('312 × 20 = 6240', 310, 205, { size: 30, weight: 900, align: 'center', alpha: k(3.6, 4) })
      a.text('312 × 4 = 1248', 310, 355, { size: 24, weight: 900, align: 'center', alpha: k(4.2, 4.6) })
      // 세로셈
      const R = 740
      const mo = (s, y, o = {}) => a.text(s, R, y, { size: 32, weight: 800, font: a.MONO, align: 'right', ...o })
      mo('312', 100, { alpha: al })
      mo('24', 145, { alpha: al })
      a.text('×', 615, 145, { size: 32, weight: 800, align: 'center', alpha: al })
      a.line(600, 172, 748, 172, { color: c.ink, width: 3, alpha: al })
      mo('1248', 205, { alpha: k(4.2, 4.6), color: c.amber })
      mo('6240', 250, { alpha: k(3.6, 4), color: c.math })
      a.line(600, 277, 748, 277, { color: c.ink, width: 3, alpha: k(6.9, 7.2) })
      mo('7488', 312, { alpha: k(7, 7.5), color: c.green })
      a.text('6240 + 1248 = 7488', 310, 430, { size: 30, weight: 900, align: 'center', color: c.green, alpha: k(7.2, 7.6) })
    },
  }

  S['e4-bar'] = {
    len: 11,
    steps: [
      [0, '막대그래프: 눈금 한 칸이 <b>2명</b>이면 7칸은 14명'],
      [4, '꺾은선그래프: 점을 찍고 선분으로 이어요.'],
      [7.5, '선이 가장 많이 기운 10시 → 11시에 <b>4도</b> 올랐어요.'],
    ],
    draw(a) {
      const { c, k, lin } = a
      // 막대그래프
      for (let i = 0; i <= 8; i++) a.line(70, 400 - i * 40, 370, 400 - i * 40, { color: c.rule, width: 1 })
      for (let i = 0; i <= 8; i += 2) a.text(i * 2, 60, 400 - i * 40, { size: 22, weight: 700, align: 'right', color: c.sub })
      a.line(70, 80, 70, 400, { color: c.ink, width: 2 })
      a.line(70, 400, 370, 400, { color: c.ink, width: 2 })
      a.text('(명) 한 칸 = 2명', 70, 52, { size: 22, weight: 800, color: c.sub })
      const bars = [
        ['축구', 7],
        ['야구', 4],
        ['농구', 5],
        ['배구', 3],
      ]
      bars.forEach(([nm, n], i) => {
        const x = 115 + i * 72
        const h = n * 40 * k(0.3 + i * 0.3, 1.2 + i * 0.3)
        a.box(x - 22, 400 - h, 44, h, { fill: c.math, alpha: i === 0 ? 0.85 : 0.5, r: 0 })
        a.text(nm, x, 425, { size: 22, weight: 800, align: 'center' })
      })
      a.text('14명', 115, 100, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(2.4, 2.8) })
      // 꺾은선그래프
      const al = k(4, 4.4)
      const sy = (v) => 400 - v * (320 / 24)
      for (let v = 0; v <= 24; v += 4) {
        a.line(450, sy(v), 770, sy(v), { color: c.rule, width: 1, alpha: al })
        a.text(v, 440, sy(v), { size: 22, weight: 700, align: 'right', color: c.sub, alpha: al })
      }
      a.line(450, 80, 450, 400, { color: c.ink, width: 2, alpha: al })
      a.line(450, 400, 770, 400, { color: c.ink, width: 2, alpha: al })
      a.text('(도)', 450, 52, { size: 22, weight: 800, color: c.sub, alpha: al })
      const tx = [480, 550, 620, 690, 750]
      const tv = [12, 14, 18, 19, 21]
      const lab = ['9시', '10시', '11시', '12시', '1시']
      const pts = tx.map((x, i) => [x, sy(tv[i])])
      a.poly(pts, { color: c.math, width: 4, p: lin(4.6, 6.4) })
      pts.forEach((p, i) => {
        const pa = k(4.6 + i * 0.4, 4.9 + i * 0.4)
        a.dot(p[0], p[1], { r: 7, color: c.math, alpha: pa })
        a.text(lab[i], p[0], 425, { size: 22, weight: 800, align: 'center', alpha: al })
      })
      const hl = k(7.6, 8.2)
      a.line(pts[1][0], pts[1][1], pts[2][0], pts[2][1], { color: c.red, width: 7, alpha: hl })
      a.text('+4도', 600, 262, { size: 24, weight: 900, align: 'center', color: c.red, alpha: hl })
    },
  }

  S['e4-pattern'] = {
    len: 10,
    steps: [
      [0, '옆 수와의 차를 구하면 <b>4씩</b> 커져요.'],
      [3.5, '그래서 다음 수는 15 + 4 = <b>19</b>'],
      [6.5, '차가 일정하지 않으면 몇 배인지 봐요 → <b>3배씩</b>, 다음은 162'],
    ],
    draw(a) {
      const { c, k, t } = a
      const xs = [120, 260, 400, 540, 680]
      const r1 = [3, 7, 11, 15]
      xs.forEach((x, i) => {
        const v = i < 4 ? r1[i] : t > 4 ? 19 : '?'
        nbox(a, v, x, 160, 100, 64, {
          size: 34,
          font: a.MONO,
          alpha: k(0.2 + i * 0.15, 0.5 + i * 0.15),
          hi: i === 4 && t > 4 ? c.green : null,
        })
      })
      for (let i = 0; i < 4; i++) {
        const s0 = i < 3 ? 0.9 + i * 0.6 : 3.6
        hop(a, xs[i] + 22, xs[i + 1] - 22, 126, 26, { p: k(s0, s0 + 0.5), color: c.math })
        a.text('+4', (xs[i] + xs[i + 1]) / 2, 78, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(s0 + 0.3, s0 + 0.6) })
      }
      const r2 = [2, 6, 18, 54, 162]
      xs.forEach((x, i) => {
        nbox(a, r2[i], x, 370, 100, 64, {
          size: 34,
          font: a.MONO,
          alpha: k(6.6 + i * 0.15, 6.9 + i * 0.15) * (i === 4 ? k(9, 9.3) : 1),
          hi: i === 4 ? c.green : null,
        })
      })
      for (let i = 0; i < 4; i++) {
        const s0 = 7.3 + i * 0.4
        hop(a, xs[i] + 22, xs[i + 1] - 22, 336, 26, { p: k(s0, s0 + 0.4), color: c.amber })
        a.text('× 3', (xs[i] + xs[i + 1]) / 2, 288, {
          size: 24,
          weight: 900,
          align: 'center',
          color: c.amber,
          alpha: k(s0 + 0.2, s0 + 0.5),
        })
      }
    },
  }

  S['e4-decadd'] = {
    len: 10,
    steps: [
      [0, '2.7 + 1.85는 <b>소수점</b>을 세로로 맞춰 써요.'],
      [3.5, '빈자리에는 0이 있다고 봐요: 2.7 = 2.70'],
      [6.5, '같은 자리끼리 더하면 <b>4.55</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const X = { one: 330, pt: 372, ten: 414, hun: 474 }
      const d = (s, x, y, o = {}) => a.text(s, x, y, { size: 52, weight: 800, font: a.MONO, align: 'center', ...o })
      a.text('1', X.one, 88, { size: 22, weight: 800, align: 'center', color: c.sub })
      a.text('0.1', X.ten, 88, { size: 22, weight: 800, align: 'center', color: c.sub })
      a.text('0.01', X.hun, 88, { size: 22, weight: 800, align: 'center', color: c.sub })
      const al1 = k(0.2, 0.6)
      d('2', X.one, 160, { alpha: al1 })
      d('.', X.pt, 160, { alpha: al1 })
      d('7', X.ten, 160, { alpha: al1 })
      d('0', X.hun, 160, { alpha: k(3.7, 4.2), color: c.amber })
      const al2 = k(0.7, 1.1)
      d('+', 250, 235, { alpha: al2 })
      d('1', X.one, 235, { alpha: al2 })
      d('.', X.pt, 235, { alpha: al2 })
      d('8', X.ten, 235, { alpha: al2 })
      d('5', X.hun, 235, { alpha: al2 })
      a.line(X.pt, 125, X.pt, 370, { color: c.red, width: 3, dash: [8, 6], alpha: k(1.4, 2) })
      a.text('소수점', X.pt, 398, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(1.6, 2.1) })
      a.line(230, 280, 510, 280, { color: c.ink, width: 3, alpha: al2 })
      a.text('2.7 = 2.70', 570, 160, { size: 30, weight: 900, color: c.amber, alpha: k(4.2, 4.6) })
      d('5', X.hun, 335, { alpha: k(6.8, 7.2), color: c.green })
      d('5', X.ten, 335, { alpha: k(7.3, 7.7), color: c.green })
      a.text('1', X.one, 120, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(7.5, 7.8) })
      d('.', X.pt, 335, { alpha: k(7.6, 8), color: c.green })
      d('4', X.one, 335, { alpha: k(7.9, 8.3), color: c.green })
      a.text('7 + 8 = 15', 570, 225, { size: 22, weight: 800, color: c.sub, alpha: k(7.3, 7.7) })
      a.text('→ 1을 받아올려요', 570, 258, { size: 22, weight: 800, color: c.sub, alpha: k(7.3, 7.7) })
      a.text('2.7 + 1.85 = 4.55', 400, 448, { size: 32, weight: 900, align: 'center', color: c.green, alpha: k(8.4, 8.8) })
    },
  }

  S['e4-tri'] = {
    len: 11,
    steps: [
      [0, '각으로 나누기: 세 각이 모두 예각 · 한 각이 직각 · 한 각이 둔각'],
      [4, '변으로 나누기: 두 변이 같으면 <b>이등변삼각형</b>, 세 변이 같으면 <b>정삼각형</b>'],
      [7.5, '이등변삼각형은 두 각이, 정삼각형은 세 각(60°)이 모두 같아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const tris = [
        [
          [
            [70, 200],
            [230, 200],
            [170, 62],
          ],
          '예각삼각형',
          150,
          c.green,
        ],
        [
          [
            [320, 200],
            [480, 200],
            [320, 70],
          ],
          '직각삼각형',
          400,
          c.math,
        ],
        [
          [
            [560, 200],
            [760, 200],
            [600, 165],
          ],
          '둔각삼각형',
          660,
          c.amber,
        ],
      ]
      tris.forEach(([pts, nm, cx, col], i) => {
        const al = k(0.3 + i * 0.8, 0.8 + i * 0.8)
        a.fillPoly(pts, col, 0.3 * al)
        a.poly(closed(pts), { color: c.ink, width: 3, alpha: al })
        a.text(nm, cx, 230, { size: 24, weight: 900, align: 'center', alpha: al })
      })
      rightMark(a, [320, 200], [1, 0], [0, -1], 16, k(1.1, 1.6))
      angleMark(a, [600, 165], [560, 200], [760, 200], 26, c.red, k(1.9, 2.4))
      // 이등변삼각형 · 정삼각형
      const I = [
        [140, 430],
        [340, 430],
        [240, 285],
      ]
      const E = [
        [480, 430],
        [660, 430],
        [570, 430 - 90 * Math.sqrt(3)],
      ]
      const ai = k(4.1, 4.7)
      const ae = k(4.8, 5.4)
      a.fillPoly(I, c.math, 0.2 * ai)
      a.poly(closed(I), { color: c.ink, width: 3, alpha: ai })
      a.text('이등변삼각형', 240, 460, { size: 24, weight: 900, align: 'center', alpha: ai })
      a.fillPoly(E, c.green, 0.2 * ae)
      a.poly(closed(E), { color: c.ink, width: 3, alpha: ae })
      a.text('정삼각형', 570, 460, { size: 24, weight: 900, align: 'center', alpha: ae })
      const tk = k(5.6, 6.2)
      tick(a, I[0], I[2], { alpha: tk })
      tick(a, I[1], I[2], { alpha: tk })
      tick(a, E[0], E[1], { alpha: tk })
      tick(a, E[1], E[2], { alpha: tk })
      tick(a, E[2], E[0], { alpha: tk })
      const am = k(7.6, 8.2)
      angleMark(a, I[0], I[1], I[2], 30, c.amber, am)
      angleMark(a, I[1], I[0], I[2], 30, c.amber, am)
      const g = [(E[0][0] + E[1][0] + E[2][0]) / 3, (E[0][1] + E[1][1] + E[2][1]) / 3]
      E.forEach((v) => {
        a.text('60°', v[0] + (g[0] - v[0]) * 0.5, v[1] + (g[1] - v[1]) * 0.5, {
          size: 22,
          weight: 900,
          align: 'center',
          color: c.green,
          alpha: k(8.4, 8.8),
        })
      })
    },
  }

  S['e4-quad'] = {
    len: 10,
    steps: [
      [0, '평행한 변이 한 쌍이라도 있으면 <b>사다리꼴</b>'],
      [3, '두 쌍이 평행하면 <b>평행사변형</b>, 네 변이 같으면 <b>마름모</b>'],
      [6.5, '네 각이 직각이면 직사각형, 네 변까지 같으면 <b>정사각형</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const A = c.amber
      const G = c.green
      const N = c.ink
      // [꼭짓점(왼아래부터 시계 반대), 변 색(아래 · 오른쪽 · 위 · 왼쪽), 이름, 규칙, 가운데 x, 나타나는 때]
      const shapes = [
        [
          [
            [25, 230],
            [155, 230],
            [125, 130],
            [60, 130],
          ],
          [A, N, A, N],
          '사다리꼴',
          ['평행 1쌍 이상'],
          90,
          0.3,
        ],
        [
          [
            [180, 230],
            [280, 230],
            [310, 130],
            [210, 130],
          ],
          [A, G, A, G],
          '평행사변형',
          ['평행 2쌍'],
          245,
          3.2,
        ],
        [
          [
            [333, 230],
            [423, 230],
            [468, 152],
            [378, 152],
          ],
          [A, G, A, G],
          '마름모',
          ['네 변 같음'],
          400,
          4,
        ],
        [
          [
            [495, 230],
            [615, 230],
            [615, 140],
            [495, 140],
          ],
          [A, G, A, G],
          '직사각형',
          ['네 각 직각'],
          555,
          6.6,
        ],
        [
          [
            [665, 230],
            [755, 230],
            [755, 140],
            [665, 140],
          ],
          [A, G, A, G],
          '정사각형',
          ['네 변 같음', '네 각 직각'],
          710,
          7.4,
        ],
      ]
      shapes.forEach(([pts0, cols, nm, rules, cx, s0], si) => {
        const pts = pts0.map(([x, y]) => [x, y - 45])
        const al = k(s0, s0 + 0.6)
        if (al <= 0) return
        a.fillPoly(pts, c.paper2, al)
        for (let i = 0; i < 4; i++) {
          const p = pts[i]
          const q = pts[(i + 1) % 4]
          a.line(p[0], p[1], q[0], q[1], { color: cols[i], width: cols[i] === N ? 3 : 5, alpha: al })
        }
        if (si === 2 || si === 4) for (let i = 0; i < 4; i++) tick(a, pts[i], pts[(i + 1) % 4], { alpha: al, color: c.red })
        if (si >= 3) {
          const [p0, p1, p2, p3] = pts
          rightMark(a, p0, [1, 0], [0, -1], 12, al)
          rightMark(a, p1, [-1, 0], [0, -1], 12, al)
          rightMark(a, p2, [-1, 0], [0, 1], 12, al)
          rightMark(a, p3, [1, 0], [0, 1], 12, al)
        }
        a.text(nm, cx, 225, { size: 24, weight: 900, align: 'center', alpha: al })
        rules.forEach((r, j) => a.text(r, cx, 265 + j * 32, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: al }))
      })
      a.text('정사각형은 직사각형이면서 마름모예요.', 400, 375, {
        size: 28,
        weight: 900,
        align: 'center',
        color: c.math,
        alpha: k(8.4, 8.8),
      })
      a.text('평행사변형 · 마름모 · 직사각형도 모두 사다리꼴이에요.', 400, 430, {
        size: 24,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(8.8, 9.2),
      })
    },
  }

  S['e4-move'] = {
    len: 10.5,
    steps: [
      [0, '<b>밀기</b>: 모양은 그대로이고 자리만 바뀌어요.'],
      [3, '<b>뒤집기</b>: 오른쪽으로 뒤집으면 왼쪽과 오른쪽이 바뀌어요.'],
      [6.5, '<b>돌리기</b>: 시계 방향으로 90° 돌리면 위쪽이 오른쪽으로 가요.'],
    ],
    draw(a) {
      const { c, k } = a
      const U = 40
      const L = [
        [0, 0],
        [1, 0],
        [1, 2],
        [2, 2],
        [2, 3],
        [0, 3],
      ]
      const at = (ox, oy) => L.map(([u, v]) => [ox + u * U, oy + v * U])
      const shape = (pts, dot, al, ghost) => {
        if (ghost) {
          a.poly(closed(pts), { color: c.sub, width: 2, dash: [6, 5], alpha: al })
          return
        }
        a.fillPoly(pts, c.math, 0.45 * al)
        a.poly(closed(pts), { color: c.ink, width: 3, alpha: al })
        a.dot(dot[0], dot[1], { r: 7, color: c.red, alpha: al })
      }
      // 밀기
      const t1 = k(0.2, 0.6)
      a.text('밀기', 145, 80, { size: 28, weight: 900, align: 'center', alpha: t1 })
      shape(at(40, 170), null, t1, true)
      const dx = 110 * k(0.8, 2.2)
      shape(at(40 + dx, 170), [40 + dx + 20, 190], t1)
      a.arrow(80, 145, 190, 145, { color: c.amber, width: 3, p: k(0.8, 2.2) })
      a.text('모양 그대로, 자리만', 145, 350, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2, 2.4) })
      // 뒤집기
      const t2 = k(3, 3.4)
      a.text('뒤집기', 400, 80, { size: 28, weight: 900, align: 'center', alpha: t2 })
      shape(at(300, 170), null, t2, true)
      a.line(400, 150, 400, 310, { color: c.red, width: 3, dash: [8, 6], alpha: t2 })
      const f = 1 - 2 * k(3.6, 5.2)
      const fl = at(300, 170).map(([x, y]) => [400 + (x - 400) * f, y])
      shape(fl, [400 + (320 - 400) * f, 190], t2)
      a.text('왼쪽 ↔ 오른쪽', 400, 350, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(5, 5.4) })
      // 돌리기
      const t3 = k(6.5, 6.9)
      a.text('돌리기', 655, 80, { size: 28, weight: 900, align: 'center', alpha: t3 })
      shape(at(550, 170), null, t3, true)
      const th = (PI / 2) * k(7, 8.6)
      const rot = ([u, v]) => {
        const x = (u - 1) * U
        const y = (v - 1.5) * U
        return [700 + x * Math.cos(th) - y * Math.sin(th), 230 + x * Math.sin(th) + y * Math.cos(th)]
      }
      shape(L.map(rot), rot([0.5, 0.5]), t3)
      const arc = ell(700, 230, 96, 96, (-130 * PI) / 180, (-45 * PI) / 180, 20)
      a.poly(arc, { color: c.amber, width: 3, alpha: t3 })
      a.arrow(arc[18][0], arc[18][1], arc[20][0], arc[20][1], { color: c.amber, width: 3, head: 10, alpha: t3 })
      a.text('위쪽 → 오른쪽', 655, 350, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(8.6, 9) })
      a.text('시계 방향 90° = 시계 반대 방향 270°', 400, 430, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(9, 9.4) })
    },
  }

  // ───────── 초5 ─────────
  S['e-gcdlcm'] = {
    len: 10,
    steps: [
      [0, '12의 약수와 18의 약수를 늘어놓아요.'],
      [3.5, '함께 있는 수(공약수) 1, 2, 3, 6 중 가장 큰 <b>6</b>이 최대공약수'],
      [6.5, '배수에서 처음 함께 나오는 <b>36</b>이 최소공배수'],
    ],
    draw(a) {
      const { c, k, t } = a
      const X0 = 230
      const rows = [
        ['12의 약수', [1, 2, 3, 4, 6, 12], 70],
        ['18의 약수', [1, 2, 3, 6, 9, 18], 140],
      ]
      const common = [1, 2, 3, 6]
      rows.forEach(([lab, ns, y], r) => {
        a.text(lab, 30, y, { size: 24, weight: 800, color: c.sub, alpha: k(0.2 + r * 1.2, 0.5 + r * 1.2) })
        ns.forEach((n, i) => {
          const s0 = 0.3 + r * 1.2 + i * 0.15
          nbox(a, n, X0 + i * 84, y, 66, 50, { alpha: k(s0, s0 + 0.3), hi: t > 3.6 && common.includes(n) ? c.green : null })
        })
      })
      a.text('공약수 1, 2, 3, 6 → 최대공약수 6', 400, 205, { size: 26, weight: 900, align: 'center', alpha: k(4.2, 4.6) })
      const xm = (v) => X0 + (v - 12) * 7
      const mrows = [
        ['12의 배수', [12, 24, 36, 48, 60, 72], 290],
        ['18의 배수', [18, 36, 54, 72], 360],
      ]
      mrows.forEach(([lab, ns, y], r) => {
        a.text(lab, 30, y, { size: 24, weight: 800, color: c.sub, alpha: k(6.5 + r * 0.7, 6.8 + r * 0.7) })
        ns.forEach((n, i) => {
          const s0 = 6.6 + r * 0.7 + i * 0.1
          const hi = t > 8.2 ? (n === 36 ? c.amber : n === 72 ? c.green : null) : null
          nbox(a, n, xm(n), y, 66, 50, { alpha: k(s0, s0 + 0.3), hi })
        })
      })
      a.text('공배수 36, 72, … 중 가장 작은 수 → 최소공배수 36', 400, 432, { size: 26, weight: 900, align: 'center', alpha: k(8.4, 8.8) })
    },
  }

  S['e-area'] = {
    len: 11,
    steps: [
      [0, '평행사변형의 한쪽 삼각형을 잘라 반대쪽에 붙여요.'],
      [3.5, '직사각형이 돼요. 넓이 = <b>밑변 × 높이</b> = 6 × 4 = 24'],
      [7, '같은 밑변 · 높이의 삼각형은 그 절반 → 6 × 4 ÷ 2 = <b>12</b>'],
    ],
    draw(a) {
      const { c, k } = a
      grid(a, 60, 186, 8, 4, 36)
      const dx = 216 * k(1, 3)
      const rest = [
        [132, 330],
        [276, 330],
        [348, 186],
        [132, 186],
      ]
      const tri = [
        [60 + dx, 330],
        [132 + dx, 186],
        [132 + dx, 330],
      ]
      a.fillPoly(rest, c.math, 0.45)
      a.poly(closed(rest), { color: c.ink, width: 3 })
      a.fillPoly(tri, c.amber, 0.6)
      a.poly(closed(tri), { color: c.ink, width: 3 })
      const l1 = k(3.6, 4)
      a.text('밑변 6', 240, 356, { size: 24, weight: 800, align: 'center', alpha: l1 })
      a.text('높이 4', 122, 258, { size: 24, weight: 800, align: 'right', alpha: l1 })
      a.text('6 × 4 = 24', 240, 420, { size: 30, weight: 900, align: 'center', color: c.math, alpha: k(4.2, 4.6) })
      // 삼각형
      const al = k(7, 7.5)
      grid(a, 440, 186, 8, 4, 36, al)
      const T = [
        [440, 330],
        [656, 330],
        [512, 186],
      ]
      a.fillPoly(T, c.green, 0.5 * al)
      a.poly(closed(T), { color: c.ink, width: 3, alpha: al })
      a.poly(
        closed([
          [656, 330],
          [728, 186],
          [512, 186],
        ]),
        { color: c.sub, width: 2, dash: [8, 6], alpha: k(7.6, 8) },
      )
      a.line(512, 186, 512, 330, { color: c.red, width: 3, dash: [6, 5], alpha: k(7.6, 8) })
      a.text('밑변 6', 548, 356, { size: 24, weight: 800, align: 'center', alpha: al })
      a.text('6 × 4 ÷ 2 = 12', 584, 420, { size: 30, weight: 900, align: 'center', color: c.green, alpha: k(8.2, 8.6) })
    },
  }

  S['e-average'] = {
    len: 10,
    steps: [
      [0, '다섯 명이 모은 붙임딱지: 6, 9, 4, 8, 3장'],
      [3.5, '많은 쪽에서 적은 쪽으로 옮겨 높이를 똑같이 맞춰요.'],
      [6.5, '모두 6이 돼요. 합 30 ÷ 5명 = <b>평균 6장</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      const vals = [6, 9, 4, 8, 3]
      const names = ['가', '나', '다', '라', '마']
      const CS = 34
      const BY = 400
      const p = k(3.7, 6)
      vals.forEach((v, i) => {
        const x = 90 + i * 120
        const ap = k(0.2 + i * 0.3, 0.5 + i * 0.3)
        for (let j = 0; j < Math.max(v, 6); j++) {
          let col = c.math
          let al = 1
          if (j >= 6) {
            col = c.amber
            al = 1 - p
          } else if (j >= v) {
            col = c.amber
            al = p
          }
          al *= ap
          if (al <= 0.01) continue
          a.box(x, BY - (j + 1) * CS, 80, CS, { fill: col, alpha: 0.7 * al, r: 0 })
          a.box(x, BY - (j + 1) * CS, 80, CS, { stroke: c.ink, width: 2, alpha: al, r: 0 })
        }
        a.text(names[i], x + 40, 430, { size: 24, weight: 800, align: 'center', alpha: ap })
        if (t < 3.7) a.text(v, x + 40, BY - v * CS - 18, { size: 24, weight: 900, align: 'center', alpha: ap })
        else if (t > 6) a.text(6, x + 40, BY - 6 * CS - 18, { size: 24, weight: 900, align: 'center', alpha: k(6, 6.4) })
      })
      const la = k(3.7, 4.2)
      a.line(70, BY - 6 * CS, 662, BY - 6 * CS, { color: c.red, width: 3, dash: [10, 6], alpha: la })
      a.text('평균 6', 672, BY - 6 * CS, { size: 26, weight: 900, color: c.red, alpha: la })
      a.text('(6 + 9 + 4 + 8 + 3) ÷ 5 = 30 ÷ 5 = 6', 400, 36, { size: 28, weight: 900, align: 'center', color: c.math, alpha: k(6.6, 7) })
    },
  }

  S['e-decmul'] = {
    len: 11,
    steps: [
      [0, '1을 100칸으로 나눈 모눈에 가로 0.3, 세로 0.7만큼 칠해요.'],
      [3.5, '겹친 칸은 100칸 중 21칸 → 0.3 × 0.7 = <b>0.21</b>'],
      [7, '나눗셈은 두 수의 소수점을 똑같이 옮겨요. 4.8 ÷ 0.6 = <b>8</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const GX = 90
      const GY = 60
      const CS = 30
      a.box(GX, GY, CS * 3, CS * 10, { fill: c.amber, alpha: 0.35 * k(0.4, 1.4), r: 0 })
      a.box(GX, GY, CS * 10, CS * 7, { fill: c.math, alpha: 0.3 * k(1.6, 2.6), r: 0 })
      a.box(GX, GY, CS * 3, CS * 7, { fill: c.green, alpha: 0.6 * k(3.6, 4.2), r: 0 })
      grid(a, GX, GY, 10, 10, CS)
      a.box(GX, GY, CS * 10, CS * 10, { stroke: c.ink, width: 2, r: 0 })
      a.text('0.3', GX + 45, GY + 325, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(0.4, 1) })
      a.text('0.7', 52, GY + 105, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(1.6, 2.2) })
      a.text('21칸', GX + 45, GY + 105, { size: 26, weight: 900, align: 'center', alpha: k(4, 4.4) })
      const X = 440
      a.text('0.3 × 0.7', X, 100, { size: 34, weight: 900, alpha: k(0.4, 1) })
      a.text('3 × 7 = 21', X, 150, { size: 28, weight: 800, alpha: k(3.6, 4) })
      a.text('소수점 아래 1 + 1 = 2자리', X, 195, { size: 24, weight: 800, color: c.sub, alpha: k(4.2, 4.6) })
      a.text('→ 0.21', X, 245, { size: 34, weight: 900, color: c.green, alpha: k(4.8, 5.2) })
      a.line(X, 285, 760, 285, { color: c.rule, width: 2, alpha: k(7, 7.3) })
      a.text('4.8 ÷ 0.6', X, 330, { size: 34, weight: 900, alpha: k(7.1, 7.5) })
      a.text('두 수 모두 10배 (소수점 한 칸씩)', X, 375, { size: 22, weight: 800, color: c.sub, alpha: k(7.8, 8.2) })
      a.text('48 ÷ 6 = 8', X, 420, { size: 34, weight: 900, color: c.green, alpha: k(8.6, 9) })
    },
  }

  S['e5-mixed'] = {
    len: 10,
    steps: [
      [0, '<b>( ) 안</b>을 가장 먼저: 3 + 5 = 8'],
      [3, '다음은 <b>곱셈</b>: 2 × 8 = 16'],
      [6, '마지막에 <b>뺄셈</b>: 30 − 16 = <b>14</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const CW = 30
      const X0 = 160
      monoRow(a, '30 − 2 × (3 + 5)', X0, 110, CW, { size: 46, alpha: k(0.1, 0.5) })
      const xs = (i) => X0 + i * CW
      const levels = [
        [9, 16, 165, '8', c.amber, 0.6],
        [5, 16, 245, '16', c.math, 3.3],
        [0, 16, 325, '14', c.green, 6.3],
      ]
      levels.forEach(([i0, i1, y, val, col, s0], n) => {
        const al = k(s0, s0 + 0.5)
        under(a, xs(i0) + 4, xs(i1) - 4, y - 25, { color: col, alpha: al })
        a.text(val, (xs(i0) + xs(i1)) / 2, y + 8, { size: 34, weight: 900, align: 'center', color: col, alpha: k(s0 + 0.5, s0 + 0.9) })
        const mx = xs(i0) - 26
        a.ring(mx, y + 8, 17, { color: col, width: 3, p: al })
        a.text(n + 1, mx, y + 8, { size: 24, weight: 900, align: 'center', color: col, alpha: al })
      })
      a.text('순서: ( ) → × ÷ → + −', 400, 430, { size: 30, weight: 900, align: 'center', alpha: k(8, 8.4) })
    },
  }

  S['e5-corr'] = {
    len: 10.5,
    steps: [
      [0, '삼각형이 하나씩 늘 때 변의 수를 세어요.'],
      [3.5, '짝을 지어 보면 변의 수는 삼각형 수의 <b>3배</b>예요.'],
      [7, '식으로 <b>□ × 3 = △</b>. □가 10이면 △는 30'],
    ],
    draw(a) {
      const { c, k } = a
      const x0s = [70, 210, 350, 490]
      x0s.forEach((x, i) => {
        const al = k(0.3 + i * 0.7, 0.7 + i * 0.7)
        const pts = [
          [x, 170],
          [x + 90, 170],
          [x + 45, 92],
        ]
        a.fillPoly(pts, c.math, 0.25 * al)
        a.poly(closed(pts), { color: c.ink, width: 3, alpha: al })
      })
      // 표
      const TX = 100
      const HW = 170
      const CWd = 90
      a.box(TX, 230, HW, 110, { fill: c.paper2, r: 0 })
      for (let r = 0; r < 2; r++) {
        for (let i = -1; i < 4; i++) {
          const x = i < 0 ? TX : TX + HW + i * CWd
          const w = i < 0 ? HW : CWd
          a.box(x, 230 + r * 55, w, 55, { stroke: c.rule, width: 2, r: 0 })
        }
      }
      a.text('□ 삼각형 수', TX + HW / 2, 257, { size: 22, weight: 800, align: 'center' })
      a.text('△ 변의 수', TX + HW / 2, 312, { size: 22, weight: 800, align: 'center' })
      for (let i = 0; i < 4; i++) {
        const al = k(0.5 + i * 0.7, 0.9 + i * 0.7)
        const cx = TX + HW + CWd / 2 + i * CWd
        a.text(i + 1, cx, 257, { size: 26, weight: 900, align: 'center', alpha: al })
        a.text((i + 1) * 3, cx, 312, { size: 26, weight: 900, align: 'center', color: c.math, alpha: al })
      }
      const ar = k(3.6, 4.2)
      a.arrow(672, 250, 672, 318, { color: c.amber, width: 3, p: ar })
      a.text('× 3', 690, 285, { size: 26, weight: 900, color: c.amber, alpha: ar })
      a.text('□ × 3 = △', 230, 420, { size: 38, weight: 900, align: 'center', color: c.math, alpha: k(7.1, 7.6) })
      a.text('□ = 10 → △ = 30', 570, 420, { size: 28, weight: 900, align: 'center', alpha: k(8, 8.5) })
    },
  }

  S['e5-round'] = {
    len: 11,
    steps: [
      [0, '12 <b>이상</b>은 12가 들어가고(●), 16 <b>미만</b>은 16이 들어가지 않아요(○).'],
      [4, '247을 반올림하여 십의 자리까지: 일의 자리 숫자는 7'],
      [7.5, '7은 5~9라서 올려요 → <b>250</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const X = (v) => 60 + (v - 10) * 85
      a.text('12 이상 16 미만', 400, 92, { size: 30, weight: 900, align: 'center', alpha: k(0.2, 0.6) })
      a.line(40, 150, 760, 150, { color: c.ink, width: 2 })
      for (let v = 10; v <= 18; v++) {
        a.line(X(v), 140, X(v), 160, { color: c.ink, width: 2 })
        a.text(v, X(v), 184, { size: 24, weight: 800, align: 'center' })
      }
      const p = k(0.8, 2.2)
      a.line(X(12), 150, X(12) + (X(16) - X(12)) * p, 150, { color: c.math, width: 8 })
      a.dot(X(12), 150, { r: 11, color: c.math, alpha: k(0.8, 1.1) })
      const op = k(2, 2.3)
      a.dot(X(16), 150, { r: 11, color: c.paper2, alpha: op })
      a.ring(X(16), 150, 11, { color: c.math, width: 3, p: op })
      a.text('자연수라면 12, 13, 14, 15', 400, 226, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(2.6, 3) })
      // 반올림
      const al = k(4, 4.4)
      const Y = (v) => 100 + (v - 240) * 60
      a.line(80, 360, 720, 360, { color: c.ink, width: 2, alpha: al })
      for (let v = 240; v <= 250; v++) {
        const big = v === 240 || v === 245 || v === 250
        a.line(Y(v), big ? 346 : 352, Y(v), big ? 374 : 368, { color: c.ink, width: big ? 3 : 2, alpha: al })
      }
      ;[240, 245, 250].forEach((v) => a.text(v, Y(v), 395, { size: 24, weight: 800, align: 'center', alpha: al }))
      a.line(Y(245), 300, Y(245), 340, { color: c.sub, width: 2, dash: [6, 5], alpha: al })
      a.dot(Y(247), 360, { r: 10, color: c.amber, alpha: k(4.4, 4.8) })
      a.text('247', Y(247), 395, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(4.4, 4.8) })
      a.text('일의 자리 숫자 7', 400, 284, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(5, 5.4) })
      hop(a, Y(247) + 6, Y(250) - 4, 345, 30, { color: c.red, p: k(7.6, 8.6) })
      a.dot(Y(250), 360, { r: 10, color: c.red, alpha: k(8.6, 8.9) })
      a.text('반올림 247 → 250', 400, 445, { size: 28, weight: 900, align: 'center', color: c.red, alpha: k(8.4, 8.8) })
    },
  }

  S['e5-sym'] = {
    len: 11.5,
    steps: [
      [0, '대칭축을 따라 접으면 완전히 겹쳐요 → <b>선대칭도형</b>'],
      [4.2, '한 점을 중심으로 180° 돌려 겹치면 <b>점대칭도형</b>'],
      [8, '대응점은 대칭축 · 대칭의 중심에서 같은 거리에 있어요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 선대칭: 집 모양
      const left = [
        [200, 380],
        [120, 380],
        [120, 230],
        [200, 150],
      ]
      const right = [
        [200, 380],
        [280, 380],
        [280, 230],
        [200, 150],
      ]
      const f = Math.cos(PI * (k(0.6, 2) - k(2.4, 3.3)))
      const rr = right.map(([x, y]) => [200 + (x - 200) * f, y])
      a.fillPoly(left, c.math, 0.4)
      a.poly(closed(left), { color: c.ink, width: 3 })
      a.fillPoly(rr, c.amber, 0.45)
      a.poly(closed(rr), { color: c.ink, width: 3 })
      a.line(200, 120, 200, 410, { color: c.red, width: 3, dash: [8, 6] })
      a.text('대칭축', 200, 100, { size: 22, weight: 900, align: 'center', color: c.red })
      a.text('선대칭도형', 200, 440, { size: 26, weight: 900, align: 'center' })
      // 점대칭: 평행사변형
      const al = k(4.2, 4.6)
      const O = [580, 265]
      const P = [
        [-110, 60],
        [50, 60],
        [110, -60],
        [-50, -60],
      ]
      const base = P.map(([x, y]) => [O[0] + x, O[1] + y])
      a.fillPoly(base, c.math, 0.35 * al)
      a.poly(closed(base), { color: c.ink, width: 3, alpha: al })
      const th = PI * k(4.8, 7)
      const cp = P.map(([x, y]) => [O[0] + x * Math.cos(th) - y * Math.sin(th), O[1] + x * Math.sin(th) + y * Math.cos(th)])
      a.poly(closed(cp), { color: c.amber, width: 4, alpha: al })
      a.dot(O[0], O[1], { r: 7, color: c.red, alpha: al })
      a.text('대칭의 중심', 580, 366, { size: 22, weight: 900, align: 'center', color: c.red, alpha: al })
      a.text('점대칭도형', 580, 440, { size: 26, weight: 900, align: 'center', alpha: al })
      // 대응점
      const pa = k(8.1, 8.7)
      a.line(120, 230, 280, 230, { color: c.green, width: 3, dash: [6, 5], alpha: pa })
      a.dot(120, 230, { r: 8, color: c.green, alpha: pa })
      a.dot(280, 230, { r: 8, color: c.green, alpha: pa })
      tick(a, [120, 230], [200, 230], { color: c.green, alpha: pa })
      tick(a, [200, 230], [280, 230], { color: c.green, alpha: pa })
      a.line(base[0][0], base[0][1], base[2][0], base[2][1], { color: c.green, width: 3, dash: [6, 5], alpha: pa })
      a.dot(base[0][0], base[0][1], { r: 8, color: c.green, alpha: pa })
      a.dot(base[2][0], base[2][1], { r: 8, color: c.green, alpha: pa })
      tick(a, base[0], O, { color: c.green, alpha: pa })
      tick(a, O, base[2], { color: c.green, alpha: pa })
    },
  }

  S['e5-cuboid'] = {
    len: 10.5,
    steps: [
      [0, '보이는 모서리는 실선으로 그려요: 9개'],
      [3.5, '보이지 않는 모서리는 점선: 3개 → 모서리 모두 <b>12개</b>'],
      [7, '면 <b>6개</b>, 꼭짓점 <b>8개</b>. 마주 보는 두 면은 평행해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const V = {
        A: [90, 380],
        B: [390, 380],
        C: [390, 200],
        D: [90, 200],
        E: [210, 290],
        F: [510, 290],
        G: [510, 110],
        H: [210, 110],
      }
      const fa = k(7.2, 7.8)
      a.fillPoly([V.E, V.F, V.G, V.H], c.amber, 0.25 * fa)
      a.fillPoly([V.A, V.B, V.C, V.D], c.amber, 0.3 * fa)
      const vis = ['AB', 'BC', 'CD', 'DA', 'DH', 'CG', 'HG', 'BF', 'FG']
      vis.forEach((e, i) => {
        const p = V[e[0]]
        const q = V[e[1]]
        const pp = k(0.3 + i * 0.25, 0.6 + i * 0.25)
        if (pp > 0) a.line(p[0], p[1], p[0] + (q[0] - p[0]) * pp, p[1] + (q[1] - p[1]) * pp, { color: c.ink, width: 3 })
      })
      ;['AE', 'EF', 'EH'].forEach((e, i) => {
        const p = V[e[0]]
        const q = V[e[1]]
        a.line(p[0], p[1], q[0], q[1], { color: c.math, width: 3, dash: [9, 7], alpha: k(3.7 + i * 0.4, 4.1 + i * 0.4) })
      })
      'ABCDEFGH'.split('').forEach((n, i) => a.dot(V[n][0], V[n][1], { r: 7, color: c.red, alpha: k(8 + i * 0.1, 8.2 + i * 0.1) }))
      const X = 560
      a.text('실선 9개', X, 150, { size: 28, weight: 800, alpha: k(2.6, 3) })
      a.text('점선 3개', X, 200, { size: 28, weight: 800, color: c.math, alpha: k(5.2, 5.6) })
      a.text('모서리 12개', X, 255, { size: 30, weight: 900, alpha: k(5.8, 6.2) })
      a.text('면 6개', X, 320, { size: 30, weight: 900, color: c.amber, alpha: k(7.4, 7.8) })
      a.text('꼭짓점 8개', X, 375, { size: 30, weight: 900, color: c.red, alpha: k(8.6, 9) })
    },
  }

  S['e5-chance'] = {
    len: 10.5,
    steps: [
      [0, '가능성을 0부터 1까지 한 줄 위에 나타내요.'],
      [3.5, '흰 돌 2개, 검은 돌 2개에서 흰 돌 → <b>반반이다, 1/2</b>'],
      [7, '흰 돌만 있으면 <b>확실하다(1)</b>, 흰 돌이 없으면 <b>불가능하다(0)</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const TX = [80, 240, 400, 560, 720]
      const words = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다']
      const al = k(0.2, 0.8)
      a.line(80, 320, 720, 320, { color: c.ink, width: 4, alpha: al })
      TX.forEach((x, i) => {
        a.line(x, 308, x, 332, { color: c.ink, width: 3, alpha: al })
        const hi = (i === 2 && a.t > 4.6) || ((i === 0 || i === 4) && a.t > 8.2)
        a.text(words[i], x, 360, {
          size: 22,
          weight: hi ? 900 : 700,
          align: 'center',
          color: hi ? c.math : c.sub,
          alpha: k(0.6 + i * 0.25, 1 + i * 0.25),
        })
      })
      a.text('0', 80, 290, { size: 26, weight: 900, align: 'center', alpha: al })
      a.text('1/2', 400, 290, { size: 26, weight: 900, align: 'center', alpha: al })
      a.text('1', 720, 290, { size: 26, weight: 900, align: 'center', alpha: al })
      a.text('흰 돌이 나올 가능성', 400, 70, { size: 26, weight: 900, align: 'center', alpha: k(3.5, 3.9) })
      const jar = (x, whites, s0) => {
        const ja = k(s0, s0 + 0.5)
        if (ja <= 0) return
        a.box(x - 55, 100, 110, 130, { stroke: c.sub, width: 3, r: 14, alpha: ja })
        const pos = [
          [-22, 140],
          [22, 140],
          [-22, 190],
          [22, 190],
        ]
        pos.forEach(([dx, y], i) => {
          if (i < whites) {
            a.dot(x + dx, y, { r: 18, color: c.paper2, alpha: ja })
            a.ring(x + dx, y, 18, { color: c.ink, width: 2, p: ja })
          } else a.dot(x + dx, y, { r: 18, color: c.ink, alpha: ja })
        })
      }
      jar(400, 2, 3.6)
      a.arrow(400, 240, 400, 270, { color: c.math, width: 3, p: k(4.2, 4.6) })
      jar(90, 0, 7.1)
      a.arrow(88, 240, 82, 270, { color: c.math, width: 3, p: k(7.6, 8) })
      jar(710, 4, 7.6)
      a.arrow(712, 240, 718, 270, { color: c.math, width: 3, p: k(8.1, 8.5) })
    },
  }

  // ───────── 초6 ─────────
  S['e-ratio'] = {
    len: 10,
    steps: [
      [0, '3 : 5는 기준량 5칸 중 비교하는 양 3칸이에요.'],
      [3.5, '비율 = 3 ÷ 5 = 3/5 = <b>0.6</b>'],
      [6.5, '기준량을 100으로 보면 60칸 → 백분율 <b>60%</b>'],
    ],
    draw(a) {
      const { c, k } = a
      bar(a, 50, 80, 360, 70, 5, Math.round(3 * k(0.6, 2)), c.math, k(0.1, 0.5))
      over(a, 50, 410, 66, { alpha: k(0.4, 0.8) })
      a.text('기준량 5', 230, 44, { size: 24, weight: 900, align: 'center', alpha: k(0.4, 0.8) })
      under(a, 50, 266, 166, { color: c.math, alpha: k(2, 2.4) })
      a.text('비교하는 양 3', 158, 194, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(2, 2.4) })
      a.text('3 : 5', 230, 270, { size: 40, weight: 900, align: 'center', alpha: k(2.6, 3) })
      a.text('3 ÷ 5 = 3/5 = 0.6', 230, 335, { size: 30, weight: 900, align: 'center', color: c.math, alpha: k(3.6, 4.2) })
      a.text('0.6 × 100 = 60 → 60%', 230, 410, { size: 30, weight: 900, align: 'center', color: c.green, alpha: k(8.4, 8.8) })
      const ga = k(6.5, 7)
      const n = Math.round(60 * k(6.8, 8.2))
      for (let i = 0; i < 100; i++) {
        const x = 470 + (i % 10) * 28
        const y = 80 + Math.floor(i / 10) * 28
        a.box(x, y, 28, 28, { fill: i < n ? c.green : c.paper2, alpha: (i < n ? 0.7 : 1) * ga, r: 0 })
        a.box(x, y, 28, 28, { stroke: c.rule, width: 1, alpha: ga, r: 0 })
      }
      a.box(470, 80, 280, 280, { stroke: c.ink, width: 2, alpha: ga, r: 0 })
      a.text('100칸 중 60칸 = 60%', 610, 395, { size: 26, weight: 900, align: 'center', alpha: k(8.2, 8.6) })
    },
  }

  S['e-volume'] = {
    len: 10,
    steps: [
      [0, '1 cm³ 쌓기나무를 한 층에 가로 4개, 세로 3개 놓아요.'],
      [3.5, '같은 층을 2층 쌓으면 12 × 2 = 24개'],
      [6.5, '부피 = 가로 × 세로 × 높이 = 4 × 3 × 2 = <b>24 cm³</b>'],
    ],
    draw(a) {
      const { c, k, lin } = a
      const s = 60
      const dx = 30
      const dy = 24
      const OX = 110
      const OY = 400
      const cube = (x, y, al) => {
        const front = [
          [x, y],
          [x + s, y],
          [x + s, y - s],
          [x, y - s],
        ]
        const top = [
          [x, y - s],
          [x + s, y - s],
          [x + s + dx, y - s - dy],
          [x + dx, y - s - dy],
        ]
        const side = [
          [x + s, y],
          [x + s + dx, y - dy],
          [x + s + dx, y - s - dy],
          [x + s, y - s],
        ]
        solid(a, front, c.math, 0.7, al)
        solid(a, top, c.math, 0.3, al)
        solid(a, side, c.math, 0.5, al)
      }
      const n0 = Math.floor(12 * lin(0.3, 2.8) + 1e-4)
      let idx = 0
      for (let j = 2; j >= 0; j--)
        for (let i = 0; i < 4; i++) {
          if (idx < n0) cube(OX + i * s + j * dx, OY - j * dy, 1)
          idx++
        }
      const l2 = k(3.6, 4.6)
      if (l2 > 0) for (let j = 2; j >= 0; j--) for (let i = 0; i < 4; i++) cube(OX + i * s + j * dx, OY - s - j * dy, l2)
      a.text('가로 4', OX + 2 * s, OY + 28, { size: 24, weight: 800, align: 'center', alpha: k(2.6, 3) })
      a.text('세로 3', 410, 380, { size: 24, weight: 800, alpha: k(2.6, 3) })
      a.text('높이 2', 100, OY - s, { size: 24, weight: 800, align: 'right', alpha: k(4.4, 4.8) })
      const X = 540
      a.text('한 층: 4 × 3 = 12개', X, 150, { size: 26, weight: 800, alpha: k(2.6, 3) })
      a.text('2층: 12 × 2 = 24개', X, 210, { size: 26, weight: 800, alpha: k(4.8, 5.2) })
      a.text('가로 × 세로 × 높이', X, 290, { size: 26, weight: 800, color: c.sub, alpha: k(6.6, 7) })
      a.text('= 4 × 3 × 2', X, 345, { size: 28, weight: 900, alpha: k(7.2, 7.6) })
      a.text('= 24 cm³', X, 400, { size: 34, weight: 900, color: c.math, alpha: k(7.8, 8.2) })
    },
  }

  S['e6-prism'] = {
    len: 11,
    steps: [
      [0, '밑면이 오각형이면 오각기둥, 오각뿔이에요.'],
      [3.5, '오각기둥: 면 5 + 2 = 7, 모서리 5 × 3 = 15, 꼭짓점 5 × 2 = 10'],
      [7.5, '오각뿔: 면 5 + 1 = 6, 모서리 5 × 2 = 10, 꼭짓점 5 + 1 = 6'],
    ],
    draw(a) {
      const { c, k } = a
      const base = (cx, cy) =>
        [0, 1, 2, 3, 4].map((i) => {
          const th = PI / 2 + (i * 2 * PI) / 5
          return [cx + 95 * Math.cos(th), cy + 33 * Math.sin(th)]
        })
      const back = [false, false, true, true, false]
      const edge = (p, q, hidden, al) =>
        a.line(p[0], p[1], q[0], q[1], { color: hidden ? c.sub : c.ink, width: hidden ? 2 : 3, dash: hidden ? [8, 6] : null, alpha: al })
      // 오각기둥
      const a1 = k(0.2, 1)
      const bot = base(150, 400)
      const top = base(150, 230)
      a.fillPoly(top, c.amber, 0.35 * a1)
      a.fillPoly(bot, c.amber, 0.2 * a1)
      for (let i = 0; i < 5; i++) {
        const j = (i + 1) % 5
        edge(top[i], top[j], false, a1)
        edge(bot[i], bot[j], back[i] || back[j] || (i === 1 && j === 2) || (i === 3 && j === 4), a1)
        edge(bot[i], top[i], back[i], a1)
      }
      a.text('오각기둥', 150, 465, { size: 24, weight: 900, align: 'center', alpha: a1 })
      // 오각뿔
      const a2 = k(1, 1.8)
      const pb = base(420, 400)
      const apex = [420, 200]
      a.fillPoly(pb, c.amber, 0.25 * a2)
      for (let i = 0; i < 5; i++) {
        const j = (i + 1) % 5
        edge(pb[i], pb[j], back[i] || back[j] || (i === 1 && j === 2) || (i === 3 && j === 4), a2)
        edge(pb[i], apex, back[i], a2)
      }
      a.dot(apex[0], apex[1], { r: 6, color: c.ink, alpha: a2 })
      a.text('오각뿔', 420, 465, { size: 24, weight: 900, align: 'center', alpha: a2 })
      // 표
      const ta = k(2, 2.5)
      a.text('기둥', 690, 170, { size: 24, weight: 900, align: 'center', color: c.math, alpha: ta })
      a.text('뿔', 750, 170, { size: 24, weight: 900, align: 'center', color: c.green, alpha: ta })
      const rows = [
        ['면', 7, 6],
        ['모서리', 15, 10],
        ['꼭짓점', 10, 6],
      ]
      for (let i = 0; i <= 3; i++) a.line(560, 200 + i * 60, 780, 200 + i * 60, { color: c.rule, width: 2, alpha: ta })
      rows.forEach(([nm, p, q], i) => {
        const y = 230 + i * 60
        a.text(nm, 600, y, { size: 24, weight: 800, align: 'center', alpha: ta })
        a.text(p, 690, y, { size: 28, weight: 900, align: 'center', color: c.math, alpha: k(3.7 + i * 0.6, 4.1 + i * 0.6) })
        a.text(q, 750, y, { size: 28, weight: 900, align: 'center', color: c.green, alpha: k(7.7 + i * 0.6, 8.1 + i * 0.6) })
      })
    },
  }

  S['e6-proportion'] = {
    len: 11,
    steps: [
      [0, '비례식 2 : 3 = 4 : 6에서 <b>외항의 곱 = 내항의 곱</b>'],
      [4, '30을 2 : 3으로 나누려면 전체를 2 + 3 = 5칸으로 나눠요.'],
      [7.5, '한 칸은 30 ÷ 5 = 6 → 가 6 × 2 = <b>12</b>, 나 6 × 3 = <b>18</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const CW = 40
      const X0 = 140
      const xi = (i) => X0 + (i + 0.5) * CW
      monoRow(a, '2 : 3 = 4 : 6', X0, 120, CW, { size: 50, alpha: k(0.1, 0.5) })
      const oa = k(0.8, 1.3)
      over(a, xi(0), xi(12), 78, { color: c.amber, alpha: oa })
      a.text('외항 2 × 6 = 12', 400, 50, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: oa })
      const ia = k(1.8, 2.3)
      under(a, xi(4), xi(8), 160, { color: c.math, alpha: ia })
      a.text('내항 3 × 4 = 12', 400, 190, { size: 24, weight: 900, align: 'center', color: c.math, alpha: ia })
      // 비례배분
      const ba = k(4, 4.5)
      for (let i = 0; i < 5; i++) {
        const x = 100 + i * 120
        const show = k(4.4 + i * 0.25, 4.7 + i * 0.25)
        a.box(x, 270, 120, 70, { fill: i < 2 ? c.amber : c.math, alpha: 0.5 * show, r: 0 })
        a.box(x, 270, 120, 70, { stroke: c.ink, width: 2, alpha: ba, r: 0 })
        a.text(6, x + 60, 305, { size: 28, weight: 900, align: 'center', alpha: k(7.6, 8) })
      }
      a.text('전체 30', 400, 245, { size: 24, weight: 900, align: 'center', alpha: ba })
      under(a, 104, 336, 365, { color: c.amber, alpha: k(8.2, 8.6) })
      under(a, 344, 696, 365, { color: c.math, alpha: k(8.2, 8.6) })
      a.text('가: 6 × 2 = 12', 220, 395, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(8.4, 8.8) })
      a.text('나: 6 × 3 = 18', 520, 395, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(8.8, 9.2) })
      a.text('30 × 2/5 = 12,  30 × 3/5 = 18', 400, 445, { size: 26, weight: 800, align: 'center', color: c.sub, alpha: k(9.4, 9.8) })
    },
  }

  S['e6-circle'] = {
    len: 10.5,
    steps: [
      [0, '원을 똑같이 16조각으로 잘라요.'],
      [2.8, '조각을 엇갈려 붙이면 직사각형에 가까워져요.'],
      [6.5, '가로 = 원주의 1/2, 세로 = 반지름 → <b>반지름 × 반지름 × 원주율</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const R = 120
      const CX = 155
      const CY = 210
      const N = 16
      const th = (2 * PI) / N
      const w = 2 * R * Math.sin(th / 2)
      const X0 = 375
      const YT = 150
      const YB = YT + R * Math.cos(th / 2)
      const p = k(3, 5.6)
      a.poly(ell(CX, CY, R, R, 0, 2 * PI, 64), { color: c.sub, width: 2, dash: [6, 5], alpha: k(3, 3.5) })
      for (let i = 0; i < N; i++) {
        const mid0 = -PI / 2 + (i + 0.5) * th
        const kk = Math.floor(i / 2)
        const tgt = i % 2 === 0 ? [X0 + kk * w + w / 2, YT, PI / 2] : [X0 + (kk + 1) * w, YB, -PI / 2]
        let d = tgt[2] - mid0
        while (d > PI) d -= 2 * PI
        while (d < -PI) d += 2 * PI
        const ax = CX + (tgt[0] - CX) * p
        const ay = CY + (tgt[1] - CY) * p
        const m = mid0 + d * p
        const pts = sector(ax, ay, R, m - th / 2, m + th / 2, 8)
        a.fillPoly(pts, i % 2 === 0 ? c.math : c.amber, 0.6)
        a.poly(closed(pts), { color: c.ink, width: 1.5 })
      }
      const la = k(6.6, 7.1)
      a.line(362, YT, 362, YB, { color: c.red, width: 3, alpha: la })
      a.text('반지름', 352, (YT + YB) / 2, { size: 22, weight: 900, align: 'right', color: c.red, alpha: la })
      under(a, X0 + 3, X0 + 8 * w - 3, YB + 20, { color: c.red, alpha: la })
      a.text('원주의 1/2', X0 + 4 * w, YB + 46, { size: 24, weight: 900, align: 'center', color: c.red, alpha: la })
      a.line(CX, CY, CX + R, CY, { color: c.red, width: 3, alpha: la })
      a.text('넓이 = 원주의 1/2 × 반지름', 400, 385, { size: 28, weight: 800, align: 'center', alpha: k(7.6, 8) })
      a.text('= 반지름 × 반지름 × 원주율', 400, 435, { size: 30, weight: 900, align: 'center', color: c.math, alpha: k(8.4, 8.8) })
    },
  }

  S['e6-solid'] = {
    len: 10.5,
    steps: [
      [0, '원기둥: 두 밑면은 합동인 원, 옆면은 굽은 면이에요.'],
      [3.5, '옆면을 펼치면 <b>직사각형</b>이 돼요.'],
      [7, '가로 = 밑면의 둘레, 세로 = 원기둥의 <b>높이</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const r = 55
      const ca = k(0.2, 0.8)
      // 원기둥
      a.box(95, 145, 110, 150, { fill: c.math, alpha: 0.2 * ca, r: 0 })
      a.fillPoly(ell(150, 295, r, 18, 0, PI, 24), c.math, 0.2 * ca)
      a.line(95, 145, 95, 295, { color: c.ink, width: 3, alpha: ca })
      a.line(205, 145, 205, 295, { color: c.ink, width: 3, alpha: ca })
      a.fillPoly(ell(150, 145, r, 18), c.amber, 0.5 * ca)
      a.poly(ell(150, 145, r, 18), { color: c.ink, width: 3, alpha: ca })
      a.poly(ell(150, 295, r, 18, 0, PI, 24), { color: c.ink, width: 3, alpha: ca })
      a.poly(ell(150, 295, r, 18, PI, 2 * PI, 24), { color: c.sub, width: 2, dash: [6, 5], alpha: ca })
      a.text('원기둥', 150, 350, { size: 24, weight: 900, align: 'center', alpha: ca })
      // 원뿔 · 구
      const sa = k(1.2, 1.8)
      a.line(70, 390, 36, 455, { color: c.ink, width: 3, alpha: sa })
      a.line(70, 390, 104, 455, { color: c.ink, width: 3, alpha: sa })
      a.poly(ell(70, 455, 34, 10, 0, PI, 16), { color: c.ink, width: 3, alpha: sa })
      a.poly(ell(70, 455, 34, 10, PI, 2 * PI, 16), { color: c.sub, width: 2, dash: [5, 4], alpha: sa })
      a.text('원뿔', 114, 430, { size: 22, weight: 800, alpha: sa })
      a.fillPoly(ell(220, 425, 36, 36), c.green, 0.3 * sa)
      a.ring(220, 425, 36, { color: c.ink, width: 3, p: sa })
      a.poly(ell(220, 425, 36, 10, 0, PI, 16), { color: c.sub, width: 2, alpha: sa })
      a.text('구', 265, 425, { size: 22, weight: 800, alpha: sa })
      // 전개도
      a.arrow(215, 220, 318, 220, { color: c.amber, width: 3, p: k(3.5, 3.9) })
      const W = 2 * PI * r
      const p = k(3.8, 5.6)
      a.box(330, 145, W * p, 150, { fill: c.math, alpha: 0.25, r: 0 })
      a.box(330, 145, W * p, 150, { stroke: c.ink, width: 3, r: 0, alpha: p > 0 ? 1 : 0 })
      const ra = k(5.6, 6.2)
      ;[90, 350].forEach((y) => {
        a.fillPoly(ell(330 + W / 2, y, r, r), c.amber, 0.5 * ra)
        a.ring(330 + W / 2, y, r, { color: c.ink, width: 3, p: ra })
      })
      const la = k(7.1, 7.6)
      a.text('가로 = 밑면의 둘레', 330 + W / 2, 195, { size: 24, weight: 900, align: 'center', alpha: la })
      a.text('= 지름 × 원주율', 330 + W / 2, 240, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: la })
      const ha = k(7.8, 8.3)
      a.arrow(700, 220, 700, 150, { color: c.red, width: 3, p: ha, head: 9 })
      a.arrow(700, 220, 700, 290, { color: c.red, width: 3, p: ha, head: 9 })
      a.text('세로', 745, 200, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ha })
      a.text('= 높이', 745, 236, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ha })
    },
  }

  S['e6-graph'] = {
    len: 11,
    steps: [
      [0, '50명 중 떡볶이 20명 → 20 ÷ 50 × 100 = <b>40%</b>'],
      [3.5, '띠 전체를 100%로 보고 백분율만큼 나누면 <b>띠그래프</b>'],
      [7, '원 전체를 100%로 보고 나누면 <b>원그래프</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const data = [
        ['떡볶이', 20, 40, c.math],
        ['과일', 15, 30, c.amber],
        ['빵', 10, 20, c.green],
        ['기타', 5, 10, c.sub],
      ]
      // 표
      a.text('간식', 70, 215, { size: 22, weight: 800, color: c.sub })
      a.text('학생 수', 190, 215, { size: 22, weight: 800, color: c.sub })
      a.text('백분율', 300, 215, { size: 22, weight: 800, color: c.sub })
      data.forEach(([nm, n, pc, col], i) => {
        const y = 260 + i * 45
        const al = k(0.3 + i * 0.6, 0.7 + i * 0.6)
        a.text(nm, 70, y, { size: 24, weight: 800, alpha: al })
        a.text(`${n}명`, 190, y, { size: 24, weight: 800, alpha: al })
        a.text(`${pc}%`, 300, y, { size: 24, weight: 900, color: col, alpha: al })
      })
      a.line(60, 420, 360, 420, { color: c.rule, width: 2, alpha: k(2.7, 3) })
      a.text('합계', 70, 445, { size: 24, weight: 900, alpha: k(2.7, 3) })
      a.text('50명', 190, 445, { size: 24, weight: 900, alpha: k(2.7, 3) })
      a.text('100%', 300, 445, { size: 24, weight: 900, alpha: k(2.7, 3) })
      // 띠그래프
      a.text('띠그래프', 400, 50, { size: 24, weight: 900, align: 'center', alpha: k(3.5, 3.9) })
      let x = 60
      data.forEach(([nm, , pc, col], i) => {
        const w = 6.8 * pc
        const al = k(3.7 + i * 0.5, 4.1 + i * 0.5)
        a.box(x, 80, w, 70, { fill: col, alpha: 0.55 * al, r: 0 })
        a.box(x, 80, w, 70, { stroke: c.ink, width: 2, alpha: al, r: 0 })
        a.text(nm, x + w / 2, 102, { size: 22, weight: 900, align: 'center', alpha: al })
        a.text(`${pc}%`, x + w / 2, 130, { size: 22, weight: 800, align: 'center', alpha: al })
        x += w
      })
      // 원그래프
      const O = [590, 330]
      const R = 125
      a.text('원그래프', 780, 215, { size: 24, weight: 900, align: 'right', alpha: k(7, 7.4) })
      let st = -PI / 2
      data.forEach(([nm, , pc, col], i) => {
        const en = st + (pc / 100) * 2 * PI
        const al = k(7.2 + i * 0.5, 7.6 + i * 0.5)
        a.fillPoly(sector(O[0], O[1], R, st, en, 30), col, 0.55 * al)
        a.line(O[0], O[1], O[0] + R * Math.cos(st), O[1] + R * Math.sin(st), { color: c.ink, width: 2, alpha: al })
        const m = (st + en) / 2
        const rr = pc < 15 ? 152 : 78
        a.text(nm, O[0] + rr * Math.cos(m), O[1] + rr * Math.sin(m) - 13, { size: 22, weight: 900, align: 'center', alpha: al })
        a.text(`${pc}%`, O[0] + rr * Math.cos(m), O[1] + rr * Math.sin(m) + 13, { size: 22, weight: 800, align: 'center', alpha: al })
        st = en
      })
      a.ring(O[0], O[1], R, { color: c.ink, width: 3, p: k(7, 7.6) })
    },
  }

  S['e6-surface'] = {
    len: 10.5,
    steps: [
      [0, '직육면체를 펼치면 면이 6개예요.'],
      [3.5, '마주 보는 면은 합동: 12, 8, 6이 두 번씩 나와요.'],
      [7, '겉넓이 = (12 + 8 + 6) × 2 = <b>52 cm²</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const faces = [
        [90, 120, 120, 90, c.amber, 12],
        [90, 210, 120, 60, c.math, 8],
        [210, 210, 90, 60, c.green, 6],
        [300, 210, 120, 60, c.math, 8],
        [420, 210, 90, 60, c.green, 6],
        [90, 270, 120, 90, c.amber, 12],
      ]
      faces.forEach(([x, y, w, h, col, v], i) => {
        const al = k(0.3 + i * 0.4, 0.6 + i * 0.4)
        a.box(x, y, w, h, { fill: col, alpha: 0.5 * al, r: 0 })
        a.box(x, y, w, h, { stroke: c.ink, width: 2, alpha: al, r: 0 })
        a.text(v, x + w / 2, y + h / 2, { size: 26, weight: 900, align: 'center', alpha: k(3.6 + i * 0.15, 3.9 + i * 0.15) })
      })
      const da = k(2.6, 3)
      a.text('4 cm', 150, 104, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: da })
      a.text('3 cm', 84, 165, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: da })
      a.text('2 cm', 84, 240, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: da })
      a.text('가로 4 cm, 세로 3 cm, 높이 2 cm', 300, 420, { size: 24, weight: 800, align: 'center', alpha: da })
      const X = 550
      const lines = [
        [c.amber, '4 × 3 = 12', 150],
        [c.math, '4 × 2 = 8', 200],
        [c.green, '3 × 2 = 6', 250],
      ]
      lines.forEach(([col, s, y], i) => {
        const al = k(4.2 + i * 0.5, 4.6 + i * 0.5)
        a.box(X, y - 10, 20, 20, { fill: col, alpha: 0.6 * al, r: 3 })
        a.text(s + '  (2개)', X + 32, y, { size: 26, weight: 800, alpha: al })
      })
      a.text('(12 + 8 + 6) × 2', X, 315, { size: 28, weight: 900, alpha: k(7.1, 7.5) })
      a.text('= 52 cm²', X, 370, { size: 34, weight: 900, color: c.math, alpha: k(7.8, 8.2) })
    },
  }
})()

// ke 초등 개념 장면
;(function () {
  const S = (window.SCENES = window.SCENES || {})

  // 글자 너비
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (o.fill) a.box(x, y - h / 2, w, h, { fill: o.fill, r: 10, alpha: al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  const chipW = (a, s, size = 26, pad = 14) => tw(a, s, size) + pad * 2
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 (x 목록)
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14) {
    const ws = list.map((s) => chipW(a, s, size, pad))
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 색이 다른 조각을 이어 쓰기, 끝 x 돌려줌
  function segs(a, x, y, parts, o = {}) {
    const size = o.size || 28
    const weight = o.weight || 800
    let xx = x
    for (const [s, col] of parts) {
      a.text(s, xx, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      xx += a.width(s, { size, weight })
    }
    return xx
  }
  const segsW = (a, parts, size = 28, weight = 800) => parts.reduce((p, [s]) => p + a.width(s, { size, weight }), 0)
  const segsC = (a, cx, y, parts, o = {}) => segs(a, cx - segsW(a, parts, o.size || 28, o.weight || 800) / 2, y, parts, o)
  const lerp = (p, q, m) => p + (q - p) * m

  // ───── 국어
  S['ke-word'] = {
    len: 11,
    steps: [
      [0, '<b>다의어</b>: 뜻이 서로 이어져요. 사람 다리 → 책상 다리'],
      [4, '<b>동음이의어</b>: 소리만 같고 뜻은 남남이에요.'],
      [7.5, '어떤 뜻인지는 문장 속 <b>앞뒤 말</b>을 보고 정해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const card = (x, title, w1, w2, note, linked, at) => {
        const al = k(at, at + 0.5)
        a.box(x, 30, 360, 290, { fill: c.paper2, stroke: c.rule, r: 14, alpha: al })
        a.text(title, x + 180, 65, { size: 30, weight: 900, align: 'center', color: c.kor, alpha: al })
        chip(a, x + 180 - chipW(a, w1) / 2, 125, w1, { alpha: k(at + 0.3, at + 0.8) })
        chip(a, x + 180 - chipW(a, w2) / 2, 235, w2, { alpha: k(at + 1, at + 1.5) })
        const p = k(at + 1.5, at + 2.2)
        if (linked) a.arrow(x + 180, 155, x + 180, 203, { color: c.green, width: 3, p })
        else a.line(x + 180, 155, x + 180, 155 + 48 * p, { color: c.red, width: 3, dash: [6, 6] })
        a.text(note, x + 180, 290, { size: 22, weight: 800, align: 'center', color: linked ? c.green : c.red, alpha: p })
      }
      card(30, '다의어 · 다리', '사람의 다리', '책상 다리', '받친다는 뜻이 이어져요', true, 0.2)
      card(410, '동음이의어 · 눈', '눈이 내린다', '눈을 감는다', '뜻이 서로 관계없어요', false, 4)
      // 한 문장 속 두 '눈'
      const al = k(7.6, 8.1)
      const pre = '아침에 '
      const mid = '을 뜨니 창밖에 '
      const x0 = 400 - tw(a, pre + '눈' + mid + '눈이 쌓였다.', 30) / 2
      const x1 = x0 + tw(a, pre, 30)
      const x2 = x1 + tw(a, '눈' + mid, 30)
      const w = tw(a, '눈', 30)
      a.hl(x1 - 2, 388, w + 4, 18, k(8.2, 8.6))
      a.hl(x2 - 2, 388, w + 4, 18, k(8.8, 9.2))
      segs(a, x0, 380, [[pre], ['눈', c.kor], [mid], ['눈', c.kor], ['이 쌓였다.']], { size: 30, alpha: al })
      a.text('보는 눈', x1 + w / 2, 440, { size: 22, align: 'center', color: c.sub, alpha: k(8.2, 8.6) })
      a.text('내리는 눈', x2 + w / 2, 440, { size: 22, align: 'center', color: c.sub, alpha: k(8.8, 9.2) })
    },
  }

  S['ke-usage'] = {
    len: 11,
    steps: [
      [0, '<b>되 / 돼</b>: ‘되어’를 넣어 말이 되면 ‘돼’'],
      [3.5, '<b>안 / 않</b>: ‘아니하’를 넣어 말이 되면 ‘않’'],
      [7, '<b>맞히다</b>는 정답 · 과녁, <b>맞추다</b>는 조각 맞추기'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        ['집에 가도', '되요', '돼요', '‘되어’ 넣기: 가도 되어요 → 돼요', 0],
        ['밥을 먹지', '안았다', '않았다', '‘아니하’ 넣기: 먹지 아니하였다 → 않았다', 3.5],
        ['퀴즈 정답을', '맞췄다', '맞혔다', '정답은 맞히다, 퍼즐 조각은 맞추다', 7],
      ]
      rows.forEach(([pre, bad, good, test, at], i) => {
        const y = 30 + i * 150
        const al = k(at, at + 0.4)
        a.box(30, y, 740, 130, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        a.text(pre, 55, y + 42, { size: 28, alpha: al })
        const xb = 55 + tw(a, pre, 28) + 22
        const wb = chip(a, xb, y + 42, bad, { size: 26, alpha: al })
        const xg = xb + wb + 16
        const wg = chip(a, xg, y + 42, good, { size: 26, alpha: al })
        a.strike(xb + 4, y + 42, wb - 8, k(at + 1.2, at + 1.7))
        const pg = k(at + 1.4, at + 1.9)
        if (pg > 0) a.box(xg - 5, y + 13, wg + 10, 58, { stroke: c.green, width: 4, r: 13, alpha: pg })
        a.text(test, 55, y + 100, { size: 24, weight: 700, color: c.kor, alpha: k(at + 1.9, at + 2.4) })
      })
    },
  }

  S['ke-sent'] = {
    len: 10,
    steps: [
      [0, '문장을 조각으로 나눠 봐요.'],
      [3, '꾸며 주는 말(귀여운, 풀밭에서, 맛있게)을 빼요.'],
      [6, '뼈대: <b>토끼가 + 당근을 + 먹었다</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const words = ['귀여운', '토끼가', '풀밭에서', '당근을', '맛있게', '먹었다.']
      const bone = [false, true, false, true, false, true]
      const xs = rowXs(a, words, 26)
      const boneWords = words.filter((_, i) => bone[i])
      const xs2 = rowXs(a, boneWords, 30, 30)
      const labels = ['누가', '무엇을', '어찌하다']
      const m = k(6, 7.2)
      let bi = 0
      words.forEach((s, i) => {
        const [x, w] = xs[i]
        const al = k(i * 0.35, i * 0.35 + 0.4)
        if (bone[i]) {
          const [x2, w2] = xs2[bi]
          const xx = lerp(x, x2, m)
          const yy = lerp(110, 270, m)
          chip(a, xx, yy, s, { size: m > 0.5 ? 30 : 26, w: lerp(w, w2, m), alpha: al, stroke: c.kor, bw: 3 })
          a.text(labels[bi], x2 + w2 / 2, 330, { size: 22, align: 'center', color: c.kor, alpha: k(7.2, 7.6) })
          bi++
        } else {
          const off = k(3.2, 4)
          chip(a, x, 110, s, { size: 26, alpha: al * (1 - 0.6 * off), color: c.sub, stroke: c.rule })
          a.strike(x + 6, 110, w - 12, k(3.6 + i * 0.2, 4.2 + i * 0.2))
        }
      })
      a.text('꾸며 주는 말', 400, 170, { size: 22, align: 'center', color: c.sub, alpha: k(3.2, 3.8) })
      a.text('누가 + 무엇을 + 어찌하다', 400, 420, { size: 30, weight: 900, align: 'center', color: c.kor, alpha: k(7.8, 8.4) })
    },
  }

  S['ke-main'] = {
    len: 11,
    steps: [
      [0, '문단마다 <b>중요한 문장</b>을 뽑아요.'],
      [3.5, '뽑은 문장을 모두 <b>아우르는 한 문장</b> = 중심 생각'],
      [7, '한 부분만 담은 말은 중심 생각이 아니에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const lines = ['자전거는 기름이 들지 않는다.', '자전거는 매연이 나오지 않는다.', '자전거를 타면 몸이 튼튼해진다.']
      lines.forEach((s, i) => {
        const y = 70 + i * 90
        const al = k(i * 0.7, i * 0.7 + 0.5)
        a.box(30, y - 32, 420, 64, { fill: c.paper2, stroke: c.rule, r: 10, alpha: al })
        a.text(s, 48, y, { size: 24, weight: 700, alpha: al })
        a.arrow(452, y, 518, 160, { color: c.kor, width: 3, p: k(3.6 + i * 0.3, 4.2 + i * 0.3) })
      })
      const pb = k(4.6, 5.2)
      a.text('중심 생각', 645, 80, { size: 22, align: 'center', color: c.kor, alpha: pb })
      a.box(520, 105, 250, 110, { stroke: c.kor, width: 3, r: 12, alpha: pb })
      a.wrap('자전거를 타면 좋은 점이 많다.', 540, 143, 215, { size: 26, weight: 900, lh: 38, alpha: pb })
      // 아래: 고르는 기준
      const p1 = k(7.1, 7.6)
      const w1 = chip(a, 40, 365, '몸이 튼튼해진다', { size: 24, alpha: p1, stroke: c.rule, color: c.sub })
      a.strike(46, 365, w1 - 12, k(7.6, 8.1))
      a.text('한 부분만 담은 말 → 중심 생각 아님', 40 + w1 + 20, 365, { size: 24, color: c.red, alpha: k(7.8, 8.2) })
      const p2 = k(8.6, 9.1)
      const w2 = chip(a, 40, 440, '자전거를 타면 좋은 점이 많다', { size: 24, alpha: p2, stroke: c.kor, bw: 3 })
      a.text('모두 아우름 → 중심 생각', 40 + w2 + 20, 440, { size: 24, color: c.green, alpha: p2 })
    },
  }

  S['k1-letter'] = {
    len: 10,
    steps: [
      [0, '<b>자음</b> ㄱ과 <b>모음</b> ㅏ가 모이면 ‘가’'],
      [3.5, '아래에 자음이 하나 더 붙으면 <b>받침</b>: 가 + ㅁ → 감'],
      [7, 'ㅗ, ㅜ처럼 누운 모음은 자음 <b>아래</b>에 써요.'],
    ],
    draw(a) {
      const { c, k } = a
      const big = (s, x, y, col, al, size = 72) => a.text(s, x, y, { size, weight: 900, align: 'center', color: col, alpha: al })
      // 줄 1
      big('ㄱ', 80, 100, c.kor, k(0.2, 0.6))
      big('+', 165, 100, c.sub, k(0.6, 0.9), 48)
      big('ㅏ', 245, 100, c.amber, k(0.8, 1.2))
      big('→', 335, 100, c.sub, k(1.4, 1.7), 48)
      big('가', 430, 100, c.ink, k(1.8, 2.3))
      a.text('자음', 80, 165, { size: 22, align: 'center', color: c.kor, alpha: k(0.2, 0.6) })
      a.text('모음', 245, 165, { size: 22, align: 'center', color: c.amber, alpha: k(0.8, 1.2) })
      // 줄 2
      big('가', 80, 255, c.ink, k(3.6, 4))
      big('+', 165, 255, c.sub, k(3.9, 4.2), 48)
      big('ㅁ', 245, 255, c.green, k(4.1, 4.5))
      big('→', 335, 255, c.sub, k(4.6, 4.9), 48)
      big('감', 430, 255, c.ink, k(5, 5.5))
      a.text('받침', 245, 320, { size: 22, align: 'center', color: c.green, alpha: k(4.1, 4.5) })
      // 자리 그림
      const pd = k(5.4, 6)
      a.text('‘감’의 자리', 660, 115, { size: 22, align: 'center', color: c.sub, alpha: pd })
      a.box(560, 140, 100, 100, { stroke: c.ink, width: 2, r: 0, alpha: pd })
      a.box(660, 140, 100, 100, { stroke: c.ink, width: 2, r: 0, alpha: pd })
      a.box(560, 240, 200, 100, { stroke: c.ink, width: 2, r: 0, alpha: pd })
      big('ㄱ', 610, 192, c.kor, pd, 56)
      big('ㅏ', 710, 192, c.amber, pd, 56)
      big('ㅁ', 660, 292, c.green, pd, 56)
      // 줄 3
      const p3 = k(7.2, 7.8)
      segs(a, 60, 420, [['ㄱ', c.kor], [' + '], ['ㅗ', c.amber], [' → 고']], { size: 48, weight: 900, alpha: p3 })
      a.text('ㅗ는 자음 아래에 써요', 330, 420, { size: 24, color: c.sub, alpha: k(7.8, 8.3) })
    },
  }

  S['k1-mark'] = {
    len: 10,
    steps: [
      [0, '알려 주는 문장 끝에는 <b>마침표(.)</b>'],
      [2.5, '묻는 문장 끝에는 <b>물음표(?)</b>'],
      [5, '느낌이 강한 문장 끝에는 <b>느낌표(!)</b>'],
      [7.5, '낱말을 늘어놓을 때는 <b>쉼표(,)</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        ['오늘은 비가 와요', '.', '마침표', 0.4],
        ['너는 몇 살이니', '?', '물음표', 2.9],
        ['와, 눈이 온다', '!', '느낌표', 5.4],
      ]
      rows.forEach(([s, m, name, at], i) => {
        const y = 75 + i * 110
        a.text(s, 50, y, { size: 32 })
        const x = 50 + tw(a, s, 32) + 1
        const on = k(at, at + 0.4)
        if (on < 1) a.text('( )', x, y, { size: 32, color: c.sub, alpha: 1 - on })
        a.text(m, x, y, { size: 40, weight: 900, color: c.kor, alpha: on })
        chip(a, 560, y, name, { size: 26, alpha: k(at + 0.5, at + 0.9), stroke: c.kor, color: c.kor })
      })
      // 쉼표 줄
      const y = 405
      const on = k(7.9, 8.3)
      const slot = on > 0.5 ? ',' : '( )'
      const col = on > 0.5 ? c.kor : c.sub
      segs(a, 50, y, [['사과'], [slot, col], [' 배'], [slot, col], [' 포도를 샀어요.']], { size: 32 })
      chip(a, 560, y, '쉼표', { size: 26, alpha: k(8.4, 8.8), stroke: c.kor, color: c.kor })
    },
  }

  S['k2-spell'] = {
    len: 10,
    steps: [
      [0, '받침 뒤에 ㅇ이 오면 받침이 <b>뒤로 넘어가</b> 소리 나요.'],
      [3.5, '‘같이’는 [가치], ‘해돋이’는 [해도지]로 소리 나요.'],
      [7, '쓸 때는 소리대로 말고 <b>본래 모양</b>대로 써요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('쓸 때', 150, 55, { size: 24, align: 'center', color: c.sub })
      a.text('소리 날 때', 570, 55, { size: 24, align: 'center', color: c.sub })
      const rows = [
        ['음악', '[으막]', '받침 ㄱ이 넘어감', 0.3],
        ['책을', '[채글]', '받침 ㄱ이 넘어감', 1.6],
        ['같이', '[가치]', 'ㅌ + 이 → 치', 3.7],
        ['해돋이', '[해도지]', 'ㄷ + 이 → 지', 5],
      ]
      rows.forEach(([w, s, why, at], i) => {
        const y = 130 + i * 80
        a.text(w, 150, y, { size: 36, weight: 900, align: 'center', alpha: k(at, at + 0.4) })
        a.arrow(250, y, 470, y, { color: c.sub, width: 2, p: k(at + 0.4, at + 0.9) })
        a.text(why, 360, y - 22, { size: 22, align: 'center', color: c.sub, alpha: k(at + 0.6, at + 1) })
        a.text(s, 570, y, { size: 36, weight: 900, align: 'center', color: c.kor, alpha: k(at + 0.9, at + 1.3) })
      })
      const p = k(7.2, 7.8)
      if (p > 0) a.box(60, 90, 180, 320, { stroke: c.green, width: 4, r: 14, alpha: p })
      a.text('쓸 때는 본래 모양대로!', 150, 450, { size: 26, weight: 900, align: 'center', color: c.green, alpha: k(7.6, 8.1) })
    },
  }

  S['k2-mimic'] = {
    len: 10,
    steps: [
      [0, '소리를 흉내 낸 말: <b>멍멍, 쾅쾅, 야옹</b>'],
      [3, '모양 · 움직임을 흉내 낸 말: <b>깡충깡충, 데굴데굴</b>'],
      [6, '<b>꾸며 주는 말</b>은 뒤의 말을 자세하게 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const group = (x, title, list, at) => {
        const al = k(at, at + 0.4)
        a.box(x, 30, 360, 170, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        a.text(title, x + 180, 65, { size: 26, weight: 900, align: 'center', color: c.kor, alpha: al })
        const xs = rowXs(a, list, 26, 14, x + 180)
        list.forEach((s, i) => chip(a, xs[i][0], 140, s, { size: 26, alpha: k(at + 0.4 + i * 0.4, at + 0.8 + i * 0.4) }))
      }
      group(30, '소리 흉내', ['멍멍', '쾅쾅', '야옹'], 0.2)
      group(410, '모양 · 움직임 흉내', ['깡충깡충', '데굴데굴'], 3.2)
      // 꾸며 주는 말
      const al = k(6.1, 6.5)
      a.text('꾸며 주는 말', 40, 250, { size: 24, weight: 900, color: c.kor, alpha: al })
      const words = ['하얀', '눈이', '펑펑', '내린다.']
      const xs = rowXs(a, words, 30, 40)
      words.forEach((s, i) => {
        const mod = i % 2 === 0
        chip(a, xs[i][0], 410, s, { size: 30, alpha: al, stroke: mod ? c.kor : c.ink, color: mod ? c.kor : c.ink, bw: mod ? 3 : 2 })
      })
      const bend = (i, j, label, at) => {
        const x1 = xs[i][0] + xs[i][1] / 2
        const x2 = xs[j][0] + xs[j][1] / 2
        const p = k(at, at + 0.6)
        if (p <= 0) return
        a.poly(
          [
            [x1, 380],
            [x1, 345],
            [x2, 345],
          ],
          { color: c.kor, width: 3, alpha: p },
        )
        a.arrow(x2, 345, x2, 378, { color: c.kor, width: 3, alpha: p })
        a.text(label, (x1 + x2) / 2, 318, { size: 22, align: 'center', color: c.sub, alpha: p })
      }
      bend(0, 1, '어떤 눈?', 6.8)
      bend(2, 3, '어떻게?', 7.6)
    },
  }

  S['k3-dict'] = {
    len: 11,
    steps: [
      [0, '자음 차례: ㄱ ㄲ ㄴ ㄷ ㄸ ㄹ ㅁ ㅂ ㅃ ㅅ …'],
      [3.5, '첫 자음이 같으면 <b>모음</b>, 첫 글자가 같으면 <b>다음 글자</b>를 견줘요.'],
      [7.5, '모양이 바뀌는 말은 <b>기본형</b>으로 찾아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const jamo = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('')
      const n = Math.round(jamo.length * k(0.2, 2.8))
      jamo.forEach((j, i) => {
        if (i >= n) return
        const x = 39 + i * 38
        a.box(x, 40, 36, 44, { fill: c.paper2, stroke: c.rule, r: 6 })
        a.text(j, x + 18, 62, { size: 24, weight: 900, align: 'center', color: c.kor })
      })
      const words = ['수박', '사람', '소리', '사과']
      const order = { 사과: 0, 사람: 1, 소리: 2, 수박: 3 }
      const m = k(4.4, 5.8)
      const al = k(3.5, 3.9)
      words.forEach((s, i) => {
        const x = lerp(50 + i * 180, 50 + order[s] * 180, m)
        a.box(x, 170, 160, 100, { fill: c.paper2, stroke: c.ink, width: 2, r: 12, alpha: al })
        a.text(s, x + 80, 220, { size: 34, weight: 900, align: 'center', alpha: al })
      })
      for (let i = 0; i < 4; i++) a.text(String(i + 1), 130 + i * 180, 140, { size: 24, align: 'center', color: c.kor, alpha: k(5.8, 6.2) })
      a.text('사과 · 사람: 과(ㄱ) → 람(ㄹ)', 50, 310, { size: 22, color: c.sub, alpha: k(6.2, 6.6) })
      a.text('소리 → 수박: ㅗ → ㅜ', 470, 310, { size: 22, color: c.sub, alpha: k(6.5, 6.9) })
      // 기본형
      const p = k(7.6, 8.1)
      const w1 = chip(a, 210, 410, '먹었고', { size: 30, alpha: p, stroke: c.rule })
      a.arrow(210 + w1 + 14, 410, 210 + w1 + 90, 410, { color: c.sub, width: 3, p: k(8.1, 8.6) })
      const w2 = chip(a, 210 + w1 + 104, 410, '먹다', { size: 30, alpha: k(8.6, 9), stroke: c.kor, color: c.kor, bw: 3 })
      a.text('기본형', 210 + w1 + 104 + w2 + 16, 410, { size: 24, color: c.kor, alpha: k(8.8, 9.2) })
    },
  }

  S['k4-fact'] = {
    len: 10,
    steps: [
      [0, '<b>사실</b>: 확인할 수 있는 내용이에요.'],
      [3, '<b>의견</b>: 사람마다 생각이 다를 수 있어요.'],
      [6, '‘가장 좋다’, ‘~해야 한다’가 보이면 의견일 때가 많아요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.box(30, 30, 360, 440, { stroke: c.green, width: 3, r: 14 })
      a.box(410, 30, 360, 440, { stroke: c.amber, width: 3, r: 14 })
      a.text('사실', 210, 70, { size: 30, weight: 900, align: 'center', color: c.green })
      a.text('의견', 590, 70, { size: 30, weight: 900, align: 'center', color: c.amber })
      const cards = [
        ['우리 반은 스물다섯 명이다.', 45, 140, 0.4, null],
        ['어제 비가 내렸다.', 45, 230, 1.2, null],
        ['봄이 가장 좋은 계절이다.', 425, 140, 3.2, ['봄이 ', '가장 좋은']],
        ['급식 시간을 늘려야 한다.', 425, 230, 4, ['급식 시간을 ', '늘려야 한다']],
      ]
      cards.forEach(([s, x, y, at, mark]) => {
        const m = k(at, at + 0.7)
        if (m <= 0) return
        const xx = lerp(400 - 165, x, m)
        a.box(xx, y - 32, 330, 64, { fill: c.paper2, stroke: c.rule, r: 10, alpha: m })
        if (mark) {
          const hx = xx + 14 + tw(a, mark[0], 24, 700)
          a.hl(hx - 2, y + 2, tw(a, mark[1], 24, 700) + 4, 14, k(6.4, 7))
        }
        a.text(s, xx + 14, y, { size: 24, weight: 700, alpha: m })
      })
      a.text('누가 확인해도 같아요', 210, 330, { size: 22, align: 'center', color: c.sub, alpha: k(1.8, 2.3) })
      a.text('사람마다 다를 수 있어요', 590, 330, { size: 22, align: 'center', color: c.sub, alpha: k(4.6, 5.1) })
      a.text('가장 · ~해야 한다 → 의견', 590, 410, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(7, 7.5) })
    },
  }

  S['k4-link'] = {
    len: 10.5,
    steps: [
      [0, '앞이 뒤의 까닭이면 <b>그래서</b>'],
      [2.5, '앞뒤가 반대면 <b>그러나 · 하지만</b>'],
      [5, '비슷한 것을 덧붙이면 <b>그리고</b>'],
      [7.5, '까닭을 뒤에 말하면 <b>왜냐하면 ~ 때문이다</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        ['배가 고팠다.', '그래서', '빵을 먹었다.', '까닭 → 결과', 0.3],
        ['키가 작다.', '하지만', '농구를 잘한다.', '반대', 2.8],
        ['연필을 샀다.', '그리고', '공책도 샀다.', '덧붙임', 5.3],
        ['일찍 잤다.', '왜냐하면', '내일 소풍을 가기 때문이다.', '뒤가 까닭', 7.8],
      ]
      rows.forEach(([l, mid, r, rel, at], i) => {
        const y = 65 + i * 110
        const al = k(at, at + 0.4)
        a.text(l, 40, y, { size: 26, alpha: al })
        const on = k(at + 0.6, at + 1)
        const w = chipW(a, mid, 26)
        if (on < 1) chip(a, 320 - w / 2, y, '?', { size: 26, w, dash: [5, 5], stroke: c.rule, color: c.sub, alpha: al * (1 - on) })
        chip(a, 320 - w / 2, y, mid, { size: 26, stroke: c.kor, color: c.kor, bw: 3, alpha: on })
        if (i === 3) a.hl(410 + tw(a, '내일 소풍을 가기 ', 26) - 2, y + 4, tw(a, '때문이다', 26) + 4, 14, k(at + 1.2, at + 1.8))
        a.text(r, 410, y, { size: 26, alpha: al })
        a.text(rel, 320, y + 42, { size: 22, align: 'center', color: c.sub, alpha: on })
      })
    },
  }

  S['k5-argue'] = {
    len: 11,
    steps: [
      [0, '<b>주장</b>: 글쓴이가 내세우는 생각'],
      [2.5, '<b>근거</b>: 주장을 뒷받침하는 까닭. 관련 없는 것은 빼요.'],
      [7, '<b>토의</b>는 함께 방법 찾기, <b>토론</b>은 찬성 · 반대로 나뉘어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const p0 = k(0.2, 0.7)
      a.box(130, 30, 540, 64, { stroke: c.kor, width: 3, r: 12, alpha: p0 })
      a.text('주장: 도서관에서는 조용히 해야 한다.', 400, 62, { size: 26, weight: 900, align: 'center', alpha: p0 })
      const gs = [
        ['떠들면 책 읽는 사람이 방해를 받는다.', true],
        ['조용해야 책 내용에 집중할 수 있다.', true],
        ['도서관은 3층에 있다.', false],
      ]
      gs.forEach(([s, ok], i) => {
        const x = 30 + i * 250
        const at = 2.7 + i * 1.2
        const al = k(at, at + 0.5)
        a.box(x, 160, 240, 100, { fill: c.paper2, stroke: c.rule, r: 10, alpha: al })
        a.wrap(s, x + 14, 192, 212, { size: 22, weight: 700, lh: 32, alpha: al, color: ok ? c.ink : c.sub })
        const p = k(at + 0.5, at + 1)
        if (ok) a.arrow(x + 120, 158, x + 120 + (400 - x - 120) * 0.35, 98, { color: c.green, width: 3, p })
        else {
          a.strike(x + 14, 192, tw(a, s, 22, 700), p)
          a.text('관련 없음', x + 120, 240, { size: 22, align: 'center', color: c.red, alpha: p })
        }
      })
      // 토의와 토론
      const t = (x, title, l1, l2, at) => {
        const al = k(at, at + 0.5)
        a.box(x, 300, 360, 170, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        a.text(title, x + 180, 335, { size: 28, weight: 900, align: 'center', color: c.kor, alpha: al })
        a.text(l1, x + 180, 390, { size: 24, weight: 700, align: 'center', alpha: al })
        a.text(l2, x + 180, 435, { size: 22, align: 'center', color: c.sub, alpha: al })
      }
      t(30, '토의', '좋은 방법을 함께 찾기', '학급 문고를 어떻게 꾸밀까?', 7.2)
      t(410, '토론', '찬성 ↔ 반대로 나뉘기', '근거를 들어 주장하기', 8.2)
    },
  }

  S['k6-figure'] = {
    len: 11,
    steps: [
      [0, '<b>비유하는 표현</b>: 비슷한 것에 빗대요.'],
      [3.5, '<b>관용 표현</b>: 합쳐져 다른 뜻으로 굳은 말'],
      [7, '<b>속담</b>: 옛날부터 전해 오는 교훈이 담긴 말'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        ['비유하는 표현', '아기 손은 단풍잎 같다', '모양이 닮아 빗댐', 0.2],
        ['관용 표현', '발이 넓다', '아는 사람이 많다', 3.7],
        ['속담', '티끌 모아 태산', '작은 것도 모으면 커진다', 7.2],
      ]
      rows.forEach(([kind, ex, mean, at], i) => {
        const y = 30 + i * 150
        const al = k(at, at + 0.4)
        a.box(30, y, 740, 130, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        a.text(kind, 50, y + 32, { size: 22, weight: 900, color: c.kor, alpha: al })
        a.text(ex, 50, y + 85, { size: 30, weight: 900, alpha: k(at + 0.3, at + 0.7) })
        a.arrow(400, y + 85, 445, y + 85, { color: c.sub, width: 3, p: k(at + 1, at + 1.4) })
        a.text(mean, 460, y + 85, { size: 24, weight: 800, color: c.kor, alpha: k(at + 1.4, at + 1.8) })
        if (i === 1) {
          const ps = k(at + 2, at + 2.5)
          a.text('발이 크다는 뜻이 아니에요', 460, y + 35, { size: 22, color: c.red, alpha: ps })
        }
      })
    },
  }

  S['k2-feel'] = {
    len: 10.5,
    steps: [
      [0, '인물이 겪은 <b>일</b>, 한 <b>말</b>, 한 <b>행동</b>을 찾아요.'],
      [3.5, '단서를 모으면 마음이 보여요: <b>기쁜 마음</b>'],
      [7, '마음은 이야기 흐름에 따라 <b>바뀌기도</b> 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const clues = [
        ['겪은 일', '친구가 그림을 칭찬했어요.'],
        ['말', '“고마워!” 하고 말했어요.'],
        ['행동', '활짝 웃었어요.'],
      ]
      clues.forEach(([lab, s], i) => {
        const y = 70 + i * 90
        const al = k(0.3 + i * 0.8, 0.8 + i * 0.8)
        a.box(30, y - 34, 460, 68, { fill: c.paper2, stroke: c.rule, r: 10, alpha: al })
        a.text(lab, 48, y, { size: 22, weight: 900, color: c.kor, alpha: al })
        a.text(s, 140, y, { size: 24, weight: 700, alpha: al })
        a.arrow(494, y, 556, 160, { color: c.kor, width: 3, p: k(3.6 + i * 0.3, 4.2 + i * 0.3) })
      })
      const pb = k(4.6, 5.2)
      a.box(560, 110, 210, 100, { stroke: c.amber, width: 3, r: 50, alpha: pb })
      a.text('기쁜 마음', 665, 160, { size: 30, weight: 900, align: 'center', color: c.amber, alpha: pb })
      // 마음이 바뀌는 흐름
      const flow = ['떨리는 마음', '발표를 잘 마침', '뿌듯한 마음']
      const xs = rowXs(a, flow, 24, 70)
      flow.forEach((s, i) => {
        const at = 7.2 + i * 0.8
        const mid = i === 1
        chip(a, xs[i][0], 410, s, { size: 24, alpha: k(at, at + 0.4), stroke: mid ? c.rule : c.amber, color: mid ? c.sub : c.ink })
        if (i > 0) a.arrow(xs[i - 1][0] + xs[i - 1][1] + 10, 410, xs[i][0] - 10, 410, { color: c.sub, width: 3, p: k(at - 0.3, at) })
      })
      a.text('처음', xs[0][0] + xs[0][1] / 2, 360, { size: 22, align: 'center', color: c.sub, alpha: k(7.2, 7.6) })
      a.text('끝', xs[2][0] + xs[2][1] / 2, 360, { size: 22, align: 'center', color: c.sub, alpha: k(8.8, 9.2) })
    },
  }

  S['k4-summary'] = {
    len: 11,
    steps: [
      [0, '문단을 대표하는 문장이 <b>중심 문장</b>'],
      [3.5, '나머지는 자세히 풀어 주는 <b>뒷받침 문장</b>'],
      [7, '요약: 예는 묶고, 내 생각은 넣지 않아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const lines = [
        '㉠ 우리 동네에는 여러 가지 가게가 있다.',
        '㉡ 빵집에서는 빵을 판다.',
        '㉢ 꽃집에서는 꽃을 판다.',
        '㉣ 문구점에서는 학용품을 판다.',
      ]
      lines.forEach((s, i) => {
        const y = 55 + i * 66
        if (i === 0) a.hl(36, y + 2, tw(a, s, 24, 700) + 8, 16, k(1.6, 2.4))
        a.text(s, 40, y, { size: 24, weight: 700, alpha: k(i * 0.3, i * 0.3 + 0.4) })
      })
      a.text('중심 문장', 610, 55, { size: 24, weight: 900, color: c.kor, alpha: k(2, 2.5) })
      const pb = k(3.7, 4.3)
      a.line(590, 105, 590, 270, { color: c.sub, width: 3, alpha: pb })
      a.line(578, 105, 590, 105, { color: c.sub, width: 3, alpha: pb })
      a.line(578, 270, 590, 270, { color: c.sub, width: 3, alpha: pb })
      a.text('뒷받침 문장', 610, 187, { size: 24, weight: 900, color: c.sub, alpha: pb })
      // 요약
      const ps = k(7.2, 7.8)
      a.box(30, 320, 740, 150, { stroke: c.kor, width: 3, r: 12, alpha: ps })
      a.text('요약', 50, 350, { size: 22, weight: 900, color: c.kor, alpha: ps })
      a.wrap('우리 동네에는 빵집, 꽃집, 문구점 같은 여러 가게가 있다.', 50, 395, 700, { size: 26, weight: 800, lh: 38, alpha: k(7.6, 8.2) })
      a.text('“참 좋은 동네다.” 같은 내 생각은 넣지 않아요.', 50, 445, { size: 22, color: c.red, alpha: k(8.6, 9.1) })
    },
  }

  S['k6-media'] = {
    len: 10,
    steps: [
      [0, '<b>뉴스</b>: 있었던 일을 알리려고 만들어요.'],
      [3, '<b>광고</b>: 사도록 설득해요. 부풀린 말이 있기도 해요.'],
      [6.5, '믿을 만한지 <b>누가 · 언제 · 출처 · 다른 자료</b>를 확인해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const p1 = k(0.2, 0.7)
      a.box(30, 30, 360, 230, { fill: c.paper2, stroke: c.rule, r: 12, alpha: p1 })
      a.text('뉴스', 210, 65, { size: 28, weight: 900, align: 'center', color: c.kor, alpha: p1 })
      a.wrap('우리 시에 오늘 새 놀이터가 문을 열었습니다.', 50, 110, 320, { size: 22, weight: 700, lh: 32, alpha: p1 })
      a.text('목적: 알리기', 210, 230, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(1.2, 1.7) })
      const p2 = k(3.1, 3.6)
      a.box(410, 30, 360, 230, { fill: c.paper2, stroke: c.rule, r: 12, alpha: p2 })
      a.text('광고', 590, 65, { size: 28, weight: 900, align: 'center', color: c.kor, alpha: p2 })
      const ad2 = '누구나 달리기 1등!'
      a.text('이 운동화만 신으면', 430, 110, { size: 24, alpha: p2 })
      a.hl(428, 152, tw(a, ad2, 24) + 4, 16, k(4.3, 4.9))
      a.text(ad2, 430, 150, { size: 24, alpha: p2 })
      a.text('↑ 부풀린 말', 430, 188, { size: 22, color: c.red, alpha: k(4.6, 5) })
      a.text('목적: 설득하기', 590, 230, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(5, 5.5) })
      const checks = ['누가 만들었나', '언제 만들었나', '출처가 있나', '다른 자료와 같나']
      checks.forEach((s, i) => {
        const x = 30 + (i % 2) * 380
        const y = 330 + Math.floor(i / 2) * 80
        const al = k(6.7 + i * 0.5, 7.1 + i * 0.5)
        a.box(x, y - 30, 360, 60, { stroke: c.kor, width: 2, r: 10, alpha: al })
        a.text(`${i + 1}. ${s}`, x + 20, y, { size: 24, weight: 800, alpha: al })
      })
    },
  }

  // ───── 영어
  S['ee-word'] = {
    len: 10,
    steps: [
      [0, '낱말은 <b>묶음</b>으로 외워요: 요일 · 달 · 과일'],
      [3, '여럿이면 끝에 <b>-s / -es</b>: cats, boxes'],
      [6.5, '모양이 바뀌는 낱말: <b>children</b>, <b>feet</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const groups = [
        ['요일', 'Monday', 'Friday'],
        ['달', 'March', 'July'],
        ['과일', 'apple', 'grape'],
      ]
      groups.forEach(([h, w1, w2], i) => {
        const x = 30 + i * 250
        const al = k(0.3 + i * 0.6, 0.8 + i * 0.6)
        a.box(x, 30, 240, 160, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        a.text(h, x + 120, 65, { size: 24, weight: 900, align: 'center', color: c.eng, alpha: al })
        a.text(w1, x + 120, 115, { size: 28, weight: 700, align: 'center', alpha: al })
        a.text(w2, x + 120, 158, { size: 28, weight: 700, align: 'center', alpha: al })
      })
      const p1 = k(3.1, 3.6)
      const p2 = k(4.3, 4.8)
      a.text('끝에 -s / -es', 60, 245, { size: 24, color: c.sub, alpha: p1 })
      segs(a, 60, 310, [['cat → cat'], ['s', c.eng]], { size: 32, alpha: p1 })
      segs(a, 60, 390, [['box → box'], ['es', c.eng]], { size: 32, alpha: p2 })
      const p3 = k(6.6, 7.1)
      const p4 = k(7.8, 8.3)
      a.text('모양이 바뀜', 430, 245, { size: 24, color: c.sub, alpha: p3 })
      segs(a, 430, 310, [['child → '], ['children', c.red]], { size: 32, alpha: p3 })
      segs(a, 430, 390, [['foot → '], ['feet', c.red]], { size: 32, alpha: p4 })
      a.line(400, 225, 400, 420, { color: c.rule, width: 2, alpha: p3 })
    },
  }

  S['ee-verb'] = {
    len: 11,
    steps: [
      [0, '주어에 맞춰 <b>am / are / is</b>'],
      [3.5, 'he · she · it · Tom이면 동사 끝에 <b>-s</b> (have → has)'],
      [7, '물을 때는 <b>Do / Does</b> + 원래 모양'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('주어', 60, 45, { size: 22, color: c.sub })
      a.text('be동사', 380, 45, { size: 22, color: c.sub })
      a.text('일반동사', 540, 45, { size: 22, color: c.sub })
      a.line(40, 70, 760, 70, { color: c.rule, width: 2 })
      const rows = [
        ['I', 'am', 0.2],
        ['you · we · they', 'are', 1],
        ['he · she · it · Tom', 'is', 1.8],
      ]
      rows.forEach(([s, be, at], i) => {
        const y = 110 + i * 60
        const al = k(at, at + 0.4)
        a.text(s, 60, y, { size: 28, alpha: al })
        a.text(be, 380, y, { size: 28, color: c.eng, alpha: al })
        if (i < 2) a.text('like / have', 540, y, { size: 28, alpha: k(3.6, 4) })
        else segs(a, 540, y, [['like'], ['s', c.red], [' / '], ['has', c.red]], { size: 28, alpha: k(4, 4.6) })
      })
      const p = k(7.1, 7.6)
      a.box(150, 300, 500, 170, { fill: c.paper2, stroke: c.rule, r: 12, alpha: p })
      segsC(a, 400, 340, [['Do', c.eng], [' you like milk?']], { size: 32, alpha: p })
      const parts = [['Does', c.eng], [' he '], ['like'], [' milk?']]
      const x0 = 400 - segsW(a, parts, 32) / 2
      const lx = x0 + tw(a, 'Does he ', 32)
      a.hl(lx - 2, 408, tw(a, 'like', 32) + 4, 16, k(8, 8.6))
      segs(a, x0, 400, parts, { size: 32, alpha: k(7.5, 8) })
      a.text('원래 모양', lx + tw(a, 'like', 32) / 2, 448, { size: 22, align: 'center', color: c.marker, alpha: k(8.4, 8.8) })
    },
  }

  S['ee-progressive'] = {
    len: 10,
    steps: [
      [0, '“지금 ~하고 있어요” = <b>be동사 + 동사-ing</b>'],
      [3.5, '대부분 +ing, 끝이 e면 <b>e를 빼고</b> +ing'],
      [7, 'run처럼 <b>모음 하나 + 자음 하나</b>로 끝나면 끝 글자를 한 번 더'],
    ],
    draw(a) {
      const { c, k } = a
      const words = ['The kids', 'are', 'playing', 'now.']
      const labs = ['주어', 'be동사', '동사-ing', '']
      const xs = rowXs(a, words, 30, 14)
      words.forEach((s, i) => {
        const al = k(i * 0.5, i * 0.5 + 0.4)
        const hot = i === 1 || i === 2
        chip(a, xs[i][0], 80, s, { size: 30, alpha: al, stroke: hot ? c.eng : c.ink, color: hot ? c.eng : c.ink, bw: hot ? 3 : 2 })
        if (labs[i]) a.text(labs[i], xs[i][0] + xs[i][1] / 2, 135, { size: 22, align: 'center', color: c.sub, alpha: k(1.8, 2.3) })
      })
      const cards = [
        ['play', [['play'], ['ing', c.eng]], '+ing', 3.6, null],
        ['make', [['mak'], ['ing', c.eng]], 'e 빼고 +ing', 4.8, 'mak'],
        ['run', [['run'], ['n', c.red], ['ing', c.eng]], 'n 한 번 더', 7.2, null],
      ]
      cards.forEach(([w0, parts, lab, at, cut], i) => {
        const x = 30 + i * 255
        const al = k(at, at + 0.4)
        a.box(x, 190, 230, 270, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        const cx = x + 115
        a.text(w0, cx, 240, { size: 34, align: 'center', alpha: al })
        if (cut) {
          const x0 = cx - tw(a, w0, 34) / 2 + tw(a, cut, 34)
          a.strike(x0 + 2, 240, tw(a, 'e', 34) - 4, k(at + 0.4, at + 0.8))
        }
        a.arrow(cx, 270, cx, 320, { color: c.sub, width: 3, p: k(at + 0.6, at + 1) })
        segsC(a, cx, 355, parts, { size: 34, alpha: k(at + 1, at + 1.4) })
        a.text(lab, cx, 420, { size: 22, align: 'center', color: c.sub, alpha: k(at + 1.2, at + 1.6) })
      })
    },
  }

  S['ee-reading'] = {
    len: 10,
    steps: [
      [0, '빈칸 문제는 <b>묻는 말</b>부터: Can you ~? 해 줄 수 있니?'],
      [3.5, '빈칸 <b>뒤에 오는 말</b>도 봐요: 피아노 수업이 있대요.'],
      [7, "그래서 답은 <b>Sorry, I can't.</b>"],
    ],
    draw(a) {
      const { c, k } = a
      a.hl(58 + tw(a, 'A: ', 30), 80, tw(a, 'Can you', 30) + 4, 16, k(0.5, 1.2))
      a.text('A: Can you come to my party?', 60, 70, { size: 30 })
      a.text('B:', 60, 150, { size: 30 })
      const filled = k(7.6, 8)
      a.box(110, 122, 300, 56, { stroke: filled > 0.5 ? c.green : c.sub, width: 2, r: 8, dash: filled > 0.5 ? undefined : [6, 6] })
      a.text("Sorry, I can't.", 260, 150, { size: 30, align: 'center', color: c.eng, alpha: filled })
      a.hl(108, 228, tw(a, 'I have a piano lesson today.', 30) + 4, 16, k(3.7, 4.5))
      a.text('I have a piano lesson today.', 110, 218, { size: 30 })
      const opts = ['① Sure, I can.', "② Sorry, I can't."]
      opts.forEach((s, i) => {
        const x = 60 + i * 360
        const w = chip(a, x, 330, s, { size: 28, stroke: c.rule })
        if (i === 0) a.strike(x + 10, 330, w - 20, k(7.1, 7.6))
        else {
          const p = k(7.2, 7.7)
          if (p > 0) a.box(x - 6, 296, w + 12, 68, { stroke: c.green, width: 4, r: 14, alpha: p })
        }
      })
      a.text('뒤에 오는 말과 이어지는 대답!', 400, 430, { size: 26, weight: 900, align: 'center', color: c.eng, alpha: k(8.2, 8.7) })
    },
  }

  S['ee-phonics'] = {
    len: 10,
    steps: [
      [0, '알파벳 26자의 <b>차례</b>를 익혀요.'],
      [3, '첫소리가 같으면 첫 글자가 같아요: <b>b</b>ag, <b>b</b>all, <b>b</b>us'],
      [6.5, '가운데 소리도 들어 봐요: b-<b>e</b>-d, [에] 소리는 e'],
    ],
    draw(a) {
      const { c, k } = a
      const n = Math.round(26 * k(0.2, 2.6))
      for (let i = 0; i < n; i++) {
        const x = 50 + i * 28
        a.text(String.fromCharCode(65 + i), x, 55, { size: 26, weight: 900, align: 'center', color: c.eng })
        a.text(String.fromCharCode(97 + i), x, 95, { size: 24, weight: 700, align: 'center', color: c.sub })
      }
      const ws = ['bag', 'ball', 'bus']
      ws.forEach((w, i) => {
        const x = 70 + i * 240
        const al = k(3.1 + i * 0.5, 3.5 + i * 0.5)
        a.box(x, 160, 180, 90, { fill: c.paper2, stroke: c.rule, r: 12, alpha: al })
        segsC(a, x + 90, 205, [['b', c.red], [w.slice(1)]], { size: 38, alpha: al })
      })
      a.text('첫소리 [브] = b', 400, 290, { size: 26, weight: 900, align: 'center', color: c.red, alpha: k(4.8, 5.3) })
      const letters = ['b', 'e', 'd']
      const sounds = ['[브]', '[에]', '[드]']
      letters.forEach((l, i) => {
        const x = 230 + i * 100
        const al = k(6.6 + i * 0.4, 7 + i * 0.4)
        if (i === 1) a.box(x, 340, 90, 80, { fill: c.paper2, r: 10, alpha: al })
        a.box(x, 340, 90, 80, { stroke: i === 1 ? c.eng : c.ink, width: i === 1 ? 3 : 2, r: 10, alpha: al })
        a.text(l, x + 45, 380, { size: 42, weight: 900, align: 'center', color: i === 1 ? c.eng : c.ink, alpha: al })
        a.text(sounds[i], x + 45, 450, { size: 22, align: 'center', color: c.sub, alpha: al })
      })
      a.text('→ bed', 540, 380, { size: 36, weight: 900, alpha: k(8, 8.4) })
    },
  }

  S['ee-express'] = {
    len: 10,
    steps: [
      [0, '처음 만나면: Nice to meet you. → ~, <b>too</b>.'],
      [2.5, "기분: How are you? → I'm happy."],
      [5, "좋아하는 것: What's your favorite ~? → I like ~."],
      [7.5, "시각: What time is it? → It's four <b>o'clock</b>."],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        ['Nice to meet you.', 'Nice to meet you, too.', '처음 만날 때', 0.3],
        ['How are you?', "I'm happy.", '기분', 2.8],
        ["What's your favorite color?", 'I like blue.', '좋아하는 것', 5.3],
        ['What time is it?', "It's four o'clock.", '시각', 7.8],
      ]
      rows.forEach(([q, ans, lab, at], i) => {
        const y = 65 + i * 110
        const al = k(at, at + 0.4)
        a.text(q, 40, y, { size: 26, alpha: al })
        a.text(lab, 40, y + 38, { size: 22, color: c.sub, alpha: al })
        a.arrow(405, y, 450, y, { color: c.sub, width: 3, p: k(at + 0.5, at + 0.9) })
        a.text(ans, 465, y, { size: 26, color: c.eng, alpha: k(at + 0.9, at + 1.3) })
      })
    },
  }

  S['ee-place'] = {
    len: 10,
    steps: [
      [0, '<b>on</b> 위에 · <b>under</b> 아래에 · <b>next to</b> 옆에'],
      [3.5, '길 안내: <b>Go straight</b> → <b>Turn right</b>'],
      [7, "<b>It's on your left.</b> 왼쪽에 있어요."],
    ],
    draw(a) {
      const { c, k } = a
      // 책상과 공
      a.line(30, 380, 400, 380, { color: c.rule, width: 2 })
      a.line(80, 250, 320, 250, { color: c.ink, width: 6 })
      a.line(100, 250, 100, 380, { color: c.ink, width: 4 })
      a.line(300, 250, 300, 380, { color: c.ink, width: 4 })
      const balls = [
        [200, 228, 'on', 200, 185, 0.3],
        [200, 360, 'under', 200, 425, 1.2],
        [360, 360, 'next to', 360, 425, 2.1],
      ]
      balls.forEach(([x, y, lab, lx, ly, at]) => {
        const al = k(at, at + 0.4)
        a.dot(x, y, { r: 18, color: c.eng, alpha: al })
        a.text(lab, lx, ly, { size: 26, weight: 900, align: 'center', color: c.eng, alpha: al })
      })
      // 길 지도
      const pm = k(3.5, 3.9)
      a.line(500, 460, 500, 280, { color: c.rule, width: 14, alpha: pm })
      a.line(493, 280, 770, 280, { color: c.rule, width: 14, alpha: pm })
      a.dot(500, 450, { r: 9, color: c.ink, alpha: pm })
      a.text('start', 520, 450, { size: 22, color: c.sub, alpha: pm })
      a.arrow(500, 440, 500, 292, { color: c.eng, width: 4, p: k(3.9, 4.8) })
      a.text('Go straight', 515, 360, { size: 22, weight: 900, color: c.eng, alpha: k(4.4, 4.8) })
      a.arrow(512, 280, 700, 280, { color: c.eng, width: 4, p: k(5, 5.9) })
      a.text('Turn right', 440, 240, { size: 22, weight: 900, color: c.eng, alpha: k(5, 5.4) })
      const pl = k(7.1, 7.6)
      a.box(640, 150, 120, 90, { fill: c.paper2, stroke: c.ink, width: 2, r: 8, alpha: pl })
      a.text('library', 700, 195, { size: 24, weight: 900, align: 'center', alpha: pl })
      a.text("It's on your left.", 555, 115, { size: 24, weight: 900, color: c.eng, alpha: k(7.6, 8.1) })
    },
  }

  S['ee-past'] = {
    len: 10,
    steps: [
      [0, '지난 일은 끝에 <b>-ed</b>: play → played'],
      [3, '모양이 바뀌는 말: go → <b>went</b>, eat → <b>ate</b>, see → <b>saw</b>'],
      [6.5, '앞으로 할 일은 <b>will</b> + 원래 모양'],
    ],
    draw(a) {
      const { c, k } = a
      a.arrow(40, 90, 760, 90, { color: c.sub, width: 3 })
      const ticks = [
        [150, 'yesterday'],
        [400, 'today'],
        [650, 'tomorrow'],
      ]
      ticks.forEach(([x, s]) => {
        a.line(x, 80, x, 100, { color: c.sub, width: 3 })
        a.text(s, x, 50, { size: 24, weight: 800, align: 'center', color: c.sub })
      })
      segsC(a, 150, 160, [['I play'], ['ed', c.eng], [' soccer.']], { size: 26, alpha: k(0.4, 0.9) })
      const irr = [
        ['go', 'went', 3.2],
        ['eat', 'ate', 3.9],
        ['see', 'saw', 4.6],
      ]
      irr.forEach(([w0, w1, at], i) => {
        const y = 250 + i * 70
        segs(a, 60, y, [[w0 + ' → '], [w1, c.red]], { size: 30, alpha: k(at, at + 0.4) })
      })
      const pf = k(6.6, 7.1)
      segsC(a, 650, 160, [['I '], ['will', c.eng], [' play soccer.']], { size: 26, alpha: pf })
      a.text('will + 원래 모양', 650, 210, { size: 22, align: 'center', color: c.eng, alpha: k(7.3, 7.8) })
    },
  }

  S['ee-compare'] = {
    len: 10,
    steps: [
      [0, '두 개를 견줄 때: <b>tall → taller</b> + <b>than</b>(~보다)'],
      [3.5, 'big → <b>bigger</b>(끝 글자 한 번 더), easy → <b>easier</b>(y는 i로)'],
      [7, 'than <b>앞</b>이 더 그런 쪽이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const g = k(0.2, 1.2)
      a.line(40, 400, 360, 400, { color: c.rule, width: 2 })
      a.box(80, 400 - 260 * g, 100, 260 * g, { fill: c.eng, r: 0, alpha: 0.75 })
      a.box(220, 400 - 180 * g, 100, 180 * g, { fill: c.paper2, r: 0 })
      a.box(220, 400 - 180 * g, 100, 180 * g, { stroke: c.ink, width: 2, r: 0 })
      a.text('Mina', 130, 430, { size: 26, weight: 900, align: 'center' })
      a.text('Sam', 270, 430, { size: 26, weight: 900, align: 'center' })
      const ps = k(1, 1.6)
      const parts = [['Mina is tall'], ['er', c.eng], [' '], ['than', c.eng], [' Sam.']]
      segs(a, 390, 80, parts, { size: 30, alpha: ps })
      a.text('미나가 샘보다 키가 커요.', 390, 125, { size: 22, color: c.sub, alpha: ps })
      const rules = [
        [[['tall'], ['er', c.eng]], 'tall →', 3.6],
        [[['big'], ['g', c.red], ['er', c.eng]], 'big →', 4.4],
        [[['eas'], ['i', c.red], ['er', c.eng]], 'easy →', 5.2],
      ]
      rules.forEach(([p, head, at], i) => {
        const y = 200 + i * 60
        const al = k(at, at + 0.4)
        a.text(head, 390, y, { size: 30, alpha: al })
        segs(a, 390 + tw(a, 'easy → ', 30), y, p, { size: 30, alpha: al })
      })
      const pk = k(7.2, 7.7)
      if (pk > 0) a.box(70, 130, 120, 280, { stroke: c.green, width: 4, r: 10, alpha: pk })
      a.text('than 앞(Mina)이 더 커요', 390, 410, { size: 24, weight: 900, color: c.green, alpha: k(7.6, 8.1) })
    },
  }

  S['ee-ability'] = {
    len: 10.5,
    steps: [
      [0, "할 수 있다 <b>I can</b> ~ / 할 수 없다 <b>I can't</b> ~"],
      [3.5, "<b>Can you</b> ~? → Yes, I can. / No, I can't."],
      [7, '<b>Can I</b> ~? (해도 돼요?) → Sure. Here you are.'],
    ],
    draw(a) {
      const { c, k } = a
      const p1 = k(0.2, 0.7)
      const p2 = k(1.2, 1.7)
      segs(a, 60, 70, [['I '], ['can', c.green], [' swim.']], { size: 30, alpha: p1 })
      a.text('할 수 있다', 60, 112, { size: 22, color: c.sub, alpha: p1 })
      segs(a, 430, 70, [['I '], ["can't", c.red], [' skate.']], { size: 30, alpha: p2 })
      a.text('할 수 없다', 430, 112, { size: 22, color: c.sub, alpha: p2 })
      a.line(40, 150, 760, 150, { color: c.rule, width: 2 })
      const q = k(3.6, 4)
      segs(a, 60, 220, [['Can you', c.eng], [' swim?']], { size: 30, alpha: q })
      a.text('할 수 있니?', 60, 262, { size: 22, color: c.sub, alpha: q })
      a.arrow(300, 220, 400, 195, { color: c.sub, width: 3, p: k(4.2, 4.6) })
      a.arrow(300, 220, 400, 250, { color: c.sub, width: 3, p: k(4.2, 4.6) })
      a.text('Yes, I can.', 420, 190, { size: 28, color: c.green, alpha: k(4.6, 5) })
      a.text("No, I can't.", 420, 250, { size: 28, color: c.red, alpha: k(5, 5.4) })
      a.line(40, 300, 760, 300, { color: c.rule, width: 2 })
      const r = k(7.1, 7.5)
      segs(a, 60, 360, [['Can I', c.eng], [' use your pen?']], { size: 30, alpha: r })
      a.text('해도 돼요?', 60, 402, { size: 22, color: c.sub, alpha: r })
      a.arrow(370, 360, 420, 360, { color: c.sub, width: 3, p: k(7.6, 8) })
      a.text('Sure. Here you are.', 435, 360, { size: 28, color: c.green, alpha: k(8, 8.4) })
      a.text('can 뒤에는 원래 모양', 400, 455, { size: 24, weight: 900, align: 'center', color: c.marker, alpha: k(8.8, 9.3) })
    },
  }

  S['ee-future'] = {
    len: 10,
    steps: [
      [0, '앞으로 할 일: <b>will</b> + 원래 모양'],
      [3.5, '<b>be going to</b> + 원래 모양도 같은 뜻이에요.'],
      [7, 'tomorrow, next week처럼 <b>앞으로의 때</b>와 함께 써요.'],
    ],
    draw(a) {
      const { c, k } = a
      const line = (words, hot, base, y, at) => {
        const xs = rowXs(a, words, 28, 12)
        words.forEach((s, i) => {
          const al = k(at + i * 0.3, at + i * 0.3 + 0.4)
          const isHot = i === hot
          const isBase = i === base
          chip(a, xs[i][0], y, s, {
            size: 28,
            alpha: al,
            stroke: isHot ? c.eng : isBase ? c.amber : c.ink,
            color: isHot ? c.eng : c.ink,
            bw: isHot || isBase ? 3 : 2,
          })
        })
        const p = k(at + 1.6, at + 2)
        a.text('원래 모양', xs[base][0] + xs[base][1] / 2, y + 52, { size: 22, align: 'center', color: c.amber, alpha: p })
      }
      line(['I', 'will', 'visit', 'my uncle.'], 1, 2, 80, 0.2)
      line(['I', 'am going to', 'buy', 'a new bag.'], 1, 2, 230, 3.6)
      const pt = k(7.1, 7.5)
      a.text('앞으로의 때', 400, 345, { size: 22, align: 'center', color: c.sub, alpha: pt })
      const ts = ['tomorrow', 'next week', 'this Saturday']
      const xs = rowXs(a, ts, 26, 20)
      ts.forEach((s, i) => chip(a, xs[i][0], 400, s, { size: 26, alpha: k(7.3 + i * 0.4, 7.7 + i * 0.4), stroke: c.eng, color: c.eng }))
    },
  }
})()

// mid 중학 개념 장면 (중1~중3 수학 · 영어 · 국어): 도형 · 그래프 · 문장 조각으로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  const D = PI / 180
  const closed = (pts) => pts.concat([pts[0]])
  // 부채꼴: 가운데 점 + 호 (a0~a1, 라디안)
  function sector(cx, cy, r, a0, a1, n = 24) {
    const pts = [[cx, cy]]
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)])
    }
    return pts
  }
  function arcPts(cx, cy, r, a0, a1, n = 40) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)])
    }
    return pts
  }
  // 꼭짓점 v에서 p1, p2 사이(작은 쪽) 각을 칠하고, 가운데 방향(라디안)을 돌려준다
  function angleMark(a, v, p1, p2, r, col, al = 1) {
    const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0])
    const a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0])
    let d = a2 - a1
    while (d > PI) d -= 2 * PI
    while (d < -PI) d += 2 * PI
    if (al > 0.001) a.fillPoly(sector(v[0], v[1], r, a1, a1 + d), col, 0.6 * al)
    return a1 + d / 2
  }
  const at = (v, ang, r) => [v[0] + r * Math.cos(ang), v[1] + r * Math.sin(ang)]
  // 직각 표시
  function rightMark(a, v, d1, d2, s = 16, o = {}) {
    const p1 = [v[0] + d1[0] * s, v[1] + d1[1] * s]
    const p3 = [v[0] + d2[0] * s, v[1] + d2[1] * s]
    const p2 = [p1[0] + d2[0] * s, p1[1] + d2[1] * s]
    a.poly([p1, p2, p3], { color: o.color || a.c.ink, width: 2, alpha: o.alpha ?? 1 })
  }
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.35 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 [x, w] 목록
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14, minW = 0) {
    const ws = list.map((s) => Math.max(minW, tw(a, s, size) + pad * 2))
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 색을 나눈 문장 한 줄: parts = [[글, 색]], 가운데 맞춤. 조각마다 [x, w] 돌려줌
  function segs(a, parts, cx, y, o = {}) {
    const size = o.size || 26
    const weight = o.weight || 800
    const ws = parts.map(([s]) => a.width(s, { size, weight }))
    const total = ws.reduce((p, q) => p + q, 0)
    let x = o.left ?? cx - total / 2
    return parts.map(([s, col], i) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      const r = [x, ws[i]]
      x += ws[i]
      return r
    })
  }
  // 아래 괄호 (끝이 위로)
  function under(a, x1, x2, y, o = {}) {
    a.poly(
      [
        [x1, y - 10],
        [x1, y],
        [x2, y],
        [x2, y - 10],
      ],
      { color: o.color || a.c.sub, width: 3, alpha: o.alpha ?? 1 },
    )
  }

  // ───── 중1 수학
  S['m1-angle'] = {
    len: 10,
    steps: [
      [0, '두 직선이 만나면 마주 보는 <b>맞꼭지각</b>끼리 크기가 같아요.'],
      [3.4, '평행한 두 직선을 다른 직선이 지나면 <b>동위각</b>이 같아요.'],
      [6.6, '엇갈린 자리의 <b>엇각</b>도 같아요. 이웃한 두 각의 합은 180°'],
    ],
    draw(a) {
      const { c, k } = a
      // 왼쪽: 맞꼭지각
      const O = [200, 250]
      const d1 = -20 * D
      const d2 = 50 * D
      const L = 165
      a.text('두 직선이 만날 때', 200, 50, { size: 24, color: c.sub, align: 'center' })
      a.line(...at(O, d1 + PI, L), ...at(O, d1, L), { width: 3 })
      a.line(...at(O, d2 + PI, L), ...at(O, d2, L), { width: 3 })
      const m1 = k(0.4, 1.2)
      a.fillPoly(sector(O[0], O[1], 48, d1, d2), c.amber, 0.6 * m1)
      a.fillPoly(sector(O[0], O[1], 48, d1 + PI, d2 + PI), c.amber, 0.6 * m1)
      a.fillPoly(sector(O[0], O[1], 34, d2, d1 + PI), c.rule, 0.6 * k(1.6, 2.2))
      a.fillPoly(sector(O[0], O[1], 34, d2 + PI, d1 + 2 * PI), c.rule, 0.6 * k(1.6, 2.2))
      a.text('70°', ...at(O, (d1 + d2) / 2, 78), { size: 24, weight: 900, align: 'center', color: c.amber, alpha: m1 })
      a.text('70°', ...at(O, (d1 + d2) / 2 + PI, 78), { size: 24, weight: 900, align: 'center', color: c.amber, alpha: m1 })
      a.text('110°', ...at(O, (d2 + d1 + PI) / 2, 66), { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(1.6, 2.2) })
      a.text('110°', ...at(O, (d2 + d1 + PI) / 2 + PI, 66), { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(1.6, 2.2) })
      a.text('맞꼭지각 70° = 70°', 200, 455, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(2, 2.6) })

      // 오른쪽: 평행선
      const al = k(3.4, 4)
      a.text('평행선과 다른 한 직선', 600, 50, { size: 24, color: c.sub, align: 'center', alpha: al })
      const yl = 170
      const ym = 340
      a.line(430, yl, 770, yl, { width: 3, alpha: al })
      a.line(430, ym, 770, ym, { width: 3, alpha: al })
      a.text('l', 445, yl - 20, { size: 24, weight: 900, font: a.MATH, alpha: al })
      a.text('m', 445, ym - 20, { size: 24, weight: 900, font: a.MATH, alpha: al })
      const P = [560, yl]
      const Q = [658, ym]
      const dx = Q[0] - P[0]
      const dy = Q[1] - P[1]
      a.line(P[0] - dx * 0.45, P[1] - dy * 0.45, Q[0] + dx * 0.4, Q[1] + dy * 0.4, { width: 3, alpha: al })
      const tA = Math.atan2(dy, dx)
      // 동위각 (오른쪽 아래)
      const g = k(3.8, 4.6)
      const e = k(6.6, 7.4)
      const pc = e > 0.5 ? c.marker : c.green
      a.fillPoly(sector(P[0], P[1], 40, 0, tA), pc, 0.6 * g)
      a.fillPoly(sector(Q[0], Q[1], 40, 0, tA), c.green, 0.6 * g * (1 - k(6.6, 7.2)))
      a.text('60°', ...at(P, tA / 2, 64), { size: 24, weight: 900, align: 'center', color: pc, alpha: g })
      a.text('60°', ...at(Q, tA / 2, 64), { size: 24, weight: 900, align: 'center', color: c.green, alpha: g * (1 - k(6.6, 7.2)) })
      a.text('동위각', 730, 255, { size: 24, weight: 900, color: c.green, align: 'center', alpha: g * (1 - k(6.6, 7.2)) })
      // 엇각 (Q의 왼쪽 위)
      a.fillPoly(sector(Q[0], Q[1], 40, PI, PI + tA), c.marker, 0.6 * e)
      a.text('60°', ...at(Q, PI + tA / 2, 64), { size: 24, weight: 900, align: 'center', color: c.marker, alpha: e })
      a.text('엇각', 520, 300, { size: 24, weight: 900, color: c.marker, align: 'center', alpha: e })
      // 이웃한 각 120°
      const n = k(7.8, 8.4)
      a.fillPoly(sector(P[0], P[1], 30, tA - PI, 0), c.rule, 0.7 * n)
      a.text('120°', ...at(P, (tA - PI) / 2, 62), { size: 22, weight: 800, align: 'center', color: c.sub, alpha: n })
      a.text('l ∥ m', 740, 110, { size: 24, weight: 900, align: 'center', alpha: al })
      a.text('60° + 120° = 180°', 600, 455, { size: 24, weight: 900, align: 'center', color: c.marker, alpha: n })
    },
  }

  S['m1-polygon'] = {
    len: 10,
    steps: [
      [0, '육각형의 한 꼭짓점에서 대각선을 그으면 삼각형 <b>4개</b>(6 − 2)'],
      [3.4, '내각의 합 = 180° × 4 = <b>720°</b>'],
      [6.2, '대각선은 꼭짓점마다 3개씩, 모두 6 × 3 ÷ 2 = <b>9개</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      const V = []
      for (let i = 0; i < 6; i++) V.push([260 + 180 * Math.cos((-90 + 60 * i) * D), 250 + 180 * Math.sin((-90 + 60 * i) * D)])
      const fade = 1 - 0.6 * k(6.2, 6.8)
      for (let i = 0; i < 4; i++) {
        const al = k(0.6 + i * 0.6, 1.1 + i * 0.6)
        const tri = [V[0], V[i + 1], V[i + 2]]
        a.fillPoly(tri, i % 2 ? c.amber : c.math, 0.35 * al * fade)
        const gx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3
        const gy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3
        a.text(String(i + 1), gx, gy, { size: 26, weight: 900, align: 'center', alpha: al * fade })
      }
      for (let i = 2; i <= 4; i++) a.line(V[0][0], V[0][1], V[i][0], V[i][1], { color: c.marker, width: 3, alpha: k(0.4, 0.8) })
      // 나머지 대각선
      const rest = [
        [1, 3],
        [1, 4],
        [1, 5],
        [2, 4],
        [2, 5],
        [3, 5],
      ]
      rest.forEach(([p, q], j) =>
        a.line(V[p][0], V[p][1], V[q][0], V[q][1], { color: c.marker, width: 3, alpha: k(6.6 + j * 0.25, 6.9 + j * 0.25) }),
      )
      a.poly(closed(V), { width: 3 })
      V.forEach((v) => a.dot(v[0], v[1], { r: 5 }))
      a.text('삼각형 4개', 490, 120, { size: 30, weight: 900, alpha: k(2.6, 3) })
      a.text('180° × (6 − 2)', 490, 200, { size: 30, weight: 900, alpha: k(3.4, 3.8) })
      a.text('= 720°', 490, 255, { size: 32, weight: 900, color: c.math, alpha: k(4, 4.4) })
      a.text('대각선 6 × 3 ÷ 2', 490, 345, { size: 30, weight: 900, alpha: k(6.4, 6.8) })
      a.text('= 9개', 490, 400, { size: 32, weight: 900, color: c.marker, alpha: k(8.3, 8.7) })
      if (t > 8.3) a.text('(외각의 합은 늘 360°)', 490, 455, { size: 22, color: c.sub, alpha: k(8.6, 9) })
    },
  }

  S['m1-sector'] = {
    len: 10,
    steps: [
      [0, '반지름 6 cm, 중심각이 60°인 부채꼴이에요.'],
      [2.8, '중심각을 2배(120°)로 하면 호의 길이도, 넓이도 <b>2배</b>'],
      [6, '호 = 2πr × (중심각/360), 넓이 = πr² × (중심각/360)'],
    ],
    draw(a) {
      const { c, k } = a
      const cx = 220
      const cy = 260
      const r = 165
      const th = 60 + 60 * k(2.8, 4.4)
      a.ring(cx, cy, r, { color: c.rule, width: 2 })
      const a0 = -PI / 2
      const a1 = a0 + th * D
      a.fillPoly(sector(cx, cy, r, a0, a1), c.math, 0.35)
      a.line(cx, cy, cx + r * Math.cos(a0), cy + r * Math.sin(a0), { width: 3 })
      a.line(cx, cy, cx + r * Math.cos(a1), cy + r * Math.sin(a1), { width: 3 })
      a.poly(arcPts(cx, cy, r, a0, a1), { color: c.red, width: 6 })
      a.fillPoly(sector(cx, cy, 34, a0, a1), c.amber, 0.7)
      a.text(`${Math.round(th)}°`, ...at([cx, cy], (a0 + a1) / 2, 62), { size: 24, weight: 900, align: 'center' })
      a.dot(cx, cy, { r: 5 })
      a.text('6 cm', cx - 44, cy - 80, { size: 22, weight: 800, color: c.sub, align: 'center' })
      const two = k(4.4, 4.8)
      const arc = two > 0.5 ? '4π' : '2π'
      const area = two > 0.5 ? '12π' : '6π'
      a.text(`중심각 ${Math.round(th)}°`, 440, 100, { size: 28, weight: 900 })
      a.text(`호의 길이 ${arc} cm`, 440, 160, { size: 28, weight: 900, color: c.red })
      a.text(`넓이 ${area} cm²`, 440, 220, { size: 28, weight: 900, color: c.math })
      a.text('← 둘 다 2배', 640, 190, { size: 24, weight: 900, color: c.marker, alpha: k(4.8, 5.2) * (1 - k(6, 6.4)) })
      a.text('호 = 12π × 120/360', 440, 320, { size: 24, weight: 800, alpha: k(6.2, 6.6) })
      a.text('= 4π cm', 640, 360, { size: 24, weight: 900, color: c.red, alpha: k(6.6, 7) })
      a.text('넓이 = 36π × 120/360', 440, 410, { size: 24, weight: 800, alpha: k(7.4, 7.8) })
      a.text('= 12π cm²', 640, 450, { size: 24, weight: 900, color: c.math, alpha: k(7.8, 8.2) })
    },
  }

  S['m1-solid'] = {
    len: 11,
    steps: [
      [0, '반지름 3 cm, 높이 5 cm인 원기둥을 펼쳐요.'],
      [3, '옆면은 직사각형: 가로 = 밑면의 둘레 6π, 세로 = 높이 5'],
      [6.4, '겉넓이 = 9π × 2 + 30π = <b>48π cm²</b>, 부피 = 9π × 5 = <b>45π cm³</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      // 원기둥
      const cx = 130
      const rx = 70
      const ry = 20
      const yt = 140
      const yb = 330
      const ell = (y, a0, a1) => {
        const p = []
        for (let i = 0; i <= 40; i++) {
          const q = a0 + ((a1 - a0) * i) / 40
          p.push([cx + rx * Math.cos(q), y + ry * Math.sin(q)])
        }
        return p
      }
      a.fillPoly([...ell(yt, PI, 0), ...ell(yb, 0, PI)], c.math, 0.2)
      a.fillPoly(ell(yt, 0, 2 * PI), c.amber, 0.45)
      a.poly(ell(yt, 0, 2 * PI), { width: 3 })
      a.poly(ell(yb, 0, PI), { width: 3 })
      a.poly(ell(yb, PI, 2 * PI), { width: 2, dash: [6, 6], color: c.sub })
      a.line(cx - rx, yt, cx - rx, yb, { width: 3 })
      a.line(cx + rx, yt, cx + rx, yb, { width: 3 })
      a.line(cx, yt, cx + rx, yt, { color: c.red, width: 2 })
      a.text('3', cx + 35, yt - 38, { size: 24, weight: 900, color: c.red, align: 'center' })
      a.text('5', cx + rx + 24, (yt + yb) / 2, { size: 24, weight: 900, align: 'center' })
      // 전개도
      const p = k(1.2, 2.8)
      const x0 = 300
      const W = 400
      const y0 = 175
      const Hh = 150
      const R = 64
      a.box(x0, y0, W * p, Hh, { fill: c.math, alpha: 0.25 * p, r: 0 })
      a.box(x0, y0, W * p, Hh, { stroke: c.ink, width: 3, alpha: p, r: 0 })
      const cp = k(2.2, 2.8)
      a.fillPoly(sector(400, y0 - R, R, 0, 2 * PI, 48).slice(1), c.amber, 0.45 * cp)
      a.ring(400, y0 - R, R, { color: c.ink, width: 3, alpha: cp })
      a.fillPoly(sector(400, y0 + Hh + R, R, 0, 2 * PI, 48).slice(1), c.amber, 0.45 * cp)
      a.ring(400, y0 + Hh + R, R, { color: c.ink, width: 3, alpha: cp })
      a.text('9π', 400, y0 - R, { size: 26, weight: 900, align: 'center', alpha: k(6.4, 6.8) })
      a.text('9π', 400, y0 + Hh + R, { size: 26, weight: 900, align: 'center', alpha: k(6.4, 6.8) })
      a.text('가로 6π (밑면의 둘레)', 500, y0 + 45, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(3, 3.5) })
      a.text('세로 5', x0 + W + 40, y0 + Hh / 2, { size: 24, weight: 900, align: 'center', alpha: k(3.5, 4) })
      a.text('옆넓이 6π × 5 = 30π', 500, y0 + 105, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(4.4, 4.9) })
      if (t > 6.4) {
        a.text('겉넓이 48π cm²', 30, 410, { size: 26, weight: 900, color: c.math, alpha: k(6.6, 7) })
        a.text('부피 45π cm³', 30, 455, { size: 26, weight: 900, color: c.green, alpha: k(8, 8.4) })
      }
    },
  }

  S['m1-stat'] = {
    len: 10,
    steps: [
      [0, '20명의 운동 시간을 10분 간격 계급으로 나눈 히스토그램이에요.'],
      [3, '상대도수 = 도수 ÷ 20. 8명인 계급은 8 ÷ 20 = <b>0.4</b>'],
      [6.4, '상대도수를 모두 더하면 0.1 + 0.25 + 0.4 + 0.25 = <b>1</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const ox = 120
      const oy = 390
      const bw = 115
      const u = 30
      const f = [2, 5, 8, 5]
      const rel = ['0.1', '0.25', '0.4', '0.25']
      a.line(ox, oy, ox + bw * 4 + 20, oy, { width: 3 })
      a.line(ox, oy, ox, oy - 8 * u - 30, { width: 3 })
      for (let v = 2; v <= 8; v += 2) {
        a.text(String(v), ox - 14, oy - v * u, { size: 22, align: 'right', color: c.sub })
        a.line(ox - 5, oy - v * u, ox, oy - v * u, { width: 2 })
      }
      a.text('(명)', ox - 14, oy - 8 * u - 40, { size: 22, align: 'right', color: c.sub })
      for (let i = 0; i <= 4; i++) a.text(String(i * 10), ox + bw * i, oy + 24, { size: 22, align: 'center', color: c.sub })
      a.text('(분)', ox + bw * 4 + 50, oy + 24, { size: 22, align: 'center', color: c.sub })
      f.forEach((n, i) => {
        const h = n * u * k(0.3 + i * 0.4, 0.9 + i * 0.4)
        const x = ox + bw * i
        const hot = i === 2 && a.t > 3
        a.box(x, oy - h, bw, h, { fill: hot ? c.amber : c.math, alpha: 0.45, r: 0 })
        a.box(x, oy - h, bw, h, { stroke: c.ink, width: 2, r: 0 })
        a.text(String(n), x + bw / 2, oy - n * u - 18, { size: 24, weight: 900, align: 'center', alpha: k(0.9 + i * 0.4, 1.2 + i * 0.4) })
        const ra = i === 2 ? k(3.4, 3.8) : k(4.6 + i * 0.3, 4.9 + i * 0.3)
        a.text(rel[i], x + bw / 2, oy + 62, { size: 26, weight: 900, align: 'center', color: c.green, alpha: ra })
      })
      a.text('상대도수', ox - 14, oy + 62, { size: 22, weight: 800, align: 'right', color: c.green, alpha: k(3.4, 3.8) })
      a.text('8 ÷ 20 = 0.4', 670, 150, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(3.6, 4) })
      a.text('합계 20명', 670, 240, { size: 26, weight: 900, align: 'center', alpha: k(1.8, 2.2) })
      a.text('상대도수의 합', 670, 320, { size: 26, weight: 900, align: 'center', color: c.green, alpha: k(6.6, 7) })
      a.text('= 1', 670, 370, { size: 34, weight: 900, align: 'center', color: c.green, alpha: k(7.4, 7.8) })
    },
  }

  // ───── 중2 수학
  S['m2-shape'] = {
    len: 11,
    steps: [
      [0, 'AB = AC인 이등변삼각형은 두 밑각 ∠B, ∠C의 크기가 같아요.'],
      [3.6, '평행사변형은 두 쌍의 대변의 길이가 각각 같고,'],
      [6.2, '두 쌍의 대각의 크기도 각각 같아요.'],
      [8.4, '두 대각선은 서로 다른 것을 이등분해요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 이등변삼각형
      const A = [200, 121]
      const B = [70, 400]
      const C = [330, 400]
      a.poly(closed([A, B, C]), { width: 3 })
      const tick = (p, q, n, col, al) => {
        const mx = (p[0] + q[0]) / 2
        const my = (p[1] + q[1]) / 2
        const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + PI / 2
        for (let i = 0; i < n; i++) {
          const o = (i - (n - 1) / 2) * 8
          const cx = mx + Math.cos(ang - PI / 2) * o
          const cy = my + Math.sin(ang - PI / 2) * o
          a.line(cx - Math.cos(ang) * 9, cy - Math.sin(ang) * 9, cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9, {
            color: col,
            width: 3,
            alpha: al,
          })
        }
      }
      tick(A, B, 1, c.red, k(0.3, 0.8))
      tick(A, C, 1, c.red, k(0.3, 0.8))
      const ba = k(1.2, 2)
      const mB = angleMark(a, B, C, A, 40, c.amber, ba)
      const mC = angleMark(a, C, A, B, 40, c.amber, ba)
      const mA = angleMark(a, A, B, C, 36, c.rule, ba)
      a.text('65°', ...at(B, mB, 64), { size: 22, weight: 900, align: 'center', color: c.amber, alpha: ba })
      a.text('65°', ...at(C, mC, 64), { size: 22, weight: 900, align: 'center', color: c.amber, alpha: ba })
      a.text('50°', ...at(A, mA, 62), { size: 22, weight: 800, align: 'center', color: c.sub, alpha: ba })
      a.text('A', A[0], A[1] - 26, { size: 24, weight: 900, align: 'center' })
      a.text('B', B[0] - 20, B[1] + 22, { size: 24, weight: 900, align: 'center' })
      a.text('C', C[0] + 20, C[1] + 22, { size: 24, weight: 900, align: 'center' })
      a.text('∠B = ∠C', 200, 455, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(2, 2.4) })
      // 평행사변형
      const al = k(3.6, 4.1)
      const P = { A: [487, 130], B: [400, 370], C: [680, 370], D: [767, 130] }
      a.poly(closed([P.A, P.B, P.C, P.D]), { width: 3, alpha: al })
      a.text('A', P.A[0] - 6, P.A[1] - 24, { size: 24, weight: 900, align: 'center', alpha: al })
      a.text('B', P.B[0] - 18, P.B[1] + 20, { size: 24, weight: 900, align: 'center', alpha: al })
      a.text('C', P.C[0] + 6, P.C[1] + 24, { size: 24, weight: 900, align: 'center', alpha: al })
      a.text('D', P.D[0] - 4, P.D[1] - 24, { size: 24, weight: 900, align: 'center', alpha: al })
      const sd = k(4.2, 5)
      tick(P.A, P.B, 1, c.red, sd)
      tick(P.D, P.C, 1, c.red, sd)
      tick(P.A, P.D, 2, c.green, sd)
      tick(P.B, P.C, 2, c.green, sd)
      const ag = k(6.4, 7.2)
      const agT = ag * (1 - k(8.4, 8.8))
      const q1 = angleMark(a, P.B, P.C, P.A, 34, c.amber, ag)
      const q2 = angleMark(a, P.D, P.A, P.C, 34, c.amber, ag)
      const q3 = angleMark(a, P.A, P.D, P.B, 28, c.math, ag)
      const q4 = angleMark(a, P.C, P.B, P.D, 28, c.math, ag)
      a.text('70°', ...at(P.B, q1, 60), { size: 22, weight: 900, align: 'center', color: c.amber, alpha: agT })
      a.text('70°', ...at(P.D, q2, 60), { size: 22, weight: 900, align: 'center', color: c.amber, alpha: agT })
      a.text('110°', ...at(P.A, q3, 58), { size: 22, weight: 900, align: 'center', color: c.math, alpha: agT })
      a.text('110°', ...at(P.C, q4, 58), { size: 22, weight: 900, align: 'center', color: c.math, alpha: agT })
      const dg = k(8.4, 9.2)
      const O = [(P.A[0] + P.C[0]) / 2, (P.A[1] + P.C[1]) / 2]
      a.line(P.A[0], P.A[1], P.C[0], P.C[1], { color: c.marker, width: 3, alpha: dg })
      a.line(P.B[0], P.B[1], P.D[0], P.D[1], { color: c.green, width: 3, alpha: dg, dash: [10, 6] })
      a.dot(O[0], O[1], { r: 6, alpha: dg })
      a.text('O', O[0], O[1] + 28, { size: 22, weight: 900, align: 'center', alpha: dg })
      a.text('AO = OC, BO = OD', 590, 455, { size: 24, weight: 900, align: 'center', color: c.marker, alpha: k(9.2, 9.6) })
    },
  }

  S['m2-similar'] = {
    len: 10,
    steps: [
      [0, '닮음비가 1 : 2인 두 정사각형이에요.'],
      [2.8, '큰 것에 작은 것이 4개 → <b>넓이의 비 1 : 4</b> (2²)'],
      [5.8, '정육면체는 작은 것이 8개 → <b>부피의 비 1 : 8</b> (2³)'],
    ],
    draw(a) {
      const { c, k } = a
      const u = 60
      // 정사각형
      a.box(70, 100, u, u, { fill: c.math, alpha: 0.4, r: 0 })
      a.box(70, 100, u, u, { stroke: c.ink, width: 3, r: 0 })
      a.text('1', 100, 82, { size: 22, weight: 800, align: 'center', color: c.sub })
      const X = 200
      const Y = 40
      a.box(X, Y, 2 * u, 2 * u, { stroke: c.ink, width: 3, r: 0 })
      a.text('2', X + u, Y + 2 * u + 22, { size: 22, weight: 800, align: 'center', color: c.sub })
      for (let i = 0; i < 4; i++) {
        const al = k(3 + i * 0.4, 3.4 + i * 0.4)
        a.box(X + (i % 2) * u + 3, Y + Math.floor(i / 2) * u + 3, u - 6, u - 6, { fill: c.math, alpha: 0.4 * al, r: 0 })
      }
      a.line(X + u, Y, X + u, Y + 2 * u, { color: c.sub, width: 2, alpha: k(3, 3.4), dash: [5, 5] })
      a.line(X, Y + u, X + 2 * u, Y + u, { color: c.sub, width: 2, alpha: k(3, 3.4), dash: [5, 5] })
      // 정육면체 (빗겨 그리기)
      const cube = (x, y, s, al, split) => {
        const d = s * 0.4
        const F = [
          [x, y],
          [x + s, y],
          [x + s, y + s],
          [x, y + s],
        ]
        const T = [
          [x, y],
          [x + d, y - d],
          [x + s + d, y - d],
          [x + s, y],
        ]
        const R = [
          [x + s, y],
          [x + s + d, y - d],
          [x + s + d, y + s - d],
          [x + s, y + s],
        ]
        a.fillPoly(F, c.amber, 0.45 * al)
        a.fillPoly(T, c.amber, 0.25 * al)
        a.fillPoly(R, c.amber, 0.65 * al)
        if (split) {
          const sl = { color: c.ink, width: 1.5, alpha: al }
          a.line(x + s / 2, y, x + s / 2, y + s, sl)
          a.line(x, y + s / 2, x + s, y + s / 2, sl)
          a.line(x + s / 2, y, x + s / 2 + d, y - d, sl)
          a.line(x + d / 2, y - d / 2, x + s + d / 2, y - d / 2, sl)
          a.line(x + s + d / 2, y - d / 2, x + s + d / 2, y + s - d / 2, sl)
          a.line(x + s, y + s / 2, x + s + d, y + s / 2 - d, sl)
        }
        ;[F, T, R].forEach((f) => a.poly(closed(f), { width: 2.5, alpha: al }))
      }
      const ca = k(5.8, 6.4)
      cube(70, 380, u, ca, false)
      cube(200, 330, 2 * u, ca, k(6.6, 7) > 0.5)
      a.text('닮음비 1 : 2', 470, 80, { size: 30, weight: 900, alpha: k(0.6, 1) })
      a.text('넓이의 비 1 : 4', 470, 150, { size: 30, weight: 900, color: c.math, alpha: k(4.6, 5) })
      a.text('부피의 비 1 : 8', 470, 380, { size: 30, weight: 900, color: c.amber, alpha: k(7.2, 7.6) })
      a.text('1 × 2 × 2 × 2 = 8', 470, 435, { size: 24, weight: 800, color: c.sub, alpha: k(7.8, 8.2) })
    },
  }

  S['m2-pythag'] = {
    len: 11,
    steps: [
      [0, '직각을 낀 두 변이 3, 4인 직각삼각형이에요.'],
      [2.6, '두 변 위에 정사각형을 그리면 넓이는 9와 16'],
      [5.4, '빗변 위 정사각형은 25 = 9 + 16 → <b>3² + 4² = 5²</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const u = 34
      const C = [250, 320]
      const A = [250, 320 - 3 * u]
      const B = [250 + 4 * u, 320]
      const nrm = [3 * u, -4 * u]
      const H = [A, B, [B[0] + nrm[0], B[1] + nrm[1]], [A[0] + nrm[0], A[1] + nrm[1]]]
      const s1 = k(2.6, 3.4)
      const s2 = k(5.4, 6.2)
      // 왼쪽 정사각형 3×3
      a.box(C[0] - 3 * u, A[1], 3 * u, 3 * u, { fill: c.math, alpha: 0.35 * s1, r: 0 })
      for (let i = 1; i < 3; i++) {
        a.line(C[0] - i * u, A[1], C[0] - i * u, C[1], { color: c.ink, width: 1, alpha: 0.5 * s1 })
        a.line(C[0] - 3 * u, A[1] + i * u, C[0], A[1] + i * u, { color: c.ink, width: 1, alpha: 0.5 * s1 })
      }
      a.box(C[0] - 3 * u, A[1], 3 * u, 3 * u, { stroke: c.ink, width: 2.5, r: 0, alpha: s1 })
      // 아래 정사각형 4×4
      a.box(C[0], C[1], 4 * u, 4 * u, { fill: c.amber, alpha: 0.35 * s1, r: 0 })
      for (let i = 1; i < 4; i++) {
        a.line(C[0] + i * u, C[1], C[0] + i * u, C[1] + 4 * u, { color: c.ink, width: 1, alpha: 0.5 * s1 })
        a.line(C[0], C[1] + i * u, C[0] + 4 * u, C[1] + i * u, { color: c.ink, width: 1, alpha: 0.5 * s1 })
      }
      a.box(C[0], C[1], 4 * u, 4 * u, { stroke: c.ink, width: 2.5, r: 0, alpha: s1 })
      // 빗변 위 정사각형 5×5
      a.fillPoly(H, c.green, 0.3 * s2)
      for (let i = 1; i < 5; i++) {
        const f = i / 5
        a.line(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, H[3][0] + (H[2][0] - H[3][0]) * f, H[3][1] + (H[2][1] - H[3][1]) * f, {
          color: c.ink,
          width: 1,
          alpha: 0.5 * s2,
        })
        a.line(A[0] + nrm[0] * f, A[1] + nrm[1] * f, B[0] + nrm[0] * f, B[1] + nrm[1] * f, { color: c.ink, width: 1, alpha: 0.5 * s2 })
      }
      a.poly(closed(H), { width: 2.5, alpha: s2 })
      // 삼각형
      a.fillPoly([A, B, C], c.paper2)
      a.poly(closed([A, B, C]), { width: 3.5 })
      rightMark(a, C, [0, -1], [1, 0], 16)
      a.text('3', C[0] + 14, C[1] - 46, { size: 24, weight: 900, align: 'center' })
      a.text('4', C[0] + 62, C[1] - 16, { size: 24, weight: 900, align: 'center' })
      a.text('5', (A[0] + B[0]) / 2 + 14, (A[1] + B[1]) / 2 - 18, { size: 24, weight: 900, align: 'center', color: c.green })
      a.text('9', C[0] - 1.5 * u, A[1] + 1.5 * u, { size: 34, weight: 900, align: 'center', alpha: s1 })
      a.text('16', C[0] + 2 * u, C[1] + 2 * u, { size: 34, weight: 900, align: 'center', alpha: s1 })
      const hc = [(H[0][0] + H[2][0]) / 2, (H[0][1] + H[2][1]) / 2]
      a.text('25', hc[0], hc[1], { size: 34, weight: 900, align: 'center', alpha: s2 })
      a.text('9 + 16 = 25', 545, 270, { size: 30, weight: 900, alpha: k(6.4, 6.8) })
      a.text('3² + 4² = 5²', 545, 330, { size: 32, weight: 900, color: c.green, alpha: k(7.2, 7.6) })
      a.text('(빗변)² = 나머지', 545, 400, { size: 24, weight: 800, color: c.sub, alpha: k(8.2, 8.6) })
      a.text('두 변의 제곱의 합', 545, 435, { size: 24, weight: 800, color: c.sub, alpha: k(8.2, 8.6) })
    },
  }

  // ───── 중3 수학
  S['m3-circle'] = {
    len: 12,
    steps: [
      [0, '호 AB에 대한 중심각 ∠AOB가 100°예요.'],
      [3, '같은 호에 대한 원주각 ∠APB는 그 절반인 <b>50°</b>'],
      [6, 'P를 원 위에서 옮겨도 원주각은 50° 그대로예요.'],
      [9, '접선은 접점을 지나는 반지름과 <b>수직</b>이에요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const O = [250, 255]
      const r = 175
      const A = at(O, 140 * D, r)
      const B = at(O, 40 * D, r)
      a.ring(O[0], O[1], r, { color: c.ink, width: 3 })
      a.poly(arcPts(O[0], O[1], r, 40 * D, 140 * D), { color: c.red, width: 6 })
      a.line(...O, ...A, { width: 2.5 })
      a.line(...O, ...B, { width: 2.5 })
      const ma = angleMark(a, O, A, B, 36, c.math, k(0.4, 1))
      a.text('100°', ...at(O, ma, 62), { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(0.4, 1) })
      a.dot(...O, { r: 5 })
      a.text('O', O[0], O[1] - 24, { size: 24, weight: 900, align: 'center' })
      a.text('A', A[0] - 20, A[1] + 18, { size: 24, weight: 900, align: 'center' })
      a.text('B', B[0] + 20, B[1] + 18, { size: 24, weight: 900, align: 'center' })
      // 원주각
      const pa = k(3, 3.6)
      const phi = (235 + 60 * k(6.2, 8.4)) * D
      const P = at(O, phi, r)
      a.line(...P, ...A, { color: c.amber, width: 3, alpha: pa })
      a.line(...P, ...B, { color: c.amber, width: 3, alpha: pa })
      const mp = angleMark(a, P, A, B, 40, c.amber, pa)
      a.text('50°', ...at(P, mp, 66), { size: 24, weight: 900, align: 'center', color: c.amber, alpha: pa })
      a.dot(...P, { r: 6, alpha: pa, color: c.amber })
      a.text('P', ...at(O, phi, r + 24), { size: 24, weight: 900, align: 'center', alpha: pa })
      a.text('100° × 1/2 = 50°', O[0], 470, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(4, 4.4) })
      // 접선
      const ta = k(9, 9.6)
      if (t > 8.9) {
        const Q = [640, 230]
        const rr = 95
        const T = [Q[0], Q[1] + rr]
        a.ring(Q[0], Q[1], rr, { color: c.ink, width: 3, alpha: ta })
        a.dot(...Q, { r: 5, alpha: ta })
        a.line(...Q, ...T, { color: c.math, width: 3, alpha: ta })
        a.line(520, T[1], 765, T[1], { color: c.red, width: 3, alpha: ta, p: 1 })
        rightMark(a, T, [0, -1], [1, 0], 16, { alpha: ta })
        a.text('O', Q[0] - 20, Q[1] - 4, { size: 22, weight: 900, align: 'center', alpha: ta })
        a.text('T', T[0] - 18, T[1] + 24, { size: 22, weight: 900, align: 'center', alpha: ta })
        a.text('접선', 730, T[1] - 22, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ta })
        a.text('반지름 ⊥ 접선', 640, 420, { size: 24, weight: 900, align: 'center', alpha: k(9.8, 10.2) })
      }
    },
  }

  S['m3-stats'] = {
    len: 11,
    steps: [
      [0, '두 모둠 점수의 평균은 똑같이 10점이에요.'],
      [3, '편차 = 점수 − 평균. 편차를 제곱해서 평균 낸 것이 <b>분산</b>'],
      [6.4, 'A 분산 0.4, B 분산 10 → 분산이 작은 A가 더 고르게 모여 있어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const sx = (v) => 100 + (v - 4) * 50
      const rows = [
        { name: 'A', y: 150, data: [9, 10, 10, 10, 11], col: c.math, v: 'A 분산 = (1 + 0 + 0 + 0 + 1) ÷ 5 = 0.4' },
        { name: 'B', y: 335, data: [5, 10, 10, 10, 15], col: c.amber, v: 'B 분산 = (25 + 0 + 0 + 0 + 25) ÷ 5 = 10' },
      ]
      a.line(sx(10), 70, sx(10), 172, { color: c.red, width: 2, dash: [8, 6], alpha: k(0.8, 1.4) })
      a.line(sx(10), 255, sx(10), 357, { color: c.red, width: 2, dash: [8, 6], alpha: k(0.8, 1.4) })
      a.text('평균 10', sx(10), 48, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(0.8, 1.4) })
      rows.forEach((R, ri) => {
        a.text(R.name, 45, R.y, { size: 30, weight: 900, align: 'center', color: R.col })
        a.line(sx(4) - 10, R.y + 12, sx(16) + 10, R.y + 12, { width: 2 })
        for (let v = 4; v <= 16; v += 2) {
          a.line(sx(v), R.y + 6, sx(v), R.y + 18, { width: 2 })
          a.text(String(v), sx(v), R.y + 38, { size: 22, align: 'center', color: c.sub })
        }
        const seen = {}
        R.data.forEach((v, i) => {
          const n = (seen[v] = (seen[v] || 0) + 1) - 1
          a.dot(sx(v), R.y - 2 - n * 22, { r: 9, color: R.col, alpha: k(0.2 + ri * 0.4 + i * 0.1, 0.5 + ri * 0.4 + i * 0.1) })
        })
        const ends = [R.data[0], R.data[4]]
        ends.forEach((v) => {
          const s = v < 10 ? -1 : 1
          a.arrow(sx(10) + s * 14, R.y - 2, sx(v) - s * 12, R.y - 2, {
            color: c.red,
            width: 3,
            head: 9,
            p: k(3.2 + ri * 0.6, 3.8 + ri * 0.6),
          })
          const d = v - 10
          a.text(d > 0 ? `+${d}` : `−${-d}`, (sx(10) + sx(v)) / 2 + s * 6, R.y - 30, {
            size: 22,
            weight: 900,
            align: 'center',
            color: c.red,
            alpha: k(3.8 + ri * 0.6, 4.2 + ri * 0.6),
          })
        })
        a.text(R.v, 400, R.y + 75, { size: 24, weight: 900, align: 'center', color: R.col, alpha: k(6.6 + ri * 0.8, 7 + ri * 0.8) })
      })
      a.text('분산이 작을수록 고르게 모여 있어요', 400, 465, { size: 24, weight: 900, align: 'center', alpha: k(8.6, 9) })
    },
  }

  S['m3-corr'] = {
    len: 10,
    steps: [
      [0, 'x가 커질 때 y도 대체로 커지면 <b>양의 상관관계</b>'],
      [3.2, 'x가 커질 때 y가 대체로 작아지면 <b>음의 상관관계</b>'],
      [6.4, '뚜렷한 경향이 없으면 <b>상관관계가 없다</b>고 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const pos = [
        [1, 1.6],
        [1.5, 2.6],
        [2, 2],
        [2.5, 3.4],
        [3, 2.8],
        [3.5, 4.2],
        [4, 3.6],
        [4.5, 5],
        [5, 4.4],
        [5.5, 5.8],
        [6, 5.4],
        [6.6, 6.6],
      ]
      const neg = pos.map(([x, y]) => [x, 8 - y])
      const non = [
        [1, 6],
        [1.4, 2.4],
        [2, 4.4],
        [2.6, 1.6],
        [3, 6.6],
        [3.4, 3.4],
        [4, 5.2],
        [4.4, 2],
        [5, 6.2],
        [5.4, 3.8],
        [6, 1.8],
        [6.5, 5.4],
      ]
      const panels = [
        {
          x: 40,
          pts: pos,
          at: 0,
          name: '양의 상관관계',
          col: c.math,
          line: [
            [1, 1.6],
            [6.6, 6.6],
          ],
        },
        {
          x: 290,
          pts: neg,
          at: 3.2,
          name: '음의 상관관계',
          col: c.amber,
          line: [
            [1, 6.4],
            [6.6, 1.4],
          ],
        },
        { x: 540, pts: non, at: 6.4, name: '상관관계가 없음', col: c.sub, line: null },
      ]
      panels.forEach((P) => {
        const al = k(P.at, P.at + 0.5)
        const bx = P.x
        const by = 80
        const W = 220
        const Hh = 300
        const X = (v) => bx + (v / 7.5) * W
        const Y = (v) => by + Hh - (v / 7.5) * Hh
        a.arrow(bx, by + Hh, bx + W + 6, by + Hh, { width: 2, head: 8, alpha: al })
        a.arrow(bx, by + Hh, bx, by - 6, { width: 2, head: 8, alpha: al })
        a.text('x', bx + W + 2, by + Hh + 24, { size: 22, font: a.MATH, align: 'center', color: c.sub, alpha: al })
        a.text('y', bx - 14, by + 4, { size: 22, font: a.MATH, align: 'center', color: c.sub, alpha: al })
        P.pts.forEach(([x, y], i) => a.dot(X(x), Y(y), { r: 7, color: P.col, alpha: k(P.at + 0.2 + i * 0.08, P.at + 0.4 + i * 0.08) }))
        if (P.line)
          a.line(X(P.line[0][0]), Y(P.line[0][1]), X(P.line[1][0]), Y(P.line[1][1]), {
            color: c.red,
            width: 3,
            dash: [8, 6],
            alpha: k(P.at + 1.6, P.at + 2.2),
          })
        a.text(P.name, bx + W / 2, 440, {
          size: 26,
          weight: 900,
          align: 'center',
          color: P.col === c.sub ? c.ink : P.col,
          alpha: k(P.at + 0.6, P.at + 1),
        })
      })
    },
  }

  // ───── 영어
  S['em-tense'] = {
    len: 11,
    steps: [
      [0, '지난 때를 짚으면 <b>과거</b>: played ~ yesterday'],
      [3.4, '앞으로의 일은 <b>will + 동사원형</b>: will play ~ tomorrow'],
      [6.8, '지금까지 이어지면 <b>have + p.p.</b>: have played ~ for three years'],
    ],
    draw(a) {
      const { c, k } = a
      const y = 190
      a.arrow(40, y, 765, y, { width: 3, head: 12 })
      const xs = { past: 290, now: 520, fut: 680, start: 110 }
      a.dot(xs.now, y, { r: 9, color: c.ink })
      a.text('지금', xs.now, y - 36, { size: 24, weight: 900, align: 'center' })
      const p1 = k(0.3, 0.8)
      a.dot(xs.past, y, { r: 9, color: c.amber, alpha: p1 })
      a.text('yesterday', xs.past, y - 36, { size: 24, weight: 800, align: 'center', color: c.amber, alpha: p1 })
      const p2 = k(3.4, 3.9)
      a.dot(xs.fut, y, { r: 9, color: c.green, alpha: p2 })
      a.text('tomorrow', xs.fut, y - 36, { size: 24, weight: 800, align: 'center', color: c.green, alpha: p2 })
      const p3 = k(6.8, 7.8)
      a.line(xs.start, y + 22, xs.start + (xs.now - xs.start) * p3, y + 22, { color: c.marker, width: 6, alpha: p3 > 0 ? 1 : 0 })
      a.line(xs.start, y + 12, xs.start, y + 32, { color: c.marker, width: 3, alpha: k(6.8, 7) })
      a.text('three years ago', xs.start + 70, y + 56, { size: 22, weight: 800, align: 'center', color: c.marker, alpha: k(7.4, 7.8) })
      const rows = [
        [
          [
            ['I ', null],
            ['played', c.amber],
            [' soccer yesterday.', null],
          ],
          320,
          p1,
          '과거',
        ],
        [
          [
            ['I ', null],
            ['will play', c.green],
            [' soccer tomorrow.', null],
          ],
          385,
          p2,
          '미래',
        ],
        [
          [
            ['I ', null],
            ['have played', c.marker],
            [' soccer for three years.', null],
          ],
          450,
          k(7.8, 8.3),
          '현재완료',
        ],
      ]
      rows.forEach(([parts, yy, al, tag]) => {
        if (al <= 0.001) return
        a.text(tag, 40, yy, { size: 22, weight: 900, color: c.sub, alpha: al })
        segs(a, parts, 0, yy, { size: 28, left: 160, alpha: al })
      })
    },
  }

  S['em-modal'] = {
    len: 10,
    steps: [
      [0, '조동사 뒤에는 늘 <b>동사원형</b>이 와요.'],
      [3.2, '주어가 She여도 plays ✕ → <b>play</b>'],
      [6, 'can 능력 · 허락, should 충고, must 의무'],
    ],
    draw(a) {
      const { c, k } = a
      const words = ['She', 'can', 'play', 'the piano.']
      const tags = ['주어', '조동사', '동사원형', '']
      const pos = rowXs(a, words, 30, 14)
      words.forEach((w, i) => {
        const [x] = pos[i]
        const al = k(0.2 + i * 0.3, 0.6 + i * 0.3)
        chip(a, x, 90, w, { size: 30, alpha: al, hi: i === 1 ? c.eng : i === 2 ? c.green : null })
        if (tags[i])
          a.text(tags[i], pos[i][0] + pos[i][1] / 2, 145, {
            size: 22,
            weight: 800,
            align: 'center',
            color: i === 1 ? c.eng : i === 2 ? c.green : c.sub,
            alpha: k(1.6, 2),
          })
      })
      // 틀린 문장
      const b = k(3.2, 3.6)
      if (b > 0.001) {
        const parts = [
          ['She can ', null],
          ['plays', c.red],
          [' the piano.', null],
        ]
        const sp = segs(a, parts, 400, 240, { size: 30, alpha: b })
        const [px, pw] = sp[1]
        a.strike(px, 242, pw, k(3.8, 4.4))
        a.text('play', px + pw / 2, 200, { size: 28, weight: 900, align: 'center', color: c.green, alpha: k(4.4, 4.8) })
        a.text('✕', sp[2][0] + sp[2][1] + 30, 240, { size: 30, weight: 900, align: 'center', color: c.red, alpha: k(3.8, 4.2) })
      }
      const cards = [
        ['can', '할 수 있다 (능력)', '해도 된다 (허락)'],
        ['should', '하는 게 좋겠다', '(충고)'],
        ['must', '꼭 해야 한다', '(의무)'],
      ]
      cards.forEach(([w, l1, l2], i) => {
        const x = 25 + i * 255
        const al = k(6 + i * 0.5, 6.4 + i * 0.5)
        a.box(x, 310, 240, 150, { fill: c.paper2, r: 14, alpha: al })
        a.box(x, 310, 240, 150, { stroke: c.rule, width: 2, r: 14, alpha: al })
        a.text(w, x + 120, 345, { size: 30, weight: 900, align: 'center', color: c.eng, alpha: al })
        a.text(l1, x + 120, 395, { size: 22, weight: 800, align: 'center', alpha: al })
        a.text(l2, x + 120, 430, { size: 22, weight: 800, align: 'center', alpha: al, color: c.sub })
      })
    },
  }

  S['em-compare'] = {
    len: 10,
    steps: [
      [0, '둘을 비교하면 <b>-er than</b>: C is lighter than A.'],
      [3.4, '셋 중 가장이면 <b>the -est</b>: B is the heaviest.'],
      [6.4, 'heavy → heavier → heaviest (y를 i로 바꿔요)'],
    ],
    draw(a) {
      const { c, k } = a
      const base = 330
      const u = 45
      const boxes = [
        ['A', 3],
        ['B', 5],
        ['C', 2],
      ]
      boxes.forEach(([n, kg], i) => {
        const x = 70 + i * 135
        const h = kg * u
        const hot = (a.t < 3.4 && (n === 'A' || n === 'C')) || (a.t >= 3.4 && a.t < 6.4 && n === 'B')
        a.box(x, base - h, 95, h, { fill: c.eng, alpha: hot ? 0.55 : 0.2, r: 6 })
        a.box(x, base - h, 95, h, { stroke: hot ? c.ink : c.rule, width: hot ? 3 : 2, r: 6 })
        a.text(n, x + 47, base - h / 2, { size: 30, weight: 900, align: 'center' })
        a.text(`${kg} kg`, x + 47, base + 28, { size: 24, weight: 800, align: 'center', color: c.sub })
      })
      a.line(50, base, 440, base, { width: 2 })
      const s1 = k(0.6, 1.1)
      segs(
        a,
        [
          ['C is ', null],
          ['lighter than', c.eng],
          [' A.', null],
        ],
        0,
        120,
        { size: 28, left: 470, alpha: s1 },
      )
      a.text('(2 kg < 3 kg)', 470, 165, { size: 22, weight: 800, color: c.sub, alpha: s1 })
      const s2 = k(3.6, 4.1)
      segs(
        a,
        [
          ['B is ', null],
          ['the heaviest', c.marker],
          ['.', null],
        ],
        0,
        240,
        { size: 28, left: 470, alpha: s2 },
      )
      a.text('(셋 중 가장 무거움)', 470, 285, { size: 22, weight: 800, color: c.sub, alpha: s2 })
      const s3 = k(6.6, 7.2)
      segs(
        a,
        [
          ['heav', null],
          ['y', c.red],
          ['  →  heav', null],
          ['ier', c.eng],
          ['  →  heav', null],
          ['iest', c.marker],
        ],
        400,
        425,
        { size: 32, alpha: s3 },
      )
    },
  }

  S['em-passive'] = {
    len: 11,
    steps: [
      [0, '능동태: 민지가 편지를 썼어요. Minji wrote this letter.'],
      [3.4, '편지가 주어가 되면 <b>was written</b> (be + p.p.)'],
      [7, '원래 주어는 <b>by Minji</b>로 뒤에 붙어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const top = ['Minji', 'wrote', 'this letter.']
      const bot = ['This letter', 'was written', 'by Minji.']
      const tp = rowXs(a, top, 30, 26)
      const bp = rowXs(a, bot, 30, 26)
      const tTag = ['주어', '동사 (과거)', '목적어']
      const bTag = ['주어', 'be + p.p.', 'by + 행위자']
      const tc = [c.amber, c.eng, c.green]
      const bc = [c.green, c.eng, c.amber]
      top.forEach((w, i) => {
        chip(a, tp[i][0], 120, w, { size: 30, hi: tc[i], alpha: k(0.2 + i * 0.3, 0.6 + i * 0.3) })
        a.text(tTag[i], tp[i][0] + tp[i][1] / 2, 64, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(1, 1.4) })
      })
      const mid = (p) => p[0] + p[1] / 2
      // 화살표: 목적어 → 주어, 동사 → be + p.p., 주어 → by
      a.arrow(mid(tp[2]), 152, mid(bp[0]), 288, { color: c.green, width: 3, p: k(3.4, 4.2) })
      a.arrow(mid(tp[1]), 152, mid(bp[1]), 288, { color: c.eng, width: 3, p: k(4.6, 5.4) })
      a.arrow(mid(tp[0]), 152, mid(bp[2]), 288, { color: c.amber, width: 3, p: k(7, 7.8), dash: [8, 6] })
      const ap = [k(4.2, 4.6), k(5.4, 5.8), k(7.8, 8.2)]
      bot.forEach((w, i) => {
        chip(a, bp[i][0], 320, w, { size: 30, hi: bc[i], alpha: ap[i] })
        a.text(bTag[i], mid(bp[i]), 378, { size: 22, weight: 800, align: 'center', color: bc[i], alpha: ap[i] })
      })
      a.text('wrote(과거) → was + written', 400, 445, { size: 26, weight: 900, align: 'center', color: c.eng, alpha: k(6, 6.4) })
    },
  }

  S['em-conj'] = {
    len: 11,
    steps: [
      [0, '두 문장의 관계: 더웠다 = <b>이유</b>, 수영했다 = <b>결과</b>'],
      [3.4, '<b>이유, so 결과</b> 순서로 이어요.'],
      [7, '<b>결과 because 이유</b> 순서로도 이어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const r0 = k(0.2, 0.7)
      a.box(40, 40, 340, 110, { fill: c.paper2, r: 12, alpha: r0 })
      a.box(40, 40, 340, 110, { stroke: c.amber, width: 3, r: 12, alpha: r0 })
      a.text('이유', 60, 68, { size: 22, weight: 900, color: c.amber, alpha: k(1, 1.4) })
      a.text('It was very hot.', 210, 112, { size: 28, weight: 800, align: 'center', alpha: r0 })
      const r1 = k(0.6, 1.1)
      a.box(420, 40, 340, 110, { fill: c.paper2, r: 12, alpha: r1 })
      a.box(420, 40, 340, 110, { stroke: c.green, width: 3, r: 12, alpha: r1 })
      a.text('결과', 440, 68, { size: 22, weight: 900, color: c.green, alpha: k(1.4, 1.8) })
      a.text('We went swimming.', 590, 112, { size: 28, weight: 800, align: 'center', alpha: r1 })
      const s1 = k(3.6, 4.2)
      if (s1 > 0.001) {
        const p = segs(
          a,
          [
            ['It was very hot', c.amber],
            [', ', null],
            ['so', c.eng],
            [' we went swimming.', c.green],
          ],
          400,
          230,
          { size: 28, alpha: s1 },
        )
        under(a, p[0][0], p[0][0] + p[0][1], 258, { color: c.amber, alpha: s1 })
        under(a, p[3][0] + 10, p[3][0] + p[3][1], 258, { color: c.green, alpha: s1 })
        a.text('이유', p[0][0] + p[0][1] / 2, 280, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: s1 })
        a.text('결과', p[3][0] + p[3][1] / 2, 280, { size: 22, weight: 900, align: 'center', color: c.green, alpha: s1 })
      }
      const s2 = k(7.2, 7.8)
      if (s2 > 0.001) {
        const p = segs(
          a,
          [
            ['We went swimming', c.green],
            [' ', null],
            ['because', c.eng],
            [' it was very hot.', c.amber],
          ],
          400,
          345,
          { size: 28, alpha: s2 },
        )
        under(a, p[0][0], p[0][0] + p[0][1], 373, { color: c.green, alpha: s2 })
        under(a, p[3][0] + 10, p[3][0] + p[3][1], 373, { color: c.amber, alpha: s2 })
        a.text('결과', p[0][0] + p[0][1] / 2, 395, { size: 22, weight: 900, align: 'center', color: c.green, alpha: s2 })
        a.text('이유', p[3][0] + p[3][1] / 2, 395, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: s2 })
      }
      a.text('but = 반대 · if = 조건', 400, 455, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(9, 9.4) })
    },
  }

  S['em-relative'] = {
    len: 11,
    steps: [
      [0, '두 문장에서 겹치는 말: <b>a woman = She</b>'],
      [3.4, '선행사가 사람이니 She 자리에 <b>who</b>를 써요.'],
      [7, '사람 → who, 사물 · 동물 → which, 둘 다 → that'],
    ],
    draw(a) {
      const { c, k } = a
      const s0 = k(0.2, 0.7)
      const p1 = segs(
        a,
        [
          ['I met ', null],
          ['a woman', c.eng],
          ['.', null],
        ],
        0,
        70,
        { size: 28, left: 40, alpha: s0 },
      )
      const p2 = segs(
        a,
        [
          ['She', c.eng],
          [' is a painter.', null],
        ],
        0,
        70,
        { size: 28, left: 470, alpha: s0 },
      )
      const hl = k(1, 1.6)
      a.line(p1[1][0], 94, p1[1][0] + p1[1][1], 94, { color: c.eng, width: 4, alpha: hl })
      a.line(p2[0][0], 94, p2[0][0] + p2[0][1], 94, { color: c.eng, width: 4, alpha: hl })
      a.text('=', 420, 70, { size: 30, weight: 900, align: 'center', color: c.eng, alpha: hl })
      const s1 = k(3.4, 4)
      if (s1 > 0.001) {
        const p = segs(
          a,
          [
            ['I met ', null],
            ['a woman', c.eng],
            [' ', null],
            ['who', c.marker],
            [' is a painter.', null],
          ],
          400,
          190,
          { size: 30, alpha: s1 },
        )
        const x1 = p[3][0]
        const x2 = p[4][0] + p[4][1]
        a.line(x1, 216, x2, 216, { color: c.marker, width: 3, alpha: k(4.4, 4.8) })
        const sx = p[1][0] + p[1][1] / 2
        a.arrow((x1 + x2) / 2, 222, sx + 20, 222, { color: c.marker, width: 3, p: k(4.8, 5.6), head: 9 })
        a.text('선행사 (사람)', sx, 250, { size: 22, weight: 900, align: 'center', color: c.eng, alpha: k(5.4, 5.8) })
      }
      const cards = [
        ['사람', 'who', 'a friend who …'],
        ['사물 · 동물', 'which', 'a book which …'],
        ['둘 다 가능', 'that', 'a dog that …'],
      ]
      cards.forEach(([h, w, ex], i) => {
        const x = 25 + i * 255
        const al = k(7 + i * 0.5, 7.4 + i * 0.5)
        a.box(x, 300, 240, 160, { fill: c.paper2, r: 14, alpha: al })
        a.box(x, 300, 240, 160, { stroke: c.rule, width: 2, r: 14, alpha: al })
        a.text(h, x + 120, 330, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: al })
        a.text(w, x + 120, 380, { size: 34, weight: 900, align: 'center', color: c.eng, alpha: al })
        a.text(ex, x + 120, 430, { size: 22, weight: 700, align: 'center', alpha: al })
      })
    },
  }

  // ───── 국어
  S['km-pos'] = {
    len: 12,
    steps: [
      [0, '문장을 단어로 나눠요. ‘사람이’는 사람 + 이(조사)'],
      [3, '단어마다 품사를 붙여요. ‘두’는 사람을 꾸미는 <b>관형사</b>'],
      [6.4, '아홉 품사는 다섯 묶음: 체언 · 용언 · 수식언 · 관계언 · 독립언'],
      [9.4, '‘-ㄴ다’가 붙으면 동사(달린다), 안 붙으면 형용사(예쁜다 ✕)'],
    ],
    draw(a) {
      const { c, k } = a
      const words = ['아,', '두', '사람', '이', '매우', '빨리', '달린다.']
      const pos = ['감탄사', '관형사', '명사', '조사', '부사', '부사', '동사']
      const grp = ['독립언', '수식언', '체언', '관계언', '수식언', '수식언', '용언']
      const gc = { 독립언: c.red, 수식언: c.amber, 체언: c.kor, 관계언: c.green, 용언: c.math }
      const xs = rowXs(a, words, 28, 10, 400, 14, 88)
      words.forEach((w, i) => {
        const [x, wd] = xs[i]
        chip(a, x, 90, w, { size: 28, w: wd, alpha: k(0.2 + i * 0.25, 0.5 + i * 0.25), hi: i === 1 && a.t > 3 ? c.amber : null })
        a.text(pos[i], x + wd / 2, 160, { size: 22, weight: 900, align: 'center', alpha: k(3.2 + i * 0.35, 3.5 + i * 0.35) })
        a.text(grp[i], x + wd / 2, 210, {
          size: 22,
          weight: 900,
          align: 'center',
          color: gc[grp[i]],
          alpha: k(6.6 + i * 0.25, 6.9 + i * 0.25),
        })
      })
      const tz = k(9.6, 10.1)
      a.box(60, 270, 680, 190, { fill: c.paper2, r: 14, alpha: tz })
      a.text('-ㄴ다 / -는다를 붙여 보기', 400, 305, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: tz })
      segs(
        a,
        [
          ['달리다 → 달린다 ', null],
          ['○', c.green],
          ['  동사', c.math],
        ],
        400,
        365,
        { size: 30, alpha: tz },
      )
      segs(
        a,
        [
          ['예쁘다 → 예쁜다 ', null],
          ['✕', c.red],
          ['  형용사', c.math],
        ],
        400,
        425,
        { size: 30, alpha: k(10.2, 10.6) },
      )
    },
  }

  S['km-sound'] = {
    len: 12,
    steps: [
      [0, '자음은 <b>소리 나는 자리</b>에 따라 다섯 가지로 나눠요.'],
      [4.4, '입술에서 목청까지, 입 앞쪽에서 안쪽으로 가요.'],
      [7.6, '단모음은 입 모양이 그대로, 이중 모음은 바뀌어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const cols = [
        ['입술', ['ㅂ', 'ㅃ', 'ㅍ', 'ㅁ']],
        ['잇몸', ['ㄷ', 'ㄸ', 'ㅌ', 'ㅅ', 'ㅆ', 'ㄴ', 'ㄹ']],
        ['센입천장', ['ㅈ', 'ㅉ', 'ㅊ']],
        ['여린입천장', ['ㄱ', 'ㄲ', 'ㅋ', 'ㅇ']],
        ['목청', ['ㅎ']],
      ]
      cols.forEach(([name, cs], i) => {
        const x = 30 + i * 150
        const al = k(0.4 + i * 0.6, 0.8 + i * 0.6)
        a.box(x, 40, 140, 235, { fill: c.paper2, r: 12, alpha: al })
        a.box(x, 40, 140, 235, { stroke: c.rule, width: 2, r: 12, alpha: al })
        a.text(name, x + 70, 68, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: al })
        a.text('소리', x + 70, 96, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: al })
        cs.forEach((ch, j) => {
          const cx = x + 70 + (cs.length === 1 ? 0 : j % 2 ? 26 : -26)
          const cy = 140 + Math.floor(j / 2) * 38
          a.text(ch, cx, cy, { size: 30, weight: 900, align: 'center', alpha: al })
        })
      })
      const ar = k(4.4, 5.6)
      a.arrow(40, 300, 40 + 720 * ar, 300, { color: c.marker, width: 4, head: 12, alpha: ar > 0 ? 1 : 0 })
      a.text('입 앞쪽', 40, 326, { size: 22, weight: 800, color: c.marker, alpha: k(4.6, 5) })
      a.text('입 안쪽', 760, 326, { size: 22, weight: 800, color: c.marker, align: 'right', alpha: k(5.4, 5.8) })
      const v1 = k(7.8, 8.4)
      a.text('단모음 10', 40, 385, { size: 24, weight: 900, color: c.kor, alpha: v1 })
      a.text('ㅏ ㅐ ㅓ ㅔ ㅗ ㅚ ㅜ ㅟ ㅡ ㅣ', 190, 385, { size: 30, weight: 900, alpha: v1 })
      a.text('(입 모양 그대로)', 760, 385, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: v1 })
      const v2 = k(9.2, 9.8)
      a.text('이중 모음', 40, 445, { size: 24, weight: 900, color: c.kor, alpha: v2 })
      a.text('ㅑ ㅕ ㅛ ㅠ ㅘ ㅝ …', 190, 445, { size: 30, weight: 900, alpha: v2 })
      a.text('(입 모양이 바뀜)', 760, 445, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: v2 })
    },
  }

  S['km-vocab'] = {
    len: 11,
    steps: [
      [0, '<b>유의</b>: 뜻이 비슷해요. 틈 ≈ 겨를'],
      [3.4, '<b>반의</b>: 한 가지 점만 반대예요. 길다 ↔ 짧다'],
      [6.8, '<b>상하</b>: 넓은 말이 좁은 말을 포함해요. 장미는 꽃의 한 종류'],
    ],
    draw(a) {
      const { c, k } = a
      const panel = (x, w, name, al) => {
        a.box(x, 40, w, 420, { fill: c.paper2, r: 14, alpha: al })
        a.box(x, 40, w, 420, { stroke: c.rule, width: 2, r: 14, alpha: al })
        a.text(name, x + w / 2, 78, { size: 28, weight: 900, align: 'center', color: c.kor, alpha: al })
      }
      // 유의
      const a1 = k(0.2, 0.7)
      panel(25, 230, '유의', a1)
      a.text('틈  ≈  겨를', 140, 160, { size: 34, weight: 900, align: 'center', alpha: a1 })
      a.text('쉴 틈이 없다', 140, 250, { size: 22, weight: 800, align: 'center', alpha: k(1.2, 1.6) })
      a.text('쉴 겨를이 없다', 140, 290, { size: 22, weight: 800, align: 'center', alpha: k(1.6, 2) })
      a.text('(바꿔 써도 뜻이 통함)', 140, 340, { size: 22, weight: 800, align: 'center', color: c.green, alpha: k(2.2, 2.6) })
      // 반의
      const a2 = k(3.4, 3.9)
      panel(285, 230, '반의', a2)
      a.text('길다 ↔ 짧다', 400, 160, { size: 34, weight: 900, align: 'center', alpha: a2 })
      a.line(320, 235, 320 + 160 * k(4, 4.8), 235, { color: c.math, width: 10, alpha: a2 })
      a.line(320, 265, 320 + 70 * k(4, 4.8), 265, { color: c.amber, width: 10, alpha: a2 })
      a.text('같은 점: 길이', 400, 330, { size: 22, weight: 800, align: 'center', alpha: k(4.8, 5.2) })
      a.text('다른 점: 길고 짧음', 400, 370, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(5.4, 5.8) })
      // 상하
      const a3 = k(6.8, 7.3)
      panel(545, 230, '상하', a3)
      const nest = [
        ['식물', 565, 110, 190, 330, 7.2],
        ['꽃', 585, 175, 150, 250, 7.8],
        ['장미', 605, 240, 110, 160, 8.4],
      ]
      nest.forEach(([s, x, y, w, h, t0], i) => {
        const al = k(t0, t0 + 0.5)
        a.box(x, y, w, h, { stroke: [c.kor, c.amber, c.green][i], width: 3, r: 12, alpha: al })
        a.text(s, x + w / 2, y + (i === 2 ? h / 2 : 30), { size: 26, weight: 900, align: 'center', alpha: al })
      })
    },
  }

  S['km-figure'] = {
    len: 12,
    steps: [
      [0, '<b>직유</b>: ‘같이 · 처럼 · 듯이’로 빗대요.'],
      [3, '<b>은유</b>: ‘A는 B이다’로 바로 빗대요.'],
      [6, '<b>의인</b>: 사람이 아닌 것을 사람처럼 나타내요.'],
      [9, '<b>상징</b>: 사물로 숨은 뜻을 나타내요. 비둘기 → 평화'],
    ],
    draw(a) {
      const { c, k } = a
      const cards = [
        [
          '직유',
          [
            ['단풍잎 ', null],
            ['같은', c.red],
            [' 손', null],
          ],
          '‘같이 · 처럼’ + 빗댐',
          0,
        ],
        [
          '은유',
          [
            ['시간', c.kor],
            ['은 ', null],
            ['금', c.amber],
            ['이다', null],
          ],
          '시간(원관념) = 금(보조관념)',
          3,
        ],
        [
          '의인',
          [
            ['꽃이 ', null],
            ['웃는다', c.red],
          ],
          '꽃이 사람처럼 웃음',
          6,
        ],
        [
          '상징',
          [
            ['비둘기', c.amber],
            [' → ', null],
            ['평화', c.kor],
          ],
          '사물(보조관념)만 드러남',
          9,
        ],
      ]
      cards.forEach(([name, parts, rule, t0], i) => {
        const x = 30 + (i % 2) * 380
        const y = 30 + Math.floor(i / 2) * 230
        const on = a.t >= t0 && a.t < t0 + 3
        a.box(x, y, 360, 210, { fill: c.paper2, r: 14, alpha: k(t0, t0 + 0.4) })
        a.box(x, y, 360, 210, { stroke: on ? c.ink : c.rule, width: on ? 3 : 2, r: 14, alpha: k(t0, t0 + 0.4) })
        a.text(name, x + 24, y + 38, { size: 28, weight: 900, color: c.kor, alpha: k(t0, t0 + 0.4) })
        segs(a, parts, x + 180, y + 108, { size: 36, alpha: k(t0 + 0.3, t0 + 0.8) })
        a.text(rule, x + 180, y + 172, { size: 22, weight: 800, align: 'center', color: c.marker, alpha: k(t0 + 1.2, t0 + 1.6) })
      })
    },
  }

  S['km-media'] = {
    len: 11,
    steps: [
      [0, '같은 일을 다룬 두 기사 제목(가상)이에요.'],
      [3, '고른 낱말이 달라요: ‘금지 · 불편’ / ‘집중도 높인다’'],
      [6.6, '공통 사실은 하나, 강조점이 달라서 <b>관점</b>이 드러나요.'],
    ],
    draw(a) {
      const { c, k } = a
      const h1 = [
        ['(가) ○○중, 수업 중 휴대 전화 ', null],
        ['금지', c.red],
        ['… 학생들 ', null],
        ['“불편”', c.red],
      ]
      const h2 = [
        ['(나) ○○중, 휴대 전화 줄여 수업 ', null],
        ['집중도 높인다', c.green],
      ]
      const a1 = k(0.2, 0.7)
      const a2 = k(0.8, 1.3)
      a.box(40, 40, 720, 80, { fill: c.paper2, r: 12, alpha: a1 })
      a.box(40, 150, 720, 80, { fill: c.paper2, r: 12, alpha: a2 })
      const hi = k(3, 3.8)
      const p1 = segs(
        a,
        h1.map(([s, col]) => [s, hi > 0.5 ? col : null]),
        0,
        80,
        { size: 26, left: 64, alpha: a1 },
      )
      const p2 = segs(
        a,
        h2.map(([s, col]) => [s, hi > 0.5 ? col : null]),
        0,
        190,
        { size: 26, left: 64, alpha: a2 },
      )
      ;[p1[1], p1[3]].forEach(([x, w]) => a.line(x, 102, x + w * hi, 102, { color: c.red, width: 4 }))
      a.line(p2[1][0], 212, p2[1][0] + p2[1][1] * hi, 212, { color: c.green, width: 4 })
      const v = k(4.4, 5)
      a.text('불편을 강조', 220, 285, { size: 26, weight: 900, align: 'center', color: c.red, alpha: v })
      a.text('효과를 강조', 580, 285, { size: 26, weight: 900, align: 'center', color: c.green, alpha: k(5, 5.6) })
      const f = k(6.8, 7.4)
      a.box(80, 340, 640, 110, { stroke: c.kor, width: 3, r: 12, alpha: f })
      a.text('공통 사실', 400, 368, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: f })
      a.text('○○중이 수업 중 휴대 전화 사용을 막는다', 400, 415, { size: 26, weight: 900, align: 'center', alpha: k(7.4, 7.9) })
    },
  }
})()

// mid2 중학 개념 장면 (중1~중3 수학 · 영어 · 국어): 식 조각 · 입체 · 문장 조각으로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  function sector(cx, cy, r, a0, a1, n = 24) {
    const pts = [[cx, cy]]
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)])
    }
    return pts
  }
  // 꼭짓점 v에서 p1, p2 사이(작은 쪽) 각을 칠한다
  function angleMark(a, v, p1, p2, r, col, al = 1) {
    const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0])
    const a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0])
    let d = a2 - a1
    while (d > PI) d -= 2 * PI
    while (d < -PI) d += 2 * PI
    if (al > 0.001) a.fillPoly(sector(v[0], v[1], r, a1, a1 + d), col, 0.6 * al)
  }
  // 변 위 같은 길이 표시(눈금 n개)
  function ticks(a, p, q, n, o = {}) {
    const mx = (p[0] + q[0]) / 2
    const my = (p[1] + q[1]) / 2
    const L = Math.hypot(q[0] - p[0], q[1] - p[1])
    const ux = (q[0] - p[0]) / L
    const uy = (q[1] - p[1]) / L
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * 8
      const cx = mx + ux * s
      const cy = my + uy * s
      a.line(cx - uy * 10, cy + ux * 10, cx + uy * 10, cy - ux * 10, { color: o.color || a.c.ink, width: 3, alpha: o.alpha ?? 1 })
    }
  }
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.35 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 [x, w] 목록
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14, minW = 0) {
    const ws = list.map((s) => Math.max(minW, tw(a, s, size) + pad * 2))
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 색을 나눈 문장 한 줄: parts = [[글, 색]], 가운데 맞춤(o.left 있으면 왼쪽 맞춤). 조각마다 [x, w] 돌려줌
  function segs(a, parts, cx, y, o = {}) {
    const size = o.size || 26
    const weight = o.weight || 800
    const ws = parts.map(([s]) => a.width(s, { size, weight }))
    const total = ws.reduce((p, q) => p + q, 0)
    let x = o.left ?? cx - total / 2
    return parts.map(([s, col], i) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      const r = [x, ws[i]]
      x += ws[i]
      return r
    })
  }
  const mid = (p) => p[0] + p[1] / 2
  // 위로 휘는 화살표 (x1 → x2, 바닥 y, 높이 h)
  function hop(a, x1, x2, y, h, o = {}) {
    const p = o.p ?? 1
    if (p <= 0.001) return
    const pts = []
    for (let i = 0; i <= 30; i++) {
      const s = i / 30
      pts.push([x1 + (x2 - x1) * s, y - 4 * h * s * (1 - s)])
    }
    a.poly(pts, { color: o.color, width: 3, p })
    if (p > 0.98) a.arrow(pts[28][0], pts[28][1], pts[30][0], pts[30][1], { color: o.color, width: 3, head: 12 })
  }
  // 아래로 꺾인 화살표: x1(출발) 아래로 내려가 x2로 가서 위로 (바닥 y)
  function underArrow(a, x1, x2, yTop, yBot, o = {}) {
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.poly(
      [
        [x1, yTop],
        [x1, yBot],
        [x2, yBot],
      ],
      { color: o.color, width: 3, alpha: al },
    )
    a.arrow(x2, yBot, x2, yTop, { color: o.color, width: 3, alpha: al, head: 11 })
  }

  // ───── 중1 수학
  S['m1-linexpr'] = {
    len: 11,
    steps: [
      [0, '괄호 앞의 −3을 괄호 안의 <b>모든 항</b>에 곱해요.'],
      [3.5, '−3 × x = −3x, (−3) × (−2) = <b>+6</b>'],
      [7, 'x항끼리 모으면 −3x + 5x = 2x → <b>2x + 6</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const p = segs(
        a,
        [
          ['−3', c.red],
          ['(', null],
          ['x', c.math],
          [' − 2', c.amber],
          [')', null],
          [' + 5x', c.math],
        ],
        400,
        110,
        { size: 44, alpha: k(0, 0.5) },
      )
      const from = p[0][0] + p[0][1] / 2
      hop(a, from, mid(p[2]), 82, 42, { color: c.red, p: k(0.8, 1.8) })
      hop(a, from, p[3][0] + p[3][1] * 0.62, 82, 60, { color: c.red, p: k(1.8, 2.8) })
      // 둘째 줄: 조각
      const parts = ['−3x', '+6', '+5x']
      const cols = [c.math, c.amber, c.math]
      const xs = rowXs(a, parts, 34, 40, 400, 18)
      const labels = ['−3 × x', '(−3) × (−2)', '그대로']
      const ap = [k(3.6, 4.1), k(4.4, 4.9), k(5.2, 5.6)]
      parts.forEach((s, i) => {
        a.text(labels[i], mid(xs[i]), 200, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: ap[i] })
        chip(a, xs[i][0], 250, s, { size: 34, pad: 18, hi: cols[i], alpha: ap[i] })
      })
      // x항끼리 묶기
      const g = k(7, 7.6)
      if (g > 0.001) {
        a.poly(
          [
            [mid(xs[0]), 282],
            [mid(xs[0]), 310],
            [mid(xs[2]), 310],
            [mid(xs[2]), 282],
          ],
          { color: c.math, width: 3, alpha: g },
        )
        a.text('x항끼리: −3x + 5x = 2x', 400, 342, { size: 24, weight: 900, align: 'center', color: c.math, alpha: g })
      }
      const f = k(8.2, 8.8)
      if (f > 0.001)
        segs(
          a,
          [
            ['= ', null],
            ['2x', c.math],
            [' + ', null],
            ['6', c.amber],
          ],
          400,
          420,
          { size: 48, alpha: f },
        )
    },
  }

  S['m1-line'] = {
    len: 11,
    steps: [
      [0, '정육면체 윗면의 대각선 <b>AC</b>와 모서리를 견줘요.'],
      [3, '<b>만나는</b> 모서리 6개, <b>평행한</b> 모서리는 없어요.'],
      [6.5, '만나지도 평행하지도 않은 6개는 <b>꼬인 위치</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const P = {
        A: [80, 190],
        B: [280, 190],
        C: [370, 110],
        D: [170, 110],
        E: [80, 390],
        F: [280, 390],
        G: [370, 310],
        H: [170, 310],
      }
      const meet = ['AB', 'AD', 'AE', 'BC', 'CD', 'CG']
      const skew = ['BF', 'DH', 'EF', 'FG', 'GH', 'EH']
      const hidden = ['DH', 'EH', 'GH']
      const km = k(3, 3.6)
      const kp = k(4.4, 5)
      const ks = k(6.5, 7.1)
      const edge = (e, col, w, al) => {
        const [p, q] = [P[e[0]], P[e[1]]]
        a.line(p[0], p[1], q[0], q[1], { color: col, width: w, alpha: al, dash: hidden.includes(e) ? [8, 7] : null })
      }
      const base = k(0, 0.6)
      ;[...meet, ...skew].forEach((e) => edge(e, c.sub, 2, base))
      meet.forEach((e) => edge(e, c.green, 5, km))
      skew.forEach((e) => edge(e, c.red, 5, ks))
      edge('AC', c.math, 7, base)
      const lab = { A: [-20, -14], B: [10, -16], C: [20, -12], D: [-16, -16], E: [-20, 14], F: [18, 14], G: [20, 12], H: [18, -16] }
      Object.keys(P).forEach((n) => {
        a.text(n, P[n][0] + lab[n][0], P[n][1] + lab[n][1], { size: 22, weight: 900, align: 'center', alpha: base })
      })
      const rx = 450
      a.text('만나는 모서리 6개', rx, 70, { size: 26, weight: 900, color: c.green, alpha: km })
      a.text('AB · AD · AE', rx, 108, { size: 26, weight: 800, alpha: km })
      a.text('BC · CD · CG', rx, 142, { size: 26, weight: 800, alpha: km })
      a.text('평행한 모서리', rx, 198, { size: 26, weight: 900, color: c.amber, alpha: kp })
      a.text('없어요', rx, 236, { size: 26, weight: 800, alpha: kp })
      a.text('꼬인 위치 6개', rx, 292, { size: 26, weight: 900, color: c.red, alpha: ks })
      a.text('BF · DH · EF', rx, 330, { size: 26, weight: 800, alpha: ks })
      a.text('FG · GH · EH', rx, 364, { size: 26, weight: 800, alpha: ks })
      a.text('만나지도 않고', rx, 418, { size: 24, weight: 800, color: c.sub, alpha: k(8, 8.4) })
      a.text('평행하지도 않아요', rx, 452, { size: 24, weight: 800, color: c.sub, alpha: k(8, 8.4) })
    },
  }

  S['m1-congr'] = {
    len: 11,
    steps: [
      [0, '두 변의 길이와 <b>그 끼인각</b>의 크기가 같은 두 삼각형'],
      [3.5, '옮겨 포개면 딱 맞아요 → <b>SAS 합동</b>'],
      [7, '세 변(SSS), 두 변과 끼인각(SAS), 한 변과 양 끝 각(ASA)'],
    ],
    draw(a) {
      const { c, k } = a
      const A = [150, 70]
      const B = [70, 250]
      const C = [320, 250]
      const tri = (dx, o) => {
        const p = [
          [A[0] + dx, A[1]],
          [B[0] + dx, B[1]],
          [C[0] + dx, C[1]],
        ]
        if (o.fill) a.fillPoly(p, o.fill, o.fa * o.al)
        a.poly([...p, p[0]], { color: o.color, width: 3, alpha: o.al, dash: o.dash })
        angleMark(a, p[1], p[0], p[2], 38, c.amber, o.al)
        ticks(a, p[1], p[0], 1, { alpha: o.al })
        ticks(a, p[1], p[2], 2, { alpha: o.al })
        return p
      }
      const base = k(0, 0.6)
      tri(0, { fill: c.math, fa: 0.15, color: c.ink, al: base })
      a.text('A', A[0], A[1] - 26, { size: 24, weight: 900, align: 'center', alpha: base })
      a.text('B', B[0] - 24, B[1] + 6, { size: 24, weight: 900, align: 'center', alpha: base })
      a.text('C', C[0] + 24, C[1] + 6, { size: 24, weight: 900, align: 'center', alpha: base })
      const mv = k(3.6, 5.4)
      const dx = 400 * (1 - mv)
      const q = tri(dx, { fill: c.amber, fa: 0.2, color: c.red, al: base, dash: [9, 6] })
      const ql = base * (1 - k(3.6, 4))
      a.text('D', q[0][0], q[0][1] - 26, { size: 24, weight: 900, align: 'center', color: c.red, alpha: ql })
      a.text('E', q[1][0] - 24, q[1][1] + 6, { size: 24, weight: 900, align: 'center', color: c.red, alpha: ql })
      a.text('F', q[2][0] + 24, q[2][1] + 6, { size: 24, weight: 900, align: 'center', color: c.red, alpha: ql })
      const e = k(5.4, 5.9)
      a.text('AB = DE', 450, 90, { size: 26, weight: 900, alpha: e })
      a.text('BC = EF', 450, 135, { size: 26, weight: 900, alpha: e })
      a.text('∠B = ∠E (끼인각)', 450, 180, { size: 26, weight: 900, color: c.amber, alpha: e })
      a.text('△ABC ≡ △DEF', 450, 240, { size: 30, weight: 900, color: c.math, alpha: k(6, 6.4) })
      // 세 조건
      const list = ['SSS: 세 변', 'SAS: 두 변 + 끼인각', 'ASA: 한 변 + 양 끝 각']
      const xs = rowXs(a, list, 24, 16, 400, 12)
      list.forEach((s, i) => {
        chip(a, xs[i][0], 360, s, { size: 24, pad: 12, hi: i === 1 ? c.amber : null, alpha: k(7.2 + i * 0.4, 7.6 + i * 0.4) })
      })
      a.text('셋 중 하나만 맞으면 합동', 400, 440, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: k(8.8, 9.2) })
    },
  }

  S['m1-polyhedron'] = {
    len: 12,
    steps: [
      [0, '오각기둥의 모서리: 윗면 5 + 아랫면 5 + 옆 5 = <b>15</b> (3n)'],
      [4, '오각뿔의 모서리: 밑면 5 + 옆 5 = <b>10</b> (2n)'],
      [8, '면 · 꼭짓점도 n으로: 기둥 n + 2, 2n / 뿔 n + 1, n + 1'],
    ],
    draw(a) {
      const { c, k } = a
      const n = 5
      const ang = (i) => ((90 + 72 * i) * PI) / 180
      const ring = (cx, y) => Array.from({ length: n }, (_, i) => [cx + 120 * Math.cos(ang(i)), y + 38 * Math.sin(ang(i))])
      const cross = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
      const ln = (p, q, col, al, dashed) =>
        a.line(p[0], p[1], q[0], q[1], { color: col, width: 4, alpha: al, dash: dashed ? [8, 7] : null })
      // 오각기둥
      const pc = 190
      const top = ring(pc, 120)
      const bot = ring(pc, 270)
      const pv = bot.map((p, i) => cross(p, bot[(i + 1) % n], top[i]) > 0) // 옆면 i가 보이나
      const k1 = k(0.3, 1.1)
      const k2 = k(1.3, 2.1)
      const k3 = k(2.3, 3.1)
      a.text('오각기둥', pc, 40, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(0, 0.4) })
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        ln(top[i], top[j], c.amber, k1, false)
        ln(bot[i], bot[j], c.green, k2, !pv[i])
        ln(top[i], bot[i], c.red, k3, !pv[i] && !pv[(i + n - 1) % n])
      }
      segs(
        a,
        [
          ['모서리 ', null],
          ['5', c.amber],
          [' + ', null],
          ['5', c.green],
          [' + ', null],
          ['5', c.red],
          [' = 15', null],
        ],
        pc,
        345,
        { size: 26, alpha: k(3, 3.4) },
      )
      // 오각뿔
      const qc = 590
      const ap = [qc, 80]
      const base = ring(qc, 270)
      const qv = base.map((p, i) => cross(p, base[(i + 1) % n], ap) > 0)
      const k4 = k(4.2, 5)
      const k5 = k(5.2, 6)
      a.text('오각뿔', qc, 40, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(4, 4.4) })
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        ln(base[i], base[j], c.green, k4, !qv[i])
        ln(ap, base[i], c.red, k5, !qv[i] && !qv[(i + n - 1) % n])
      }
      segs(
        a,
        [
          ['모서리 ', null],
          ['5', c.green],
          [' + ', null],
          ['5', c.red],
          [' = 10', null],
        ],
        qc,
        345,
        { size: 26, alpha: k(6.4, 6.8) },
      )
      // 꼭짓점 점찍기 + 면 · 꼭짓점
      const kd = k(8.2, 8.8)
      if (kd > 0.001) {
        ;[...top, ...bot, ap, ...base].forEach((p) => a.dot(p[0], p[1], { r: 6, alpha: kd }))
      }
      a.text('면 7 = n + 2', pc, 395, { size: 24, weight: 900, align: 'center', alpha: k(8.6, 9) })
      a.text('꼭짓점 10 = 2n', pc, 435, { size: 24, weight: 900, align: 'center', alpha: k(9.2, 9.6) })
      a.text('면 6 = n + 1', qc, 395, { size: 24, weight: 900, align: 'center', alpha: k(8.6, 9) })
      a.text('꼭짓점 6 = n + 1', qc, 435, { size: 24, weight: 900, align: 'center', alpha: k(9.2, 9.6) })
    },
  }

  // ───── 중2 수학
  S['m2-poly'] = {
    len: 10,
    steps: [
      [0, '(4x²y + 2xy) ÷ 2xy: <b>각 항을</b> 2xy로 나눠요.'],
      [3, '4x²y ÷ 2xy: 같은 인수끼리 지우면 <b>2x</b>'],
      [6.5, '2xy ÷ 2xy = <b>1</b> → 답은 2x + 1'],
    ],
    draw(a) {
      const { c, k } = a
      segs(
        a,
        [
          ['(', null],
          ['4x²y', c.math],
          [' + ', null],
          ['2xy', c.amber],
          [') ÷ 2xy', null],
        ],
        400,
        50,
        { size: 34, alpha: k(0, 0.5) },
      )
      a.arrow(330, 80, 220, 118, { color: c.math, width: 3, p: k(0.8, 1.5) })
      a.arrow(470, 80, 590, 118, { color: c.amber, width: 3, p: k(0.8, 1.5) })
      // 분수 칸: 분자 · 분모를 인수 조각으로
      const frac = (cx, num, den, cut, t0, col, label) => {
        const al = k(t0, t0 + 0.5)
        a.text(label, cx, 150, { size: 24, weight: 900, align: 'center', color: col, alpha: al })
        const nx = rowXs(a, num, 26, 8, cx, 12, 42)
        const dx = rowXs(a, den, 26, 8, cx, 12, 42)
        num.forEach((s, i) => chip(a, nx[i][0], 205, s, { size: 26, w: nx[i][1], alpha: al }))
        den.forEach((s, i) => chip(a, dx[i][0], 285, s, { size: 26, w: dx[i][1], alpha: al }))
        const L = Math.max(nx[nx.length - 1][0] + nx[nx.length - 1][1] - nx[0][0], 140)
        a.line(cx - L / 2 - 8, 245, cx + L / 2 + 8, 245, { width: 3, alpha: al })
        // 지우기: cut = [[분자 번호, 분모 번호, 시각]]
        cut.forEach(([ni, di, tc]) => {
          const p = k(tc, tc + 0.4)
          if (p <= 0.001) return
          const st = (r, y) => a.line(r[0] + 4, y + 18, r[0] + 4 + (r[1] - 8) * p, y + 18 - 36 * p, { color: c.red, width: 4 })
          st(nx[ni], 205)
          st(dx[di], 285)
        })
      }
      frac(
        220,
        ['2', '2', 'x', 'x', 'y'],
        ['2', 'x', 'y'],
        [
          [0, 0, 3.2],
          [2, 1, 3.9],
          [4, 2, 4.6],
        ],
        1.4,
        c.math,
        '4x²y ÷ 2xy',
      )
      a.text('남은 것 2 × x = 2x', 220, 350, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(5.2, 5.6) })
      frac(
        590,
        ['2', 'x', 'y'],
        ['2', 'x', 'y'],
        [
          [0, 0, 6.6],
          [1, 1, 6.9],
          [2, 2, 7.2],
        ],
        1.8,
        c.amber,
        '2xy ÷ 2xy',
      )
      a.text('모두 지워지면 1', 590, 350, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(7.6, 8) })
      segs(
        a,
        [
          ['(4x²y + 2xy) ÷ 2xy = ', null],
          ['2x', c.math],
          [' + ', null],
          ['1', c.amber],
        ],
        400,
        430,
        { size: 34, alpha: k(8.2, 8.7) },
      )
    },
  }

  // ───── 국어
  S['km-explain'] = {
    len: 11,
    steps: [
      [0, '<b>비교</b>는 공통점, <b>대조</b>는 차이점을 견줘요.'],
      [3.5, '<b>분류</b>: 여러 대상을 기준에 따라 <b>종류</b>로 나눠요.'],
      [7, '<b>분석</b>: 한 대상을 이루는 <b>부분</b>으로 나눠요.'],
    ],
    draw(a) {
      const { c, k } = a
      const t0 = k(0, 0.5)
      chip(a, 40, 60, '연필', { size: 28, alpha: t0 })
      const bw = tw(a, '볼펜', 28) + 28
      chip(a, 760 - bw, 60, '볼펜', { size: 28, alpha: t0 })
      a.text('비교(공통점): 둘 다 글씨를 써요', 400, 60, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(0.8, 1.3) })
      a.text('대조(차이점): 지울 수 있어요 ↔ 잘 안 지워져요', 400, 130, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.red,
        alpha: k(1.8, 2.3),
      })
      a.line(30, 180, 770, 180, { color: c.rule, width: 2, alpha: k(3.3, 3.6) })
      // 나무 그림
      const tree = (cx, root, kids, kx, t1, col, note, rule, extra) => {
        const r = k(t1, t1 + 0.5)
        const rw = tw(a, root, 26) + 28
        chip(a, cx - rw / 2, 230, root, { size: 26, hi: col, alpha: r })
        if (extra) a.text(extra, cx + rw / 2 + 12, 230, { size: 22, weight: 800, color: c.sub, alpha: r })
        kids.forEach((s, i) => {
          const kk = k(t1 + 0.5 + i * 0.3, t1 + 0.9 + i * 0.3)
          a.line(cx, 256, kx[i], 316, { color: col, width: 3, alpha: kk })
          const w = tw(a, s, 24) + 24
          chip(a, kx[i] - w / 2, 340, s, { size: 24, pad: 12, alpha: kk })
        })
        a.text(note, cx, 405, { size: 26, weight: 900, align: 'center', color: col, alpha: k(t1 + 1.6, t1 + 2) })
        a.text(rule, cx, 448, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(t1 + 2.2, t1 + 2.6) })
      }
      tree(200, '동물', ['척추동물', '무척추동물'], [110, 290], 3.6, c.kor, '종류로 나눔 → 분류', '척추동물은 동물의 한 종류', '기준: 등뼈')
      a.line(400, 200, 400, 470, { color: c.rule, width: 2, alpha: k(6.8, 7.1) })
      tree(590, '자전거', ['바퀴', '핸들', '페달'], [480, 590, 700], 7.1, c.amber, '부분으로 나눔 → 분석', '바퀴는 자전거의 한 부분')
    },
  }

  S['km-irony'] = {
    len: 12,
    steps: [
      [0, '<b>반어</b>: 상황과 <b>반대로</b> 말해 속뜻을 강조해요.'],
      [4, '<b>역설</b>: 말끼리 부딪치지만 그 속에 진실이 있어요.'],
      [8, '반어는 말 ↔ 상황, 역설은 말 ↔ 말이 어긋나요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 반어
      const l = k(0, 0.5)
      a.text('반어', 210, 45, { size: 30, weight: 900, align: 'center', color: c.kor, alpha: l })
      a.box(40, 80, 340, 80, { fill: c.paper2, r: 12, alpha: l })
      a.box(40, 80, 340, 80, { stroke: c.sub, width: 2, r: 12, alpha: l })
      a.text('상황: 비가 쏟아지는 소풍날', 210, 120, { size: 24, weight: 800, align: 'center', alpha: l })
      const s = k(0.8, 1.3)
      a.box(40, 250, 340, 80, { fill: c.paper2, r: 12, alpha: s })
      a.box(40, 250, 340, 80, { stroke: c.kor, width: 3, r: 12, alpha: s })
      a.text('말: “날씨 한번 좋다.”', 210, 290, { size: 26, weight: 900, align: 'center', alpha: s })
      const r1 = k(1.6, 2.2)
      a.arrow(210, 205, 210, 166, { color: c.red, width: 3, alpha: r1, p: 1 })
      a.arrow(210, 205, 210, 244, { color: c.red, width: 3, alpha: r1, p: 1 })
      a.text('반대', 240, 205, { size: 24, weight: 900, color: c.red, alpha: r1 })
      a.text('속뜻: 날씨가 나빠 속상해요', 210, 375, { size: 24, weight: 800, align: 'center', color: c.marker, alpha: k(2.6, 3) })
      a.line(400, 30, 400, 400, { color: c.rule, width: 2, alpha: k(3.8, 4.1) })
      // 역설
      const r = k(4, 4.5)
      a.text('역설', 590, 45, { size: 30, weight: 900, align: 'center', color: c.kor, alpha: r })
      a.text('(예시 문장)', 590, 82, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: r })
      const xs = rowXs(a, ['눈 감아야', '보이는 얼굴'], 26, 24, 590, 14)
      chip(a, xs[0][0], 130, '눈 감아야', { size: 26, hi: c.amber, alpha: r })
      chip(a, xs[1][0], 130, '보이는 얼굴', { size: 26, hi: c.red, alpha: k(4.4, 4.9) })
      const b = k(5, 5.5)
      a.text('안 보임', mid(xs[0]), 190, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: b })
      a.text('보임', mid(xs[1]), 190, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: b })
      underArrow(a, mid(xs[0]), mid(xs[1]), 210, 235, { color: c.red, alpha: b })
      a.text('말끼리 부딪침', 590, 268, { size: 24, weight: 900, align: 'center', color: c.red, alpha: b })
      a.text('속뜻: 그리운 얼굴이', 590, 330, { size: 24, weight: 800, align: 'center', color: c.marker, alpha: k(6.2, 6.6) })
      a.text('마음속에 또렷이 떠오름', 590, 370, { size: 24, weight: 800, align: 'center', color: c.marker, alpha: k(6.2, 6.6) })
      // 정리
      const f = k(8.2, 8.7)
      a.box(60, 410, 680, 60, { fill: c.paper2, r: 12, alpha: f })
      segs(
        a,
        [
          ['반어 = 말 ↔ ', null],
          ['상황', c.kor],
          ['    역설 = 말 ↔ ', null],
          ['말', c.red],
        ],
        400,
        440,
        { size: 26, alpha: f },
      )
    },
  }

  // ───── 영어
  S['em-toinf'] = {
    len: 11,
    steps: [
      [0, 'I like <b>to read</b> books. 읽는 <b>것</b> → 명사 역할'],
      [3.5, 'I have a book <b>to read</b>. 읽<b>을</b> 책 → 형용사 역할'],
      [7, 'He ran <b>to catch</b> the bus. 잡<b>으려고</b> → 부사 역할(목적)'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        {
          y: 70,
          t: 0,
          parts: [
            ['I ', null],
            ['like', c.amber],
            [' ', null],
            ['to read', c.eng],
            [' books.', null],
          ],
          from: 3,
          to: 1,
          ko: '책 읽는 것을 좋아한다',
          role: '명사: ~하는 것',
          tag: '목적어',
        },
        {
          y: 210,
          t: 3.6,
          parts: [
            ['I have ', null],
            ['a book', c.amber],
            [' ', null],
            ['to read', c.eng],
            ['.', null],
          ],
          from: 3,
          to: 1,
          ko: '읽을 책이 있다',
          role: '형용사: ~할',
          tag: '꾸밈',
        },
        {
          y: 350,
          t: 7.1,
          parts: [
            ['He ', null],
            ['ran', c.amber],
            [' ', null],
            ['to catch', c.eng],
            [' the bus.', null],
          ],
          from: 3,
          to: 1,
          ko: '버스를 잡으려고 뛰었다',
          role: '부사: ~하려고',
          tag: '왜?',
        },
      ]
      rows.forEach((r) => {
        const al = k(r.t, r.t + 0.5)
        if (al <= 0.001) return
        const p = segs(a, r.parts, 0, r.y, { size: 32, alpha: al, left: 40 })
        a.hl(p[3][0] - 4, r.y + 18, p[3][1] + 8, 4, k(r.t + 0.3, r.t + 0.9), c.eng)
        const ar = k(r.t + 0.9, r.t + 1.4)
        underArrow(a, mid(p[r.from]), mid(p[r.to]), r.y + 26, r.y + 44, { color: c.amber, alpha: ar })
        a.text(r.tag, (mid(p[r.from]) + mid(p[r.to])) / 2, r.y + 68, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: ar })
        a.text(r.ko, 40, r.y + 100, { size: 24, weight: 800, color: c.sub, alpha: k(r.t + 1.4, r.t + 1.8) })
        const w = tw(a, r.role, 24) + 28
        chip(a, 760 - w, r.y, r.role, { size: 24, hi: c.eng, alpha: k(r.t + 1.8, r.t + 2.2) })
      })
    },
  }

  S['em-indirect'] = {
    len: 10,
    steps: [
      [0, '직접 묻기: Where <b>does</b> she live?'],
      [3, '문장 안에 넣으면 <b>의문사 + 주어 + 동사</b> 순서'],
      [6.5, 'does는 빠지고 동사가 받아요: live → <b>lives</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const top = ['Where', 'does', 'she', 'live?']
      const bot = ['Do you know', 'where', 'she', 'lives?']
      const tp = rowXs(a, top, 30, 24, 400, 16)
      const bp = rowXs(a, bot, 30, 24, 400, 16)
      const tc = [c.amber, c.red, c.green, c.eng]
      const tTag = ['의문사', '', '주어', '동사']
      const t0 = k(0, 0.5)
      top.forEach((w, i) => {
        chip(a, tp[i][0], 110, w, { size: 30, pad: 16, hi: tc[i], alpha: t0 })
        if (tTag[i]) a.text(tTag[i], mid(tp[i]), 55, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(0.8, 1.2) })
      })
      // does 지우기
      const cut = k(6.6, 7.1)
      if (cut > 0.001) {
        const r = tp[1]
        a.line(r[0] - 4, 132, r[0] - 4 + (r[1] + 8) * cut, 88, { color: c.red, width: 5 })
      }
      const ba = [k(3.2, 3.7), k(3.2, 3.7), k(4, 4.5), k(4.8, 5.3)]
      a.arrow(mid(tp[0]), 140, mid(bp[1]), 270, { color: c.amber, width: 3, p: k(3.2, 3.8) })
      a.arrow(mid(tp[2]), 140, mid(bp[2]), 270, { color: c.green, width: 3, p: k(4, 4.6) })
      a.arrow(mid(tp[3]), 140, mid(bp[3]), 270, { color: c.eng, width: 3, p: k(4.8, 5.4) })
      a.arrow(mid(tp[1]) + 10, 140, bp[3][0] + bp[3][1] - 26, 270, { color: c.red, width: 3, dash: [8, 6], p: k(7.2, 7.9) })
      const bc = [null, c.amber, c.green, c.eng]
      bot.forEach((w, i) => {
        chip(a, bp[i][0], 305, w, { size: 30, pad: 16, hi: bc[i], alpha: i === 0 ? k(2.6, 3) : ba[i] })
      })
      const u = k(5.6, 6)
      if (u > 0.001) {
        const x1 = bp[1][0]
        const x2 = bp[3][0] + bp[3][1]
        a.poly(
          [
            [x1, 345],
            [x1, 357],
            [x2, 357],
            [x2, 345],
          ],
          { color: c.sub, width: 3, alpha: u },
        )
        a.text('의문사 + 주어 + 동사', (x1 + x2) / 2, 385, { size: 24, weight: 900, align: 'center', color: c.eng, alpha: u })
      }
      a.text('Do you know where does she live? ✕', 400, 445, { size: 26, weight: 800, align: 'center', color: c.red, alpha: k(8.4, 8.8) })
    },
  }

  S['em-participle'] = {
    len: 11,
    steps: [
      [0, '아기가 <b>운다</b>(스스로 함) → a <b>crying</b> baby'],
      [3.5, '창문이 <b>깨졌다</b>(당함) → a <b>broken</b> window'],
      [7, '꾸미는 말이 길면 명사 <b>뒤</b>: the boy playing soccer'],
    ],
    draw(a) {
      const { c, k } = a
      const card = (x, t0, words, col, rel, kind) => {
        const al = k(t0, t0 + 0.5)
        if (al <= 0.001) return
        a.box(x, 30, 360, 250, { fill: c.paper2, r: 14, alpha: al })
        a.box(x, 30, 360, 250, { stroke: col, width: 3, r: 14, alpha: al })
        const xs = rowXs(a, words, 28, 10, x + 180, 12)
        words.forEach((w, i) => chip(a, xs[i][0], 90, w, { size: 28, pad: 12, fill: c.paper2, hi: i === 1 ? col : null, alpha: al }))
        const ar = k(t0 + 0.6, t0 + 1.1)
        underArrow(a, mid(xs[1]), mid(xs[2]), 118, 138, { color: col, alpha: ar })
        a.text(rel, x + 180, 185, { size: 24, weight: 900, align: 'center', alpha: k(t0 + 1, t0 + 1.4) })
        a.text(kind, x + 180, 235, { size: 24, weight: 900, align: 'center', color: col, alpha: k(t0 + 1.6, t0 + 2) })
      }
      card(30, 0, ['a', 'crying', 'baby'], c.eng, '아기가 운다 → 하는 쪽', '현재분사 -ing: 우는')
      card(410, 3.6, ['a', 'broken', 'window'], c.amber, '창문이 깨졌다 → 당한 쪽', '과거분사 p.p.: 깨진')
      // 명사 뒤
      const b = k(7.1, 7.6)
      if (b > 0.001) {
        const xs = rowXs(a, ['the boy', 'playing soccer'], 30, 16, 400, 16)
        chip(a, xs[0][0], 340, 'the boy', { size: 30, pad: 16, alpha: b })
        chip(a, xs[1][0], 340, 'playing soccer', { size: 30, pad: 16, hi: c.eng, alpha: b })
        const ar = k(7.7, 8.2)
        a.poly(
          [
            [mid(xs[1]), 370],
            [mid(xs[1]), 392],
            [mid(xs[0]), 392],
          ],
          { color: c.eng, width: 3, alpha: ar },
        )
        a.arrow(mid(xs[0]), 392, mid(xs[0]), 372, { color: c.eng, width: 3, alpha: ar, head: 11 })
        a.text('축구를 하는 소년 (분사 + 다른 말 → 명사 뒤)', 400, 440, {
          size: 24,
          weight: 800,
          align: 'center',
          color: c.sub,
          alpha: k(8.4, 8.8),
        })
      }
    },
  }
})()

// ms1 중학 개념 장면 (중1 과학): 입자 · 화살표 · 피스톤 · 궤도로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  const tw = (a, s, size = 24, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 24
    const pad = o.pad ?? 12
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 20
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 가운데 기준 상자, [반너비, 반높이] 돌려줌
  function chipC(a, cx, y, s, o = {}) {
    const size = o.size || 24
    const w = o.w || tw(a, s, size, o.weight || 800) + (o.pad ?? 12) * 2
    chip(a, cx - w / 2, y, s, { ...o, w })
    return [w / 2, (o.h || size + 20) / 2]
  }
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 12) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  function segs(a, parts, x, y, o = {}) {
    const size = o.size || 24
    const weight = o.weight || 800
    parts.forEach(([s, col]) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      x += a.width(s, { size, weight })
    })
    return x
  }
  const rnd = (i, k = 0) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
    return v - Math.floor(v)
  }
  function ell(cx, cy, rx, ry, n = 48, a0 = 0, a1 = 2 * PI) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)])
    }
    return pts
  }
  function bounce(p, L) {
    const m = ((p % (2 * L)) + 2 * L) % (2 * L)
    return m > L ? 2 * L - m : m
  }
  // 상자 안을 날아다니는 입자: d = 지금까지 간 거리
  function flyPos(i, d, x, y, w, h, r) {
    const W = w - 2 * r
    const H = h - 2 * r
    const ang = rnd(i, 3) * 2 * PI
    return [x + r + bounce(rnd(i, 1) * W + Math.cos(ang) * d, W), y + r + bounce(rnd(i, 2) * H + Math.sin(ang) * d, H)]
  }
  // 날아다니는 입자 여러 개 + 짧은 꼬리
  function gas(a, n, x, y, w, h, o = {}) {
    const r = o.r || 9
    const dist = o.dist || ((tt) => tt * (o.sp || 120))
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    const d = dist(a.t)
    const d0 = dist(Math.max(0, a.t - 0.12))
    for (let i = 0; i < n; i++) {
      const p = flyPos(i, d, x, y, w, h, r)
      const q = flyPos(i, d0, x, y, w, h, r)
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 60)
        a.line(q[0], q[1], p[0], p[1], { color: o.color || a.c.sci, width: 3, alpha: 0.35 * al })
      a.dot(p[0], p[1], { r, color: o.color || a.c.sci, alpha: al })
    }
  }
  // 제자리 떨림
  const jig = (i, t, amp) => [amp * Math.sin(t * (9 + 3 * rnd(i, 4)) + i * 1.7), amp * Math.cos(t * (8 + 3 * rnd(i, 5)) + i * 2.3)]
  function flame(a, x, y, s = 1, al = 1) {
    if (al <= 0.001) return
    a.fillPoly(
      [
        [x - 14 * s, y],
        [x, y - 34 * s],
        [x + 14 * s, y],
      ],
      a.c.red,
      0.85 * al,
    )
    a.fillPoly(
      [
        [x - 7 * s, y],
        [x, y - 18 * s],
        [x + 7 * s, y],
      ],
      a.c.amber,
      al,
    )
  }
  function thermo(a, x, yTop, yBot, f, col, al = 1) {
    if (al <= 0.001) return
    a.box(x - 8, yTop, 16, yBot - yTop, { stroke: a.c.ink, width: 2, r: 8, alpha: al })
    a.dot(x, yBot + 8, { r: 13, color: col, alpha: al })
    const top = yBot - (yBot - yTop - 6) * Math.max(0, Math.min(1, f))
    a.box(x - 4, top, 8, yBot - top + 4, { fill: col, r: 4, alpha: al })
  }
  // 상자 가장자리에서 시작하는 점 (p 상자에서 q 쪽으로)
  function edgePt(p, q, hw, hh, m = 5) {
    const dx = q[0] - p[0]
    const dy = q[1] - p[1]
    const s = Math.min(dx ? (hw + m) / Math.abs(dx) : 1e9, dy ? (hh + m) / Math.abs(dy) : 1e9)
    return [p[0] + dx * s, p[1] + dy * s]
  }
  // 반쪽이 밝은 원 (side: 1 오른쪽 밝음, -1 왼쪽, 0 전체, null 어두움)
  function moon(a, x, y, r, side, al = 1) {
    if (al <= 0.001) return
    const c = a.c
    a.fillPoly(ell(x, y, r, r, 36), c.sub, 0.35 * al)
    if (side === 0) a.fillPoly(ell(x, y, r, r, 36), c.sci, al)
    else if (side === 1) a.fillPoly(ell(x, y, r, r, 24, -PI / 2, PI / 2), c.sci, al)
    else if (side === -1) a.fillPoly(ell(x, y, r, r, 24, PI / 2, (3 * PI) / 2), c.sci, al)
    a.poly(ell(x, y, r, r, 36), { color: c.ink, width: 2, alpha: al })
  }
  function spring(a, x, y0, y1, o = {}) {
    const n = Math.max(4, Math.min(10, Math.round((y1 - y0) / 8)))
    const pts = [
      [x, y0],
      [x, y0 + 8],
    ]
    const L = y1 - y0 - 16
    for (let i = 0; i < n; i++) pts.push([x + (i % 2 ? -12 : 12), y0 + 8 + (L * (i + 0.5)) / n])
    pts.push([x, y1 - 8], [x, y1])
    a.poly(pts, { color: o.color || a.c.ink, width: 3, alpha: o.alpha ?? 1 })
  }

  // ───── 과학과 인류의 지속가능한 삶
  S['ms1-inquiry'] = {
    len: 11,
    steps: [
      [0, '문제 인식 → 가설 → 설계 · 수행 → 자료 해석 → 결론'],
      [3.5, '<b>조작 변인</b>(물의 양) 하나만 바꾸고, 나머지는 같게(<b>통제 변인</b>)'],
      [7, '그래서 달라져 재는 값, 끓기까지 걸린 시간이 <b>종속 변인</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      const chain = ['문제 인식', '가설 설정', '설계 · 수행', '자료 해석', '결론 도출']
      const xs = rowXs(a, chain, 22, 32, 400, 10)
      chain.forEach((s, i) => {
        const al = k(0.3 + i * 0.5, 0.7 + i * 0.5)
        chip(a, xs[i][0], 52, s, { size: 22, pad: 10, alpha: al, hi: c.sci })
        if (i > 0) a.arrow(xs[i - 1][0] + xs[i - 1][1] + 5, 52, xs[i][0] - 5, 52, { color: c.sub, width: 2, head: 9, alpha: al })
      })
      const cx = [170, 400, 630]
      const lv = [0.3, 0.55, 0.8]
      const ml = ['물 100 mL', '물 200 mL', '물 300 mL']
      const bw = [40, 75, 110]
      const base = k(3.5, 4.1)
      const top = 120
      const bot = 240
      cx.forEach((x, i) => {
        const w = 140
        const wh = (bot - top - 6) * lv[i]
        a.fillPoly(
          [
            [x - w / 2 + 3, bot - wh],
            [x + w / 2 - 3, bot - wh],
            [x + w / 2 - 3, bot - 3],
            [x - w / 2 + 3, bot - 3],
          ],
          c.math,
          0.3 * base,
        )
        a.poly(
          [
            [x - w / 2, top],
            [x - w / 2, bot],
            [x + w / 2, bot],
            [x + w / 2, top],
          ],
          { color: c.ink, width: 3, alpha: base },
        )
        flame(a, x - 26, 282, 0.9, base)
        flame(a, x + 26, 282, 0.9, base)
        a.text(ml[i], x, 312, { size: 24, weight: 900, align: 'center', color: c.math, alpha: base })
        // 끓기 시작하면 기포
        const bt = 7.3 + i * 0.9
        if (t > bt) {
          for (let j = 0; j < 5; j++) {
            const ph = ((t - bt) * 1.1 + j / 5) % 1
            a.ring(x - 44 + j * 22, bot - 8 - ph * (wh - 16), 5, { color: c.math, width: 2, alpha: 0.9 })
          }
        }
        const g = k(bt, bt + 0.6)
        if (g > 0.001) a.box(x - bw[i] / 2, 352, bw[i] * g, 22, { fill: c.sci, r: 5 })
      })
      a.text('걸린 시간', 30, 363, { size: 22, weight: 900, color: c.sci, alpha: k(7.3, 7.8) })
      const l1 = k(4.2, 4.8)
      if (l1 > 0.001)
        segs(
          a,
          [
            ['조작 변인: ', c.math],
            ['물의 양', null],
            ['    통제 변인: ', c.green],
            ['불 세기 · 처음 온도 · 냄비', null],
          ],
          40,
          418,
          { size: 22, alpha: l1 },
        )
      const l2 = k(7.6, 8.2)
      if (l2 > 0.001)
        segs(
          a,
          [
            ['종속 변인: ', c.sci],
            ['물이 끓기 시작할 때까지 걸린 시간', null],
          ],
          40,
          458,
          { size: 22, alpha: l2 },
        )
    },
  }

  S['ms1-sustain'] = {
    len: 11,
    steps: [
      [0, '백신 · 비료 · 인쇄술 · 증기 기관으로 삶이 나아졌어요'],
      [3.5, '화석 연료로 <b>이산화 탄소</b>가 늘고, 플라스틱 쓰레기가 쌓여요'],
      [7, '<b>지속가능한 발전</b>: 미래 세대 몫을 남기며 지금 필요 채우기'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('좋아진 점', 40, 44, { size: 26, weight: 900, color: c.green, alpha: k(0, 0.5) })
      const good = ['백신 → 건강', '비료 → 식량', '인쇄술 → 지식', '증기 기관 → 생산']
      good.forEach((s, i) => {
        const x = 40 + (i % 2) * 180
        const y = 96 + Math.floor(i / 2) * 58
        chip(a, x, y, s, { size: 22, pad: 10, hi: c.green, alpha: k(0.4 + i * 0.5, 0.9 + i * 0.5) })
      })
      a.text('생긴 문제', 440, 44, { size: 26, weight: 900, color: c.red, alpha: k(3.5, 4) })
      chip(a, 440, 96, '화석 연료 → 이산화 탄소 증가', { size: 22, pad: 10, hi: c.red, alpha: k(3.8, 4.3) })
      chip(a, 440, 154, '잘 썩지 않는 플라스틱 쓰레기', { size: 22, pad: 10, hi: c.red, alpha: k(4.4, 4.9) })
      // 저울: 지금 세대 ↔ 미래 세대
      const th = 0.17 * (k(4.4, 5.4) - k(7.2, 8.2))
      const P = [400, 300]
      const L = [P[0] - 200 * Math.cos(th), P[1] + 200 * Math.sin(th)]
      const R = [P[0] + 200 * Math.cos(th), P[1] - 200 * Math.sin(th)]
      const bl = k(0, 0.6)
      a.fillPoly(
        [
          [400, 300],
          [374, 352],
          [426, 352],
        ],
        c.sub,
        0.8 * bl,
      )
      a.line(L[0], L[1], R[0], R[1], { color: c.ink, width: 5, alpha: bl })
      ;[
        [L, '지금 세대'],
        [R, '미래 세대'],
      ].forEach(([p, s]) => {
        a.line(p[0] - 60, p[1] + 32, p[0], p[1], { color: c.sub, width: 2, alpha: bl })
        a.line(p[0] + 60, p[1] + 32, p[0], p[1], { color: c.sub, width: 2, alpha: bl })
        chip(a, p[0] - 75, p[1] + 52, s, { size: 22, w: 150, h: 40, alpha: bl })
      })
      a.text('지속가능한 발전', 400, 244, { size: 26, weight: 900, align: 'center', color: c.green, alpha: k(7.4, 8) })
      const fix = ['신재생 에너지', '재활용', '생분해성 소재', '에너지 아끼기']
      const fx = rowXs(a, fix, 22, 14, 400, 10)
      fix.forEach((s, i) => chip(a, fx[i][0], 446, s, { size: 22, pad: 10, hi: c.green, alpha: k(7.8 + i * 0.3, 8.2 + i * 0.3) }))
    },
  }

  // ───── 생물의 구성과 다양성
  S['ms1-cell'] = {
    len: 11,
    steps: [
      [0, '동물 세포: <b>핵 · 세포막 · 미토콘드리아</b>'],
      [3.5, '식물 세포에는 <b>세포벽 · 엽록체</b>가 더 있어요'],
      [7, '동물은 <b>기관계</b>, 식물은 <b>조직계</b> 단계가 있어요'],
    ],
    draw(a) {
      const { c, k } = a
      const ka = k(0, 0.6)
      const kp = k(3.5, 4.1)
      const km = k(4.3, 4.9)
      a.text('동물 세포', 200, 40, { size: 26, weight: 900, align: 'center', alpha: ka })
      a.fillPoly(ell(200, 172, 140, 98), c.paper2, ka)
      a.poly(ell(200, 172, 140, 98), { color: c.ink, width: 3, alpha: ka })
      a.dot(185, 168, { r: 30, color: c.math, alpha: 0.85 * k(0.5, 1) })
      ;[
        [105, 130],
        [275, 125],
        [285, 215],
        [115, 215],
      ].forEach(([x, y]) => a.fillPoly(ell(x, y, 20, 9), c.red, 0.85 * k(1.2, 1.8)))
      a.text('식물 세포', 600, 40, { size: 26, weight: 900, align: 'center', alpha: kp })
      a.box(440, 72, 320, 200, { stroke: c.amber, width: 12, r: 6, alpha: Math.max(kp, 0) })
      a.box(453, 85, 294, 174, { fill: c.paper2, r: 4, alpha: kp })
      a.box(453, 85, 294, 174, { stroke: c.ink, width: 2, r: 4, alpha: kp })
      a.dot(600, 172, { r: 28, color: c.math, alpha: 0.85 * kp })
      ;[
        [530, 172],
        [670, 172],
      ].forEach(([x, y]) => a.fillPoly(ell(x, y, 18, 8), c.red, 0.85 * kp))
      ;[
        [500, 115],
        [700, 115],
        [500, 230],
        [700, 230],
        [600, 112],
        [600, 236],
      ].forEach(([x, y]) => a.fillPoly(ell(x, y, 20, 10), c.green, 0.9 * km))
      // 범례
      const leg = (x, y, items, al) => {
        items.forEach(([s, col]) => {
          a.dot(x + 9, y, { r: 9, color: col, alpha: al })
          a.text(s, x + 24, y, { size: 22, weight: 800, alpha: al })
          x += 24 + tw(a, s, 22) + 18
        })
      }
      a.text('모두:', 40, 312, { size: 22, weight: 900, color: c.sub, alpha: ka })
      leg(
        100,
        312,
        [
          ['핵', c.math],
          ['세포막', c.ink],
          ['미토콘드리아', c.red],
        ],
        k(0.5, 1.5),
      )
      a.text('식물만:', 450, 312, { size: 22, weight: 900, color: c.sub, alpha: kp })
      leg(
        530,
        312,
        [
          ['세포벽', c.amber],
          ['엽록체', c.green],
        ],
        km,
      )
      // 구성 단계
      const rows = [
        ['동물', ['세포', '조직', '기관', '기관계', '개체'], 3, 380],
        ['식물', ['세포', '조직', '조직계', '기관', '개체'], 2, 442],
      ]
      rows.forEach(([who, list, hiI, y], ri) => {
        const al = k(7 + ri * 0.8, 7.6 + ri * 0.8)
        if (al <= 0.001) return
        a.text(who, 40, y, { size: 24, weight: 900, alpha: al })
        let x = 110
        list.forEach((s, i) => {
          const w = chip(a, x, y, s, {
            size: 22,
            pad: 10,
            h: 42,
            alpha: al,
            hi: i === hiI ? c.amber : null,
            stroke: i === hiI ? c.amber : c.ink,
            bw: i === hiI ? 3 : 2,
          })
          if (i < list.length - 1) a.arrow(x + w + 6, y, x + w + 30, y, { color: c.sub, width: 2, head: 8, alpha: al })
          x += w + 36
        })
      })
    },
  }

  S['ms1-classify'] = {
    len: 12,
    steps: [
      [0, '같은 종: 짝짓기로 <b>생식 능력 있는 자손</b>을 낳아요'],
      [3.5, '기준을 하나씩 물어 무리를 나눠요'],
      [8.5, '종 → 속 → 과 → 목 → 강 → 문 → 계, 갈수록 <b>범위가 넓어요</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const toks = ['진돗개', '×', '푸들', '→', '강아지', '→', '새끼를 낳아요', '→', '같은 종']
      const xs = rowXs(a, toks, 22, 8, 400, 10)
      toks.forEach((s, i) => {
        const al = k(0.2 + i * 0.25, 0.6 + i * 0.25)
        if (s === '×' || s === '→')
          a.text(s, xs[i][0] + xs[i][1] / 2, 48, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: al })
        else chip(a, xs[i][0], 48, s, { size: 22, pad: 10, h: 40, alpha: al, hi: i === 8 ? c.sci : null })
      })
      // 분류 열쇠
      const Q = [
        ['핵막이 있나요?', '아니요', '젖산균', '예'],
        ['몸이 균사로 되어 있나요?', '예', '표고버섯', '아니요'],
        ['광합성을 하나요?', '아니요', '고양이', '예'],
        ['뿌리 · 줄기 · 잎이 구별되나요?', '아니요', '미역', '예'],
      ]
      const y0 = 122
      const dy = 65
      Q.forEach(([q, side, res, down], i) => {
        const y = y0 + i * dy
        const al = k(3.6 + i * 1, 4.1 + i * 1)
        if (al <= 0.001) return
        chip(a, 40, y, q, { size: 22, w: 310, h: 38, alpha: al })
        a.arrow(356, y, 462, y, { color: c.sub, width: 2, head: 9, alpha: al })
        a.text(side, 409, y - 18, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
        chip(a, 470, y, res, { size: 22, pad: 12, h: 38, hi: c.green, alpha: al })
        a.arrow(195, y + 21, 195, y + dy - 21, { color: c.sub, width: 2, head: 8, alpha: al })
        a.text(down, 207, y + dy / 2, { size: 22, weight: 800, color: c.sub, alpha: al })
      })
      const sw = tw(a, '소나무', 22) + 24
      chip(a, 195 - sw / 2, y0 + 4 * dy, '소나무', { size: 22, w: sw, h: 38, hi: c.green, alpha: k(7.6, 8.1) })
      // 분류 단계
      const lv = ['종', '속', '과', '목', '강', '문', '계']
      let x = 40
      lv.forEach((s, i) => {
        const w = 42 + i * 8
        chip(a, x, 452, s, { size: 22, w, h: 40, hi: c.sci, alpha: k(8.6 + i * 0.25, 9 + i * 0.25) })
        x += w + 10
      })
      a.text('범위가 넓어져요 →', x + 6, 452, { size: 22, weight: 900, color: c.sci, alpha: k(10.4, 10.9) })
    },
  }

  S['ms1-biodiv'] = {
    len: 12,
    steps: [
      [0, '먹이 관계가 한 줄인 곳과 그물처럼 얽힌 곳'],
      [4, '개구리가 사라지면? 한 줄이면 뱀이 먹이를 잃어요'],
      [8, '얽혀 있으면 다른 먹이로 버텨요 → 종이 <b>다양</b>할수록 안정'],
    ],
    draw(a) {
      const { c, k } = a
      const b = k(0, 0.6)
      const gone = k(4.3, 4.9)
      a.text('한 줄 먹이 사슬', 190, 40, { size: 26, weight: 900, align: 'center', alpha: b })
      a.text('얽힌 먹이 그물', 590, 40, { size: 26, weight: 900, align: 'center', alpha: b })
      const N = {
        l뱀: [190, 110, '뱀'],
        l개구리: [190, 190, '개구리'],
        l메뚜기: [190, 270, '메뚜기'],
        l풀: [190, 350, '풀'],
        r뱀: [590, 110, '뱀'],
        r개구리: [480, 190, '개구리'],
        r참새: [700, 190, '참새'],
        r메뚜기: [480, 270, '메뚜기'],
        r쥐: [700, 270, '쥐'],
        r풀: [590, 350, '풀'],
      }
      const half = {}
      Object.keys(N).forEach((key) => (half[key] = [(tw(a, N[key][2], 24) + 24) / 2, 22]))
      const E = [
        ['l풀', 'l메뚜기'],
        ['l메뚜기', 'l개구리'],
        ['l개구리', 'l뱀'],
        ['r풀', 'r메뚜기'],
        ['r풀', 'r쥐'],
        ['r메뚜기', 'r개구리'],
        ['r메뚜기', 'r참새'],
        ['r개구리', 'r뱀'],
        ['r참새', 'r뱀'],
        ['r쥐', 'r뱀'],
      ]
      const kr = k(0.8, 1.6)
      E.forEach(([p, q]) => {
        const P = N[p]
        const Qn = N[q]
        const s = edgePt(P, Qn, ...half[p])
        const e = edgePt(Qn, P, ...half[q])
        const frog = p.includes('개구리') || q.includes('개구리')
        a.arrow(s[0], s[1], e[0], e[1], { color: c.green, width: 3, head: 10, alpha: kr * (frog ? 1 - 0.75 * gone : 1) })
      })
      Object.keys(N).forEach((key) => {
        const [x, y, s] = N[key]
        const frog = key.includes('개구리')
        const sl = key === 'l뱀' ? k(5.2, 5.8) : key === 'r뱀' ? k(8.2, 8.8) : 0
        const st = sl > 0.5 ? (key === 'l뱀' ? c.red : c.green) : c.ink
        chipC(a, x, y, s, { size: 24, h: 44, stroke: st, bw: sl > 0.5 ? 4 : 2, alpha: b * (frog ? 1 - 0.6 * gone : 1) })
        if (frog && gone > 0.001) {
          const [hw, hh] = half[key]
          a.line(x - hw, y - hh, x + hw, y + hh, { color: c.red, width: 4, alpha: gone })
          a.line(x - hw, y + hh, x + hw, y - hh, { color: c.red, width: 4, alpha: gone })
        }
      })
      const sl = k(5.2, 5.8)
      if (sl > 0.001) {
        a.text('먹이가 없어요', 190, 72, { size: 22, weight: 900, align: 'center', color: c.red, alpha: sl })
      }
      const sr = k(8.2, 8.8)
      if (sr > 0.001) {
        a.text('쥐 · 참새를 먹어요', 590, 72, { size: 22, weight: 900, align: 'center', color: c.green, alpha: sr })
      }
      a.text('종이 다양하고 먹이 관계가 복잡할수록 생태계가 안정해요', 400, 440, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.green,
        alpha: k(9.2, 9.8),
      })
    },
  }

  // ───── 열
  S['ms1-heat'] = {
    len: 11,
    steps: [
      [0, '가열하면 입자 운동이 <b>활발</b>해지고 온도가 올라가요'],
      [4, '열은 <b>높은 온도 → 낮은 온도</b>로: 고체는 <b>전도</b>'],
      [7, '액체 · 기체는 <b>대류</b>, 물질 없이 오는 것은 <b>복사</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      const b = k(0, 0.5)
      const heat = k(0.5, 3.5)
      a.box(60, 50, 300, 160, { fill: c.paper2, r: 8, alpha: b })
      a.box(60, 50, 300, 160, { stroke: c.ink, width: 3, r: 8, alpha: b })
      const amp = 1.5 + 6.5 * heat
      for (let i = 0; i < 18; i++) {
        const gx = 95 + (i % 6) * 46
        const gy = 85 + Math.floor(i / 6) * 45
        const p = jig(i, t, amp)
        const q = jig(i, t - 0.06, amp)
        a.line(gx + q[0], gy + q[1], gx + p[0], gy + p[1], { color: c.red, width: 3, alpha: 0.4 * b * heat })
        a.dot(gx + p[0], gy + p[1], { r: 12, color: heat > 0.5 ? c.red : c.math, alpha: b })
      }
      flame(a, 170, 250, 1, k(0.4, 0.8))
      flame(a, 250, 250, 1, k(0.4, 0.8))
      thermo(a, 410, 60, 190, 0.25 + 0.6 * heat, c.red, b)
      a.text(Math.round(20 + 60 * heat) + ' °C', 432, 202, { size: 24, weight: 900, color: c.red, alpha: b })
      a.text('가열할수록', 520, 80, { size: 26, weight: 800, alpha: k(1, 1.5) })
      a.text('입자 운동이 활발', 520, 122, { size: 26, weight: 900, color: c.red, alpha: k(1.8, 2.3) })
      a.text('→ 온도가 올라가요', 520, 164, { size: 26, weight: 800, alpha: k(2.6, 3.1) })
      // 아래: 전도 · 대류 · 복사
      const k1 = k(4, 4.5)
      const k2 = k(7, 7.5)
      const k3 = k(7.8, 8.3)
      a.text('전도 (고체)', 160, 290, { size: 24, weight: 900, align: 'center', alpha: k1 })
      a.text('이웃 입자로 차례로', 160, 320, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k1 })
      a.box(55, 388, 210, 24, { fill: c.paper2, r: 6, alpha: k1 })
      a.box(55, 388, 210, 24, { stroke: c.ink, width: 2, r: 6, alpha: k1 })
      const front = 8 * a.lin(4.3, 8)
      for (let i = 0; i < 8; i++) {
        const f = Math.max(0, Math.min(1, front - i))
        const p = jig(i + 30, t, 1 + 5 * f)
        a.dot(72 + i * 25 + p[0], 400 + p[1], { r: 8, color: f > 0.5 ? c.red : c.math, alpha: k1 })
      }
      flame(a, 75, 452, 0.9, k1)
      a.arrow(110, 364, 250, 364, { color: c.red, width: 3, head: 10, alpha: k(5, 5.5) })
      a.text('대류 (액체 · 기체)', 410, 290, { size: 24, weight: 900, align: 'center', alpha: k2 })
      a.text('입자가 직접 돌며', 410, 320, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k2 })
      a.poly(
        [
          [340, 345],
          [340, 440],
          [480, 440],
          [480, 345],
        ],
        { color: c.ink, width: 3, alpha: k2 },
      )
      a.fillPoly(
        [
          [343, 352],
          [477, 352],
          [477, 437],
          [343, 437],
        ],
        c.math,
        0.15 * k2,
      )
      const loop = [
        [375, 425],
        [375, 368],
        [445, 368],
        [445, 425],
      ]
      if (k2 > 0.001) {
        a.arrow(375, 425, 375, 372, { color: c.red, width: 3, head: 10, alpha: k2 })
        a.arrow(379, 368, 441, 368, { color: c.red, width: 3, head: 10, alpha: k2 })
        a.arrow(445, 368, 445, 421, { color: c.math, width: 3, head: 10, alpha: k2 })
        a.arrow(441, 425, 379, 425, { color: c.math, width: 3, head: 10, alpha: k2 })
        const per = [57, 70, 57, 70]
        const tot = per.reduce((p, q) => p + q, 0)
        for (let j = 0; j < 6; j++) {
          let d = (t * 60 + (j * tot) / 6) % tot
          let s = 0
          while (d > per[s]) {
            d -= per[s]
            s++
          }
          const A = loop[s]
          const B = loop[(s + 1) % 4]
          const u = d / per[s]
          a.dot(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, { r: 6, color: s < 2 ? c.red : c.math, alpha: k2 })
        }
      }
      flame(a, 375, 474, 0.9, k2)
      a.text('복사', 660, 290, { size: 24, weight: 900, align: 'center', alpha: k3 })
      a.text('물질 없이 바로', 660, 320, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k3 })
      a.dot(585, 400, { r: 28, color: c.sci, alpha: k3 })
      a.box(715, 365, 45, 70, { fill: c.paper2, r: 6, alpha: k3 })
      a.box(715, 365, 45, 70, { stroke: c.ink, width: 2, r: 6, alpha: k3 })
      ;[375, 400, 425].forEach((y, j) =>
        a.arrow(622, 400 + (y - 400) * 0.5, 706, y, {
          color: c.red,
          width: 3,
          head: 10,
          dash: [8, 6],
          alpha: k(8 + j * 0.2, 8.4 + j * 0.2),
        }),
      )
    },
  }

  S['ms1-heateq'] = {
    len: 11,
    steps: [
      [0, '뜨거운 A(70 °C)와 차가운 B(10 °C)를 맞대요'],
      [2.5, '열이 A → B로: A는 내려가고 B는 올라가요'],
      [7, '같은 온도가 되면 더 변하지 않아요 → <b>열평형</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      const tau = Math.max(0, t - 2.5)
      const d = 30 * Math.exp(-0.6 * tau)
      const TA = 40 + d
      const TB = 40 - d
      const b = k(0, 0.5)
      ;[
        [140, TA, c.red, 'A'],
        [410, TB, c.math, 'B'],
      ].forEach(([x, T, col, nm], bi) => {
        a.box(x, 62, 250, 120, { fill: c.paper2, r: 6, alpha: b })
        a.box(x, 62, 250, 120, { stroke: col, width: 3, r: 6, alpha: b })
        const amp = 1 + T / 9
        for (let i = 0; i < 12; i++) {
          const gx = x + 40 + (i % 4) * 57
          const gy = 92 + Math.floor(i / 4) * 30
          const p = jig(i + bi * 20, t, amp)
          a.dot(gx + p[0], gy + p[1], { r: 10, color: col, alpha: b })
        }
        a.text(nm + '  ' + Math.round(T) + ' °C', x + 125, 204, { size: 26, weight: 900, align: 'center', color: col, alpha: b })
      })
      const fl = k(2.5, 3) * Math.max(0.12, d / 30)
      a.arrow(350, 40, 440, 40, { color: c.red, width: 5, head: 14, alpha: fl })
      a.text('열', 456, 40, { size: 24, weight: 900, color: c.red, alpha: fl })
      // 그래프
      const gx0 = 120
      const gx1 = 680
      const gy0 = 240
      const gy1 = 420
      const sy = (T) => gy1 - ((T - 0) / 80) * (gy1 - gy0)
      const sx = (u) => gx0 + (u / 8.5) * (gx1 - gx0)
      const kg = k(0.3, 0.8)
      a.line(gx0, gy1, gx1 + 10, gy1, { color: c.sub, width: 2, alpha: kg })
      a.line(gx0, gy1, gx0, gy0 - 10, { color: c.sub, width: 2, alpha: kg })
      ;[70, 40, 10].forEach((T) => {
        a.text(T + ' °C', gx0 - 10, sy(T), { size: 22, weight: 800, align: 'right', color: c.sub, alpha: kg })
        a.line(gx0, sy(T), gx1, sy(T), { color: c.rule, width: 1, alpha: 0.6 * kg, dash: [4, 6] })
      })
      a.text('시간', 760, gy1, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: kg })
      const end = Math.min(tau, 8.5)
      const ptsA = []
      const ptsB = []
      for (let i = 0; i <= 60; i++) {
        const u = (end * i) / 60
        const dd = 30 * Math.exp(-0.6 * u)
        ptsA.push([sx(u), sy(40 + dd)])
        ptsB.push([sx(u), sy(40 - dd)])
      }
      if (kg > 0.001) {
        a.poly(ptsA, { color: c.red, width: 4, alpha: kg })
        a.poly(ptsB, { color: c.math, width: 4, alpha: kg })
      }
      a.text('열평형', gx1 + 12, sy(40), { size: 22, weight: 900, color: c.green, alpha: k(7.3, 7.9) })
      a.text('질량이 같은 같은 물질, 잃은 열량 = 얻은 열량', 400, 460, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(8, 8.6),
      })
    },
  }

  S['ms1-spheat'] = {
    len: 11,
    steps: [
      [0, '같은 질량의 A, B에 <b>같은 열량</b>을 줘요'],
      [3, '비열이 작은 B가 온도가 더 많이 올라요'],
      [6.5, '가열하면 늘어나요. 바이메탈은 <b>덜 늘어나는 쪽</b>으로 휘어요'],
    ],
    draw(a) {
      const { c, k } = a
      const b = k(0, 0.5)
      const h = k(0.8, 5.5)
      const TA = 20 + 15 * h
      const TB = 20 + 30 * h
      ;[
        [70, TA, c.math, 'A: 비열 큼', 225],
        [260, TB, c.red, 'B: 비열 작음', 415],
      ].forEach(([x, T, col, lab, thx]) => {
        a.fillPoly(
          [
            [x + 3, 120],
            [x + 137, 120],
            [x + 137, 197],
            [x + 3, 197],
          ],
          col,
          0.25 * b,
        )
        a.poly(
          [
            [x, 80],
            [x, 200],
            [x + 140, 200],
            [x + 140, 80],
          ],
          { color: c.ink, width: 3, alpha: b },
        )
        flame(a, x + 45, 240, 0.9, b)
        flame(a, x + 95, 240, 0.9, b)
        a.text(lab, x + 70, 266, { size: 22, weight: 900, align: 'center', color: col, alpha: b })
        thermo(a, thx, 80, 190, T / 60, col, b)
        a.text(Math.round(T) + ' °C', thx, 56, { size: 24, weight: 900, align: 'center', color: col, alpha: b })
      })
      const kf = k(3.2, 3.8)
      a.box(460, 60, 315, 150, { fill: c.paper2, r: 10, alpha: kf })
      a.box(460, 60, 315, 150, { stroke: c.sci, width: 2, r: 10, alpha: kf })
      a.text('열량 = 비열 × 질량 × 온도 변화', 617, 92, { size: 22, weight: 900, align: 'center', alpha: kf })
      a.text('같은 열량이면', 617, 140, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kf })
      a.text('비열이 클수록 덜 변해요', 617, 178, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: kf })
      // 바이메탈
      const kb = k(6.5, 7)
      const kap = (1 / 350) * k(7.2, 9.5)
      const L = 300
      const x0 = 80
      const y0 = 340
      const up = []
      const dn = []
      for (let i = 0; i <= 40; i++) {
        const s = (L * i) / 40
        const th = kap * s
        const px = kap > 1e-6 ? x0 + Math.sin(th) / kap : x0 + s
        const py = kap > 1e-6 ? y0 + (1 - Math.cos(th)) / kap : y0
        const nx = -Math.sin(th)
        const ny = Math.cos(th)
        up.push([px - 7 * nx, py - 7 * ny])
        dn.push([px + 7 * nx, py + 7 * ny])
      }
      a.box(58, 300, 22, 110, { fill: c.sub, r: 3, alpha: kb })
      a.poly(up, { color: c.red, width: 13, alpha: kb })
      a.poly(dn, { color: c.math, width: 13, alpha: kb })
      flame(a, 180, 440, 1, k(7, 7.4))
      a.text('구리: 많이 늘어나요', 470, 330, { size: 24, weight: 900, color: c.red, alpha: kb })
      a.text('철: 덜 늘어나요', 470, 372, { size: 24, weight: 900, color: c.math, alpha: kb })
      a.text('→ 철 쪽으로 휘어요', 470, 420, { size: 24, weight: 900, alpha: k(9, 9.5) })
      a.text('입자 크기는 그대로예요', 470, 460, { size: 22, weight: 800, color: c.sub, alpha: k(9.5, 10) })
    },
  }

  // ───── 물질의 상태 변화
  S['ms1-state'] = {
    len: 12,
    steps: [
      [0, '고체: 입자가 <b>규칙적</b>으로 빽빽, 제자리에서 떨려요'],
      [3, '액체: 배열이 불규칙, 자리를 바꾸며 움직여요'],
      [6, '기체: 입자 사이가 매우 멀고, 자유롭게 날아다녀요'],
      [9, '입자의 수 · 크기 · 질량은 그대로, <b>거리</b>만 달라요'],
    ],
    draw(a) {
      const { c, k, t } = a
      const X = [40, 290, 540]
      const al = [k(0, 0.6), k(3, 3.6), k(6, 6.6)]
      const names = [
        ['고체', '모양 일정', '부피 일정'],
        ['액체', '모양 변함', '부피 일정'],
        ['기체', '모양 변함', '부피 변함'],
      ]
      X.forEach((x, s) => {
        if (al[s] <= 0.001) return
        if (s === 1)
          a.fillPoly(
            [
              [x + 3, 214],
              [x + 217, 214],
              [x + 217, 297],
              [x + 3, 297],
            ],
            c.math,
            0.12 * al[s],
          )
        a.box(x, 60, 220, 240, { stroke: c.ink, width: 3, r: 8, alpha: al[s] })
        a.text(names[s][0], x + 110, 334, { size: 28, weight: 900, align: 'center', alpha: al[s] })
        a.text(names[s][1], x + 110, 374, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al[s] })
        a.text(names[s][2], x + 110, 406, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al[s] })
      })
      const r = 12
      // 고체 4 × 4
      for (let i = 0; i < 16; i++) {
        const p = jig(i, t, 2)
        a.dot(X[0] + 68 + (i % 4) * 28 + p[0], 282 - Math.floor(i / 4) * 28 + p[1], { r, color: c.math, alpha: al[0] })
      }
      // 액체: 아래쪽에 불규칙하게, 천천히 자리를 옮김
      const rowsL = [6, 5, 5]
      let n = 0
      rowsL.forEach((cnt, ri) => {
        for (let j = 0; j < cnt; j++) {
          const bx = X[1] + 28 + j * 33 + (ri % 2) * 16 + (rnd(n, 7) - 0.5) * 8
          const by = 282 - ri * 26 + (rnd(n, 8) - 0.5) * 6
          const dx = 6 * Math.sin(t * 1.1 + n * 1.3)
          const dy = 3 * Math.cos(t * 1.4 + n * 0.7)
          a.dot(bx + dx, by + dy, { r, color: c.math, alpha: al[1] })
          n++
        }
      })
      gas(a, 16, X[2] + 4, 64, 212, 232, { r, sp: 170, color: c.math, alpha: al[2] })
      a.text('입자의 수 · 크기 · 질량은 그대로, 입자 사이 거리만 달라요', 400, 456, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.sci,
        alpha: k(9.2, 9.8),
      })
    },
  }

  S['ms1-statechange'] = {
    len: 11,
    steps: [
      [0, '고체 · 액체 · 기체 사이의 상태 변화는 6가지'],
      [3.5, '열을 <b>흡수</b>하면 입자 운동이 활발, <b>방출</b>하면 둔해져요'],
      [7.5, '상태가 변하는 동안은 온도가 <b>일정</b>해요'],
    ],
    draw(a) {
      const { c, k } = a
      const V = { 고체: [80, 400], 액체: [380, 400], 기체: [230, 120] }
      const cen = [230, 307]
      const b = k(0, 0.6)
      const kc = k(3.5, 4.2)
      const HW = [44, 26]
      // [from, to, 이름, 흡수?]
      const edges = [
        ['고체', '액체', '융해', '응고'],
        ['액체', '기체', '기화', '액화'],
        ['고체', '기체', '승화', '승화(증착)'],
      ]
      edges.forEach(([f, to, absN, relN], ei) => {
        const P = V[f]
        const Q = V[to]
        const dx = Q[0] - P[0]
        const dy = Q[1] - P[1]
        const L = Math.hypot(dx, dy)
        let nx = -dy / L
        let ny = dx / L
        const mx = (P[0] + Q[0]) / 2
        const my = (P[1] + Q[1]) / 2
        if (nx * (mx - cen[0]) + ny * (my - cen[1]) < 0) {
          nx = -nx
          ny = -ny
        }
        const al = b * k(0.4 + ei * 0.5, 0.9 + ei * 0.5)
        // 안쪽: 흡수(f → to), 바깥쪽: 방출(to → f)
        const s1 = edgePt(P, Q, ...HW, 6)
        const e1 = edgePt(Q, P, ...HW, 6)
        const off = 11
        const inn = [-nx * off, -ny * off]
        const out = [nx * off, ny * off]
        const colA = kc > 0.5 ? c.red : c.sub
        const colR = kc > 0.5 ? c.math : c.sub
        a.arrow(s1[0] + inn[0], s1[1] + inn[1], e1[0] + inn[0], e1[1] + inn[1], { color: colA, width: 4, head: 12, alpha: al })
        a.arrow(e1[0] + out[0], e1[1] + out[1], s1[0] + out[0], s1[1] + out[1], { color: colR, width: 4, head: 12, alpha: al })
        const din = ei === 0 ? 32 : 40
        const dout = ei === 2 ? 72 : ei === 0 ? 34 : 46
        a.text(absN, mx - nx * din, my - ny * din, { size: 22, weight: 900, align: 'center', color: colA, alpha: al })
        a.text(relN, mx + nx * dout, my + ny * dout, { size: 22, weight: 900, align: 'center', color: colR, alpha: al })
      })
      Object.keys(V).forEach((nm) => chipC(a, V[nm][0], V[nm][1], nm, { size: 26, w: 88, h: 52, alpha: b }))
      a.text('→ 흡수: 주변이 시원해져요', 40, 40, { size: 22, weight: 900, color: c.red, alpha: kc })
      a.text('→ 방출: 주변이 따뜻해져요', 40, 72, { size: 22, weight: 900, color: c.math, alpha: kc })
      // 가열 곡선
      const kg = k(7.5, 8)
      const gx = 490
      a.text('계속 가열할 때 온도', 490, 96, { size: 22, weight: 900, alpha: kg })
      a.line(gx, 400, 770, 400, { color: c.sub, width: 2, alpha: kg })
      a.line(gx, 400, gx, 125, { color: c.sub, width: 2, alpha: kg })
      a.text('시간', 770, 422, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: kg })
      const pts = [
        [gx, 375],
        [gx + 40, 320],
        [gx + 110, 320],
        [gx + 150, 220],
        [gx + 240, 220],
        [gx + 275, 160],
      ]
      if (kg > 0.001) {
        const p = a.lin(8, 10.2)
        const seg = []
        for (let i = 0; i < pts.length - 1; i++)
          for (let j = 0; j < 10; j++)
            seg.push([pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * j) / 10, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * j) / 10])
        seg.push(pts[pts.length - 1])
        a.poly(seg, { color: c.ink, width: 4, p: Math.max(0.02, p) })
        const k1 = k(8.7, 9.1)
        const k2 = k(9.6, 10)
        a.line(gx + 40, 320, gx + 110, 320, { color: c.red, width: 7, alpha: k1 })
        a.line(gx + 150, 220, gx + 240, 220, { color: c.red, width: 7, alpha: k2 })
        a.text('녹는 동안', gx + 78, 346, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k1 })
        a.text('끓는 동안', gx + 198, 246, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k2 })
      }
      a.text('이 동안 온도가 일정해요', 630, 460, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(10, 10.5) })
    },
  }

  // ───── 힘의 작용
  S['ms1-force'] = {
    len: 11,
    steps: [
      [0, '힘의 화살표: 시작점 = <b>작용점</b>, 방향, 길이 = <b>크기</b>'],
      [3.5, '용수철이 <b>늘어난 길이</b>는 매단 무게에 비례해요'],
      [7, '질량 3 kg은 어디서나 같고, 무게는 달에서 <b>1/6</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const b = k(0, 0.5)
      a.line(50, 210, 390, 210, { color: c.sub, width: 3, alpha: b })
      a.box(90, 140, 110, 70, { fill: c.paper2, r: 6, alpha: b })
      a.box(90, 140, 110, 70, { stroke: c.ink, width: 2, r: 6, alpha: b })
      a.text('상자', 145, 175, { size: 22, weight: 800, align: 'center', alpha: b })
      const pa = k(0.5, 1.5)
      if (pa > 0.001) a.arrow(200, 175, 350, 175, { color: c.red, width: 5, head: 14, p: pa })
      a.dot(200, 175, { r: 7, color: c.sci, alpha: k(0.5, 0.9) })
      a.text('10 N', 275, 150, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(1.5, 2) })
      a.text('방향', 350, 146, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(1.8, 2.2) })
      a.line(200, 194, 350, 194, { color: c.sub, width: 2, dash: [5, 5], alpha: k(2.2, 2.6) })
      a.text('작용점', 200, 236, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: k(1, 1.4) })
      a.text('길이 = 크기', 305, 236, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(2.2, 2.6) })
      // 용수철
      const ks = k(3.5, 4)
      a.line(460, 45, 770, 45, { color: c.ink, width: 4, alpha: ks })
      const sx = [510, 615, 720]
      const wN = [0, 2, 4]
      a.line(470, 115, 760, 115, { color: c.sub, width: 2, dash: [5, 5], alpha: ks })
      sx.forEach((x, i) => {
        const al = k(3.8 + i * 0.6, 4.3 + i * 0.6)
        const e = 18 * wN[i] * al
        const yEnd = 115 + e
        spring(a, x, 45, yEnd, { alpha: ks })
        if (wN[i]) {
          chip(a, x - 30, yEnd + 18, wN[i] + ' N', { size: 22, w: 60, h: 36, hi: c.sci, alpha: al })
          a.line(x + 40, 115, x + 40, yEnd, { color: c.red, width: 4, alpha: al })
        } else a.text('0 N', x, 140, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: ks })
      })
      a.text('무게 2배 → 늘어난 길이 2배', 615, 246, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(5.6, 6.1) })
      // 지구와 달
      const km = k(7, 7.5)
      ;[
        [100, '지구에서', 29.4, 1],
        [450, '달에서', 4.9, 2],
      ].forEach(([x, nm, wv, j]) => {
        const al = k(7 + (j - 1) * 0.8, 7.5 + (j - 1) * 0.8)
        if (al <= 0.001) return
        a.text(nm, x, 296, { size: 26, weight: 900, alpha: al })
        a.box(x, 318, 56, 92, { stroke: c.ink, width: 2, r: 8, alpha: al })
        const yEnd = 346 + (wv === 29.4 ? 54 : 9)
        spring(a, x + 28, 322, yEnd, { alpha: al })
        a.line(x + 28, yEnd, x + 28, 420, { color: c.ink, width: 2, alpha: al })
        chip(a, x - 6, 440, '3 kg', { size: 22, w: 68, h: 36, hi: c.math, alpha: al })
        a.text('무게 ' + wv + ' N', x + 90, 350, { size: 24, weight: 900, color: c.red, alpha: al })
        a.text('질량 3 kg', x + 90, 400, { size: 24, weight: 900, color: c.math, alpha: al })
      })
      a.text('3 × 9.8 = 29.4', 250, 452, { size: 22, weight: 800, color: c.sub, alpha: km })
      a.text('29.4 ÷ 6 = 4.9', 600, 452, { size: 22, weight: 800, color: c.sub, alpha: k(8.2, 8.7) })
    },
  }

  S['ms1-friction'] = {
    len: 11,
    steps: [
      [0, '마찰력은 움직이는 방향과 <b>반대</b>로, 접촉면에서'],
      [3.5, '접촉면이 <b>거칠수록</b> 마찰력이 커요'],
      [7, '물속에서 가벼워진 만큼이 <b>부력</b>, 위쪽으로 작용'],
    ],
    draw(a) {
      const { c, k } = a
      const panels = [
        [40, '매끄러운 면', 40, 40, k(0, 0.5)],
        [420, '거친 면', 90, 15, k(3.5, 4)],
      ]
      panels.forEach(([px, nm, fr, mv, al]) => {
        if (al <= 0.001) return
        a.text(nm, px + 170, 50, { size: 26, weight: 900, align: 'center', alpha: al })
        if (fr > 50) {
          const pts = []
          for (let x = px + 10, i = 0; x <= px + 340; x += 10, i++) pts.push([x, 180 + (i % 2 ? 6 : 0)])
          a.poly(pts, { color: c.ink, width: 3, alpha: al })
        } else a.line(px + 10, 180, px + 340, 180, { color: c.ink, width: 3, alpha: al })
        const bx = px + 30 + mv * a.lin(1, 10)
        a.box(bx, 120, 110, 58, { fill: c.paper2, r: 6, alpha: al })
        a.box(bx, 120, 110, 58, { stroke: c.ink, width: 2, r: 6, alpha: al })
        a.arrow(bx + 110, 149, bx + 210, 149, { color: c.math, width: 4, head: 12, alpha: al })
        a.text('당기는 힘', bx + 160, 100, { size: 22, weight: 800, align: 'center', color: c.math, alpha: al })
        a.arrow(bx + 55, 200, bx + 55 - fr, 200, { color: c.red, width: 5, head: 13, alpha: al })
        a.text('마찰력', bx + 55 - fr / 2, 228, { size: 22, weight: 900, align: 'center', color: c.red, alpha: al })
      })
      // 부력
      const kb = k(7, 7.5)
      if (kb <= 0.001) return
      a.line(80, 268, 720, 268, { color: c.ink, width: 4, alpha: kb })
      ;[
        [200, '10 N', '공기 중', false],
        [520, '7 N', '물속', true],
      ].forEach(([x, rd, nm, inW], j) => {
        const al = k(7 + j * 0.6, 7.5 + j * 0.6)
        a.line(x, 268, x, 284, { color: c.ink, width: 2, alpha: al })
        a.box(x - 20, 284, 40, 62, { stroke: c.ink, width: 2, r: 6, alpha: al })
        spring(a, x, 288, inW ? 324 : 336, { alpha: al })
        a.line(x, inW ? 324 : 336, x, 380, { color: c.ink, width: 2, alpha: al })
        a.text(rd, x + 34, 315, { size: 24, weight: 900, color: c.red, alpha: al })
        if (inW) {
          a.fillPoly(
            [
              [443, 372],
              [597, 372],
              [597, 461],
              [443, 461],
            ],
            c.math,
            0.2 * al,
          )
          a.poly(
            [
              [440, 350],
              [440, 464],
              [600, 464],
              [600, 350],
            ],
            { color: c.ink, width: 3, alpha: al },
          )
        }
        a.fillPoly(ell(x, 404, 30, 24), c.sub, 0.85 * al)
        if (!inW) a.text(nm, x - 40, 404, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: al })
      })
      const kf = k(8.6, 9.1)
      a.arrow(640, 455, 640, 380, { color: c.green, width: 5, head: 13, alpha: kf })
      a.text('부력', 656, 410, { size: 24, weight: 900, color: c.green, alpha: kf })
      a.text('물속', 656, 446, { size: 22, weight: 800, color: c.sub, alpha: kf })
      a.text('부력 = 10 − 7 = 3 N', 60, 462, { size: 24, weight: 900, color: c.green, alpha: k(9.3, 9.8) })
    },
  }

  // ───── 기체의 성질
  S['ms1-gas'] = {
    len: 11,
    steps: [
      [0, '압력 = 누르는 힘 ÷ 힘을 받는 넓이'],
      [3.5, '같은 무게라도 넓이가 좁으면 더 깊이 눌려요'],
      [7, '기체 입자가 벽에 <b>부딪혀</b> 모든 방향으로 압력이 생겨요'],
    ],
    draw(a) {
      const { c, k, t } = a
      const b = k(0, 0.5)
      a.text('압력 = 힘 ÷ 넓이', 210, 60, { size: 30, weight: 900, align: 'center', color: c.sci, alpha: b })
      a.text('같은 벽돌, 놓는 면만 달라요', 210, 112, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(0.6, 1.1) })
      const dp = k(3.6, 5)
      const sp = [
        [50, 190, 60, 180, 8, '넓은 면', '얕게'],
        [230, 370, 280, 320, 26, '좁은 면', '깊게'],
      ]
      sp.forEach(([x0, x1, bx0, bx1, dmax, lab, dep], i) => {
        const d = dmax * dp
        a.fillPoly(
          [
            [x0, 300],
            [bx0, 300],
            [bx0, 300 + d],
            [bx1, 300 + d],
            [bx1, 300],
            [x1, 300],
            [x1, 370],
            [x0, 370],
          ],
          c.amber,
          0.3 * b,
        )
        a.poly(
          [
            [x0, 300],
            [bx0, 300],
            [bx0, 300 + d],
            [bx1, 300 + d],
            [bx1, 300],
            [x1, 300],
            [x1, 370],
            [x0, 370],
            [x0, 300],
          ],
          { color: c.amber, width: 2, alpha: b },
        )
        const bh = i === 0 ? 40 : 120
        a.box(bx0, 300 + d - bh, bx1 - bx0, bh, { fill: c.red, r: 3, alpha: 0.75 * b })
        a.text(lab, (x0 + x1) / 2, 400, { size: 22, weight: 800, align: 'center', alpha: b })
        a.text(dep, (x0 + x1) / 2, 436, { size: 24, weight: 900, align: 'center', color: i ? c.red : c.math, alpha: dp })
      })
      // 기체 상자
      const kg = k(6.6, 7.2)
      const X = 440
      const Y = 90
      const W = 300
      const H = 290
      a.text('기체의 압력', X, 44, { size: 26, weight: 900, alpha: kg })
      a.box(X, Y, W, H, { stroke: c.ink, width: 3, r: 6, alpha: kg })
      if (kg > 0.001) {
        const r = 9
        for (let i = 0; i < 14; i++) {
          const d = t * 220
          const p = flyPos(i, d, X, Y, W, H, r)
          const q = flyPos(i, Math.max(0, t - 0.1) * 220, X, Y, W, H, r)
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 60) a.line(q[0], q[1], p[0], p[1], { color: c.math, width: 3, alpha: 0.35 * kg })
          a.dot(p[0], p[1], { r, color: c.math, alpha: kg })
          // 벽에 닿는 곳 표시
          if (p[0] - X < r + 5) a.line(X, p[1] - 12, X, p[1] + 12, { color: c.red, width: 6, alpha: kg })
          if (X + W - p[0] < r + 5) a.line(X + W, p[1] - 12, X + W, p[1] + 12, { color: c.red, width: 6, alpha: kg })
          if (p[1] - Y < r + 5) a.line(p[0] - 12, Y, p[0] + 12, Y, { color: c.red, width: 6, alpha: kg })
          if (Y + H - p[1] < r + 5) a.line(p[0] - 12, Y + H, p[0] + 12, Y + H, { color: c.red, width: 6, alpha: kg })
        }
      }
      const ka = k(8, 8.6)
      a.arrow(X + W / 2 + 60, Y - 4, X + W / 2 + 60, Y - 34, { color: c.red, width: 4, head: 11, alpha: ka })
      a.arrow(X + W / 2, Y + H + 4, X + W / 2, Y + H + 34, { color: c.red, width: 4, head: 11, alpha: ka })
      a.arrow(X - 4, Y + H / 2, X - 34, Y + H / 2, { color: c.red, width: 4, head: 11, alpha: ka })
      a.arrow(X + W + 4, Y + H / 2, X + W + 34, Y + H / 2, { color: c.red, width: 4, head: 11, alpha: ka })
      a.text('모든 방향으로', X + W / 2, 452, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(8.6, 9.1) })
    },
  }

  S['ms1-gaslaw'] = {
    len: 12,
    steps: [
      [0, '온도 일정, 눌러서 <b>압력 2배</b> → 부피 1/2 (보일 법칙)'],
      [4, '압력 일정, <b>가열</b>하면 입자가 빨라져 부피가 늘어요 (샤를 법칙)'],
      [8, '어느 쪽이든 입자의 수와 크기는 그대로예요'],
    ],
    draw(a) {
      const { c, k } = a
      const n = 10
      const r = 8
      // 실린더 그리기: 안쪽 x0~x1, 바닥 yb, 피스톤 py
      const cyl = (x0, x1, yb, py, al, nw) => {
        a.poly(
          [
            [x0 - 4, 120],
            [x0 - 4, yb + 4],
            [x1 + 4, yb + 4],
            [x1 + 4, 120],
          ],
          { color: c.ink, width: 4, alpha: al },
        )
        a.box(x0, py, x1 - x0, 14, { fill: c.sub, r: 3, alpha: al })
        for (let i = 0; i < nw; i++) chip(a, (x0 + x1) / 2 - 36, py - 16 - i * 32, '추', { size: 22, w: 72, h: 30, alpha: al })
      }
      // 보일
      const b = k(0, 0.5)
      a.text('보일 법칙', 155, 40, { size: 28, weight: 900, align: 'center', alpha: b })
      a.text('온도 일정', 155, 76, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: b })
      const kp = k(1, 3)
      const pyB = 190 + 113 * kp
      const nw = k(0.6, 1) > 0.5 ? 2 : 1
      cyl(80, 230, 430, pyB, b, nw)
      gas(a, n, 80, pyB + 14, 150, 430 - pyB - 14, { r, sp: 130, color: c.math, alpha: b })
      a.text('압력 ×2', 250, 270, { size: 24, weight: 900, color: c.red, alpha: k(2, 2.5) })
      a.text('부피 ×1/2', 250, 312, { size: 24, weight: 900, color: c.math, alpha: k(3, 3.5) })
      a.text('압력 × 부피 = 일정', 155, 462, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: k(3.3, 3.8) })
      // 샤를
      const s = k(4, 4.5)
      a.text('샤를 법칙', 550, 40, { size: 28, weight: 900, align: 'center', alpha: s })
      a.text('압력 일정', 550, 76, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: s })
      const kh = k(4.6, 7.6)
      const pyC = 280 - 90 * kh
      if (s > 0.001) {
        cyl(475, 625, 400, pyC, s, 1)
        const dist = (tt) => {
          let d = 0
          for (let u = 0; u < tt; u += 0.05) d += 0.05 * (80 + 200 * a.ease((u - 4.6) / 3))
          return d
        }
        gas(a, n, 475, pyC + 14, 150, 400 - pyC - 14, { r, dist, color: kh > 0.5 ? c.red : c.math, alpha: s })
        flame(a, 520, 444, 1, k(4.4, 4.8))
        flame(a, 580, 444, 1, k(4.4, 4.8))
      }
      a.text('온도 ↑', 650, 230, { size: 24, weight: 900, color: c.red, alpha: k(5, 5.5) })
      a.text('부피 ↑', 650, 272, { size: 24, weight: 900, color: c.math, alpha: k(6.5, 7) })
      a.text('입자 수 · 크기는 그대로', 400, 466, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: k(8.4, 9) })
    },
  }

  // ───── 태양계
  S['ms1-earthmoon'] = {
    len: 12,
    steps: [
      [0, '달은 햇빛을 반사해요. 밝은 쪽은 언제나 <b>태양 쪽</b>'],
      [3.5, '삭 → 상현달(<b>오른쪽</b> 반) → 보름달(망)'],
      [7.5, '→ 하현달(<b>왼쪽</b> 반) → 다시 삭, 약 한 달'],
      [10, '일식은 <b>삭</b>일 때, 월식은 <b>망</b>일 때 일어나요'],
    ],
    draw(a) {
      const { c, k } = a
      const E = [400, 260]
      const R = 130
      const b = k(0, 0.6)
      ;[200, 260, 320].forEach((y) => a.arrow(775, y, 705, y, { color: c.sci, width: 4, head: 12, alpha: b }))
      a.text('햇빛', 740, 160, { size: 24, weight: 900, align: 'center', color: c.sci, alpha: b })
      a.poly(ell(E[0], E[1], R, R, 72), { color: c.sub, width: 2, dash: [6, 8], alpha: b })
      // 공전 방향 표시
      const ang = PI / 4
      a.arrow(
        E[0] + R * Math.cos(ang + 0.15),
        E[1] - R * Math.sin(ang + 0.15),
        E[0] + R * Math.cos(ang + 0.35),
        E[1] - R * Math.sin(ang + 0.35),
        { color: c.sub, width: 3, head: 12, alpha: b },
      )
      // 지구: 태양 쪽(오른쪽) 낮
      a.dot(E[0], E[1], { r: 32, color: c.math, alpha: b })
      a.fillPoly(ell(E[0], E[1], 32, 32, 24, PI / 2, (3 * PI) / 2), c.ink, 0.45 * b)
      a.text('지구', E[0], E[1] + 54, { size: 22, weight: 900, align: 'center', alpha: b })
      // 공전하는 달 (위에서 볼 때 시계 반대 방향)
      const phi = 2 * PI * a.lin(1, 11)
      const mx = E[0] + R * Math.cos(phi)
      const my = E[1] - R * Math.sin(phi)
      moon(a, mx, my, 16, 1, b)
      // 지구에서 본 모양
      const icons = [
        [0, 640, 260, null, '삭', [640, 300]],
        [PI / 2, 400, 58, 1, '상현달', [470, 58]],
        [PI, 165, 260, 0, '보름달', [165, 300]],
        [(3 * PI) / 2, 400, 455, -1, '하현달', [470, 455]],
      ]
      icons.forEach(([th, x, y, side, nm, lp], i) => {
        const al = i === 0 ? b : phi >= th - 0.05 ? k(1 + (th / (2 * PI)) * 10, 1.4 + (th / (2 * PI)) * 10) : 0
        moon(a, x, y, 20, side, al)
        a.text(nm, lp[0], lp[1], { size: 22, weight: 900, align: 'center', alpha: al })
      })
      const ke = k(10, 10.6)
      a.text('일식: 삭일 때', 640, 336, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ke })
      a.text('월식: 망일 때', 165, 336, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ke })
    },
  }

  S['ms1-solarsys'] = {
    len: 10,
    steps: [
      [0, '태양에서 가까운 순서: 수 · 금 · 지 · 화 · 목 · 토 · 천 · 해'],
      [3.5, '<b>지구형</b>: 작고 밀도 큼 / <b>목성형</b>: 크고 고리 · 위성 많음'],
      [7, '흑점은 주변보다 <b>온도가 낮아</b> 어둡게 보여요'],
    ],
    draw(a) {
      const { c, k } = a
      const e = 5.5
      const P = [
        ['수성', 50, 0.38],
        ['금성', 105, 0.95],
        ['지구', 160, 1],
        ['화성', 215, 0.53],
        ['목성', 330, 11.2],
        ['토성', 510, 9.45],
        ['천왕성', 655, 4.0],
        ['해왕성', 735, 3.88],
      ]
      P.forEach(([nm, x, ratio], i) => {
        const al = k(0.3 + i * 0.3, 0.7 + i * 0.3)
        const r = Math.max(3, e * ratio)
        const col = i < 4 ? c.amber : c.math
        a.dot(x, 200, { r, color: col, alpha: 0.85 * al })
        if (nm === '토성') a.poly(ell(x, 200, r * 1.8, r * 0.32, 60), { color: c.ink, width: 3, alpha: al })
        else if (i > 3) a.poly(ell(x, 200, r * 1.35, r * 0.2, 60), { color: c.ink, width: 1, alpha: 0.5 * al })
        a.text(nm, x, 290, { size: 22, weight: 800, align: 'center', alpha: al })
      })
      const kg = k(3.5, 4.1)
      a.poly(
        [
          [30, 312],
          [30, 322],
          [240, 322],
          [240, 312],
        ],
        { color: c.amber, width: 3, alpha: kg },
      )
      a.poly(
        [
          [260, 312],
          [260, 322],
          [770, 322],
          [770, 312],
        ],
        { color: c.math, width: 3, alpha: kg },
      )
      a.text('지구형 행성', 135, 350, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: kg })
      a.text('목성형 행성', 515, 350, { size: 24, weight: 900, align: 'center', color: c.math, alpha: kg })
      const kt = k(4.4, 5)
      ;['작고 밀도가 커요', '단단한 표면', '고리 없음'].forEach((s, i) =>
        a.text(s, 135, 390 + i * 34, { size: 22, weight: 800, align: 'center', alpha: kt }),
      )
      ;['크고 밀도가 작아요', '주로 기체', '고리 · 위성 많음'].forEach((s, i) =>
        a.text(s, 515, 390 + i * 34, { size: 22, weight: 800, align: 'center', alpha: kt }),
      )
      // 흑점
      const ks = k(7, 7.6)
      if (ks > 0.001) {
        a.dot(715, 72, { r: 46, color: c.sci, alpha: ks })
        ;[
          [700, 60, 6],
          [728, 82, 5],
          [712, 92, 4],
          [735, 55, 4],
        ].forEach(([x, y, rr]) => a.dot(x, y, { r: rr, color: c.ink, alpha: 0.85 * ks }))
        a.text('흑점: 주변보다 온도가 낮아', 650, 52, { size: 22, weight: 900, align: 'right', alpha: ks })
        a.text('어둡게 보여요', 650, 90, { size: 22, weight: 900, align: 'right', color: c.red, alpha: ks })
      }
    },
  }
})()

// mso1 중1 사회① · 국어 개념 장면: 지도 · 흐름도 · 문장 조각으로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 가운데(cx) 기준 chip
  const chipC = (a, cx, y, s, o = {}) => {
    const w = tw(a, s, o.size || 26, o.weight || 800) + (o.pad ?? 14) * 2
    chip(a, cx - w / 2, y, s, o)
    return [cx - w / 2, w]
  }
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 [x, w] 목록
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 색을 나눈 문장 한 줄: parts = [[글, 색]]. o.left 있으면 왼쪽 맞춤. 조각마다 [x, w]
  function segs(a, parts, cx, y, o = {}) {
    const size = o.size || 26
    const weight = o.weight || 800
    const ws = parts.map(([s]) => a.width(s, { size, weight }))
    const total = ws.reduce((p, q) => p + q, 0)
    let x = o.left ?? cx - total / 2
    return parts.map(([s, col], i) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      const r = [x, ws[i]]
      x += ws[i]
      return r
    })
  }
  // 두 줄 카드: 제목(굵게) + 아랫줄
  function card(a, x, y, w, h, title, sub, o = {}) {
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.box(x, y, w, h, { fill: a.c.paper2, r: 12, alpha: al })
    if (o.hi) a.box(x, y, w, h, { fill: o.hi, r: 12, alpha: 0.25 * al })
    a.box(x, y, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 12, alpha: al })
    const cx = x + w / 2
    if (sub) {
      a.text(title, cx, y + h / 2 - 16, { size: o.size || 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
      a.text(sub, cx, y + h / 2 + 18, { size: o.sub || 22, weight: 700, align: 'center', color: a.c.sub, alpha: al })
    } else a.text(title, cx, y + h / 2, { size: o.size || 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
  }
  const mid = (p) => p[0] + p[1] / 2
  // 아직 안 보일 때(p · alpha가 0)는 점도 찍지 않는 화살표
  function arr(a, x1, y1, x2, y2, o = {}) {
    if ((o.p ?? 1) <= 0.01 || (o.alpha ?? 1) <= 0.01) return
    a.arrow(x1, y1, x2, y2, o)
  }
  // 양쪽 화살표
  function both(a, x1, y1, x2, y2, o = {}) {
    arr(a, x1, y1, x2, y2, { ...o, p: 1 })
    arr(a, x2, y2, x1, y1, { ...o, p: 1 })
  }

  // ───── 중1 사회① 지리
  S['mso1-geo'] = {
    len: 11,
    steps: [
      [0, '<b>위도</b>는 적도에서 남북으로, <b>경도</b>는 본초 자오선에서 동서로 재요.'],
      [4, '경도 <b>15°</b>마다 <b>1시간</b>, 동쪽으로 갈수록 시각이 빨라요.'],
      [7.5, '0°가 오전 6시면 동경 135°는 6 + 9 = <b>오후 3시</b>예요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 격자 지도: 경도 −180~180 → x 60~420, 위도 90~−90 → y 40~280
      const X = (lon) => 240 + lon
      const Y = (lat) => 160 - (lat * 4) / 3
      const g = k(0, 0.6)
      a.box(60, 40, 360, 240, { fill: c.paper2, r: 6, alpha: g })
      a.box(60, 40, 360, 240, { stroke: c.sub, width: 2, r: 6, alpha: g })
      const la = k(0.6, 1.4)
      ;[60, 30, -30, -60].forEach((lat) => a.line(60, Y(lat), 420, Y(lat), { color: c.rule, width: 2, alpha: la }))
      a.line(60, Y(0), 420, Y(0), { color: c.red, width: 4, alpha: la })
      a.text('적도 0°', 430, Y(0), { size: 22, weight: 900, color: c.red, alpha: la })
      a.text('북위', 430, Y(45), { size: 22, weight: 800, color: c.sub, alpha: la })
      a.text('남위', 430, Y(-45), { size: 22, weight: 800, color: c.sub, alpha: la })
      const lo = k(1.6, 2.4)
      ;[-120, -60, 60, 120].forEach((lon) => a.line(X(lon), 40, X(lon), 280, { color: c.rule, width: 2, alpha: lo }))
      a.line(X(0), 40, X(0), 280, { color: c.soc, width: 4, alpha: lo })
      a.text('본초 자오선 0°', X(0), 302, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: lo })
      a.text('← 서경', 64, 302, { size: 22, weight: 800, color: c.sub, alpha: lo })
      a.text('동경 →', 416, 302, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: lo })
      const r1 = k(2.6, 3.1)
      a.text('위도: 남북 90°까지', 520, 70, { size: 24, weight: 900, color: c.red, alpha: r1 })
      a.text('경도: 동서 180°까지', 520, 115, { size: 24, weight: 900, color: c.soc, alpha: r1 })
      // 15° = 1시간
      const r2 = k(4, 4.5)
      a.text('360° ÷ 24시간 = 15°', 520, 185, { size: 24, weight: 800, alpha: r2 })
      a.text('경도 15° = 1시간', 520, 230, { size: 26, weight: 900, color: c.amber, alpha: r2 })
      // 시각 띠
      const s = k(4.6, 5.4)
      const TX = (lon) => 120 + (lon / 45) * 200
      arr(a, 80, 380, 765, 380, { color: c.sub, width: 3, alpha: s, p: 1, head: 12 })
      for (let lon = 0; lon <= 135; lon += 15) a.line(TX(lon), 372, TX(lon), 388, { color: c.sub, width: 2, alpha: s })
      const lab = ['0°', '동경 45°', '동경 90°', '동경 135°']
      const hr = ['오전 6시', '오전 9시', '낮 12시', '오후 3시']
      lab.forEach((t, i) => {
        a.dot(TX(i * 45), 380, { r: 7, color: c.soc, alpha: s })
        a.text(t, TX(i * 45), 348, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: s })
        const h = k(5.4 + i * 0.5, 5.8 + i * 0.5)
        a.text(hr[i], TX(i * 45), 418, { size: 24, weight: 900, align: 'center', color: i === 3 ? c.red : c.ink, alpha: h })
        if (i > 0) a.text('+3시간', TX(i * 45 - 22.5), 418, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: h })
      })
      a.text('135° ÷ 15° = 9시간 → 6 + 9 = 15시(오후 3시)', 400, 460, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.red,
        alpha: k(7.6, 8.1),
      })
    },
  }

  S['mso1-asia'] = {
    len: 11,
    steps: [
      [0, '여름 계절풍: <b>바다 → 대륙</b>, 습해서 비가 많아요.'],
      [3.5, '겨울 계절풍: <b>대륙 → 바다</b>, 차고 건조해요.'],
      [7, '종교에 따라 먹는 것 · 생활 모습이 달라요.'],
    ],
    draw(a) {
      const { c, k } = a
      const panel = (x0, title, up, t1, note, col) => {
        const al = k(t1, t1 + 0.5)
        a.text(title, x0 + 170, 50, { size: 28, weight: 900, align: 'center', color: col, alpha: al })
        a.box(x0, 80, 340, 90, { fill: c.amber, r: 10, alpha: 0.2 * al })
        a.box(x0, 200, 340, 90, { fill: c.soc, r: 10, alpha: 0.2 * al })
        a.text('대륙', x0 + 300, 125, { size: 24, weight: 900, align: 'center', alpha: al })
        a.text('바다', x0 + 300, 245, { size: 24, weight: 900, align: 'center', alpha: al })
        const p = k(t1 + 0.6, t1 + 1.6)
        ;[60, 140, 220].forEach((dx) => {
          if (up) arr(a, x0 + dx, 275, x0 + dx, 100, { color: col, width: 4, p, head: 14, alpha: al })
          else arr(a, x0 + dx, 100, x0 + dx, 275, { color: col, width: 4, p, head: 14, alpha: al })
        })
        a.text(note, x0 + 170, 322, { size: 24, weight: 900, align: 'center', color: col, alpha: k(t1 + 1.8, t1 + 2.3) })
      }
      panel(40, '여름', true, 0, '습한 바람 → 비가 많아 벼농사', c.soc)
      panel(420, '겨울', false, 3.5, '차고 건조한 바람', c.amber)
      const rel = [
        ['인도', '힌두교'],
        ['서남아시아', '이슬람교'],
        ['타이', '불교'],
        ['필리핀', '크리스트교'],
      ]
      rel.forEach(([p, r], i) => {
        const x = 31 + i * 188
        const al = k(7.2 + i * 0.4, 7.7 + i * 0.4)
        card(a, x, 365, 175, 96, r, p, { alpha: al, stroke: c.soc, color: c.soc })
      })
    },
  }

  S['mso1-europe'] = {
    len: 11,
    steps: [
      [0, '<b>편서풍</b>과 따뜻한 <b>북대서양 해류</b>: 서부 유럽은 겨울이 온화해요.'],
      [4, '<b>지중해성 기후</b>: 여름에 비가 아주 적어요.'],
      [7.5, 'EU로 <b>통합</b>하면서 <b>분리</b> 움직임도 있어요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 서안 해양성
      const l = k(0, 0.5)
      a.text('서안 해양성 기후', 210, 40, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: l })
      a.box(40, 65, 160, 265, { fill: c.soc, r: 10, alpha: 0.18 * l })
      a.box(200, 65, 180, 265, { fill: c.amber, r: 10, alpha: 0.18 * l })
      a.text('대서양', 120, 90, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: l })
      a.text('서부 유럽', 290, 90, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: l })
      const w = k(0.6, 1.6)
      a.text('편서풍', 120, 128, { size: 24, weight: 900, align: 'center', alpha: w })
      arr(a, 55, 160, 270, 160, { color: c.ink, width: 4, p: w, head: 14 })
      arr(a, 55, 200, 270, 200, { color: c.ink, width: 4, p: w, head: 14 })
      const cur = []
      for (let i = 0; i <= 20; i++) {
        const s = i / 20
        cur.push([80 + 100 * s, 315 - 90 * s - 10 * Math.sin(Math.PI * s)])
      }
      const cp = k(1.8, 2.8)
      a.poly(cur, { color: c.red, width: 5, p: cp })
      if (cp > 0.98) arr(a, cur[18][0], cur[18][1], cur[20][0], cur[20][1], { color: c.red, width: 5, head: 14 })
      a.text('북대서양 해류', 120, 350, { size: 22, weight: 900, align: 'center', color: c.red, alpha: cp })
      const r = k(2.8, 3.3)
      a.text('겨울에도 온화', 290, 250, { size: 24, weight: 900, align: 'center', color: c.green, alpha: r })
      a.text('비가 고르게', 290, 290, { size: 24, weight: 900, align: 'center', color: c.green, alpha: r })
      // 지중해성
      const m = k(4, 4.5)
      a.text('지중해성 기후', 595, 40, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: m })
      a.text('강수량', 595, 80, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: m })
      a.line(460, 300, 730, 300, { color: c.ink, width: 2, alpha: m })
      const b1 = k(4.5, 5.3)
      a.box(480, 300 - 150 * b1, 90, 150 * b1, { fill: c.soc, r: 4, alpha: 0.75 * m })
      const b2 = k(5.3, 5.9)
      a.box(620, 300 - 14 * b2, 90, 14 * b2, { fill: c.soc, r: 2, alpha: 0.75 * m })
      a.text('1월(겨울)', 525, 322, { size: 22, weight: 800, align: 'center', alpha: m })
      a.text('7월(여름)', 665, 322, { size: 22, weight: 800, align: 'center', alpha: m })
      a.text('비 많음', 525, 128, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: b1 })
      a.text('아주 건조', 665, 262, { size: 22, weight: 900, align: 'center', color: c.red, alpha: b2 })
      a.text('→ 올리브 · 포도 재배', 595, 358, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(6.2, 6.7) })
      // 통합 · 분리
      const u = k(7.7, 8.2)
      const xs = rowXs(a, ['통합: EU · 유로화 · 자유 이동', '분리: 영국 탈퇴(2020) · 카탈루냐'], 22, 30, 400, 14)
      chip(a, xs[0][0], 425, '통합: EU · 유로화 · 자유 이동', { size: 22, stroke: c.green, color: c.green, alpha: u })
      chip(a, xs[1][0], 425, '분리: 영국 탈퇴(2020) · 카탈루냐', { size: 22, stroke: c.red, color: c.red, alpha: k(8.4, 8.9) })
    },
  }

  S['mso1-africa'] = {
    len: 11,
    steps: [
      [0, '적도에서 멀어질수록 <b>열대 우림 → 사바나 → 사막</b>.'],
      [4, '식민 지배 때 그은 <b>직선 국경</b>이 민족을 갈랐어요.'],
      [7.5, '한 품목에 기대면 값이 떨어질 때 크게 흔들려요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 기후 띠 (간단히 나타낸 그림)
      const bands = [
        [40, 105, '사막', c.amber, 0.45, 2.2],
        [105, 185, '사바나', c.green, 0.18, 1.2],
        [185, 295, '열대 우림', c.green, 0.45, 0.2],
        [295, 375, '사바나', c.green, 0.18, 1.2],
        [375, 440, '사막', c.amber, 0.45, 2.2],
      ]
      bands.forEach(([y0, y1, n, col, op, t1]) => {
        const al = k(t1, t1 + 0.6)
        a.box(40, y0, 320, y1 - y0, { fill: col, r: 0, alpha: op * al })
        a.text(n, 60, (y0 + y1) / 2 - (n === '열대 우림' ? 25 : 0), { size: 24, weight: 900, alpha: al })
      })
      a.box(40, 40, 320, 400, { stroke: c.sub, width: 2, r: 8, alpha: k(0, 0.4) })
      const e = k(0.2, 0.8)
      a.line(40, 240, 360, 240, { color: c.red, width: 3, dash: [10, 8], alpha: e })
      a.text('적도', 345, 215, { size: 24, weight: 900, align: 'right', color: c.red, alpha: e })
      a.text('(간단히 나타낸 그림)', 200, 462, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: k(0, 0.4) })
      // 직선 국경
      const b = k(4, 4.5)
      a.box(420, 40, 340, 170, { fill: c.paper2, r: 10, alpha: b })
      a.box(420, 40, 340, 170, { stroke: c.sub, width: 2, r: 10, alpha: b })
      a.fillPoly(
        [
          [440, 110],
          [480, 80],
          [560, 78],
          [640, 95],
          [660, 140],
          [610, 185],
          [520, 190],
          [455, 165],
        ],
        c.soc,
        0.3 * b,
      )
      a.fillPoly(
        [
          [650, 90],
          [700, 72],
          [745, 95],
          [745, 170],
          [700, 192],
          [665, 175],
        ],
        c.amber,
        0.35 * b,
      )
      a.text('민족 A', 520, 135, { size: 22, weight: 900, align: 'center', alpha: b })
      a.text('민족 B', 708, 135, { size: 22, weight: 900, align: 'center', alpha: b })
      const bl = k(4.8, 5.6)
      a.line(600, 40, 600, 40 + 170 * bl, { color: c.red, width: 5, alpha: bl > 0.01 ? 1 : 0 })
      a.text('갑국', 470, 62, { size: 22, weight: 900, color: c.red, alpha: k(5.6, 6) })
      a.text('을국', 740, 62, { size: 22, weight: 900, align: 'right', color: c.red, alpha: k(5.6, 6) })
      a.text('직선 국경 → 한 민족이 두 나라로', 590, 235, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(6, 6.5) })
      // 수출 막대: 100 = 280px
      const u = 2.8
      const p1 = k(7.5, 8)
      a.text('D국 수출액', 470, 280, { size: 22, weight: 900, alpha: p1 })
      a.text('전', 440, 320, { size: 22, weight: 900, align: 'center', alpha: p1 })
      a.box(470, 300, 70 * u, 40, { fill: c.amber, r: 4, alpha: 0.7 * p1 })
      a.box(470 + 70 * u, 300, 30 * u, 40, { fill: c.rule, r: 4, alpha: p1 })
      a.text('구리 70', 470 + 35 * u, 320, { size: 22, weight: 900, align: 'center', alpha: p1 })
      a.text('30', 470 + 85 * u, 320, { size: 22, weight: 900, align: 'center', alpha: p1 })
      const p2 = k(8.4, 9)
      a.text('후', 440, 385, { size: 22, weight: 900, align: 'center', alpha: p2 })
      a.box(470, 365, 35 * u, 40, { fill: c.amber, r: 4, alpha: 0.7 * p2 })
      a.box(470 + 35 * u, 365, 30 * u, 40, { fill: c.rule, r: 4, alpha: p2 })
      a.box(470 + 65 * u, 365, 35 * u, 40, { stroke: c.red, width: 2, r: 4, dash: [6, 5], alpha: p2 })
      a.text('35', 470 + 17.5 * u, 385, { size: 22, weight: 900, align: 'center', alpha: p2 })
      a.text('30', 470 + 50 * u, 385, { size: 22, weight: 900, align: 'center', alpha: p2 })
      a.text('−35', 470 + 82.5 * u, 385, { size: 22, weight: 900, align: 'center', color: c.red, alpha: p2 })
      a.text('구리 값 절반 → 100이 65로', 610, 440, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(9.2, 9.7) })
    },
  }

  S['mso1-america'] = {
    len: 11,
    steps: [
      [0, '리오그란데강 북쪽은 <b>앵글로</b>, 남쪽은 <b>라틴</b>아메리카예요.'],
      [4, '적도 부근 높은 곳은 기온이 낮아 <b>고산 도시</b>가 발달해요.'],
      [7.5, '<b>초국적 기업</b>: 본사 · 연구소와 공장을 나눠 둬요.'],
    ],
    draw(a) {
      const { c, k } = a
      const g = k(0, 0.6)
      const north = [
        [50, 70],
        [150, 45],
        [290, 55],
        [310, 110],
        [270, 170],
        [230, 215],
        [190, 250],
        [160, 245],
        [150, 200],
        [90, 160],
        [45, 120],
      ]
      const south = [
        [190, 270],
        [260, 275],
        [300, 320],
        [285, 380],
        [240, 440],
        [215, 455],
        [200, 400],
        [175, 320],
      ]
      a.fillPoly(north, c.soc, 0.15 * g)
      a.poly([...north, north[0]], { color: c.sub, width: 2, alpha: g })
      a.fillPoly(south, c.amber, 0.2 * g)
      a.poly([...south, south[0]], { color: c.sub, width: 2, alpha: g })
      const r = k(0.8, 1.4)
      a.line(70, 172, 300, 150, { color: c.red, width: 4, dash: [10, 7], alpha: r })
      a.text('리오그란데강', 308, 150, { size: 22, weight: 900, color: c.red, alpha: r })
      const n = k(1.5, 2)
      a.text('앵글로아메리카', 170, 85, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: n })
      a.text('영어 · 개신교', 170, 118, { size: 22, weight: 800, align: 'center', alpha: n })
      const s = k(2.2, 2.7)
      a.text('라틴아메리카', 98, 300, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: s })
      a.text('에스파냐어 ·', 110, 345, { size: 22, weight: 800, align: 'center', alpha: s })
      a.text('포르투갈어', 110, 378, { size: 22, weight: 800, align: 'center', alpha: s })
      a.text('가톨릭', 110, 411, { size: 22, weight: 800, align: 'center', alpha: s })
      // 고산 도시
      const m = k(4, 4.6)
      const mt = [
        [370, 225],
        [505, 220],
        [570, 95],
        [665, 90],
        [725, 215],
        [770, 225],
      ]
      a.fillPoly([...mt, [770, 230], [370, 230]], c.amber, 0.3 * m)
      a.poly(mt, { color: c.ink, width: 3, alpha: m })
      a.text('저지대: 무더움', 430, 196, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(4.6, 5) })
      const h = k(5.2, 5.7)
      a.dot(615, 92, { r: 9, color: c.soc, alpha: h })
      a.text('고산 도시: 1년 내내 봄처럼', 615, 55, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: h })
      a.text('높이 올라갈수록 기온이 낮아져요', 570, 258, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(5.8, 6.3) })
      // 초국적 기업
      const f = k(7.7, 8.2)
      card(a, 370, 305, 185, 84, '본사 · 연구소', '선진국 대도시', { alpha: f, stroke: c.soc, color: c.soc, size: 24 })
      const f2 = k(8.4, 8.9)
      arr(a, 560, 347, 598, 347, { color: c.ink, width: 3, alpha: f2, p: 1, head: 11 })
      card(a, 600, 305, 170, 84, '생산 공장', '임금이 싼 곳', { alpha: f2, stroke: c.amber, color: c.amber, size: 24 })
      a.text('판매 지사: 세계 여러 나라', 570, 432, { size: 24, weight: 900, align: 'center', alpha: k(9.1, 9.6) })
    },
  }

  S['mso1-oceania'] = {
    len: 11,
    steps: [
      [0, '오스트레일리아는 내륙이 건조해 <b>남동부 해안</b>에 사람이 모여요.'],
      [4, '해수면이 오르면 낮은 <b>태평양 섬나라</b>가 잠길 수 있어요.'],
      [7.5, '남극은 <b>남극 조약</b>으로 평화 · 과학 연구에만 써요.'],
    ],
    draw(a) {
      const { c, k } = a
      const g = k(0, 0.6)
      const au = [
        [50, 210],
        [90, 160],
        [150, 140],
        [185, 95],
        [230, 120],
        [265, 80],
        [290, 140],
        [340, 190],
        [370, 250],
        [350, 320],
        [300, 370],
        [250, 350],
        [200, 330],
        [140, 340],
        [80, 320],
        [55, 270],
      ]
      a.fillPoly(au, c.green, 0.12 * g)
      a.poly([...au, au[0]], { color: c.ink, width: 2, alpha: g })
      const d = k(0.8, 1.4)
      a.fillPoly(
        [
          [120, 200],
          [200, 165],
          [280, 190],
          [300, 260],
          [240, 300],
          [140, 290],
        ],
        c.amber,
        0.35 * d,
      )
      a.text('건조한 내륙', 210, 235, { size: 24, weight: 900, align: 'center', alpha: d })
      const p = k(1.6, 2.4)
      ;[
        [345, 268],
        [352, 290],
        [338, 310],
        [325, 330],
        [305, 350],
        [290, 355],
        [348, 250],
      ].forEach(([x, y], i) => a.dot(x, y, { r: 7, color: c.red, alpha: k(1.6 + i * 0.1, 2 + i * 0.1) }))
      a.dot(75, 290, { r: 6, color: c.red, alpha: p })
      a.text('남동부 해안', 320, 400, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(2.4, 2.9) })
      a.text('큰 도시 · 인구가 모임', 300, 435, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(2.4, 2.9) })
      a.text('(간단히 나타낸 그림)', 130, 50, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: g })
      // 섬나라 단면
      const s = k(4, 4.5)
      a.text('해발 고도가 낮은 섬나라', 595, 45, { size: 22, weight: 900, align: 'center', color: c.sub, alpha: s })
      const isl = [
        [460, 240],
        [490, 205],
        [540, 175],
        [600, 165],
        [660, 175],
        [710, 205],
        [740, 240],
      ]
      a.fillPoly(isl, c.amber, 0.45 * s)
      const sea = 210 - 32 * k(4.8, 7)
      a.box(430, sea, 340, 240 - sea, { fill: c.soc, r: 0, alpha: 0.35 * s })
      a.line(430, sea, 770, sea, { color: c.soc, width: 3, alpha: s })
      a.text('해수면', 440, sea - 18, { size: 22, weight: 900, color: c.soc, alpha: s })
      const up = k(5, 5.5)
      arr(a, 750, 230, 750, 150, { color: c.red, width: 4, alpha: up, p: 1, head: 13 })
      a.text('상승', 735, 120, { size: 22, weight: 900, align: 'center', color: c.red, alpha: up })
      a.text('땅이 잠길 위험', 600, 270, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(6.5, 7) })
      // 남극
      const q = k(7.6, 8.1)
      a.ring(520, 385, 68, { color: c.sub, width: 3, alpha: q })
      a.box(452, 317, 136, 136, { fill: c.paper2, r: 68, alpha: q })
      a.text('남극', 520, 385, { size: 26, weight: 900, align: 'center', alpha: q })
      a.dot(470, 340, { r: 7, color: c.red, alpha: q })
      a.text('세종', 440, 310, { size: 22, weight: 900, align: 'center', color: c.red, alpha: q })
      a.dot(565, 435, { r: 7, color: c.red, alpha: q })
      a.text('장보고', 565, 466, { size: 22, weight: 900, align: 'center', color: c.red, alpha: q })
      const tr = k(8.4, 8.9)
      a.text('남극 조약', 620, 320, { size: 26, weight: 900, color: c.soc, alpha: tr })
      ;['평화적 이용', '과학 연구', '군사 활동 금지'].forEach((x, i) =>
        a.text(x, 620, 362 + i * 36, { size: 22, weight: 800, alpha: k(8.8 + i * 0.3, 9.2 + i * 0.3) }),
      )
    },
  }

  // ───── 중1 사회① 일반사회
  S['mso1-social'] = {
    len: 11,
    steps: [
      [0, '<b>사회화</b>: 가족에서 시작해 평생 배우며 이어져요.'],
      [3.5, '태어나며 얻는 <b>귀속 지위</b>, 노력 · 선택으로 얻는 <b>성취 지위</b>.'],
      [7.5, '역할이 같은 시간에 부딪치면 <b>역할 갈등</b>이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const list = ['가족', '또래 집단', '학교', '대중 매체', '직장']
      const xs = rowXs(a, list, 22, 34, 370, 12)
      arr(a, 40, 70, 705, 70, { color: c.sub, width: 3, p: k(0, 1.4), head: 12 })
      list.forEach((s, i) => chip(a, xs[i][0], 70, s, { size: 22, pad: 12, alpha: k(0.3 + i * 0.35, 0.7 + i * 0.35) }))
      a.text('평생', 718, 70, { size: 24, weight: 900, color: c.soc, alpha: k(2.2, 2.6) })
      // 지위
      const p = k(3.5, 4)
      a.ring(400, 225, 42, { color: c.soc, width: 3, alpha: p })
      a.text('을', 400, 225, { size: 28, weight: 900, align: 'center', alpha: p })
      const l = k(4, 4.6)
      a.line(358, 225, 236, 225, { color: c.amber, width: 3, alpha: l })
      chip(a, 150, 225, '맏딸', { size: 24, hi: c.amber, alpha: l })
      a.text('귀속 지위', 190, 168, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: l })
      a.text('태어나며 얻음', 190, 278, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: l })
      const r = k(5, 5.6)
      a.line(442, 225, 556, 195, { color: c.green, width: 3, alpha: r })
      a.line(442, 225, 556, 260, { color: c.green, width: 3, alpha: r })
      chip(a, 560, 195, '중학생', { size: 24, hi: c.green, alpha: r })
      chip(a, 560, 260, '방송부 부장', { size: 24, hi: c.green, alpha: r })
      a.text('성취 지위', 640, 140, { size: 24, weight: 900, align: 'center', color: c.green, alpha: r })
      a.text('노력 · 선택으로 얻음', 640, 305, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: r })
      // 역할 갈등
      const g = k(7.6, 8.1)
      const w1 = chip(a, 40, 380, '부장: 행사 준비', { size: 24, stroke: c.green, alpha: g })
      const w2 = tw(a, '맏딸: 동생 돌보기', 24) + 28
      chip(a, 760 - w2, 380, '맏딸: 동생 돌보기', { size: 24, stroke: c.amber, alpha: g })
      const ar = k(8.2, 8.8)
      arr(a, 48 + w1, 380, 335, 380, { color: c.red, width: 4, p: ar, head: 12 })
      arr(a, 752 - w2, 380, 465, 380, { color: c.red, width: 4, p: ar, head: 12 })
      a.text('토요일 2시', 400, 380, { size: 24, weight: 900, align: 'center', alpha: g })
      a.text('역할 갈등', 400, 440, { size: 30, weight: 900, align: 'center', color: c.red, alpha: k(9, 9.5) })
    },
  }

  S['mso1-culture'] = {
    len: 11,
    steps: [
      [0, '문화의 특징: 공유성 · 학습성 · 축적성 · 변동성 · 총체성'],
      [3.5, '내 문화만 높이면 <b>자문화 중심주의</b>, 남의 문화만 높이면 <b>문화 사대주의</b>.'],
      [7.5, '<b>문화 상대주의</b>: 그 사회의 맥락에서 이해해요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('넓은 의미의 문화 = 생활 양식 전체', 400, 45, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: k(0, 0.5) })
      const f = ['공유성', '학습성', '축적성', '변동성', '총체성']
      const xs = rowXs(a, f, 24, 22, 400, 16)
      f.forEach((s, i) => chip(a, xs[i][0], 110, s, { size: 24, pad: 16, stroke: c.soc, alpha: k(0.6 + i * 0.4, 1 + i * 0.4) }))
      // 태도 막대
      const att = [
        [140, '자문화 중심주의', 180, 50, 3.6, c.red],
        [400, '문화 상대주의', 115, 115, 7.6, c.green],
        [660, '문화 사대주의', 50, 180, 5, c.red],
      ]
      att.forEach(([cx, name, h1, h2, t1, col]) => {
        const al = k(t1, t1 + 0.5)
        const gr = k(t1 + 0.3, t1 + 1.1)
        a.line(cx - 100, 380, cx + 100, 380, { color: c.ink, width: 2, alpha: al })
        a.box(cx - 80, 380 - h1 * gr, 60, h1 * gr, { fill: c.soc, r: 4, alpha: 0.75 * al })
        a.box(cx + 20, 380 - h2 * gr, 60, h2 * gr, { fill: c.amber, r: 4, alpha: 0.75 * al })
        a.text('내 문화', cx - 50, 403, { size: 22, weight: 800, align: 'center', alpha: al })
        a.text('남의 문화', cx + 50, 403, { size: 22, weight: 800, align: 'center', alpha: al })
        a.text(name, cx, 445, { size: 24, weight: 900, align: 'center', color: col, alpha: al })
      })
      const g = k(8, 8.5)
      a.box(285, 165, 230, 300, { stroke: c.green, width: 3, r: 12, alpha: g })
      a.text('맥락에서 이해', 400, 195, { size: 22, weight: 900, align: 'center', color: c.green, alpha: g })
    },
  }

  S['mso1-democracy'] = {
    len: 11,
    steps: [
      [0, '근대 시민 혁명으로 시민의 자유와 권리가 커졌어요.'],
      [3.5, '근본 이념은 <b>인간의 존엄성</b>, 그것을 받치는 <b>자유 · 평등</b>.'],
      [7.5, '<b>권력 분립</b>: 국회 · 정부 · 법원이 서로 견제해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const ev = [
        [150, '1689', '영국 권리 장전'],
        [400, '1776', '미국 독립 선언'],
        [650, '1789', '프랑스 인권 선언'],
      ]
      arr(a, 50, 90, 760, 90, { color: c.sub, width: 3, p: k(0, 1.2), head: 12 })
      ev.forEach(([x, y, n], i) => {
        const al = k(0.6 + i * 0.7, 1.1 + i * 0.7)
        a.dot(x, 90, { r: 8, color: c.soc, alpha: al })
        a.text(y, x, 58, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: al })
        a.text(n, x, 124, { size: 22, weight: 800, align: 'center', alpha: al })
      })
      // 이념 기둥
      const r = k(3.6, 4.1)
      a.fillPoly(
        [
          [40, 240],
          [200, 172],
          [360, 240],
        ],
        c.soc,
        0.25 * r,
      )
      a.poly(
        [
          [40, 240],
          [200, 172],
          [360, 240],
          [40, 240],
        ],
        { color: c.soc, width: 3, alpha: r },
      )
      a.text('인간의 존엄성', 200, 224, { size: 24, weight: 900, align: 'center', alpha: r })
      const p = k(4.4, 5)
      ;[
        [80, '자유'],
        [240, '평등'],
      ].forEach(([x, s]) => {
        a.box(x, 245, 80, 150, { fill: c.paper2, r: 6, alpha: p })
        a.box(x, 245, 80, 150, { stroke: c.ink, width: 2, r: 6, alpha: p })
        a.text(s, x + 40, 320, { size: 26, weight: 900, align: 'center', alpha: p })
      })
      a.line(50, 400, 350, 400, { color: c.ink, width: 4, alpha: p })
      a.text('민주주의의 이념', 200, 435, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p })
      // 권력 분립
      const b = k(7.6, 8.1)
      const A = [580, 200]
      const B = [480, 410]
      const C = [680, 410]
      a.line(400, 165, 400, 465, { color: c.rule, width: 2, alpha: b })
      chipC(a, A[0], A[1], '국회 (입법)', { size: 24, stroke: c.soc, alpha: b })
      chipC(a, B[0], B[1], '정부 (행정)', { size: 24, stroke: c.soc, alpha: k(8, 8.5) })
      chipC(a, C[0], C[1], '법원 (사법)', { size: 24, stroke: c.soc, alpha: k(8.4, 8.9) })
      const e = k(9, 9.5)
      if (e > 0.01) {
        both(a, 555, 232, 495, 378, { color: c.red, width: 3, alpha: e, head: 11 })
        both(a, 605, 232, 665, 378, { color: c.red, width: 3, alpha: e, head: 11 })
        both(a, 548, 410, 612, 410, { color: c.red, width: 3, alpha: e, head: 11 })
      }
      a.text('견제', 580, 320, { size: 26, weight: 900, align: 'center', color: c.red, alpha: e })
    },
  }

  S['mso1-politics'] = {
    len: 12,
    steps: [
      [0, '선거의 4원칙: <b>보통 · 평등 · 직접 · 비밀</b>'],
      [3.5, '요구 · 지지(<b>투입</b>) → 정책 결정 → 정책 · 법률(<b>산출</b>)'],
      [8, '결과에 대한 반응이 다시 투입으로: <b>환류</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const pr = [
        ['보통', '누구나'],
        ['평등', '한 사람 한 표'],
        ['직접', '본인이 직접'],
        ['비밀', '아무도 모르게'],
      ]
      pr.forEach(([t1, t2], i) =>
        card(a, 30 + i * 190, 35, 170, 86, t1, t2, { alpha: k(0.3 + i * 0.5, 0.8 + i * 0.5), stroke: c.soc, color: c.soc }),
      )
      // 정치 과정
      const b1 = k(3.6, 4.1)
      card(a, 30, 205, 200, 100, '정치 주체', '시민 · 정당 · 언론', { alpha: b1 })
      const ar1 = k(4.4, 5)
      arr(a, 236, 255, 294, 255, { color: c.soc, width: 4, p: ar1, head: 13 })
      a.text('투입', 265, 222, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: ar1 })
      const b2 = k(5, 5.5)
      card(a, 300, 205, 200, 100, '정책 결정', '국회 · 정부', { alpha: b2, stroke: c.soc })
      const ar2 = k(5.8, 6.4)
      arr(a, 506, 255, 564, 255, { color: c.soc, width: 4, p: ar2, head: 13 })
      a.text('산출', 535, 222, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: ar2 })
      const b3 = k(6.4, 6.9)
      card(a, 570, 205, 200, 100, '정책 · 법률', '사회에 시행', { alpha: b3 })
      // 환류
      const fb = k(8.2, 9.6)
      // 오른쪽 상자 아래 → 왼쪽 → 위로, 전체 길이 70 + 540 + 68
      const L1 = 70,
        L2 = 540,
        L3 = 68
      const d = fb * (L1 + L2 + L3)
      if (d > 0.5) {
        a.line(670, 310, 670, 310 + Math.min(d, L1), { color: c.red, width: 4 })
        if (d > L1) a.line(670, 380, 670 - Math.min(d - L1, L2), 380, { color: c.red, width: 4 })
        if (d > L1 + L2) arr(a, 130, 380, 130, 380 - Math.min(d - L1 - L2, L3), { color: c.red, width: 4, head: 13, p: 1 })
      }
      a.text('환류: 반응 · 평가가 다시 요구로', 400, 425, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(9.4, 9.9) })
    },
  }

  S['mso1-law'] = {
    len: 12,
    steps: [
      [0, '법은 <b>공법 · 사법 · 사회법</b>으로 나눠요.'],
      [4, '민사는 <b>원고 ↔ 피고</b>, 형사는 <b>검사 → 피고인</b>'],
      [8, '<b>3심제</b>: 1심 → 항소 → 2심 → 상고 → 3심'],
    ],
    draw(a) {
      const { c, k } = a
      const r = k(0, 0.5)
      chipC(a, 400, 45, '법', { size: 26, stroke: c.soc, alpha: r })
      const br = [
        [140, '공법', '헌법 · 형법 · 행정법', '국가 ↔ 개인'],
        [400, '사법(私法)', '민법 · 상법', '개인 ↔ 개인'],
        [660, '사회법', '노동법 · 사회 보장법', '약자 보호'],
      ]
      br.forEach(([x, n, ex, rel], i) => {
        const al = k(0.6 + i * 0.6, 1.1 + i * 0.6)
        a.line(400, 70, x, 103, { color: c.soc, width: 3, alpha: al })
        chipC(a, x, 125, n, { size: 24, hi: c.soc, alpha: al })
        a.text(rel, x, 170, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: al })
        a.text(ex, x, 203, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
      })
      a.line(30, 228, 770, 228, { color: c.rule, width: 2, alpha: k(3.8, 4.1) })
      // 민사
      const m = k(4, 4.5)
      a.text('민사 재판', 150, 258, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: m })
      chipC(a, 150, 310, '판사', { size: 22, alpha: m })
      chipC(a, 75, 385, '원고', { size: 24, alpha: m })
      chipC(a, 225, 385, '피고', { size: 24, alpha: m })
      if (m > 0.01) both(a, 112, 385, 188, 385, { color: c.red, width: 3, alpha: m, head: 10 })
      a.text('개인 사이 다툼', 150, 440, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: m })
      // 형사
      const h = k(5.2, 5.7)
      a.text('형사 재판', 400, 258, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: h })
      chipC(a, 400, 310, '판사', { size: 22, alpha: h })
      chipC(a, 330, 385, '검사', { size: 24, alpha: h })
      chipC(a, 465, 385, '피고인', { size: 24, alpha: h })
      arr(a, 370, 385, 412, 385, { color: c.red, width: 3, alpha: h, p: 1, head: 10 })
      a.text('기소', 391, 352, { size: 22, weight: 900, align: 'center', color: c.red, alpha: h })
      a.text('범죄와 형벌', 400, 440, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: h })
      a.line(275, 245, 275, 465, { color: c.rule, width: 2, alpha: h })
      a.line(525, 245, 525, 465, { color: c.rule, width: 2, alpha: k(8, 8.3) })
      // 3심
      const s = k(8.2, 8.7)
      a.text('심급 제도', 655, 258, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: s })
      const st = [
        [540, 400, '1심'],
        [620, 350, '2심'],
        [700, 300, '3심'],
      ]
      st.forEach(([x, y, n], i) => {
        const al = k(8.4 + i * 0.6, 8.8 + i * 0.6)
        a.box(x, y, 70, 455 - y, { fill: c.paper2, r: 6, alpha: al })
        a.box(x, y, 70, 455 - y, { stroke: c.soc, width: 2, r: 6, alpha: al })
        a.text(n, x + 35, y + 25, { size: 24, weight: 900, align: 'center', alpha: al })
      })
      const a1 = k(8.9, 9.3)
      arr(a, 593, 393, 628, 343, { color: c.red, width: 3, alpha: a1, p: 1, head: 10 })
      a.text('항소', 566, 368, { size: 22, weight: 900, align: 'center', color: c.red, alpha: a1 })
      const a2 = k(9.5, 9.9)
      arr(a, 673, 343, 708, 293, { color: c.red, width: 3, alpha: a2, p: 1, head: 10 })
      a.text('상고', 646, 318, { size: 22, weight: 900, align: 'center', color: c.red, alpha: a2 })
    },
  }

  S['mso1-rights'] = {
    len: 12,
    steps: [
      [0, '기본권: 자유권 · 평등권 · 참정권 · 사회권 · 청구권'],
      [3.5, '<b>노동 3권</b>: 단결권 · 단체 교섭권 · 단체 행동권'],
      [7.5, '청소년 근로는 <b>1일 7시간 · 1주 35시간</b>까지예요.'],
    ],
    draw(a) {
      const { c, k } = a
      const r = ['자유권', '평등권', '참정권', '사회권', '청구권']
      const xs = rowXs(a, r, 24, 20, 400, 16)
      r.forEach((s, i) => chip(a, xs[i][0], 55, s, { size: 24, pad: 16, stroke: c.soc, alpha: k(0.3 + i * 0.4, 0.7 + i * 0.4) }))
      const l3 = [
        ['단결권', '노동조합 만들기'],
        ['단체 교섭권', '사용자와 협상'],
        ['단체 행동권', '파업 등 행동'],
      ]
      l3.forEach(([t1, t2], i) => {
        const al = k(3.6 + i * 0.8, 4.1 + i * 0.8)
        card(a, 40 + i * 260, 120, 200, 84, t1, t2, { alpha: al, stroke: c.soc, color: c.soc, size: 24 })
        if (i < 2)
          arr(a, 246 + i * 260, 162, 294 + i * 260, 162, { color: c.sub, width: 3, alpha: k(4.1 + i * 0.8, 4.4 + i * 0.8), p: 1, head: 11 })
      })
      // 1주 근로 시간 막대: 0~40시간 → x 80~720
      const X = (h) => 80 + h * 16
      const b = k(7.6, 8.1)
      a.text('하루 6시간 × 6일 = 36시간', 80, 280, { size: 24, weight: 900, alpha: b })
      a.line(X(0), 360, X(40), 360, { color: c.ink, width: 2, alpha: b })
      for (let h = 0; h <= 40; h += 10) {
        a.line(X(h), 354, X(h), 366, { color: c.ink, width: 2, alpha: b })
        a.text(String(h), X(h), 445, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: b })
      }
      for (let d = 0; d < 6; d++) {
        const p = k(8.1 + d * 0.25, 8.4 + d * 0.25)
        const x0 = X(d * 6)
        const x1 = X(d * 6 + 6 * p)
        if (p > 0.01) a.box(x0 + 1, 372, x1 - x0 - 2, 44, { fill: c.green, r: 3, alpha: 0.6 })
      }
      const ov = k(9.8, 10.2)
      a.box(X(35) + 1, 372, X(36) - X(35) - 2, 44, { fill: c.red, r: 2, alpha: ov })
      a.line(X(35), 330, X(35), 430, { color: c.red, width: 3, dash: [7, 6], alpha: b })
      a.text('1주 35시간', X(35), 312, { size: 22, weight: 900, align: 'center', color: c.red, alpha: b })
      a.text('1시간 넘음', 668, 394, { size: 22, weight: 900, color: c.red, alpha: ov })
      a.text('(시간)', X(40), 470, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: b })
    },
  }

  // ───── 중1 국어
  S['km1-lexicon'] = {
    len: 11,
    steps: [
      [0, '말이 온 곳에 따라 <b>고유어 · 한자어 · 외래어</b>로 나눠요.'],
      [4, '고유어 하나에 뜻이 좁은 한자어 여럿이 대응해요.'],
      [7.5, '쓰는 곳 · 집단에 따라 <b>방언</b>, 한때 널리 쓰는 <b>유행어</b>.'],
    ],
    draw(a) {
      const { c, k } = a
      const bins = [
        ['고유어', ['하늘', '마음'], '본디 우리말'],
        ['한자어', ['공원', '독서'], '한자로 쓸 수 있음'],
        ['외래어', ['컴퓨터', '피아노'], '외국에서 들어옴'],
      ]
      bins.forEach(([n, ws, note], i) => {
        const x = 40 + i * 245
        const al = k(0.2 + i * 1, 0.7 + i * 1)
        a.box(x, 75, 230, 145, { fill: c.paper2, r: 12, alpha: al })
        a.box(x, 75, 230, 145, { stroke: c.kor, width: 2, r: 12, alpha: al })
        a.text(n, x + 115, 48, { size: 26, weight: 900, align: 'center', color: c.kor, alpha: al })
        const xs = rowXs(a, ws, 24, 14, x + 115, 12)
        ws.forEach((w, j) => chip(a, xs[j][0], 125, w, { size: 24, pad: 12, alpha: k(0.5 + i + j * 0.3, 0.9 + i + j * 0.3) }))
        a.text(note, x + 115, 185, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
      })
      // 보다 → 한자어
      const t = k(4, 4.5)
      chipC(a, 215, 275, '보다', { size: 26, hi: c.kor, alpha: t })
      const kids = [
        [90, '관람하다', '영화를'],
        [215, '진찰하다', '환자를'],
        [340, '열람하다', '자료를'],
      ]
      kids.forEach(([x, w, obj], i) => {
        const al = k(4.6 + i * 0.4, 5 + i * 0.4)
        a.line(215, 300, x, 365, { color: c.kor, width: 3, alpha: al })
        chipC(a, x, 390, w, { size: 22, pad: 10, alpha: al })
        a.text(obj, x, 440, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
      })
      a.line(415, 250, 415, 465, { color: c.rule, width: 2, alpha: k(7.4, 7.7) })
      const v = [
        ['지역 방언', '혼저 옵서예(제주)'],
        ['사회 방언', '은어 · 전문어'],
        ['유행어', '한 시기에 널리 씀'],
      ]
      v.forEach(([n, ex], i) => {
        const al = k(7.6 + i * 0.5, 8 + i * 0.5)
        const y = 285 + i * 70
        const w = chip(a, 435, y, n, { size: 22, pad: 10, hi: c.kor, alpha: al })
        a.text(ex, 447 + w, y, { size: 22, weight: 800, alpha: al })
      })
    },
  }

  S['km1-poem'] = {
    len: 11,
    steps: [
      [0, '시 속에서 말하는 이가 <b>화자</b>예요. 시인과 따로 봐요.'],
      [3.5, '같은 시구 · 비슷한 짜임이 되풀이되면 <b>운율</b>이 생겨요.'],
      [7.5, '소리는 <b>청각</b>, 모양 · 색은 <b>시각</b> 심상이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const al = k(0, 0.6)
      a.box(40, 30, 370, 380, { fill: c.paper2, r: 12, alpha: al })
      a.text('(예시)', 395, 55, { size: 22, weight: 700, align: 'right', color: c.sub, alpha: al })
      const L = 64
      const lines = [
        [75, '비 오는 날'],
        [113, '우산 위에 똑똑똑'],
        [151, '빗방울이 노크하고'],
        [210, '비 오는 날'],
        [248, '웅덩이 위에 동글동글'],
        [286, '물무늬가 피어나요'],
        [345, '나는 가만히'],
        [383, '우산 속에서 웃어요'],
      ]
      const o = { size: 24, weight: 800 }
      // 형광펜: 되풀이
      const rp = k(3.7, 4.5)
      const wR = a.width('비 오는 날', o)
      a.hl(L - 4, 75 - 17, wR + 8, 34, rp)
      a.hl(L - 4, 210 - 17, wR + 8, 34, rp)
      lines.forEach(([y, s]) => a.text(s, L, y, { ...o, alpha: al }))
      // 밑줄: 심상
      const x1 = L + a.width('우산 위에 ', o)
      const w1 = a.width('똑똑똑', o)
      const x2 = L + a.width('웅덩이 위에 ', o)
      const w2 = a.width('동글동글', o)
      const s1 = k(7.6, 8.1)
      a.line(x1, 129, x1 + w1 * s1, 129, { color: c.kor, width: 4, alpha: s1 > 0.01 ? 1 : 0 })
      const s2 = k(8.4, 8.9)
      a.line(x2, 264, x2 + w2 * s2, 264, { color: c.green, width: 4, alpha: s2 > 0.01 ? 1 : 0 })
      // 화자
      const sp = k(0.8, 1.4)
      a.box(L - 6, 345 - 19, a.width('나는', o) + 12, 38, { stroke: c.red, width: 3, r: 8, alpha: sp })
      // 오른쪽 설명
      a.text('화자: 우산 속의 ‘나’', 440, 345, { size: 24, weight: 900, color: c.red, alpha: k(1.2, 1.7) })
      a.text('시인과 따로 봐요', 440, 383, { size: 22, weight: 800, color: c.sub, alpha: k(1.6, 2.1) })
      a.text('‘비 오는 날’ 되풀이', 440, 75, { size: 24, weight: 900, color: c.amber, alpha: k(4, 4.5) })
      a.text('→ 운율', 440, 113, { size: 24, weight: 900, color: c.amber, alpha: k(4.4, 4.9) })
      a.text('‘○○ 위에 + 흉내 말’ 짜임도', 440, 160, { size: 22, weight: 800, color: c.sub, alpha: k(5.2, 5.7) })
      a.text('두 번 되풀이', 440, 192, { size: 22, weight: 800, color: c.sub, alpha: k(5.2, 5.7) })
      a.text('똑똑똑: 소리 → 청각', 440, 240, { size: 24, weight: 900, color: c.kor, alpha: s1 })
      a.text('동글동글: 모양 → 시각', 440, 285, { size: 24, weight: 900, color: c.green, alpha: s2 })
      segs(
        a,
        [
          ['화자', c.red],
          [' = 말하는 이 · ', null],
          ['운율', c.amber],
          [' = 되풀이 가락 · ', null],
          ['심상', c.kor],
          [' = 감각', null],
        ],
        400,
        452,
        { size: 24, alpha: k(9.3, 9.8) },
      )
    },
  }

  S['km1-story'] = {
    len: 12,
    steps: [
      [0, '<b>발단 → 전개 → 위기 → 절정 → 결말</b>, 절정에서 갈등이 가장 높아요.'],
      [4, '갈등: 마음속 <b>내적 갈등</b>, 바깥과 부딪치는 <b>외적 갈등</b>'],
      [8, '서술자가 작품 <b>안</b>이면 1인칭, <b>밖</b>이면 작가 시점이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const pts = [
        [80, 215, '발단'],
        [230, 175, '전개'],
        [380, 130, '위기'],
        [530, 75, '절정'],
        [690, 200, '결말'],
      ]
      const pp = k(0.2, 3)
      a.poly(
        pts.map((p) => [p[0], p[1]]),
        { color: c.kor, width: 4, p: pp },
      )
      pts.forEach(([x, y, n], i) => {
        const al = k(0.2 + i * 0.6, 0.6 + i * 0.6)
        a.dot(x, y, { r: 8, color: i === 3 ? c.red : c.kor, alpha: al })
        if (i === 4) a.text(n, x + 18, y, { size: 24, weight: 900, color: c.kor, alpha: al })
        else a.text(n, x, y - 30, { size: 24, weight: 900, align: 'center', color: i === 3 ? c.red : c.kor, alpha: al })
      })
      a.text('갈등 최고', 565, 45, { size: 22, weight: 900, color: c.red, alpha: k(2.8, 3.2) })
      a.line(30, 245, 770, 245, { color: c.rule, width: 2, alpha: k(3.8, 4.1) })
      // 갈등
      const i1 = k(4.2, 4.7)
      card(a, 30, 265, 340, 76, '내적 갈등', '한 인물의 마음속', { alpha: i1, stroke: c.kor, color: c.kor })
      const e1 = k(5, 5.5)
      a.box(30, 355, 340, 110, { fill: c.paper2, r: 12, alpha: e1 })
      a.box(30, 355, 340, 110, { stroke: c.amber, width: 2, r: 12, alpha: e1 })
      a.text('외적 갈등', 200, 382, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: e1 })
      a.text('인물 ↔ 인물 · 사회', 200, 416, { size: 22, weight: 800, align: 'center', alpha: e1 })
      a.text('인물 ↔ 자연 · 운명', 200, 446, { size: 22, weight: 800, align: 'center', alpha: e1 })
      // 시점
      const v = k(8.1, 8.6)
      a.text('작품 안 ‘나’', 495, 270, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: v })
      a.text('작품 밖', 685, 270, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: v })
      const cells = [
        [405, 290, '1인칭 주인공', '내 이야기', 8.4],
        [405, 380, '1인칭 관찰자', '주인공을 지켜봄', 8.8],
        [600, 290, '전지적 작가', '속마음까지', 9.2],
        [600, 380, '작가 관찰자', '겉모습만', 9.6],
      ]
      cells.forEach(([x, y, t1, t2, tt]) => card(a, x, y, 180, 80, t1, t2, { alpha: k(tt, tt + 0.4), size: 22 }))
    },
  }

  S['km1-essay'] = {
    len: 10,
    steps: [
      [0, '수필은 글쓴이가 <b>실제로 겪은 일</b>을 바탕으로 써요.'],
      [3.5, '<b>겪은 일 → 생각 · 느낌 → 깨달음</b>을 따라가면 주제가 보여요.'],
      [7, '수필의 ‘나’ = <b>글쓴이</b>, 소설의 ‘나’ = 작가가 만든 인물'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('(예시)', 770, 32, { size: 22, weight: 700, align: 'right', color: c.sub, alpha: k(0, 0.5) })
      const boxes = [
        [30, '겪은 일', '할머니가 채소값을', '깎지 않으심', 0.3, c.kor],
        [290, '생각 · 느낌', '왜 그러실까?', '새벽부터 길렀대', 3.6, c.amber],
        [550, '깨달음 (주제)', '물건값 속에', '누군가의 시간', 4.8, c.green],
      ]
      boxes.forEach(([x, t1, l1, l2, tt, col], i) => {
        const al = k(tt, tt + 0.5)
        a.box(x, 55, 220, 150, { fill: c.paper2, r: 12, alpha: al })
        a.box(x, 55, 220, 150, { stroke: col, width: 3, r: 12, alpha: al })
        a.text(t1, x + 110, 88, { size: 26, weight: 900, align: 'center', color: col, alpha: al })
        a.text(l1, x + 110, 135, { size: 22, weight: 800, align: 'center', alpha: al })
        a.text(l2, x + 110, 170, { size: 22, weight: 800, align: 'center', alpha: al })
        if (i > 0) arr(a, x - 36, 130, x - 6, 130, { color: c.sub, width: 3, alpha: al, p: 1, head: 11 })
      })
      a.line(30, 240, 770, 240, { color: c.rule, width: 2, alpha: k(6.8, 7.1) })
      // 나 = 글쓴이
      const e = k(7.1, 7.6)
      a.text('수필', 210, 275, { size: 28, weight: 900, align: 'center', color: c.kor, alpha: e })
      chipC(a, 120, 345, '‘나’', { size: 26, alpha: e })
      a.text('=', 210, 345, { size: 34, weight: 900, align: 'center', color: c.green, alpha: e })
      chipC(a, 295, 345, '글쓴이', { size: 26, hi: c.green, alpha: e })
      a.text('실제로 겪은 일', 210, 420, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: e })
      const n = k(8, 8.5)
      a.text('소설', 590, 275, { size: 28, weight: 900, align: 'center', color: c.kor, alpha: n })
      chipC(a, 470, 345, '‘나’', { size: 26, alpha: n })
      a.text('=', 535, 345, { size: 34, weight: 900, align: 'center', color: c.red, alpha: n })
      chipC(a, 665, 345, '작가가 만든 인물', { size: 24, hi: c.red, alpha: n })
      a.text('꾸며 낸 이야기', 590, 420, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: n })
    },
  }

  S['km1-read'] = {
    len: 12,
    steps: [
      [0, '요약: 덜 중요한 것은 <b>삭제</b>, 여러 낱말은 <b>일반화</b>로 묶어요.'],
      [4, '글의 짜임을 알면 중요한 내용이 보여요.'],
      [8, '예측 → 확인 → 틀리면 <b>예측을 고쳐요</b>.'],
    ],
    draw(a) {
      const { c, k } = a
      // 일반화
      const g = k(0.2, 0.7)
      const xs = rowXs(a, ['사과', '배', '감'], 24, 10, 145, 12)
      ;['사과', '배', '감'].forEach((s, i) => chip(a, xs[i][0], 65, s, { size: 24, pad: 12, alpha: g }))
      const ga = k(0.9, 1.5)
      arr(a, 250, 65, 300, 65, { color: c.kor, width: 4, p: ga, head: 12 })
      chip(a, 308, 65, '과일', { size: 24, pad: 12, hi: c.kor, alpha: k(1.4, 1.9) })
      a.text('일반화', 200, 120, { size: 24, weight: 900, align: 'center', color: c.kor, alpha: k(1.4, 1.9) })
      // 삭제
      const d = k(2, 2.5)
      const ex = '예를 들어 사과는 빨갛고 …'
      const ew = a.width(ex, { size: 22, weight: 700 })
      a.text(ex, 440, 65, { size: 22, weight: 700, color: c.sub, alpha: d })
      if (d > 0.5) a.strike(440, 65, ew, k(2.6, 3.2))
      a.text('삭제', 440 + ew / 2, 120, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(2.8, 3.3) })
      // 짜임
      const st = [
        ['시간의 흐름', '먼저', '그다음'],
        ['비교 · 대조', '둘 다', '반면에'],
        ['원인과 결과', '왜냐하면', '그래서'],
        ['문제와 해결', '~하려면', '해결 방법'],
        ['주장과 근거', '~해야 한다', '그 까닭은'],
      ]
      st.forEach(([n, w1, w2], i) => {
        const x = 30 + i * 150
        const al = k(4.1 + i * 0.5, 4.5 + i * 0.5)
        a.box(x, 160, 140, 140, { fill: c.paper2, r: 12, alpha: al })
        a.box(x, 160, 140, 140, { stroke: c.kor, width: 2, r: 12, alpha: al })
        a.text(n, x + 70, 190, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: al })
        a.text(w1, x + 70, 238, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
        a.text(w2, x + 70, 272, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
      })
      // 예측 고리
      const lp = ['예측하기', '읽으며 확인', '틀리면 예측 고치기']
      const px = rowXs(a, lp, 24, 60, 400, 14)
      lp.forEach((s, i) => {
        const al = k(8.1 + i * 0.6, 8.5 + i * 0.6)
        chip(a, px[i][0], 370, s, { size: 24, hi: i === 2 ? c.red : null, alpha: al })
        if (i > 0) arr(a, px[i - 1][0] + px[i - 1][1] + 8, 370, px[i][0] - 8, 370, { color: c.sub, width: 3, alpha: al, p: 1, head: 11 })
      })
      const back = k(10, 10.6)
      if (back > 0.01) {
        a.poly(
          [
            [mid(px[2]), 397],
            [mid(px[2]), 440],
            [mid(px[0]), 440],
          ],
          { color: c.red, width: 3, alpha: back },
        )
        arr(a, mid(px[0]), 440, mid(px[0]), 399, { color: c.red, width: 3, alpha: back, p: 1, head: 11 })
        a.text('글을 예측에 맞추지 않아요', 400, 462, { size: 22, weight: 900, align: 'center', color: c.red, alpha: back })
      }
    },
  }

  S['km1-interview'] = {
    len: 11,
    steps: [
      [0, '면담: <b>준비 → 면담 → 정리</b> 순서로 해요.'],
      [3.5, '자기소개 · 목적을 밝히고, 녹음은 먼저 허락받아요.'],
      [7.5, '목적에 맞고 예의 바른 질문을 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const st = [
        ['준비', '목적 · 대상 · 질문'],
        ['면담', '소개 · 허락 · 묻기'],
        ['정리', '감사 · 보고서'],
      ]
      st.forEach(([t1, t2], i) => {
        const x = 35 + i * 260
        const al = k(0.2 + i * 0.8, 0.7 + i * 0.8)
        card(a, x, 30, 210, 84, t1, t2, { alpha: al, stroke: c.kor, color: c.kor })
        if (i > 0) arr(a, x - 44, 72, x - 6, 72, { color: c.sub, width: 3, alpha: al, p: 1, head: 11 })
      })
      // 묻는 사람 · 답하는 사람
      const p = k(3.6, 4.1)
      a.ring(110, 225, 42, { color: c.kor, width: 3, alpha: p })
      a.text('학생', 110, 225, { size: 24, weight: 900, align: 'center', alpha: p })
      a.text('묻는 사람', 110, 292, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p })
      a.ring(690, 225, 42, { color: c.kor, width: 3, alpha: p })
      a.text('사서', 690, 225, { size: 24, weight: 900, align: 'center', alpha: p })
      a.text('답하는 사람', 690, 292, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p })
      const q = k(4.3, 5)
      a.text('“학교 신문 기사를 쓰려고 왔어요.', 400, 160, { size: 22, weight: 800, align: 'center', alpha: q })
      a.text('녹음해도 될까요?”', 400, 190, { size: 22, weight: 900, align: 'center', color: c.kor, alpha: q })
      arr(a, 160, 215, 640, 215, { color: c.kor, width: 3, p: q, head: 12 })
      const ans = k(5.4, 6)
      arr(a, 640, 245, 160, 245, { color: c.amber, width: 3, p: ans, head: 12 })
      a.text('“네, 괜찮아요.”', 400, 275, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: ans })
      // 좋은 질문 · 고칠 질문
      const g = k(7.6, 8.1)
      a.poly(
        [
          [42, 362],
          [52, 374],
          [72, 348],
        ],
        { color: c.green, width: 5, alpha: g },
      )
      a.text('“학생들이 가장 많이 빌리는 책은 어떤 종류인가요?”', 90, 362, { size: 22, weight: 800, alpha: g })
      const b = k(8.6, 9.1)
      a.line(44, 420, 68, 444, { color: c.red, width: 5, alpha: b })
      a.line(68, 420, 44, 444, { color: c.red, width: 5, alpha: b })
      const bw = a.width('“선생님 월급은 얼마예요?”', { size: 22, weight: 800 })
      a.text('“선생님 월급은 얼마예요?”', 90, 432, { size: 22, weight: 800, alpha: b })
      a.text('→ 목적과 상관없고 무례해요', 104 + bw, 432, { size: 22, weight: 900, color: c.red, alpha: k(9.2, 9.7) })
    },
  }
})()

// keh 중3 국어 · 영어 개념 장면: 대화 조각 · 시조 칸 · 문장 조각으로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  const chipC = (a, cx, y, s, o = {}) => {
    const w = tw(a, s, o.size || 26, o.weight || 800) + (o.pad ?? 14) * 2
    chip(a, cx - w / 2, y, s, o)
    return [cx - w / 2, w]
  }
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 [x, w] 목록
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 색을 나눈 문장 한 줄: parts = [[글, 색]]. o.left 있으면 왼쪽 맞춤. 조각마다 [x, w]
  function segs(a, parts, cx, y, o = {}) {
    const size = o.size || 26
    const weight = o.weight || 800
    const ws = parts.map(([s]) => a.width(s, { size, weight }))
    const total = ws.reduce((p, q) => p + q, 0)
    let x = o.left ?? cx - total / 2
    return parts.map(([s, col], i) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      const r = [x, ws[i]]
      x += ws[i]
      return r
    })
  }
  // 두 줄 카드: 제목(굵게) + 아랫줄
  function card(a, x, y, w, h, title, sub, o = {}) {
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.box(x, y, w, h, { fill: a.c.paper2, r: 12, alpha: al })
    if (o.hi) a.box(x, y, w, h, { fill: o.hi, r: 12, alpha: 0.25 * al })
    a.box(x, y, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 12, alpha: al })
    const cx = x + w / 2
    if (sub) {
      a.text(title, cx, y + h / 2 - 16, { size: o.size || 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
      a.text(sub, cx, y + h / 2 + 18, { size: o.sub || 22, weight: 700, align: 'center', color: a.c.sub, alpha: al })
    } else a.text(title, cx, y + h / 2, { size: o.size || 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
  }
  const mid = (p) => p[0] + p[1] / 2
  // 아직 안 보일 때는 점도 찍지 않는 화살표
  function arr(a, x1, y1, x2, y2, o = {}) {
    if ((o.p ?? 1) <= 0.01 || (o.alpha ?? 1) <= 0.01) return
    a.arrow(x1, y1, x2, y2, o)
  }

  // ───── 중3 국어
  S['km-discourse'] = {
    len: 11,
    steps: [
      [0, '같은 말도 <b>상황 맥락</b>(때 · 곳 · 관계)에 따라 뜻이 달라져요.'],
      [3.5, '‘좀 춥지 않니?’는 묻는 꼴이지만 <b>창문을 닫아 달라</b>는 부탁이에요.'],
      [7.5, '둘 다 아는 것은 <b>‘그 책’</b>처럼 가리키거나 빼고 말해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const c0 = k(0, 0.6)
      a.box(40, 28, 720, 50, { fill: c.paper2, r: 12, alpha: c0 })
      a.box(40, 28, 720, 50, { stroke: c.kor, width: 2, r: 12, alpha: c0 })
      a.text('상황: 추운 겨울 저녁 · 창문이 열린 방 · 언니와 동생', 400, 53, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.kor,
        alpha: c0,
      })
      const who = (s, y, al) => a.text(s, 40, y, { size: 24, weight: 900, color: c.sub, alpha: al })
      // 1: 숨은 뜻
      const r1 = k(0.8, 1.4)
      who('언니', 140, r1)
      const w1 = chip(a, 100, 140, '“좀 춥지 않니?”', { alpha: r1 })
      const e1 = k(3.6, 4.2)
      arr(a, 100 + w1 + 10, 132, 440, 112, { color: c.sub, width: 3, p: e1 })
      arr(a, 100 + w1 + 10, 148, 440, 168, { color: c.kor, width: 3, p: e1 })
      card(a, 450, 90, 310, 44, '겉뜻: 추운지 묻는 말', null, { alpha: k(4, 4.5), size: 22, color: c.sub, stroke: c.rule })
      card(a, 450, 146, 310, 44, '숨은 뜻: 창문을 닫아 줘', null, { alpha: k(4.6, 5.1), size: 24, color: c.kor, stroke: c.kor, hi: c.kor })
      // 2: 대답과 생략
      const r2 = k(5.4, 5.9)
      who('동생', 250, r2)
      const w2 = chip(a, 100, 250, '“응, 닫을게.”', { alpha: r2 })
      a.text('← ‘창문을’은 빼고 말해도 통해요', 100 + w2 + 16, 250, { size: 22, weight: 800, color: c.amber, alpha: k(8.6, 9.1) })
      // 3: 가리키는 말
      const r3 = k(7.6, 8.1)
      who('언니', 355, r3)
      const s3 = '“그 책은 다 읽었으면 돌려줘.”'
      const w3 = chip(a, 100, 355, s3, { alpha: r3 })
      const o26 = { size: 26, weight: 800 }
      const qx = 100 + 14 + a.width('“', o26)
      const bw = a.width('그 책', o26)
      const ul = k(8, 8.4)
      a.line(qx, 372, qx + bw * ul, 372, { color: c.red, width: 4, alpha: ul > 0.01 ? 1 : 0 })
      const e3 = k(8.2, 8.8)
      arr(a, 100 + w3 + 8, 355, 530, 355, { color: c.red, width: 3, p: e3 })
      card(a, 540, 317, 220, 76, '어제 빌려준 책', '둘 다 아는 내용', { alpha: k(8.6, 9.1), size: 24, color: c.red, stroke: c.red })
      segs(
        a,
        [
          ['말의 뜻', null],
          [' = 말 + ', c.sub],
          ['상황 맥락', c.kor],
          [' + ', c.sub],
          ['함께 아는 내용', c.amber],
        ],
        400,
        450,
        { size: 24, alpha: k(9.5, 10) },
      )
    },
  }

  S['km-persuade'] = {
    len: 11,
    steps: [
      [0, '<b>이성적</b> 설득: 통계 · 사실 · 논리로 설득해요.'],
      [3.5, '<b>감성적</b> 설득: 듣는 사람의 감정을 움직여요.'],
      [7, '<b>인성적</b> 설득: 말하는 사람이 믿을 만하다는 것을 내세워요.'],
    ],
    draw(a) {
      const { c, k } = a
      chipC(a, 400, 48, '연설 주제(예시): 자전거 탈 때 헬멧 쓰기', { size: 24, alpha: k(0, 0.5), stroke: c.kor, color: c.kor })
      const rows = [
        [145, '“연구 결과, 헬멧은 머리 부상을 줄여요.”', '이성적', '통계 · 사실 · 논리', c.eng, 0.6],
        [260, '“병원에서 애태우는 가족을 생각해 보세요.”', '감성적', '듣는 이의 감정', c.red, 3.7],
        [375, '“저는 10년째 응급실 의사로 일해요.”', '인성적', '말하는 이의 믿음직함', c.green, 7.2],
      ]
      rows.forEach(([y, s, t1, t2, col, t0]) => {
        const al = k(t0, t0 + 0.5)
        if (al > 0.001) {
          a.box(30, y - 38, 440, 76, { fill: c.paper2, r: 12, alpha: al })
          a.box(30, y - 38, 440, 76, { stroke: c.rule, width: 2, r: 12, alpha: al })
          a.text(s, 250, y, { size: 22, weight: 800, align: 'center', alpha: al })
        }
        arr(a, 478, y, 517, y, { color: col, width: 3, p: k(t0 + 0.6, t0 + 1) })
        card(a, 525, y - 38, 240, 76, t1, t2, { alpha: k(t0 + 0.9, t0 + 1.3), color: col, stroke: col, hi: col })
      })
      a.text('놀라운 숫자라도 근거가 통계면 이성적 설득', 400, 455, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.amber,
        alpha: k(9.4, 9.9),
      })
    },
  }

  S['km-sijo'] = {
    len: 11,
    steps: [
      [0, '시조는 <b>초장 · 중장 · 종장</b> 3장으로 되어 있어요.'],
      [3.5, '한 장은 <b>4음보</b>, 두 음보가 1구라서 <b>3장 6구</b>예요.'],
      [7.5, '<b>종장의 첫 음보는 3글자</b>로 정해져 있어요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('양사언, 「태산이 높다 하되」', 760, 36, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k(0, 0.5) })
      const rows = [
        ['초장', 135, ['태산이', '높다 하되', '하늘 아래', '뫼이로다'], [3, 4, 4, 4]],
        ['중장', 235, ['오르고', '또 오르면', '못 오를 리', '없건마는'], [3, 4, 4, 4]],
        ['종장', 335, ['사람이', '제 아니 오르고', '뫼만 높다', '하더라'], [3, 6, 4, 3]],
      ]
      const X = [118, 280, 442, 604]
      const CW = 152
      const ft = k(3.6, 4.2)
      // 구 나눔
      a.line(437, 100, 437, 395, { color: c.amber, width: 2, dash: [6, 6], alpha: ft })
      a.text('1구', (X[0] + X[1] + CW) / 2, 84, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: ft })
      a.text('2구', (X[2] + X[3] + CW) / 2, 84, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: ft })
      rows.forEach(([nm, y, cells, ns], r) => {
        const al = k(0.4 + r * 0.9, 0.9 + r * 0.9)
        a.text(nm, 40, y, { size: 24, weight: 900, color: c.kor, alpha: al })
        cells.forEach((s, i) => {
          const first = r === 2 && i === 0
          const hot = first ? k(7.6, 8.1) : 0
          chip(a, X[i], y, s, {
            size: tw(a, s, 24) > CW - 24 ? 22 : 24,
            w: CW,
            h: 48,
            alpha: al,
            stroke: hot > 0.5 ? c.red : c.ink,
            bw: hot > 0.5 ? 3 : 2,
            hi: hot > 0.5 ? c.red : null,
            color: hot > 0.5 ? c.red : c.ink,
          })
          const na = k(4.4 + r * 0.4, 4.8 + r * 0.4)
          a.text(ns[i] + '글자', X[i] + CW / 2, y + 44, {
            size: 22,
            weight: 800,
            align: 'center',
            color: first && hot > 0.5 ? c.red : c.sub,
            alpha: na,
          })
        })
      })
      segs(
        a,
        [
          ['3장 6구 45자 안팎', c.kor],
          [' · 종장 첫 음보 ', null],
          ['3글자 고정', c.red],
        ],
        400,
        445,
        { size: 26, alpha: k(8.6, 9.1) },
      )
    },
  }

  // ───── 중3 영어
  S['em-causative'] = {
    len: 11,
    steps: [
      [0, '사역동사 <b>make · have · let</b> + 목적어 + <b>동사원형</b>'],
      [4, '지각동사 <b>see · hear · watch · feel</b> 뒤는 원형이나 <b>-ing</b>'],
      [8, '둘 다 목적어 뒤에 <b>to를 쓰지 않아요</b>.'],
    ],
    draw(a) {
      const { c, k } = a
      const A = ['My dad', 'made', 'me', 'wash', 'the dishes.']
      const tA = ['주어', '사역동사', '목적어', '동사원형', '']
      const cA = [null, c.eng, c.amber, c.green, null]
      const pa = rowXs(a, A, 28, 14)
      A.forEach((w, i) => {
        const al = k(0.2 + i * 0.4, 0.6 + i * 0.4)
        chip(a, pa[i][0], 100, w, { size: 28, hi: cA[i], alpha: al })
        if (tA[i]) a.text(tA[i], mid(pa[i]), 50, { size: 22, weight: 800, align: 'center', color: cA[i] || c.sub, alpha: k(2.2, 2.7) })
      })
      const B = ['I', 'saw', 'a cat', 'climb', 'the tree.']
      const tB = ['주어', '지각동사', '목적어', '원형 / -ing', '']
      const pb = rowXs(a, B, 28, 14)
      B.forEach((w, i) => {
        const al = k(4.2 + i * 0.4, 4.6 + i * 0.4)
        chip(a, pb[i][0], 265, w, { size: 28, hi: cA[i], alpha: al })
        if (tB[i]) a.text(tB[i], mid(pb[i]), 217, { size: 22, weight: 800, align: 'center', color: cA[i] || c.sub, alpha: k(6.2, 6.7) })
      })
      const ia = k(6.4, 6.9)
      a.text('또는', pb[3][0] - 12, 325, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: ia })
      chip(a, pb[3][0], 325, 'climbing', { size: 28, hi: c.green, alpha: ia })
      // to 금지
      const na = k(8.2, 8.7)
      if (na > 0.001) {
        const p1 = segs(
          a,
          [
            ['made me ', c.sub],
            ['to', c.red],
            [' wash', c.sub],
            ['  ✕', c.red],
          ],
          400,
          160,
          { size: 24, alpha: na },
        )
        if (na > 0.5) a.strike(p1[1][0], 160, p1[1][1], k(8.6, 9))
        const xx = pb[3][0] + tw(a, 'climbing', 28) + 28 + 30
        const p2 = segs(
          a,
          [
            ['to', c.red],
            [' climb', c.sub],
            ['  ✕', c.red],
          ],
          0,
          325,
          { size: 24, alpha: na, left: xx },
        )
        if (na > 0.5) a.strike(p2[0][0], 325, p2[0][1], k(8.6, 9))
      }
      segs(
        a,
        [
          ['make · have · let', c.eng],
          [' + 목적어 + ', null],
          ['동사원형', c.green],
        ],
        400,
        400,
        { size: 26, alpha: k(9, 9.5) },
      )
      segs(
        a,
        [
          ['see · hear · watch · feel', c.eng],
          [' + 목적어 + ', null],
          ['원형 / -ing', c.green],
        ],
        400,
        452,
        { size: 26, alpha: k(9.4, 9.9) },
      )
    },
  }

  S['em-reladv'] = {
    len: 11,
    steps: [
      [0, '선행사 the house가 <b>장소</b>라서 <b>where</b>를 써요.'],
      [3.5, '때는 <b>when</b>, 이유는 <b>why</b>, 방법은 <b>how</b>예요.'],
      [7.5, '<b>the way how</b>는 안 돼요. 둘 중 하나만 써요.'],
    ],
    draw(a) {
      const { c, k } = a
      const s0 = k(0.2, 0.8)
      if (s0 > 0.001) {
        const p = segs(
          a,
          [
            ['This is ', null],
            ['the house', c.amber],
            [' ', null],
            ['where', c.eng],
            [' I was born.', null],
          ],
          400,
          82,
          { size: 30, alpha: s0 },
        )
        a.text('선행사', mid(p[1]), 40, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(1, 1.5) })
        a.text('관계부사', mid(p[3]), 40, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: k(1, 1.5) })
        const lp = k(1.6, 2.4)
        if (lp > 0.01) {
          a.poly(
            [
              [mid(p[3]), 104],
              [mid(p[3]), 126],
              [mid(p[1]), 126],
            ],
            { color: c.eng, width: 3, p: lp },
          )
          if (lp > 0.98) arr(a, mid(p[1]), 126, mid(p[1]), 106, { color: c.eng, width: 3 })
        }
        a.text('장소', (mid(p[1]) + mid(p[3])) / 2, 150, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: k(2.4, 2.9) })
      }
      const cells = [
        [40, 182, '장소 (the city) → where', c.amber, 2.6],
        [420, 182, '때 (the day) → when', c.green, 3.8],
        [40, 250, '이유 (the reason) → why', c.red, 4.6],
        [420, 250, '방법 (the way) → how', c.eng, 5.4],
      ]
      cells.forEach(([x, y, s, col, t0]) => card(a, x, y, 340, 54, s, null, { size: 24, color: col, stroke: col, alpha: k(t0, t0 + 0.5) }))
      const w1 = k(7.6, 8.1)
      if (w1 > 0.001) {
        const p = segs(
          a,
          [
            ['This is ', null],
            ['the way how', c.red],
            [' she cooks.', null],
            ['  ✕', c.red],
          ],
          400,
          350,
          { size: 28, alpha: w1 },
        )
        if (w1 > 0.5) a.strike(p[1][0], 350, p[1][1], k(8.1, 8.6))
      }
      segs(
        a,
        [
          ['the way', c.eng],
          [' she cooks ○', null],
          ['   또는   ', c.sub],
          ['how', c.eng],
          [' she cooks ○', null],
        ],
        400,
        425,
        { size: 28, alpha: k(8.8, 9.3) },
      )
    },
  }
})()

// ms2 중학 개념 장면 (중2 과학): 실험 기구 · 단면 · 경로 · 입자로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  const tw = (a, s, size = 24, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 24
    const pad = o.pad ?? 12
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 20
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  function chipC(a, cx, y, s, o = {}) {
    const size = o.size || 24
    const w = o.w || tw(a, s, size, o.weight || 800) + (o.pad ?? 12) * 2
    chip(a, cx - w / 2, y, s, { ...o, w })
    return w
  }
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 12) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 여러 색 조각을 이어 쓰기
  function segs(a, parts, x, y, o = {}) {
    const size = o.size || 24
    const weight = o.weight || 800
    if (o.center) x -= parts.reduce((p, [s]) => p + a.width(s, { size, weight }), 0) / 2
    parts.forEach(([s, col]) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      x += a.width(s, { size, weight })
    })
    return x
  }
  const rnd = (i, k = 0) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
    return v - Math.floor(v)
  }
  function ell(cx, cy, rx, ry, n = 48, a0 = 0, a1 = 2 * PI) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)])
    }
    return pts
  }
  function flame(a, x, y, s = 1, al = 1) {
    if (al <= 0.001) return
    a.fillPoly(
      [
        [x - 14 * s, y],
        [x, y - 34 * s],
        [x + 14 * s, y],
      ],
      a.c.red,
      0.85 * al,
    )
    a.fillPoly(
      [
        [x - 7 * s, y],
        [x, y - 18 * s],
        [x + 7 * s, y],
      ],
      a.c.amber,
      al,
    )
  }
  // 꺾은선 위 f(0~1) 지점
  function along(pts, f) {
    const L = []
    let tot = 0
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
      L.push(d)
      tot += d
    }
    let r = Math.max(0, Math.min(1, f)) * tot
    for (let i = 0; i < L.length; i++) {
      if (r <= L[i] || i === L.length - 1) {
        const u = L[i] ? Math.min(1, r / L[i]) : 0
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]
      }
      r -= L[i]
    }
    return pts[pts.length - 1]
  }
  // 점 + 글자 범례
  function leg(a, x, y, items, al = 1, size = 22) {
    if (al <= 0.001) return
    items.forEach(([s, col]) => {
      a.dot(x + 9, y, { r: 9, color: col, alpha: al })
      a.text(s, x + 24, y, { size, weight: 800, alpha: al })
      x += 24 + tw(a, s, size) + 22
    })
  }
  // 전하 표시 (+) (−)
  function charge(a, x, y, sign, col, al = 1, r = 14) {
    if (al <= 0.001) return
    a.ring(x, y, r, { color: col, width: 2, alpha: al })
    a.line(x - r * 0.55, y, x + r * 0.55, y, { color: col, width: 3, alpha: al })
    if (sign > 0) a.line(x, y - r * 0.55, x, y + r * 0.55, { color: col, width: 3, alpha: al })
  }
  // 세로 지그재그 저항
  function zigV(a, x, y0, y1, o = {}) {
    const pts = [[x, y0]]
    const n = 6
    for (let i = 0; i < n; i++) pts.push([x + (i % 2 ? -10 : 10), y0 + ((y1 - y0) * (i + 0.5)) / n])
    pts.push([x, y1])
    a.poly(pts, { color: o.color || a.c.ink, width: 3, alpha: o.alpha ?? 1 })
  }
  function zigH(a, x0, x1, y, o = {}) {
    const pts = [[x0, y]]
    const n = 6
    for (let i = 0; i < n; i++) pts.push([x0 + ((x1 - x0) * (i + 0.5)) / n, y + (i % 2 ? -10 : 10)])
    pts.push([x1, y])
    a.poly(pts, { color: o.color || a.c.ink, width: 3, alpha: o.alpha ?? 1 })
  }

  // ───── 물질의 특성
  S['ms2-density'] = {
    len: 11,
    steps: [
      [0, '질량과 부피를 재면 <b>밀도 = 질량 ÷ 부피</b>'],
      [3.5, '돌을 넣어 올라간 눈금 64 − 40 = 24 cm³가 돌의 부피'],
      [7, '섞이지 않으면 밀도가 작은 것은 위로, 큰 것은 아래로'],
    ],
    draw(a) {
      const { c, k } = a
      segs(
        a,
        [
          ['밀도', c.sci],
          [' = 질량 ÷ 부피', null],
        ],
        40,
        44,
        { size: 28, alpha: k(0, 0.6) },
      )
      // 눈금실린더: 0 mL → y 400, 1 mL = 3.5 px
      const X0 = 95
      const X1 = 165
      const yOf = (v) => 400 - v * 3.5
      const kc = k(0.3, 0.9)
      a.poly(
        [
          [X0, 110],
          [X0, 400],
          [X1, 400],
          [X1, 110],
        ],
        { color: c.ink, width: 3, alpha: kc },
      )
      a.line(X0 - 20, 402, X1 + 20, 402, { color: c.ink, width: 4, alpha: kc })
      ;[20, 40, 60, 80].forEach((v) => a.line(X0, yOf(v), X0 + 14, yOf(v), { color: c.sub, width: 2, alpha: kc }))
      const lv = 40 + 24 * k(4.3, 5.2)
      a.fillPoly(
        [
          [X0 + 2, yOf(lv)],
          [X1 - 2, yOf(lv)],
          [X1 - 2, 398],
          [X0 + 2, 398],
        ],
        c.math,
        0.28 * kc,
      )
      a.line(X0 + 2, yOf(lv), X1 - 2, yOf(lv), { color: c.math, width: 3, alpha: kc })
      a.text('40', X0 - 10, yOf(40), { size: 22, weight: 900, align: 'right', color: c.sub, alpha: kc })
      const k64 = k(5.2, 5.7)
      a.text('64', X0 - 10, yOf(64), { size: 22, weight: 900, align: 'right', color: c.math, alpha: k64 })
      a.text('mL', X0 - 10, 130, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: kc })
      // 돌
      const drop = k(3.6, 4.4)
      const sy = 88 + (372 - 88) * drop
      const ks = k(0.5, 1)
      if (ks > 0.001)
        a.fillPoly(
          [
            [118, sy - 14],
            [142, sy - 16],
            [150, sy + 2],
            [140, sy + 16],
            [116, sy + 14],
            [110, sy],
          ],
          c.sub,
          0.9 * ks,
        )
      a.text('질량 60 g', 200, 120, { size: 24, weight: 900, alpha: k(1, 1.5) })
      a.text('부피 24 cm³', 200, 180, { size: 24, weight: 900, color: c.math, alpha: k(5.4, 5.9) })
      a.text('밀도 = 60 ÷ 24', 200, 240, { size: 24, weight: 900, alpha: k(6, 6.5) })
      a.text('= 2.5 g/cm³', 200, 280, { size: 26, weight: 900, color: c.sci, alpha: k(6.4, 6.9) })
      // 층 나누기
      const kb = k(7, 7.6)
      if (kb > 0.001) {
        a.fillPoly(
          [
            [472, 180],
            [728, 180],
            [728, 280],
            [472, 280],
          ],
          c.sci,
          0.3 * kb,
        )
        a.fillPoly(
          [
            [472, 280],
            [728, 280],
            [728, 418],
            [472, 418],
          ],
          c.math,
          0.25 * kb,
        )
        a.line(472, 280, 728, 280, { color: c.sub, width: 2, alpha: kb })
        a.poly(
          [
            [470, 130],
            [470, 420],
            [730, 420],
            [730, 130],
          ],
          { color: c.ink, width: 3, alpha: kb },
        )
        a.text('식용유 0.92', 600, 232, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kb })
        a.text('물 1.0', 600, 320, { size: 22, weight: 900, align: 'center', color: c.math, alpha: kb })
        const kk = k(7.8, 8.4)
        a.box(570, 164, 60, 28, { fill: c.amber, r: 6, alpha: 0.75 * kk })
        a.text('코르크 약 0.2', 600, 108, { size: 22, weight: 900, align: 'center', alpha: kk })
        a.line(600, 122, 600, 160, { color: c.sub, width: 2, alpha: kk })
        const kr = k(8.6, 9.2)
        a.fillPoly(
          [
            [650, 392],
            [676, 390],
            [684, 404],
            [674, 416],
            [648, 416],
            [642, 404],
          ],
          c.sub,
          0.9 * kr,
        )
        a.text('돌 2.5', 560, 400, { size: 22, weight: 900, align: 'center', alpha: kr })
        a.text('(단위 g/cm³)', 600, 456, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kb })
      }
    },
  }

  S['ms2-solub'] = {
    len: 11,
    steps: [
      [0, '용해도: 물 100 g에 최대로 녹는 용질의 g 수'],
      [3.5, '80 °C → 40 °C로 식히면 150 − 60 = <b>90 g</b> 석출 (물 100 g)'],
      [7.5, '기체는 반대: <b>온도↓ · 압력↑</b>일수록 잘 녹아요'],
    ],
    draw(a) {
      const { c, k, t } = a
      const sx = (T) => 90 + (T / 100) * 330
      const sy = (v) => 400 - (v / 180) * 320
      const f = (T) => 0.015625 * T * T + 0.375 * T + 20
      const kg = k(0, 0.6)
      a.text('고체 Y의 용해도(g/물 100 g)', 90, 44, { size: 22, weight: 900, alpha: kg })
      a.line(90, 400, 420, 400, { color: c.ink, width: 3, alpha: kg })
      a.line(90, 400, 90, 70, { color: c.ink, width: 3, alpha: kg })
      ;[0, 40, 80].forEach((T) => a.text(String(T), sx(T), 422, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kg }))
      a.text('온도(°C)', 255, 456, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kg })
      const pts = []
      for (let T = 0; T <= 86; T += 2) pts.push([sx(T), sy(f(T))])
      a.poly(pts, { color: c.sci, width: 4, p: k(0.4, 2) })
      // 80 °C 포화 → 40 °C
      const k1 = k(1.8, 2.4)
      a.line(90, sy(150), sx(80), sy(150), { color: c.sub, width: 2, dash: [6, 6], alpha: k1 })
      a.text('150', 82, sy(150), { size: 22, weight: 900, align: 'right', alpha: k1 })
      a.dot(sx(80), sy(150), { r: 8, color: c.sci, alpha: k1 })
      const mv = k(3.8, 5.2)
      if (mv > 0.001) {
        const x = sx(80) + (sx(40) - sx(80)) * mv
        a.line(x, sy(150), sx(80), sy(150), { color: c.red, width: 3, alpha: 0.8 })
        a.dot(x, sy(150), { r: 8, color: c.red })
      }
      const k2 = k(5.2, 5.8)
      a.line(90, sy(60), sx(40), sy(60), { color: c.sub, width: 2, dash: [6, 6], alpha: k2 })
      a.text('60', 82, sy(60), { size: 22, weight: 900, align: 'right', alpha: k2 })
      a.dot(sx(40), sy(60), { r: 8, color: c.sci, alpha: k2 })
      if (k2 > 0.001) a.arrow(sx(40), sy(150) + 10, sx(40), sy(60) - 12, { color: c.red, width: 4, head: 12, p: k2 })
      a.text('90 g 석출', 212, 210, { size: 24, weight: 900, align: 'right', color: c.red, alpha: k(5.8, 6.3) })
      // 기체
      const kv = k(7.5, 8.1)
      if (kv > 0.001) {
        a.text('기체의 용해도', 640, 50, { size: 26, weight: 900, align: 'center', alpha: kv })
        ;[
          [570, '뚜껑 닫힘', '압력 높음', false],
          [710, '뚜껑 엶', '압력 낮음', true],
        ].forEach(([x, s1, s2, open]) => {
          a.poly(
            [
              [x - 35, 140],
              [x - 35, 350],
              [x + 35, 350],
              [x + 35, 140],
              [x + 15, 120],
              [x + 15, 100],
              [x - 15, 100],
              [x - 15, 120],
              [x - 35, 140],
            ],
            { color: c.ink, width: 3, alpha: kv },
          )
          a.fillPoly(
            [
              [x - 33, 170],
              [x + 33, 170],
              [x + 33, 348],
              [x - 33, 348],
            ],
            c.math,
            0.22 * kv,
          )
          if (!open) a.box(x - 18, 86, 36, 16, { fill: c.ink, r: 3, alpha: kv })
          else {
            for (let j = 0; j < 7; j++) {
              const ph = ((t - 7.5) * 0.6 + rnd(j, 2)) % 1
              a.ring(x - 22 + rnd(j, 1) * 44, 340 - ph * 165, 5, { color: c.math, width: 2, alpha: kv })
            }
          }
          a.text(s1, x, 378, { size: 22, weight: 900, align: 'center', alpha: kv })
          a.text(s2, x, 410, { size: 22, weight: 800, align: 'center', color: open ? c.red : c.green, alpha: kv })
        })
        a.text('온도 ↓, 압력 ↑일수록', 640, 438, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(8.4, 9) })
        a.text('기체가 잘 녹아요', 640, 466, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(8.4, 9) })
      }
    },
  }

  S['ms2-separate'] = {
    len: 12,
    steps: [
      [0, '<b>끓는점 차</b>: 끓는점이 낮은 에탄올이 먼저 나와 모여요'],
      [4, '<b>밀도 차</b>: 섞이지 않는 액체는 분별 깔때기로, 아래층부터'],
      [8, '<b>용해도 차</b>: 식히면 용해도가 크게 줄어든 물질이 석출'],
    ],
    draw(a) {
      const { c, k, t } = a
      // 1 증류
      const k1 = k(0, 0.6)
      chipC(a, 140, 46, '끓는점 차', { size: 22, hi: c.red, alpha: k1 })
      if (k1 > 0.001) {
        a.poly(ell(95, 240, 50, 50, 40), { color: c.ink, width: 3, alpha: k1 })
        a.fillPoly(ell(95, 252, 44, 34, 30, 0.2, PI - 0.2), c.math, 0.3 * k1)
        a.line(95, 190, 95, 160, { color: c.ink, width: 3, alpha: k1 })
        a.poly(
          [
            [95, 160],
            [215, 200],
            [215, 320],
          ],
          { color: c.ink, width: 3, alpha: k1 },
        )
        flame(a, 95, 330, 1, k1)
        a.text('물 + 에탄올', 95, 366, { size: 22, weight: 900, align: 'center', alpha: k1 })
        // 시험관
        a.poly(
          [
            [198, 320],
            [198, 400],
            [232, 400],
            [232, 320],
          ],
          { color: c.ink, width: 3, alpha: k1 },
        )
        const lv = 396 - 50 * a.lin(1.5, 3.8)
        if (t > 1.5)
          a.fillPoly(
            [
              [200, lv],
              [230, lv],
              [230, 398],
              [200, 398],
            ],
            c.sci,
            0.6,
          )
        if (t > 1) {
          for (let j = 0; j < 4; j++) {
            const ph = ((t - 1) * 0.5 + j / 4) % 1
            const p = along(
              [
                [95, 165],
                [215, 200],
                [215, 310],
              ],
              ph,
            )
            a.dot(p[0], p[1], { r: 5, color: c.sci, alpha: 0.9 })
          }
        }
        a.text('에탄올 먼저', 175, 430, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: k(2, 2.6) })
        a.text('(끓는점 약 78 °C)', 160, 462, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2.4, 3) })
      }
      // 2 분별 깔때기
      const k2 = k(4, 4.6)
      chipC(a, 395, 46, '밀도 차', { size: 22, hi: c.math, alpha: k2 })
      if (k2 > 0.001) {
        const xl = (y) => 335 + (y - 120) * (45 / 180)
        const xr = (y) => 455 - (y - 120) * (45 / 180)
        const d = k(5, 7.5)
        const yT = 150 + 30 * d
        const yI = 225 + 30 * d
        const yB = 300
        a.fillPoly(
          [
            [xl(yT), yT],
            [xr(yT), yT],
            [xr(yI), yI],
            [xl(yI), yI],
          ],
          c.sci,
          0.4 * k2,
        )
        a.fillPoly(
          [
            [xl(yI), yI],
            [xr(yI), yI],
            [xr(yB), yB],
            [xl(yB), yB],
          ],
          c.math,
          0.3 * k2,
        )
        a.poly(
          [
            [335, 120],
            [380, 300],
            [380, 340],
          ],
          { color: c.ink, width: 3, alpha: k2 },
        )
        a.poly(
          [
            [455, 120],
            [410, 300],
            [410, 340],
          ],
          { color: c.ink, width: 3, alpha: k2 },
        )
        a.line(335, 120, 455, 120, { color: c.ink, width: 2, alpha: k2 })
        a.box(372, 318, 46, 12, { fill: c.ink, r: 3, alpha: k2 })
        a.text('식용유', 324, (yT + yI) / 2, { size: 22, weight: 900, align: 'right', color: c.amber, alpha: k2 })
        a.text('물', 324, (yI + yB) / 2, { size: 22, weight: 900, align: 'right', color: c.math, alpha: k2 })
        // 받는 비커
        a.poly(
          [
            [345, 360],
            [345, 430],
            [445, 430],
            [445, 360],
          ],
          { color: c.ink, width: 3, alpha: k2 },
        )
        if (d > 0.001) {
          a.fillPoly(
            [
              [347, 428 - 30 * d],
              [443, 428 - 30 * d],
              [443, 428],
              [347, 428],
            ],
            c.math,
            0.3,
          )
          if (d < 0.99) a.line(395, 340, 395, 428 - 30 * d, { color: c.math, width: 3 })
        }
        a.text('아래층 물부터 받아요', 395, 462, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(5.5, 6) })
      }
      // 3 용해도 차
      const k3 = k(8, 8.6)
      chipC(a, 655, 46, '용해도 차', { size: 22, hi: c.green, alpha: k3 })
      if (k3 > 0.001) {
        a.poly(
          [
            [590, 170],
            [590, 330],
            [720, 330],
            [720, 170],
          ],
          { color: c.ink, width: 3, alpha: k3 },
        )
        a.fillPoly(
          [
            [592, 200],
            [718, 200],
            [718, 328],
            [592, 328],
          ],
          c.math,
          0.2 * k3,
        )
        const cool = k(8.6, 10)
        const T = Math.round(80 - 60 * cool)
        a.text(T + ' °C', 655, 140, { size: 24, weight: 900, align: 'center', color: cool > 0.5 ? c.math : c.red, alpha: k3 })
        const kx = k(9.4, 10.6)
        ;[
          [608, 318],
          [630, 314],
          [652, 319],
          [676, 315],
          [700, 318],
          [620, 300],
          [664, 302],
          [690, 302],
        ].forEach(([x, y], i) => {
          const al = kx * (i < 5 ? 1 : k(10, 10.8))
          if (al > 0.001)
            a.fillPoly(
              [
                [x - 8, y],
                [x, y - 9],
                [x + 8, y],
                [x, y + 9],
              ],
              c.green,
              0.9 * al,
            )
        })
        a.text('질산 칼륨 결정', 655, 370, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(10, 10.6) })
        a.text('염화 나트륨은', 655, 420, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(10.4, 11) })
        a.text('녹은 채 남아요', 655, 452, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(10.4, 11) })
      }
    },
  }

  // ───── 지권의 변화
  S['ms2-geosphere'] = {
    len: 11,
    steps: [
      [0, '지구계: 지권 · 수권 · 기권 · 생물권 · 외권'],
      [3.5, '지진파로 알아낸 속: 지각 → 맨틀 → 외핵 → 내핵'],
      [7, '<b>외핵만 액체</b>, 나머지는 고체로 추정해요'],
    ],
    draw(a) {
      const { c, k } = a
      const sp = ['지권', '수권', '기권', '생물권', '외권']
      const cols = [c.amber, c.math, c.sub, c.green, c.ink]
      const xs = rowXs(a, sp, 22, 16, 400, 14)
      sp.forEach((s, i) => chip(a, xs[i][0], 48, s, { size: 22, pad: 14, hi: cols[i], alpha: k(0.3 + i * 0.4, 0.7 + i * 0.4) }))
      const X = 220
      const Y = 290
      const kc = k(3.5, 4.1)
      if (kc > 0.001) {
        a.fillPoly(ell(X, Y, 166, 166, 64), c.amber, 0.25 * kc)
        a.poly(ell(X, Y, 168, 168, 64), { color: c.ink, width: 6, alpha: kc })
        a.fillPoly(ell(X, Y, 92, 92, 48), c.sci, 0.55 * kc)
        a.fillPoly(ell(X, Y, 36, 36, 32), c.red, 0.75 * kc)
        a.poly(ell(X, Y, 92, 92, 48), { color: c.ink, width: 2, alpha: kc })
      }
      const L = [
        ['지각', [X + 168 * Math.cos(-0.55), Y + 168 * Math.sin(-0.55)], 150, '고체'],
        ['맨틀', [X + 130 * Math.cos(-0.15), Y + 130 * Math.sin(-0.15)], 225, '고체'],
        ['외핵', [X + 66 * Math.cos(0.25), Y + 66 * Math.sin(0.25)], 300, '액체'],
        ['내핵', [X + 12, Y + 10], 375, '고체'],
      ]
      L.forEach(([nm, p, ly, st], i) => {
        const al = k(4 + i * 0.6, 4.5 + i * 0.6)
        if (al <= 0.001) return
        a.dot(p[0], p[1], { r: 5, color: c.ink, alpha: al })
        a.line(p[0], p[1], 470, ly, { color: c.sub, width: 2, alpha: al })
        a.text(nm, 480, ly, { size: 26, weight: 900, alpha: al })
        const ks = k(7.3 + i * 0.3, 7.8 + i * 0.3)
        if (ks > 0.001) {
          if (st === '액체') chip(a, 580, ly, st, { size: 24, hi: c.red, stroke: c.red, color: c.red, alpha: ks })
          else a.text(st, 592, ly, { size: 24, weight: 800, color: c.sub, alpha: ks })
        }
      })
      a.text('겉', 720, 118, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(4, 4.5) })
      a.arrow(720, 140, 720, 400, { color: c.sub, width: 2, head: 9, alpha: k(4, 4.5) })
      a.text('속', 720, 424, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(4, 4.5) })
    },
  }

  S['ms2-rock'] = {
    len: 12,
    steps: [
      [0, '마그마가 식으면 <b>화성암</b>: 빨리 식으면 결정이 작고, 천천히면 커요'],
      [4, '풍화된 퇴적물이 쌓여 굳으면 <b>퇴적암</b>(층리 · 화석)'],
      [8, '열과 압력을 받으면 <b>변성암</b>(엽리), 녹으면 다시 마그마'],
    ],
    draw(a) {
      const { c, k } = a
      const W = 180
      const H = 96
      const box = (cx, cy, s, col, al) => {
        if (al <= 0.001) return
        a.box(cx - W / 2, cy - H / 2, W, H, { fill: c.paper2, r: 12, alpha: al })
        a.box(cx - W / 2, cy - H / 2, W, H, { fill: col, r: 12, alpha: 0.18 * al })
        a.box(cx - W / 2, cy - H / 2, W, H, { stroke: c.ink, width: 2, r: 12, alpha: al })
        a.text(s, cx, cy - 24, { size: 24, weight: 900, align: 'center', alpha: al })
      }
      // 마그마
      const km = k(0, 0.5)
      box(150, 380, '마그마', c.red, km)
      if (km > 0.001)
        a.fillPoly(
          [
            [90, 412],
            [210, 412],
            [190, 396],
            [150, 404],
            [110, 394],
          ],
          c.red,
          0.7 * km,
        )
      // 화성암
      const ki = k(0.8, 1.4)
      a.arrow(150, 326, 150, 244, { color: c.red, width: 3, head: 11, alpha: ki })
      a.text('식음', 162, 285, { size: 22, weight: 900, color: c.red, alpha: ki })
      box(150, 190, '화성암', c.sub, ki)
      if (ki > 0.001) {
        ;[
          [90, 205, 4],
          [104, 214, 3],
          [118, 203, 4],
          [132, 213, 3],
        ].forEach(([x, y, r]) => a.dot(x, y, { r, color: c.ink, alpha: ki }))
        ;[
          [172, 210, 9],
          [200, 207, 8],
        ].forEach(([x, y, r]) =>
          a.fillPoly(
            [
              [x - r, y],
              [x, y - r],
              [x + r, y],
              [x, y + r],
            ],
            c.ink,
            0.85 * ki,
          ),
        )
      }
      const kd = k(1.6, 2.2)
      a.text('빨리 식음 → 결정 작음', 400, 205, { size: 22, weight: 800, align: 'center', alpha: kd })
      a.text('천천히 식음 → 결정 큼', 400, 240, { size: 22, weight: 800, align: 'center', alpha: k(2.2, 2.8) })
      // 퇴적물 · 퇴적암
      const ks = k(4, 4.6)
      a.arrow(210, 142, 318, 82, { color: c.amber, width: 3, head: 11, alpha: ks })
      a.text('풍화 · 침식', 205, 100, { size: 22, weight: 900, align: 'right', color: c.amber, alpha: ks })
      if (ks > 0.001) {
        a.box(320, 46, 160, 50, { fill: c.paper2, r: 10, alpha: ks })
        a.box(320, 46, 160, 50, { stroke: c.ink, width: 2, r: 10, alpha: ks })
        a.text('퇴적물', 400, 71, { size: 24, weight: 900, align: 'center', alpha: ks })
      }
      const kt = k(5, 5.6)
      a.arrow(482, 82, 590, 142, { color: c.amber, width: 3, head: 11, alpha: kt })
      a.text('쌓여 굳음', 596, 100, { size: 22, weight: 900, color: c.amber, alpha: kt })
      box(650, 190, '퇴적암', c.amber, kt)
      if (kt > 0.001) [198, 212, 226].forEach((y) => a.line(574, y, 726, y, { color: c.amber, width: 3, alpha: kt }))
      a.text('퇴적암: 층리 · 화석', 400, 295, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(5.8, 6.4) })
      // 변성암
      const kv = k(8, 8.6)
      a.arrow(650, 244, 650, 326, { color: c.math, width: 3, head: 11, alpha: kv })
      a.text('열 · 압력', 662, 285, { size: 22, weight: 900, color: c.math, alpha: kv })
      box(650, 380, '변성암', c.math, kv)
      if (kv > 0.001)
        [388, 402, 416].forEach((y) => {
          const pts = []
          for (let x = 574; x <= 726; x += 8) pts.push([x, y + 4 * Math.sin((x - 574) / 12)])
          a.poly(pts, { color: c.math, width: 3, alpha: kv })
        })
      a.text('변성암: 엽리', 400, 330, { size: 22, weight: 800, align: 'center', color: c.math, alpha: k(8.6, 9.2) })
      const kr = k(9.4, 10)
      a.arrow(558, 380, 242, 380, { color: c.red, width: 3, head: 11, alpha: kr })
      a.text('녹음', 400, 410, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kr })
    },
  }

  S['ms2-plate'] = {
    len: 12,
    steps: [
      [0, '옛날엔 대륙이 하나(<b>판게아</b>)였다가 갈라져 움직였어요'],
      [4, '해안선 · 같은 화석 · 빙하 흔적 · 산맥이 증거예요'],
      [8, '오늘날: 대륙은 <b>판</b>에 실려 이동, 판의 경계에 화산 · 지진'],
    ],
    draw(a) {
      const { c, k } = a
      // 두 대륙이 함께 쓰는 해안선
      const coast = [
        [0, 0],
        [18, 30],
        [34, 62],
        [30, 96],
        [12, 130],
        [0, 168],
        [-14, 206],
        [-26, 236],
      ]
      const s = 110 * k(1, 3.5)
      const Y0 = 62
      const sa = [[-150, -2], [-60, -8], ...coast, [-60, 230], [-100, 180], [-140, 100], [-160, 40]].map(([x, y]) => [400 - s + x, Y0 + y])
      const af = [...coast, [-26, 236], [60, 210], [140, 120], [160, 40], [120, -2], [40, -6]].map(([x, y]) => [400 + s + x, Y0 + y])
      const k0 = k(0, 0.6)
      a.fillPoly(sa, c.green, 0.35 * k0)
      a.poly([...sa, sa[0]], { color: c.green, width: 3, alpha: k0 })
      a.fillPoly(af, c.amber, 0.35 * k0)
      a.poly([...af, af[0]], { color: c.amber, width: 3, alpha: k0 })
      a.text('남아메리카', 342 - s, Y0 + 80, { size: 22, weight: 900, align: 'center', alpha: k0 })
      a.text('아프리카', 491 + s, Y0 + 80, { size: 22, weight: 900, align: 'center', alpha: k0 })
      a.text('판게아', 400, 34, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: k0 * (1 - k(1, 1.6)) })
      // 같은 화석 · 해안선
      const kf = k(4.2, 4.8)
      if (kf > 0.001) {
        ;[
          [20, 50],
          [8, 140],
        ].forEach(([dx, dy]) => {
          const yy = Y0 + dy
          a.dot(400 - s + dx - 30, yy, { r: 8, color: c.red, alpha: kf })
          a.dot(400 + s + dx + 30, yy, { r: 8, color: c.red, alpha: kf })
          a.line(400 - s + dx - 20, yy, 400 + s + dx + 20, yy, { color: c.red, width: 2, dash: [6, 6], alpha: kf })
        })
        a.text('같은 화석', 418, Y0 + 95, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kf })
      }
      const ev = ['해안선', '같은 화석', '빙하 흔적', '산맥']
      const xs = rowXs(a, ev, 22, 14, 400, 12)
      ev.forEach((e, i) => chip(a, xs[i][0], 335, e, { size: 22, hi: c.green, alpha: k(4.6 + i * 0.4, 5 + i * 0.4) }))
      // 판
      const kp = k(8, 8.6)
      if (kp > 0.001) {
        a.box(60, 396, 330, 30, { fill: c.green, r: 4, alpha: 0.3 * kp })
        a.box(410, 396, 330, 30, { fill: c.amber, r: 4, alpha: 0.3 * kp })
        a.box(60, 396, 330, 30, { stroke: c.ink, width: 2, r: 4, alpha: kp })
        a.box(410, 396, 330, 30, { stroke: c.ink, width: 2, r: 4, alpha: kp })
        a.text('판', 225, 411, { size: 22, weight: 900, align: 'center', alpha: kp })
        a.text('판', 575, 411, { size: 22, weight: 900, align: 'center', alpha: kp })
        a.arrow(150, 411, 90, 411, { color: c.ink, width: 3, head: 10, alpha: kp })
        a.arrow(650, 411, 710, 411, { color: c.ink, width: 3, head: 10, alpha: kp })
        const kq = k(8.8, 9.4)
        a.fillPoly(
          [
            [384, 396],
            [400, 370],
            [416, 396],
          ],
          c.red,
          0.85 * kq,
        )
        a.poly(
          [
            [340, 382],
            [348, 372],
            [356, 390],
            [364, 376],
          ],
          { color: c.red, width: 3, alpha: kq },
        )
        a.poly(
          [
            [436, 376],
            [444, 390],
            [452, 372],
            [460, 382],
          ],
          { color: c.red, width: 3, alpha: kq },
        )
        a.text('판의 경계: 화산 · 지진', 400, 458, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kq })
      }
    },
  }

  // ───── 빛과 파동
  S['ms2-light'] = {
    len: 11,
    steps: [
      [0, '광원의 빛이 물체에 반사되어 눈에 들어오면 보여요'],
      [3.5, '반사 법칙: <b>입사각 = 반사각</b>'],
      [7, '평면거울의 상: 크기가 같고, 거울 뒤 <b>같은 거리</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const k0 = k(0, 0.5)
      // 광원 → 물체 → 눈
      a.dot(90, 74, { r: 20, color: c.sci, alpha: k0 })
      ;[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => {
        const an = (i * PI) / 4
        a.line(90 + 26 * Math.cos(an), 74 + 26 * Math.sin(an), 90 + 36 * Math.cos(an), 74 + 36 * Math.sin(an), {
          color: c.sci,
          width: 3,
          alpha: k0,
        })
      })
      a.text('광원', 90, 128, { size: 22, weight: 900, align: 'center', alpha: k0 })
      a.dot(400, 78, { r: 22, color: c.red, alpha: 0.85 * k0 })
      a.text('물체', 400, 128, { size: 22, weight: 900, align: 'center', alpha: k0 })
      a.poly(ell(700, 78, 30, 16, 30), { color: c.ink, width: 3, alpha: k0 })
      a.dot(700, 78, { r: 8, color: c.ink, alpha: k0 })
      a.text('눈', 700, 128, { size: 22, weight: 900, align: 'center', alpha: k0 })
      a.arrow(140, 76, 364, 76, { color: c.sci, width: 3, head: 11, p: k(0.6, 1.6) })
      a.arrow(436, 78, 656, 78, { color: c.red, width: 3, head: 11, p: k(1.6, 2.6) })
      a.text('반사', 546, 54, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(2, 2.5) })
      // 반사 법칙
      const kr = k(3.5, 4.1)
      if (kr > 0.001) {
        a.line(50, 420, 370, 420, { color: c.ink, width: 4, alpha: kr })
        for (let x = 60; x <= 360; x += 20) a.line(x, 424, x - 10, 438, { color: c.sub, width: 2, alpha: kr })
        a.line(210, 420, 210, 200, { color: c.sub, width: 2, dash: [7, 6], alpha: kr })
        a.text('법선', 210, 184, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kr })
        a.arrow(70, 240, 210, 420, { color: c.sci, width: 4, head: 12, p: k(3.8, 4.6) })
        a.arrow(210, 420, 350, 240, { color: c.red, width: 4, head: 12, p: k(4.6, 5.4) })
        const ka = k(5.4, 6)
        const R = 64
        const a0 = -PI / 2
        const th = Math.atan2(140, 180)
        const arcL = []
        const arcR = []
        for (let i = 0; i <= 12; i++) {
          arcL.push([210 + R * Math.cos(a0 - (th * i) / 12), 420 + R * Math.sin(a0 - (th * i) / 12)])
          arcR.push([210 + R * Math.cos(a0 + (th * i) / 12), 420 + R * Math.sin(a0 + (th * i) / 12)])
        }
        a.poly(arcL, { color: c.sci, width: 3, alpha: ka })
        a.poly(arcR, { color: c.red, width: 3, alpha: ka })
        a.text('입사각', 128, 330, { size: 22, weight: 900, align: 'right', color: c.amber, alpha: ka })
        a.text('반사각', 292, 330, { size: 22, weight: 900, color: c.red, alpha: ka })
      }
      // 평면거울의 상
      const km = k(7, 7.6)
      if (km > 0.001) {
        a.line(600, 190, 600, 410, { color: c.ink, width: 5, alpha: km })
        a.text('거울', 600, 172, { size: 22, weight: 900, align: 'center', alpha: km })
        const person = (x, al, dash) => {
          a.ring(x, 262, 14, { color: c.ink, width: 3, alpha: al })
          a.line(x, 276, x, 340, { color: c.ink, width: 3, alpha: al, dash })
          a.line(x - 22, 300, x + 22, 300, { color: c.ink, width: 3, alpha: al, dash })
          a.line(x, 340, x - 16, 380, { color: c.ink, width: 3, alpha: al, dash })
          a.line(x, 340, x + 16, 380, { color: c.ink, width: 3, alpha: al, dash })
        }
        person(480, km)
        const ki = k(7.8, 8.4)
        person(720, 0.55 * ki, [6, 5])
        a.text('물체', 480, 222, { size: 22, weight: 900, align: 'center', alpha: km })
        a.text('상', 720, 222, { size: 22, weight: 900, align: 'center', color: c.math, alpha: ki })
        const kd = k(8.6, 9.2)
        a.arrow(540, 412, 482, 412, { color: c.math, width: 2, head: 8, alpha: kd })
        a.arrow(540, 412, 598, 412, { color: c.math, width: 2, head: 8, alpha: kd })
        a.arrow(660, 412, 602, 412, { color: c.math, width: 2, head: 8, alpha: kd })
        a.arrow(660, 412, 718, 412, { color: c.math, width: 2, head: 8, alpha: kd })
        a.text('2 m', 540, 446, { size: 22, weight: 900, align: 'center', color: c.math, alpha: kd })
        a.text('2 m', 660, 446, { size: 22, weight: 900, align: 'center', color: c.math, alpha: kd })
      }
    },
  }

  S['ms2-color'] = {
    len: 11,
    steps: [
      [0, '빛의 삼원색: <b>빨강 · 초록 · 파랑</b>'],
      [3.5, '겹치면 노랑 · 자홍 · 청록, 셋 다 겹치면 <b>흰색</b>'],
      [7, '물체는 반사하는 빛의 색으로 보여요. 반사할 빛이 없으면 검정'],
    ],
    draw(a) {
      const { c, k } = a
      const C3 = [
        [190, 190, c.red, '빨강', 130, 150],
        [270, 190, c.green, '초록', 330, 150],
        [230, 260, c.math, '파랑', 230, 330],
      ]
      C3.forEach(([x, y, col, nm, lx, ly], i) => {
        const al = k(0.3 + i * 0.6, 0.8 + i * 0.6)
        if (al <= 0.001) return
        a.fillPoly(ell(x, y, 90, 90, 60), col, 0.18 * al)
        a.poly(ell(x, y, 90, 90, 60), { color: col, width: 4, alpha: al })
        a.text(nm, lx, ly, { size: 24, weight: 900, align: 'center', color: col, alpha: al })
      })
      const kj = k(3.5, 4.1)
      a.text('노랑', 230, 136, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kj })
      a.text('자홍', 166, 256, { size: 22, weight: 900, align: 'center', color: c.marker, alpha: k(3.9, 4.5) })
      a.text('청록', 294, 256, { size: 22, weight: 900, align: 'center', color: c.eng, alpha: k(4.3, 4.9) })
      const kw = k(5, 5.6)
      if (kw > 0.001) {
        a.box(204, 198, 52, 30, { fill: c.paper2, r: 6, alpha: kw })
        a.text('흰색', 230, 213, { size: 22, weight: 900, align: 'center', alpha: kw })
      }
      a.text('빛은 합칠수록 밝아져요', 230, 400, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(5.6, 6.2) })
      // 물체의 색
      const ko = k(0.5, 1)
      const red = k(7.4, 8.4)
      chipC(a, 610, 52, red > 0.5 ? '빨간빛만 비추면' : '흰빛 아래', { size: 22, hi: red > 0.5 ? c.red : null, alpha: ko })
      if (red > 0.001) {
        a.fillPoly(
          [
            [610, 78],
            [470, 250],
            [750, 250],
          ],
          c.red,
          0.08 * red,
        )
      }
      // 사과
      a.dot(500, 250, { r: 32, color: c.red, alpha: 0.85 * ko })
      // 바나나: 흰빛에서 노랑, 빨간빛에서 빨강
      const ban = ell(610, 225, 50, 40, 30, 0.5, PI - 0.5).concat(ell(610, 205, 44, 34, 30, PI - 0.6, 0.6))
      a.fillPoly(ban, c.sci, 0.9 * ko * (1 - red))
      a.fillPoly(ban, c.red, 0.85 * ko * red)
      // 잎: 초록 → 검정
      const leaf = ell(720, 250, 34, 20, 30)
      a.fillPoly(leaf, c.green, 0.9 * ko * (1 - red))
      a.fillPoly(leaf, c.ink, 0.9 * ko * red)
      a.text('사과', 500, 310, { size: 22, weight: 900, align: 'center', alpha: ko })
      a.text('바나나', 610, 310, { size: 22, weight: 900, align: 'center', alpha: ko })
      a.text('잎', 720, 310, { size: 22, weight: 900, align: 'center', alpha: ko })
      const kr = k(8.4, 9)
      a.text('빨강', 500, 350, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kr })
      a.text('빨강', 610, 350, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kr })
      a.text('검정', 720, 350, { size: 22, weight: 900, align: 'center', alpha: kr })
      a.text('물체의 색 = 반사하는 빛의 색', 610, 410, { size: 22, weight: 900, align: 'center', alpha: k(9, 9.6) })
      a.text('잎은 빨간빛을 반사하지 못해요', 610, 446, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9.4, 10) })
    },
  }

  S['ms2-wave'] = {
    len: 12,
    steps: [
      [0, '진동이 퍼져 나가요. 매질(빨간 점)은 제자리에서 오르내려요'],
      [4, '<b>진폭</b>: 중심 ~ 마루(또는 골), <b>파장</b>: 마루 ~ 마루'],
      [8, '진폭이 크면 큰 소리, 진동수가 크면 높은 소리'],
    ],
    draw(a) {
      const { c, k, t } = a
      const ph = 2 * PI * 0.5 * Math.min(t, 4)
      const lam = 240
      const yw = (x) => 175 - 60 * Math.sin((2 * PI * (x - 60)) / lam - ph)
      const k0 = k(0, 0.5)
      a.line(60, 175, 740, 175, { color: c.rule, width: 2, dash: [6, 6], alpha: k0 })
      const pts = []
      for (let x = 60; x <= 740; x += 4) pts.push([x, yw(x)])
      a.poly(pts, { color: c.math, width: 4, alpha: k0 })
      a.line(300, 100, 300, 250, { color: c.red, width: 2, dash: [4, 6], alpha: 0.6 * k0 })
      a.dot(300, yw(300), { r: 10, color: c.red, alpha: k0 })
      a.arrow(620, 270, 720, 270, { color: c.sub, width: 2, head: 9, alpha: k0 * (1 - k(4, 4.4)) })
      a.text('파동이 나아가는 방향', 610, 270, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k0 * (1 - k(4, 4.4)) })
      // 진폭 · 파장
      const ka = k(4.3, 4.9)
      a.arrow(480, 175, 480, 231, { color: c.red, width: 3, head: 9, alpha: ka })
      a.text('진폭', 480, 145, { size: 24, weight: 900, align: 'center', color: c.red, alpha: ka })
      const kl = k(5.2, 5.8)
      a.arrow(240, 92, 122, 92, { color: c.green, width: 3, head: 9, alpha: kl })
      a.arrow(240, 92, 358, 92, { color: c.green, width: 3, head: 9, alpha: kl })
      a.text('파장', 240, 62, { size: 24, weight: 900, align: 'center', color: c.green, alpha: kl })
      a.text('마루', 600, 92, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(4.6, 5.2) })
      a.text('골', 480, 260, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(4.6, 5.2) })
      // 소리 비교
      const panels = [
        [145, 25, 100, '기준'],
        [390, 50, 100, '진폭↑ 큰 소리'],
        [635, 25, 50, '진동수↑ 높은 소리'],
      ]
      panels.forEach(([cx, A, L, s], i) => {
        const al = k(8 + i * 0.6, 8.5 + i * 0.6)
        if (al <= 0.001) return
        const p = []
        for (let x = cx - 100; x <= cx + 100; x += 3) p.push([x, 380 - A * Math.sin((2 * PI * (x - cx + 100)) / L)])
        a.line(cx - 100, 380, cx + 100, 380, { color: c.rule, width: 1, alpha: al })
        a.poly(p, { color: i === 0 ? c.sub : i === 1 ? c.red : c.green, width: 3, alpha: al })
        a.text(s, cx, 458, { size: 22, weight: 900, align: 'center', color: i === 0 ? c.sub : i === 1 ? c.red : c.green, alpha: al })
      })
    },
  }

  // ───── 물질의 구성
  S['ms2-element'] = {
    len: 12,
    steps: [
      [0, '원자: (+)원자핵과 (−)전자, 양성자 수 = 전자 수'],
      [4, '원자 번호 = 양성자 수, 번호 순으로 늘어놓은 표가 <b>주기율표</b>'],
      [8, '세로줄 <b>족</b>은 성질이 비슷: 1족 금속 · 18족 거의 반응 안 함'],
    ],
    draw(a) {
      const { c, k, t } = a
      const k0 = k(0, 0.5)
      a.poly(ell(150, 130, 70, 70, 60), { color: c.sub, width: 2, alpha: k0 })
      a.dot(150, 130, { r: 30, color: c.red, alpha: 0.85 * k0 })
      a.text('+3', 150, 130, { size: 24, weight: 900, align: 'center', color: c.paper2, alpha: k0 })
      for (let i = 0; i < 3; i++) {
        const an = t * 0.9 + (i * 2 * PI) / 3
        const x = 150 + 70 * Math.cos(an)
        const y = 130 + 70 * Math.sin(an)
        a.dot(x, y, { r: 11, color: c.math, alpha: k0 })
        a.line(x - 5, y, x + 5, y, { color: c.paper2, width: 3, alpha: k0 })
      }
      a.text('리튬 원자 (원자 번호 3)', 260, 85, { size: 24, weight: 900, alpha: k(0.5, 1) })
      segs(
        a,
        [
          ['원자핵 +3', c.red],
          ['  ·  ', c.sub],
          ['전자 −3', c.math],
        ],
        260,
        128,
        { size: 24, alpha: k(1, 1.6) },
      )
      a.text('합치면 0 → 전기적으로 중성', 260, 170, { size: 24, weight: 900, alpha: k(1.8, 2.4) })
      // 주기율표
      const X0 = 90
      const CW = 38
      const Y0 = 258
      const RH = 44
      const has = (r, col) => (r === 0 ? col === 0 || col === 17 : r < 3 ? col < 2 || col > 11 : true)
      const sym = { '0,0': 'H', '0,17': 'He', '1,0': 'Li', '1,17': 'Ne', '2,0': 'Na', '2,17': 'Ar', '3,0': 'K', '3,17': 'Kr' }
      const kt = k(4, 4.6)
      const kg = k(8, 8.6)
      if (kt > 0.001) {
        for (let r = 0; r < 4; r++) {
          a.text(r + 1 + '주기', X0 - 6, Y0 + r * RH + RH / 2, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: kt })
          for (let col = 0; col < 18; col++) {
            if (!has(r, col)) continue
            const x = X0 + col * CW
            const y = Y0 + r * RH
            const al = kt * k(4 + (r * 18 + col) * 0.02, 4.4 + (r * 18 + col) * 0.02)
            if (col === 0 && r > 0) a.box(x + 1, y + 1, CW - 2, RH - 2, { fill: c.amber, r: 3, alpha: 0.45 * kg })
            if (col === 17) a.box(x + 1, y + 1, CW - 2, RH - 2, { fill: c.math, r: 3, alpha: 0.35 * kg })
            a.box(x + 1, y + 1, CW - 2, RH - 2, { stroke: c.rule, width: 2, r: 3, alpha: al })
            const s = sym[r + ',' + col]
            if (s) a.text(s, x + CW / 2, y + RH / 2, { size: 22, weight: 900, align: 'center', alpha: al })
          }
        }
        a.arrow(260, 236, 560, 236, { color: c.sub, width: 2, head: 9, alpha: kt })
        a.text('원자 번호 순서', 410, 212, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kt })
      }
      a.text('1족', X0 + CW / 2, 234, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kg })
      a.text('18족', X0 + 17 * CW + CW / 2, 234, { size: 22, weight: 900, align: 'center', color: c.math, alpha: kg })
      segs(
        a,
        [
          ['1족 금속', c.amber],
          [': 물과 반응해 수소 발생    ', null],
          ['18족', c.math],
          [': 거의 반응 안 함', null],
        ],
        400,
        460,
        { size: 22, center: true, alpha: k(8.6, 9.2) },
      )
    },
  }

  S['ms2-ion'] = {
    len: 12,
    steps: [
      [0, '화학식 H₂O: 수소 원자 2개 + 산소 원자 1개'],
      [4, '전자를 잃으면 <b>양이온</b>, 얻으면 <b>음이온</b>'],
      [8, '수용액 속 이온이 움직여서 전류가 흘러요'],
    ],
    draw(a) {
      const { c, k, t } = a
      const k0 = k(0, 0.6)
      a.dot(80, 132, { r: 20, color: c.math, alpha: 0.85 * k0 })
      a.dot(180, 132, { r: 20, color: c.math, alpha: 0.85 * k0 })
      a.dot(130, 100, { r: 32, color: c.red, alpha: 0.85 * k0 })
      a.text('O', 130, 100, { size: 24, weight: 900, align: 'center', color: c.paper2, alpha: k0 })
      a.text('H', 80, 132, { size: 22, weight: 900, align: 'center', color: c.paper2, alpha: k0 })
      a.text('H', 180, 132, { size: 22, weight: 900, align: 'center', color: c.paper2, alpha: k0 })
      a.text('H₂O', 240, 82, { size: 32, weight: 900, alpha: k(0.6, 1.2) })
      segs(
        a,
        [
          ['H', c.math],
          [' 2개 + ', null],
          ['O', c.red],
          [' 1개 = 물 분자', null],
        ],
        240,
        128,
        { size: 24, alpha: k(1.2, 1.8) },
      )
      a.text('H₂O₂는 개수가 달라서 다른 물질(과산화 수소)', 240, 170, { size: 22, weight: 800, color: c.sub, alpha: k(2.2, 2.8) })
      // 이온
      const ki = k(4, 4.6)
      if (ki > 0.001) {
        a.dot(110, 262, { r: 32, color: c.amber, alpha: 0.8 * ki })
        a.text('Na', 110, 262, { size: 24, weight: 900, align: 'center', alpha: ki })
        a.arrow(152, 262, 238, 262, { color: c.ink, width: 3, head: 10, alpha: ki })
        const e1 = k(4.6, 5.8)
        const ex = 134 + 66 * e1
        const ey = 238 - 22 * e1
        a.dot(ex, ey, { r: 9, color: c.math, alpha: ki })
        a.text('전자', ex + 14, ey - 4, { size: 22, weight: 800, color: c.math, alpha: ki })
        const kn = k(5.6, 6.2)
        a.dot(290, 262, { r: 30, color: c.amber, alpha: 0.8 * kn })
        a.text('Na⁺', 290, 262, { size: 24, weight: 900, align: 'center', alpha: kn })
        a.text('전자 잃음 → 양이온', 200, 320, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kn })
        a.dot(500, 262, { r: 32, color: c.green, alpha: 0.7 * ki })
        a.text('Cl', 500, 262, { size: 24, weight: 900, align: 'center', alpha: ki })
        a.arrow(542, 262, 628, 262, { color: c.ink, width: 3, head: 10, alpha: ki })
        const e2 = k(4.6, 5.8)
        if (e2 < 0.99) {
          a.dot(610 - 84 * e2, 215 + 25 * e2, { r: 9, color: c.math, alpha: ki })
          a.text('전자', 624 - 84 * e2, 199 + 25 * e2, { size: 22, weight: 800, color: c.math, alpha: ki })
        }
        const kc = k(5.6, 6.2)
        a.dot(680, 262, { r: 34, color: c.green, alpha: 0.7 * kc })
        a.text('Cl⁻', 680, 262, { size: 24, weight: 900, align: 'center', alpha: kc })
        a.text('전자 얻음 → 음이온', 590, 320, { size: 22, weight: 900, align: 'center', color: c.green, alpha: kc })
      }
      // 수용액
      const kb = k(8, 8.6)
      if (kb > 0.001) {
        a.poly(
          [
            [170, 370],
            [170, 470],
            [630, 470],
            [630, 370],
          ],
          { color: c.ink, width: 3, alpha: kb },
        )
        a.fillPoly(
          [
            [172, 382],
            [628, 382],
            [628, 468],
            [172, 468],
          ],
          c.math,
          0.12 * kb,
        )
        a.box(222, 350, 16, 108, { fill: c.sub, r: 3, alpha: kb })
        a.box(562, 350, 16, 108, { fill: c.sub, r: 3, alpha: kb })
        a.text('(+)극', 214, 356, { size: 22, weight: 900, align: 'right', color: c.red, alpha: kb })
        a.text('(−)극', 586, 356, { size: 22, weight: 900, color: c.math, alpha: kb })
        const mv = a.lin(8.4, 12)
        for (let i = 0; i < 5; i++) {
          const x0 = 270 + i * 62
          const xp = x0 + (540 - x0) * mv * 0.8 + 3 * Math.sin(t * 5 + i)
          const xn = x0 + 30 + (260 - x0 - 30) * mv * 0.8 + 3 * Math.cos(t * 5 + i)
          charge(a, xp, 398 + (i % 3) * 28, 1, c.amber, kb, 11)
          charge(a, xn, 412 + ((i + 1) % 3) * 22, -1, c.green, kb, 11)
        }
        leg(a, 646, 396, [['Na⁺', c.amber]], kb)
        leg(a, 646, 440, [['Cl⁻', c.green]], kb)
      }
    },
  }

  // ───── 식물과 에너지
  S['ms2-photo'] = {
    len: 12,
    steps: [
      [0, '빛에너지로 <b>물 + 이산화 탄소 → 포도당 + 산소</b>'],
      [4, '엽록체에서 만든 포도당은 녹말로 잠시 저장돼요'],
      [8, '빛이 셀수록 늘다가 어느 정도부터는 그대로'],
    ],
    draw(a) {
      const { c, k } = a
      segs(
        a,
        [
          ['물', c.math],
          [' + ', null],
          ['이산화 탄소', c.sub],
          [' → ', null],
          ['포도당', c.amber],
          [' + ', null],
          ['산소', c.green],
        ],
        400,
        40,
        { size: 24, center: true, alpha: k(0, 0.6) },
      )
      const kl = k(0.3, 0.9)
      const leaf = [...ell(230, 240, 140, 75, 40, PI, 2 * PI), ...ell(230, 240, 140, 75, 40, 0, PI)]
      a.fillPoly(leaf, c.green, 0.25 * kl)
      a.poly([...leaf, leaf[0]], { color: c.green, width: 3, alpha: kl })
      a.line(90, 240, 370, 240, { color: c.green, width: 2, alpha: 0.6 * kl })
      // 엽록체
      ;[
        [120, 215],
        [130, 265],
        [175, 186],
        [285, 186],
        [335, 220],
        [325, 262],
        [290, 282],
      ].forEach(([x, y]) => a.fillPoly(ell(x, y, 12, 6, 16), c.green, 0.9 * k(4, 4.6)))
      a.text('엽록체', 230, 300, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(4, 4.6) })
      chipC(a, 230, 224, '포도당 → 녹말', { size: 22, hi: c.amber, alpha: k(4.8, 5.4) })
      // 빛
      a.dot(60, 90, { r: 22, color: c.sci, alpha: k(0.3, 0.8) })
      a.arrow(84, 110, 140, 168, { color: c.sci, width: 4, head: 11, p: k(0.6, 1.4) })
      a.text('빛', 112, 124, { size: 22, weight: 900, color: c.amber, alpha: k(1, 1.4) })
      // 재료와 산물
      a.arrow(440, 172, 354, 200, { color: c.sub, width: 4, head: 11, p: k(1.2, 2) })
      a.text('이산화 탄소', 372, 118, { size: 22, weight: 900, color: c.sub, alpha: k(1.4, 2) })
      a.text('(기공)', 372, 148, { size: 22, weight: 800, color: c.sub, alpha: k(1.4, 2) })
      a.arrow(230, 420, 230, 322, { color: c.math, width: 4, head: 11, p: k(1.8, 2.6) })
      a.text('물 (뿌리 → 물관)', 246, 410, { size: 22, weight: 900, color: c.math, alpha: k(2, 2.6) })
      a.arrow(350, 286, 440, 330, { color: c.green, width: 4, head: 11, p: k(2.6, 3.4) })
      a.text('산소', 448, 342, { size: 22, weight: 900, color: c.green, alpha: k(2.8, 3.4) })
      // 그래프
      const kg = k(8, 8.6)
      if (kg > 0.001) {
        a.line(540, 400, 760, 400, { color: c.ink, width: 3, alpha: kg })
        a.line(540, 400, 540, 140, { color: c.ink, width: 3, alpha: kg })
        a.text('광합성량', 540, 118, { size: 22, weight: 900, alpha: kg })
        a.text('빛의 세기', 650, 430, { size: 22, weight: 900, align: 'center', alpha: kg })
        const pts = []
        for (let i = 0; i <= 40; i++) {
          const x = i / 40
          pts.push([540 + 210 * x, 400 - 220 * (1 - Math.exp(-4 * x))])
        }
        a.poly(pts, { color: c.green, width: 4, p: k(8.3, 9.6) })
        a.text('그대로', 700, 158, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(9.6, 10.2) })
      }
    },
  }

  S['ms2-plantresp'] = {
    len: 12,
    steps: [
      [0, '호흡: 포도당 + 산소 → 이산화 탄소 + 물 + 에너지'],
      [3, '낮: 광합성 &gt; 호흡이라 산소를 내놓는 것처럼 보여요'],
      [6, '밤: 호흡만 해서 이산화 탄소를 내보내요'],
      [9, '양분은 설탕으로 바뀌어 <b>체관</b>으로 옮겨져요'],
    ],
    draw(a) {
      const { c, k } = a
      const plant = (x, al) => {
        if (al <= 0.001) return
        a.line(x, 358, x, 208, { color: c.green, width: 5, alpha: al })
        a.fillPoly(ell(x - 34, 258, 34, 14, 24), c.green, 0.6 * al)
        a.fillPoly(ell(x + 32, 224, 32, 13, 24), c.green, 0.6 * al)
        a.line(x - 60, 360, x + 60, 360, { color: c.amber, width: 4, alpha: al })
        a.line(x, 360, x - 20, 382, { color: c.amber, width: 3, alpha: al })
        a.line(x, 360, x + 18, 384, { color: c.amber, width: 3, alpha: al })
      }
      segs(
        a,
        [
          ['포도당 + 산소', null],
          [' → ', c.sub],
          ['이산화 탄소 + 물 + 에너지', c.red],
        ],
        400,
        40,
        { size: 24, center: true, alpha: k(0, 0.6) },
      )
      a.line(400, 80, 400, 426, { color: c.rule, width: 2, alpha: k(0, 0.5) })
      // 낮
      const kd = k(3, 3.6)
      a.dot(70, 110, { r: 24, color: c.sci, alpha: kd })
      a.text('낮', 120, 110, { size: 26, weight: 900, alpha: kd })
      plant(210, kd)
      a.arrow(60, 262, 150, 262, { color: c.sub, width: 5, head: 13, alpha: k(3.4, 4) })
      a.text('이산화 탄소', 40, 228, { size: 22, weight: 900, color: c.sub, alpha: k(3.4, 4) })
      a.arrow(262, 300, 360, 336, { color: c.green, width: 5, head: 13, alpha: k(3.8, 4.4) })
      a.text('산소', 300, 360, { size: 22, weight: 900, color: c.green, alpha: k(3.8, 4.4) })
      a.text('광합성 > 호흡', 210, 414, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(4.4, 5) })
      // 밤
      const kn = k(6, 6.6)
      if (kn > 0.001) {
        a.fillPoly([...ell(720, 110, 24, 24, 30, -PI / 2, PI / 2), ...ell(708, 110, 16, 24, 30, PI / 2, -PI / 2)], c.math, 0.85 * kn)
        a.text('밤', 660, 110, { size: 26, weight: 900, align: 'right', alpha: kn })
      }
      plant(590, kn)
      a.arrow(440, 262, 530, 262, { color: c.green, width: 3, head: 11, alpha: k(6.4, 7) })
      a.text('산소', 440, 228, { size: 22, weight: 900, color: c.green, alpha: k(6.4, 7) })
      a.arrow(642, 300, 740, 336, { color: c.sub, width: 5, head: 13, alpha: k(6.8, 7.4) })
      a.text('이산화 탄소', 662, 372, { size: 22, weight: 900, color: c.sub, alpha: k(6.8, 7.4) })
      a.text('호흡만', 590, 414, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(7.4, 8) })
      // 양분 이동
      const chain = ['잎의 녹말', '설탕', '체관', '뿌리 · 열매 · 씨']
      const xs = rowXs(a, chain, 22, 34, 400, 10)
      chain.forEach((s, i) => {
        const al = k(9 + i * 0.4, 9.4 + i * 0.4)
        chip(a, xs[i][0], 462, s, { size: 22, pad: 10, h: 34, hi: i === 2 ? c.amber : null, alpha: al })
        if (i > 0) a.arrow(xs[i - 1][0] + xs[i - 1][1] + 4, 462, xs[i][0] - 4, 462, { color: c.sub, width: 2, head: 8, alpha: al })
      })
    },
  }

  // ───── 동물과 에너지
  S['ms2-digest'] = {
    len: 11,
    steps: [
      [0, '입: 침의 아밀레이스가 녹말을 엿당으로'],
      [3.5, '위: 위액의 펩신이 단백질을 분해'],
      [7, '작은창자: 최종 분해 → 융털로 흡수'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        ['입', '아밀레이스(침)', [['녹말 → 엿당', c.ink]], 70, 0],
        ['위', '펩신(위액)', [['단백질 → 더 작게', c.ink]], 150, 3.5],
        [
          '작은창자',
          '이자액 · 작은창자 효소',
          [
            ['녹말 → 포도당', c.ink],
            ['단백질 → 아미노산', c.ink],
            ['지방 → 지방산 + 모노글리세리드', c.ink],
          ],
          230,
          7,
        ],
      ]
      rows.forEach(([org, enz, lines, y, t0]) => {
        const al = k(t0, t0 + 0.6)
        if (al <= 0.001) return
        chip(a, 30, y, org, { size: 24, w: 130, hi: c.red, alpha: al })
        a.text(enz, 178, y, { size: 22, weight: 800, color: c.math, alpha: al })
        lines.forEach(([s], j) => {
          const aj = k(t0 + 0.6 + j * 0.5, t0 + 1.1 + j * 0.5)
          a.text(s, 420, y + (lines.length > 1 ? (j - 1) * 36 : 0), { size: 22, weight: 900, alpha: aj })
        })
      })
      // 융털
      const kv = k(8.4, 9)
      if (kv > 0.001) {
        a.box(70, 340, 90, 130, { fill: c.amber, r: 40, alpha: 0.2 * kv })
        a.box(70, 340, 90, 130, { stroke: c.ink, width: 2, r: 40, alpha: kv })
        a.poly([[88, 470], [88, 372], ...ell(115, 372, 27, 20, 16, PI, 2 * PI).slice(1), [142, 470]], { color: c.red, width: 3, alpha: kv })
        a.line(115, 470, 115, 372, { color: c.green, width: 5, alpha: kv })
        a.text('융털', 115, 318, { size: 22, weight: 900, align: 'center', alpha: kv })
        segs(
          a,
          [
            ['모세 혈관', c.red],
            [': 포도당 · 아미노산 (수용성)', null],
          ],
          190,
          385,
          { size: 22, alpha: k(9, 9.6) },
        )
        segs(
          a,
          [
            ['암죽관', c.green],
            [': 지방산 · 모노글리세리드 (지용성)', null],
          ],
          190,
          435,
          { size: 22, alpha: k(9.6, 10.2) },
        )
      }
    },
  }

  S['ms2-circ'] = {
    len: 12,
    steps: [
      [0, '혈액은 심방으로 들어오고, 심실이 내보내요'],
      [4, '폐순환: 우심실 → 폐동맥 → 폐 → 폐정맥 → 좌심방'],
      [8, '온몸순환: 좌심실 → 대동맥 → 온몸 → 대정맥 → 우심방'],
    ],
    draw(a) {
      const { c, k, t } = a
      const B = (cx, cy, s, col, al, w = 150, h = 70) => {
        if (al <= 0.001) return
        a.box(cx - w / 2, cy - h / 2, w, h, { fill: c.paper2, r: 10, alpha: al })
        a.box(cx - w / 2, cy - h / 2, w, h, { fill: col, r: 10, alpha: 0.22 * al })
        a.box(cx - w / 2, cy - h / 2, w, h, { stroke: c.ink, width: 2, r: 10, alpha: al })
        a.text(s, cx, cy, { size: 24, weight: 900, align: 'center', alpha: al })
      }
      const k0 = k(0, 0.6)
      B(300, 200, '우심방', c.math, k0)
      B(300, 290, '우심실', c.math, k0)
      B(500, 200, '좌심방', c.red, k0)
      B(500, 290, '좌심실', c.red, k0)
      a.arrow(300, 236, 300, 254, { color: c.ink, width: 3, head: 8, alpha: k(1, 1.5) })
      a.arrow(500, 236, 500, 254, { color: c.ink, width: 3, head: 8, alpha: k(1, 1.5) })
      a.text('그림의 왼쪽 = 몸의 오른쪽', 30, 466, { size: 22, weight: 800, color: c.sub, alpha: k(1.5, 2) })
      // 폐순환
      const kp = k(4, 4.6)
      B(400, 60, '폐', c.green, kp, 180, 50)
      const pa = [
        [375, 290],
        [400, 290],
        [400, 85],
      ]
      const pv = [
        [490, 60],
        [680, 60],
        [680, 200],
        [575, 200],
      ]
      a.poly(pa, { color: c.math, width: 5, alpha: kp })
      a.poly(pv, { color: c.red, width: 5, alpha: kp })
      a.text('폐동맥', 412, 130, { size: 22, weight: 900, color: c.math, alpha: kp })
      a.text('폐정맥', 696, 130, { size: 22, weight: 900, color: c.red, alpha: kp })
      // 온몸순환
      const kb = k(8, 8.6)
      B(400, 440, '온몸', c.amber, kb, 180, 50)
      const ao = [
        [575, 290],
        [680, 290],
        [680, 440],
        [490, 440],
      ]
      const vc = [
        [310, 440],
        [120, 440],
        [120, 200],
        [225, 200],
      ]
      a.poly(ao, { color: c.red, width: 5, alpha: kb })
      a.poly(vc, { color: c.math, width: 5, alpha: kb })
      a.text('대동맥', 690, 365, { size: 22, weight: 900, color: c.red, alpha: kb })
      a.text('대정맥', 130, 320, { size: 22, weight: 900, color: c.math, alpha: kb })
      // 흐르는 혈액
      const flow = (pts, col, al, sp) => {
        if (al <= 0.001) return
        for (let j = 0; j < 3; j++) {
          const p = along(pts, (t * sp + j / 3) % 1)
          a.dot(p[0], p[1], { r: 8, color: col, alpha: al })
        }
      }
      flow(pa, c.math, kp, 0.35)
      flow(pv, c.red, kp, 0.3)
      flow(ao, c.red, kb, 0.3)
      flow(vc, c.math, kb, 0.3)
      leg(
        a,
        520,
        466,
        [
          ['산소 많음', c.red],
          ['산소 적음', c.math],
        ],
        k(4.6, 5.2),
      )
    },
  }

  S['ms2-excrete'] = {
    len: 11,
    steps: [
      [0, '암모니아는 <b>간</b>에서 요소로 바뀌고, 콩팥이 걸러 내요'],
      [3.5, '<b>여과</b>: 토리 → 보먼주머니 (혈구 · 단백질은 못 가요)'],
      [7, '<b>재흡수</b>: 포도당은 모두 · 물은 대부분, <b>분비</b>: 남은 노폐물'],
    ],
    draw(a) {
      const { c, k, t } = a
      const chain = ['단백질 분해', '암모니아', '요소', '오줌']
      const xs = rowXs(a, chain, 22, 60, 400, 12)
      const lab = ['', '간', '콩팥']
      chain.forEach((s, i) => {
        const al = k(0.3 + i * 0.6, 0.8 + i * 0.6)
        chip(a, xs[i][0], 76, s, { size: 22, hi: i === 2 ? c.amber : null, alpha: al })
        if (i > 0) {
          const x1 = xs[i - 1][0] + xs[i - 1][1] + 5
          const x2 = xs[i][0] - 5
          a.arrow(x1, 76, x2, 76, { color: c.sub, width: 2, head: 9, alpha: al })
          if (lab[i]) a.text(lab[i], (x1 + x2) / 2, 40, { size: 22, weight: 900, align: 'center', color: c.red, alpha: al })
        }
      })
      // 네프론
      const kn = k(3.5, 4.1)
      if (kn > 0.001) {
        a.line(40, 250, 140, 250, { color: c.red, width: 5, alpha: kn })
        a.poly(ell(170, 250, 66, 66, 40, 0.6, 2 * PI - 0.6), { color: c.ink, width: 3, alpha: kn })
        a.fillPoly(ell(170, 250, 34, 34, 30), c.red, 0.3 * kn)
        a.poly(ell(170, 250, 34, 34, 30), { color: c.red, width: 3, alpha: kn })
        a.text('토리', 170, 164, { size: 22, weight: 900, align: 'center', alpha: kn })
        a.text('보먼주머니', 160, 338, { size: 22, weight: 900, align: 'center', alpha: kn })
        const tub = [[224, 290]]
        for (let x = 260; x <= 720; x += 20) tub.push([x, 300 + 7 * Math.sin(x / 15)])
        tub.push([720, 440])
        a.poly(tub, { color: c.amber, width: 5, alpha: kn })
        a.text('세뇨관', 450, 268, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kn })
        a.line(260, 380, 690, 380, { color: c.red, width: 4, alpha: kn })
        a.text('모세 혈관', 450, 412, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kn })
        a.text('오줌', 720, 462, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kn })
        // 토리 속 큰 입자는 남음
        ;[
          [160, 238],
          [180, 262],
          [158, 264],
        ].forEach(([x, y]) => a.dot(x, y, { r: 7, color: c.red, alpha: kn }))
        // 여과: 작은 입자가 세뇨관으로
        const kf = k(4.2, 4.8)
        for (let j = 0; j < 6; j++) {
          const f = ((t - 4.2) * 0.12 + j / 6) % 1
          const p = along([[180, 250], [214, 280], ...tub.slice(0, 18)], f)
          const isG = j % 3 === 0
          if (isG && t > 7.5 && p[0] > 380) continue
          a.dot(p[0], p[1], { r: 6, color: isG ? c.green : c.amber, alpha: kf })
        }
      }
      const kr = k(7, 7.6)
      a.arrow(380, 314, 380, 370, { color: c.green, width: 3, head: 9, alpha: kr })
      a.arrow(480, 314, 480, 370, { color: c.green, width: 3, head: 9, alpha: kr })
      a.text('재흡수', 430, 342, { size: 22, weight: 900, align: 'center', color: c.green, alpha: kr })
      const ks = k(8.2, 8.8)
      a.arrow(610, 370, 610, 316, { color: c.red, width: 3, head: 9, alpha: ks })
      a.text('분비', 624, 342, { size: 22, weight: 900, color: c.red, alpha: ks })
      leg(
        a,
        40,
        462,
        [
          ['포도당', c.green],
          ['요소', c.amber],
          ['혈구 · 단백질', c.red],
        ],
        k(4.2, 4.8),
      )
    },
  }

  // ───── 전기와 자기
  S['ms2-static'] = {
    len: 11,
    steps: [
      [0, '문지르면 <b>전자</b>가 옮겨 가요: 얻으면 (−), 잃으면 (+)'],
      [4, '같은 전하끼리는 밀고, 다른 전하끼리는 당겨요'],
      [7.5, '정전기 유도: 가까운 쪽은 다른 전하, 먼 쪽은 같은 전하'],
    ],
    draw(a) {
      const { c, k, t } = a
      const k0 = k(0, 0.5)
      const rub = t < 2.6 ? 8 * Math.sin(t * 9) : 0
      const sep = 40 * k(2.6, 3.2)
      a.box(60, 70, 150, 64, { fill: c.amber, r: 10, alpha: 0.35 * k0 })
      a.box(60, 70, 150, 64, { stroke: c.ink, width: 2, r: 10, alpha: k0 })
      a.box(200 + rub + sep, 86, 300, 32, { fill: c.math, r: 8, alpha: 0.3 * k0 })
      a.box(200 + rub + sep, 86, 300, 32, { stroke: c.ink, width: 2, r: 8, alpha: k0 })
      const mv = k(0.8, 2.4)
      for (let i = 0; i < 3; i++) {
        const x0 = 110 + i * 30
        const x1 = 300 + i * 60 + sep
        const x = x0 + (x1 - x0) * mv
        a.dot(x, 102, { r: 9, color: c.math, alpha: k0 })
        a.line(x - 5, 102, x + 5, 102, { color: c.paper2, width: 3, alpha: k0 })
      }
      const kq = k(2.8, 3.4)
      a.text('털가죽 (+)', 135, 165, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kq })
      a.text('플라스틱 막대 (−)', 390, 165, { size: 22, weight: 900, align: 'center', color: c.math, alpha: kq })
      a.text('전자 이동 →', 600, 102, { size: 22, weight: 900, color: c.math, alpha: k0 * (1 - kq) })
      // 밀고 당기기
      const kf = k(4, 4.6)
      const d1 = 10 * k(4.6, 5.6)
      charge(a, 150 - d1, 255, 1, c.red, kf, 20)
      charge(a, 230 + d1, 255, 1, c.red, kf, 20)
      a.arrow(120 - d1, 255, 84 - d1, 255, { color: c.ink, width: 3, head: 9, alpha: kf })
      a.arrow(260 + d1, 255, 296 + d1, 255, { color: c.ink, width: 3, head: 9, alpha: kf })
      a.text('밀어 냄', 190, 300, { size: 22, weight: 900, align: 'center', alpha: kf })
      charge(a, 530 + d1, 255, 1, c.red, kf, 20)
      charge(a, 650 - d1, 255, -1, c.math, kf, 20)
      a.arrow(556 + d1, 255, 582 + d1, 255, { color: c.ink, width: 3, head: 9, alpha: kf })
      a.arrow(624 - d1, 255, 598 - d1, 255, { color: c.ink, width: 3, head: 9, alpha: kf })
      a.text('끌어당김', 590, 300, { size: 22, weight: 900, align: 'center', alpha: kf })
      // 정전기 유도
      const ki = k(7.5, 8.1)
      if (ki > 0.001) {
        const ap = 60 * k(7.6, 8.4)
        a.box(40 + ap, 388, 170, 30, { fill: c.math, r: 8, alpha: 0.3 * ki })
        a.box(40 + ap, 388, 170, 30, { stroke: c.ink, width: 2, r: 8, alpha: ki })
        ;[0, 1, 2].forEach((i) => charge(a, 80 + ap + i * 46, 403, -1, c.math, ki, 10))
        a.text('(−)대전체', 125 + ap, 360, { size: 22, weight: 900, align: 'center', color: c.math, alpha: ki })
        a.box(320, 380, 400, 46, { fill: c.paper2, r: 8, alpha: ki })
        a.box(320, 380, 400, 46, { stroke: c.ink, width: 2, r: 8, alpha: ki })
        const sh = k(8.4, 9.6)
        for (let i = 0; i < 6; i++) {
          const x0 = 352 + i * 66
          charge(a, x0, 392, 1, c.red, ki, 9)
          const x1 = 352 + i * 66 + (500 + i * 40 - (352 + i * 66)) * sh
          charge(a, x1, 414, -1, c.math, ki, 9)
        }
        a.text('A', 320, 452, { size: 24, weight: 900, align: 'center', alpha: ki })
        a.text('B', 720, 452, { size: 24, weight: 900, align: 'center', alpha: ki })
        const kl = k(9.6, 10.2)
        a.text('A 쪽 (+)', 420, 456, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kl })
        a.text('B 쪽 (−)', 620, 456, { size: 22, weight: 900, align: 'center', color: c.math, alpha: kl })
        a.text('전자 →', 520, 356, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(8.4, 9) })
      }
    },
  }

  S['ms2-circuit'] = {
    len: 12,
    steps: [
      [0, '전류는 (+)극 → (−)극, 전자는 반대로 움직여요'],
      [4, '옴의 법칙: <b>전압 = 전류 × 저항</b>'],
      [8, '병렬: 두 저항에 같은 12 V, 전류는 3 A + 1 A = 4 A'],
    ],
    draw(a) {
      const { c, k, t } = a
      const k0 = k(0, 0.5)
      // 회로: 시계 방향 전류
      const loop = [
        [70, 140],
        [70, 70],
        [340, 70],
        [340, 260],
        [70, 260],
        [70, 175],
      ]
      if (k0 > 0.001) {
        a.poly(
          [
            [70, 140],
            [70, 70],
            [160, 70],
          ],
          { color: c.ink, width: 3, alpha: k0 },
        )
        zigH(a, 160, 250, 70, { alpha: k0 })
        a.poly(
          [
            [250, 70],
            [340, 70],
            [340, 260],
            [70, 260],
            [70, 175],
          ],
          { color: c.ink, width: 3, alpha: k0 },
        )
        a.line(46, 140, 94, 140, { color: c.ink, width: 4, alpha: k0 })
        a.line(58, 175, 82, 175, { color: c.ink, width: 6, alpha: k0 })
        a.text('(+)', 102, 140, { size: 22, weight: 900, color: c.red, alpha: k0 })
        a.text('(−)', 102, 178, { size: 22, weight: 900, color: c.math, alpha: k0 })
        a.text('저항', 205, 106, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k0 })
        for (let j = 0; j < 4; j++) {
          const f = (t * 0.08 + j / 4) % 1
          const p = along(loop, f)
          const q = along(loop, Math.min(1, f + 0.02))
          const an = Math.atan2(q[1] - p[1], q[0] - p[0])
          a.arrow(p[0] - 10 * Math.cos(an), p[1] - 10 * Math.sin(an), p[0] + 10 * Math.cos(an), p[1] + 10 * Math.sin(an), {
            color: c.red,
            width: 3,
            head: 9,
            alpha: k0,
          })
          const e = along(
            [
              [88, 190],
              [88, 242],
              [322, 242],
              [322, 88],
              [88, 88],
              [88, 122],
            ],
            (t * 0.08 + j / 4 + 0.12) % 1,
          )
          a.dot(e[0], e[1], { r: 6, color: c.math, alpha: k0 })
        }
        leg(
          a,
          60,
          300,
          [
            ['전류', c.red],
            ['전자', c.math],
          ],
          k0,
        )
      }
      // 그래프
      const kg = k(4, 4.6)
      if (kg > 0.001) {
        const gx = (v) => 450 + (v / 14) * 300
        const gy = (i) => 270 - (i / 3.5) * 200
        a.line(450, 270, 760, 270, { color: c.ink, width: 3, alpha: kg })
        a.line(450, 270, 450, 60, { color: c.ink, width: 3, alpha: kg })
        a.text('전류(A)', 450, 42, { size: 22, weight: 900, alpha: kg })
        a.text('전압(V)', 705, 322, { size: 22, weight: 900, align: 'center', alpha: kg })
        a.line(gx(0), gy(0), gx(12) * 1, gy(3), { color: c.math, width: 4, alpha: k(4.4, 5) })
        ;[
          [4, 1],
          [8, 2],
          [12, 3],
        ].forEach(([v, i], j) => {
          const al = k(4.8 + j * 0.4, 5.2 + j * 0.4)
          a.dot(gx(v), gy(i), { r: 7, color: c.math, alpha: al })
          a.text(String(v), gx(v), 292, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
          a.text(String(i), 440, gy(i), { size: 22, weight: 800, align: 'right', color: c.sub, alpha: al })
        })
        a.text('저항 4 Ω', gx(12) - 10, gy(3) - 34, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(6, 6.5) })
      }
      // 병렬
      const kp = k(8, 8.6)
      if (kp > 0.001) {
        a.poly(
          [
            [130, 400],
            [130, 360],
            [740, 360],
            [740, 460],
            [130, 460],
            [130, 430],
          ],
          { color: c.ink, width: 3, alpha: kp },
        )
        a.line(106, 400, 154, 400, { color: c.ink, width: 4, alpha: kp })
        a.line(118, 430, 142, 430, { color: c.ink, width: 6, alpha: kp })
        a.text('12 V', 96, 415, { size: 22, weight: 900, align: 'right', alpha: kp })
        a.line(400, 360, 400, 380, { color: c.ink, width: 3, alpha: kp })
        zigV(a, 400, 380, 440, { alpha: kp })
        a.line(400, 440, 400, 460, { color: c.ink, width: 3, alpha: kp })
        a.line(600, 360, 600, 380, { color: c.ink, width: 3, alpha: kp })
        zigV(a, 600, 380, 440, { alpha: kp })
        a.line(600, 440, 600, 460, { color: c.ink, width: 3, alpha: kp })
        a.text('4 Ω', 420, 410, { size: 22, weight: 900, alpha: kp })
        a.text('12 Ω', 620, 410, { size: 22, weight: 900, alpha: kp })
        const ka = k(9, 9.6)
        a.text('3 A', 470, 410, { size: 22, weight: 900, color: c.red, alpha: ka })
        a.text('1 A', 690, 410, { size: 22, weight: 900, color: c.red, alpha: ka })
        a.text('전체 3 + 1 = 4 A', 250, 340, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(10, 10.6) })
      }
    },
  }

  S['ms2-magnet'] = {
    len: 12,
    steps: [
      [0, '코일에 전류가 흐르면 자석이 돼요(전자석)'],
      [4, '네 손가락을 전류 방향으로 감아쥐면 <b>엄지 쪽이 N극</b>'],
      [8, '자기장 속 전류는 힘을 받아요. 전류를 바꾸면 힘도 반대'],
    ],
    draw(a) {
      const { c, k } = a
      const k0 = k(0, 0.6)
      // 코일: 축은 가로, 앞쪽 반원(오른쪽 호)에서 전류가 아래로
      for (let i = 0; i < 7; i++) {
        const x = 200 + i * 40
        a.poly(ell(x, 150, 14, 60, 24, PI / 2, (3 * PI) / 2), { color: c.amber, width: 2, alpha: 0.45 * k0 })
        a.poly(ell(x, 150, 14, 60, 24, -PI / 2, PI / 2), { color: c.amber, width: 4, alpha: k0 })
        const ka = k(1 + i * 0.15, 1.4 + i * 0.15)
        a.arrow(x + 14, 136, x + 14, 166, { color: c.red, width: 3, head: 8, alpha: ka })
      }
      a.poly(
        [
          [186, 210],
          [186, 236],
          [300, 236],
        ],
        { color: c.ink, width: 3, alpha: k0 },
      )
      a.poly(
        [
          [454, 210],
          [454, 236],
          [340, 236],
        ],
        { color: c.ink, width: 3, alpha: k0 },
      )
      a.line(300, 222, 300, 250, { color: c.ink, width: 4, alpha: k0 })
      a.line(340, 228, 340, 244, { color: c.ink, width: 6, alpha: k0 })
      a.text('앞쪽 전류 ↓', 320, 66, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(1.6, 2.2) })
      const kp = k(2.4, 3)
      chipC(a, 520, 150, 'N', { size: 28, w: 52, hi: c.red, color: c.red, alpha: kp })
      chipC(a, 120, 150, 'S', { size: 28, w: 52, hi: c.math, color: c.math, alpha: kp })
      // 오른손
      const kh = k(4, 4.6)
      if (kh > 0.001) {
        a.text('네 손가락: 전류 방향', 560, 90, { size: 22, weight: 900, alpha: kh })
        a.text('엄지: N극', 560, 124, { size: 22, weight: 900, color: c.red, alpha: kh })
        const arc = ell(620, 200, 22, 34, 24, -PI * 0.7, PI * 0.9)
        a.poly(arc, { color: c.red, width: 3, alpha: kh })
        a.arrow(arc[arc.length - 2][0], arc[arc.length - 2][1], arc[arc.length - 1][0], arc[arc.length - 1][1], {
          color: c.red,
          width: 3,
          head: 9,
          alpha: kh,
        })
        a.arrow(600, 200, 720, 200, { color: c.ink, width: 4, head: 12, alpha: k(4.6, 5.2) })
        a.text('N', 740, 200, { size: 26, weight: 900, color: c.red, alpha: k(4.6, 5.2) })
      }
      // 자기장 속 도선
      const kf = k(8, 8.6)
      const panel = (cx, out, al) => {
        if (al <= 0.001) return
        a.box(cx - 100, 282, 200, 32, { fill: c.red, r: 6, alpha: 0.3 * al })
        a.box(cx - 100, 282, 200, 32, { stroke: c.ink, width: 2, r: 6, alpha: al })
        a.text('N', cx, 298, { size: 22, weight: 900, align: 'center', alpha: al })
        a.box(cx - 100, 414, 200, 32, { fill: c.math, r: 6, alpha: 0.3 * al })
        a.box(cx - 100, 414, 200, 32, { stroke: c.ink, width: 2, r: 6, alpha: al })
        a.text('S', cx, 430, { size: 22, weight: 900, align: 'center', alpha: al })
        ;[cx - 88, cx + 88].forEach((x) => a.arrow(x, 320, x, 406, { color: c.sub, width: 2, head: 8, alpha: al }))
        a.ring(cx, 364, 18, { color: c.ink, width: 3, alpha: al })
        if (out) a.dot(cx, 364, { r: 5, color: c.ink, alpha: al })
        else {
          a.line(cx - 10, 354, cx + 10, 374, { color: c.ink, width: 3, alpha: al })
          a.line(cx + 10, 354, cx - 10, 374, { color: c.ink, width: 3, alpha: al })
        }
        const kk = k(9, 9.6)
        const dir = out ? 1 : -1
        a.arrow(cx + 24 * dir, 364, cx + 72 * dir, 364, { color: c.green, width: 5, head: 13, alpha: al * kk })
        a.text('힘', cx + 48 * dir, 336, { size: 22, weight: 900, align: 'center', color: c.green, alpha: al * kk })
        a.text(out ? '전류: 화면 밖으로' : '전류: 화면 안으로', cx, 466, { size: 22, weight: 900, align: 'center', alpha: al })
      }
      panel(200, true, kf)
      panel(590, false, k(8.6, 9.2))
    },
  }

  // ───── 별과 우주
  S['ms2-star'] = {
    len: 12,
    steps: [
      [0, '6개월 간격으로 보면 가까운 별의 위치가 달라 보여요'],
      [4, '그 각의 절반이 <b>연주 시차</b>: 가까운 별일수록 커요'],
      [8, '등급은 숫자가 작을수록 밝아요. 절대 등급은 10 pc에서의 밝기'],
    ],
    draw(a) {
      const { c, k } = a
      const k0 = k(0, 0.5)
      a.poly(ell(200, 268, 120, 34, 60), { color: c.sub, width: 2, alpha: k0 })
      a.dot(200, 268, { r: 22, color: c.sci, alpha: k0 })
      a.text('태양', 200, 268, { size: 22, weight: 900, align: 'center', alpha: k0 })
      const E1 = [80, 268]
      const E2 = [320, 268]
      a.dot(E1[0], E1[1], { r: 10, color: c.math, alpha: k0 })
      a.dot(E2[0], E2[1], { r: 10, color: c.math, alpha: k(0.8, 1.3) })
      a.text('지구', 80, 318, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k0 })
      a.text('6개월 뒤', 320, 318, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(0.8, 1.3) })
      const N = [200, 140]
      const F = [200, 62]
      a.dot(N[0], N[1], { r: 9, color: c.red, alpha: k0 })
      a.text('가까운 별', 262, 140, { size: 22, weight: 900, color: c.red, alpha: k0 })
      const kl = k(1.2, 2)
      a.line(E1[0], E1[1], N[0], N[1], { color: c.red, width: 2, alpha: kl })
      a.line(E2[0], E2[1], N[0], N[1], { color: c.red, width: 2, alpha: kl })
      // 연주 시차: 별에서 태양 쪽 선과 지구 쪽 선 사이 각
      const kp = k(4, 4.6)
      a.line(N[0], N[1], 200, 246, { color: c.sub, width: 2, dash: [5, 5], alpha: kp })
      const th = Math.atan2(128, 120)
      const arc = []
      for (let i = 0; i <= 10; i++) {
        const an = PI / 2 - ((PI / 2 - th) * i) / 10
        arc.push([N[0] + 40 * Math.cos(an), N[1] + 40 * Math.sin(an)])
      }
      a.poly(arc, { color: c.red, width: 4, alpha: kp })
      a.line(226, 172, 300, 190, { color: c.red, width: 2, alpha: kp })
      a.text('연주 시차', 306, 192, { size: 22, weight: 900, color: c.red, alpha: kp })
      const kf = k(5.2, 5.8)
      a.dot(F[0], F[1], { r: 7, color: c.sub, alpha: kf })
      a.text('먼 별: 각이 더 작아요', 222, 62, { size: 22, weight: 900, color: c.sub, alpha: kf })
      a.line(E1[0], E1[1], F[0], F[1], { color: c.sub, width: 2, dash: [5, 5], alpha: kf })
      a.line(E2[0], E2[1], F[0], F[1], { color: c.sub, width: 2, dash: [5, 5], alpha: kf })
      // 거리 관계
      const kr = k(6, 6.6)
      if (kr > 0.001) {
        a.text('연주 시차와 거리', 600, 100, { size: 24, weight: 900, align: 'center', alpha: kr })
        ;[
          ['1″', '1 pc'],
          ['0.5″', '2 pc'],
          ['0.2″', '5 pc'],
        ].forEach(([p, d], i) => {
          const al = k(6.2 + i * 0.4, 6.6 + i * 0.4)
          a.text(p, 560, 148 + i * 42, { size: 24, weight: 900, align: 'right', color: c.red, alpha: al })
          a.text('→', 600, 148 + i * 42, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: al })
          a.text(d, 640, 148 + i * 42, { size: 24, weight: 900, alpha: al })
        })
        a.text('시차가 작을수록 멀어요', 600, 290, { size: 22, weight: 900, align: 'center', color: c.sub, alpha: k(7.4, 7.9) })
      }
      // 등급
      const kg = k(8, 8.6)
      if (kg > 0.001) {
        const gx = (m) => 100 + (m + 2) * 75
        a.line(gx(-2), 400, gx(6), 400, { color: c.ink, width: 3, alpha: kg })
        for (let m = -2; m <= 6; m++) {
          a.line(gx(m), 392, gx(m), 408, { color: c.ink, width: 2, alpha: kg })
          a.text(m < 0 ? '−' + -m : String(m), gx(m), 430, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kg })
        }
        a.text('← 밝아요', gx(-2), 368, { size: 22, weight: 900, color: c.sci, alpha: kg })
        a.text('어두워요 →', gx(6), 368, { size: 22, weight: 900, align: 'right', color: c.sub, alpha: kg })
        a.text('등급', 400, 368, { size: 22, weight: 900, align: 'center', alpha: kg })
        a.text('절대 등급 = 별을 10 pc 거리에 두었을 때의 밝기', 400, 464, {
          size: 22,
          weight: 900,
          align: 'center',
          color: c.math,
          alpha: k(9, 9.6),
        })
      }
    },
  }

  S['ms2-galaxy'] = {
    len: 11,
    steps: [
      [0, '위에서 본 우리은하: 가운데 막대 + 나선팔'],
      [3.5, '옆에서 보면 가운데가 볼록한 원반, 지름 약 30000 pc'],
      [7, '태양계는 중심에서 약 8500 pc, 은하수는 안에서 본 모습'],
    ],
    draw(a) {
      const { c, k } = a
      const X = 210
      const Y = 250
      const al0 = 0.4
      const b = 0.274
      const k0 = k(0, 0.6)
      a.text('위에서 본 모습', X, 50, { size: 24, weight: 900, align: 'center', alpha: k0 })
      // 막대
      const kb = k(0.3, 0.9)
      const bx = 60 * Math.cos(al0)
      const by = 60 * Math.sin(al0)
      a.line(X - bx, Y - by, X + bx, Y + by, { color: c.sci, width: 16, alpha: kb })
      // 나선팔 두 개
      const ka = k(0.8, 2)
      const armPt = (s, th) => {
        const r = 60 * Math.exp(b * th)
        const an = al0 + s * PI + th
        return [X + r * Math.cos(an), Y + r * Math.sin(an)]
      }
      ;[0, 1].forEach((s) => {
        const pts = []
        for (let i = 0; i <= 40; i++) pts.push(armPt(s, (i / 40) * 3.8))
        a.poly(pts, { color: c.math, width: 12, alpha: 0.35 * ka, p: ka })
        for (let j = 0; j < 22; j++) {
          const p = armPt(s, rnd(j, s + 3) * 3.8)
          a.dot(p[0] + (rnd(j, 7) - 0.5) * 20, p[1] + (rnd(j, 8) - 0.5) * 20, { r: 2.5, color: c.ink, alpha: 0.7 * ka })
        }
      })
      // 태양계 위치 (중심에서 8500 / 15000 비율)
      const sunP = armPt(0, Math.log(96 / 60) / b)
      const ks = k(7, 7.6)
      a.dot(sunP[0], sunP[1], { r: 9, color: c.red, alpha: ks })
      a.line(sunP[0], sunP[1] + 10, sunP[0], 432, { color: c.red, width: 2, alpha: ks })
      a.text('태양계', sunP[0], 452, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ks })
      // 옆에서 본 모습
      const kd = k(3.5, 4.1)
      if (kd > 0.001) {
        const C = 605
        a.text('옆에서 본 모습', C, 110, { size: 24, weight: 900, align: 'center', alpha: kd })
        a.fillPoly(ell(C, 200, 150, 12, 60), c.math, 0.35 * kd)
        a.fillPoly(ell(C, 200, 45, 30, 40), c.sci, 0.7 * kd)
        a.poly(ell(C, 200, 150, 12, 60), { color: c.ink, width: 2, alpha: kd })
        const kw = k(4.4, 5)
        a.arrow(C, 244, C - 148, 244, { color: c.ink, width: 2, head: 9, alpha: kw })
        a.arrow(C, 244, C + 148, 244, { color: c.ink, width: 2, head: 9, alpha: kw })
        a.text('지름 약 30000 pc', C, 274, { size: 22, weight: 900, align: 'center', alpha: kw })
        const sx = C + 85
        a.dot(sx, 200, { r: 8, color: c.red, alpha: ks })
        a.text('태양계', sx, 160, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ks })
        a.line(C, 314, sx, 314, { color: c.red, width: 3, alpha: ks })
        a.line(C, 306, C, 322, { color: c.red, width: 2, alpha: ks })
        a.line(sx, 306, sx, 322, { color: c.red, width: 2, alpha: ks })
        a.text('중심 ~ 태양계: 약 8500 pc', C, 350, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ks })
        a.text('은하수 = 안에서 본 우리은하', C, 410, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(8, 8.6) })
      }
    },
  }
})()

// ms3 중학 개념 장면 (중3 과학): 원자 · 저울 · 그래프 · 단면도 · 경로로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  const tw = (a, s, size = 24, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 24
    const pad = o.pad ?? 12
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 20
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 가운데 기준 상자, [반너비, 반높이] 돌려줌
  function chipC(a, cx, y, s, o = {}) {
    const size = o.size || 24
    const w = o.w || tw(a, s, size, o.weight || 800) + (o.pad ?? 12) * 2
    chip(a, cx - w / 2, y, s, { ...o, w })
    return [w / 2, (o.h || size + 20) / 2]
  }
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 12) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 화살표로 이은 낱말 줄
  function chain(a, list, y, size, gap, cx, t0, dt, o = {}) {
    const xs = rowXs(a, list, size, gap, cx, 10)
    list.forEach((s, i) => {
      const al = a.k(t0 + i * dt, t0 + i * dt + 0.4)
      chip(a, xs[i][0], y, s, { size, pad: 10, alpha: al, hi: o.hi })
      if (i > 0) a.arrow(xs[i - 1][0] + xs[i - 1][1] + 4, y, xs[i][0] - 4, y, { color: a.c.sub, width: 2, head: 9, alpha: al })
    })
    return xs
  }
  const rnd = (i, k = 0) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
    return v - Math.floor(v)
  }
  const jig = (i, t, amp) => [amp * Math.sin(t * (2.2 + rnd(i, 4)) + i * 1.7), amp * Math.cos(t * (1.9 + rnd(i, 5)) + i * 2.3)]
  const lerp = (p, q, s) => p + (q - p) * s
  function ell(cx, cy, rx, ry, n = 48, a0 = 0, a1 = 2 * PI) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)])
    }
    return pts
  }
  function thermo(a, x, yTop, yBot, f, col, al = 1) {
    if (al <= 0.001) return
    a.box(x - 8, yTop, 16, yBot - yTop, { stroke: a.c.ink, width: 2, r: 8, alpha: al })
    a.dot(x, yBot + 8, { r: 13, color: col, alpha: al })
    const top = yBot - (yBot - yTop - 6) * Math.max(0, Math.min(1, f))
    a.box(x - 4, top, 8, yBot - top + 4, { fill: col, r: 4, alpha: al })
  }
  // 글자가 든 원자
  function atom(a, x, y, r, lab, col, al = 1) {
    if (al <= 0.001) return
    a.dot(x, y, { r, color: a.c.paper2, alpha: al })
    a.dot(x, y, { r, color: col, alpha: 0.4 * al })
    a.ring(x, y, r, { color: a.c.ink, width: 2, alpha: al })
    a.text(lab, x, y + 1, { size: 22, weight: 800, align: 'center', alpha: al })
  }
  // 구름 (동그라미 겹치기)
  function cloud(a, list, al = 1) {
    if (al <= 0.001) return
    list.forEach(([x, y, r]) => a.dot(x, y, { r, color: a.c.sub, alpha: 0.45 * al }))
  }
  // 완두: round 참이면 둥근, 거짓이면 주름진
  function pea(a, x, y, r, round, al = 1) {
    if (al <= 0.001) return
    const pts = []
    for (let i = 0; i <= 60; i++) {
      const th = (2 * PI * i) / 60
      const rr = round ? r : r * (1 + 0.13 * Math.sin(9 * th))
      pts.push([x + rr * Math.cos(th), y + rr * Math.sin(th)])
    }
    a.fillPoly(pts, a.c.amber, 0.55 * al)
    a.poly(pts, { color: a.c.ink, width: 2, alpha: al })
  }
  // 염색체: 복제된 것(two)은 두 가닥 + 가운데 점, 세로 길이 len
  function chromo(a, x, y, len, col, two, al = 1) {
    if (al <= 0.001) return
    const h = len / 2
    if (two) {
      a.line(x - 4, y - h, x - 4, y + h, { color: col, width: 6, alpha: al })
      a.line(x + 4, y - h, x + 4, y + h, { color: col, width: 6, alpha: al })
      a.dot(x, y, { r: 4, color: a.c.ink, alpha: al })
    } else a.line(x, y - h, x, y + h, { color: col, width: 6, alpha: al })
  }
  function cell(a, x, y, r, al = 1) {
    if (al <= 0.001) return
    a.dot(x, y, { r, color: a.c.paper2, alpha: al })
    a.ring(x, y, r, { color: a.c.ink, width: 2, alpha: al })
  }

  // ───── 화학 반응의 규칙과 에너지 변화
  S['ms3-chemchange'] = {
    len: 10,
    steps: [
      [0, '물리 변화: 물이 수증기가 돼도 <b>물 분자는 그대로</b>'],
      [3.5, '화학 변화: 원자의 짝이 바뀌어 <b>새 물질</b>이 생겨요'],
      [7, '반응 전후 <b>원자의 종류와 개수</b>는 같아요'],
    ],
    draw(a) {
      const { c, k, t } = a
      const k1 = k(0, 0.6)
      const mol = (x, y, al) => {
        a.dot(x - 11, y + 9, { r: 7, color: c.sub, alpha: al })
        a.dot(x + 11, y + 9, { r: 7, color: c.sub, alpha: al })
        a.dot(x, y, { r: 12, color: c.red, alpha: 0.8 * al })
      }
      a.text('물리 변화', 40, 45, { size: 24, weight: 900, color: c.sci, alpha: k1 })
      a.box(60, 70, 190, 130, { stroke: c.ink, width: 2, r: 8, alpha: k1 })
      for (let i = 0; i < 6; i++) {
        const [dx, dy] = jig(i, t, 2)
        mol(105 + (i % 3) * 50 + dx, 145 + Math.floor(i / 3) * 34 + dy, k1)
      }
      const kv = k(1.2, 1.8)
      a.arrow(262, 135, 348, 135, { color: c.sub, width: 3, head: 11, alpha: k(0.8, 1.3) })
      a.text('가열', 305, 110, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(0.8, 1.3) })
      a.box(360, 70, 190, 130, { stroke: c.ink, width: 2, r: 8, alpha: kv })
      const gp = [
        [395, 100],
        [475, 92],
        [520, 140],
        [400, 172],
        [480, 170],
        [445, 132],
      ]
      gp.forEach(([x, y], i) => {
        const [dx, dy] = jig(i + 9, t, 10)
        mol(x + dx, y + dy, kv)
      })
      a.text('분자는 그대로,', 572, 115, { size: 22, weight: 800, alpha: k(1.8, 2.4) })
      a.text('사이만 멀어져요', 572, 150, { size: 22, weight: 800, alpha: k(1.8, 2.4) })

      const k2 = k(3.5, 4.1)
      a.line(40, 222, 760, 222, { color: c.rule, width: 2, alpha: k2 })
      a.text('화학 변화', 40, 255, { size: 24, weight: 900, color: c.sci, alpha: k2 })
      const H = c.sub
      const O = c.red
      const from = [
        [70, 305, 'H'],
        [100, 305, 'H'],
        [70, 365, 'H'],
        [100, 365, 'H'],
        [185, 335, 'O'],
        [222, 335, 'O'],
      ]
      const to = [
        [408, 340, 'H'],
        [452, 340, 'H'],
        [508, 340, 'H'],
        [552, 340, 'H'],
        [430, 318, 'O'],
        [530, 318, 'O'],
      ]
      const draw6 = (list, al) => {
        list.filter((p) => p[2] === 'O').forEach(([x, y]) => atom(a, x, y, 20, 'O', O, al))
        list.filter((p) => p[2] === 'H').forEach(([x, y]) => atom(a, x, y, 15, 'H', H, al))
      }
      draw6(from, k2)
      a.text('+', 143, 335, { size: 30, weight: 900, align: 'center', alpha: k2 })
      a.arrow(268, 335, 352, 335, { color: c.ink, width: 3, head: 12, alpha: k2 })
      const mp = k(4.6, 6.2)
      const now = from.map((p, i) => [lerp(p[0], to[i][0], mp), lerp(p[1], to[i][1], mp), p[2]])
      draw6(now, k(4.4, 4.8))
      a.text('2H₂ + O₂', 147, 420, { size: 24, weight: 900, align: 'center', alpha: k2 })
      a.text('2H₂O', 480, 420, { size: 24, weight: 900, align: 'center', alpha: k(6, 6.5) })
      const k3 = k(7, 7.5)
      a.box(600, 268, 170, 132, { stroke: c.green, width: 2, r: 10, alpha: k3 })
      a.text('원자 수', 685, 292, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k3 })
      a.text('H  4 → 4', 685, 335, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(7.3, 7.8) })
      a.text('O  2 → 2', 685, 375, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(7.8, 8.3) })
    },
  }

  S['ms3-masslaw'] = {
    len: 11,
    steps: [
      [0, '앙금 생성: 열린 용기에서도 질량이 <b>그대로</b>'],
      [3.5, '기체 발생: 이산화 탄소가 빠져나가 <b>줄어 보여요</b>'],
      [7.5, '강철솜 연소: 산소가 결합해 <b>늘어 보여요</b>'],
    ],
    draw(a) {
      const { c, k, t, lin } = a
      const beaker = (cx, al) => {
        a.fillPoly(
          [
            [cx - 52, 190],
            [cx + 52, 190],
            [cx + 52, 255],
            [cx - 52, 255],
          ],
          c.math,
          0.25 * al,
        )
        a.poly(
          [
            [cx - 55, 120],
            [cx - 55, 258],
            [cx + 55, 258],
            [cx + 55, 120],
          ],
          { color: c.ink, width: 3, alpha: al },
        )
      }
      const scale = (cx, al, val) => {
        a.box(cx - 90, 262, 180, 14, { fill: c.sub, r: 4, alpha: al })
        a.box(cx - 72, 290, 144, 46, { fill: c.paper2, r: 8, alpha: al })
        a.box(cx - 72, 290, 144, 46, { stroke: c.ink, width: 2, r: 8, alpha: al })
        a.text(val, cx, 314, { size: 26, weight: 700, align: 'center', font: a.MONO, alpha: al })
      }
      // 1. 앙금
      const k1 = k(0, 0.6)
      a.text('앙금 생성', 140, 50, { size: 24, weight: 900, align: 'center', alpha: k1 })
      beaker(140, k1)
      const n = Math.floor(14 * lin(1, 3))
      for (let i = 0; i < n; i++) a.dot(97 + (i % 7) * 14, 246 - Math.floor(i / 7) * 10, { r: 6, color: c.sub, alpha: k1 })
      scale(140, k1, '120.0 g')
      a.text('그대로', 140, 375, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(2, 2.5) })
      a.text('드나드는 기체 없음', 140, 410, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2, 2.5) })
      // 2. 기체 발생
      const k2 = k(3.5, 4.1)
      a.text('기체 발생', 400, 50, { size: 24, weight: 900, align: 'center', alpha: k2 })
      beaker(400, k2)
      ;[
        [365, 248],
        [395, 250],
        [428, 247],
      ].forEach(([x, y]) =>
        a.fillPoly(
          [
            [x - 12, y + 6],
            [x - 8, y - 6],
            [x + 9, y - 7],
            [x + 12, y + 6],
          ],
          c.sub,
          k2,
        ),
      )
      const bOn = k(4, 4.4) * (1 - k(7, 7.4))
      for (let i = 0; i < 8; i++) {
        const ph = (t * 0.8 + i / 8) % 1
        const y = 240 - ph * 160
        const x = 372 + ((i * 23) % 58) + 5 * Math.sin(t * 3 + i)
        a.ring(x, y, 6, { color: c.ink, width: 2, alpha: bOn * (1 - ph * 0.6) })
      }
      a.text('CO₂', 462, 100, { size: 22, weight: 800, color: c.red, alpha: k(4.4, 4.9) })
      scale(400, k2, (120.0 - 0.9 * lin(4.2, 7)).toFixed(1) + ' g')
      a.text('줄어 보임', 400, 375, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(6.5, 7) })
      a.text('이산화 탄소가 빠져나감', 400, 410, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(6.5, 7) })
      // 3. 강철솜
      const k3 = k(7.5, 8.1)
      a.text('산소와 결합', 660, 50, { size: 24, weight: 900, align: 'center', alpha: k3 })
      a.poly(
        [
          [598, 245],
          [604, 256],
          [716, 256],
          [722, 245],
        ],
        { color: c.ink, width: 3, alpha: k3 },
      )
      const wool = []
      for (let i = 0; i <= 40; i++) wool.push([620 + rnd(i, 1) * 80, 200 + rnd(i, 2) * 50])
      a.poly(wool, { color: c.sub, width: 2, alpha: k3 })
      a.poly(wool, { color: c.ink, width: 2, alpha: k3 * k(8.5, 10.5) })
      const ko = k(8, 8.5)
      a.arrow(590, 112, 622, 172, { color: c.math, width: 3, head: 10, alpha: ko })
      a.arrow(660, 102, 660, 168, { color: c.math, width: 3, head: 10, alpha: ko })
      a.arrow(730, 112, 698, 172, { color: c.math, width: 3, head: 10, alpha: ko })
      a.text('O₂', 660, 82, { size: 22, weight: 800, align: 'center', color: c.math, alpha: ko })
      scale(660, k3, (5.0 + 0.6 * lin(8.3, 10.3)).toFixed(1) + ' g')
      a.text('늘어 보임', 660, 375, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(9.3, 9.8) })
      a.text('산소가 결합함', 660, 410, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9.3, 9.8) })
      a.line(270, 40, 270, 425, { color: c.rule, width: 2, alpha: k2 })
      a.line(530, 40, 530, 425, { color: c.rule, width: 2, alpha: k3 })
      a.text('드나든 기체까지 더하면 질량은 그대로', 400, 458, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.green,
        alpha: k(9.8, 10.3),
      })
    },
  }

  S['ms3-ratio'] = {
    len: 11,
    steps: [
      [0, '구리 : 산소 = <b>4 : 1</b>, 늘 같은 비율로 결합해요'],
      [3.5, '마그네슘 : 산소 = 3 : 2, 6 g씩 넣으면?'],
      [7, '산소 <b>2 g</b>이 남고, 산화 마그네슘은 <b>10 g</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const sq = (x, y, col, al) => {
        if (al <= 0.001) return
        a.box(x, y - 18, 36, 36, { fill: col, r: 4, alpha: 0.75 * al })
        a.box(x, y - 18, 36, 36, { stroke: c.ink, width: 1.5, r: 4, alpha: al })
      }
      a.text('구리 : 산소 = 4 : 1', 40, 45, { size: 24, weight: 900, alpha: k(0, 0.5) })
      const r1 = k(0.3, 0.9)
      for (let i = 0; i < 4; i++) sq(40 + i * 40, 95, c.amber, r1)
      sq(210, 95, c.math, r1)
      a.text('산화 구리(Ⅱ) 5 g', 480, 95, { size: 22, weight: 800, alpha: r1 })
      const r2 = k(1.5, 2.1)
      for (let i = 0; i < 8; i++) sq(40 + i * 40, 150, c.amber, r2)
      sq(370, 150, c.math, r2)
      sq(410, 150, c.math, r2)
      a.text('산화 구리(Ⅱ) 10 g', 480, 150, { size: 22, weight: 800, alpha: r2 })
      const lg = k(2.2, 2.7)
      ;[
        [40, c.amber, '구리'],
        [150, c.sub, '마그네슘'],
        [300, c.math, '산소'],
      ].forEach(([x, col, s]) => {
        if (lg <= 0.001) return
        a.box(x, 188, 24, 24, { fill: col, r: 3, alpha: 0.75 * lg })
        a.text(s, x + 32, 200, { size: 22, weight: 800, alpha: lg })
      })
      a.text('한 칸 = 1 g', 760, 200, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: lg })
      const k2 = k(3.5, 4)
      a.line(40, 228, 760, 228, { color: c.rule, width: 2, alpha: k2 })
      a.text('마그네슘 6 g + 산소 6 g', 40, 258, { size: 24, weight: 900, alpha: k2 })
      const mx = [40, 80, 120, 180, 220, 260]
      mx.forEach((x) => sq(x, 300, c.sub, k2))
      a.text('마그네슘 6 g', 320, 300, { size: 22, weight: 800, alpha: k2 })
      a.text('산소 6 g', 320, 356, { size: 22, weight: 800, alpha: k2 })
      const tx = [60, 100, 200, 240, 540, 580]
      const mp = k(4.6, 6.3)
      for (let i = 0; i < 6; i++) sq(lerp(40 + i * 40, tx[i], mp), 356, c.math, k2)
      const kg = k(6.3, 6.9)
      a.box(32, 274, 132, 106, { stroke: c.green, width: 3, r: 8, alpha: kg })
      a.box(172, 274, 132, 106, { stroke: c.green, width: 3, r: 8, alpha: kg })
      a.text('5 g', 98, 403, { size: 22, weight: 900, align: 'center', color: c.green, alpha: kg })
      a.text('5 g', 238, 403, { size: 22, weight: 900, align: 'center', color: c.green, alpha: kg })
      const kl = k(7, 7.5)
      a.box(532, 332, 92, 48, { stroke: c.red, width: 3, r: 8, alpha: kl })
      a.text('남은 산소 2 g', 578, 403, { size: 22, weight: 900, align: 'center', color: c.red, alpha: kl })
      a.text('산화 마그네슘 = 6 + 4 = 10 g', 400, 452, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(8, 8.6) })
    },
  }

  S['ms3-gasvol'] = {
    len: 10,
    steps: [
      [0, '같은 온도 · 압력에서 같은 부피 속 <b>분자 수는 같아요</b>'],
      [3.5, '수소 1부피 + 염소 1부피 → 염화 수소 <b>2부피</b>'],
      [7, '기체의 부피비 = 반응식의 <b>계수비</b>'],
    ],
    draw(a) {
      const { c, k, t } = a
      const slots = [
        [32, 34],
        [86, 40],
        [38, 88],
        [88, 84],
      ]
      const molec = (kind, x, y, al) => {
        if (kind === 'H2') {
          a.dot(x - 6, y, { r: 7, color: c.sub, alpha: al })
          a.dot(x + 6, y, { r: 7, color: c.sub, alpha: al })
        } else if (kind === 'Cl2') {
          a.dot(x - 9, y, { r: 10, color: c.green, alpha: al })
          a.dot(x + 9, y, { r: 10, color: c.green, alpha: al })
        } else {
          a.dot(x - 11, y, { r: 7, color: c.sub, alpha: al })
          a.dot(x + 5, y, { r: 10, color: c.green, alpha: al })
        }
      }
      const boxes = [
        [40, 'H2', k(0, 0.6)],
        [220, 'Cl2', k(0.8, 1.4)],
        [460, 'HCl', k(4, 4.6)],
        [600, 'HCl', k(4.4, 5)],
      ]
      boxes.forEach(([x, kind, al], b) => {
        if (al <= 0.001) return
        a.box(x, 70, 120, 120, { fill: c.paper2, r: 8, alpha: al })
        a.box(x, 70, 120, 120, { stroke: c.ink, width: 2, r: 8, alpha: al })
        slots.forEach(([sx, sy], i) => {
          const [dx, dy] = jig(i + b * 4, t, 5)
          molec(kind, x + sx + dx, 70 + sy + dy, al)
        })
      })
      a.text('+', 190, 130, { size: 30, weight: 900, align: 'center', alpha: k(0.8, 1.4) })
      a.arrow(355, 130, 448, 130, { color: c.ink, width: 3, head: 12, alpha: k(3.5, 4) })
      a.text('수소 1부피', 100, 215, { size: 22, weight: 800, align: 'center', alpha: k(0, 0.6) })
      a.text('염소 1부피', 280, 215, { size: 22, weight: 800, align: 'center', alpha: k(0.8, 1.4) })
      a.text('염화 수소 2부피', 590, 215, { size: 22, weight: 800, align: 'center', color: c.sci, alpha: k(4.8, 5.3) })
      a.text('부피가 같으면 분자 수도 같아요 (4개씩)', 40, 258, { size: 22, weight: 800, color: c.sub, alpha: k(1.6, 2.1) })
      const rows = [
        ['H₂ + Cl₂ → 2HCl', '1 : 1 : 2'],
        ['2H₂ + O₂ → 2H₂O', '2 : 1 : 2'],
        ['N₂ + 3H₂ → 2NH₃', '1 : 3 : 2'],
      ]
      a.text('반응식', 120, 300, { size: 22, weight: 800, color: c.sub, alpha: k(7, 7.4) })
      a.text('부피비', 520, 300, { size: 22, weight: 800, color: c.sub, alpha: k(7, 7.4) })
      rows.forEach(([eq, r], i) => {
        const al = i === 0 ? k(5.5, 6) : k(7.2 + i * 0.4, 7.6 + i * 0.4)
        a.text(eq, 120, 342 + i * 40, { size: 24, weight: 900, alpha: al })
        a.text(r, 520, 342 + i * 40, { size: 24, weight: 900, color: c.sci, alpha: al })
      })
      a.text('계수비 = 분자 수의 비 = 기체의 부피비', 400, 462, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.green,
        alpha: k(8.4, 8.9),
      })
    },
  }

  S['ms3-rxnheat'] = {
    len: 10,
    steps: [
      [0, '발열 반응: 열을 <b>내놓아</b> 주위가 따뜻해져요'],
      [3.5, '흡열 반응: 열을 <b>빼앗아</b> 주위가 차가워져요'],
      [7, '손난로는 발열, 광합성은 흡열 반응이에요'],
    ],
    draw(a) {
      const { c, k } = a
      const flask = (cx, col, al) => {
        a.fillPoly(
          [
            [cx - 51, 200],
            [cx + 51, 200],
            [cx + 77, 252],
            [cx - 77, 252],
          ],
          col,
          0.25 * al,
        )
        a.poly(
          [
            [cx - 20, 90],
            [cx - 20, 140],
            [cx - 80, 255],
            [cx + 80, 255],
            [cx + 20, 140],
            [cx + 20, 90],
          ],
          { color: c.ink, width: 3, alpha: al },
        )
      }
      const k1 = k(0, 0.6)
      a.text('발열 반응', 200, 50, { size: 26, weight: 900, align: 'center', color: c.red, alpha: k1 })
      flask(200, c.red, k1)
      thermo(a, 345, 100, 240, 0.35 + 0.45 * k(0.8, 3), c.red, k1)
      const ko = k(0.8, 1.4)
      a.arrow(125, 225, 65, 205, { color: c.red, width: 4, head: 12, alpha: ko })
      a.arrow(150, 165, 100, 125, { color: c.red, width: 4, head: 12, alpha: ko })
      a.arrow(250, 165, 295, 125, { color: c.red, width: 4, head: 12, alpha: ko })
      a.text('주위 온도 ↑', 200, 295, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(2.2, 2.7) })
      const k2 = k(3.5, 4.1)
      a.line(390, 40, 390, 440, { color: c.rule, width: 2, alpha: k2 })
      a.text('흡열 반응', 580, 50, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k2 })
      flask(580, c.math, k2)
      thermo(a, 725, 100, 240, 0.65 - 0.4 * k(4.3, 6.5), c.math, k2)
      const ki = k(4.3, 4.9)
      a.arrow(445, 205, 505, 225, { color: c.math, width: 4, head: 12, alpha: ki })
      a.arrow(480, 125, 530, 165, { color: c.math, width: 4, head: 12, alpha: ki })
      a.arrow(675, 125, 630, 165, { color: c.math, width: 4, head: 12, alpha: ki })
      a.text('주위 온도 ↓', 580, 295, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(5.7, 6.2) })
      const ex1 = ['연소, 세포 호흡', '손난로 (철 가루 + 산소)', '발열 도시락 (산화 칼슘 + 물)']
      const ex2 = ['광합성', '탄산수소 나트륨의 열분해', '수산화 바륨 + 염화 암모늄']
      ex1.forEach((s, i) => a.text(s, 200, 350 + i * 38, { size: 22, weight: 800, align: 'center', alpha: k(7 + i * 0.3, 7.5 + i * 0.3) }))
      ex2.forEach((s, i) =>
        a.text(s, 580, 350 + i * 38, { size: 22, weight: 800, align: 'center', alpha: k(7.6 + i * 0.3, 8.1 + i * 0.3) }),
      )
    },
  }

  // ───── 기권과 날씨
  S['ms3-atmos'] = {
    len: 12,
    steps: [
      [0, '높이에 따른 <b>기온 변화</b>로 기권을 네 층으로 나눠요'],
      [4, '성층권은 <b>오존층</b>이 자외선을 흡수해 위로 갈수록 따뜻해요'],
      [8, '복사 평형: 흡수 70 = 방출 70, 그래서 온도가 일정해요'],
    ],
    draw(a) {
      const { c, k, lin } = a
      const sx = (T) => 90 + ((T + 100) / 140) * 300
      const sy = (h) => 440 - (h / 110) * 390
      const k1 = k(0, 0.5)
      a.text('높이(km)', 40, 30, { size: 22, weight: 800, color: c.sub, alpha: k1 })
      a.fillPoly(
        [
          [90, sy(11)],
          [390, sy(11)],
          [390, sy(50)],
          [90, sy(50)],
        ],
        c.paper2,
        k1,
      )
      a.fillPoly(
        [
          [90, sy(80)],
          [390, sy(80)],
          [390, sy(110)],
          [90, sy(110)],
        ],
        c.paper2,
        k1,
      )
      const ko = k(4, 4.6)
      a.fillPoly(
        [
          [90, sy(20)],
          [390, sy(20)],
          [390, sy(30)],
          [90, sy(30)],
        ],
        c.sci,
        0.25 * ko,
      )
      a.text('오존층', 100, sy(25), { size: 22, weight: 900, color: c.sci, alpha: ko })
      ;[11, 50, 80].forEach((h) => {
        a.line(90, sy(h), 390, sy(h), { color: c.sub, width: 1.5, dash: [6, 5], alpha: k1 })
        a.text(String(h), 82, sy(h), { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k1 })
      })
      a.text('0', 82, 440, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k1 })
      a.line(90, 50, 90, 440, { color: c.ink, width: 2, alpha: k1 })
      a.line(90, 440, 390, 440, { color: c.ink, width: 2, alpha: k1 })
      a.text('기온 →', 240, 462, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k1 })
      const prof = [
        [15, 0],
        [-56, 11],
        [-56, 20],
        [-2, 50],
        [-90, 80],
        [-90, 85],
        [-35, 110],
      ]
      const pts = []
      for (let i = 0; i < prof.length - 1; i++) {
        for (let j = 0; j < 10; j++) {
          const s = j / 10
          pts.push([sx(lerp(prof[i][0], prof[i + 1][0], s)), sy(lerp(prof[i][1], prof[i + 1][1], s))])
        }
      }
      pts.push([sx(-35), sy(110)])
      a.poly(pts, { color: c.red, width: 4, p: lin(0.3, 3) })
      const names = [
        ['대류권', 5.5],
        ['성층권', 41.6],
        ['중간권', 65],
        ['열권', 95],
      ]
      names.forEach(([s, h], i) => {
        const hot = i === 1 ? k(4.6, 5.1) : 0
        a.text(s, 384, sy(h), {
          size: 22,
          weight: 900,
          align: 'right',
          color: hot > 0.5 ? c.sci : c.ink,
          alpha: k(0.6 + i * 0.6, 1 + i * 0.6),
        })
      })
      // 복사 평형
      const k3 = k(8, 8.5)
      a.box(440, 380, 330, 50, { fill: c.green, r: 6, alpha: 0.3 * k3 })
      a.text('지구', 605, 405, { size: 22, weight: 900, align: 'center', alpha: k3 })
      a.text('태양 복사 100', 540, 45, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: k3 })
      a.arrow(540, 65, 540, 374, { color: c.amber, width: 6, head: 14, alpha: k3 })
      const kr = k(8.6, 9.1)
      a.arrow(540, 230, 470, 112, { color: c.amber, width: 3, head: 11, dash: [7, 5], alpha: kr })
      a.text('반사 30', 470, 90, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: kr })
      a.text('흡수 70', 555, 345, { size: 22, weight: 900, color: c.green, alpha: kr })
      const ke = k(9.3, 9.8)
      a.arrow(700, 374, 700, 90, { color: c.red, width: 6, head: 14, alpha: ke })
      a.text('지구 복사 70', 700, 65, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ke })
      a.text('흡수 70 = 방출 70', 605, 462, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: k(10, 10.5) })
    },
  }

  S['ms3-humid'] = {
    len: 12,
    steps: [
      [0, '포화 수증기량은 기온이 높을수록 커요'],
      [3, '25 °C, 수증기 7.6 g인 공기의 상대 습도는 <b>38 %</b>'],
      [6.5, '식히면 <b>10 °C</b>에서 포화: 이 온도가 이슬점'],
      [9.5, '0 °C까지 식히면 7.6 − 3.8 = <b>3.8 g</b> 응결'],
    ],
    draw(a) {
      const { c, k } = a
      const P = [
        [0, 3.8],
        [10, 7.6],
        [15, 10.6],
        [20, 14.7],
        [25, 20.0],
        [30, 27.1],
      ]
      const sat = (T) => {
        let i = 0
        while (i < P.length - 2 && T > P[i + 1][0]) i++
        const [x0, y0] = P[i]
        const [x1, y1] = P[i + 1]
        const m = (j) =>
          j === 0
            ? (P[1][1] - P[0][1]) / (P[1][0] - P[0][0])
            : j === P.length - 1
              ? (P[j][1] - P[j - 1][1]) / (P[j][0] - P[j - 1][0])
              : (P[j + 1][1] - P[j - 1][1]) / (P[j + 1][0] - P[j - 1][0])
        const h = x1 - x0
        const s = (T - x0) / h
        const h00 = 2 * s ** 3 - 3 * s ** 2 + 1
        const h10 = s ** 3 - 2 * s ** 2 + s
        const h01 = -2 * s ** 3 + 3 * s ** 2
        const h11 = s ** 3 - s ** 2
        return h00 * y0 + h10 * h * m(i) + h01 * y1 + h11 * h * m(i + 1)
      }
      const sx = (T) => 100 + (T / 30) * 380
      const sy = (q) => 410 - q * 12
      const k1 = k(0, 0.5)
      a.text('수증기량(g/kg)', 100, 32, { size: 22, weight: 800, color: c.sub, alpha: k1 })
      a.line(100, 50, 100, 410, { color: c.ink, width: 2, alpha: k1 })
      a.line(100, 410, 480, 410, { color: c.ink, width: 2, alpha: k1 })
      ;[0, 10, 20, 25, 30].forEach((T) =>
        a.text(String(T), sx(T), 432, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k1 }),
      )
      a.text('기온(°C)', 480, 462, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k1 })
      const cp = []
      for (let i = 0; i <= 60; i++) cp.push([sx(i / 2), sy(sat(i / 2))])
      a.poly(cp, { color: c.sci, width: 4, p: a.lin(0.3, 2.5) })
      a.text('포화 수증기량', 170, 100, { size: 22, weight: 900, color: c.sci, alpha: k(2, 2.5) })
      // 25 °C 공기
      const k2 = k(3, 3.5)
      a.line(sx(25), 410, sx(25), sy(20), { color: c.sub, width: 2, dash: [5, 5], alpha: k2 })
      a.line(100, sy(20), sx(25), sy(20), { color: c.sub, width: 1.5, dash: [5, 5], alpha: k2 })
      a.line(sx(25), 410, sx(25), sy(7.6), { color: c.sci, width: 10, alpha: 0.5 * k2 })
      a.text('20.0', 86, sy(20), { size: 22, weight: 800, align: 'right', alpha: k2 })
      a.line(100, sy(7.6), sx(25), sy(7.6), { color: c.sub, width: 1.5, dash: [5, 5], alpha: k2 })
      a.text('7.6', 86, sy(7.6), { size: 22, weight: 800, align: 'right', alpha: k2 })
      // 점 이동: 25 → 10 (수평), 10 → 0 (곡선 따라)
      const m1 = k(6.8, 8.3)
      const m2 = k(9.8, 11)
      let T = lerp(25, 10, m1)
      let q = 7.6
      if (m2 > 0) {
        T = lerp(10, 0, m2)
        q = sat(T)
      }
      a.dot(sx(T), sy(q), { r: 9, color: c.red, alpha: k2 })
      const k3 = k(8.2, 8.7)
      a.text('이슬점 10 °C', 236, 350, { size: 22, weight: 900, color: c.red, alpha: k3 })
      const k4 = k(10.8, 11.3)
      a.line(112, sy(7.6), 112, sy(3.8), { color: c.red, width: 6, alpha: k4 })
      a.text('3.8', 86, sy(3.8), { size: 22, weight: 800, align: 'right', alpha: k4 })
      // 오른쪽 계산
      a.text('상대 습도', 515, 110, { size: 22, weight: 900, color: c.sci, alpha: k(3.5, 4) })
      a.text('= 7.6 ÷ 20.0 × 100', 515, 145, { size: 22, weight: 800, alpha: k(4, 4.5) })
      a.text('= 38 %', 515, 180, { size: 24, weight: 900, color: c.sci, alpha: k(4.8, 5.3) })
      a.text('이슬점 = 10 °C', 515, 250, { size: 22, weight: 900, color: c.red, alpha: k3 })
      a.text('응결량', 515, 320, { size: 22, weight: 900, color: c.red, alpha: k4 })
      a.text('= 7.6 − 3.8', 515, 355, { size: 22, weight: 800, alpha: k4 })
      a.text('= 3.8 g', 515, 390, { size: 24, weight: 900, color: c.red, alpha: k(11.2, 11.6) })
    },
  }

  S['ms3-cloud'] = {
    len: 11,
    steps: [
      [0, '공기가 올라가면 주위 기압이 낮아 <b>부피가 팽창</b>해요'],
      [3.5, '팽창하면 기온이 내려가 <b>이슬점</b>에서 응결 → 구름'],
      [7, '비 · 눈: <b>빙정설</b>(중 · 고위도), <b>병합설</b>(저위도)'],
    ],
    draw(a) {
      const { c, k } = a
      const k1 = k(0, 0.5)
      a.line(40, 455, 440, 455, { color: c.ink, width: 3, alpha: k1 })
      a.fillPoly(
        [
          [150, 452],
          [250, 452],
          [250, 458],
          [150, 458],
        ],
        c.red,
        0.6 * k1,
      )
      a.text('기압 높음', 50, 425, { size: 22, weight: 800, color: c.sub, alpha: k1 })
      a.text('기압 낮음', 50, 75, { size: 22, weight: 800, color: c.sub, alpha: k1 })
      const up = k(0.5, 6)
      const py = lerp(415, 175, up)
      const pr = lerp(26, 44, up)
      const fade = 1 - k(6.2, 7)
      a.dot(200, py, { r: pr, color: c.math, alpha: 0.18 * k1 * fade })
      a.ring(200, py, pr, { color: c.math, width: 3, alpha: k1 * fade })
      thermo(a, 200 + pr + 22, py - 30, py + 10, lerp(0.85, 0.2, up), c.red, k1 * fade)
      const ka = k(0.5, 1)
      a.arrow(130, 400, 130, 300, { color: c.math, width: 3, head: 11, alpha: ka * fade })
      const kd = k(4.6, 5.1)
      a.line(60, 200, 430, 200, { color: c.red, width: 2, dash: [8, 6], alpha: kd })
      a.text('이슬점', 430, 222, { size: 22, weight: 900, align: 'right', color: c.red, alpha: kd })
      const kc = k(5.8, 6.8)
      cloud(
        a,
        [
          [170, 170, 30],
          [205, 155, 36],
          [240, 172, 28],
          [195, 185, 26],
          [150, 185, 20],
          [262, 188, 18],
        ],
        kc,
      )
      a.text('구름', 205, 100, { size: 22, weight: 900, align: 'center', alpha: kc })
      const st = [
        ['상승', 395, 1],
        ['팽창', 330, 2.5],
        ['기온 ↓', 265, 3.8],
        ['응결 → 구름', 140, 5.8],
      ]
      st.forEach(([s, y, t0]) =>
        chipC(a, 360, y, s, { size: 22, pad: 10, alpha: k(t0, t0 + 0.5), hi: s === '응결 → 구름' ? c.math : null }),
      )
      // 빙정설 · 병합설
      const k3 = k(7, 7.5)
      a.line(460, 40, 460, 460, { color: c.rule, width: 2, alpha: k3 })
      a.box(480, 50, 290, 195, { stroke: c.ink, width: 2, r: 10, alpha: k3 })
      a.text('빙정설', 500, 80, { size: 24, weight: 900, color: c.math, alpha: k3 })
      a.text('중 · 고위도', 760, 80, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k3 })
      const ki = k(7.4, 8.4)
      const ir = lerp(10, 22, ki)
      for (let j = 0; j < 3; j++) {
        const th = (j * PI) / 3
        a.line(560 - ir * Math.cos(th), 150 - ir * Math.sin(th), 560 + ir * Math.cos(th), 150 + ir * Math.sin(th), {
          color: c.math,
          width: 4,
          alpha: k3,
        })
      }
      a.arrow(600, 150, 650, 150, { color: c.sub, width: 3, head: 10, alpha: k3 })
      a.text('눈', 680, 132, { size: 22, weight: 900, alpha: k3 })
      a.text('녹으면 비', 680, 168, { size: 22, weight: 900, alpha: k3 })
      a.text('빙정이 수증기를 받아 커짐', 625, 215, { size: 22, weight: 800, align: 'center', alpha: k3 })
      const k4 = k(8, 8.5)
      a.box(480, 265, 290, 195, { stroke: c.ink, width: 2, r: 10, alpha: k4 })
      a.text('병합설', 500, 295, { size: 24, weight: 900, color: c.math, alpha: k4 })
      a.text('저위도(열대)', 760, 295, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k4 })
      const mg = k(8.4, 9.6)
      a.dot(lerp(530, 565, mg), 365, { r: 8, color: c.math, alpha: k4 * (1 - mg) })
      a.dot(lerp(600, 565, mg), 365, { r: 12, color: c.math, alpha: k4 * (1 - mg) })
      a.dot(565, 365, { r: 16, color: c.math, alpha: k4 * mg })
      a.arrow(600 + 10, 365, 650, 365, { color: c.sub, width: 3, head: 10, alpha: k4 * mg })
      a.text('비', 680, 365, { size: 22, weight: 900, alpha: k4 * mg })
      a.text('물방울끼리 부딪쳐 합쳐짐', 625, 430, { size: 22, weight: 800, align: 'center', alpha: k4 })
    },
  }

  S['ms3-weather'] = {
    len: 12,
    steps: [
      [0, '바람은 <b>고기압 → 저기압</b>, 낮에는 바다에서 육지로 해풍'],
      [4, '한랭 전선: 찬 공기가 파고들어 급한 경사, 적운형 · 소나기'],
      [8, '온난 전선: 따뜻한 공기가 타고 올라 완만, 층운형 · 긴 비'],
    ],
    draw(a) {
      const { c, k } = a
      const k1 = k(0, 0.5)
      a.text('낮', 50, 55, { size: 24, weight: 900, color: c.amber, alpha: k1 })
      a.fillPoly(
        [
          [40, 172],
          [420, 172],
          [420, 205],
          [40, 205],
        ],
        c.math,
        0.3 * k1,
      )
      a.fillPoly(
        [
          [420, 165],
          [760, 165],
          [760, 205],
          [420, 205],
        ],
        c.amber,
        0.35 * k1,
      )
      a.text('바다', 230, 189, { size: 22, weight: 900, align: 'center', alpha: k1 })
      a.text('육지', 590, 186, { size: 22, weight: 900, align: 'center', alpha: k1 })
      const kl = k(0.8, 1.6)
      a.arrow(260, 148, 560, 148, { color: c.red, width: 4, head: 13, alpha: kl })
      a.arrow(600, 148, 600, 80, { color: c.sub, width: 3, head: 11, alpha: kl })
      a.arrow(560, 70, 260, 70, { color: c.sub, width: 3, head: 11, alpha: kl })
      a.arrow(220, 80, 220, 148, { color: c.sub, width: 3, head: 11, alpha: kl })
      a.text('해풍', 410, 122, { size: 24, weight: 900, align: 'center', color: c.red, alpha: kl })
      a.text('고기압', 130, 148, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(1.5, 2) })
      a.text('저기압', 690, 148, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(1.5, 2) })
      // 한랭 전선
      const k2 = k(4, 4.5)
      a.line(40, 228, 760, 228, { color: c.rule, width: 2, alpha: k2 })
      a.text('한랭 전선', 50, 262, { size: 24, weight: 900, color: c.math, alpha: k2 })
      a.line(40, 452, 390, 452, { color: c.ink, width: 3, alpha: k2 })
      const cold = [
        [40, 450],
        [250, 450],
        [215, 380],
        [170, 320],
        [40, 305],
      ]
      a.fillPoly(cold, c.math, 0.3 * k2)
      a.poly(
        [
          [250, 450],
          [215, 380],
          [170, 320],
          [130, 308],
        ],
        { color: c.math, width: 3, alpha: k2 },
      )
      a.text('찬 공기', 105, 410, { size: 22, weight: 900, align: 'center', alpha: k2 })
      a.arrow(70, 360, 150, 360, { color: c.math, width: 3, head: 11, alpha: k2 })
      a.text('따뜻한 공기', 320, 410, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k2 })
      const kc = k(5, 5.8)
      cloud(
        a,
        [
          [222, 300, 22],
          [204, 284, 18],
          [240, 280, 18],
          [222, 270, 16],
        ],
        kc,
      )
      for (let i = 0; i < 4; i++) a.line(210 + i * 10, 330, 204 + i * 10, 357, { color: c.math, width: 2, alpha: kc })
      a.text('소나기', 300, 345, { size: 22, weight: 900, align: 'center', alpha: kc })
      // 온난 전선
      const k3 = k(8, 8.5)
      a.line(400, 240, 400, 470, { color: c.rule, width: 2, alpha: k3 })
      a.text('온난 전선', 420, 262, { size: 24, weight: 900, color: c.red, alpha: k3 })
      a.line(410, 452, 760, 452, { color: c.ink, width: 3, alpha: k3 })
      a.fillPoly(
        [
          [470, 450],
          [760, 450],
          [760, 360],
        ],
        c.math,
        0.3 * k3,
      )
      a.line(470, 450, 760, 360, { color: c.math, width: 3, alpha: k3 })
      a.text('찬 공기', 690, 425, { size: 22, weight: 900, align: 'center', alpha: k3 })
      a.text('따뜻한 공기', 425, 340, { size: 22, weight: 900, color: c.red, alpha: k3 })
      a.arrow(500, 418, 690, 360, { color: c.red, width: 3, head: 11, alpha: k3 })
      const kw = k(9, 9.8)
      const st = []
      for (let x = 545; x <= 745; x += 25) st.push([x, 300, 14])
      cloud(a, st, kw)
      for (let i = 0; i < 8; i++) a.line(552 + i * 25, 320, 547 + i * 25, 340, { color: c.math, width: 2, alpha: kw })
      a.text('지속적인 비', 700, 262, { size: 22, weight: 900, align: 'center', alpha: kw })
    },
  }

  // ───── 운동과 에너지
  S['ms3-motion'] = {
    len: 12,
    steps: [
      [0, '등속 운동: 같은 시간에 <b>같은 거리</b>를 가요'],
      [4, '자유 낙하: 1초마다 <b>9.8 m/s</b>씩 빨라져요'],
      [8, '속력 그래프 아래 넓이 = 이동 거리 = <b>19.6 m</b>'],
    ],
    draw(a) {
      const { c, k, t, lin } = a
      const k1 = k(0, 0.5)
      a.text('등속 운동', 40, 45, { size: 24, weight: 900, color: c.sci, alpha: k1 })
      a.text('같은 시간에 같은 거리', 760, 45, { size: 22, weight: 800, align: 'right', color: c.sci, alpha: k(3, 3.5) })
      a.line(60, 112, 740, 112, { color: c.ink, width: 2, alpha: k1 })
      const u = lin(0.5, 3)
      for (let i = 0; i < 5; i++) {
        const x = 80 + i * 150
        const seen = u * 4 >= i - 0.001
        a.dot(x, 92, { r: 13, color: c.sci, alpha: seen ? 0.3 * k1 : 0 })
        a.text(i + '초', x, 136, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: seen ? k1 : 0 })
      }
      a.dot(80 + u * 600, 92, { r: 13, color: c.sci, alpha: k1 })
      // 자유 낙하
      const k2 = k(4, 4.5)
      a.line(40, 165, 760, 165, { color: c.rule, width: 2, alpha: k2 })
      a.text('자유 낙하', 40, 192, { size: 24, weight: 900, color: c.red, alpha: k2 })
      const tau = Math.max(0, Math.min(2, t - 4.3))
      const yOf = (s) => 225 + 4.9 * s * s * 11.5
      ;[0, 1, 1.5].forEach((s) => a.dot(70, yOf(s), { r: 10, color: c.red, alpha: tau >= s ? 0.3 * k2 : 0 }))
      a.dot(70, yOf(tau), { r: 10, color: c.red, alpha: k2 })
      ;[
        [0, '0초', '0 m/s'],
        [1, '1초', '9.8 m/s'],
        [2, '2초', '19.6 m/s'],
      ].forEach(([s, l1, l2]) => {
        const al = tau >= s - 0.001 ? k2 : 0
        a.text(l1, 95, yOf(s), { size: 22, weight: 800, color: c.sub, alpha: al })
        a.text(l2, 145, yOf(s), { size: 22, weight: 900, color: c.red, alpha: al })
      })
      // 속력 그래프
      const g = { x: 360, y: 210, w: 360, h: 220 }
      const gx = (s) => g.x + (s / 2.5) * g.w
      const gy = (v) => g.y + g.h - (v / 25) * g.h
      const kg = k(4.5, 5)
      a.text('속력(m/s)', 360, 192, { size: 22, weight: 800, color: c.sub, alpha: kg })
      a.line(g.x, g.y, g.x, g.y + g.h, { color: c.ink, width: 2, alpha: kg })
      a.line(g.x, g.y + g.h, g.x + g.w, g.y + g.h, { color: c.ink, width: 2, alpha: kg })
      ;[1, 2].forEach((s) => a.text(String(s), gx(s), 452, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: kg }))
      a.text('시간(초)', 760, 452, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: kg })
      ;[9.8, 19.6].forEach((v) => {
        a.line(g.x, gy(v), gx(v / 9.8), gy(v), { color: c.sub, width: 1.5, dash: [5, 5], alpha: kg * k(5 + v / 9.8, 5.5 + v / 9.8) })
        a.text(String(v), 352, gy(v), { size: 22, weight: 800, align: 'right', alpha: kg * k(5 + v / 9.8, 5.5 + v / 9.8) })
      })
      const pl = lin(4.8, 7.3)
      a.line(gx(0), gy(0), gx(2 * pl), gy(19.6 * pl), { color: c.red, width: 4, alpha: kg })
      const ka = k(8, 8.6)
      a.fillPoly(
        [
          [gx(0), gy(0)],
          [gx(2), gy(0)],
          [gx(2), gy(19.6)],
        ],
        c.amber,
        0.35 * ka,
      )
      a.text('넓이 = 이동 거리', 560, 400, { size: 22, weight: 900, align: 'center', alpha: ka })
      a.text('½ × 2 × 19.6 = 19.6 m', 760, 192, { size: 22, weight: 900, align: 'right', color: c.amber, alpha: k(9, 9.5) })
    },
  }

  S['ms3-work'] = {
    len: 11,
    steps: [
      [0, '일 = 힘 × <b>힘의 방향으로</b> 이동한 거리'],
      [3.5, '힘과 이동이 <b>수직</b>이거나 움직이지 않으면 일은 0'],
      [7.5, '들어 올리는 일 = <b>무게 × 높이</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const crate = (x, y, w, h, al, s) => {
        a.box(x, y, w, h, { fill: c.paper2, r: 6, alpha: al })
        a.box(x, y, w, h, { stroke: c.ink, width: 2, r: 6, alpha: al })
        if (s) a.text(s, x + w / 2, y + h / 2, { size: 22, weight: 800, align: 'center', alpha: al })
      }
      // 1. 밀기
      const k1 = k(0, 0.5)
      a.text('밀어서 옮기기', 45, 50, { size: 24, weight: 900, alpha: k1 })
      a.line(45, 178, 385, 178, { color: c.ink, width: 3, alpha: k1 })
      const bx = 120 + 150 * k(0.8, 3)
      crate(bx, 128, 70, 50, k1)
      a.arrow(bx - 68, 150, bx - 4, 150, { color: c.red, width: 4, head: 12, alpha: k1 })
      a.text('10 N', bx - 36, 122, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k1 })
      const kd = k(2.6, 3.1)
      a.arrow(155, 198, 305, 198, { color: c.sci, width: 3, head: 10, alpha: kd })
      a.text('3 m', 318, 198, { size: 22, weight: 900, color: c.sci, alpha: kd })
      a.text('10 N × 3 m = 30 J', 45, 228, { size: 24, weight: 900, color: c.green, alpha: k(3, 3.4) })
      // 2. 들고 걷기
      const k2 = k(3.5, 4)
      a.text('들고 수평으로 걷기', 425, 50, { size: 24, weight: 900, alpha: k2 })
      a.line(425, 185, 765, 185, { color: c.ink, width: 3, alpha: k2 })
      const cx2 = 470 + 140 * k(3.9, 6)
      crate(cx2, 88, 70, 46, k2)
      a.arrow(cx2 + 35, 176, cx2 + 35, 140, { color: c.red, width: 4, head: 12, alpha: k2 })
      a.text('드는 힘', cx2 + 48, 160, { size: 22, weight: 800, color: c.red, alpha: k2 })
      a.arrow(480, 202, 680, 202, { color: c.sci, width: 3, head: 10, alpha: k(4.3, 4.8) })
      a.text('이동', 700, 202, { size: 22, weight: 900, color: c.sci, alpha: k(4.3, 4.8) })
      a.text('힘과 이동이 수직 → 0 J', 425, 228, { size: 24, weight: 900, color: c.red, alpha: k(5.6, 6) })
      // 3. 벽 밀기
      const k3 = k(4.8, 5.3)
      a.line(40, 245, 760, 245, { color: c.rule, width: 2, alpha: k3 })
      a.line(400, 255, 400, 470, { color: c.rule, width: 2, alpha: k3 })
      a.text('벽 밀기', 45, 278, { size: 24, weight: 900, alpha: k3 })
      a.line(45, 430, 385, 430, { color: c.ink, width: 3, alpha: k3 })
      a.fillPoly(
        [
          [300, 300],
          [335, 300],
          [335, 430],
          [300, 430],
        ],
        c.sub,
        0.5 * k3,
      )
      a.arrow(190, 370, 294, 370, { color: c.red, width: 4, head: 12, alpha: k3 })
      a.text('미는 힘', 240, 342, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k3 })
      a.text('이동 거리 0 → 0 J', 45, 458, { size: 24, weight: 900, color: c.red, alpha: k(5.8, 6.2) })
      // 4. 들어 올리기
      const k4 = k(7.5, 8)
      a.text('들어 올리기', 765, 278, { size: 24, weight: 900, align: 'right', alpha: k4 })
      a.line(425, 432, 765, 432, { color: c.ink, width: 3, alpha: k4 })
      const up = k(8.2, 9.8)
      const by = 380 - 100 * up
      crate(470, by, 80, 52, k4, '20 N')
      a.arrow(510, by + 92, 510, by + 56, { color: c.red, width: 4, head: 12, alpha: k4 * up })
      const kh = k(9.6, 10)
      a.line(580, 432, 580, 332, { color: c.sci, width: 3, alpha: kh })
      a.line(572, 432, 588, 432, { color: c.sci, width: 3, alpha: kh })
      a.line(572, 332, 588, 332, { color: c.sci, width: 3, alpha: kh })
      a.text('1.5 m', 598, 382, { size: 22, weight: 900, color: c.sci, alpha: kh })
      a.text('20 N × 1.5 m = 30 J', 425, 458, { size: 24, weight: 900, color: c.green, alpha: k(10, 10.4) })
    },
  }

  S['ms3-energy'] = {
    len: 12,
    steps: [
      [0, '위치 에너지 = 9.8 × 4 kg × 2.5 m = <b>98 J</b>'],
      [4, '떨어지면 위치 에너지가 <b>운동 에너지</b>로 바뀌어요'],
      [8, '둘의 합(역학적 에너지)은 늘 <b>98 J</b>, 바닥에서 7 m/s'],
    ],
    draw(a) {
      const { c, k, lin } = a
      const yh = (h) => 440 - h * 140
      const k1 = k(0, 0.5)
      a.line(130, yh(0), 130, yh(2.5), { color: c.ink, width: 2, alpha: k1 })
      ;[
        [2.5, '2.5 m'],
        [1.5, '1.5 m'],
        [1, '1 m'],
        [0, '0 m'],
      ].forEach(([h, s]) => {
        a.line(124, yh(h), 136, yh(h), { color: c.ink, width: 2, alpha: k1 })
        a.text(s, 116, yh(h), { size: 22, weight: 800, align: 'right', color: c.sub, alpha: k1 })
      })
      a.line(150, yh(0) + 18, 320, yh(0) + 18, { color: c.ink, width: 3, alpha: k1 })
      a.text('공 4 kg', 240, 50, { size: 22, weight: 900, alpha: k1 })
      const u = lin(4, 7)
      const h = 2.5 * (1 - u * u)
      ;[2.5, 1].forEach((hh) => a.dot(200, yh(hh), { r: 16, color: c.math, alpha: hh > h + 0.01 ? 0.25 * k(4.2, 4.5) : 0 }))
      a.dot(200, yh(h), { r: 16, color: c.math, alpha: k1 })
      a.text('7 m/s', 236, yh(0), { size: 22, weight: 900, color: c.amber, alpha: k(7, 7.4) })
      // 막대
      const sc = 280 / 98
      const bars = [
        [430, 2.5, k(0.8, 1.4)],
        [560, 1, k(5.6, 6.1)],
        [690, 0, k(7, 7.5)],
      ]
      a.box(430, 52, 24, 24, { fill: c.math, r: 3, alpha: 0.8 * k1 })
      a.text('위치 에너지', 462, 64, { size: 22, weight: 800, alpha: k1 })
      a.box(600, 52, 24, 24, { fill: c.amber, r: 3, alpha: 0.8 * k(4, 4.5) })
      a.text('운동 에너지', 632, 64, { size: 22, weight: 800, alpha: k(4, 4.5) })
      a.line(400, 430, 770, 430, { color: c.ink, width: 2, alpha: k1 })
      bars.forEach(([x, hh, al]) => {
        if (al <= 0.001) return
        const ep = 9.8 * 4 * hh
        const ek = 98 - ep
        const hp = ep * sc
        const hk = ek * sc
        if (hp > 0) {
          a.box(x - 35, 430 - hp, 70, hp, { fill: c.math, r: 0, alpha: 0.75 * al })
          a.text(String(Math.round(ep * 10) / 10), x, 430 - hp / 2, { size: 22, weight: 900, align: 'center', alpha: al })
        }
        if (hk > 0) {
          a.box(x - 35, 430 - hp - hk, 70, hk, { fill: c.amber, r: 0, alpha: 0.75 * al })
          a.text(String(Math.round(ek * 10) / 10), x, 430 - hp - hk / 2, { size: 22, weight: 900, align: 'center', alpha: al })
        }
        a.box(x - 35, 150, 70, 280, { stroke: c.ink, width: 2, r: 0, alpha: al })
        a.text(hh + ' m', x, 455, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
      })
      const ks = k(8.2, 8.8)
      a.line(395, 150, 765, 150, { color: c.green, width: 2, dash: [6, 5], alpha: ks })
      ;[430, 560, 690].forEach((x) => a.text('98 J', x, 128, { size: 22, weight: 900, align: 'center', color: c.green, alpha: ks }))
    },
  }

  // ───── 자극과 반응
  S['ms3-sense'] = {
    len: 12,
    steps: [
      [0, '<b>홍채</b>가 동공 크기를 바꿔 들어오는 빛의 양을 조절해요'],
      [4, '가까이 볼 때: <b>섬모체 수축</b> → 수정체 두꺼워짐'],
      [8, '상은 <b>망막</b>에 맺혀요. 맹점에는 시각 세포가 없어요'],
    ],
    draw(a) {
      const { c, k } = a
      const k1 = k(0, 0.5)
      const ex = 250
      const ey = 260
      a.dot(ex, ey, { r: 150, color: c.paper2, alpha: k1 })
      a.ring(ex, ey, 150, { color: c.ink, width: 3, alpha: k1 })
      a.poly(ell(190, ey, 100, 100, 20, (5 * PI) / 6, (7 * PI) / 6), { color: c.ink, width: 3, alpha: k1 })
      a.poly(ell(ex, ey, 142, 142, 40, -1.25, 1.25), { color: c.red, width: 6, alpha: k1 })
      const pu = lerp(30, 14, k(1, 3))
      a.line(122, 200, 122, ey - pu, { color: c.amber, width: 7, alpha: k1 })
      a.line(122, ey + pu, 122, 320, { color: c.amber, width: 7, alpha: k1 })
      const th = lerp(13, 24, k(4.6, 6.2))
      a.fillPoly(ell(152, ey, th, 55, 40), c.math, 0.35 * k1)
      a.poly(ell(152, ey, th, 55, 40), { color: c.math, width: 3, alpha: k1 })
      a.dot(152, 196, { r: 8, color: c.green, alpha: k1 })
      a.dot(152, 324, { r: 8, color: c.green, alpha: k1 })
      a.line(152, 204, 152, 207, { color: c.green, width: 2, alpha: k1 })
      // 빛
      const kl = k(0.5, 1.2)
      const fx = ex + 142
      ;[248, 272].forEach((y) => {
        a.line(40, y, 152, y, { color: c.amber, width: 2, alpha: kl })
        a.line(152, y, fx, ey, { color: c.amber, width: 2, alpha: kl })
      })
      // 시각 신경
      const bs = [ex + 142 * Math.cos(0.35), ey + 142 * Math.sin(0.35)]
      a.poly([bs, [420, 322], [445, 326]], { color: c.ink, width: 8, alpha: k1 })
      // 이름표
      a.line(70, 150, 118, 198, { color: c.sub, width: 1.5, alpha: k(0.5, 1) })
      a.text('홍채', 55, 138, { size: 22, weight: 900, alpha: k(0.5, 1) })
      a.line(200, 88, 158, 190, { color: c.sub, width: 1.5, alpha: k(4, 4.5) })
      a.text('섬모체', 215, 75, { size: 22, weight: 900, color: c.green, alpha: k(4, 4.5) })
      a.line(80, 405, 146, 318, { color: c.sub, width: 1.5, alpha: k(4, 4.5) })
      a.text('수정체', 70, 425, { size: 22, weight: 900, color: c.math, alpha: k(4, 4.5) })
      const k3 = k(8, 8.5)
      a.line(430, 155, 368, 178, { color: c.sub, width: 1.5, alpha: k3 })
      a.text('망막', 438, 150, { size: 22, weight: 900, color: c.red, alpha: k3 })
      a.dot(fx, ey, { r: 7, color: c.ink, alpha: k3 })
      a.line(400, 258, 418, 252, { color: c.sub, width: 1.5, alpha: k3 })
      a.text('황반', 424, 248, { size: 22, weight: 900, alpha: k3 })
      a.line(388, 316, 418, 368, { color: c.sub, width: 1.5, alpha: k3 })
      a.text('맹점', 424, 380, { size: 22, weight: 900, alpha: k3 })
      a.text('시각 신경', 452, 326, { size: 22, weight: 800, color: c.sub, alpha: k3 })
      // 오른쪽 설명
      a.text('밝은 곳', 575, 95, { size: 22, weight: 900, color: c.amber, alpha: k(1, 1.5) })
      a.text('→ 동공이 작아짐', 575, 130, { size: 22, weight: 800, alpha: k(2.4, 2.9) })
      a.text('가까운 곳', 575, 200, { size: 22, weight: 900, color: c.green, alpha: k(4.3, 4.8) })
      a.text('→ 섬모체 수축', 575, 235, { size: 22, weight: 800, alpha: k(4.6, 5.1) })
      a.text('→ 수정체 두꺼워짐', 575, 270, { size: 22, weight: 800, alpha: k(5.6, 6.1) })
      a.text('황반: 시각 세포 많음', 575, 420, { size: 22, weight: 800, alpha: k(8.8, 9.3) })
      a.text('맹점: 시각 세포 없음', 575, 455, { size: 22, weight: 800, alpha: k(9.3, 9.8) })
    },
  }

  S['ms3-nerve'] = {
    len: 12,
    steps: [
      [0, '자극 → 감각 뉴런 → <b>연합 뉴런</b>(뇌 · 척수) → 운동 뉴런'],
      [4, '공을 보고 잡기: <b>대뇌</b>가 판단하는 의식적 반응'],
      [8, '뜨거운 것에서 손 떼기: <b>척수</b>가 중추, 대뇌를 안 거쳐요'],
    ],
    draw(a) {
      const { c, k, lin } = a
      chain(a, ['자극', '감각 뉴런', '연합 뉴런', '운동 뉴런', '반응'], 48, 22, 30, 400, 0.2, 0.5, { hi: c.math })
      const kn = k(3.2, 3.7)
      const brain = chipC(a, 400, 160, '대뇌', { size: 24, alpha: kn, hi: c.math })
      const cord = chipC(a, 400, 330, '척수', { size: 24, alpha: kn, hi: c.red })
      chipC(a, 110, 160, '눈', { size: 24, alpha: kn })
      chipC(a, 110, 330, '손 피부', { size: 24, alpha: kn })
      chipC(a, 690, 330, '팔 근육', { size: 24, alpha: kn })
      // 의식적 반응
      const p1 = lin(4.3, 5.3)
      const p2 = lin(5.3, 6)
      const p3 = lin(6, 7)
      const ok1 = k(4.2, 4.4)
      a.arrow(140, 160, 400 - brain[0] - 6, 160, { color: c.math, width: 4, head: 12, p: p1, alpha: ok1 })
      a.text('감각 신경', 255, 135, { size: 22, weight: 800, align: 'center', color: c.math, alpha: k(4.6, 5) })
      a.arrow(400, 160 + brain[1] + 4, 400, 330 - cord[1] - 6, { color: c.math, width: 4, head: 12, p: p2, alpha: ok1 * (p2 > 0 ? 1 : 0) })
      a.arrow(400 + cord[0] + 6, 318, 690 - 60, 318, { color: c.math, width: 4, head: 12, p: p3, alpha: ok1 * (p3 > 0 ? 1 : 0) })
      a.text('운동 신경', 545, 296, { size: 22, weight: 800, align: 'center', alpha: k(6.4, 6.8) })
      a.text('공 보고 잡기 = 의식적 반응', 470, 210, { size: 22, weight: 900, color: c.math, alpha: k(6.8, 7.3) })
      // 무조건 반사
      const r1 = lin(8.3, 9.1)
      const r2 = lin(9.1, 9.9)
      const ok2 = k(8.2, 8.4)
      a.arrow(110 + 50, 342, 400 - cord[0] - 6, 342, { color: c.red, width: 4, head: 12, p: r1, alpha: ok2 })
      a.text('감각 신경', 255, 366, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(8.6, 9) })
      a.arrow(400 + cord[0] + 6, 342, 690 - 60, 342, { color: c.red, width: 4, head: 12, p: r2, alpha: ok2 * (r2 > 0 ? 1 : 0) })
      a.text('뜨거운 냄비 → 손 떼기', 130, 400, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(8.4, 8.9) })
      a.text('무조건 반사: 대뇌를 거치지 않아 빨라요', 400, 432, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.red,
        alpha: k(10, 10.5),
      })
      a.text('연수: 재채기 · 기침     중간뇌: 동공 반사', 400, 467, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(10.6, 11.1),
      })
    },
  }

  S['ms3-hormone'] = {
    len: 11,
    steps: [
      [0, '호르몬: 내분비샘 → <b>혈액</b> → 표적 기관에만 작용'],
      [3.5, '혈당이 높으면 이자에서 <b>인슐린</b>: 포도당 → 글리코젠'],
      [7, '혈당이 낮으면 <b>글루카곤</b>: 글리코젠 → 포도당'],
    ],
    draw(a) {
      const { c, k, lin } = a
      chain(a, ['내분비샘', '혈액', '표적 기관'], 48, 22, 40, 400, 0.2, 0.6, { hi: c.math })
      const gx = (u) => 80 + u * 64
      const gy = (v) => 205 - v * 70
      const kg = k(1.6, 2.1)
      a.text('혈당량', 80, 100, { size: 22, weight: 800, color: c.sub, alpha: kg })
      a.line(80, 115, 80, 300, { color: c.ink, width: 2, alpha: kg })
      a.line(80, 300, 720, 300, { color: c.ink, width: 2, alpha: kg })
      a.line(80, 205, 720, 205, { color: c.green, width: 2, dash: [6, 6], alpha: kg })
      a.text('정상', 72, 205, { size: 22, weight: 800, align: 'right', color: c.green, alpha: kg })
      const f = (u) => {
        if (u < 1.5) return 0
        if (u < 3) return Math.sin(((u - 1.5) / 1.5) * (PI / 2))
        if (u < 5) return Math.cos(((u - 3) / 2) * (PI / 2))
        if (u < 6) return 0
        if (u < 7.5) return -Math.sin(((u - 6) / 1.5) * (PI / 2))
        if (u < 9.5) return -Math.cos(((u - 7.5) / 2) * (PI / 2))
        return 0
      }
      const seg = (u0, u1, col, p) => {
        if (p <= 0) return
        const pts = []
        for (let i = 0; i <= 30; i++) {
          const u = u0 + ((u1 - u0) * i) / 30
          pts.push([gx(u), gy(f(u))])
        }
        a.poly(pts, { color: col, width: 4, p })
      }
      seg(0, 3, c.amber, lin(2.2, 3.4))
      seg(3, 5, c.math, lin(4.2, 5.4))
      seg(5, 7.5, c.amber, lin(7, 8))
      seg(7.5, 10, c.red, lin(8.2, 9.4))
      a.text('식사', gx(1.5), 325, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2.2, 2.6) })
      a.text('인슐린 ↑', gx(4), 325, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(4.2, 4.6) })
      a.text('굶음', gx(6), 325, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(7, 7.4) })
      a.text('글루카곤 ↑', gx(8.5), 325, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(8.2, 8.6) })
      const b1 = k(5.2, 5.7)
      a.box(40, 355, 350, 115, { stroke: c.math, width: 2, r: 10, alpha: b1 })
      a.text('혈당량이 높을 때', 60, 382, { size: 22, weight: 900, color: c.math, alpha: b1 })
      a.text('이자 → 인슐린', 60, 416, { size: 22, weight: 800, alpha: b1 })
      a.text('간: 포도당 → 글리코젠', 60, 450, { size: 22, weight: 800, alpha: b1 })
      const b2 = k(9.4, 9.9)
      a.box(410, 355, 350, 115, { stroke: c.red, width: 2, r: 10, alpha: b2 })
      a.text('혈당량이 낮을 때', 430, 382, { size: 22, weight: 900, color: c.red, alpha: b2 })
      a.text('이자 → 글루카곤', 430, 416, { size: 22, weight: 800, alpha: b2 })
      a.text('간: 글리코젠 → 포도당', 430, 450, { size: 22, weight: 800, alpha: b2 })
    },
  }

  // ───── 생식과 유전
  S['ms3-division'] = {
    len: 12,
    steps: [
      [0, '체세포 분열: 중기에 가운데 늘어선 뒤 <b>딸세포 2개</b>, 수 그대로'],
      [4.5, '감수 분열: 상동 염색체가 갈라져 수가 <b>절반</b>, 딸세포 4개'],
      [8.5, '양파 뿌리 관찰: 고정 → 해리 → 염색 → 눌러 펴기'],
    ],
    draw(a) {
      const { c, k } = a
      const A = c.math
      const B = c.red
      // 체세포 분열
      const k1 = k(0, 0.5)
      a.text('체세포 분열', 40, 45, { size: 24, weight: 900, color: c.math, alpha: k1 })
      cell(a, 120, 125, 55, k1)
      chromo(a, 100, 105, 26, A, true, k1)
      chromo(a, 140, 110, 26, B, true, k1)
      chromo(a, 105, 148, 16, A, true, k1)
      chromo(a, 140, 150, 16, B, true, k1)
      const km = k(1, 1.5)
      a.arrow(185, 125, 255, 125, { color: c.sub, width: 3, head: 10, alpha: km })
      cell(a, 320, 125, 58, km)
      a.line(320, 70, 320, 180, { color: c.sub, width: 1.5, dash: [4, 4], alpha: km })
      ;[
        [86, 26, A],
        [114, 26, B],
        [138, 16, A],
        [158, 16, B],
      ].forEach(([y, l, col]) => chromo(a, 320, y, l, col, true, km))
      const kd = k(2, 2.6)
      a.arrow(388, 125, 458, 125, { color: c.sub, width: 3, head: 10, alpha: kd })
      ;[530, 660].forEach((x) => {
        cell(a, x, 125, 45, kd)
        chromo(a, x - 18, 115, 26, A, false, kd)
        chromo(a, x - 4, 118, 26, B, false, kd)
        chromo(a, x + 12, 132, 16, A, false, kd)
        chromo(a, x + 24, 132, 16, B, false, kd)
      })
      a.text('중기', 320, 200, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: km })
      a.text('4개 → 4개씩, 딸세포 2개', 595, 200, { size: 22, weight: 900, align: 'center', color: c.math, alpha: k(3, 3.5) })
      // 감수 분열
      const k2 = k(4.5, 5)
      a.line(40, 225, 760, 225, { color: c.rule, width: 2, alpha: k2 })
      a.text('감수 분열', 40, 255, { size: 24, weight: 900, color: c.red, alpha: k2 })
      cell(a, 110, 330, 52, k2)
      chromo(a, 92, 315, 26, A, true, k2)
      chromo(a, 108, 315, 26, B, true, k2)
      chromo(a, 112, 355, 16, A, true, k2)
      chromo(a, 128, 355, 16, B, true, k2)
      a.text('2가 염색체', 110, 400, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(5, 5.5) })
      const ka = k(5.6, 6.2)
      a.arrow(168, 315, 238, 290, { color: c.sub, width: 3, head: 10, alpha: ka })
      a.arrow(168, 345, 238, 368, { color: c.sub, width: 3, head: 10, alpha: ka })
      cell(a, 280, 285, 36, ka)
      chromo(a, 270, 285, 26, A, true, ka)
      chromo(a, 292, 288, 16, B, true, ka)
      cell(a, 280, 372, 36, ka)
      chromo(a, 270, 372, 26, B, true, ka)
      chromo(a, 292, 375, 16, A, true, ka)
      const kb = k(6.6, 7.2)
      a.arrow(322, 285, 392, 285, { color: c.sub, width: 3, head: 10, alpha: kb })
      a.arrow(322, 372, 392, 372, { color: c.sub, width: 3, head: 10, alpha: kb })
      const four = [
        [430, 285, A, B],
        [500, 285, A, B],
        [430, 372, B, A],
        [500, 372, B, A],
      ]
      four.forEach(([x, y, l, s]) => {
        cell(a, x, y, 30, kb)
        chromo(a, x - 7, y, 26, l, false, kb)
        chromo(a, x + 9, y + 3, 16, s, false, kb)
      })
      a.text('4개 → 2개씩', 660, 290, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(7.3, 7.8) })
      a.text('딸세포 4개', 660, 325, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(7.3, 7.8) })
      a.text('수가 절반', 660, 360, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(7.3, 7.8) })
      // 양파 뿌리 관찰
      const k3 = k(8.5, 9)
      a.line(40, 420, 760, 420, { color: c.rule, width: 2, alpha: k3 })
      a.text('양파 뿌리', 40, 455, { size: 22, weight: 900, alpha: k3 })
      chain(a, ['고정', '해리', '염색', '눌러 펴기'], 455, 22, 36, 450, 8.7, 0.5, { hi: c.amber })
    },
  }

  S['ms3-mendel'] = {
    len: 12,
    steps: [
      [0, '순종 RR × rr → 잡종 1대 Rr은 모두 <b>둥근</b> 모양(우성)'],
      [4, '잡종 1대를 자가 수분: 생식세포는 R와 r가 <b>반씩</b>'],
      [8, 'RR : Rr : rr = 1 : 2 : 1, 둥근 : 주름진 = <b>3 : 1</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const k1 = k(0, 0.5)
      pea(a, 80, 70, 22, true, k1)
      a.text('RR', 110, 70, { size: 24, weight: 900, alpha: k1 })
      a.text('×', 170, 70, { size: 26, weight: 900, align: 'center', alpha: k1 })
      pea(a, 220, 70, 22, false, k(0.4, 0.9))
      a.text('rr', 250, 70, { size: 24, weight: 900, alpha: k(0.4, 0.9) })
      const k2 = k(1.2, 1.7)
      a.arrow(165, 102, 165, 148, { color: c.sub, width: 3, head: 10, alpha: k2 })
      pea(a, 140, 180, 22, true, k2)
      a.text('Rr', 170, 180, { size: 24, weight: 900, alpha: k2 })
      a.text('잡종 1대: 모두 둥근', 40, 228, { size: 22, weight: 900, color: c.sci, alpha: k(2, 2.5) })
      const k3 = k(4, 4.5)
      a.arrow(165, 252, 165, 296, { color: c.sub, width: 3, head: 10, alpha: k3 })
      a.text('자가 수분', 180, 274, { size: 22, weight: 800, color: c.sub, alpha: k3 })
      a.text('생식세포 R : r = 1 : 1', 40, 330, { size: 22, weight: 900, alpha: k(4.4, 4.9) })
      // 바둑판
      const kh = k(4.6, 5.2)
      a.text('Rr × Rr', 600, 82, { size: 24, weight: 900, align: 'center', alpha: kh })
      ;[
        ['R', 530],
        ['r', 670],
      ].forEach(([s, x]) => {
        a.box(x - 70, 110, 140, 56, { fill: c.paper2, r: 0, alpha: kh })
        a.text(s, x, 138, { size: 26, weight: 900, align: 'center', color: c.sci, alpha: kh })
      })
      ;[
        ['R', 235],
        ['r', 365],
      ].forEach(([s, y]) => {
        a.box(390, y - 65, 70, 130, { fill: c.paper2, r: 0, alpha: kh })
        a.text(s, 425, y, { size: 26, weight: 900, align: 'center', color: c.sci, alpha: kh })
      })
      const cells = [
        ['RR', 530, 235, true],
        ['Rr', 670, 235, true],
        ['Rr', 530, 365, true],
        ['rr', 670, 365, false],
      ]
      cells.forEach(([g, x, y, round], i) => {
        const al = k(5.6 + i * 0.5, 6.1 + i * 0.5)
        pea(a, x - 32, y, 24, round, al)
        a.text(g, x + 22, y, { size: 26, weight: 900, align: 'center', color: round ? c.ink : c.red, alpha: al })
      })
      for (let i = 0; i <= 2; i++) {
        a.line(460 + i * 140, 110, 460 + i * 140, 430, { color: c.ink, width: 2, alpha: kh })
        a.line(390, 170 + i * 130, 740, 170 + i * 130, { color: c.ink, width: 2, alpha: kh })
      }
      a.box(602, 302, 136, 126, { stroke: c.red, width: 4, r: 4, alpha: k(8.4, 8.9) })
      a.text('RR : Rr : rr = 1 : 2 : 1', 40, 400, { size: 22, weight: 900, alpha: k(8.2, 8.7) })
      a.text('둥근 : 주름진 = 3 : 1', 40, 445, { size: 24, weight: 900, color: c.sci, alpha: k(8.8, 9.3) })
    },
  }

  S['ms3-human'] = {
    len: 11,
    steps: [
      [0, 'A와 B는 O에 <b>우성</b>, A와 B 사이엔 우열이 없어 AB형'],
      [3.5, 'AB형 × A형(AO): A형 1/2, AB형 1/4, B형 1/4'],
      [7, '적록 색맹: 아들의 X는 <b>어머니</b>에게서 받아요'],
    ],
    draw(a) {
      const { c, k } = a
      const k1 = k(0, 0.5)
      a.text('AB형 × A형(AO)', 220, 48, { size: 24, weight: 900, align: 'center', alpha: k1 })
      ;[
        ['A', 185],
        ['B', 315],
      ].forEach(([s, x]) => {
        a.box(x - 65, 80, 130, 50, { fill: c.paper2, r: 0, alpha: k1 })
        a.text(s, x, 105, { size: 26, weight: 900, align: 'center', color: c.sci, alpha: k1 })
      })
      ;[
        ['A', 190],
        ['O', 310],
      ].forEach(([s, y]) => {
        a.box(60, y - 60, 60, 120, { fill: c.paper2, r: 0, alpha: k1 })
        a.text(s, 90, y, { size: 26, weight: 900, align: 'center', color: c.sci, alpha: k1 })
      })
      const cells = [
        ['AA', 'A형', 185, 190],
        ['AB', 'AB형', 315, 190],
        ['AO', 'A형', 185, 310],
        ['BO', 'B형', 315, 310],
      ]
      cells.forEach(([g, p, x, y], i) => {
        const al = k(1 + i * 0.5, 1.5 + i * 0.5)
        if (g === 'AB') a.box(252, 132, 126, 116, { fill: c.amber, r: 0, alpha: 0.3 * al })
        a.text(g, x, y - 18, { size: 26, weight: 900, align: 'center', alpha: al })
        a.text(p, x, y + 22, { size: 22, weight: 800, align: 'center', color: g === 'AB' ? c.amber : c.sub, alpha: al })
      })
      for (let i = 0; i <= 2; i++) {
        a.line(120 + i * 130, 80, 120 + i * 130, 370, { color: c.ink, width: 2, alpha: k1 })
        a.line(60, 130 + i * 120, 380, 130 + i * 120, { color: c.ink, width: 2, alpha: k1 })
      }
      a.text('A형 1/2, AB형 1/4, B형 1/4', 220, 405, { size: 22, weight: 900, align: 'center', color: c.sci, alpha: k(3.6, 4.1) })
      // 적록 색맹
      const k3 = k(7, 7.5)
      a.line(400, 40, 400, 460, { color: c.rule, width: 2, alpha: k3 })
      a.text('적록 색맹 (X′: 색맹 유전자)', 595, 48, { size: 22, weight: 900, align: 'center', alpha: k3 })
      chipC(a, 510, 110, '어머니 XX′', { size: 22, alpha: k3 })
      chipC(a, 690, 110, '아버지 XY', { size: 22, alpha: k3 })
      a.line(510, 132, 510, 175, { color: c.sub, width: 2, alpha: k3 })
      a.line(690, 132, 690, 175, { color: c.sub, width: 2, alpha: k3 })
      a.line(465, 175, 735, 175, { color: c.sub, width: 2, alpha: k3 })
      const kids = [
        ['XX', 465, '딸', '정상'],
        ['XX′', 555, '딸', '정상'],
        ['XY', 645, '아들', '정상'],
        ['X′Y', 735, '아들', '색맹'],
      ]
      kids.forEach(([g, x, s, p], i) => {
        const al = k(7.6 + i * 0.4, 8 + i * 0.4)
        a.line(x, 175, x, 238, { color: c.sub, width: 2, alpha: al })
        chipC(a, x, 260, g, { size: 22, pad: 10, alpha: al, stroke: p === '색맹' ? c.red : c.ink, bw: p === '색맹' ? 3 : 2 })
        a.text(s, x, 305, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: al })
        a.text(p, x, 340, { size: 22, weight: 900, align: 'center', color: p === '색맹' ? c.red : c.ink, alpha: al })
      })
      a.text('아들의 X′는 어머니에게서', 595, 400, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(9.5, 10) })
      a.text('남자는 X가 하나라 X′ 하나만 있어도 색맹', 595, 440, { size: 22, weight: 900, align: 'center', alpha: k(10, 10.4) })
    },
  }
})()

// mso2 중2 사회② 개념 장면: 단면도 · 흐름도 · 막대 · 그래프로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 가운데(cx) 기준 chip
  const chipC = (a, cx, y, s, o = {}) => {
    const w = tw(a, s, o.size || 26, o.weight || 800) + (o.pad ?? 14) * 2
    chip(a, cx - w / 2, y, s, o)
    return [cx - w / 2, w]
  }
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 [x, w] 목록
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 두 줄 카드: 제목(굵게) + 아랫줄
  function card(a, x, y, w, h, title, sub, o = {}) {
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.box(x, y, w, h, { fill: a.c.paper2, r: 12, alpha: al })
    if (o.hi) a.box(x, y, w, h, { fill: o.hi, r: 12, alpha: 0.25 * al })
    a.box(x, y, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 12, alpha: al, dash: o.dash })
    const cx = x + w / 2
    if (sub) {
      a.text(title, cx, y + h / 2 - 16, { size: o.size || 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
      a.text(sub, cx, y + h / 2 + 18, { size: o.sub || 22, weight: 700, align: 'center', color: a.c.sub, alpha: al })
    } else a.text(title, cx, y + h / 2, { size: o.size || 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
  }
  // 세 줄 카드: 제목 + 두 줄
  function card3(a, x, y, w, h, title, l1, l2, o = {}) {
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.box(x, y, w, h, { fill: a.c.paper2, r: 12, alpha: al })
    a.box(x, y, w, h, { stroke: o.stroke || a.c.ink, width: 2, r: 12, alpha: al })
    const cx = x + w / 2
    a.text(title, cx, y + 26, { size: 26, weight: 900, align: 'center', color: o.color || a.c.ink, alpha: al })
    a.text(l1, cx, y + h / 2 + 4, { size: 22, weight: 800, align: 'center', alpha: al })
    a.text(l2, cx, y + h - 24, { size: 22, weight: 800, align: 'center', color: a.c.sub, alpha: al })
  }
  // 아직 안 보일 때(p · alpha가 0)는 점도 찍지 않는 화살표
  function arr(a, x1, y1, x2, y2, o = {}) {
    if ((o.p ?? 1) <= 0.01 || (o.alpha ?? 1) <= 0.01) return
    a.arrow(x1, y1, x2, y2, o)
  }
  function both(a, x1, y1, x2, y2, o = {}) {
    arr(a, x1, y1, x2, y2, { ...o, p: 1 })
    arr(a, x2, y2, x1, y1, { ...o, p: 1 })
  }
  // 상자 낱말 줄 사이에 화살표
  function chain(a, xs, y, al, col) {
    for (let i = 0; i + 1 < xs.length; i++) {
      const x1 = xs[i][0] + xs[i][1] + 5
      const x2 = xs[i + 1][0] - 5
      arr(a, x1, y, x2, y, { color: col || a.c.sub, width: 3, head: 10, alpha: al })
    }
  }

  // ───── 지리
  S['mso2-korea'] = {
    len: 11,
    steps: [
      [0, '<b>영역</b> = 영토 + 영해(기선에서 12해리) + 영공'],
      [4, '동해안 대부분은 <b>통상 기선</b>, 섬 많은 서 · 남해안은 <b>직선 기선</b>'],
      [7.5, '<b>배타적 경제 수역</b>: 200해리까지 중 영해를 뺀 바다'],
    ],
    draw(a) {
      const { c, k } = a
      // 옆에서 본 영역(거리 비율은 실제와 달라요)
      const g = k(0, 0.6)
      a.box(220, 200, 540, 60, { fill: c.soc, r: 0, alpha: 0.15 * g })
      a.line(220, 200, 760, 200, { color: c.soc, width: 3, alpha: g })
      a.box(40, 160, 180, 100, { fill: c.amber, r: 6, alpha: 0.3 * g })
      a.box(40, 160, 180, 100, { stroke: c.amber, width: 2, r: 6, alpha: g })
      a.text('영토', 130, 210, { size: 26, weight: 900, align: 'center', alpha: g })
      const s = k(0.8, 1.4)
      a.box(220, 200, 110, 60, { fill: c.soc, r: 0, alpha: 0.35 * s })
      a.text('영해', 275, 230, { size: 24, weight: 900, align: 'center', alpha: s })
      const sk = k(1.8, 2.4)
      if (sk > 0.01)
        a.poly(
          [
            [40, 156],
            [40, 40],
            [330, 40],
            [330, 196],
          ],
          { color: c.sub, width: 2, dash: [8, 6], alpha: sk },
        )
      a.text('영공', 185, 80, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: sk })
      a.text('영토 · 영해 위 하늘', 185, 118, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: sk })
      // 거리 눈금
      const sc = k(1, 1.6)
      a.line(220, 275, 760, 275, { color: c.sub, width: 2, alpha: sc })
      a.line(220, 267, 220, 283, { color: c.red, width: 3, alpha: sc })
      a.text('기선', 220, 296, { size: 22, weight: 900, align: 'center', color: c.red, alpha: sc })
      a.line(330, 267, 330, 283, { color: c.sub, width: 3, alpha: sc })
      a.text('12해리', 330, 296, { size: 22, weight: 800, align: 'center', alpha: sc })
      // 배타적 경제 수역
      const e = k(7.6, 8.2)
      a.box(330, 200, 370, 60, { fill: c.green, r: 0, alpha: 0.3 * e })
      a.text('배타적 경제 수역', 515, 230, { size: 24, weight: 900, align: 'center', color: c.green, alpha: e })
      a.line(700, 267, 700, 283, { color: c.sub, width: 3, alpha: e })
      a.text('200해리', 700, 296, { size: 22, weight: 800, align: 'center', alpha: e })
      a.text('200해리까지 중 영해를 뺀 바다', 545, 120, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(8.4, 8.9) })
      a.text('다른 나라 배도 지나갈 수 있어요', 545, 160, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9, 9.5) })
      // 통상 기선
      const l = k(4, 4.6)
      a.text('통상 기선 · 동해안 대부분', 210, 335, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: l })
      if (l > 0.01) {
        a.box(50, 352, 320, 78, { fill: c.soc, r: 6, alpha: 0.15 * l })
        const coast = []
        for (let x = 370; x >= 50; x -= 10) coast.push([x, 392 + 5 * Math.sin(x / 25)])
        a.fillPoly([[50, 352], [370, 352], ...coast], c.amber, 0.3 * l)
        a.poly(coast, { color: c.red, width: 4, alpha: l })
      }
      a.text('썰물 때 해안선이 기선', 210, 455, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(4.6, 5.1) })
      // 직선 기선
      const r = k(5.2, 5.8)
      a.text('직선 기선 · 서 · 남해안', 590, 335, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: r })
      if (r > 0.01) {
        a.box(430, 352, 320, 78, { fill: c.soc, r: 6, alpha: 0.15 * r })
        const jag = []
        for (let i = 0; i <= 16; i++) jag.push([750 - i * 20, i % 2 ? 372 : 402])
        a.fillPoly([[430, 352], [750, 352], ...jag], c.amber, 0.3 * r)
        const isl = [
          [452, 420],
          [540, 424],
          [628, 421],
          [728, 418],
        ]
        isl.forEach(([x, y]) => a.dot(x, y, { r: 8, color: c.amber, alpha: r }))
        a.poly(isl, { color: c.red, width: 4, alpha: k(5.8, 6.3), p: k(5.8, 6.6) })
      }
      a.text('가장 바깥 섬을 이은 선', 590, 455, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(6.4, 6.9) })
    },
  }

  S['mso2-nature'] = {
    len: 11,
    steps: [
      [0, '<b>동고서저</b>: 동쪽이 높아 큰 하천은 황해 · 남해로 흘러요.'],
      [4, '겨울 <b>북서 계절풍</b>은 춥고 건조, 여름 계절풍은 덥고 습해요.'],
      [7.5, '산을 넘어 내려온 북동풍 → 영서가 덥고 건조(<b>높새바람</b>)'],
    ],
    draw(a) {
      const { c, k } = a
      // 서 → 동 단면
      const g = k(0, 0.7)
      a.box(40, 185, 60, 20, { fill: c.soc, r: 0, alpha: 0.35 * g })
      a.box(660, 185, 100, 20, { fill: c.soc, r: 0, alpha: 0.35 * g })
      const land = [
        [100, 205],
        [100, 185],
        [250, 175],
        [400, 160],
        [520, 120],
        [590, 55],
        [640, 175],
        [660, 205],
      ]
      a.fillPoly(land, c.amber, 0.35 * g)
      a.poly(land.slice(1, 7), { color: c.amber, width: 3, alpha: g })
      a.text('황해', 70, 225, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: g })
      a.text('동해', 710, 225, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: g })
      a.text('서쪽', 50, 160, { size: 22, weight: 800, color: c.sub, alpha: g })
      a.text('동쪽', 750, 160, { size: 22, weight: 800, align: 'right', color: c.sub, alpha: g })
      const h = k(0.8, 1.3)
      a.text('태백산맥 (동쪽이 높음)', 590, 36, { size: 22, weight: 900, align: 'center', alpha: h })
      a.text('서쪽은 낮음', 250, 140, { size: 22, weight: 900, align: 'center', alpha: h })
      const rv = k(1.6, 2.8)
      const river = [
        [500, 127],
        [400, 160],
        [250, 175],
        [112, 184],
      ]
      a.poly(river, { color: c.soc, width: 4, p: rv })
      if (rv > 0.98) arr(a, 140, 182, 106, 185, { color: c.soc, width: 4, head: 13 })
      a.text('큰 하천 → 황해 · 남해', 330, 225, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: k(2.6, 3.1) })
      // 계절풍
      const w = k(4, 4.5)
      a.box(40, 245, 345, 110, { fill: c.paper2, r: 12, alpha: w })
      a.box(40, 245, 345, 110, { stroke: c.soc, width: 2, r: 12, alpha: w })
      arr(a, 70, 262, 140, 338, { color: c.soc, width: 5, head: 16, p: k(4.3, 5), alpha: w })
      a.text('겨울', 170, 270, { size: 26, weight: 900, alpha: w })
      a.text('북서 계절풍', 170, 303, { size: 24, weight: 800, alpha: w })
      a.text('춥고 건조', 170, 336, { size: 24, weight: 900, color: c.soc, alpha: w })
      const s = k(5.2, 5.7)
      a.box(415, 245, 345, 110, { fill: c.paper2, r: 12, alpha: s })
      a.box(415, 245, 345, 110, { stroke: c.red, width: 2, r: 12, alpha: s })
      arr(a, 735, 338, 665, 262, { color: c.red, width: 5, head: 16, p: k(5.5, 6.2), alpha: s })
      a.text('여름', 440, 270, { size: 26, weight: 900, alpha: s })
      a.text('남동 · 남서 계절풍', 440, 303, { size: 24, weight: 800, alpha: s })
      a.text('덥고 습함', 440, 336, { size: 24, weight: 900, color: c.red, alpha: s })
      // 높새바람
      const n = k(7.6, 8.1)
      a.text('높새바람 (늦봄~초여름)', 400, 372, { size: 24, weight: 900, align: 'center', color: c.red, alpha: n })
      a.fillPoly(
        [
          [270, 468],
          [400, 404],
          [530, 468],
        ],
        c.amber,
        0.35 * n,
      )
      const wp = k(8.2, 9.6)
      a.poly(
        [
          [720, 452],
          [560, 452],
          [400, 396],
          [240, 452],
          [120, 452],
        ],
        { color: c.red, width: 4, p: wp, alpha: n },
      )
      if (wp > 0.98) arr(a, 140, 452, 104, 452, { color: c.red, width: 4, head: 13 })
      a.text('영동 · 강릉 ← 북동풍', 655, 416, { size: 22, weight: 800, align: 'center', alpha: n })
      a.text('영서 · 춘천: 덥고 건조', 160, 416, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(9.4, 9.9) })
    },
  }

  S['mso2-central'] = {
    len: 11,
    steps: [
      [0, '서울 <b>도심</b>: 낮에는 붐비고 밤에는 비어요(인구 공동화).'],
      [4, '위성 도시에서 출퇴근하고, 수도권에 인구 절반 넘게 살아요.'],
      [7.5, '강원은 관광 · 고랭지 농업, 충청은 첨단 산업 · <b>행정 중심 복합 도시</b>'],
    ],
    draw(a) {
      const { c, k } = a
      // 도심 낮 · 밤 인구(가상)
      const g = k(0, 0.5)
      a.line(70, 260, 310, 260, { color: c.sub, width: 2, alpha: g })
      const b1 = k(0.5, 1.5)
      a.box(90, 260 - 190 * b1, 80, 190 * b1, { fill: c.soc, r: 4, alpha: 0.8 * g })
      a.text('30만', 130, 52, { size: 24, weight: 900, align: 'center', alpha: k(1.3, 1.7) })
      const b2 = k(1.8, 2.4)
      a.box(210, 260 - 32 * b2, 80, 32 * b2, { fill: c.amber, r: 4, alpha: 0.8 * g })
      a.text('5만', 250, 210, { size: 24, weight: 900, align: 'center', alpha: k(2.2, 2.6) })
      a.text('낮 인구', 130, 282, { size: 22, weight: 800, align: 'center', alpha: g })
      a.text('상주인구', 250, 282, { size: 22, weight: 800, align: 'center', alpha: g })
      a.text('도심의 낮 · 밤(가상)', 190, 314, { size: 22, weight: 900, align: 'center', color: c.sub, alpha: k(2.6, 3) })
      // 위성 도시 → 도심
      const m = k(4, 4.5)
      a.dot(580, 155, { r: 50, color: c.soc, alpha: 0.2 * m })
      a.ring(580, 155, 50, { color: c.soc, width: 3, alpha: m })
      a.text('도심', 580, 155, { size: 26, weight: 900, align: 'center', alpha: m })
      const sat = [
        [450, 60],
        [710, 60],
        [450, 250],
        [710, 250],
      ]
      sat.forEach(([x, y], i) => {
        const al = k(4.4 + i * 0.3, 4.8 + i * 0.3)
        chipC(a, x, y, '위성 도시', { size: 22, pad: 12, alpha: al })
        const dx = 580 - x
        const dy = 155 - y
        const L = Math.hypot(dx, dy)
        const ux = dx / L
        const uy = dy / L
        arr(a, x + ux * 50, y + uy * 50, 580 - ux * 56, 155 - uy * 56, {
          color: c.soc,
          width: 3,
          head: 11,
          alpha: al,
          p: k(4.7 + i * 0.3, 5.2 + i * 0.3),
        })
      })
      a.text('수도권: 인구 절반 넘게', 580, 308, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(6, 6.5) })
      // 강원 · 충청
      card3(a, 40, 345, 350, 125, '강원', '교통 발달 → 관광객 증가', '고랭지 농업 · 석탄 → 관광', {
        alpha: k(7.6, 8.1),
        stroke: c.green,
        color: c.green,
      })
      card3(a, 410, 345, 350, 125, '충청', '수도권 공장 · 첨단 산업', '세종: 행정 중심 복합 도시', {
        alpha: k(8.6, 9.1),
        stroke: c.soc,
        color: c.soc,
      })
    },
  }

  S['mso2-south'] = {
    len: 11,
    steps: [
      [0, '원료를 배로 들여오고 제품을 수출하기 좋은 <b>바닷가</b>에 공장이 모여요.'],
      [3.5, '포항 · 광양 제철, 울산 · 여수 석유 화학, 거제 조선, 구미는 내륙'],
      [7.5, '제주도: 물이 잘 빠지는 <b>현무암</b> → 논보다 밭농사'],
    ],
    draw(a) {
      const { c, k } = a
      card(a, 40, 45, 110, 90, '외국', '원료', { alpha: k(0, 0.5) })
      card(a, 300, 45, 200, 90, '바닷가 공장', '항구 가까이', { alpha: k(0.5, 1), stroke: c.soc, color: c.soc })
      card(a, 650, 45, 110, 90, '외국', '시장', { alpha: k(0, 0.5) })
      const p1 = k(1.2, 2)
      arr(a, 156, 90, 294, 90, { color: c.soc, width: 4, head: 13, p: p1 })
      a.text('원료 수입', 225, 66, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: p1 })
      a.text('배로', 225, 114, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p1 })
      const p2 = k(2.2, 3)
      arr(a, 506, 90, 644, 90, { color: c.green, width: 4, head: 13, p: p2 })
      a.text('제품 수출', 575, 66, { size: 22, weight: 900, align: 'center', color: c.green, alpha: p2 })
      a.text('배로', 575, 114, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p2 })
      // 공업 도시
      const cities = [
        [30, 160, 170, '포항', '제철'],
        [220, 160, 360, '울산', '자동차 · 조선 · 석유 화학'],
        [600, 160, 170, '거제', '조선'],
        [30, 250, 170, '창원', '기계'],
        [220, 250, 170, '광양', '제철'],
        [410, 250, 170, '여수', '석유 화학'],
        [600, 250, 170, '구미', '전자 · 내륙'],
      ]
      cities.forEach(([x, y, w, t, s], i) => {
        const inland = t === '구미'
        card(a, x, y, w, 76, t, s, {
          size: 24,
          alpha: k(3.6 + i * 0.35, 4 + i * 0.35),
          stroke: inland ? c.sub : c.soc,
          dash: inland ? [7, 5] : undefined,
          color: inland ? c.sub : c.ink,
        })
      })
      // 제주
      const j = k(7.6, 8.1)
      a.text('제주도', 400, 362, { size: 26, weight: 900, align: 'center', color: c.green, alpha: j })
      const list = ['화산섬', '현무암', '물이 잘 빠짐', '논보다 밭농사']
      const xs = rowXs(a, list, 22, 40, 400, 10)
      list.forEach((s, i) =>
        chip(a, xs[i][0], 408, s, { size: 22, pad: 10, alpha: k(8 + i * 0.4, 8.4 + i * 0.4), stroke: i === 3 ? c.green : c.ink }),
      )
      chain(a, xs, 408, k(9.4, 9.8), c.green)
      a.text('바람이 강해 돌담 · 세계 자연 유산', 400, 458, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9.8, 10.3) })
    },
  }

  S['mso2-north'] = {
    len: 11,
    steps: [
      [0, '<b>개마고원</b>은 한반도의 지붕, 백두산 <b>천지</b>는 칼데라호'],
      [3.5, '<b>비무장 지대</b>: 군사 분계선에서 남북 2km씩, 폭 4km'],
      [7.5, '개성 공업 지구: 남한 자본 · 기술 + 북한 노동력 (2016년 중단)'],
    ],
    draw(a) {
      const { c, k } = a
      card(a, 40, 50, 320, 100, '개마고원', '높고 평평한 땅 · 한반도의 지붕', { alpha: k(0, 0.6), stroke: c.amber, color: c.amber })
      // 칼데라 단면
      const v = k(1, 1.6)
      const mt = [
        [420, 160],
        [500, 62],
        [515, 62],
        [530, 84],
        [560, 96],
        [590, 84],
        [605, 62],
        [620, 62],
        [700, 160],
      ]
      a.fillPoly(mt, c.amber, 0.35 * v)
      a.poly(mt, { color: c.amber, width: 3, alpha: v })
      const wv = k(1.8, 2.4)
      a.fillPoly(
        [
          [522, 72],
          [598, 72],
          [590, 84],
          [560, 96],
          [530, 84],
        ],
        c.soc,
        0.7 * wv,
      )
      a.text('백두산 천지', 560, 36, { size: 22, weight: 900, align: 'center', alpha: v })
      a.text('꼭대기가 내려앉은 곳에 물이 고인 칼데라호', 560, 184, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.soc,
        alpha: k(2.2, 2.7),
      })
      // 비무장 지대
      const d = k(3.6, 4.2)
      a.box(160, 210, 460, 120, { fill: c.green, r: 6, alpha: 0.22 * d })
      a.box(160, 210, 460, 120, { stroke: c.green, width: 2, r: 6, alpha: d })
      a.line(160, 270, 620, 270, { color: c.red, width: 4, dash: [12, 8], alpha: d })
      a.text('북', 130, 228, { size: 24, weight: 900, align: 'center', alpha: d })
      a.text('남', 130, 312, { size: 24, weight: 900, align: 'center', alpha: d })
      a.text('북쪽 2km', 635, 228, { size: 22, weight: 800, alpha: k(4.4, 4.9) })
      a.text('군사 분계선', 635, 270, { size: 22, weight: 900, color: c.red, alpha: d })
      a.text('남쪽 2km', 635, 312, { size: 22, weight: 800, alpha: k(4.9, 5.4) })
      a.text('비무장 지대 (폭 4km)', 390, 240, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(5.5, 6) })
      a.text('생태계가 잘 보전됨', 390, 302, { size: 22, weight: 800, align: 'center', alpha: k(6.2, 6.7) })
      // 개성 공업 지구
      const list = ['남한 자본 · 기술', '북한 노동력', '개성 공업 지구']
      const xs = rowXs(a, list, 24, 60, 400, 14)
      chip(a, xs[0][0], 395, list[0], { size: 24, alpha: k(7.6, 8), stroke: c.soc })
      chip(a, xs[1][0], 395, list[1], { size: 24, alpha: k(8, 8.4), stroke: c.amber })
      chip(a, xs[2][0], 395, list[2], { size: 24, alpha: k(8.6, 9), hi: c.green, stroke: c.green })
      a.text('+', xs[0][0] + xs[0][1] + 30, 395, { size: 28, weight: 900, align: 'center', alpha: k(8, 8.4) })
      arr(a, xs[1][0] + xs[1][1] + 8, 395, xs[2][0] - 8, 395, { color: c.green, width: 3, head: 11, alpha: k(8.4, 8.8) })
      a.text('2016년 가동 중단', 400, 452, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(9.4, 9.9) })
    },
  }

  S['mso2-glocal'] = {
    len: 11,
    steps: [
      [0, '에너지 자원 대부분과 밀 · 옥수수 대부분을 <b>수입</b>해요.'],
      [3.5, '<b>푸드 마일리지</b> = 수송량(t) × 거리(km), 가까운 먹거리일수록 작아요.'],
      [7.5, '<b>지속가능한 발전</b>: 지금 세대와 미래 세대가 함께'],
    ],
    draw(a) {
      const { c, k } = a
      const list = ['원유', '천연가스', '밀', '옥수수']
      const xs = rowXs(a, list, 24, 12, 260)
      list.forEach((s, i) =>
        chip(a, xs[i][0], 65, s, { size: 24, alpha: k(0.2 + i * 0.3, 0.6 + i * 0.3), stroke: i < 2 ? c.amber : c.green }),
      )
      const last = xs[3][0] + xs[3][1]
      const ar = k(1.6, 2.3)
      arr(a, last + 14, 65, last + 104, 65, { color: c.soc, width: 4, head: 13, p: ar })
      a.text('수입', last + 59, 36, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: ar })
      chip(a, last + 116, 65, '우리나라', { size: 24, alpha: k(2.2, 2.6), hi: c.soc, stroke: c.soc })
      a.text('대비: 수입국 다변화 · 신재생 에너지 · 식량 비축', 400, 125, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(2.6, 3.1),
      })
      // 푸드 마일리지
      const f = k(3.6, 4.1)
      a.text('푸드 마일리지 = 수송량(t) × 거리(km)', 400, 175, { size: 26, weight: 900, align: 'center', color: c.green, alpha: f })
      const sc = 360 / 4500
      const row = (y, lab, v, t1, col) => {
        const al = k(t1, t1 + 0.4)
        a.text(lab, 40, y, { size: 22, weight: 800, alpha: al })
        const bw = v * sc * k(t1 + 0.3, t1 + 1.1)
        if (al > 0.01) a.box(320, y - 18, Math.max(bw, 2), 36, { fill: col, r: 4, alpha: 0.85 * al })
        a.text(v.toLocaleString('en-US'), 320 + v * sc + 10, y, { size: 24, weight: 900, color: col, alpha: k(t1 + 1, t1 + 1.4) })
      }
      row(225, '(가) 국내산 2t × 150km', 300, 4.3, c.green)
      row(280, '(나) 외국산 0.5t × 9,000km', 4500, 5.2, c.red)
      a.text('가까운 먹거리(로컬 푸드)일수록 작아요', 400, 324, { size: 22, weight: 900, align: 'center', alpha: k(6.6, 7.1) })
      // 지속가능한 발전: 균형
      const b = k(7.6, 8.2)
      a.line(150, 405, 650, 405, { color: c.ink, width: 4, alpha: b })
      a.fillPoly(
        [
          [400, 407],
          [376, 445],
          [424, 445],
        ],
        c.sub,
        b,
      )
      chipC(a, 240, 378, '현재 세대의 필요', { size: 22, pad: 12, alpha: k(8.2, 8.6), stroke: c.soc })
      chipC(a, 560, 378, '미래 세대의 필요', { size: 22, pad: 12, alpha: k(8.6, 9), stroke: c.green })
      a.text('경제 발전과 환경 보전을 함께', 400, 465, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(9.4, 9.9) })
    },
  }

  // ───── 정치 · 경제 · 사회
  S['mso2-state'] = {
    len: 12,
    steps: [
      [0, '<b>권력 분립</b>: 국회 · 정부 · 법원이 나누어 맡고 서로 견제해요.'],
      [4, '법률안 제출 → 상임 위원회 → 본회의 의결 → 대통령 공포'],
      [8, '재의 요구 법률안: 출석 210명 × 2/3 = <b>140명</b> 이상 찬성'],
    ],
    draw(a) {
      const { c, k } = a
      card(a, 40, 40, 200, 90, '국회', '입법 · 법률 제정', { alpha: k(0.2, 0.7), stroke: c.soc, color: c.soc })
      card(a, 300, 40, 200, 90, '정부', '행정 · 대통령', { alpha: k(0.7, 1.2), stroke: c.amber, color: c.amber })
      card(a, 560, 40, 200, 90, '법원', '사법 · 재판', { alpha: k(1.2, 1.7), stroke: c.green, color: c.green })
      const ch = k(1.9, 2.4)
      if (ch > 0.01) {
        both(a, 246, 85, 294, 85, { color: c.red, width: 3, head: 10, alpha: ch })
        both(a, 506, 85, 554, 85, { color: c.red, width: 3, head: 10, alpha: ch })
      }
      a.text('헌법재판소: 재판관 9명, 법률이 헌법에 맞는지 등을 심판', 400, 165, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(2.6, 3.1),
      })
      // 법률 만들기
      const list = ['의원 10명 이상 · 정부', '상임 위원회', '본회의', '대통령 공포']
      const xs = rowXs(a, list, 22, 40, 400, 10)
      list.forEach((s, i) =>
        chip(a, xs[i][0], 230, s, { size: 22, pad: 10, alpha: k(4 + i * 0.6, 4.4 + i * 0.6), stroke: i === 2 ? c.soc : c.ink }),
      )
      for (let i = 0; i < 3; i++)
        arr(a, xs[i][0] + xs[i][1] + 5, 230, xs[i + 1][0] - 5, 230, {
          color: c.sub,
          width: 3,
          head: 10,
          alpha: k(4.4 + i * 0.6, 4.8 + i * 0.6),
        })
      a.text('재적 과반 출석 · 출석 과반 찬성', xs[2][0] + xs[2][1] / 2, 280, {
        size: 22,
        weight: 900,
        align: 'center',
        color: c.soc,
        alpha: k(6.4, 6.9),
      })
      // 재의결
      a.text('재의 요구 → 재적 과반 출석, 출석 3분의 2 이상 찬성', 400, 330, {
        size: 22,
        weight: 900,
        align: 'center',
        color: c.red,
        alpha: k(8, 8.5),
      })
      const r = k(8.4, 8.9)
      a.text('출석 210명', 40, 385, { size: 22, weight: 900, alpha: r })
      a.box(190, 365, 420, 40, { fill: c.paper2, r: 6, alpha: r })
      a.box(190, 365, 420, 40, { stroke: c.ink, width: 2, r: 6, alpha: r })
      const gp = k(9, 9.8)
      if (gp > 0.01) a.box(190, 365, 280 * gp, 40, { fill: c.green, r: 6, alpha: 0.5 })
      a.text('140명 (3분의 2)', 330, 385, { size: 22, weight: 900, align: 'center', alpha: k(9.6, 10) })
      a.text('70명', 540, 385, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9.6, 10) })
      a.text('210 × 2/3 = 140 → 최소 140명 찬성', 400, 445, { size: 26, weight: 900, align: 'center', color: c.red, alpha: k(10.2, 10.7) })
    },
  }

  S['mso2-choice'] = {
    len: 11,
    steps: [
      [0, '자원이 희소해서 하나를 고르면 나머지는 포기해야 해요.'],
      [3.5, '공원을 고르면 기회비용은 포기한 것 중 가장 큰 <b>4만 원</b>'],
      [7.5, '이미 내서 돌려받지 못하는 <b>매몰 비용</b>은 따지지 않아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const opt = [
        [170, '아르바이트', 4],
        [400, '공원', 2],
        [630, '동생 돌보기', 3],
      ]
      a.line(70, 250, 730, 250, { color: c.sub, width: 2, alpha: k(0, 0.4) })
      const pick = k(3.6, 4.2)
      opt.forEach(([x, name, v], i) => {
        const al = k(0.3 + i * 0.6, 0.8 + i * 0.6)
        const hgt = v * 40 * k(0.4 + i * 0.6, 1.2 + i * 0.6)
        let col = c.soc
        if (i === 1) col = c.green
        if (al > 0.01) {
          a.box(x - 60, 250 - hgt, 120, hgt, { fill: col, r: 4, alpha: 0.75 * al * (i === 0 ? 1 - pick : 1) })
          if (i === 0) a.box(x - 60, 250 - hgt, 120, hgt, { fill: c.red, r: 4, alpha: 0.75 * pick })
          if (i === 2) a.box(x - 60, 250 - hgt, 120, hgt, { fill: c.paper2, r: 4, alpha: 0.6 * pick })
        }
        a.text(name, x, 275, { size: 22, weight: 800, align: 'center', alpha: al })
        a.text(v + '만 원', x, 250 - v * 40 - 18, { size: 24, weight: 900, align: 'center', alpha: k(1 + i * 0.6, 1.4 + i * 0.6) })
      })
      if (pick > 0.01) a.box(332, 136, 136, 154, { stroke: c.green, width: 4, r: 10, alpha: pick })
      a.text('선택', 400, 120, { size: 24, weight: 900, align: 'center', color: c.green, alpha: pick })
      a.text('기회비용', 170, 40, { size: 26, weight: 900, align: 'center', color: c.red, alpha: k(4.6, 5.1) })
      const sm = k(5.6, 6)
      const sumS = '4만 + 3만 = 7만 원'
      a.text(sumS, 400, 322, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: sm })
      if (sm > 0.01) {
        const sw = tw(a, sumS, 24, 800)
        a.strike(400 - sw / 2, 322, sw, k(6.2, 6.8))
      }
      // 매몰 비용
      a.text('매몰 비용', 400, 372, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(7.6, 8.1) })
      const list = ['이미 낸 돈 · 돌려받지 못함', '다음 선택에서 따지지 않음']
      const xs = rowXs(a, list, 22, 70, 400, 14)
      chip(a, xs[0][0], 428, list[0], { size: 22, alpha: k(8.2, 8.6), stroke: c.amber })
      chip(a, xs[1][0], 428, list[1], { size: 22, alpha: k(9, 9.4), hi: c.amber, stroke: c.amber })
      arr(a, xs[0][0] + xs[0][1] + 8, 428, xs[1][0] - 8, 428, { color: c.amber, width: 3, head: 11, alpha: k(8.6, 9) })
    },
  }

  S['mso2-market'] = {
    len: 12,
    steps: [
      [0, '가격이 오르면 수요량은 줄고(<b>D</b>), 공급량은 늘어요(<b>S</b>).'],
      [4, '두 선이 만나는 곳: <b>균형 가격 2,000원, 거래량 60개</b>'],
      [8, '수요가 늘면 D가 오른쪽으로 → 가격은 오르고 거래량은 늘어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const X = (q) => 100 + (q - 30) * 6
      const Y = (p) => 430 - (p - 500) * 0.12
      const g = k(0, 0.5)
      arr(a, 100, 430, 100, 62, { color: c.sub, width: 2, head: 9, alpha: g })
      arr(a, 100, 430, 545, 430, { color: c.sub, width: 2, head: 9, alpha: g })
      a.text('가격(원)', 112, 48, { size: 22, weight: 800, color: c.sub, alpha: g })
      a.text('수량(개)', 540, 458, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: g })
      const dp = k(0.6, 1.8)
      a.poly(
        [
          [X(30), Y(3500)],
          [X(88), Y(600)],
        ],
        { color: c.soc, width: 4, p: 1, alpha: dp },
      )
      a.text('D', X(88) + 10, Y(600), { size: 24, weight: 900, color: c.soc, alpha: dp })
      const sp = k(1.8, 3)
      a.poly(
        [
          [X(35), Y(750)],
          [X(90), Y(3500)],
        ],
        { color: c.amber, width: 4, p: 1, alpha: sp },
      )
      a.text('S', X(90) + 10, Y(3500), { size: 24, weight: 900, color: c.amber, alpha: sp })
      a.text('가격 ↑ → 수요량 ↓', 570, 105, { size: 24, weight: 900, color: c.soc, alpha: dp })
      a.text('가격 ↑ → 공급량 ↑', 570, 145, { size: 24, weight: 900, color: c.amber, alpha: sp })
      // 균형
      const e = k(4.2, 4.8)
      a.line(100, Y(2000), X(60), Y(2000), { color: c.sub, width: 2, dash: [6, 5], alpha: e })
      a.line(X(60), Y(2000), X(60), 430, { color: c.sub, width: 2, dash: [6, 5], alpha: e })
      a.dot(X(60), Y(2000), { r: 8, color: c.red, alpha: e })
      a.text('2,000', 92, Y(2000), { size: 22, weight: 800, align: 'right', alpha: e })
      a.text('60', X(60), 452, { size: 22, weight: 800, align: 'center', alpha: e })
      a.text('균형 가격 2,000원', 570, 215, { size: 24, weight: 900, color: c.red, alpha: k(5, 5.5) })
      a.text('균형 거래량 60개', 570, 250, { size: 24, weight: 900, color: c.red, alpha: k(5.5, 6) })
      // 수요 증가
      const d2 = k(8.2, 9.2)
      a.poly(
        [
          [X(70), Y(3500)],
          [X(100), Y(2000)],
        ],
        { color: c.green, width: 4, p: 1, alpha: d2 },
      )
      a.text('D′', X(100) + 10, Y(2000), { size: 24, weight: 900, color: c.green, alpha: d2 })
      arr(a, X(38), Y(3200), X(74), Y(3200), { color: c.green, width: 3, head: 10, alpha: d2 })
      const e2 = k(9.2, 9.8)
      a.line(100, Y(3000), X(80), Y(3000), { color: c.green, width: 2, dash: [6, 5], alpha: e2 })
      a.line(X(80), Y(3000), X(80), 430, { color: c.green, width: 2, dash: [6, 5], alpha: e2 })
      a.dot(X(80), Y(3000), { r: 8, color: c.green, alpha: e2 })
      a.text('3,000', 92, Y(3000), { size: 22, weight: 800, align: 'right', color: c.green, alpha: e2 })
      a.text('80', X(80), 452, { size: 22, weight: 800, align: 'center', color: c.green, alpha: e2 })
      a.text('수요 증가: D → D′', 570, 315, { size: 24, weight: 900, color: c.green, alpha: d2 })
      a.text('3,000원 · 80개', 570, 350, { size: 24, weight: 900, color: c.green, alpha: k(9.8, 10.3) })
    },
  }

  S['mso2-macro'] = {
    len: 12,
    steps: [
      [0, '15세 이상 = 경제 활동 인구(취업자 + 실업자) + 비경제 활동 인구'],
      [4, '실업률 = 25 ÷ 625 × 100 = <b>4%</b>'],
      [8, '환율 1,200원 → 1,300원: 원화 가치 ↓, 수출 유리 · 해외여행 부담 ↑'],
    ],
    draw(a) {
      const { c, k } = a
      const u = 0.7
      const g = k(0, 0.5)
      a.text('15세 이상 1,000명', 50, 45, { size: 22, weight: 900, alpha: g })
      const s1 = k(0.5, 1)
      a.box(50, 70, 375 * u, 50, { fill: c.sub, r: 0, alpha: 0.25 * s1 })
      a.text('비경제 활동 375', 50 + (375 * u) / 2, 95, { size: 22, weight: 800, align: 'center', alpha: s1 })
      const s2 = k(1.2, 1.7)
      a.box(50 + 375 * u, 70, 600 * u, 50, { fill: c.soc, r: 0, alpha: 0.35 * s2 })
      a.text('취업자 600', 50 + 375 * u + 300 * u, 95, { size: 22, weight: 800, align: 'center', alpha: s2 })
      const s3 = k(1.9, 2.4)
      a.box(50 + 975 * u, 70, 25 * u, 50, { fill: c.red, r: 0, alpha: 0.85 * s3 })
      a.text('실업자 25', 750, 45, { size: 22, weight: 900, align: 'right', color: c.red, alpha: s3 })
      a.box(50, 70, 700, 50, { stroke: c.ink, width: 2, r: 0, alpha: g })
      const br = k(2.6, 3.1)
      const bx = 50 + 375 * u
      a.line(bx, 135, 750, 135, { color: c.soc, width: 3, alpha: br })
      a.line(bx, 128, bx, 142, { color: c.soc, width: 3, alpha: br })
      a.line(750, 128, 750, 142, { color: c.soc, width: 3, alpha: br })
      a.text('경제 활동 인구 625', (bx + 750) / 2, 162, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: br })
      a.text('학생 · 전업주부 등', 50 + (375 * u) / 2, 150, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(3, 3.5) })
      // 실업률
      const f = k(4.2, 4.7)
      a.text('실업률 =', 60, 245, { size: 26, weight: 900, alpha: f })
      a.text('실업자 25', 330, 220, { size: 24, weight: 900, align: 'center', color: c.red, alpha: f })
      a.line(220, 245, 440, 245, { color: c.ink, width: 3, alpha: f })
      a.text('경제 활동 인구 625', 330, 271, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: f })
      const f2 = k(5.2, 5.7)
      a.text('× 100 =', 460, 245, { size: 26, weight: 900, alpha: f2 })
      a.text('4%', 575, 245, { size: 32, weight: 900, color: c.red, alpha: k(5.8, 6.3) })
      a.text('15세 이상 전체(1,000)로 나누면 안 돼요', 400, 308, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(6.6, 7.1),
      })
      // 환율
      const list = ['1달러 = 1,200원', '1달러 = 1,300원']
      const xs = rowXs(a, list, 24, 100, 400, 14)
      chip(a, xs[0][0], 375, list[0], { size: 24, alpha: k(8, 8.4) })
      chip(a, xs[1][0], 375, list[1], { size: 24, alpha: k(8.6, 9), stroke: c.red })
      const ex = k(8.4, 8.9)
      arr(a, xs[0][0] + xs[0][1] + 10, 375, xs[1][0] - 10, 375, { color: c.red, width: 4, head: 12, alpha: ex })
      a.text('환율 상승', 400, 345, { size: 22, weight: 900, align: 'center', color: c.red, alpha: ex })
      a.text('원화 가치 ↓ → 수출에 유리', 400, 420, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(9.4, 9.9) })
      a.text('수입품 · 해외여행 · 달러 빚 갚기 부담 ↑', 400, 458, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.red,
        alpha: k(10.2, 10.7),
      })
    },
  }

  S['mso2-intl'] = {
    len: 11,
    steps: [
      [0, '세계 정부가 없고, 나라마다 자기 나라 이익을 먼저 추구해요.'],
      [3.5, '안전 보장 이사회: 상임 이사국 5개국만 <b>거부권</b>'],
      [7.5, '일본의 독도 주장 · 역사 왜곡, 중국의 동북공정에 대응해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const list = ['국가', '정부 간 국제기구', '국제 비정부 기구', '다국적 기업', '개인']
      const xs = rowXs(a, list, 22, 14, 400, 10)
      list.forEach((s, i) => chip(a, xs[i][0], 60, s, { size: 22, pad: 10, alpha: k(0.2 + i * 0.4, 0.6 + i * 0.4), stroke: c.soc }))
      a.text('국제 연합(UN)', xs[1][0] + xs[1][1] / 2, 108, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2.2, 2.6) })
      a.text('그린피스', xs[2][0] + xs[2][1] / 2, 108, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2.2, 2.6) })
      a.text('세계 정부 없음 · 자국 이익 먼저', 400, 150, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(2.8, 3.3) })
      // 안전 보장 이사회
      const pm = ['미국', '영국', '프랑스', '러시아', '중국']
      pm.forEach((s, i) => {
        const al = k(3.6 + i * 0.25, 4 + i * 0.25)
        const x = 40 + i * 100
        a.box(x, 195, 90, 52, { fill: c.amber, r: 8, alpha: 0.3 * al })
        a.box(x, 195, 90, 52, { stroke: c.amber, width: 2, r: 8, alpha: al })
        a.text(s, x + 45, 221, { size: 22, weight: 900, align: 'center', alpha: al })
      })
      a.text('상임 5개국: 거부권', 560, 221, { size: 24, weight: 900, color: c.amber, alpha: k(5, 5.5) })
      for (let i = 0; i < 10; i++) {
        const al = k(5.6 + i * 0.08, 5.9 + i * 0.08)
        a.box(40 + i * 48, 272, 36, 36, { fill: c.paper2, r: 6, alpha: al })
        a.box(40 + i * 48, 272, 36, 36, { stroke: c.sub, width: 2, r: 6, alpha: al })
      }
      a.text('비상임 10개국 · 임기 2년', 548, 290, { size: 22, weight: 800, color: c.sub, alpha: k(6.4, 6.9) })
      // 우리나라와 주변국
      card(a, 40, 350, 350, 92, '일본', '독도 영유권 주장 · 역사 왜곡', { alpha: k(7.6, 8.1), stroke: c.red, color: c.red })
      card(a, 410, 350, 350, 92, '중국', '동북공정(고구려 · 발해사)', { alpha: k(8.4, 8.9), stroke: c.red, color: c.red })
      a.text('독도는 우리 고유의 영토', 400, 465, { size: 22, weight: 900, align: 'center', color: c.soc, alpha: k(9.4, 9.9) })
    },
  }

  S['mso2-change'] = {
    len: 11,
    steps: [
      [0, '65세 이상 비율 <b>7%</b> 고령화 · <b>14%</b> 고령 · <b>20%</b> 초고령 사회'],
      [4, 'C국은 65세 이상이 25% → 20% 이상이니 <b>초고령 사회</b>'],
      [7.5, '노년 부양비 = 25 ÷ 60 × 100 ≈ <b>41.7</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const X = (p) => 60 + p * (680 / 30)
      const g = k(0, 0.5)
      a.text('65세 이상 인구 비율', 400, 50, { size: 24, weight: 900, align: 'center', alpha: g })
      a.line(X(0), 150, X(30), 150, { color: c.ink, width: 3, alpha: g })
      ;[0, 7, 14, 20, 30].forEach((p) => {
        a.line(X(p), 142, X(p), 158, { color: c.ink, width: 3, alpha: g })
        a.text(p + '%', X(p), 178, { size: 22, weight: 800, align: 'center', alpha: g })
      })
      const bands = [
        [7, 14, '고령화 사회', c.amber],
        [14, 20, '고령 사회', c.soc],
        [20, 30, '초고령 사회', c.red],
      ]
      bands.forEach(([p0, p1, s, col], i) => {
        const al = k(0.8 + i * 0.8, 1.3 + i * 0.8)
        a.box(X(p0) + 2, 88, X(p1) - X(p0) - 4, 46, { fill: col, r: 6, alpha: 0.3 * al })
        a.text(s, (X(p0) + X(p1)) / 2, 111, { size: 22, weight: 900, align: 'center', alpha: al })
      })
      // C국 25%
      const m = k(4.2, 4.8)
      a.line(X(25), 138, X(25), 162, { color: c.red, width: 5, alpha: m })
      a.dot(X(25), 150, { r: 8, color: c.red, alpha: m })
      a.text('C국 25%', X(25), 205, { size: 22, weight: 900, align: 'center', color: c.red, alpha: m })
      // 노년 부양비
      const b = k(7.6, 8.1)
      a.text('15~64세', 40, 268, { size: 22, weight: 900, alpha: b })
      a.text('65세 이상', 40, 328, { size: 22, weight: 900, alpha: b })
      const w1 = 480 * k(7.8, 8.6)
      const w2 = 200 * k(8.4, 9.2)
      if (b > 0.01) {
        a.box(170, 250, Math.max(w1, 2), 36, { fill: c.soc, r: 4, alpha: 0.6 * b })
        a.box(170, 310, Math.max(w2, 2), 36, { fill: c.red, r: 4, alpha: 0.6 * b })
      }
      a.text('60%', 660, 268, { size: 22, weight: 900, color: c.soc, alpha: k(8.6, 9) })
      a.text('25%', 380, 328, { size: 22, weight: 900, color: c.red, alpha: k(9.2, 9.6) })
      a.text('25 ÷ 60 × 100 ≈ 41.7', 400, 400, { size: 28, weight: 900, align: 'center', color: c.red, alpha: k(9.4, 9.9) })
      a.text('15~64세 100명이 노인 약 42명을 부양', 400, 448, { size: 24, weight: 900, align: 'center', alpha: k(10, 10.5) })
    },
  }
})()

// eng7 중2 · 중3 영어 문법 개념 장면: 문장 조각 · 짝 잇는 선 · 시간선 · 막대로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const tw = (a, s, size = 26, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 26
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, o.weight || 800) + pad * 2
    const h = o.h || size + 24
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.3 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, x + w / 2, y, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  const chipC = (a, cx, y, s, o = {}) => {
    const w = tw(a, s, o.size || 26, o.weight || 800) + (o.pad ?? 14) * 2
    chip(a, cx - w / 2, y, s, o)
    return [cx - w / 2, w]
  }
  // 상자 낱말 한 줄을 가운데 맞춰 놓을 자리 [x, w] 목록
  function rowXs(a, list, size, gap = 12, cx = 400, pad = 14) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 색을 나눈 문장 한 줄: parts = [[글, 색]]. o.left 있으면 왼쪽 맞춤. 조각마다 [x, w]
  function segs(a, parts, cx, y, o = {}) {
    const size = o.size || 26
    const weight = o.weight || 800
    const ws = parts.map(([s]) => a.width(s, { size, weight }))
    const total = ws.reduce((p, q) => p + q, 0)
    let x = o.left ?? cx - total / 2
    return parts.map(([s, col], i) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      const r = [x, ws[i]]
      x += ws[i]
      return r
    })
  }

  const mid = (p) => p[0] + p[1] / 2
  // 아직 안 보일 때는 점도 찍지 않는 화살표
  function arr(a, x1, y1, x2, y2, o = {}) {
    if ((o.p ?? 1) <= 0.01 || (o.alpha ?? 1) <= 0.01) return
    a.arrow(x1, y1, x2, y2, o)
  }

  // 아래로 내려갔다 옆으로 가서 올라오는 연결선(목적어 ← 보어 같은 짝)
  function link(a, x1, x2, y, d, o = {}) {
    const p = o.p ?? 1
    if (p <= 0.01) return
    const up = o.up ? -1 : 1
    a.poly(
      [
        [x1, y],
        [x1, y + d * up],
        [x2, y + d * up],
      ],
      { color: o.color, width: 3, p: Math.min(1, p * 1.5) },
    )
    if (p > 0.98) arr(a, x2, y + d * up, x2, y + 2 * up, { color: o.color, width: 3 })
  }
  // 상자 낱말 한 줄 + 위 이름표
  function chipRow(a, words, y, o) {
    const ps = rowXs(a, words, o.size || 28, o.gap ?? 14)
    words.forEach((w, i) => {
      chip(a, ps[i][0], y, w, { size: o.size || 28, hi: o.hi && o.hi[i], alpha: o.alpha ? o.alpha(i) : 1 })
      const lb = o.labels && o.labels[i]
      if (lb)
        a.text(lb, mid(ps[i]), y - 50, {
          size: 22,
          weight: 800,
          align: 'center',
          color: (o.hi && o.hi[i]) || a.c.sub,
          alpha: o.lalpha ?? 1,
        })
    })
    return ps
  }

  // ───── 중2 영어
  S['em-objcomp'] = {
    len: 11,
    steps: [
      [0, '<b>tell · want · ask</b> + 목적어 + <b>to부정사</b>: 목적어가 할 일'],
      [4, '<b>make · keep · find</b> + 목적어 + <b>형용사</b>: 목적어의 상태'],
      [8, '‘~하게’로 옮겨도 부사가 아니라 <b>형용사</b>를 써요.'],
    ],
    draw(a) {
      const { c, k } = a
      const hi = [null, c.math, c.amber, c.green, null]
      const lb = ['주어', '동사', '목적어', '목적격 보어', '']
      const pa = chipRow(a, ['My mom', 'told', 'me', 'to clean', 'my room.'], 105, {
        hi,
        labels: lb,
        alpha: (i) => k(0.2 + i * 0.35, 0.6 + i * 0.35),
        lalpha: k(2, 2.5),
      })
      const l1 = k(2.4, 3.4)
      link(a, mid(pa[3]), mid(pa[2]), 133, 26, { color: c.green, p: l1 })
      a.text('치우는 사람 = me', (mid(pa[2]) + mid(pa[3])) / 2, 185, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.green,
        alpha: k(3, 3.5),
      })

      const pb = chipRow(a, ['This blanket', 'keeps', 'me', 'warm.'], 290, {
        hi,
        labels: lb,
        alpha: (i) => k(4.2 + i * 0.35, 4.6 + i * 0.35),
        lalpha: k(5.8, 6.3),
      })
      const l2 = k(6.2, 7.2)
      link(a, mid(pb[3]), mid(pb[2]), 318, 26, { color: c.green, p: l2 })
      a.text('따뜻한 것 = me', (mid(pb[2]) + mid(pb[3])) / 2, 370, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.green,
        alpha: k(6.8, 7.3),
      })

      const na = k(8.2, 8.7)
      if (na > 0.001) {
        const p = segs(
          a,
          [
            ['keeps me ', c.sub],
            ['warmly', c.red],
            ['  ✕', c.red],
          ],
          230,
          435,
          { size: 28, alpha: na },
        )
        if (na > 0.5) a.strike(p[1][0], 435, p[1][1], k(8.6, 9.1))
        segs(
          a,
          [
            ['keeps me ', c.sub],
            ['warm', c.green],
            ['  ○', c.green],
          ],
          570,
          435,
          { size: 28, alpha: k(9.2, 9.7) },
        )
      }
    },
  }

  S['em-reflexive'] = {
    len: 11,
    steps: [
      [0, '주어와 목적어가 <b>같은 사람</b>이면 <b>-self</b>를 써요.'],
      [3.5, '둘 중 하나는 <b>one</b>, 남은 하나는 <b>the other</b>예요.'],
      [7, '셋이면 <b>one · another · the other</b>예요.'],
    ],
    draw(a) {
      const { c, k } = a
      const pa = chipRow(a, ['Junho', 'hurt', 'himself.'], 62, {
        hi: [c.amber, null, c.amber],
        alpha: (i) => k(0.2 + i * 0.4, 0.6 + i * 0.4),
      })
      link(a, mid(pa[2]), mid(pa[0]), 90, 24, { color: c.amber, p: k(1.6, 2.6) })
      a.text('같은 사람', (mid(pa[0]) + mid(pa[2])) / 2, 138, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.amber,
        alpha: k(2.4, 2.9),
      })

      const sq = (x, col, al) => {
        if (al <= 0.001) return
        a.box(x - 36, 210, 72, 72, { fill: col, r: 14, alpha: 0.35 * al })
        a.box(x - 36, 210, 72, 72, { stroke: c.ink, width: 2, r: 14, alpha: al })
      }
      const g2 = k(3.7, 4.2)
      a.text('둘일 때', 220, 180, { size: 24, weight: 900, align: 'center', color: c.ink, alpha: g2 })
      ;[
        [150, 'one', c.eng, 4],
        [290, 'the other', c.math, 5],
      ].forEach(([x, s, col, t0]) => {
        sq(x, col, k(t0, t0 + 0.5))
        a.text(s, x, 312, { size: 24, weight: 900, align: 'center', color: col, alpha: k(t0 + 0.3, t0 + 0.8) })
      })
      a.line(400, 170, 400, 330, { color: c.rule, width: 2, alpha: k(6.8, 7.2) })
      const g3 = k(7.2, 7.7)
      a.text('셋일 때', 590, 180, { size: 24, weight: 900, align: 'center', color: c.ink, alpha: g3 })
      ;[
        [475, 'one', c.eng, 7.4],
        [590, 'another', c.amber, 7.9],
        [705, 'the other', c.math, 8.4],
      ].forEach(([x, s, col, t0]) => {
        sq(x, col, k(t0, t0 + 0.5))
        a.text(s, x, 312, { size: 24, weight: 900, align: 'center', color: col, alpha: k(t0 + 0.3, t0 + 0.8) })
      })
      segs(
        a,
        [
          ['another', c.amber],
          [' = 또 하나 (아직 더 남아 있음)', null],
        ],
        400,
        390,
        { size: 26, alpha: k(9, 9.5) },
      )
      segs(
        a,
        [
          ['the other', c.math],
          [' = 마지막 남은 하나', null],
        ],
        400,
        440,
        { size: 26, alpha: k(9.5, 10) },
      )
    },
  }

  S['em-tagexcl'] = {
    len: 11,
    steps: [
      [0, '앞이 <b>긍정</b>이면 부정으로, likes는 <b>doesn’t</b>로 받아요.'],
      [4, '앞이 <b>부정</b>이면 긍정으로, can’t는 <b>can</b>으로 받아요.'],
      [7.5, '형용사 뒤에 명사가 붙으면 <b>What</b>, 아니면 <b>How</b>예요.'],
    ],
    draw(a) {
      const { c, k } = a
      const r1 = k(0.2, 0.8)
      if (r1 > 0.001) {
        const p = segs(
          a,
          [
            ['Mina ', null],
            ['likes', c.eng],
            [' cats, ', null],
            ['doesn’t she', c.red],
            ['?', null],
          ],
          400,
          85,
          { size: 30, alpha: r1 },
        )
        const lp = k(1.2, 2.2)
        link(a, mid(p[1]), mid(p[3]), 64, 22, { color: c.eng, p: lp, up: true })
        a.text('긍정 · 일반동사', mid(p[1]), 130, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: k(2, 2.5) })
        a.text('부정 · does + she', mid(p[3]), 130, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(2.5, 3) })
      }
      const r2 = k(4.2, 4.8)
      if (r2 > 0.001) {
        const p = segs(
          a,
          [
            ['You ', null],
            ['can’t', c.red],
            [' swim, ', null],
            ['can you', c.eng],
            ['?', null],
          ],
          400,
          225,
          { size: 30, alpha: r2 },
        )
        link(a, mid(p[1]), mid(p[3]), 204, 22, { color: c.red, p: k(5.2, 6.2), up: true })
        a.text('부정 · 조동사', mid(p[1]), 270, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(6, 6.5) })
        a.text('긍정 · can + you', mid(p[3]), 270, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: k(6.5, 7) })
      }
      a.line(40, 312, 760, 312, { color: c.rule, width: 2, alpha: k(7.4, 7.8) })
      const e1 = k(7.7, 8.2)
      if (e1 > 0.001) {
        const p = segs(
          a,
          [
            ['What', c.eng],
            [' a ', null],
            ['tall tree', c.amber],
            [' it is!', null],
          ],
          0,
          360,
          { size: 28, alpha: e1, left: 60 },
        )
        a.hl(p[2][0], 374, p[2][1], 6, k(8.2, 8.8), c.amber)
        a.text('tall 뒤에 명사 tree', 470, 360, { size: 22, weight: 800, color: c.amber, alpha: k(8.6, 9.1) })
      }
      const e2 = k(9, 9.5)
      if (e2 > 0.001) {
        const p = segs(
          a,
          [
            ['How', c.eng],
            [' ', null],
            ['tall', c.amber],
            [' the tree is!', null],
          ],
          0,
          430,
          { size: 28, alpha: e2, left: 60 },
        )
        a.hl(p[2][0], 444, p[2][1], 6, k(9.4, 10), c.amber)
        a.text('tall 뒤에 바로 주어 · 동사', 470, 430, { size: 22, weight: 800, color: c.amber, alpha: k(9.8, 10.3) })
      }
    },
  }

  // ───── 중3 영어
  S['em-what'] = {
    len: 11,
    steps: [
      [0, '<b>what</b> = <b>the thing which</b>, ‘~하는 것’이에요.'],
      [4, 'what 앞에는 명사가 없고, 뒤에는 주어나 목적어가 <b>빠져</b> 있어요.'],
      [7.5, '앞에 명사가 있으면 what이 아니라 <b>which · that</b>이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const pa = chipRow(a, ['I like', 'the thing', 'which', 'you made.'], 60, {
        hi: [null, c.amber, c.amber, null],
        alpha: (i) => k(0.2 + i * 0.35, 0.6 + i * 0.35),
      })
      const br = k(1.8, 2.4)
      if (br > 0.001) {
        const x1 = pa[1][0],
          x2 = pa[2][0] + pa[2][1]
        a.poly(
          [
            [x1, 96],
            [x1, 106],
            [x2, 106],
            [x2, 96],
          ],
          { color: c.amber, width: 3, alpha: br },
        )
        arr(a, (x1 + x2) / 2, 108, (x1 + x2) / 2, 138, { color: c.amber, width: 3, p: k(2.2, 2.8) })
        chipC(a, (x1 + x2) / 2, 168, 'what', { size: 28, hi: c.eng, alpha: k(2.8, 3.3) })
      }
      const r2 = k(4.2, 4.8)
      if (r2 > 0.001) {
        const p = segs(
          a,
          [
            ['I like ', null],
            ['what', c.eng],
            [' you made ', null],
            ['____', c.red],
            ['.', null],
          ],
          400,
          270,
          { size: 30, alpha: r2 },
        )
        a.text('앞에 명사 없음', mid(p[1]), 228, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: k(5.2, 5.7) })
        a.text('목적어 빠짐', mid(p[3]), 312, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(6, 6.5) })
      }
      const r3 = k(7.7, 8.2)
      if (r3 > 0.001) {
        segs(
          a,
          [
            ['the cake ', c.amber],
            ['which', c.eng],
            [' you made', null],
            ['  ○', c.green],
          ],
          400,
          385,
          { size: 28, alpha: r3 },
        )
        const p = segs(
          a,
          [
            ['the cake ', c.amber],
            ['what', c.red],
            [' you made', null],
            ['  ✕', c.red],
          ],
          400,
          440,
          { size: 28, alpha: k(8.6, 9.1) },
        )
        a.strike(p[1][0], 440, p[1][1], k(9.2, 9.7))
      }
    },
  }

  S['em-perfect2'] = {
    len: 12,
    steps: [
      [0, '과거의 때(arrived)보다 <b>더 먼저</b> 일어난 일은 <b>had + p.p.</b>'],
      [4.5, '전에 시작해 <b>지금도 하는 중</b>이면 <b>have been + -ing</b>'],
      [8.5, 'for 뒤에는 <b>기간</b>, since 뒤에는 <b>시작 시점</b>이 와요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 위: 과거완료
      const t1 = k(0, 0.6)
      arr(a, 50, 110, 750, 110, { color: c.ink, width: 2, alpha: t1, p: t1 })
      const pts = [
        [200, '버스 떠남', 'had left', c.eng, 0.8],
        [430, '내가 도착', 'arrived', c.amber, 1.6],
        [680, '지금', '', c.sub, 0.4],
      ]
      pts.forEach(([x, top, bot, col, t0]) => {
        const al = k(t0, t0 + 0.5)
        a.dot(x, 110, { r: 8, color: col, alpha: al })
        a.text(top, x, 72, { size: 22, weight: 800, align: 'center', color: col === c.sub ? c.sub : c.ink, alpha: al })
        if (bot) a.text(bot, x, 148, { size: 24, weight: 900, align: 'center', color: col, alpha: k(t0 + 1, t0 + 1.5) })
      })
      a.text('← 더 먼저', 315, 148, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: k(2.6, 3.2) })
      segs(
        a,
        [
          ['When I ', null],
          ['arrived', c.amber],
          [', the bus ', null],
          ['had left', c.eng],
          ['.', null],
        ],
        400,
        200,
        { size: 28, alpha: k(3.2, 3.8) },
      )

      // 아래: 현재완료진행
      const t2 = k(4.5, 5)
      arr(a, 50, 320, 750, 320, { color: c.ink, width: 2, alpha: t2, p: t2 })
      a.dot(200, 320, { r: 8, color: c.green, alpha: k(4.8, 5.2) })
      a.text('2 p.m. 시작', 200, 282, { size: 22, weight: 800, align: 'center', alpha: k(4.8, 5.2) })
      a.dot(600, 320, { r: 8, color: c.sub, alpha: k(5, 5.4) })
      a.text('지금 5 p.m.', 600, 282, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(5, 5.4) })
      const bar = k(5.4, 6.8)
      if (bar > 0.001) a.line(200, 320, 200 + 400 * bar, 320, { color: c.green, width: 9 })
      const go = k(6.8, 7.4)
      if (go > 0.001) a.line(600, 320, 600 + 90 * go, 320, { color: c.green, width: 9, dash: [10, 8] })
      a.text('계속 중', 700, 355, { size: 22, weight: 800, align: 'center', color: c.green, alpha: k(7, 7.5) })
      segs(
        a,
        [
          ['It ', null],
          ['has been raining', c.green],
          [' for three hours', c.eng],
          ['.', null],
        ],
        400,
        420,
        { size: 28, alpha: k(7.2, 7.8) },
      )

      const f = k(8.7, 9.2)
      if (f > 0.001) {
        a.poly(
          [
            [200, 345],
            [200, 355],
            [600, 355],
            [600, 345],
          ],
          { color: c.eng, width: 2, alpha: f },
        )
        a.text('기간 3시간', 400, 380, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: f })
      }
      segs(
        a,
        [
          ['= It ', null],
          ['has been raining', c.green],
          [' since 2 p.m.', c.amber],
        ],
        400,
        465,
        { size: 28, alpha: k(9.6, 10.1) },
      )
    },
  }

  S['em-sothat'] = {
    len: 12,
    steps: [
      [0, '<b>too ~ to</b>: 너무 ~해서 <b>못 한다</b> = so ~ that + can’t'],
      [4.5, '<b>~ enough to</b>: …할 <b>만큼 충분히</b> ~하다 = so ~ that + can'],
      [8.5, '<b>so that</b> + 주어 + can: <b>~하도록</b>(목적)이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 막대: 무게가 한계를 넘음
      const gauge = (y, title, lim, limTxt, to, col, t0) => {
        const al = k(t0, t0 + 0.5)
        if (al <= 0.001) return
        a.text(title, 50, y - 32, { size: 22, weight: 800, color: c.ink, alpha: al })
        a.box(50, y - 16, 270, 32, { stroke: c.ink, width: 2, r: 8, alpha: al })
        const f = k(t0 + 0.4, t0 + 1.8)
        const end = 50 + (to - 50) * f
        if (f > 0.001) {
          a.box(52, y - 14, Math.min(end, lim) - 52, 28, { fill: c.amber, r: 6, alpha: 0.6 })
          if (end > lim) a.box(lim, y - 14, end - lim, 28, { fill: col, r: 6, alpha: 0.7 })
        }
        a.line(lim, y - 30, lim, y + 30, { color: c.ink, width: 3, dash: [6, 5], alpha: al })
        a.text(limTxt, lim, y + 50, { size: 22, weight: 800, align: 'center', color: c.ink, alpha: al })
      }
      gauge(100, '상자 무게', 200, '들 수 있는 한계', 312, c.red, 0.3)
      const a1 = k(1.8, 2.3)
      segs(
        a,
        [
          ['too', c.red],
          [' heavy ', null],
          ['to lift', c.eng],
        ],
        0,
        70,
        { size: 28, alpha: a1, left: 360 },
      )
      a.text('너무 무거워서 들 수 없다', 360, 112, { size: 22, weight: 700, color: c.sub, alpha: k(2.4, 2.9) })
      segs(
        a,
        [
          ['= so heavy that I ', null],
          ['can’t', c.red],
          [' lift it', null],
        ],
        0,
        152,
        { size: 24, alpha: k(3, 3.5), left: 360 },
      )

      gauge(280, '키', 230, '선반 높이', 300, c.green, 4.7)
      const a2 = k(6.2, 6.7)
      segs(
        a,
        [
          ['tall ', null],
          ['enough to', c.green],
          [' reach it', null],
        ],
        0,
        250,
        { size: 28, alpha: a2, left: 360 },
      )
      a.text('닿을 만큼 충분히 키가 크다', 360, 292, { size: 22, weight: 700, color: c.sub, alpha: k(6.8, 7.3) })
      segs(
        a,
        [
          ['= so tall that she ', null],
          ['can', c.green],
          [' reach it', null],
        ],
        0,
        332,
        { size: 24, alpha: k(7.4, 7.9), left: 360 },
      )

      a.line(40, 375, 760, 375, { color: c.rule, width: 2, alpha: k(8.5, 8.9) })
      segs(
        a,
        [
          ['Turn off the TV ', null],
          ['so that', c.eng],
          [' Jun ', null],
          ['can', c.green],
          [' sleep.', null],
        ],
        400,
        412,
        { size: 28, alpha: k(8.8, 9.3) },
      )
      a.text('준이가 잘 수 있도록 TV를 꺼요. (목적)', 400, 456, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.eng,
        alpha: k(9.6, 10.1),
      })
    },
  }

  S['em-itcleft'] = {
    len: 12,
    steps: [
      [0, '긴 주어를 뒤로 보내고 그 자리에 <b>가주어 It</b>을 둬요.'],
      [4.5, '강조 구문: <b>It was + 강조할 말 + that</b> + 나머지'],
      [8.5, 'It was와 that을 지우고 강조한 말을 제자리에 두어 <b>문장이 되면</b> 강조 구문이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const s1 = k(0.2, 0.8)
      let p1 = null
      if (s1 > 0.001)
        p1 = segs(
          a,
          [
            ['To ride a bike', c.eng],
            [' is fun.', c.sub],
          ],
          400,
          45,
          { size: 26, alpha: s1 },
        )
      const s2 = k(1.8, 2.4)
      if (s2 > 0.001) {
        const p2 = segs(
          a,
          [
            ['It', c.amber],
            [' is fun ', null],
            ['to ride a bike', c.eng],
            ['.', null],
          ],
          400,
          118,
          { size: 30, alpha: s2 },
        )
        arr(a, mid(p1[0]), 64, mid(p2[2]) - 20, 98, { color: c.eng, width: 3, p: k(1.4, 2.2) })
        a.text('가주어', mid(p2[0]), 160, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(2.8, 3.3) })
        a.text('진짜 주어', mid(p2[2]), 160, { size: 22, weight: 800, align: 'center', color: c.eng, alpha: k(3.2, 3.7) })
      }
      const hi = [null, c.amber, c.eng, null]
      const pc = chipRow(a, ['It was', 'Minho', 'that', 'broke the window.'], 258, { hi, alpha: (i) => k(4.7 + i * 0.4, 5.1 + i * 0.4) })
      a.text('강조할 말', mid(pc[1]), 213, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(6.6, 7.1) })
      const del = k(8.7, 9.3)
      if (del > 0.001) {
        a.strike(pc[0][0] + 10, 258, pc[0][1] - 20, del)
        a.strike(pc[2][0] + 10, 258, pc[2][1] - 20, del)
      }
      segs(
        a,
        [
          ['Minho broke the window.', null],
          ['  ○ 강조 구문', c.green],
        ],
        400,
        325,
        { size: 26, alpha: k(9.3, 9.8) },
      )
      const g = k(9.9, 10.4)
      if (g > 0.001) {
        const p = segs(
          a,
          [
            ['It is', c.sub],
            [' strange ', null],
            ['that', c.sub],
            [' he is late.', null],
          ],
          400,
          395,
          { size: 26, alpha: g },
        )
        a.strike(p[0][0], 395, p[0][1], k(10.3, 10.7))
        a.strike(p[2][0], 395, p[2][1], k(10.3, 10.7))
        segs(
          a,
          [
            ['strange he is late.', null],
            ['  ✕ 가주어 구문', c.red],
          ],
          400,
          450,
          { size: 26, alpha: k(10.8, 11.3) },
        )
      }
    },
  }
})()

// h1a 고1(공통수학1) 개념 장면
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const M = { italic: true, font: '"Cambria Math", "STIX Two Math", "Times New Roman", serif', weight: 400 }
  const neg = (v) => (v < 0 ? '−' + -v : String(v))

  S['b-poly'] = {
    len: 10,
    steps: [
      [0, '(x + 2)(x² − 2x + 4): 칸마다 한 항씩 곱해요.'],
      [3.5, '같은 차수끼리 모으면 −2x² + 2x² = 0, 4x − 4x = 0'],
      [6.5, '남는 건 x³ + 8. 거꾸로 읽으면 <b>x³ + 8 = (x + 2)(x² − 2x + 4)</b> (인수분해)'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('(x + 2)(x² − 2x + 4)', 400, 55, { ...M, size: 36, align: 'center' })
      const X0 = 220
      const Y0 = 140
      const CW = 150
      const RH = 80
      const top = ['x²', '−2x', '+4']
      const left = ['x', '+2']
      const cell = [
        ['x³', '−2x²', '4x'],
        ['2x²', '−4x', '8'],
      ]
      // 같은 차수 표시: 1 = x², 2 = x
      const kind = [
        [0, 1, 2],
        [1, 2, 0],
      ]
      top.forEach((s, j) =>
        a.text(s, X0 + CW * j + CW / 2, Y0 - 24, { ...M, size: 28, align: 'center', color: c.math, alpha: k(0.2, 0.6) }),
      )
      left.forEach((s, i) =>
        a.text(s, X0 - 18, Y0 + RH * i + RH / 2, { ...M, size: 28, align: 'right', color: c.math, alpha: k(0.2, 0.6) }),
      )
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          const x = X0 + CW * j
          const y = Y0 + RH * i
          const at = 0.6 + (i * 3 + j) * 0.4
          const kd = kind[i][j]
          if (kd) a.box(x + 4, y + 4, CW - 8, RH - 8, { fill: kd === 1 ? c.amber : c.green, alpha: 0.25 * k(3.5, 4), r: 8 })
          a.box(x, y, CW, RH, { stroke: c.rule, width: 2, r: 0, alpha: k(0.2, 0.6) })
          // 서로 지워지는 칸은 글자를 흐리게
          const fade = kd ? 1 - 0.6 * k(5.6, 6.2) : 1
          a.text(cell[i][j], x + CW / 2, y + RH / 2, { ...M, size: 32, align: 'center', alpha: k(at, at + 0.4) * fade })
        }
      a.text('−2x² + 2x² = 0', 300, 335, { ...M, size: 30, align: 'center', color: c.amber, alpha: k(4, 4.5) })
      a.text('4x − 4x = 0', 560, 335, { ...M, size: 30, align: 'center', color: c.green, alpha: k(4.6, 5.1) })
      a.text('x³ + 0x² + 0x + 8 = x³ + 8', 400, 385, { ...M, size: 34, align: 'center', alpha: k(6.5, 7) })
      const w = a.width('x³ + 8 = (x + 2)(x² − 2x + 4)', { ...M, size: 30 })
      a.hl(400 - w / 2 - 4, 448, w + 8, 12, k(7.6, 8.2))
      a.text('x³ + 8 = (x + 2)(x² − 2x + 4)', 400, 437, { ...M, size: 30, align: 'center', color: c.math, alpha: k(7.2, 7.7) })
    },
  }

  S['b-quadrel'] = {
    len: 10,
    steps: [
      [0, 'y = x²과 직선 y = 2x + n을 같다고 놓으면 x² − 2x − n = 0'],
      [3, 'D/4 = 1 + n: n = 2면 두 점, n = −1이면 접함, n = −3이면 안 만남'],
      [6.5, '교점의 x좌표가 곧 이 방정식의 실근이에요. 접점은 중근 <b>x = 1</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const ax = a.axes([30, 40, 400, 420], -2.5, 3.5, -4, 9)
      ax.draw({ p: k(0, 0.5) })
      ax.curve((x) => x * x, { color: c.math, width: 4, p: k(0.4, 1.6) })
      const lines = [
        [2, c.green, '두 점', 'D/4 = 3 > 0'],
        [-1, c.amber, '접함', 'D/4 = 0'],
        [-3, c.red, '안 만남', 'D/4 = −2 < 0'],
      ]
      a.text('x² = 2x + n', 460, 70, { ...M, size: 30, alpha: k(0.8, 1.3) })
      a.text('x² − 2x − n = 0', 460, 118, { ...M, size: 30, alpha: k(1.4, 1.9) })
      a.text('D/4 = 1 + n', 460, 166, { ...M, size: 30, color: c.math, alpha: k(2, 2.5) })
      lines.forEach(([n, col, word, d], i) => {
        const at = 3 + i * 0.8
        ax.curve((x) => 2 * x + n, { color: col, width: 3, p: k(at, at + 0.6) })
        const y = 240 + i * 82
        a.text(`n = ${neg(n)} → ${word}`, 460, y, { size: 26, weight: 800, color: col, alpha: k(at, at + 0.4) })
        a.text(d, 460, y + 34, { ...M, size: 27, color: c.sub, alpha: k(at + 0.2, at + 0.6) })
      })
      const r3 = Math.sqrt(3)
      ;[
        [1 - r3, 4 - 2 * r3, c.green],
        [1 + r3, 4 + 2 * r3, c.green],
        [1, 1, c.amber],
      ].forEach(([x, y, col], i) => a.dot(ax.sx(x), ax.sy(y), { r: 8, color: col, alpha: k(6.5 + i * 0.3, 6.8 + i * 0.3) }))
      a.text('접점 (1, 1)', 642, 322, { size: 24, weight: 800, color: c.amber, alpha: k(7.4, 7.8) })
    },
  }

  S['b-higheq'] = {
    len: 11,
    steps: [
      [0, 'x³ − 7x + 6: x = 1을 넣으면 1 − 7 + 6 = 0 → (x − 1)이 인수'],
      [3, '조립제법: 계수 1, 0, −7, 6을 쓰고 내리고 · 곱하고 · 더해요. 빠진 x²항은 0'],
      [7.4, '몫 x² + x − 6 = (x + 3)(x − 2) → <b>x = 1, 2, −3</b>'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('x³ − 7x + 6 = 0', 60, 55, { ...M, size: 34 })
      a.text('f(1) = 1 − 7 + 6 = 0', 60, 105, { ...M, size: 28, alpha: k(0.8, 1.3) })
      a.text('(x − 1)이 인수', 400, 105, { size: 26, weight: 800, color: c.marker, alpha: k(1.6, 2.1) })
      const X = [260, 380, 500, 620]
      const R1 = 180
      const R2 = 228
      const R3 = 295
      a.text('1', 160, R1, { ...M, size: 32, color: c.math, align: 'center', alpha: k(3, 3.4) })
      a.line(200, 150, 200, 265, { color: c.ink, width: 2, alpha: k(3, 3.4) })
      a.line(200, 262, 690, 262, { color: c.ink, width: 2, alpha: k(3, 3.4) })
      ;[1, 0, -7, 6].forEach((v, j) =>
        a.text(neg(v), X[j], R1, {
          ...M,
          size: 32,
          align: 'center',
          color: j === 1 ? c.marker : c.ink,
          alpha: k(3.2 + j * 0.15, 3.6 + j * 0.15),
        }),
      )
      const prod = [null, 1, 1, -6]
      const res = [1, 1, -6, 0]
      res.forEach((v, j) => {
        const at = 3.8 + j * 0.9
        if (j) {
          a.arrow(X[j - 1] + 18, R3 - 20, X[j] - 22, R2 + 14, { color: c.sub, width: 2, head: 8, p: k(at - 0.5, at - 0.2) })
          a.text(neg(prod[j]), X[j], R2, { ...M, size: 30, align: 'center', color: c.sub, alpha: k(at - 0.3, at) })
        }
        a.text(neg(v), X[j], R3, { ...M, size: 32, align: 'center', color: j === 3 ? c.red : c.math, alpha: k(at, at + 0.3) })
      })
      a.ring(X[3], R3, 26, { color: c.red, width: 3, p: k(6.9, 7.3) })
      a.text('나머지', 660, R3, { size: 24, weight: 800, color: c.red, alpha: k(7, 7.3) })
      a.text('(x − 1)(x² + x − 6) = 0', 60, 365, { ...M, size: 30, alpha: k(7.4, 7.9) })
      const fin = '(x − 1)(x + 3)(x − 2) = 0  →  x = 1, 2, −3'
      a.hl(56, 438, a.width(fin, { ...M, size: 30 }) + 8, 12, k(8.8, 9.4))
      a.text(fin, 60, 425, { ...M, size: 30, color: c.math, alpha: k(8.2, 8.7) })
    },
  }

  S['b-ineq'] = {
    len: 11,
    steps: [
      [0, '|x − 3| &lt; 2 → −2 &lt; x − 3 &lt; 2 → <b>1 &lt; x &lt; 5</b> (빈 점: 끝 빼기)'],
      [3.5, 'x² − 2x − 8 = (x + 2)(x − 4) ≤ 0 → <b>−2 ≤ x ≤ 4</b> (찬 점: 끝 넣기)'],
      [7, '둘 다 맞는 곳 1 &lt; x ≤ 4가 해 → 정수는 <b>2, 3, 4</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const X = (v) => 60 + (v + 3) * 76
      const LY = 330
      a.text('|x − 3| < 2', 40, 60, { ...M, size: 30, color: c.math, alpha: k(0, 0.4) })
      a.text('x² − 2x − 8 ≤ 0', 420, 60, { ...M, size: 30, color: c.amber, alpha: k(3.5, 3.9) })
      a.box(X(1), 110, X(4) - X(1), 235, { fill: c.green, alpha: 0.18 * k(7, 7.5), r: 6 })
      a.arrow(40, LY, 770, LY, { color: c.ink, width: 2, head: 9, p: k(0, 0.5) })
      for (let v = -3; v <= 6; v++) {
        a.line(X(v), LY - 8, X(v), LY + 8, { color: c.ink, width: 2, alpha: k(0.2, 0.6) })
        a.text(neg(v), X(v), LY + 34, { size: 22, weight: 700, font: a.MONO, align: 'center', alpha: k(0.2, 0.6) })
      }
      // 1 < x < 5 : 빈 점
      const pA = k(1, 2)
      const yA = 170
      a.text('1 < x < 5', (X(1) + X(5)) / 2, 135, { ...M, size: 28, color: c.math, align: 'center', alpha: k(1.6, 2) })
      a.line(X(1) + 10, yA, X(1) + 10 + (X(5) - X(1) - 20) * pA, yA, { color: c.math, width: 6, alpha: pA > 0 ? 1 : 0 })
      a.ring(X(1), yA, 10, { color: c.math, width: 3, alpha: k(0.8, 1) })
      a.ring(X(5), yA, 10, { color: c.math, width: 3, alpha: k(1.9, 2.1) })
      // −2 ≤ x ≤ 4 : 찬 점
      const pB = k(4.4, 5.4)
      const yB = 255
      a.text('−2 ≤ x ≤ 4', (X(-2) + X(4)) / 2, 220, { ...M, size: 28, color: c.amber, align: 'center', alpha: k(5, 5.4) })
      a.line(X(-2), yB, X(-2) + (X(4) - X(-2)) * pB, yB, { color: c.amber, width: 6, alpha: pB > 0 ? 1 : 0 })
      a.dot(X(-2), yB, { r: 10, color: c.amber, alpha: k(4.2, 4.4) })
      a.dot(X(4), yB, { r: 10, color: c.amber, alpha: k(5.3, 5.5) })
      ;[2, 3, 4].forEach((v, i) => a.dot(X(v), LY, { r: 9, color: c.green, alpha: k(7.8 + i * 0.3, 8.1 + i * 0.3) }))
      a.text('해: 1 < x ≤ 4  →  정수 2, 3, 4', 400, 430, { size: 28, weight: 800, align: 'center', color: c.green, alpha: k(8, 8.5) })
    },
  }
})()

// h1b 고1 개념 장면 (공통수학2)
;(function () {
  const S = (window.SCENES = window.SCENES || {})

  // 화면 좌표의 원(호) 점들
  const arcPts = (cx, cy, r, a0 = 0, a1 = Math.PI * 2, n = 72) => {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)])
    }
    return pts
  }

  S['b-line'] = {
    len: 10,
    steps: [
      [0, '기울기가 3/4로 같고 y절편이 다른 두 직선은 <b>평행</b>'],
      [3.5, '수선 PH의 기울기는 −4/3: 3/4 × (−4/3) = −1이라 <b>수직</b>'],
      [7, '점 P(4, −1)과 직선 3x − 4y + 4 = 0 사이의 거리 = 20/5 = <b>4</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const ax = a.axes([40, 40, 400, 400], -3, 5, -3, 5)
      ax.draw({ p: k(0, 0.5) })
      ax.curve((x) => 0.75 * x + 1, { color: c.math, width: 4, p: k(0.4, 1.4) })
      ax.curve((x) => 0.75 * x - 2, { color: c.green, width: 4, p: k(1, 2) })
      const T = (s, y, o = {}) => a.text(s, 470, y, { size: 24, weight: 800, ...o })
      T('3x − 4y + 4 = 0', 60, { color: c.math, alpha: k(0.6, 1.2) })
      T('3x − 4y − 8 = 0', 100, { color: c.green, alpha: k(1.2, 1.8) })
      T('기울기 3/4 같음 → 평행', 145, { alpha: k(2, 2.5) })
      // 수선 PH
      const P = [4, -1]
      const H = [1.6, 2.2]
      const px = ax.sx(P[0])
      const py = ax.sy(P[1])
      const hx = ax.sx(H[0])
      const hy = ax.sy(H[1])
      const kp = k(3.6, 4.6)
      a.dot(px, py, { color: c.red, r: 7, alpha: k(3.5, 3.9) })
      a.text('P(4, −1)', px - 12, py + 22, { size: 22, weight: 800, color: c.red, align: 'right', alpha: k(3.5, 3.9) })
      a.line(px, py, px + (hx - px) * kp, py + (hy - py) * kp, { color: c.red, width: 3, alpha: k(3.6, 3.8) })
      if (kp > 0.98) {
        // 직각 표시: 직선 방향 (4, 3)/5, H→P 방향 (3, −4)/5
        const s = 0.3
        const u = [0.8 * s, 0.6 * s]
        const v = [0.6 * s, -0.8 * s]
        const q1 = [ax.sx(H[0] + u[0]), ax.sy(H[1] + u[1])]
        const q2 = [ax.sx(H[0] + u[0] + v[0]), ax.sy(H[1] + u[1] + v[1])]
        const q3 = [ax.sx(H[0] + v[0]), ax.sy(H[1] + v[1])]
        a.poly([q1, q2, q3], { color: c.red, width: 2 })
        a.dot(hx, hy, { color: c.red, r: 5 })
        a.text('H', hx - 30, hy - 12, { size: 22, weight: 800, color: c.red })
      }
      T('PH 기울기 −4/3', 205, { color: c.red, alpha: k(4.4, 5) })
      T('3/4 × (−4/3) = −1', 245, { alpha: k(5, 5.5) })
      T('→ 수직', 285, { alpha: k(5, 5.5) })
      T('거리 PH', 345, { alpha: k(7, 7.5) })
      T('= |3·4 − 4·(−1) + 4| / 5', 385, { size: 23, alpha: k(7.4, 7.9) })
      T('= 20/5 = 4', 425, { size: 26, weight: 900, color: c.red, alpha: k(8, 8.5) })
    },
  }

  S['b-circle'] = {
    len: 10,
    steps: [
      [0, '원 x² + y² = 25: 중심 O(0, 0), 반지름 5'],
      [2.5, '중심과 직선 사이 거리 d &lt; 5면 두 점, d &gt; 5면 안 만나요.'],
      [6.5, 'd = 5면 접해요. 점 (3, 4)에서의 접선은 <b>3x + 4y = 25</b>'],
    ],
    draw(a) {
      const { c, k } = a
      const ax = a.axes([40, 40, 420, 420], -6, 8, -6, 8)
      ax.draw({ p: k(0, 0.5) })
      const ox = ax.sx(0)
      const oy = ax.sy(0)
      const R = ax.sx(5) - ox
      a.poly(arcPts(ox, oy, R), { color: c.math, width: 4, p: k(0.4, 1.8) })
      a.dot(ox, oy, { r: 5, alpha: k(0.4, 0.8) })
      a.text('O', ox - 22, oy + 18, { size: 22, weight: 800, alpha: k(0.4, 0.8) })
      const lines = [
        [10, c.green, 2.6],
        [25, c.amber, 3.4],
        [35, c.red, 4.2],
      ]
      lines.forEach(([cc, col, at]) => {
        ax.curve((x) => (cc - 3 * x) / 4, { color: col, width: 3, p: k(at, at + 0.8) })
      })
      // 중심에서 수선 (방향 (3, 4)/5)
      const kd = k(5, 6)
      a.line(ox, oy, ox + (ax.sx(4.2) - ox) * kd, oy + (ax.sy(5.6) - oy) * kd, { color: c.ink, width: 2, dash: [6, 6] })
      lines.forEach(([cc, col]) => {
        const d = cc / 5
        a.dot(ax.sx(0.6 * d), ax.sy(0.8 * d), { color: col, r: 6, alpha: k(5.6, 6) })
      })
      const T = (s, y, o = {}) => a.text(s, 490, y, { size: 23, weight: 800, ...o })
      T('x² + y² = 25, r = 5', 60, { color: c.math, alpha: k(0.6, 1.2) })
      T('3x + 4y = 10', 115, { color: c.green, alpha: k(2.6, 3) })
      T('d = 10/5 = 2 < 5: 두 점', 150, { alpha: k(5.6, 6) })
      T('3x + 4y = 35', 205, { color: c.red, alpha: k(4.2, 4.6) })
      T('d = 35/5 = 7 > 5: 없음', 240, { alpha: k(5.6, 6) })
      T('3x + 4y = 25', 295, { color: c.amber, alpha: k(3.4, 3.8) })
      T('d = 25/5 = 5: 접함', 330, { alpha: k(6.6, 7) })
      T('(3, 4)에서의 접선', 395, { alpha: k(7.2, 7.7) })
      T('3·x + 4·y = 5²', 435, { size: 26, weight: 900, color: c.amber, alpha: k(7.8, 8.3) })
    },
  }

  S['b-move'] = {
    len: 12,
    steps: [
      [0, '점 P(2, 1)을 x축 방향으로 −3, y축 방향으로 2만큼: <b>더해서</b> (−1, 3)'],
      [3, 'x축 대칭은 y의 부호, y축 대칭은 x의 부호, 원점 대칭은 둘 다 바꿔요.'],
      [6.5, '직선 y = x 대칭은 x와 y를 바꿔요: (2, 1) → (1, 2)'],
      [9, '도형의 방정식은 반대로 x 대신 <b>x − m</b>, y 대신 <b>y − n</b>을 넣어요.'],
    ],
    draw(a) {
      const { c, k } = a
      const ax = a.axes([40, 40, 400, 400], -4, 4, -4, 4)
      ax.draw({ p: k(0, 0.5) })
      const X = ax.sx
      const Y = ax.sy
      const fade = 1 - 0.6 * k(3, 3.5)
      // 평행이동
      a.arrow(X(2), Y(1), X(-1), Y(1), { color: c.amber, width: 3, p: k(0.8, 1.6), alpha: fade })
      a.arrow(X(-1), Y(1), X(-1), Y(3), { color: c.amber, width: 3, p: k(1.6, 2.2), alpha: fade })
      a.dot(X(-1), Y(3), { color: c.amber, r: 7, alpha: k(2.1, 2.4) })
      a.text('(−1, 3)', X(-1) - 12, Y(3) - 18, { size: 22, weight: 800, color: c.amber, align: 'right', alpha: k(2.1, 2.4) })
      // 대칭이동
      const sym = [
        [2, -1, 'x축 (2, −1)', 3.2],
        [-2, 1, 'y축 (−2, 1)', 4],
        [-2, -1, '', 4.8],
      ]
      sym.forEach(([x, y, lab, at]) => {
        a.line(X(2), Y(1), X(x), Y(y), { color: c.green, width: 2, dash: [5, 6], alpha: 0.6 * k(at, at + 0.4) })
        a.dot(X(x), Y(y), { color: c.green, r: 7, alpha: k(at, at + 0.4) })
        if (lab) a.text(lab, X(x), Y(y) + 26, { size: 22, weight: 800, color: c.green, align: 'center', alpha: k(at, at + 0.4) })
      })
      // 원점 대칭 이름은 점 왼쪽에 두 줄(왼쪽 여백 20 안, y = x 선과 안 겹치게)
      const ko = k(4.8, 5.2)
      a.text('원점', X(-2) - 11, Y(-1) - 12, { size: 22, weight: 800, color: c.green, align: 'right', alpha: ko })
      a.text('(−2, −1)', X(-2) - 11, Y(-1) + 14, { size: 22, weight: 800, color: c.green, align: 'right', alpha: ko })
      // y = x
      a.line(X(-4), Y(-4), X(-4) + (X(4) - X(-4)) * k(6.6, 7.4), Y(-4) + (Y(4) - Y(-4)) * k(6.6, 7.4), {
        color: c.red,
        width: 2,
        dash: [8, 6],
      })
      a.text('y = x', X(3.1), Y(3.6), { size: 22, weight: 800, color: c.red, align: 'right', alpha: k(7, 7.4) })
      a.dot(X(1), Y(2), { color: c.red, r: 7, alpha: k(7.4, 7.8) })
      a.text('(1, 2)', X(1), Y(2) - 26, { size: 22, weight: 800, color: c.red, align: 'center', alpha: k(7.4, 7.8) })
      // P
      a.dot(X(2), Y(1), { color: c.math, r: 8 })
      a.text('P(2, 1)', X(2) + 12, Y(1) - 18, { size: 22, weight: 900, color: c.math })
      const T = (s, y, o = {}) => a.text(s, 470, y, { size: 24, weight: 800, ...o })
      T('평행이동 (x + m, y + n)', 60, { color: c.amber, alpha: k(0.4, 0.9) })
      T('(2 − 3, 1 + 2) = (−1, 3)', 98, { size: 22, alpha: k(2.2, 2.7) })
      T('x축 대칭 (x, −y)', 158, { color: c.green, alpha: k(3.2, 3.6) })
      T('y축 대칭 (−x, y)', 196, { color: c.green, alpha: k(4, 4.4) })
      T('원점 대칭 (−x, −y)', 234, { color: c.green, alpha: k(4.8, 5.2) })
      T('y = x 대칭 (y, x)', 294, { color: c.red, alpha: k(7.4, 7.8) })
      T('방정식은 빼서 넣기', 354, { alpha: k(9, 9.4) })
      T('x → x − m', 394, { size: 26, font: a.MONO, alpha: k(9.4, 9.8) })
      T('y → y − n', 434, { size: 26, font: a.MONO, alpha: k(9.6, 10) })
    },
  }

  S['b-set'] = {
    len: 10,
    steps: [
      [0, 'n(A) = 8, n(B) = 6. 그냥 더하면 겹친 3을 <b>두 번</b> 세요.'],
      [3.5, 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = 8 + 6 − 3 = 11'],
      [6.5, 'n(U) = 15일 때 바깥은 (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ: 15 − 11 = 4'],
    ],
    draw(a) {
      const { c, k } = a
      a.box(40, 50, 440, 380, { stroke: c.ink, width: 2, r: 6, alpha: k(0, 0.4) })
      a.text('U', 60, 405, { size: 24, weight: 900, alpha: k(0, 0.4) })
      const A = [200, 240]
      const B = [320, 240]
      const r = 120
      a.fillPoly(arcPts(A[0], A[1], r), c.math, 0.18 * k(0.3, 0.8))
      a.fillPoly(arcPts(B[0], B[1], r), c.amber, 0.25 * k(0.8, 1.3))
      // 겹친 부분 (두 원의 교점 x = 260)
      const th = Math.PI / 3
      const lens = [...arcPts(A[0], A[1], r, -th, th, 30), ...arcPts(B[0], B[1], r, Math.PI - th, Math.PI + th, 30)]
      a.fillPoly(lens, c.red, 0.3 * k(2, 2.5))
      a.ring(A[0], A[1], r, { color: c.math, width: 3, p: k(0.3, 0.9) })
      a.ring(B[0], B[1], r, { color: c.amber, width: 3, p: k(0.8, 1.4) })
      a.text('A', 95, 95, { size: 28, weight: 900, color: c.math, alpha: k(0.3, 0.7) })
      a.text('B', 410, 95, { size: 28, weight: 900, color: c.amber, alpha: k(0.8, 1.2) })
      const N = (s, x, y, at, col) =>
        a.text(s, x, y, { size: 34, weight: 900, align: 'center', font: a.MONO, color: col || c.ink, alpha: k(at, at + 0.4) })
      N('5', 140, 240, 1)
      N('3', 260, 240, 1.2, c.red)
      N('3', 380, 240, 1.4)
      N('4', 440, 395, 6.6)
      const T = (s, y, o = {}) => a.text(s, 510, y, { size: 24, weight: 800, ...o })
      T('n(A) = 5 + 3 = 8', 70, { color: c.math, alpha: k(1, 1.5) })
      T('n(B) = 3 + 3 = 6', 110, { color: c.amber, alpha: k(1.4, 1.9) })
      T('겹친 3을 두 번 셈', 160, { color: c.red, alpha: k(2.2, 2.7) })
      T('n(A ∪ B)', 220, { alpha: k(3.6, 4) })
      T('= 8 + 6 − 3 = 11', 260, { size: 26, weight: 900, font: a.MONO, alpha: k(4, 4.6) })
      T('n(U) = 15', 320, { alpha: k(6.6, 7) })
      T('(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ', 360, { alpha: k(7, 7.5) })
      T('= 15 − 11 = 4', 400, { size: 26, weight: 900, font: a.MONO, alpha: k(7.6, 8.1) })
    },
  }

  S['b-prop'] = {
    len: 10,
    steps: [
      [0, 'U = {1, 2, …, 12}에서 p: 4의 배수, q: 2의 배수 → 진리집합 P ⊂ Q'],
      [3, 'P ⊂ Q이니까 p → q는 참. p는 <b>충분조건</b>, q는 <b>필요조건</b>'],
      [6.5, 'Q 밖(홀수)은 모두 P 밖 → 대우 ~q → ~p도 참'],
    ],
    draw(a) {
      const { c, k } = a
      a.box(40, 50, 440, 400, { stroke: c.ink, width: 2, r: 6, alpha: k(0, 0.4) })
      a.text('U', 58, 76, { size: 24, weight: 900, alpha: k(0, 0.4) })
      a.fillPoly(arcPts(260, 250, 150), c.amber, 0.2 * k(0.3, 0.8))
      a.ring(260, 250, 150, { color: c.amber, width: 3, p: k(0.3, 1) })
      a.fillPoly(arcPts(260, 300, 75), c.math, 0.25 * k(1, 1.5))
      a.ring(260, 300, 75, { color: c.math, width: 3, p: k(1, 1.6) })
      a.text('Q', 260, 125, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(0.5, 0.9) })
      a.text('P', 260, 250, { size: 26, weight: 900, align: 'center', color: c.math, alpha: k(1.2, 1.6) })
      const N = (s, x, y, at) => a.text(s, x, y, { size: 26, weight: 800, align: 'center', font: a.MONO, alpha: k(at, at + 0.4) })
      ;[
        ['4', 222, 292],
        ['8', 298, 292],
        ['12', 260, 340],
      ].forEach(([s, x, y]) => N(s, x, y, 1.4))
      ;[
        ['2', 195, 185],
        ['6', 260, 185],
        ['10', 325, 185],
      ].forEach(([s, x, y]) => N(s, x, y, 0.8))
      const odd = [
        ['1', 75, 150],
        ['3', 75, 260],
        ['5', 75, 370],
        ['7', 445, 150],
        ['9', 445, 260],
        ['11', 445, 370],
      ]
      odd.forEach(([s, x, y], i) => {
        N(s, x, y, 2)
        a.ring(x, y, 22, { color: c.green, width: 3, p: k(6.6 + i * 0.15, 7 + i * 0.15) })
      })
      const T = (s, y, o = {}) => a.text(s, 510, y, { size: 24, weight: 800, ...o })
      T('p: 4의 배수', 75, { color: c.math, alpha: k(1, 1.4) })
      T('q: 2의 배수', 115, { color: c.amber, alpha: k(0.5, 0.9) })
      T('P ⊂ Q', 170, { size: 28, weight: 900, alpha: k(2, 2.5) })
      T('p → q 참', 225, { alpha: k(3, 3.4) })
      T('p는 충분조건', 275, { color: c.math, alpha: k(3.8, 4.2) })
      T('q는 필요조건', 315, { color: c.amber, alpha: k(4.4, 4.8) })
      T('대우 ~q → ~p', 380, { color: c.green, alpha: k(7.4, 7.8) })
      T('도 참', 420, { color: c.green, alpha: k(7.8, 8.2) })
    },
  }

  S['b-func'] = {
    len: 10,
    steps: [
      [0, '(g ∘ f)(2): 안쪽 f를 먼저. f(2) = 3, 그다음 g(3) = 9'],
      [3.5, '역함수는 거꾸로 가요: f(2) = 3이면 <b>f⁻¹(3) = 2</b>'],
      [6.5, 'y = f(x)와 y = f⁻¹(x)의 그래프는 직선 y = x에 대하여 대칭'],
    ],
    draw(a) {
      const { c, k, t } = a
      const node = (s, x, w, col, at) => {
        a.box(x, 70, w, 60, { stroke: col, width: 3, r: 12, alpha: k(at, at + 0.4) })
        a.text(s, x + w / 2, 101, { size: 24, weight: 900, align: 'center', color: col, alpha: k(at, at + 0.4) })
      }
      const arr = (x1, x2, at) => a.arrow(x1, 100, x2, 100, { color: c.ink, width: 3, p: k(at, at + 0.4) })
      node('2', 30, 50, c.ink, 0.2)
      arr(85, 125, 0.5)
      node('f(x) = 2x − 1', 130, 190, c.math, 0.7)
      arr(325, 365, 1.1)
      node('3', 370, 50, c.ink, 1.4)
      arr(425, 465, 1.7)
      node('g(x) = x²', 470, 150, c.green, 1.9)
      arr(625, 675, 2.3)
      node('9', 680, 50, c.ink, 2.6)
      // 거꾸로
      const kb = k(3.6, 4.6)
      a.arrow(395, 150, 395 + (55 - 395) * kb, 150, { color: c.amber, width: 3, p: 1, alpha: k(3.6, 3.7) })
      a.text('f⁻¹', 225, 170, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: k(4.4, 4.8) })
      a.text('(g ∘ f)(2) = g(f(2)) = g(3) = 9', 40, 215, { size: 26, weight: 900, font: a.MONO, alpha: k(2.6, 3) })
      const T = (s, y, o = {}) => a.text(s, 40, y, { size: 24, weight: 800, ...o })
      T('f(2) = 3  ⇔  f⁻¹(3) = 2', 275, { color: c.amber, alpha: k(4.6, 5) })
      T('y = f(x) 위의 점 (2, 3)', 335, { color: c.math, alpha: k(6.6, 7) })
      T('y = f⁻¹(x) 위의 점 (3, 2)', 375, { color: c.amber, alpha: k(7, 7.4) })
      T('직선 y = x에 대하여 대칭', 425, { color: c.red, alpha: k(7.6, 8) })
      // 그래프
      const ax = a.axes([500, 235, 240, 240], -1, 5, -1, 5)
      if (t > 6.5) ax.draw({ p: k(6.5, 6.9) })
      ax.curve((x) => x, { color: c.red, width: 2, dash: [8, 6], p: k(7.6, 8.2) })
      ax.curve((x) => 2 * x - 1, { color: c.math, width: 3, p: k(6.7, 7.3) })
      ax.curve((x) => (x + 1) / 2, { color: c.amber, width: 3, p: k(7.1, 7.7) })
      a.dot(ax.sx(2), ax.sy(3), { color: c.math, r: 7, alpha: k(7, 7.3) })
      a.dot(ax.sx(3), ax.sy(2), { color: c.amber, r: 7, alpha: k(7.4, 7.7) })
    },
  }

  S['b-ratfunc'] = {
    len: 10,
    steps: [
      [0, 'y = 2/(x − 1) + 1: 분모가 0이 되는 x = 1, 다가가는 값 y = 1이 점근선'],
      [3.5, '그래프는 두 점근선이 만나는 점 (1, 1)에 대하여 대칭이에요.'],
      [6.5, 'y = √(x + 2) − 1은 점 (−2, −1)에서 시작: 정의역 x ≥ −2, 치역 y ≥ −1'],
    ],
    draw(a) {
      const { c, k, t } = a
      // 왼쪽: 유리함수
      const L = a.axes([40, 60, 330, 330], -3, 5, -3, 5)
      L.draw({ p: k(0, 0.5) })
      a.text('y = 2/(x − 1) + 1', 205, 35, { size: 24, weight: 900, align: 'center', color: c.math, alpha: k(0, 0.5) })
      const ka = k(1.2, 2)
      a.line(L.sx(1), 60, L.sx(1), 60 + 330 * ka, { color: c.red, width: 2, dash: [8, 6] })
      a.line(40, L.sy(1), 40 + 330 * ka, L.sy(1), { color: c.red, width: 2, dash: [8, 6] })
      a.text('x = 1', L.sx(1) + 8, 375, { size: 22, weight: 800, color: c.red, alpha: k(1.8, 2.2) })
      a.text('y = 1', 365, L.sy(1) + 17, { size: 22, weight: 800, color: c.red, align: 'right', alpha: k(1.8, 2.2) })
      const f = (x) => 2 / (x - 1) + 1
      L.curve(f, { from: -3, to: 0.95, color: c.math, width: 4, p: k(0.4, 1.4) })
      L.curve(f, { from: 1.05, to: 5, color: c.math, width: 4, p: k(0.4, 1.4) })
      // 대칭
      const kc = k(3.6, 4.4)
      a.line(L.sx(0), L.sy(-1), L.sx(0) + (L.sx(2) - L.sx(0)) * kc, L.sy(-1) + (L.sy(3) - L.sy(-1)) * kc, {
        color: c.amber,
        width: 2,
        dash: [5, 5],
      })
      a.dot(L.sx(1), L.sy(1), { color: c.amber, r: 7, alpha: k(3.5, 3.9) })
      a.dot(L.sx(2), L.sy(3), { color: c.math, r: 6, alpha: k(4.2, 4.5) })
      a.dot(L.sx(0), L.sy(-1), { color: c.math, r: 6, alpha: k(4.2, 4.5) })
      a.text('점근선 x = 1, y = 1', 40, 425, { size: 22, weight: 800, alpha: k(2.2, 2.7) })
      a.text('대칭의 중심 (1, 1)', 40, 460, { size: 22, weight: 800, color: c.amber, alpha: k(4.4, 4.9) })
      // 오른쪽: 무리함수
      const R = a.axes([430, 60, 330, 330], -3, 5, -3, 5)
      if (t > 6.5) R.draw({ p: k(6.5, 7) })
      a.text('y = √(x + 2) − 1', 595, 35, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(6.5, 7) })
      R.curve((x) => Math.sqrt(x + 2) - 1, { from: -2, to: 5, color: c.green, width: 4, p: k(7, 8) })
      a.dot(R.sx(-2), R.sy(-1), { color: c.red, r: 7, alpha: k(7, 7.3) })
      a.text('(−2, −1)', R.sx(-2), R.sy(-1) + 26, { size: 22, weight: 800, color: c.red, align: 'center', alpha: k(7, 7.3) })
      a.text('정의역 x ≥ −2', 430, 425, { size: 22, weight: 800, alpha: k(8, 8.4) })
      a.text('치역 y ≥ −1', 430, 460, { size: 22, weight: 800, alpha: k(8.3, 8.7) })
    },
  }
})()

// esc34 초등 3~4학년 과학 개념 장면
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const PI = Math.PI
  const L = (p, q, s) => p + (q - p) * s

  // 타원 위의 점들
  function ell(cx, cy, rx, ry, n = 36, a0 = 0, a1 = 2 * PI) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)])
    }
    return pts
  }
  // 글자 든 둥근 상자, 가운데 (x, y)
  function chip(a, s, x, y, o = {}) {
    const size = o.size || 24
    const al = o.alpha ?? 1
    const w = a.width(s, { size, weight: 800 }) + 24
    const h = size + 20
    a.box(x - w / 2, y - h / 2, w, h, { fill: o.fill || a.c.paper2, stroke: o.color || a.c.sci, width: 2, alpha: al, r: 10 })
    a.text(s, x, y, { size, weight: 800, align: 'center', color: o.tcolor || a.c.ink, alpha: al })
    return w
  }
  // 1. 힘과 우리 생활: 수평잡기 → 용수철저울
  S['es34-force'] = {
    len: 10,
    steps: [
      [0, '받침점에서 <b>같은 거리</b>에 사과와 귤을 올려요.'],
      [3.4, '아래로 내려간 쪽이 <b>더 무거워요</b>. 사과가 귤보다 무거워요.'],
      [6.4, '저울로 재면 정확해요. 사과 <b>250 g</b>, 귤 <b>100 g</b>'],
    ],
    draw(a) {
      const { c, k } = a
      // 받침대와 바닥
      a.line(50, 340, 450, 340, { color: c.rule, width: 3 })
      a.fillPoly(
        [
          [250, 292],
          [222, 340],
          [278, 340],
        ],
        c.sub,
      )
      // 판자 기울기: 사과(왼쪽)가 내려감
      const ang = 0.16 * k(3.6, 4.8)
      const cs = Math.cos(ang)
      const sn = Math.sin(ang)
      const P = (d) => [250 - d * cs, 290 + d * sn] // d: 왼쪽(+) / 오른쪽(-) 거리
      const e1 = P(185)
      const e2 = P(-185)
      a.line(e1[0], e1[1], e2[0], e2[1], { color: c.amber, width: 10 })
      const pa = P(150)
      const pb = P(-150)
      a.fillPoly(ell(pa[0], pa[1] - 34, 30, 30), c.red, 0.85)
      a.fillPoly(ell(pb[0], pb[1] - 25, 20, 20), c.kor, 0.85)
      a.text('사과', pa[0], pa[1] - 88, { size: 24, weight: 800, align: 'center' })
      a.text('귤', pb[0], pb[1] - 68, { size: 24, weight: 800, align: 'center' })
      // 같은 거리 표시
      const al = 1 - k(3.4, 3.8)
      a.arrow(250, 372, 100, 372, { color: c.sub, width: 2, head: 8, alpha: al })
      a.arrow(250, 372, 400, 372, { color: c.sub, width: 2, head: 8, alpha: al })
      a.text('같은 거리', 250, 402, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: al })
      a.text('사과 쪽이 내려감 = 더 무거움', 250, 395, { size: 24, weight: 800, align: 'center', color: c.red, alpha: k(4.8, 5.3) })
      // 용수철저울
      const sa = k(6.4, 6.9)
      if (sa <= 0) return
      a.line(500, 50, 760, 50, { color: c.ink, width: 4, alpha: sa })
      const spring = (x, stretch, r, col, name, g) => {
        const top = 52
        const bot = top + 60 + stretch
        const pts = [[x, top]]
        for (let i = 1; i < 12; i++) pts.push([x + (i % 2 ? 12 : -12), top + ((bot - top) * i) / 12])
        pts.push([x, bot])
        a.poly(pts, { color: c.sub, width: 3, alpha: sa })
        a.fillPoly(ell(x, bot + r + 4, r, r), col, 0.85 * sa)
        a.text(g, x, 345, { size: 28, weight: 900, align: 'center', color: c.ink, alpha: k(7.6, 8) })
        a.text(name, x, 385, { size: 24, weight: 800, align: 'center', color: c.sub, alpha: sa })
      }
      const st = k(6.6, 7.6)
      spring(570, 100 * st, 30, c.red, '사과', '250 g')
      spring(700, 40 * st, 20, c.kor, '귤', '100 g')
      a.text('무거울수록 용수철이 더 많이 늘어나요', 400, 455, { size: 24, weight: 800, align: 'center', color: c.sci, alpha: k(8, 8.4) })
    },
  }

  // 2. 동물의 생활: 분명한 기준으로 나누기
  S['es34-animal'] = {
    len: 10,
    steps: [
      [0, '여러 동물을 하나의 기준으로 나눠 봐요.'],
      [2.6, '“귀여운가?”는 사람마다 달라요. <b>날개가 있는가?</b>는 누가 해도 같아요.'],
      [5.4, '그렇다: 참새, 나비, 오리 / 그렇지 않다: 개, 붕어, 뱀'],
    ],
    draw(a) {
      const { c, k } = a
      const names = ['참새', '개', '나비', '붕어', '오리', '뱀']
      const yes = [true, false, true, false, true, false]
      let yi = 0
      let ni = 0
      names.forEach((s, i) => {
        const x0 = 100 + i * 120
        const y0 = 80
        const tx = yes[i] ? 120 + 100 * yi++ : 480 + 100 * ni++
        const p = k(5.6 + i * 0.25, 6.4 + i * 0.25)
        chip(a, s, L(x0, tx, p), L(y0, 400, p), { alpha: k(i * 0.25, i * 0.25 + 0.5), color: yes[i] && p > 0.99 ? c.green : c.sci })
      })
      // 알맞지 않은 기준 / 알맞은 기준
      const q = k(2.6, 3.2)
      a.text('귀여운가?', 190, 185, { size: 26, weight: 800, align: 'center', color: c.sub, alpha: q })
      a.strike(130, 185, 120, k(3.4, 4))
      a.text('사람마다 달라요', 190, 225, { size: 22, weight: 700, align: 'center', color: c.red, alpha: k(3.6, 4) })
      const q2 = k(4, 4.6)
      a.box(430, 160, 260, 50, { fill: c.paper2, stroke: c.green, width: 3, alpha: q2 })
      a.text('날개가 있는가?', 560, 185, { size: 26, weight: 900, align: 'center', color: c.green, alpha: q2 })
      a.text('누가 해도 같아요', 560, 230, { size: 22, weight: 700, align: 'center', color: c.green, alpha: k(4.4, 4.9) })
      // 두 칸
      const b = k(5.2, 5.6)
      a.box(60, 290, 320, 170, { stroke: c.green, width: 2, alpha: b })
      a.box(420, 290, 320, 170, { stroke: c.sub, width: 2, alpha: b })
      a.text('그렇다', 220, 325, { size: 26, weight: 900, align: 'center', color: c.green, alpha: b })
      a.text('그렇지 않다', 580, 325, { size: 26, weight: 900, align: 'center', color: c.sub, alpha: b })
    },
  }

  // 잎 그리기: 아래가 잎자루, 위가 잎 끝
  function leaf(a, cx, cy, len, wid, tooth, sharp, al = 1) {
    const { c } = a
    const n = 26
    const right = []
    const left = []
    for (let i = 0; i <= n; i++) {
      const s = i / n
      let w = sharp ? wid * Math.pow(Math.sin(PI * s), 1.1) : wid * Math.sqrt(Math.sin(PI * Math.min(s, 0.999)))
      if (!sharp && s < 0.5) w = wid * Math.pow(Math.sin(PI * s), 0.9)
      if (tooth && i > 1 && i < n - 1) w *= i % 2 ? 1.14 : 0.92
      const y = cy + len / 2 - len * s
      right.push([cx + w, y])
      left.push([cx - w, y])
    }
    const pts = right.concat(left.reverse())
    a.fillPoly(pts, c.green, 0.35 * al)
    a.poly(pts.concat([pts[0]]), { color: c.green, width: 2.5, alpha: al })
    a.line(cx, cy + len / 2 + 16, cx, cy - len / 2 + 8, { color: c.green, width: 2, alpha: al })
  }

  // 3. 식물의 생활: 잎을 분명한 기준으로
  S['es34-plant'] = {
    len: 10,
    steps: [
      [0, '잎 네 장을 <b>눈으로 확인되는 특징</b>으로 나눠 봐요.'],
      [2.6, '기준: <b>잎 가장자리가 톱니 모양인가?</b>'],
      [5.4, '그렇다: 가, 다 / 그렇지 않다: 나, 라. 누가 나눠도 같아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const L4 = [
        ['가', true, true],
        ['나', false, false],
        ['다', true, false],
        ['라', false, true],
      ]
      let yi = 0
      let ni = 0
      L4.forEach(([nm, tooth, sharp], i) => {
        const x0 = 130 + i * 180
        const tx = tooth ? 140 + 150 * yi++ : 500 + 150 * ni++
        const p = k(5.6 + i * 0.3, 6.5 + i * 0.3)
        const x = L(x0, tx, p)
        const y = L(130, 395, p)
        const al = k(i * 0.3, i * 0.3 + 0.6)
        leaf(a, x, y, 96, 30, tooth, sharp, al)
        a.text(nm, x + 52, y, { size: 26, weight: 900, color: c.ink, alpha: al })
      })
      const q = k(2.6, 3.2)
      a.box(190, 222, 420, 48, { fill: c.paper2, stroke: c.green, width: 3, alpha: q })
      a.text('잎 가장자리가 톱니 모양인가?', 400, 246, { size: 26, weight: 900, align: 'center', color: c.green, alpha: q })
      const b = k(5.2, 5.6)
      a.box(60, 290, 320, 175, { stroke: c.green, width: 2, alpha: b })
      a.box(420, 290, 320, 175, { stroke: c.sub, width: 2, alpha: b })
      a.text('그렇다(톱니)', 220, 318, { size: 24, weight: 900, align: 'center', color: c.green, alpha: b })
      a.text('그렇지 않다(매끈)', 580, 318, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: b })
    },
  }

  // 4. 생물의 한살이: 배추흰나비
  S['es34-lifecycle'] = {
    len: 11,
    steps: [
      [0, '배추흰나비는 <b>알</b>에서 <b>애벌레</b>가 나와요.'],
      [3, '애벌레는 허물을 벗으며 자라 <b>번데기</b>가 돼요.'],
      [6, '번데기에서 <b>어른벌레</b>가 나와 다시 알을 낳아요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 알
      const e = k(0, 0.8)
      a.fillPoly(ell(200, 130, 11, 18), c.amber, 0.85 * e)
      a.text('알', 200, 185, { size: 26, weight: 900, align: 'center', alpha: e })
      // 애벌레
      a.arrow(250, 130, 520, 130, { color: c.sci, width: 4, head: 12, p: k(1, 1.8) })
      const lv = k(1.8, 2.6)
      for (let i = 0; i < 7; i++)
        a.dot(560 + i * 14, 132 - (i === 6 ? 3 : 0), { r: i === 6 ? 11 : 10, color: c.green, alpha: (i === 6 ? 1 : 0.75) * lv })
      a.text('애벌레', 600, 85, { size: 26, weight: 900, align: 'center', alpha: lv })
      // 번데기
      a.arrow(600, 165, 600, 285, { color: c.sci, width: 4, head: 12, p: k(3.2, 4) })
      const pu = k(4, 4.8)
      const pupa = []
      for (let i = 0; i <= 24; i++) {
        const s = i / 24
        const w = 17 * Math.pow(Math.sin(PI * s), 0.8)
        pupa.push([600 + w, 380 - 80 * s])
      }
      for (let i = 24; i >= 0; i--) {
        const s = i / 24
        const w = 17 * Math.pow(Math.sin(PI * s), 0.8)
        pupa.push([600 - w, 380 - 80 * s])
      }
      a.fillPoly(pupa, c.green, 0.45 * pu)
      a.poly(pupa, { color: c.green, width: 2.5, alpha: pu })
      a.text('번데기', 640, 340, { size: 26, weight: 900, alpha: pu })
      // 어른벌레
      a.arrow(560, 340, 290, 340, { color: c.sci, width: 4, head: 12, p: k(6.2, 7) })
      const ad = k(7, 7.8)
      const wing = (dx, dy, rx, ry) => {
        const pts = ell(200 + dx, 340 + dy, rx, ry, 30)
        a.fillPoly(pts, c.paper2, ad)
        a.poly(pts, { color: c.ink, width: 2.5, alpha: ad })
      }
      wing(-36, -18, 34, 26)
      wing(36, -18, 34, 26)
      wing(-28, 22, 24, 18)
      wing(28, 22, 24, 18)
      a.line(200, 300, 200, 372, { color: c.ink, width: 6, alpha: ad })
      a.dot(-44 + 200, 322, { r: 5, color: c.ink, alpha: ad })
      a.dot(44 + 200, 322, { r: 5, color: c.ink, alpha: ad })
      a.text('어른벌레', 200, 410, { size: 26, weight: 900, align: 'center', alpha: ad })
      // 다시 알
      a.arrow(200, 290, 200, 210, { color: c.sci, width: 3, head: 12, dash: [8, 6], p: k(8, 8.8) })
      a.text('알 → 애벌레 → 번데기 → 어른벌레', 400, 458, { size: 26, weight: 900, align: 'center', color: c.sci, alpha: k(8.8, 9.3) })
    },
  }

  // 5. 물체와 물질: 고체 · 액체 · 기체
  S['es34-matter'] = {
    len: 11,
    steps: [
      [0, '<b>고체</b>는 그릇이 바뀌어도 모양과 부피가 그대로예요.'],
      [3.4, '<b>액체</b>는 그릇에 따라 모양이 바뀌지만 부피는 그대로예요.'],
      [6.8, '<b>기체</b>는 그릇을 가득 채우고, 공간을 차지해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const cup = (x0, w, h, al, closed) => {
        const pts = [
          [x0, 320 - h],
          [x0, 320],
          [x0 + w, 320],
          [x0 + w, 320 - h],
        ]
        if (closed) pts.push([x0, 320 - h])
        a.poly(pts, { color: c.ink, width: 3, alpha: al })
      }
      const col = (cx, title, t0, kind, l1, l2) => {
        const al = k(t0, t0 + 0.6)
        a.text(title, cx, 70, { size: 30, weight: 900, align: 'center', color: c.sci, alpha: al })
        const ax = cx - 110
        const bx = cx + 30
        if (kind === 'gas') {
          a.fillPoly(
            [
              [ax, 230],
              [ax, 320],
              [ax + 100, 320],
              [ax + 100, 230],
            ],
            c.sci,
            0.3 * k(t0 + 0.6, t0 + 1.4),
          )
          a.fillPoly(
            [
              [bx, 150],
              [bx, 320],
              [bx + 60, 320],
              [bx + 60, 150],
            ],
            c.sci,
            0.3 * k(t0 + 0.6, t0 + 1.4),
          )
          a.text('공기', ax + 50, 275, { size: 22, weight: 800, align: 'center', alpha: al })
          a.text('공기', bx + 30, 235, { size: 22, weight: 800, align: 'center', alpha: al })
        }
        cup(ax, 100, 90, al, kind === 'gas')
        cup(bx, 60, 170, al, kind === 'gas')
        if (kind === 'solid') {
          a.box(ax + 25, 270, 50, 50, { fill: c.amber, alpha: 0.75 * al, r: 2 })
          a.box(bx + 5, 270, 50, 50, { fill: c.amber, alpha: 0.75 * al, r: 2 })
        }
        if (kind === 'liquid') {
          const f = k(t0 + 0.6, t0 + 1.6)
          if (f > 0.01) {
            a.fillPoly(
              [
                [ax + 2, 320 - 48 * f],
                [ax + 2, 318],
                [ax + 98, 318],
                [ax + 98, 320 - 48 * f],
              ],
              c.kor,
              0.6,
            )
            a.fillPoly(
              [
                [bx + 2, 320 - 80 * f],
                [bx + 2, 318],
                [bx + 58, 318],
                [bx + 58, 320 - 80 * f],
              ],
              c.kor,
              0.6,
            )
          }
          a.text('100 mL', ax + 50, 345, { size: 22, weight: 800, align: 'center', alpha: k(t0 + 1.6, t0 + 2) })
          a.text('100 mL', bx + 30, 345, { size: 22, weight: 800, align: 'center', alpha: k(t0 + 1.6, t0 + 2) })
        }
        a.text(l1, cx, 400, { size: 24, weight: 800, align: 'center', alpha: k(t0 + 1.8, t0 + 2.3) })
        a.text(l2, cx, 440, { size: 24, weight: 800, align: 'center', alpha: k(t0 + 1.8, t0 + 2.3) })
      }
      col(140, '고체', 0, 'solid', '모양 그대로', '부피 그대로')
      col(400, '액체', 3.4, 'liquid', '모양 바뀜', '부피 그대로')
      col(660, '기체', 6.8, 'gas', '그릇을', '가득 채움')
      a.line(270, 50, 270, 460, { color: c.rule, width: 2, dash: [6, 6] })
      a.line(530, 50, 530, 460, { color: c.rule, width: 2, dash: [6, 6] })
    },
  }

  // 6. 지구와 바다: 밀물 · 썰물과 갯벌
  S['es34-sea'] = {
    len: 10,
    steps: [
      [0, '<b>밀물</b>: 바닷물 높이가 높아져 갯벌이 물에 잠겨요.'],
      [3.2, '<b>썰물</b>: 바닷물 높이가 낮아져 <b>갯벌</b>이 넓게 드러나요.'],
      [6.8, '갯벌에는 조개, 게처럼 많은 생물이 살아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const yl = L(260, 380, k(3.4, 5.6))
      const xAt = (y) => (y <= 300 ? 200 + (y - 180) / 1.2 : 300 + ((y - 300) * 460) / 100)
      const xi = xAt(yl)
      const water = [
        [xi, yl],
        [780, yl],
        [780, 400],
        [760, 400],
      ]
      if (xi < 300) water.push([300, 300])
      a.fillPoly(water, c.math, 0.4)
      const ground = [
        [20, 180],
        [200, 180],
        [300, 300],
        [760, 400],
        [780, 400],
        [780, 470],
        [20, 470],
      ]
      a.fillPoly(ground, c.amber, 0.3)
      a.poly(
        [
          [20, 180],
          [200, 180],
          [300, 300],
          [760, 400],
          [780, 400],
        ],
        { color: c.amber, width: 3 },
      )
      a.text('육지', 110, 145, { size: 26, weight: 900, align: 'center' })
      // 높이 표시
      a.line(267, 260, 780, 260, { color: c.math, width: 2, dash: [8, 6], alpha: k(3.4, 4) })
      a.text('밀물 때', 770, 238, { size: 22, weight: 800, align: 'right', color: c.math })
      a.text('썰물 때', 770, 358, { size: 22, weight: 800, align: 'right', color: c.math, alpha: k(5.6, 6) })
      // 갯벌
      const g = k(5.6, 6.2)
      a.text('갯벌이 드러나요', 470, 290, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: g })
      // 생물
      const life = k(6.8, 7.4)
      a.fillPoly(ell(380, 317, 16, 12, 20, PI, 2 * PI), c.sub, life)
      a.text('조개', 380, 352, { size: 22, weight: 800, align: 'center', alpha: life })
      const cx = 560
      const cy = 340
      for (let i = -1; i <= 1; i++) {
        a.line(cx - 14, cy + i * 6, cx - 28, cy + i * 8 - 4, { color: c.red, width: 2.5, alpha: life })
        a.line(cx + 14, cy + i * 6, cx + 28, cy + i * 8 - 4, { color: c.red, width: 2.5, alpha: life })
      }
      a.fillPoly(ell(cx, cy, 16, 11), c.red, 0.85 * life)
      a.text('게', cx, 378, { size: 22, weight: 800, align: 'center', alpha: life })
      a.text('갯지렁이', 460, 420, { size: 22, weight: 800, align: 'center', alpha: life })
      a.poly(
        [
          [420, 395],
          [432, 390],
          [444, 396],
          [456, 390],
          [468, 396],
          [480, 390],
          [492, 395],
        ],
        { color: c.kor, width: 3, alpha: life },
      )
    },
  }

  // 7. 소리의 성질: 떨림 · 세기 · 높낮이
  S['es34-sound'] = {
    len: 11,
    steps: [
      [0, '소리 나는 소리굽쇠를 물에 대면 물이 튀어요. 소리 나는 물체는 <b>떨려요</b>.'],
      [3.6, '세게 치면 <b>큰 소리</b>, 약하게 치면 <b>작은 소리</b>가 나요.'],
      [7, '음판이 <b>짧을수록 높은 소리</b>, 길수록 낮은 소리가 나요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      a.line(262, 50, 262, 460, { color: c.rule, width: 2, dash: [6, 6] })
      a.line(530, 50, 530, 460, { color: c.rule, width: 2, dash: [6, 6] })
      // 떨림
      a.text('떨림', 140, 50, { size: 28, weight: 900, align: 'center', color: c.sci })
      a.line(140, 90, 140, 150, { color: c.sub, width: 6 })
      a.poly(
        [
          [120, 298],
          [120, 170],
          [140, 150],
          [160, 170],
          [160, 298],
        ],
        { color: c.sub, width: 6 },
      )
      for (const s of [-1, 1]) {
        a.poly(
          [
            [140 + s * 32, 190],
            [140 + s * 38, 210],
            [140 + s * 32, 230],
          ],
          { color: c.red, width: 2.5 },
        )
        a.poly(
          [
            [140 + s * 44, 180],
            [140 + s * 52, 210],
            [140 + s * 44, 240],
          ],
          { color: c.red, width: 2.5 },
        )
      }
      a.box(50, 300, 180, 70, { fill: c.math, alpha: 0.35, r: 6 })
      a.poly(
        [
          [50, 300],
          [50, 370],
          [230, 370],
          [230, 300],
        ],
        { color: c.ink, width: 3 },
      )
      const sp = k(0.8, 1.4)
      ;[
        [105, 278],
        [92, 262],
        [178, 270],
        [190, 255],
        [140, 262],
      ].forEach(([x, y], i) => {
        const wob = Math.sin(t * 9 + i) * 3
        a.dot(x, y + wob, { r: 5, color: c.math, alpha: sp })
      })
      a.text('물이 튀어요', 140, 410, { size: 24, weight: 800, align: 'center', alpha: sp })
      // 세기
      const s2 = k(3.6, 4.2)
      a.text('세기', 396, 50, { size: 28, weight: 900, align: 'center', color: c.sci, alpha: s2 })
      a.fillPoly(ell(396, 200, 70, 20), c.paper2, s2)
      a.box(326, 200, 140, 80, { fill: c.amber, alpha: 0.35 * s2, r: 0 })
      a.poly(ell(396, 200, 70, 20), { color: c.ink, width: 3, alpha: s2 })
      a.poly(
        [
          [326, 200],
          [326, 280],
          [466, 280],
          [466, 200],
        ],
        { color: c.ink, width: 3, alpha: s2 },
      )
      a.line(470, 110, 420, 180, { color: c.ink, width: 5, alpha: s2 })
      a.text('세게', 290, 340, { size: 24, weight: 800, alpha: k(4.4, 4.8) })
      a.text('큰 소리', 370, 340, { size: 38, weight: 900, color: c.red, alpha: k(4.4, 4.8) })
      a.text('약하게', 290, 410, { size: 24, weight: 800, alpha: k(5.2, 5.6) })
      a.text('작은 소리', 390, 410, { size: 22, weight: 700, color: c.sub, alpha: k(5.2, 5.6) })
      // 높낮이
      const s3 = k(7, 7.6)
      a.text('높낮이', 655, 50, { size: 28, weight: 900, align: 'center', color: c.sci, alpha: s3 })
      ;[200, 172, 144, 116, 88].forEach((h, i) => {
        a.box(565 + i * 40, 220 - h / 2, 28, h, { fill: i % 2 ? c.amber : c.sci, alpha: 0.75 * k(7.2 + i * 0.2, 7.6 + i * 0.2), r: 4 })
      })
      a.arrow(560, 345, 760, 345, { color: c.ink, width: 3, head: 10, p: k(8.2, 8.8) })
      a.text('긴 음판', 560, 385, { size: 22, weight: 700, color: c.sub, alpha: k(8.6, 9) })
      a.text('짧은 음판', 765, 385, { size: 22, weight: 700, align: 'right', color: c.red, alpha: k(8.6, 9) })
      a.text('낮은 소리', 560, 425, { size: 22, weight: 800, color: c.sub, alpha: k(8.6, 9) })
      a.text('높은 소리', 765, 425, { size: 22, weight: 800, align: 'right', color: c.red, alpha: k(8.6, 9) })
    },
  }

  // 8. 감염병과 건강한 생활: 옮는 길과 막는 법
  S['es34-infection'] = {
    len: 11,
    steps: [
      [0, '<b>접촉 감염</b>: 감염된 사람이 만진 물건을 만진 손으로 옮아요.'],
      [3.6, '<b>비말 감염</b>: 기침 · 재채기 때 튄 침방울로 옮아요.'],
      [7, '<b>수인 감염</b>: 오염된 물로 옮아요. 옮는 길을 막으면 예방돼요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('어떻게 옮나요', 400, 50, { size: 24, weight: 800, align: 'center', color: c.sub })
      a.text('막는 방법', 690, 50, { size: 24, weight: 800, align: 'center', color: c.green })
      const rows = [
        ['접촉 감염', ['손잡이', '손', '눈 · 코 · 입'], ['손 씻기'], 0],
        ['비말 감염', ['기침', '침방울', '입 · 코'], ['마스크', '기침 예절'], 3.6],
        ['수인 감염', ['오염된 물', '입'], ['물 끓여', '마시기'], 7],
      ]
      rows.forEach(([nm, chain, stop, t0], r) => {
        const y = 130 + r * 125
        const al = k(t0, t0 + 0.5)
        a.box(30, y - 26, 160, 52, { fill: c.red, alpha: 0.15 * al, r: 10 })
        a.text(nm, 110, y, { size: 26, weight: 900, align: 'center', color: c.red, alpha: al })
        // 사슬
        const ws = chain.map((s) => a.width(s, { size: 22, weight: 800 }) + 24)
        const total = ws.reduce((p, q) => p + q, 0) + 40 * (chain.length - 1)
        let x = 400 - total / 2
        chain.forEach((s, i) => {
          const ci = k(t0 + 0.4 + i * 0.6, t0 + 0.9 + i * 0.6)
          chip(a, s, x + ws[i] / 2, y, { size: 22, alpha: ci, color: c.red })
          if (i < chain.length - 1)
            a.arrow(x + ws[i] + 6, y, x + ws[i] + 34, y, {
              color: c.ink,
              width: 2.5,
              head: 9,
              p: k(t0 + 0.8 + i * 0.6, t0 + 1.1 + i * 0.6),
            })
          x += ws[i] + 40
        })
        const sa = k(t0 + 2.2, t0 + 2.8)
        a.box(615, y - 40, 150, 80, { fill: c.green, alpha: 0.12 * sa, r: 10 })
        if (stop.length === 1) a.text(stop[0], 690, y, { size: 24, weight: 900, align: 'center', color: c.green, alpha: sa })
        else {
          a.text(stop[0], 690, y - 17, { size: 24, weight: 900, align: 'center', color: c.green, alpha: sa })
          a.text(stop[1], 690, y + 17, { size: 24, weight: 900, align: 'center', color: c.green, alpha: sa })
        }
      })
    },
  }

  // 막대자석: x, y는 왼쪽 위, flip이면 S|N
  function magnet(a, x, y, w, h, flip, al = 1) {
    const { c } = a
    const left = flip ? ['S', c.math] : ['N', c.red]
    const right = flip ? ['N', c.red] : ['S', c.math]
    a.box(x, y, w / 2, h, { fill: left[1], alpha: al, r: 0 })
    a.box(x + w / 2, y, w / 2, h, { fill: right[1], alpha: al, r: 0 })
    a.text(left[0], x + w / 4, y + h / 2, { size: 26, weight: 900, align: 'center', color: c.paper2, alpha: al })
    a.text(right[0], x + (3 * w) / 4, y + h / 2, { size: 26, weight: 900, align: 'center', color: c.paper2, alpha: al })
  }

  // 9. 자석의 이용
  S['es34-magnet'] = {
    len: 11,
    steps: [
      [0, '자석은 철 클립을 끌어당겨요. <b>양 끝(극)</b>에 가장 많이 붙어요.'],
      [3.6, '<b>다른 극끼리</b>는 서로 끌어당겨요.'],
      [7, '<b>같은 극끼리</b>는 서로 밀어내요.'],
    ],
    draw(a) {
      const { c, k } = a
      magnet(a, 250, 100, 300, 50, false)
      const clip = (x, y, al) => a.box(x - 6, y, 12, 26, { stroke: c.sub, width: 2.5, alpha: al, r: 5 })
      const cp = k(0.6, 1.6)
      ;[236, 252, 268, 532, 548, 564].forEach((x, i) => clip(x, 154, cp))
      ;[244, 262, 538, 556].forEach((x) => clip(x, 182, cp))
      ;[256, 544].forEach((x) => clip(x, 70, cp))
      a.text('양 끝에 많이 붙어요', 400, 225, { size: 24, weight: 800, align: 'center', color: c.sci, alpha: k(1.8, 2.3) })
      // 다른 극
      const r2 = k(3.6, 4)
      magnet(a, 60, 270, 200, 44, false, r2)
      const x2 = L(500, 262, k(4.4, 5.6))
      magnet(a, x2, 270, 200, 44, false, r2)
      a.text('다른 극끼리 끌어당겨요', 485, 292, { size: 22, weight: 900, color: c.green, alpha: k(5.6, 6) })
      // 같은 극
      const r3 = k(7, 7.4)
      magnet(a, 60, 390, 200, 44, false, r3)
      const x3 = L(266, 330, k(7.6, 8.4))
      magnet(a, x3, 390, 200, 44, true, r3)
      const pa = k(8.4, 8.8)
      a.arrow(295, 412, 266, 412, { color: c.ink, width: 2.5, head: 8, alpha: pa })
      a.arrow(295, 412, 324, 412, { color: c.ink, width: 2.5, head: 8, alpha: pa })
      a.text('같은 극끼리 밀어내요', 550, 412, { size: 22, weight: 900, color: c.red, alpha: pa })
    },
  }

  // 시험관: 가운데 x, 내용물 높이(px), 얼음인지
  function tube(a, x, hpx, ice, al = 1) {
    const { c } = a
    const bot = 360
    const r = 25
    const lvl = bot - hpx
    const pts = [
      [x - r + 2, lvl],
      [x - r + 2, bot - r],
    ]
    for (let i = 0; i <= 16; i++) {
      const t = PI - (PI * i) / 16
      pts.push([x + (r - 2) * Math.cos(t), bot - r + (r - 2) * Math.sin(t)])
    }
    pts.push([x + r - 2, lvl])
    a.fillPoly(pts, c.math, (ice ? 0.2 : 0.45) * al)
    if (ice) a.line(x - r + 3, lvl, x + r - 3, lvl, { color: c.math, width: 3, alpha: al })
    const outline = [
      [x - r, 92],
      [x - r, bot - r],
    ]
    for (let i = 0; i <= 16; i++) {
      const t = PI - (PI * i) / 16
      outline.push([x + r * Math.cos(t), bot - r + r * Math.sin(t)])
    }
    outline.push([x + r, 92])
    a.poly(outline, { color: c.ink, width: 3, alpha: al })
    a.box(x - r - 3, 76, 2 * r + 6, 18, { fill: c.sub, alpha: al, r: 3 })
  }

  // 10. 물의 상태 변화: 얼면 부피는 늘고 무게는 그대로
  S['es34-water'] = {
    len: 10,
    steps: [
      [0, '마개를 닫은 시험관의 물 높이를 표시하고 무게를 재요.'],
      [3.4, '물을 얼리면 높이가 올라가요. <b>부피가 늘어나요</b>.'],
      [6.6, '무게는 <b>24.0 g 그대로</b>예요. 녹이면 다시 6.0 cm가 돼요.'],
    ],
    draw(a) {
      const { c, k } = a
      const col = (x, title, hcm, ice, t0) => {
        const al = k(t0, t0 + 0.6)
        a.text(title, x, 45, { size: 24, weight: 900, align: 'center', color: c.sci, alpha: al })
        tube(a, x, hcm * 30, ice, al)
        a.text(hcm.toFixed(1) + ' cm', x + 34, 344 - hcm * 30, {
          size: 22,
          weight: 800,
          color: ice ? c.red : c.ink,
          alpha: k(t0 + 0.6, t0 + 1),
        })
        a.box(x - 60, 395, 120, 46, { fill: c.paper2, stroke: c.sub, width: 2, alpha: al, r: 8 })
        a.text('24.0 g', x, 418, { size: 26, weight: 900, align: 'center', color: c.green, alpha: k(t0 + 0.6, t0 + 1) })
      }
      a.line(120, 180, 690, 180, { color: c.red, width: 2, dash: [8, 6], alpha: k(0.8, 1.2) })
      col(180, '처음(물)', 6.0, false, 0)
      col(400, '얼린 뒤(얼음)', 6.5, true, 3.4)
      col(620, '녹인 뒤(물)', 6.0, false, 6.6)
      a.text('무게는 그대로', 400, 468, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(7.4, 7.8) })
    },
  }

  // 11. 땅의 변화: 흐르는 물, 화성암
  S['es34-land'] = {
    len: 11,
    steps: [
      [0, '흐르는 물은 땅을 깎고(침식) 옮기고(운반) 쌓아요(퇴적).'],
      [3.6, '경사가 급한 <b>상류</b>는 많이 깎이고, 완만한 <b>하류</b>에는 많이 쌓여요.'],
      [7.2, '<b>현무암</b>: 어둡고 알갱이가 작아요. <b>화강암</b>: 밝고 알갱이가 커요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const surf = [
        [40, 80],
        [120, 90],
        [300, 250],
        [740, 320],
        [760, 320],
      ]
      a.fillPoly(
        surf.concat([
          [760, 340],
          [40, 340],
        ]),
        c.amber,
        0.3,
      )
      a.poly(surf, { color: c.amber, width: 3 })
      a.poly(
        [
          [120, 86],
          [300, 246],
          [740, 316],
        ],
        { color: c.math, width: 6, p: k(0.2, 1.6) },
      )
      // 옮겨지는 흙 알갱이
      const run = k(1.6, 2)
      for (let i = 0; i < 5; i++) {
        let s = (((t * 0.12 + i / 5) % 1) + 1) % 1
        const P = s < 0.4 ? [L(120, 300, s / 0.4), L(80, 240, s / 0.4)] : [L(300, 700, (s - 0.4) / 0.6), L(240, 306, (s - 0.4) / 0.6)]
        a.dot(P[0], P[1], { r: 5, color: c.amber, alpha: run })
      }
      const s2 = k(3.6, 4.2)
      a.text('상류 · 경사가 급해요', 135, 40, { size: 24, weight: 900, color: c.ink, alpha: s2 })
      a.text('깎여요', 150, 205, { size: 24, weight: 900, color: c.red, alpha: k(4.2, 4.6) })
      a.text('하류 · 경사가 완만해요', 470, 225, { size: 24, weight: 900, color: c.ink, alpha: k(4.6, 5) })
      const dep = k(5, 5.6)
      a.fillPoly(
        [
          [600, 298],
          [650, 290],
          [700, 296],
          [740, 304],
          [740, 316],
          [600, 298],
        ],
        c.sci,
        0.9 * dep,
      )
      a.text('쌓여요', 645, 270, { size: 24, weight: 900, color: c.green, alpha: dep })
      // 화성암
      const r3 = k(7.2, 7.8)
      a.fillPoly(ell(150, 415, 45, 45), c.sub, r3)
      ;[
        [135, 400],
        [165, 425],
        [140, 435],
        [170, 398],
      ].forEach(([x, y]) => a.dot(x, y, { r: 5, color: c.paper2, alpha: r3 }))
      a.text('현무암', 210, 395, { size: 26, weight: 900, alpha: r3 })
      a.text('어둡고 알갱이 작음', 210, 435, { size: 22, weight: 800, color: c.sub, alpha: r3 })
      const r4 = k(7.8, 8.4)
      a.fillPoly(ell(500, 415, 45, 45), c.paper2, r4)
      a.ring(500, 415, 45, { color: c.sub, width: 2, alpha: r4 })
      ;[
        [482, 398, 7],
        [515, 405, 6],
        [495, 432, 8],
        [522, 428, 5],
        [470, 422, 5],
        [505, 388, 5],
      ].forEach(([x, y, r]) => a.dot(x, y, { r, color: c.ink, alpha: r4 }))
      a.text('화강암', 560, 395, { size: 26, weight: 900, alpha: r4 })
      a.text('밝고 알갱이 큼', 560, 435, { size: 22, weight: 800, color: c.sub, alpha: r4 })
    },
  }

  // 12. 다양한 생물: 균류 · 원생생물 · 세균
  S['es34-microbe'] = {
    len: 11,
    steps: [
      [0, '<b>균류</b>(버섯 · 곰팡이): 가는 실 모양 균사로 되어 있고 포자로 번식해요.'],
      [3.6, '<b>원생생물</b>(짚신벌레 · 해캄): 주로 물이 고인 곳에 살아요.'],
      [7, '<b>세균</b>: 아주 작아 맨눈으로 못 봐요. 이롭기도, 해롭기도 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.line(270, 50, 270, 460, { color: c.rule, width: 2, dash: [6, 6] })
      a.line(530, 50, 530, 460, { color: c.rule, width: 2, dash: [6, 6] })
      // 균류
      const f = k(0, 0.6)
      a.text('균류', 140, 50, { size: 28, weight: 900, align: 'center', color: c.sci, alpha: f })
      a.fillPoly(ell(140, 175, 75, 55, 30, PI, 2 * PI), c.amber, 0.8 * f)
      a.box(125, 175, 30, 75, { fill: c.paper2, stroke: c.amber, width: 2, alpha: f, r: 4 })
      const hy = k(0.8, 1.8)
      ;[
        [-70, 10],
        [-40, 30],
        [0, 35],
        [40, 28],
        [70, 12],
      ].forEach(([dx, dy], i) => {
        a.poly(
          [
            [140, 250],
            [140 + dx * 0.4, 262 + dy * 0.3],
            [140 + dx * 0.75, 270 + dy * 0.6],
            [140 + dx, 275 + dy],
          ],
          { color: c.sub, width: 2, p: hy },
        )
      })
      a.text('균사', 140, 335, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: hy })
      a.text('버섯 · 곰팡이', 140, 395, { size: 24, weight: 800, align: 'center', alpha: f })
      a.text('포자로 번식', 140, 435, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(1.6, 2) })
      // 원생생물
      const p = k(3.6, 4.2)
      a.text('원생생물', 400, 50, { size: 28, weight: 900, align: 'center', color: c.sci, alpha: p })
      const body = ell(400, 190, 80, 34, 40)
      a.fillPoly(body, c.green, 0.3 * p)
      a.poly(body, { color: c.green, width: 3, alpha: p })
      for (let i = 0; i < 24; i++) {
        const th = (i / 24) * 2 * PI
        const x1 = 400 + 80 * Math.cos(th)
        const y1 = 190 + 34 * Math.sin(th)
        a.line(x1, y1, 400 + 92 * Math.cos(th), 190 + 44 * Math.sin(th), { color: c.green, width: 1.5, alpha: p })
      }
      a.text('짚신벌레', 400, 270, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p })
      a.poly(
        [
          [330, 320],
          [350, 314],
          [370, 320],
          [390, 314],
          [410, 320],
          [430, 314],
          [450, 320],
          [470, 314],
        ],
        { color: c.green, width: 4, alpha: k(4.2, 4.8) },
      )
      a.text('해캄(실 모양)', 400, 345, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(4.2, 4.8) })
      a.text('주로 물이 고인 곳', 400, 395, { size: 24, weight: 800, align: 'center', alpha: k(4.8, 5.2) })
      a.text('논 · 연못 · 도랑', 400, 435, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(4.8, 5.2) })
      // 세균
      const b = k(7, 7.6)
      a.text('세균', 655, 50, { size: 28, weight: 900, align: 'center', color: c.sci, alpha: b })
      a.ring(655, 200, 95, { color: c.sub, width: 3, alpha: b })
      ;[
        [610, 160],
        [625, 172],
        [604, 180],
      ].forEach(([x, y]) => a.dot(x, y, { r: 9, color: c.red, alpha: 0.8 * b }))
      a.box(660, 140, 46, 16, { fill: c.math, alpha: 0.8 * b, r: 8 })
      a.box(670, 168, 46, 16, { fill: c.math, alpha: 0.8 * b, r: 8 })
      const sp = []
      for (let i = 0; i <= 30; i++) sp.push([610 + i * 3, 245 + 9 * Math.sin((i / 30) * 4 * PI)])
      a.poly(sp, { color: c.green, width: 4, alpha: b })
      a.text('현미경으로 봐요', 655, 330, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: b })
      a.text('아주 작아요', 655, 395, { size: 24, weight: 800, align: 'center', alpha: k(7.6, 8) })
      a.text('공 · 막대 · 나선 모양', 655, 435, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(7.6, 8) })
    },
  }

  // 달 모양: side 1 = 오른쪽이 밝음, e 1 = 안 보임, 0 = 반, -1 = 보름
  function moon(a, x, y, r, side, e, al = 1) {
    const { c } = a
    a.fillPoly(ell(x, y, r, r, 40), c.paper2, al)
    a.ring(x, y, r, { color: c.rule, width: 2, alpha: al })
    const pts = []
    for (let i = 0; i <= 30; i++) {
      const ph = -PI / 2 + (PI * i) / 30
      pts.push([x + side * r * Math.cos(ph), y + r * Math.sin(ph)])
    }
    for (let i = 30; i >= 0; i--) {
      const ph = -PI / 2 + (PI * i) / 30
      pts.push([x + side * e * r * Math.cos(ph), y + r * Math.sin(ph)])
    }
    a.fillPoly(pts, c.sci, al)
  }

  // 13. 밤하늘 관찰: 달의 모양 변화
  S['es34-sky'] = {
    len: 11,
    steps: [
      [0, '달은 <b>초승달 → 상현달 → 보름달</b>로 점점 차올라요.'],
      [3.6, '그다음 <b>하현달 → 그믐달</b>로 점점 줄어들어요.'],
      [7, '이 순서가 <b>약 30일마다</b> 되풀이돼요.'],
    ],
    draw(a) {
      const { c, k } = a
      const M = [
        ['초승달', 1, 0.55, 0.2],
        ['상현달', 1, 0, 1.2],
        ['보름달', 1, -1, 2.2],
        ['하현달', -1, 0, 3.8],
        ['그믐달', -1, 0.55, 4.8],
      ]
      M.forEach(([nm, side, e, t0], i) => {
        const x = 100 + i * 150
        const al = k(t0, t0 + 0.6)
        moon(a, x, 210, 50, side, e, al)
        a.text(nm, x, 290, { size: 24, weight: 900, align: 'center', alpha: al })
        if (i < 4) a.arrow(x + 58, 210, x + 92, 210, { color: c.ink, width: 2.5, head: 9, p: k(t0 + 0.5, t0 + 0.9) })
      })
      a.text('오른쪽이 밝아요', 175, 125, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(1.8, 2.3) })
      a.text('왼쪽이 밝아요', 625, 125, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(5.4, 5.9) })
      const back = k(7.2, 8.4)
      a.poly(
        [
          [700, 318],
          [700, 370],
          [100, 370],
          [100, 322],
        ],
        { color: c.sci, width: 3, p: back },
      )
      if (back > 0.98) a.arrow(100, 340, 100, 320, { color: c.sci, width: 3, head: 12 })
      a.text('약 30일마다 되풀이', 400, 415, { size: 26, weight: 900, align: 'center', color: c.sci, alpha: k(8.2, 8.7) })
    },
  }

  // 14. 생물과 환경: 비생물 요소, 먹이 사슬과 먹이 그물
  S['es34-ecosystem'] = {
    len: 11,
    steps: [
      [0, '햇빛 · 물 · 공기 · 흙 · 온도는 <b>비생물 요소</b>예요.'],
      [3.2, '<b>먹이 사슬</b>: 풀 → 메뚜기 → 개구리 → 뱀 (먹히는 쪽 → 먹는 쪽)'],
      [6.8, '사슬이 여러 개 얽히면 <b>먹이 그물</b>이에요.'],
    ],
    draw(a) {
      const { c, k } = a
      const b = k(0, 0.6)
      a.box(30, 30, 740, 70, { fill: c.paper2, stroke: c.sub, width: 2, alpha: b })
      a.text('비생물 요소', 50, 65, { size: 24, weight: 900, color: c.sub, alpha: b })
      ;['햇빛', '물', '공기', '흙', '온도'].forEach((s, i) =>
        chip(a, s, 270 + i * 110, 65, { size: 22, alpha: k(0.4 + i * 0.3, 0.8 + i * 0.3), color: c.sub }),
      )
      a.text('생물 요소의 먹이 관계', 40, 140, { size: 22, weight: 800, color: c.sub, alpha: k(3.2, 3.6) })
      const N = {
        풀: [400, 440],
        메뚜기: [220, 350],
        토끼: [580, 350],
        개구리: [220, 250],
        뱀: [330, 170],
        매: [560, 170],
      }
      const chain = [
        ['풀', '메뚜기'],
        ['메뚜기', '개구리'],
        ['개구리', '뱀'],
      ]
      const more = [
        ['풀', '토끼'],
        ['토끼', '매'],
        ['뱀', '매'],
      ]
      // 상자 가장자리에서 멈추는 화살표
      const hw = (s) => a.width(s, { size: 24, weight: 800 }) / 2 + 18
      const link = (p, q, o) => {
        const [x1, y1] = N[p]
        const [x2, y2] = N[q]
        const d = Math.hypot(x2 - x1, y2 - y1)
        const ux = (x2 - x1) / d
        const uy = (y2 - y1) / d
        const cut = (s) => Math.min(hw(s) / Math.max(Math.abs(ux), 1e-6), 28 / Math.max(Math.abs(uy), 1e-6)) + 4
        const c1 = cut(p)
        const c2 = cut(q)
        a.arrow(x1 + ux * c1, y1 + uy * c1, x2 - ux * c2, y2 - uy * c2, o)
      }
      chain.forEach(([p, q], i) => link(p, q, { color: c.green, width: 3, head: 11, p: k(3.6 + i * 0.7, 4.2 + i * 0.7) }))
      more.forEach(([p, q], i) => link(p, q, { color: c.amber, width: 3, head: 11, p: k(7 + i * 0.7, 7.6 + i * 0.7) }))
      const show = { 풀: 3.2, 메뚜기: 3.6, 개구리: 4.3, 뱀: 5, 토끼: 7, 매: 7.7 }
      Object.entries(N).forEach(([s, [x, y]]) =>
        chip(a, s, x, y, { size: 24, alpha: k(show[s], show[s] + 0.4), color: show[s] > 6 ? c.amber : c.green }),
      )
      a.text('먹이 그물', 690, 440, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(9, 9.4) })
    },
  }

  // 15. 여러 가지 기체: 온도와 압력에 따른 부피
  S['es34-gas'] = {
    len: 11,
    steps: [
      [0, '플라스크를 <b>뜨거운 물</b>에 넣으면 풍선이 부풀어요. 공기 부피가 커져요.'],
      [3.6, '<b>얼음물</b>에 넣으면 풍선이 오그라들어요. 공기 부피가 작아져요.'],
      [7, '입구를 막은 주사기를 <b>누르면</b> 공기 부피가 작아져요.'],
    ],
    draw(a) {
      const { c, k } = a
      const flask = (cx, R, bath, label, l2, al) => {
        a.box(cx - 85, 270, 170, 115, { fill: bath, alpha: 0.18 * al, r: 6 })
        a.poly(
          [
            [cx - 85, 270],
            [cx - 85, 385],
            [cx + 85, 385],
            [cx + 85, 270],
          ],
          { color: c.ink, width: 2.5, alpha: al },
        )
        const body = [
          [cx - 10, 200],
          [cx - 10, 240],
          [cx - 55, 345],
          [cx + 55, 345],
          [cx + 10, 240],
          [cx + 10, 200],
        ]
        a.poly(body, { color: c.ink, width: 3, alpha: al })
        a.fillPoly(ell(cx, 200 - R + 4, R, R), c.red, 0.5 * al)
        a.text(label, cx, 418, { size: 24, weight: 900, align: 'center', color: bath, alpha: al })
        a.text(l2, cx, 455, { size: 22, weight: 800, align: 'center', alpha: al })
      }
      flask(130, L(24, 46, k(0.8, 2.4)), c.red, '뜨거운 물', '풍선이 부풀어요', k(0, 0.6))
      flask(340, L(24, 12, k(4.4, 5.8)), c.math, '얼음물', '오그라들어요', k(3.6, 4.2))
      a.line(445, 50, 445, 460, { color: c.rule, width: 2, dash: [6, 6] })
      // 주사기
      const s = k(7, 7.6)
      const px = L(690, 590, k(7.8, 9))
      a.fillPoly(
        [
          [482, 212],
          [482, 258],
          [px, 258],
          [px, 212],
        ],
        c.sci,
        0.3 * s,
      )
      a.poly(
        [
          [480, 210],
          [700, 210],
        ],
        { color: c.ink, width: 3, alpha: s },
      )
      a.poly(
        [
          [480, 260],
          [700, 260],
        ],
        { color: c.ink, width: 3, alpha: s },
      )
      a.box(462, 226, 18, 18, { fill: c.ink, alpha: s, r: 2 })
      a.line(px, 213, px, 257, { color: c.ink, width: 7, alpha: s })
      a.line(px, 235, Math.min(px + 70, 770), 235, { color: c.ink, width: 5, alpha: s })
      a.line(Math.min(px + 70, 770), 215, Math.min(px + 70, 770), 255, { color: c.ink, width: 5, alpha: s })
      a.text('공기', (482 + px) / 2, 235, { size: 22, weight: 800, align: 'center', alpha: s })
      a.arrow(740, 170, 650, 170, { color: c.red, width: 3, head: 11, alpha: k(7.6, 8) })
      a.text('누르면', 600, 170, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(7.6, 8) })
      a.text('입구를 막고 누르면', 470, 320, { size: 22, weight: 800, alpha: k(9, 9.4) })
      a.text('공기 부피가 작아져요', 470, 355, { size: 22, weight: 900, color: c.sci, alpha: k(9, 9.4) })
    },
  }

  // 16. 기후변화: 해수면이 높아지는 모형
  S['es34-climate'] = {
    len: 10,
    steps: [
      [0, '수조에 흙으로 바닷가 마을 모형을 만들어요.'],
      [3, '물을 조금씩 더 부으면 바닷물 높이가 높아져요.'],
      [6.4, '<b>바닷가의 낮은 땅</b>이 물에 잠겨요. 해수면이 높아지면 생기는 피해예요.'],
    ],
    draw(a) {
      const { c, k } = a
      const slope = 150 / 360
      const yl = L(330, 275, k(3.4, 6.2))
      const xi = 260 + (yl - 200) / slope
      const land = [
        [80, 400],
        [80, 200],
        [260, 200],
        [620, 350],
        [720, 350],
        [720, 400],
      ]
      a.fillPoly(land, c.amber, 0.35)
      a.poly(
        [
          [80, 200],
          [260, 200],
          [620, 350],
          [720, 350],
        ],
        { color: c.amber, width: 3 },
      )
      a.poly(
        [
          [80, 120],
          [80, 400],
          [720, 400],
          [720, 120],
        ],
        { color: c.ink, width: 3 },
      )
      // 집
      const house = (x) => {
        const gy = x <= 260 ? 200 : 200 + (x - 260) * slope
        a.box(x - 18, gy - 30, 36, 30, { fill: c.paper2, stroke: c.ink, width: 2, r: 0 })
        a.fillPoly(
          [
            [x - 24, gy - 30],
            [x, gy - 50],
            [x + 24, gy - 30],
          ],
          c.red,
          0.8,
        )
      }
      house(170)
      house(380)
      house(540)
      a.fillPoly(
        [
          [xi, yl],
          [720, yl],
          [720, 350],
          [620, 350],
        ],
        c.math,
        0.45,
      )
      a.line(xi, yl, 720, yl, { color: c.math, width: 2 })
      a.line(560, 330, 720, 330, { color: c.math, width: 2, dash: [8, 6], alpha: k(3.4, 3.8) })
      a.text('처음 높이', 715, 312, { size: 22, weight: 800, align: 'right', color: c.math, alpha: k(3.4, 3.8) })
      const pour = k(3, 3.4) * (1 - k(6.2, 6.6))
      a.text('물을 더 부어요', 640, 45, { size: 24, weight: 900, align: 'center', color: c.math, alpha: pour })
      a.arrow(640, 65, 640, 110, { color: c.math, width: 3, head: 11, alpha: pour })
      const sink = k(6.4, 7)
      a.ring(540, 300, 46, { color: c.red, width: 3, p: sink })
      a.text('낮은 땅이 잠겨요', 540, 440, { size: 26, weight: 900, align: 'center', color: c.red, alpha: sink })
      a.text('높은 곳은 그대로', 170, 440, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(7, 7.4) })
    },
  }
})()

// esc56 초등 개념 장면 (초5~6 과학): 지층 · 빛 · 실험 기구 · 흐름도로 눈에 보이게
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const tw = (a, s, size = 24, weight = 800) => a.width(s, { size, weight })
  // 상자 낱말: x 왼쪽, y 가운데, 너비 돌려줌
  function chip(a, x, y, s, o = {}) {
    const size = o.size || 24
    const pad = o.pad ?? 14
    const w = o.w || tw(a, s, size, 800) + pad * 2
    const h = o.h || size + 22
    const al = o.alpha ?? 1
    if (al <= 0.001) return w
    a.box(x, y - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    if (o.hi) a.box(x, y - h / 2, w, h, { fill: o.hi, r: 10, alpha: 0.28 * al })
    a.box(x, y - h / 2, w, h, { stroke: o.stroke || a.c.ink, width: o.bw || 2, r: 10, alpha: al })
    a.text(s, x + w / 2, y, { size, weight: 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 낱말 줄을 가운데(cx) 맞춰 놓을 자리 [x, w]
  function rowXs(a, list, size, gap, cx, pad = 14) {
    const ws = list.map((s) => tw(a, s, size) + pad * 2)
    const total = ws.reduce((p, q) => p + q, 0) + gap * (list.length - 1)
    let x = cx - total / 2
    return ws.map((w) => {
      const r = [x, w]
      x += w + gap
      return r
    })
  }
  // 낱말 상자를 화살표로 잇기, 돌려주는 값은 각 상자 가운데 x
  function flow(a, list, y, o = {}) {
    const size = o.size || 24
    const gap = o.gap || 36
    const xs = rowXs(a, list, size, gap, o.cx || 400)
    const al = o.alpha ?? 1
    xs.forEach(([x, w], i) => {
      chip(a, x, y, list[i], { size, alpha: al, stroke: o.stroke, hi: o.his && o.his[i] })
      if (i < xs.length - 1) a.arrow(x + w + 5, y, x + w + gap - 5, y, { color: a.c.sub, width: 2, head: 8, alpha: al })
    })
    return xs.map(([x, w]) => x + w / 2)
  }
  // 비커(윗면 열림): 안의 액체 높이 lv(0~1)
  function beaker(a, x, y, w, h, lv, col, al = 1, fa = 0.3) {
    if (lv > 0)
      a.fillPoly(
        [
          [x, y + h * (1 - lv)],
          [x + w, y + h * (1 - lv)],
          [x + w, y + h],
          [x, y + h],
        ],
        col,
        fa * al,
      )
    a.poly(
      [
        [x - 6, y],
        [x, y],
        [x, y + h],
        [x + w, y + h],
        [x + w, y],
        [x + w + 6, y],
      ],
      { color: a.c.ink, width: 3, alpha: al },
    )
  }
  function sun(a, x, y, r, al = 1) {
    const { c } = a
    a.dot(x, y, { r, color: c.amber, alpha: 0.85 * al })
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * Math.PI * 2
      a.line(x + (r + 6) * Math.cos(q), y + (r + 6) * Math.sin(q), x + (r + 16) * Math.cos(q), y + (r + 16) * Math.sin(q), {
        color: c.amber,
        width: 3,
        alpha: al,
      })
    }
  }
  // 촛불 불꽃: 크기 s(0~1)
  function flame(a, x, y, s) {
    if (s <= 0.02) return
    const pts = []
    for (let i = 0; i <= 20; i++) {
      const q = (i / 20) * Math.PI * 2
      const bx = Math.sin(q) * 14 * s
      const by = -Math.cos(q) * 26 * s
      pts.push([x + bx * (1 - 0.35 * Math.max(0, -Math.cos(q))), y + by - 26 * s * 0.4 + (by < 0 ? by * 0.3 : 0)])
    }
    a.fillPoly(pts, a.c.amber, 0.85)
  }

  // 1. 지층과 화석
  S['es56-strata'] = {
    len: 10,
    steps: [
      [0, '물 밑에 자갈 → 모래 → 진흙이 차례로 쌓여요.'],
      [3.6, '뒤집히지 않았다면 <b>아래층이 먼저</b> 쌓였어요.'],
      [6.6, '알갱이 크기는 역암 &gt; 사암 &gt; 이암, 화석은 옛 환경을 알려 줘요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.box(60, 60, 440, 360, { fill: c.math, alpha: 0.1, r: 0 })
      a.text('물', 90, 90, { size: 26, color: c.math })
      const L = [
        { y: 330, col: c.amber, name: '역암 (자갈)', size: '큼', t0: 0.3 },
        { y: 240, col: c.sci, name: '사암 (모래)', size: '중간', t0: 1.3 },
        { y: 150, col: c.sub, name: '이암 (진흙)', size: '작음', t0: 2.3 },
      ]
      L.forEach((l, i) => {
        const p = k(l.t0, l.t0 + 0.9)
        if (p <= 0) return
        const yy = l.y - (1 - p) * 60
        a.box(60, yy, 440, 90, { fill: l.col, alpha: 0.28 * p, r: 0 })
        a.line(60, yy, 500, yy, { color: c.ink, width: 2, alpha: p })
        // 알갱이
        for (let j = 0; j < 40; j++) {
          const gx = 75 + ((j * 97) % 410)
          const gy = yy + 12 + ((j * 53) % 66)
          if (i === 0 && j % 3 === 0) a.dot(gx, gy, { r: 9, color: c.amber, alpha: 0.75 * p })
          if (i === 1) a.dot(gx, gy, { r: 3, color: c.sci, alpha: 0.9 * p })
        }
        a.text(l.name, 520, yy + 45, { size: 26, alpha: p })
        a.text(l.size, 690, yy + 45, { size: 24, color: c.red, alpha: k(6.6, 7.1) })
      })
      a.line(60, 420, 500, 420, { color: c.ink, width: 2 })
      // 쌓인 순서
      const u = k(3.6, 4.4)
      ;[375, 285, 195].forEach((y, i) => {
        a.ring(105, y, 20, { color: c.red, width: 3, alpha: u })
        a.text(String(i + 1), 105, y, { size: 24, color: c.red, align: 'center', alpha: u })
      })
      a.text('1번이 맨 먼저 쌓인 층', 280, 455, { size: 24, color: c.red, align: 'center', alpha: u })
      // 이암 층의 물고기 화석
      const f = k(6.6, 7.4)
      if (f > 0) {
        const fx = 330
        const fy = 195
        const body = []
        for (let i = 0; i <= 24; i++) {
          const q = (i / 24) * Math.PI * 2
          body.push([fx + 38 * Math.cos(q), fy + 15 * Math.sin(q)])
        }
        a.poly(body, { color: c.ink, width: 3, alpha: f })
        a.poly(
          [
            [fx - 36, fy],
            [fx - 62, fy - 16],
            [fx - 62, fy + 16],
            [fx - 36, fy],
          ],
          { color: c.ink, width: 3, alpha: f },
        )
        a.dot(fx + 22, fy - 3, { r: 3, color: c.ink, alpha: f })
        a.text('물고기 화석', 440, 172, { size: 22, color: c.ink, align: 'center', alpha: f })
      }
    },
  }

  // 2. 빛의 직진 · 반사 · 굴절
  S['es56-light'] = {
    len: 10,
    steps: [
      [0, '빛은 곧게 나아가요(직진).'],
      [3, '거울에 부딪치면 방향을 바꿔 되돌아 나와요(반사).'],
      [6, '물에 <b>비스듬히</b> 들어가면 경계에서 꺾여요(굴절).'],
    ],
    draw(a) {
      const { c, k } = a
      // 왼쪽: 거울
      a.text('직진 · 반사', 210, 50, { size: 26, align: 'center' })
      a.line(60, 400, 360, 400, { color: c.sub, width: 6 })
      for (let x = 70; x <= 350; x += 20) a.line(x, 404, x - 10, 418, { color: c.sub, width: 2 })
      a.text('거울', 210, 450, { size: 24, align: 'center', color: c.sub })
      a.box(62, 100, 36, 26, { fill: c.ink, r: 4 })
      a.arrow(90, 125, 210, 398, { color: c.red, width: 4, p: k(0.4, 2.4), head: 12 })
      a.arrow(210, 398, 330, 125, { color: c.red, width: 4, p: k(3, 4.6), head: 12 })
      // 오른쪽: 물
      const u = k(6, 6.4)
      a.text('굴절', 600, 50, { size: 26, align: 'center', alpha: u })
      a.box(440, 260, 320, 180, { fill: c.math, alpha: 0.18 * u, r: 0 })
      a.line(440, 260, 760, 260, { color: c.math, width: 3, alpha: u })
      a.text('공기', 720, 120, { size: 24, align: 'center', color: c.sub, alpha: u })
      a.text('물', 735, 300, { size: 24, align: 'center', color: c.math, alpha: u })
      a.box(452, 76, 36, 26, { fill: c.ink, r: 4, alpha: u })
      // 공기 → 물: 경계에서 꺾임(물속에서 더 세워짐)
      if (u > 0) {
        const p1 = k(6.4, 7.6)
        if (p1 > 0) a.line(470, 90, 470 + 130 * p1, 90 + 170 * p1, { color: c.red, width: 4 })
        const p2 = k(7.6, 8.8)
        a.arrow(600, 260, 692, 440, { color: c.red, width: 4, p: p2, head: 12 })
        a.line(600, 260, 737, 440, { color: c.sub, width: 2, dash: [6, 6], alpha: k(8.8, 9.3) })
        a.text('꺾임', 545, 300, { size: 22, color: c.red, align: 'center', alpha: k(8.8, 9.3) })
      }
    },
  }

  // 3. 용해와 용액
  S['es56-solution'] = {
    len: 10,
    steps: [
      [0, '물 200 g과 설탕 30 g, 합하면 230 g이에요.'],
      [3, '설탕이 다 녹아도 무게는 <b>230 g 그대로</b>예요.'],
      [6.5, '같은 물에 설탕을 더 많이 녹인 <b>진한 용액</b>일수록 물체가 높이 떠요.'],
    ],
    draw(a) {
      const { c, k } = a
      // 녹이기 전
      beaker(a, 90, 100, 120, 130, 0.72, c.math)
      const drop = k(3, 4.2)
      const sx = 255 - 100 * drop
      const sy = 215 - 60 * drop
      if (drop < 1) {
        a.fillPoly(
          [
            [sx - 30, sy + 15],
            [sx + 30, sy + 15],
            [sx, sy - 12],
          ],
          c.sci,
          0.8 * (1 - drop),
        )
      }
      a.text('물 200 g + 설탕 30 g', 175, 262, { size: 24, align: 'center' })
      // 녹인 뒤
      const u = k(3.6, 4.4)
      a.arrow(320, 165, 410, 165, { color: c.sub, width: 3, p: u })
      beaker(a, 450, 100, 120, 130, 0.72, c.sci, u, 0.35)
      a.text('설탕물 230 g', 510, 262, { size: 24, align: 'center', alpha: u })
      a.text('무게 그대로', 690, 165, { size: 26, color: c.green, align: 'center', alpha: k(4.4, 5) })
      // 진하기와 뜨는 정도
      const v = k(6.5, 7.2)
      if (v <= 0) return
      beaker(a, 170, 320, 140, 110, 0.82, c.sci, v, 0.15)
      beaker(a, 490, 320, 140, 110, 0.82, c.sci, v, 0.55)
      const rise = k(7.2, 8.4)
      a.dot(240, 408, { r: 20, color: c.red, alpha: v })
      a.dot(560, 408 - (408 - 340) * rise, { r: 20, color: c.red, alpha: v })
      a.text('연한 용액: 가라앉음', 240, 462, { size: 22, align: 'center', alpha: v })
      a.text('진한 용액: 떠오름', 560, 462, { size: 22, align: 'center', color: c.green, alpha: v })
    },
  }

  // 4. 우리 몸
  S['es56-body'] = {
    len: 10,
    steps: [
      [0, '음식물은 입 → 식도 → 위 → 작은창자 → 큰창자 → 항문'],
      [3.5, '공기는 코 → 기관 → 기관지 → 폐, 혈액은 심장 → 혈관으로 돌아요.'],
      [6.5, '콩팥은 오줌을 만들고, 방광은 <b>모았다가</b> 내보내요.'],
    ],
    draw(a) {
      const { c, k } = a
      a.text('소화: 음식물이 지나가는 길', 40, 45, { size: 24, color: c.sci })
      const cx = flow(a, ['입', '식도', '위', '작은창자', '큰창자', '항문'], 95, { size: 24, gap: 34 })
      const p = k(0.4, 3.2) * (cx.length - 1)
      const i0 = Math.min(cx.length - 2, Math.floor(p))
      const fx = cx[i0] + (cx[i0 + 1] - cx[i0]) * (p - i0)
      a.dot(fx, 132, { r: 8, color: c.amber })
      const u = k(3.5, 4.1)
      a.text('호흡', 40, 185, { size: 24, color: c.sci, alpha: u })
      flow(a, ['코', '기관', '기관지', '폐'], 230, { size: 24, gap: 30, cx: 215, alpha: u })
      a.text('순환', 440, 185, { size: 24, color: c.sci, alpha: u })
      const hx = flow(a, ['심장', '혈관', '온몸'], 230, { size: 24, gap: 30, cx: 600, alpha: u })
      a.poly(
        [
          [hx[2], 255],
          [hx[2], 280],
          [hx[0], 280],
          [hx[0], 258],
        ],
        { color: c.sub, width: 2, alpha: u },
      )
      a.arrow(hx[0], 270, hx[0], 256, { color: c.sub, width: 2, head: 8, alpha: u })
      const v = k(6.5, 7.1)
      a.text('배설', 40, 330, { size: 24, color: c.sci, alpha: v })
      flow(a, ['콩팥: 오줌을 만듦', '방광: 모았다가 내보냄'], 380, { size: 24, gap: 40, alpha: v, his: [null, c.marker] })
      a.text('여러 기관이 서로 이어져 함께 일해요', 400, 455, { size: 24, align: 'center', color: c.green, alpha: k(7.6, 8.2) })
    },
  }

  // 5. 혼합물의 분리
  S['es56-mixture'] = {
    len: 10,
    steps: [
      [0, '알갱이 크기가 다르면 <b>체</b>로 걸러요.'],
      [3.3, '물에 녹인 뒤 거르면 모래는 거름종이 위에 남아요.'],
      [6.6, '거른 소금물을 가열해 물을 <b>증발</b>시키면 소금이 남아요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      // ① 체
      a.text('체', 150, 55, { size: 26, align: 'center' })
      a.line(50, 230, 250, 230, { color: c.ink, width: 3, dash: [10, 6] })
      for (let i = 0; i < 6; i++) a.dot(70 + i * 32, 214, { r: 14, color: c.amber, alpha: 0.85 })
      const f = k(0.4, 2.6)
      for (let i = 0; i < 18; i++) {
        const gx = 62 + ((i * 41) % 180)
        const y0 = 190 + (i % 3) * 8
        const y1 = 320 + (i % 4) * 9
        a.dot(gx, y0 + (y1 - y0) * f, { r: 3, color: c.sub })
      }
      a.line(50, 360, 250, 360, { color: c.ink, width: 2 })
      a.text('큰 알갱이: 위', 150, 405, { size: 22, align: 'center', color: c.amber })
      a.text('작은 알갱이: 아래', 150, 440, { size: 22, align: 'center', color: c.sub })
      // ② 거르기
      const u = k(3.3, 3.8)
      a.text('거르기', 400, 55, { size: 26, align: 'center', alpha: u })
      a.poly(
        [
          [330, 120],
          [400, 230],
          [470, 120],
        ],
        { color: c.ink, width: 3, alpha: u },
      )
      a.line(400, 230, 400, 290, { color: c.ink, width: 3, alpha: u })
      a.poly(
        [
          [345, 128],
          [400, 215],
          [455, 128],
        ],
        { color: c.sub, width: 2, dash: [5, 4], alpha: u },
      )
      for (let i = 0; i < 12; i++) a.dot(380 + ((i * 7) % 40), 195 + ((i * 5) % 14), { r: 3, color: c.amber, alpha: u })
      beaker(a, 355, 300, 90, 80, 0.15 + 0.45 * k(3.8, 6), c.math, u)
      if (u > 0 && t < 6.5) a.dot(400, 296 + ((t * 40) % 10), { r: 3, color: c.math, alpha: u })
      a.text('모래: 거름종이 위', 400, 420, { size: 22, align: 'center', color: c.amber, alpha: u })
      a.text('소금물: 아래로', 400, 455, { size: 22, align: 'center', color: c.math, alpha: u })
      // ③ 증발
      const v = k(6.6, 7.1)
      a.text('증발', 650, 55, { size: 26, align: 'center', alpha: v })
      if (v > 0) {
        const dish = []
        for (let i = 0; i <= 20; i++) dish.push([590 + i * 6, 230 + 28 * Math.sin((i / 20) * Math.PI)])
        a.poly(dish, { color: c.ink, width: 3, alpha: v })
        const lv = 1 - k(7.1, 9)
        if (lv > 0.02) {
          const liq = []
          for (let i = 2; i <= 18; i++) liq.push([590 + i * 6, 230 + 28 * Math.sin((i / 20) * Math.PI) - 2])
          const top = 258 - 24 * lv
          a.fillPoly(liq.filter((q) => q[1] >= top).concat([]), c.math, 0.35 * v)
        }
        const sv = k(8, 9)
        for (let i = 0; i < 9; i++) a.box(624 + i * 6, 247 - (i % 2) * 3, 5, 5, { fill: c.ink, r: 1, alpha: sv })
        a.box(625, 330, 50, 40, { stroke: c.ink, width: 2, r: 4, alpha: v })
        flame(a, 650, 316, 0.9 * v)
        for (let i = 0; i < 3; i++) {
          const sy = 200 - ((t * 30 + i * 20) % 60)
          a.line(620 + i * 30, sy, 626 + i * 30, sy - 14, { color: c.sub, width: 2, alpha: v * (1 - k(8.8, 9.3)) })
        }
        a.text('물은 날아가고', 650, 420, { size: 22, align: 'center', alpha: v })
        a.text('소금이 남아요', 650, 455, { size: 22, align: 'center', color: c.green, alpha: sv })
      }
    },
  }

  // 6. 날씨: 바닷가의 바람
  S['es56-weather'] = {
    len: 10,
    steps: [
      [0, '맑은 날 낮에는 땅이 바다보다 빨리 데워져요.'],
      [3.5, '땅 위는 <b>저기압</b>, 바다 위는 <b>고기압</b>이 돼요.'],
      [6.5, '바람은 고기압에서 저기압으로: <b>바다 → 땅</b>'],
    ],
    draw(a) {
      const { c, k } = a
      sun(a, 400, 80, 30)
      a.box(40, 380, 360, 80, { fill: c.amber, alpha: 0.3, r: 0 })
      a.box(400, 380, 360, 80, { fill: c.math, alpha: 0.28, r: 0 })
      a.line(40, 380, 760, 380, { color: c.ink, width: 2 })
      a.text('땅 (빨리 데워짐)', 220, 420, { size: 24, align: 'center' })
      a.text('바다 (천천히 데워짐)', 580, 420, { size: 24, align: 'center' })
      const h = k(0.4, 3.2)
      a.box(80, 370 - (40 + 110 * h), 22, 40 + 110 * h, { fill: c.red, alpha: 0.8, r: 4 })
      a.box(700, 370 - (40 + 25 * h), 22, 40 + 25 * h, { fill: c.red, alpha: 0.8, r: 4 })
      a.text('온도', 91, 370 - (40 + 110 * h) - 20, { size: 22, align: 'center', color: c.red })
      a.text('온도', 711, 370 - (40 + 25 * h) - 20, { size: 22, align: 'center', color: c.red })
      const u = k(3.5, 4.1)
      a.text('저기압', 230, 250, { size: 30, align: 'center', color: c.red, alpha: u })
      a.text('고기압', 570, 250, { size: 30, align: 'center', color: c.math, alpha: u })
      const v = k(6.5, 8)
      a.arrow(620, 330, 180, 330, { color: c.green, width: 5, p: v, head: 14 })
      a.text('바람', 400, 300, { size: 26, align: 'center', color: c.green, alpha: k(6.8, 7.3) })
    },
  }

  // 7. 열의 이동
  S['es56-heat'] = {
    len: 10,
    steps: [
      [0, '뜨거운 물에 차가운 물이 든 비커를 넣어요.'],
      [3, '열은 <b>온도가 높은 쪽 → 낮은 쪽</b>으로 이동해요.'],
      [6.5, '뜨거운 물은 식고 차가운 물은 데워져 <b>온도가 같아져요</b>.'],
    ],
    draw(a) {
      const { c, k, lin } = a
      const m = 10 * lin(1, 9.5)
      const e = (x) => Math.pow(Math.max(0, 1 - x / 8), 2)
      const hot = (x) => 45 + 15 * e(x)
      const cold = (x) => 45 - 25 * e(x)
      beaker(a, 70, 160, 260, 260, 0.82, c.red, 1, 0.12)
      beaker(a, 150, 240, 100, 170, 0.8, c.math, 1, 0.3)
      a.text(`뜨거운 물 ${Math.round(hot(m))} ℃`, 200, 125, { size: 24, align: 'center', color: c.red })
      a.text(`안쪽 차가운 물 ${Math.round(cold(m))} ℃`, 200, 455, { size: 24, align: 'center', color: c.math })
      const u = k(3, 3.8)
      a.arrow(90, 330, 144, 330, { color: c.red, width: 4, head: 10, alpha: u })
      a.arrow(310, 330, 256, 330, { color: c.red, width: 4, head: 10, alpha: u })
      a.text('열', 112, 300, { size: 24, color: c.red, align: 'center', alpha: u })
      a.text('열', 288, 300, { size: 24, color: c.red, align: 'center', alpha: u })
      // 그래프
      const g = a.axes([450, 110, 300, 280], 0, 10, 0, 70)
      g.draw({ ystep: 10 })
      a.text('온도(℃)', 450, 80, { size: 22, color: c.sub })
      a.text('시간(분)', 750, 420, { size: 22, color: c.sub, align: 'right' })
      a.text('60', 425, g.sy(60), { size: 22, color: c.sub, align: 'center' })
      a.text('20', 425, g.sy(20), { size: 22, color: c.sub, align: 'center' })
      if (m > 0.05) {
        g.curve(hot, { from: 0, to: m, color: c.red, width: 4 })
        g.curve(cold, { from: 0, to: m, color: c.math, width: 4 })
      }
      a.text('같아짐', 690, g.sy(45) + 28, { size: 22, color: c.green, align: 'center', alpha: k(8.6, 9.2) })
    },
  }

  // 8. 자원과 에너지
  S['es56-energy'] = {
    len: 10,
    steps: [
      [0, '석유 · 석탄은 만들어지는 데 아주 오래 걸려 쓸수록 줄어요.'],
      [3.5, '햇빛 · 바람 같은 <b>재생에너지</b>는 계속 다시 얻을 수 있어요.'],
      [7, '단열 · 아껴 쓰기로 에너지를 <b>효율적으로</b> 써요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      a.text('석유 · 석탄', 150, 110, { size: 26, align: 'center' })
      const lv = 1 - 0.75 * k(0.4, 3)
      a.box(80, 150 + 240 * (1 - lv), 140, 240 * lv, { fill: c.ink, alpha: 0.7, r: 0 })
      a.box(80, 150, 140, 240, { stroke: c.ink, width: 3, r: 6 })
      a.text('쓸수록 줄어요', 150, 440, { size: 24, align: 'center', color: c.red, alpha: k(1.5, 2.2) })
      const u = k(3.5, 4.1)
      a.text('재생에너지', 430, 110, { size: 26, align: 'center', color: c.green, alpha: u })
      if (u > 0) {
        sun(a, 345, 215, 32, u)
        a.line(500, 400, 500, 240, { color: c.ink, width: 5, alpha: u })
        const r0 = t > 3.5 ? (t - 3.5) * 2 : 0
        for (let i = 0; i < 3; i++) {
          const q = r0 + (i * Math.PI * 2) / 3
          a.line(500, 240, 500 + 68 * Math.cos(q), 240 + 68 * Math.sin(q), { color: c.sub, width: 6, alpha: u })
        }
        a.dot(500, 240, { r: 7, alpha: u })
        a.text('햇빛', 345, 290, { size: 22, align: 'center', alpha: u })
        a.text('계속 다시 얻어요', 430, 440, { size: 24, align: 'center', color: c.green, alpha: u })
      }
      const v = k(7, 7.6)
      a.text('효율적 이용', 690, 110, { size: 26, align: 'center', alpha: v })
      if (v > 0) {
        a.poly(
          [
            [620, 260],
            [690, 190],
            [760, 260],
          ],
          { color: c.ink, width: 3, alpha: v },
        )
        a.box(630, 260, 120, 130, { stroke: c.ink, width: 3, r: 0, alpha: v })
        a.box(636, 266, 14, 118, { fill: c.sci, alpha: 0.6 * v, r: 0 })
        a.box(730, 266, 14, 118, { fill: c.sci, alpha: 0.6 * v, r: 0 })
        a.text('단열재', 690, 325, { size: 22, align: 'center', color: c.sci, alpha: v })
        a.text('아껴 써요', 690, 440, { size: 24, align: 'center', alpha: v })
      }
    },
  }

  // 9. 산과 염기
  S['es56-acidbase'] = {
    len: 10,
    steps: [
      [0, '산성 용액은 <b>푸른색</b> 리트머스 종이를 붉게 해요.'],
      [3.5, '염기성 용액은 <b>붉은색</b> 리트머스 종이를 푸르게 해요.'],
      [6.5, '페놀프탈레인 용액은 염기성 용액에서만 <b>붉게</b> 변해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const ph = k(7.2, 8)
      // 산성
      beaker(a, 110, 150, 180, 210, 0.72, c.rule, 1, 0.5)
      a.text('식초 (산성)', 200, 400, { size: 24, align: 'center' })
      a.text('푸른색 리트머스 종이', 200, 55, { size: 22, align: 'center', color: c.math })
      const p1 = k(1, 2.4)
      a.box(160, 80, 26, 130, { fill: c.math, alpha: 0.85, r: 2 })
      a.box(160, 210, 26, 80, { fill: p1 > 0.5 ? c.red : c.math, alpha: 0.85, r: 2 })
      // 염기성
      const u = k(3.5, 4)
      beaker(a, 510, 150, 180, 210, 0.72, ph > 0.5 ? c.red : c.rule, 1, ph > 0.5 ? 0.35 : 0.5)
      a.text('비눗물 (염기성)', 600, 400, { size: 24, align: 'center' })
      a.text('붉은색 리트머스 종이', 600, 55, { size: 22, align: 'center', color: c.red, alpha: u })
      const p2 = k(4.5, 5.9)
      a.box(560, 80, 26, 130, { fill: c.red, alpha: 0.85 * u, r: 2 })
      a.box(560, 210, 26, 80, { fill: p2 > 0.5 ? c.math : c.red, alpha: 0.85 * u, r: 2 })
      // 페놀프탈레인
      const d = k(6.5, 7.2)
      if (d > 0 && d < 1) {
        a.dot(250, 110 + 90 * d, { r: 5, color: c.sub })
        a.dot(650, 110 + 90 * d, { r: 5, color: c.sub })
      }
      const v = k(6.5, 7)
      a.text('페놀프탈레인: 그대로', 200, 445, { size: 22, align: 'center', color: c.sub, alpha: v })
      a.text('페놀프탈레인: 붉게', 600, 445, { size: 22, align: 'center', color: c.red, alpha: v })
    },
  }

  // 10. 속력
  S['es56-speed'] = {
    len: 10,
    steps: [
      [0, '킥보드는 150 m를 30초, 롤러스케이트는 210 m를 35초에 갔어요.'],
      [4, '<b>속력 = 이동 거리 ÷ 걸린 시간</b>으로 비교해요.'],
      [7, '킥보드 5 m/s, 롤러스케이트 <b>6 m/s</b> → 롤러스케이트가 더 빨라요.'],
    ],
    draw(a) {
      const { c, k, lin } = a
      const X = (m) => 70 + m * (570 / 210)
      const sec = 35 * lin(0.4, 3.6)
      const kick = Math.min(5 * sec, 150)
      const roll = Math.min(6 * sec, 210)
      a.text(`지난 시간 ${Math.floor(sec)}초`, 760, 50, { size: 24, align: 'right', color: c.sub })
      a.text('킥보드', 70, 105, { size: 24, color: c.amber })
      a.text('롤러스케이트', 70, 215, { size: 24, color: c.math })
      a.line(70, 150, 640, 150, { color: c.rule, width: 3 })
      a.line(70, 260, 640, 260, { color: c.rule, width: 3 })
      for (let m = 0; m <= 210; m += 30) {
        a.line(X(m), 254, X(m), 266, { color: c.sub, width: 2 })
        a.text(String(m), X(m), 290, { size: 22, align: 'center', color: c.sub })
      }
      a.text('(m)', 700, 290, { size: 22, color: c.sub, align: 'center' })
      a.dot(X(kick), 150, { r: 12, color: c.amber })
      a.dot(X(roll), 260, { r: 12, color: c.math })
      a.text('30초에 150 m', X(150), 185, { size: 22, align: 'center', color: c.amber, alpha: sec >= 30 ? 1 : 0 })
      a.text('35초에 210 m', X(210), 225, { size: 22, align: 'center', color: c.math, alpha: sec >= 35 ? 1 : 0 })
      a.text('속력 = 이동 거리 ÷ 걸린 시간', 400, 360, { size: 28, align: 'center', alpha: k(4, 4.6) })
      const v = k(7, 7.6)
      a.text('150 ÷ 30 = 5 m/s', 230, 435, { size: 26, align: 'center', color: c.amber, alpha: v })
      a.text('210 ÷ 35 = 6 m/s', 570, 435, { size: 26, align: 'center', color: c.math, alpha: v })
      a.box(450, 410, 240, 50, { stroke: c.green, width: 3, alpha: k(7.8, 8.3) })
    },
  }

  // 11. 식물의 구조와 기능
  S['es56-plant'] = {
    len: 10,
    steps: [
      [0, '<b>뿌리</b>가 땅속의 물을 흡수해요.'],
      [3, '물은 <b>줄기</b>를 따라 잎까지 올라가요.'],
      [5.8, '잎은 빛을 받아 녹말을 만들고(광합성), 물은 기공으로 나가요(증산 작용).'],
    ],
    draw(a) {
      const { c, k, t } = a
      a.box(40, 330, 400, 130, { fill: c.amber, alpha: 0.22, r: 0 })
      a.line(40, 330, 440, 330, { color: c.ink, width: 2 })
      const roots = [
        [
          [300, 330],
          [270, 380],
          [230, 420],
        ],
        [
          [300, 330],
          [300, 390],
          [295, 445],
        ],
        [
          [300, 330],
          [335, 375],
          [370, 420],
        ],
        [
          [300, 345],
          [255, 360],
          [215, 365],
        ],
        [
          [300, 345],
          [350, 358],
          [390, 362],
        ],
      ]
      roots.forEach((r) => a.poly(r, { color: c.sub, width: 3 }))
      a.line(300, 330, 300, 150, { color: c.green, width: 6 })
      const leaf = (x0, y0, x1, y1) => {
        const pts = []
        for (let i = 0; i <= 20; i++) {
          const s = i / 20
          const w = Math.sin(s * Math.PI) * 22
          const dx = x1 - x0
          const dy = y1 - y0
          const L = Math.hypot(dx, dy)
          pts.push([x0 + dx * s - (dy / L) * w, y0 + dy * s + (dx / L) * w])
        }
        for (let i = 20; i >= 0; i--) {
          const s = i / 20
          const w = Math.sin(s * Math.PI) * 22
          const dx = x1 - x0
          const dy = y1 - y0
          const L = Math.hypot(dx, dy)
          pts.push([x0 + dx * s + (dy / L) * w, y0 + dy * s - (dx / L) * w])
        }
        a.fillPoly(pts, c.green, 0.55)
      }
      leaf(300, 210, 190, 170)
      leaf(300, 165, 410, 125)
      // 물 이동
      const p1 = k(0.4, 2.8)
      roots.forEach((r, i) => {
        const [x2, y2] = r[r.length - 1]
        a.dot(x2 + (300 - x2) * p1, y2 + (335 - y2) * p1, { r: 5, color: c.math, alpha: t < 3.4 ? 1 : 0 })
      })
      const p2 = k(3, 5.2)
      if (t >= 3) for (let i = 0; i < 4; i++) a.dot(300, 320 - 140 * p2 + i * 22, { r: 5, color: c.math, alpha: p2 > 0 ? 1 : 0 })
      a.text('뿌리: 물 흡수 · 지지', 470, 400, { size: 24, alpha: k(0.6, 1.2) })
      a.text('줄기: 물이 이동하는 길', 470, 270, { size: 24, alpha: k(3, 3.6) })
      // 잎
      const v = k(5.8, 6.4)
      sun(a, 680, 70, 26, v)
      a.arrow(650, 95, 430, 135, { color: c.amber, width: 3, alpha: v, head: 10 })
      a.text('잎: 광합성 · 증산 작용', 470, 200, { size: 24, alpha: v })
      a.text('녹말', 360, 146, { size: 22, color: c.ink, align: 'center', alpha: k(6.6, 7.2) })
      const w = k(7.2, 8.4)
      a.arrow(185, 160, 140, 110, { color: c.math, width: 3, dash: [6, 5], p: w, head: 9 })
      a.text('수증기', 110, 85, { size: 22, color: c.math, align: 'center', alpha: w })
    },
  }

  // 12. 지구의 자전
  S['es56-earth'] = {
    len: 10,
    steps: [
      [0, '지구는 하루에 한 바퀴 <b>서쪽 → 동쪽</b>으로 자전해요.'],
      [3.5, '햇빛을 받는 쪽은 낮, 반대쪽은 밤이에요.'],
      [6.5, '그래서 남쪽 하늘의 태양은 <b>동쪽 → 서쪽</b>으로 움직여 보여요.'],
    ],
    draw(a) {
      const { c, k, t } = a
      const ex = 290
      const ey = 260
      const R = 100
      sun(a, 60, 260, 22)
      a.dot(ex, ey, { r: R, color: c.paper2 })
      const u = k(3.5, 4.1)
      // 밤 쪽(오른쪽 반)
      const night = []
      for (let i = 0; i <= 30; i++) {
        const q = -Math.PI / 2 + (i / 30) * Math.PI
        night.push([ex + R * Math.cos(q), ey + R * Math.sin(q)])
      }
      a.fillPoly(night, c.ink, 0.35 * u)
      a.ring(ex, ey, R, { color: c.ink, width: 3 })
      a.text('낮', ex - 50, ey, { size: 26, align: 'center', alpha: u })
      a.text('밤', ex + 50, ey, { size: 26, align: 'center', alpha: u })
      // 북극 위에서 보면 시계 반대 방향
      const arc = []
      for (let i = 0; i <= 30; i++) {
        const q = -0.35 - (i / 30) * 2.4
        arc.push([ex + (R + 28) * Math.cos(q), ey + (R + 28) * Math.sin(q)])
      }
      a.poly(arc, { color: c.sci, width: 4 })
      const [x1, y1] = arc[arc.length - 2]
      const [x2, y2] = arc[arc.length - 1]
      a.arrow(x1, y1, x2, y2, { color: c.sci, width: 4, head: 14 })
      a.text('자전: 서 → 동', ex, 92, { size: 24, align: 'center', color: c.sci })
      const q0 = Math.PI / 2 - Math.max(0, t - 0.4) * 0.9
      a.dot(ex + R * Math.cos(q0), ey + R * Math.sin(q0), { r: 8, color: c.red })
      a.text('북극 위에서 본 지구', ex, 420, { size: 22, align: 'center', color: c.sub })
      // 남쪽 하늘
      const v = k(6.5, 7)
      a.text('남쪽 하늘', 610, 120, { size: 26, align: 'center', alpha: v })
      a.line(470, 400, 750, 400, { color: c.ink, width: 3, alpha: v })
      a.text('동', 485, 430, { size: 24, align: 'center', alpha: v })
      a.text('남', 610, 430, { size: 24, align: 'center', alpha: v })
      a.text('서', 735, 430, { size: 24, align: 'center', alpha: v })
      const path = []
      for (let i = 0; i <= 40; i++) {
        const q = Math.PI - (i / 40) * Math.PI
        path.push([610 + 125 * Math.cos(q), 400 - 200 * Math.sin(q)])
      }
      a.poly(path, { color: c.sub, width: 2, dash: [6, 6], alpha: v })
      if (v > 0) {
        const s = k(7, 9.5)
        const q = Math.PI - s * Math.PI
        const sx = 610 + 125 * Math.cos(q)
        const sy = 400 - 200 * Math.sin(q)
        a.dot(sx, sy - 0, { r: 16, color: c.amber, alpha: v })
        a.arrow(560, 250, 660, 250, { color: c.amber, width: 3, alpha: k(8, 8.6), head: 10 })
      }
    },
  }

  // 13. 계절: 태양 고도와 그림자, 빛이 닿는 넓이
  S['es56-season'] = {
    len: 10,
    steps: [
      [0, '여름에는 태양의 남중 고도가 높아 그림자가 짧아요.'],
      [3.5, '겨울에는 남중 고도가 낮아 그림자가 길어요.'],
      [6.5, '고도가 높을수록 같은 빛이 <b>좁은 곳에 모여</b> 기온이 높아요.'],
    ],
    draw(a) {
      const { c, k } = a
      const H = 70
      const BW = 40
      const panel = (sx, deg, title, sh, en, al, ty) => {
        if (al <= 0) return
        const r = (deg * Math.PI) / 180
        const dx = Math.cos(r)
        const dy = Math.sin(r)
        const tip = sx + H / Math.tan(r)
        const foot = BW / dy
        // 빛 띠(폭 BW): 그림자 끝에서 태양 쪽으로
        const L = ty
        const p1 = [tip - dx * L, 400 - dy * L]
        const p2 = [tip + foot - dx * L, 400 - dy * L]
        a.fillPoly([p1, p2, [tip + foot, 400], [tip, 400]], c.amber, 0.25 * al)
        a.line(p1[0], p1[1], tip, 400, { color: c.amber, width: 2, alpha: al })
        a.line(p2[0], p2[1], tip + foot, 400, { color: c.amber, width: 2, alpha: al })
        sun(a, p1[0] - dx * 34 + 12, p1[1] - dy * 34, 18, al)
        // 막대와 그림자
        a.line(sx, 400, sx, 400 - H, { color: c.ink, width: 5, alpha: al })
        a.line(sx, 400, tip, 400, { color: c.ink, width: 8, alpha: al })
        const ang = []
        for (let i = 0; i <= 12; i++) {
          const q = Math.PI + (i / 12) * r
          ang.push([tip + 34 * Math.cos(q), 400 + 34 * Math.sin(q)])
        }
        a.poly(ang, { color: c.red, width: 2, alpha: al })
        a.text(title, (sx + tip) / 2 + 40, 40, { size: 24, align: 'center', alpha: al })
        a.text(sh, (sx + tip) / 2 + 40, 440, { size: 22, align: 'center', alpha: al })
        const ev = k(6.5, 7.2)
        a.hl(tip, 404, foot, 10, ev, c.red)
        a.text(en, (sx + tip) / 2 + 40, 470, { size: 22, align: 'center', color: c.red, alpha: ev * al })
      }
      a.line(30, 400, 380, 400, { color: c.sub, width: 2 })
      panel(160, 76, '여름: 남중 고도 약 76°', '그림자 짧음', '빛이 좁게 모임', 1, 290)
      const u = k(3.5, 4.1)
      a.line(420, 400, 770, 400, { color: c.sub, width: 2, alpha: u })
      panel(500, 29, '겨울: 남중 고도 약 29°', '그림자 김', '빛이 넓게 퍼짐', u, 200)
    },
  }

  // 14. 연소
  S['es56-burn'] = {
    len: 10,
    steps: [
      [0, '<b>탈 물질 · 산소 · 발화점 이상의 온도</b>가 모두 있어야 타요.'],
      [3.5, '집기병을 덮으면 산소가 부족해져 촛불이 꺼져요.'],
      [6.5, '탄 뒤에는 <b>물</b>과 <b>이산화 탄소</b>가 생겨요.'],
    ],
    draw(a) {
      const { c, k } = a
      const names = ['탈 물질', '산소', '발화점 이상의 온도']
      const xs = rowXs(a, names, 22, 34, 220)
      xs.forEach(([x, w], i) => {
        chip(a, x, 60, names[i], { size: 22, stroke: c.sci, alpha: k(0.3 + i * 0.6, 0.8 + i * 0.6) })
        if (i < 2) a.text('+', x + w + 17, 60, { size: 24, align: 'center', color: c.sub, alpha: k(0.8 + i * 0.6, 1.2 + i * 0.6) })
      })
      // 초
      a.box(195, 320, 50, 120, { fill: c.paper2, r: 3 })
      a.box(195, 320, 50, 120, { stroke: c.ink, width: 2, r: 3 })
      a.line(220, 320, 220, 306, { color: c.ink, width: 3 })
      const out = k(4.8, 6)
      flame(a, 220, 300, 1 - out)
      // 집기병
      const j = k(3.5, 4.4)
      if (j > 0) {
        const top = 120 + 60 * j
        a.box(140, top, 160, 440 - top, { stroke: c.ink, width: 3, r: 14, alpha: j })
      }
      a.text('산소 부족 → 꺼짐', 220, 140, { size: 22, align: 'center', color: c.red, alpha: k(6, 6.4) })
      // 생기는 물질
      const v = k(6.5, 7)
      const red = k(7.2, 7.8)
      a.box(450, 140, 34, 90, { fill: red > 0.5 ? c.red : c.math, alpha: 0.85 * v, r: 3 })
      a.text('물', 510, 160, { size: 26, color: c.math, alpha: v })
      a.text('염화 코발트 종이 붉게', 510, 205, { size: 22, alpha: v })
      const cl = k(7.8, 8.8)
      beaker(a, 450, 290, 50, 90, 0.75, c.sub, v, 0.06 + 0.45 * cl)
      a.text('이산화 탄소', 520, 315, { size: 26, color: c.sub, alpha: v })
      a.text('석회수가 뿌옇게', 520, 360, { size: 22, alpha: v })
    },
  }

  // 15. 전기 회로와 전자석
  S['es56-elec'] = {
    len: 11,
    steps: [
      [0, '전구가 전지의 + 극과 − 극에 끊김 없이 이어져야 불이 켜져요.'],
      [3.5, '전지 2개를 <b>직렬연결</b>하면 1개일 때보다 전구가 밝아요.'],
      [7, '<b>전자석</b>은 전기가 흐를 때만 자석이 되어 클립을 붙여요.'],
    ],
    draw(a) {
      const { c, k } = a
      const cell = (x, y, al) => {
        a.box(x, y - 17, 70, 34, { fill: c.paper2, r: 4, alpha: al })
        a.box(x, y - 17, 70, 34, { stroke: c.ink, width: 2, r: 4, alpha: al })
        a.box(x + 70, y - 7, 7, 14, { fill: c.ink, r: 1, alpha: al })
        a.text('−', x + 14, y, { size: 22, align: 'center', alpha: al })
        a.text('+', x + 56, y, { size: 22, align: 'center', alpha: al })
      }
      const bulb = (x, y, lit, al) => {
        a.dot(x, y, { r: 22, color: c.amber, alpha: (0.15 + 0.7 * lit) * al })
        a.ring(x, y, 22, { color: c.ink, width: 2, alpha: al })
        const n = 8
        const len = 6 + 18 * lit
        for (let i = 0; i < n; i++) {
          const q = Math.PI + (i / (n - 1)) * Math.PI
          a.line(x + 28 * Math.cos(q), y + 28 * Math.sin(q), x + (28 + len) * Math.cos(q), y + (28 + len) * Math.sin(q), {
            color: c.amber,
            width: 3,
            alpha: lit * al,
          })
        }
      }
      // 전지 1개 회로
      const on = k(0.6, 1.4)
      a.poly(
        [
          [165, 220],
          [80, 220],
          [80, 95],
          [178, 95],
        ],
        { color: c.ink, width: 3 },
      )
      a.poly(
        [
          [242, 220],
          [320, 220],
          [320, 95],
          [222, 95],
        ],
        { color: c.ink, width: 3 },
      )
      cell(165, 220, 1)
      bulb(200, 95, 0.45 * on, 1)
      a.text('전지 1개', 200, 265, { size: 24, align: 'center' })
      // 전지 2개 직렬연결
      const u = k(3.5, 4.1)
      a.poly(
        [
          [505, 220],
          [450, 220],
          [450, 95],
          [578, 95],
        ],
        { color: c.ink, width: 3, alpha: u },
      )
      a.poly(
        [
          [659, 220],
          [740, 220],
          [740, 95],
          [622, 95],
        ],
        { color: c.ink, width: 3, alpha: u },
      )
      cell(505, 220, u)
      cell(582, 220, u)
      bulb(600, 95, k(4.2, 5) * u, u)
      a.text('전지 2개 직렬연결: 더 밝음', 600, 265, { size: 24, align: 'center', color: c.green, alpha: k(4.6, 5.2) })
      // 전자석
      const v = k(7, 7.5)
      if (v <= 0) return
      a.box(220, 362, 320, 16, { fill: c.sub, r: 3, alpha: v })
      a.box(210, 350, 12, 40, { fill: c.sub, r: 2, alpha: v })
      for (let x = 260; x <= 500; x += 14) a.line(x, 352, x + 8, 388, { color: c.amber, width: 3, alpha: v })
      a.poly(
        [
          [260, 388],
          [260, 450],
          [345, 450],
        ],
        { color: c.amber, width: 2, alpha: v },
      )
      a.poly(
        [
          [508, 388],
          [508, 450],
          [422, 450],
        ],
        { color: c.amber, width: 2, alpha: v },
      )
      cell(345, 450, v)
      a.text('쇠못 + 에나멜선', 380, 322, { size: 22, align: 'center', color: c.sub, alpha: v })
      const cl = k(7.8, 8.8)
      for (let i = 0; i < 4; i++) {
        const tx = 560 + i * 22
        const ty = 370 + (1 - cl) * 70 + (i % 2) * 14
        a.ring(tx, ty, 9, { color: c.math, width: 3, alpha: v })
      }
      a.text('클립이 붙어요', 670, 330, { size: 22, align: 'center', color: c.math, alpha: cl })
    },
  }
})()

// eso 초등 사회 개념 장면: 상자 · 화살표 · 표 도식으로
;(function () {
  const S = (window.SCENES = window.SCENES || {})
  const tw = (a, s, size = 24, weight = 800) => a.width(s, { size, weight })

  // 가운데 (cx, cy) 둥근 상자 낱말
  function chip(a, cx, cy, s, o = {}) {
    const size = o.size || 24
    const al = o.alpha ?? 1
    const w = o.w || tw(a, s, size, o.weight || 800) + 28
    const h = o.h || size + 22
    if (al <= 0.001) return w
    a.box(cx - w / 2, cy - h / 2, w, h, { fill: o.fill || a.c.paper2, r: 10, alpha: al })
    a.box(cx - w / 2, cy - h / 2, w, h, { stroke: o.stroke || a.c.soc, width: o.bw || 2, r: 10, alpha: al, dash: o.dash })
    a.text(s, cx, cy, { size, weight: o.weight || 800, align: 'center', color: o.color || a.c.ink, alpha: al })
    return w
  }
  // 여러 줄 카드: lines = [[글, 크기, 색, 굵기]]
  function card(a, x, y, w, h, lines, o = {}) {
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    a.box(x, y, w, h, { fill: a.c.paper2, r: 12, alpha: al })
    a.box(x, y, w, h, { stroke: o.stroke || a.c.soc, width: o.bw || 2, r: 12, alpha: al })
    const gap = o.gap || 32
    const n = lines.length
    lines.forEach(([s, size, col, wt], i) => {
      a.text(s, x + w / 2, y + h / 2 + (i - (n - 1) / 2) * gap, {
        size: size || 24,
        weight: wt || (i === 0 ? 900 : 700),
        align: 'center',
        color: col || (i === 0 ? a.c.ink : a.c.sub),
        alpha: al,
      })
    })
  }
  // 선 위에 바탕을 깐 작은 글자
  function tag(a, cx, cy, s, o = {}) {
    const size = o.size || 22
    const al = o.alpha ?? 1
    if (al <= 0.001) return
    const w = tw(a, s, size, 800) + 16
    a.box(cx - w / 2, cy - (size + 10) / 2, w, size + 10, { fill: a.c.paper2, r: 6, alpha: al })
    a.text(s, cx, cy, { size, weight: 800, align: 'center', color: o.color || a.c.ink, alpha: al })
  }
  // 양쪽 화살표
  function dbl(a, x1, y1, x2, y2, o = {}) {
    a.arrow(x1, y1, x2, y2, o)
    a.arrow(x2, y2, x1, y1, o)
  }
  // 색 나눈 한 줄: parts = [[글, 색]]
  function segs(a, parts, cx, y, o = {}) {
    const size = o.size || 24
    const weight = o.weight || 800
    const ws = parts.map(([s]) => a.width(s, { size, weight }))
    let x = cx - ws.reduce((p, q) => p + q, 0) / 2
    parts.forEach(([s, col], i) => {
      a.text(s, x, y, { size, weight, color: col || a.c.ink, alpha: o.alpha ?? 1 })
      x += ws[i]
    })
  }
  // 이 장면의 지도 기호(범례에서 뜻을 정함)
  function sym(a, type, x, y, al = 1) {
    const { c } = a
    if (al <= 0.001) return
    if (type === 'school') {
      a.box(x - 12, y - 6, 24, 18, { fill: c.soc, r: 2, alpha: al })
      a.line(x - 12, y - 6, x - 12, y - 24, { color: c.ink, width: 2, alpha: al })
      a.fillPoly(
        [
          [x - 12, y - 24],
          [x + 4, y - 20],
          [x - 12, y - 16],
        ],
        c.red,
        al,
      )
    } else if (type === 'hospital') {
      a.line(x - 12, y, x + 12, y, { color: c.red, width: 7, alpha: al })
      a.line(x, y - 12, x, y + 12, { color: c.red, width: 7, alpha: al })
    } else if (type === 'market') {
      a.fillPoly(
        [
          [x, y - 13],
          [x + 13, y],
          [x, y + 13],
          [x - 13, y],
        ],
        c.amber,
        al,
      )
    } else if (type === 'park') {
      a.dot(x, y, { r: 13, color: c.green, alpha: al })
    }
  }

  // 1. 우리 고장의 여러 장소: 같은 장소 다른 느낌 / 기준 · 방향 · 거리
  S['eso34-place'] = {
    len: 10,
    steps: [
      [0, '같은 놀이터라도 겪은 일에 따라 <b>느낌이 달라요</b>.'],
      [3.6, '위치는 <b>기준 · 방향 · 거리</b>를 함께 말해요.'],
      [7, '“정류장에서 북쪽으로 200 m쯤 가면 오른쪽에 보건소”'],
    ],
    draw(a) {
      const { c, k, t } = a
      // 왼쪽: 장소감
      chip(a, 200, 250, '놀이터', { size: 28, alpha: k(0, 0.5) })
      a.arrow(200, 222, 200, 176, { color: c.green, width: 3, head: 10, p: k(0.6, 1.1) })
      card(
        a,
        30,
        72,
        340,
        100,
        [
          ['친구를 사귄 곳', 26],
          ['→ 즐거운 곳', 24, c.green, 800],
        ],
        { stroke: c.green, alpha: k(0.9, 1.4) },
      )
      a.arrow(200, 278, 200, 326, { color: c.amber, width: 3, head: 10, p: k(1.6, 2.1) })
      card(
        a,
        30,
        330,
        340,
        100,
        [
          ['넘어져 다친 곳', 26],
          ['→ 조심하게 되는 곳', 24, c.amber, 800],
        ],
        { stroke: c.amber, alpha: k(1.9, 2.4) },
      )
      a.text('사람마다 느낌이 달라요', 200, 462, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(2.6, 3) })
      a.line(400, 40, 400, 460, { color: c.rule, width: 2, alpha: k(0, 0.5) })
      // 오른쪽: 위치 말하기
      const r = k(3.6, 4.1)
      a.line(560, 455, 560, 105, { color: c.rule, width: 16, alpha: r })
      a.arrow(760, 110, 760, 66, { color: c.ink, width: 3, head: 10, alpha: r })
      a.text('북', 760, 46, { size: 24, weight: 900, align: 'center', alpha: r })
      chip(a, 560, 432, '버스 정류장', { size: 24, alpha: r })
      a.text('기준', 445, 432, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(4, 4.4) })
      const mv = k(4.4, 5.6)
      if (t < 7) a.arrow(600, 405, 600, 148, { color: c.amber, width: 4, head: 12, p: mv })
      else {
        a.line(600, 405, 600, 148, { color: c.amber, width: 4 })
        a.arrow(600, 148, 632, 148, { color: c.amber, width: 4, head: 12, p: k(7, 7.4) })
      }
      a.text('방향', 665, 275, { size: 22, weight: 900, align: 'center', color: c.amber, alpha: k(5, 5.4) })
      a.text('북쪽', 665, 305, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(5, 5.4) })
      a.text('거리', 485, 275, { size: 22, weight: 900, align: 'center', color: c.red, alpha: k(5.6, 6) })
      a.text('200 m쯤', 485, 305, { size: 22, weight: 800, align: 'center', color: c.red, alpha: k(5.6, 6) })
      chip(a, 690, 148, '보건소', { size: 26, stroke: c.green, bw: 3, alpha: k(7.2, 7.7) })
    },
  }

  // 2. 지도 읽기: 방위 · 범례 · 확대와 축소
  S['eso34-map'] = {
    len: 11,
    steps: [
      [0, '방위표가 없으면 지도의 <b>위쪽이 북쪽</b>이에요.'],
      [3.6, '기호의 뜻은 <b>범례</b>에서 찾아요.'],
      [7.2, '<b>확대</b>하면 좁은 곳이 자세히, <b>축소</b>하면 넓은 곳이 보여요.'],
    ],
    draw(a) {
      const { c, k } = a
      const m = k(0, 0.5)
      a.text('마을 지도', 210, 45, { size: 24, weight: 900, align: 'center', alpha: m })
      a.line(45, 290, 375, 290, { color: c.rule, width: 10, alpha: m })
      a.line(130, 75, 130, 325, { color: c.rule, width: 10, alpha: m })
      a.box(40, 70, 340, 260, { stroke: c.ink, width: 2, r: 4, alpha: m })
      sym(a, 'hospital', 75, 110, m)
      sym(a, 'market', 80, 225, m)
      sym(a, 'park', 335, 312, m)
      sym(a, 'school', 240, 176, m)
      // 학교에서 네 방위
      const d = k(0.8, 2.2)
      const dirs = [
        [240, 134, 240, 108, '북', 240, 93],
        [276, 170, 315, 170, '동', 333, 170],
        [240, 206, 240, 240, '남', 240, 258],
        [204, 170, 165, 170, '서', 150, 170],
      ]
      dirs.forEach(([x1, y1, x2, y2, s, lx, ly], i) => {
        const al = k(0.8 + i * 0.35, 1.2 + i * 0.35)
        a.arrow(x1, y1, x2, y2, { color: i === 0 ? c.red : c.ink, width: 3, head: 9, alpha: al * (d > 0 ? 1 : 0) })
        a.text(s, lx, ly, { size: 24, weight: 900, align: 'center', color: i === 0 ? c.red : c.ink, alpha: al })
      })
      // 범례
      const g = k(3.6, 4.2)
      a.box(40, 380, 720, 85, { stroke: c.ink, width: 2, r: 8, alpha: g })
      a.text('범례', 95, 422, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: g })
      const items = [
        ['school', '학교', 200],
        ['hospital', '병원', 340],
        ['market', '시장', 480],
        ['park', '공원', 620],
      ]
      items.forEach(([ty, s, x]) => {
        sym(a, ty, x, ty === 'school' ? 430 : 422, g)
        a.text(s, x + 30, 422, { size: 24, weight: 800, alpha: g })
      })
      const h = k(4.6, 5.2)
      a.ring(75, 110, 20, { color: c.red, width: 3, p: h })
      a.ring(340, 422, 19, { color: c.red, width: 3, p: h })
      // 확대
      const z = k(7.2, 7.8)
      a.box(214, 138, 52, 60, { stroke: c.red, width: 2, r: 2, dash: [5, 4], alpha: z })
      a.line(266, 138, 430, 70, { color: c.red, width: 1.5, dash: [6, 6], alpha: z })
      a.line(266, 198, 430, 330, { color: c.red, width: 1.5, dash: [6, 6], alpha: z })
      const b = k(7.6, 8.2)
      a.text('학교 둘레 확대', 600, 45, { size: 24, weight: 900, align: 'center', alpha: b })
      a.box(430, 70, 340, 260, { stroke: c.ink, width: 2, r: 4, alpha: b })
      a.poly(
        [
          [565, 302],
          [455, 302],
          [455, 92],
          [745, 92],
          [745, 302],
          [635, 302],
        ],
        { color: c.sub, width: 2, dash: [8, 6], alpha: b },
      )
      a.box(480, 110, 240, 60, { fill: c.paper2, stroke: c.soc, width: 2, r: 6, alpha: b })
      a.text('학교 건물', 600, 140, { size: 24, weight: 800, align: 'center', alpha: b })
      a.box(480, 185, 240, 95, { stroke: c.green, width: 2, r: 6, alpha: b })
      a.text('운동장', 600, 232, { size: 24, weight: 800, align: 'center', color: c.green, alpha: b })
      a.text('정문', 600, 316, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: b })
      const lb = k(8.4, 9)
      a.text('축소: 넓은 곳을 간단히', 210, 354, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: lb })
      a.text('확대: 좁은 곳을 자세히', 600, 354, { size: 22, weight: 800, align: 'center', color: c.red, alpha: lb })
    },
  }

  // 3. 옛날과 오늘날: 하는 일로 짝 짓기
  S['eso34-past'] = {
    len: 10,
    steps: [
      [0, '옛날 도구와 오늘날 도구를 <b>하는 일</b>로 짝 지어요.'],
      [3.6, '하는 일은 이어지고, 쓰는 힘이 <b>전기</b>로 바뀌었어요.'],
      [7, '소식은 봉수 → 휴대 전화, 긴 이야기도 <b>바로</b> 전해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const hd = k(0, 0.5)
      a.text('옛날', 160, 52, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: hd })
      a.text('하는 일', 400, 52, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: hd })
      a.text('오늘날', 640, 52, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: hd })
      const rows = [
        ['맷돌', '사람의 힘', '곡식 갈기', '믹서기', '전기', 0.4],
        ['인두', '불에 달굼', '구김 펴기', '다리미', '전기', 1.8],
        ['봉수', '불 · 연기 신호', '소식 전하기', '휴대 전화', '긴 이야기도 바로', 7.2],
      ]
      const hl = k(3.8, 4.8)
      rows.forEach(([o1, o2, mid, n1, n2, t0], i) => {
        const y = 92 + i * 110
        const al = k(t0, t0 + 0.6)
        const ar = k(t0 + 0.4, t0 + 1.2)
        card(
          a,
          40,
          y,
          240,
          86,
          [
            [o1, 26],
            [o2, 22],
          ],
          { alpha: al, stroke: c.sub },
        )
        a.text(mid, 400, y + 26, { size: 22, weight: 800, align: 'center', color: c.ink, alpha: ar })
        a.arrow(292, y + 54, 508, y + 54, { color: c.soc, width: 3, head: 10, p: ar })
        card(
          a,
          520,
          y,
          240,
          86,
          [
            [n1, 26],
            [n2, 22],
          ],
          { alpha: ar, stroke: c.soc },
        )
        if (i < 2 && hl > 0) {
          // 쓰는 힘이 바뀐 곳에 밑줄
          a.line(105, y + 76, 105 + 110 * hl, y + 76, { color: c.amber, width: 4 })
          a.line(605, y + 76, 605 + 70 * hl, y + 76, { color: c.green, width: 4 })
        }
      })
      a.text('하는 일은 이어지고, 쓰는 힘과 빠르기가 달라졌어요', 400, 455, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.soc,
        alpha: k(8.6, 9.2),
      })
    },
  }

  // 4. 공공 기관과 주민 참여
  S['eso34-public'] = {
    len: 11,
    steps: [
      [0, '공공 기관은 <b>주민 모두</b>를 위해 일해요.'],
      [3.8, '지역 문제는 <b>순서대로</b> 함께 풀어요.'],
      [7.6, '주민은 회의 · 누리집 · 서명 운동으로 <b>의견</b>을 내요.'],
    ],
    draw(a) {
      const { c, k } = a
      const orgs = [
        ['소방서', '불 끄기 · 구조'],
        ['경찰서', '안전 · 질서'],
        ['보건소', '예방 접종'],
        ['행정복지센터', '주민 등록 서류'],
      ]
      orgs.forEach(([s, d], i) => {
        card(
          a,
          30 + i * 187,
          40,
          178,
          100,
          [
            [s, 24],
            [d, 22],
          ],
          { alpha: k(i * 0.5, i * 0.5 + 0.5) },
        )
      })
      const f = k(3.8, 4.2)
      a.text('지역 문제 해결 순서', 400, 182, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: f })
      const flow = ['문제 확인', '까닭 살피기', '해결 방안 찾기', '결정 · 실천']
      flow.forEach((s, i) => {
        const x = 30 + i * 193
        const al = k(4 + i * 0.6, 4.5 + i * 0.6)
        card(a, x, 208, 165, 70, [[s, 22, i === 3 ? c.green : c.ink, 900]], { alpha: al, stroke: i === 3 ? c.green : c.soc })
        if (i < 3) a.arrow(x + 168, 243, x + 190, 243, { color: c.soc, width: 3, head: 8, alpha: k(4.4 + i * 0.6, 4.8 + i * 0.6) })
      })
      const p = k(7.6, 8)
      a.text('주민 참여', 400, 330, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: p })
      const ways = ['주민 회의', '누리집에 의견 쓰기', '서명 운동']
      const ws = ways.map((s) => tw(a, s, 24) + 28)
      let x = 400 - (ws.reduce((q, w) => q + w, 0) + 24 * 2) / 2
      ways.forEach((s, i) => {
        chip(a, x + ws[i] / 2, 385, s, { size: 24, stroke: c.green, alpha: k(7.8 + i * 0.4, 8.3 + i * 0.4) })
        x += ws[i] + 24
      })
      a.text('의견이 달라도 대화와 타협으로 정해요', 400, 448, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.green,
        alpha: k(9.2, 9.7),
      })
    },
  }

  // 5. 촌락과 도시: 교류, 그리고 도시화(딱 나뉘지 않음)
  S['eso34-village'] = {
    len: 11,
    steps: [
      [0, '자연환경을 이용해 일하는 사람이 많은 곳이 <b>촌락</b>이에요.'],
      [3.8, '촌락과 도시는 필요한 것을 <b>주고받아요</b>.'],
      [7.4, '촌락에 마트 · 아파트가 생기며 <b>도시처럼</b> 바뀌기도 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const kinds = [
        ['농촌', '벼 · 채소 기르기'],
        ['어촌', '고기잡이 · 김 기르기'],
        ['산지촌', '나무 · 버섯 · 약초'],
      ]
      kinds.forEach(([s, d], i) => {
        card(
          a,
          30 + i * 252,
          36,
          236,
          96,
          [
            [s, 26, c.soc],
            [d, 22],
          ],
          { alpha: k(i * 0.6, i * 0.6 + 0.5), stroke: c.green },
        )
      })
      const m = k(3.8, 4.3)
      card(a, 60, 175, 200, 110, [['촌락', 28, c.green]], { alpha: m, stroke: c.green, bw: 3 })
      card(a, 540, 175, 200, 110, [['도시', 28, c.soc]], { alpha: m, bw: 3 })
      a.text('쌀 · 채소 · 생선', 400, 186, { size: 22, weight: 800, align: 'center', color: c.green, alpha: k(4.4, 4.8) })
      a.arrow(270, 212, 530, 212, { color: c.green, width: 3, head: 10, p: k(4.4, 5.2) })
      a.arrow(530, 252, 270, 252, { color: c.soc, width: 3, head: 10, p: k(5.4, 6.2) })
      a.text('물건 · 체험 여행', 400, 278, { size: 22, weight: 800, align: 'center', color: c.soc, alpha: k(5.4, 5.8) })
      // 촌락 ↔ 도시 사이 한 줄: 둘로 딱 나뉘지 않음
      const s = k(7.4, 7.9)
      a.line(130, 395, 670, 395, { color: c.rule, width: 6, alpha: s })
      a.text('촌락', 75, 395, { size: 24, weight: 900, align: 'center', color: c.green, alpha: s })
      a.text('도시', 725, 395, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: s })
      a.dot(220, 395, { r: 10, color: c.sub, alpha: s })
      a.text('30년 전', 220, 360, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: s })
      const mv = k(8, 9)
      a.arrow(234, 395, 428, 395, { color: c.amber, width: 4, head: 12, p: mv })
      a.dot(440, 395, { r: 10, color: c.amber, alpha: k(8.8, 9.1) })
      a.text('오늘날', 440, 360, { size: 22, weight: 800, align: 'center', color: c.amber, alpha: k(8.8, 9.1) })
      a.text('가상 솔내 마을: 논밭은 줄고 마트 · 아파트가 생김', 400, 445, { size: 22, weight: 800, align: 'center', alpha: k(9, 9.5) })
    },
  }

  // 6. 희소성 · 기준으로 고르기 · 생산과 소비
  S['eso34-economy'] = {
    len: 11,
    steps: [
      [0, '사고 싶은 것은 많은데 돈은 모자라요: <b>희소성</b>'],
      [3.8, '<b>기준</b>을 정해 비교하고 골라요.'],
      [7.6, '만드는 일은 <b>생산</b>, 사서 쓰는 일은 <b>소비</b>예요.'],
    ],
    draw(a) {
      const { c, k } = a
      card(
        a,
        30,
        50,
        210,
        80,
        [
          ['10,000원', 28, c.soc],
          ['내 용돈', 22],
        ],
        { alpha: k(0, 0.5) },
      )
      // 사고 싶은 것
      ;[
        ['필통 9,000원', 340],
        ['책 8,000원', 520],
        ['간식 3,000원', 690],
      ].forEach(([s, x], i) => {
        chip(a, x, 80, s, { size: 22, alpha: k(0.6 + i * 0.3, 1.1 + i * 0.3) * (1 - k(3.8, 4.2)) })
      })
      a.text('모두 사면 20,000원 > 10,000원', 515, 150, {
        size: 24,
        weight: 900,
        align: 'center',
        color: c.red,
        alpha: k(1.8, 2.3) * (1 - k(3.8, 4.2)),
      })
      // 기준
      const b = k(4, 4.4)
      a.text('기준 ① 10,000원 안', 35, 175, { size: 22, weight: 900, color: c.soc, alpha: b })
      a.text('기준 ② 튼튼함', 35, 215, { size: 22, weight: 900, color: c.soc, alpha: b })
      // 비교 표
      const tb = k(4.3, 4.8)
      const xs = [270, 390, 570, 770]
      const head = ['필통', '가격', '튼튼함']
      const rows = [
        ['가', '12,000원', '좋음'],
        ['나', '9,000원', '좋음'],
        ['다', '7,000원', '보통'],
      ]
      a.box(270, 50, 500, 240, { stroke: c.ink, width: 2, r: 6, alpha: tb })
      for (let i = 1; i < 4; i++) a.line(270, 50 + i * 60, 770, 50 + i * 60, { color: c.rule, width: 2, alpha: tb })
      a.line(390, 50, 390, 290, { color: c.rule, width: 2, alpha: tb })
      a.line(570, 50, 570, 290, { color: c.rule, width: 2, alpha: tb })
      head.forEach((s, j) => a.text(s, (xs[j] + xs[j + 1]) / 2, 80, { size: 24, weight: 900, align: 'center', color: c.sub, alpha: tb }))
      rows.forEach((r, i) => {
        r.forEach((s, j) => a.text(s, (xs[j] + xs[j + 1]) / 2, 140 + i * 60, { size: 24, weight: 800, align: 'center', alpha: tb }))
      })
      const st = k(5, 5.6)
      if (st > 0) a.line(285, 140, 285 + 470 * st, 140, { color: c.red, width: 3 })
      a.ring(330, 200, 26, { color: c.green, width: 4, p: k(6, 6.8) })
      // 생산 · 소비
      const p = k(7.6, 8.1)
      a.box(30, 320, 360, 150, { stroke: c.amber, width: 2, r: 12, alpha: p })
      a.box(410, 320, 360, 150, { stroke: c.soc, width: 2, r: 12, alpha: p })
      a.text('생산', 210, 352, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: p })
      a.text('소비', 590, 352, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: p })
      const q = k(8.2, 8.7)
      chip(a, 120, 420, '쌀 기르기', { size: 22, stroke: c.amber, alpha: q })
      chip(a, 290, 420, '머리 잘라 주기', { size: 22, stroke: c.amber, alpha: q })
      chip(a, 505, 420, '필통 사기', { size: 22, alpha: k(8.6, 9.1) })
      chip(a, 675, 420, '버스 타기', { size: 22, alpha: k(8.6, 9.1) })
    },
  }

  // 7. 사회 변화와 문화 다양성
  S['eso34-change'] = {
    len: 11,
    steps: [
      [0, '아이는 적게 태어나고(<b>저출산</b>) 노인은 늘어요(<b>고령화</b>).'],
      [3.8, '인터넷 · 인공 지능으로 생활이 바뀌어요(<b>정보화</b>).'],
      [7.6, '여러 문화가 함께해요. <b>편견 없이</b> 존중해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const base = 260
      const g = k(0, 0.5)
      a.text('태어난 아기', 125, 50, { size: 22, weight: 900, align: 'center', alpha: g })
      a.text('100명 중 노인', 300, 50, { size: 22, weight: 900, align: 'center', alpha: g })
      a.line(40, base, 385, base, { color: c.ink, width: 2, alpha: g })
      const bars = [
        [58, 160, '800명', '2005', c.sub, 0.3],
        [142, 80, '400명', '2025', c.red, 0.9],
        [233, 63, '9명', '2005', c.sub, 1.6],
        [317, 147, '21명', '2025', c.amber, 2.2],
      ]
      bars.forEach(([x, hgt, v, yr, col, t0]) => {
        const p = k(t0, t0 + 0.6)
        if (p > 0) a.box(x, base - hgt * p, 46, hgt * p, { fill: col, r: 3 })
        a.text(v, x + 23, base - hgt - 18, { size: 22, weight: 800, align: 'center', alpha: k(t0 + 0.4, t0 + 0.7) })
        a.text(yr, x + 23, base + 20, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: g })
      })
      a.text('저출산', 125, 310, { size: 26, weight: 900, align: 'center', color: c.red, alpha: k(1.4, 1.8) })
      a.text('고령화', 300, 310, { size: 26, weight: 900, align: 'center', color: c.amber, alpha: k(2.8, 3.2) })
      a.text('가상 고장 자료', 212, 345, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: g })
      a.line(400, 40, 400, 340, { color: c.rule, width: 2, alpha: g })
      // 정보화
      const n = k(3.8, 4.3)
      a.text('정보화', 595, 60, { size: 26, weight: 900, align: 'center', color: c.soc, alpha: n })
      ;['온라인 수업', '인터넷 주문', '무인 계산대'].forEach((s, i) => {
        chip(a, 595, 125 + i * 65, s, { size: 24, alpha: k(4.2 + i * 0.5, 4.7 + i * 0.5) })
      })
      a.text('기기가 어려운 사람도 배려해요', 595, 320, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(6, 6.5) })
      // 편견 → 존중
      const b = k(7.6, 8.1)
      a.line(30, 368, 770, 368, { color: c.rule, width: 2, alpha: b })
      a.text('편견', 185, 398, { size: 22, weight: 900, align: 'center', color: c.red, alpha: b })
      a.text('“그 나라 사람은 다 그래.”', 185, 440, { size: 22, weight: 800, align: 'center', alpha: b })
      a.strike(55, 440, 260, k(8.3, 8.9))
      a.arrow(335, 440, 405, 440, { color: c.green, width: 3, head: 10, p: k(8.8, 9.3) })
      a.text('존중', 590, 398, { size: 22, weight: 900, align: 'center', color: c.green, alpha: k(9.2, 9.6) })
      a.text('“사람마다 달라. 직접 알아 가자.”', 590, 440, { size: 22, weight: 800, align: 'center', color: c.green, alpha: k(9.2, 9.6) })
    },
  }

  // 8. 국토: 동쪽이 높고 서쪽이 낮은 단면 → 강은 서쪽으로, 계절
  S['eso56-land'] = {
    len: 11,
    steps: [
      [0, '우리 땅은 <b>동쪽이 높고 서쪽이 낮아요</b>.'],
      [3.6, '그래서 큰 강은 대부분 <b>서해 · 남해</b>로 흘러요.'],
      [7.2, '여름은 덥고 비가 많고, 겨울은 <b>북서풍</b>으로 춥고 건조해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const prof = [
        [110, 250],
        [180, 246],
        [260, 237],
        [340, 218],
        [420, 190],
        [500, 154],
        [570, 116],
        [620, 88],
        [660, 142],
        [690, 212],
        [705, 250],
      ]
      const p = k(0, 1.6)
      const sea = k(0, 0.5)
      a.box(30, 250, 80, 40, { fill: c.soc, r: 0, alpha: 0.3 * sea })
      a.box(705, 250, 65, 40, { fill: c.soc, r: 0, alpha: 0.3 * sea })
      if (p >= 1) a.fillPoly([...prof, [705, 290], [110, 290]], c.paper2, 1)
      a.poly(prof, { color: c.ink, width: 4, p })
      a.line(30, 290, 770, 290, { color: c.rule, width: 2, alpha: sea })
      const l = k(1.6, 2.2)
      a.text('서해', 70, 315, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: sea })
      a.text('동해', 738, 315, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: sea })
      a.text('서쪽', 200, 315, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: sea })
      a.text('동쪽', 620, 315, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: sea })
      a.text('높은 산지', 555, 64, { size: 24, weight: 900, align: 'center', color: c.amber, alpha: l })
      a.text('낮은 평야', 200, 208, { size: 24, weight: 900, align: 'center', color: c.green, alpha: l })
      // 강물: 높은 곳에서 서쪽 바다로
      const rv = k(3.8, 5.4)
      const river = [
        [560, 112],
        [500, 144],
        [420, 180],
        [340, 208],
        [260, 227],
        [180, 236],
        [118, 240],
      ]
      a.poly(river, { color: c.soc, width: 5, p: rv })
      if (rv >= 1) a.arrow(140, 239, 114, 241, { color: c.soc, width: 5, head: 14 })
      a.text('강물', 400, 156, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: k(4.6, 5) })
      // 계절
      card(
        a,
        40,
        350,
        350,
        110,
        [
          ['여름', 26, c.red],
          ['덥고 비가 많아요(장마 · 태풍)', 22],
        ],
        { alpha: k(7.2, 7.7), stroke: c.red },
      )
      card(
        a,
        410,
        350,
        350,
        110,
        [
          ['겨울', 26, c.soc],
          ['북서풍, 춥고 건조해요', 22],
        ],
        { alpha: k(7.8, 8.3) },
      )
    },
  }

  // 9. 인권과 헌법: 생활 속 인권, 침해와 해결
  S['eso56-rights'] = {
    len: 11,
    steps: [
      [0, '<b>인권</b>: 사람이라면 누구나 태어날 때부터 누리는 권리'],
      [3.6, '헌법은 생활 속 인권을 지켜 줘요.'],
      [7.4, '인권이 지켜지지 않으면 <b>해결 방안</b>을 찾아 요청해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const t0 = k(0, 0.6)
      chip(a, 110, 62, '인권', { size: 28, bw: 3, alpha: t0 })
      a.text('누구나 태어날 때부터 누리는 권리', 175, 62, { size: 24, weight: 800, alpha: k(0.6, 1.2) })
      const h = k(3.6, 4)
      a.text('헌법이 지켜 주는 생활 속 인권', 400, 122, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: h })
      const cards = [
        ['자유', '생각을 말해요', '종교를 골라요'],
        ['평등', '성별 · 장애로', '차별받지 않아요'],
        ['정치 참여', '18세 이상', '투표해요'],
        ['사회 복지', '교육을 받고', '도움을 받아요'],
      ]
      cards.forEach((r, i) => {
        card(
          a,
          30 + i * 187,
          145,
          178,
          120,
          [
            [r[0], 24, c.soc],
            [r[1], 22],
            [r[2], 22],
          ],
          { alpha: k(3.8 + i * 0.5, 4.3 + i * 0.5), gap: 30 },
        )
      })
      const v = k(7.4, 7.8)
      a.text('인권이 지켜지지 않을 때', 400, 300, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: v })
      const flow = [
        ['계단만 있는 도서관', '휠체어로 못 올라가요', c.red],
        ['평등이 지켜지지 않음', '차별 없이 이용할 권리', c.amber],
        ['해결 방안', '승강기 · 경사로 요청', c.green],
      ]
      flow.forEach(([t1, t2, col], i) => {
        const x = 30 + i * 257
        card(
          a,
          x,
          325,
          226,
          110,
          [
            [t1, 22, col, 900],
            [t2, 22],
          ],
          { alpha: k(7.6 + i * 0.6, 8.1 + i * 0.6), stroke: col },
        )
        if (i < 2) a.arrow(x + 229, 380, x + 254, 380, { color: c.ink, width: 3, head: 8, alpha: k(8 + i * 0.6, 8.4 + i * 0.6) })
      })
    },
  }

  // 10. 선거 4원칙과 국회 · 정부 · 법원
  S['eso56-politics'] = {
    len: 11,
    steps: [
      [0, '선거의 4원칙: <b>보통 · 평등 · 직접 · 비밀</b>'],
      [3.8, '국회 · 정부 · 법원이 일을 <b>나누어 맡아요</b>.'],
      [7.6, '서로 <b>견제</b>해서 권력이 한곳에 몰리지 않게 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const rules = [
        [
          ['보통: ', c.soc],
          ['나이가 되면 누구나', c.ink],
        ],
        [
          ['평등: ', c.soc],
          ['한 사람이 한 표', c.ink],
        ],
        [
          ['직접: ', c.soc],
          ['내가 직접 투표', c.ink],
        ],
        [
          ['비밀: ', c.soc],
          ['누구를 뽑았는지 비밀', c.ink],
        ],
      ]
      rules.forEach((parts, i) => {
        const x = i % 2 ? 590 : 210
        const y = i < 2 ? 60 : 118
        const al = k(i * 0.6, i * 0.6 + 0.5)
        a.box(x - 180, y - 23, 360, 46, { fill: c.paper2, r: 10, alpha: al })
        segs(a, parts, x, y, { size: 22, alpha: al })
      })
      const g = k(3.8, 4.3)
      card(
        a,
        255,
        162,
        290,
        106,
        [
          ['국회', 26, c.soc],
          ['법을 만들어요', 22],
          ['국회의원 임기 4년', 22],
        ],
        { alpha: g, gap: 28 },
      )
      card(
        a,
        30,
        360,
        300,
        100,
        [
          ['정부', 26, c.soc],
          ['법에 따라 나라 살림', 22],
          ['대통령 임기 5년, 한 번만', 22],
        ],
        { alpha: k(4.4, 4.9), gap: 28 },
      )
      card(
        a,
        470,
        360,
        300,
        100,
        [
          ['법원', 26, c.soc],
          ['법에 따라 재판해요', 22],
        ],
        { alpha: k(5, 5.5), gap: 32 },
      )
      const e = k(7.6, 8.4)
      dbl(a, 290, 272, 220, 354, { color: c.red, width: 3, head: 10, alpha: e })
      dbl(a, 510, 272, 580, 354, { color: c.red, width: 3, head: 10, alpha: e })
      dbl(a, 336, 410, 464, 410, { color: c.red, width: 3, head: 10, alpha: e })
      a.text('견제와 균형', 400, 318, { size: 24, weight: 900, align: 'center', color: c.red, alpha: k(8.4, 8.9) })
    },
  }

  // 11. 가계와 기업, 산업의 발달, 무역
  S['eso56-economy'] = {
    len: 11,
    steps: [
      [0, '가계는 일해서 <b>소득</b>을, 기업은 팔아서 <b>이윤</b>을 얻어요.'],
      [3.8, '경공업 → 중화학 공업 → <b>첨단 산업</b>으로 자랐어요.'],
      [7.6, '나라마다 잘 만드는 것이 달라 <b>무역</b>을 해요.'],
    ],
    draw(a) {
      const { c, k } = a
      const b = k(0, 0.5)
      card(
        a,
        40,
        55,
        180,
        145,
        [
          ['가계', 28, c.soc],
          ['일하고 소비', 22],
        ],
        { alpha: b },
      )
      card(
        a,
        580,
        55,
        180,
        145,
        [
          ['기업', 28, c.amber],
          ['만들어 팔기', 22],
        ],
        { alpha: b, stroke: c.amber },
      )
      const flows = [
        [70, true, '일(노동)', c.soc],
        [107, false, '임금(소득)', c.amber],
        [148, false, '물건 · 서비스', c.amber],
        [185, true, '물건값', c.soc],
      ]
      flows.forEach(([y, right, s, col], i) => {
        const al = k(0.6 + i * 0.6, 1.1 + i * 0.6)
        if (right) a.arrow(228, y, 572, y, { color: col, width: 3, head: 10, alpha: al })
        else a.arrow(572, y, 228, y, { color: col, width: 3, head: 10, alpha: al })
        tag(a, 400, y, s, { color: col, alpha: al })
      })
      const eras = [
        ['1960년대', '경공업', '섬유 · 신발 · 가발'],
        ['1970년대', '중화학 공업', '철강 · 배 만들기'],
        ['1990년대 이후', '첨단 산업', '반도체 · 정보 통신'],
      ]
      eras.forEach(([y1, y2, y3], i) => {
        const x = 30 + i * 255
        card(
          a,
          x,
          232,
          230,
          110,
          [
            [y1, 24, c.soc],
            [y2, 24, c.ink, 900],
            [y3, 22],
          ],
          { alpha: k(3.8 + i * 0.7, 4.3 + i * 0.7), gap: 30 },
        )
        if (i < 2) a.arrow(x + 233, 287, x + 252, 287, { color: c.ink, width: 3, head: 8, alpha: k(4.3 + i * 0.7, 4.6 + i * 0.7) })
      })
      const tr = k(7.6, 8.1)
      card(a, 40, 382, 170, 80, [['가 나라', 24]], { alpha: tr })
      card(a, 590, 382, 170, 80, [['나 나라', 24]], { alpha: tr })
      a.arrow(218, 402, 582, 402, { color: c.soc, width: 3, head: 10, alpha: k(8.2, 8.7) })
      tag(a, 400, 402, '반도체 수출 →', { color: c.soc, alpha: k(8.2, 8.7) })
      a.arrow(582, 444, 218, 444, { color: c.green, width: 3, head: 10, alpha: k(8.8, 9.3) })
      tag(a, 400, 444, '← 바나나 수출', { color: c.green, alpha: k(8.8, 9.3) })
      a.text('가상의 두 나라', 400, 365, { size: 22, weight: 700, align: 'center', color: c.sub, alpha: tr })
    },
  }

  // 12. 우리나라 역사: 시대의 흐름(뱀처럼 이어지는 줄)
  S['eso56-history'] = {
    len: 11,
    steps: [
      [0, '돌 도구 시대를 지나 청동기 무렵 <b>고조선</b>이 세워졌어요.'],
      [3.8, '삼국 → 남북국 → <b>고려</b>로 이어져요.'],
      [7.6, '<b>조선</b>, 일제 강점기를 지나 <b>대한민국</b>으로 이어져요.'],
    ],
    draw(a) {
      const { c, k } = a
      const rows = [
        [
          ['구석기', '뗀석기 · 사냥'],
          ['신석기', '간석기 · 농사 시작'],
          ['고조선', '청동기 · 단군왕검'],
        ],
        [
          ['삼국', '고구려 · 백제 · 신라'],
          ['남북국', '통일 신라 · 발해'],
          ['고려', '918년 · 왕건'],
        ],
        [
          ['조선', '1392년 · 이성계'],
          ['일제 강점기', '1910~1945년'],
          ['대한민국', '1948년 정부 수립'],
        ],
      ]
      const T = [0, 3.8, 7.6]
      rows.forEach((row, r) => {
        const y = 40 + r * 140
        row.forEach(([t1, t2], j) => {
          const x = 30 + j * 260
          const t0 = T[r] + j * 0.8
          const col = r === 2 && j === 1 ? c.red : c.soc
          card(
            a,
            x,
            y,
            220,
            84,
            [
              [t1, 26, col],
              [t2, 22],
            ],
            { alpha: k(t0, t0 + 0.5), stroke: col, gap: 30 },
          )
          if (j < 2) a.arrow(x + 224, y + 42, x + 256, y + 42, { color: c.ink, width: 3, head: 9, alpha: k(t0 + 0.5, t0 + 0.8) })
        })
        if (r < 2) {
          const tt = T[r + 1]
          const al = k(tt, tt + 0.3)
          a.poly(
            [
              [660, y + 88],
              [660, y + 112],
              [140, y + 112],
              [140, y + 128],
            ],
            { color: c.ink, width: 3, alpha: al },
          )
          if (al > 0) a.arrow(140, y + 120, 140, y + 136, { color: c.ink, width: 3, head: 9, alpha: al })
        }
      })
      a.text('시대마다 대표 유물 · 인물을 짝 지어 기억해요', 400, 455, {
        size: 22,
        weight: 800,
        align: 'center',
        color: c.sub,
        alpha: k(9.6, 10.1),
      })
    },
  }

  // 13. 위도 · 경도 격자, 적도에서 멀어질수록 추워짐
  S['eso56-world'] = {
    len: 11,
    steps: [
      [0, '위도는 <b>적도</b>, 경도는 <b>본초 자오선</b>이 0°예요.'],
      [3.8, '이 점의 위치는 <b>북위 40°, 서경 75°</b>예요.'],
      [7.4, '적도에서 멀어질수록 대체로 추워져요.'],
    ],
    draw(a) {
      const { c, k } = a
      const cx = 260
      const cy = 250
      const g = k(0, 0.5)
      // 1°당 2px로 그린 도식 (경도는 90°까지만)
      for (let d = -90; d <= 90; d += 30) {
        a.line(cx + d * 2, 70, cx + d * 2, 430, { color: c.rule, width: 1, alpha: g })
        a.line(80, cy - d * 2, 440, cy - d * 2, { color: c.rule, width: 1, alpha: g })
      }
      const e = k(0.5, 1.2)
      a.line(80, cy, 440, cy, { color: c.red, width: 4, alpha: e })
      a.text('적도', 450, cy, { size: 24, weight: 900, color: c.red, alpha: e })
      const m = k(1.2, 1.9)
      a.line(cx, 70, cx, 430, { color: c.soc, width: 4, alpha: m })
      a.text('본초 자오선', cx, 48, { size: 24, weight: 900, align: 'center', color: c.soc, alpha: m })
      const q = k(2, 2.6)
      a.text('북위', 340, 100, { size: 24, weight: 900, align: 'center', alpha: q })
      a.text('남위', 340, 400, { size: 24, weight: 900, align: 'center', alpha: q })
      a.text('서경', 170, 400, { size: 24, weight: 900, align: 'center', alpha: q })
      a.text('동경', 390, 280, { size: 24, weight: 900, align: 'center', alpha: q })
      // 점: 북위 40°, 서경 75°
      const px = cx - 75 * 2
      const py = cy - 40 * 2
      const d1 = k(3.8, 4.6)
      a.line(px, cy, px, cy - (cy - py) * d1, { color: c.amber, width: 3, dash: [6, 5] })
      const d2 = k(4.6, 5.4)
      a.line(cx, py, cx - (cx - px) * d2, py, { color: c.amber, width: 3, dash: [6, 5] })
      a.dot(px, py, { r: 8, color: c.amber, alpha: k(5.4, 5.7) })
      tag(a, 165, py - 26, '북위 40°, 서경 75°', { color: c.amber, alpha: k(5.6, 6.1) })
      // 기후 띠
      const w = k(7.4, 7.9)
      a.text('적도에서 멀어지면', 660, 60, { size: 22, weight: 900, align: 'center', alpha: w })
      const bands = [
        ['한대', c.soc],
        ['냉대', c.soc],
        ['온대', c.green],
        ['열대', c.red],
      ]
      bands.forEach(([s, col], i) => {
        const al = k(7.6 + (3 - i) * 0.35, 8 + (3 - i) * 0.35)
        a.box(570, 85 + i * 64, 190, 54, { fill: c.paper2, stroke: col, width: 2, r: 8, alpha: al })
        a.text(s, 665, 112 + i * 64, { size: 24, weight: 900, align: 'center', color: col, alpha: al })
      })
      a.arrow(548, 335, 548, 90, { color: c.ink, width: 3, head: 10, p: k(8, 9) })
      a.text('대체로 점점 추워져요', 665, 365, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9, 9.4) })
      a.text('건조 · 고산 기후도 있어요', 665, 405, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: k(9.4, 9.8) })
    },
  }

  // 14. 통일과 평화: 정전 협정, 비무장 지대, 대화
  S['eso56-peace'] = {
    len: 11,
    steps: [
      [0, '6·25 전쟁(1950년)은 1953년 <b>정전 협정</b>으로 멈췄어요.'],
      [3.8, '군사 분계선 남북으로 2 km씩, <b>비무장 지대</b>예요.'],
      [7.6, '남북은 <b>대화</b>로 평화를 키우려 노력해 왔어요.'],
    ],
    draw(a) {
      const { c, k } = a
      chip(a, 220, 75, '1950년 6·25 전쟁', { size: 24, stroke: c.red, alpha: k(0, 0.5) })
      a.arrow(345, 75, 450, 75, { color: c.ink, width: 3, head: 10, p: k(0.8, 1.6) })
      chip(a, 590, 75, '1953년 정전 협정', { size: 24, bw: 3, alpha: k(1.6, 2.1) })
      // 비무장 지대 도식
      const d = k(3.8, 4.3)
      a.box(80, 185, 640, 100, { fill: c.green, r: 0, alpha: 0.15 * d })
      a.line(80, 185, 720, 185, { color: c.sub, width: 2, dash: [8, 6], alpha: d })
      a.line(80, 285, 720, 285, { color: c.sub, width: 2, dash: [8, 6], alpha: d })
      a.line(80, 235, 720, 235, { color: c.red, width: 4, alpha: d })
      a.text('북쪽', 400, 162, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: d })
      a.text('남쪽', 400, 308, { size: 22, weight: 800, align: 'center', color: c.sub, alpha: d })
      tag(a, 190, 235, '군사 분계선', { color: c.red, alpha: k(4.2, 4.6) })
      const km = k(4.8, 5.4)
      dbl(a, 690, 233, 690, 188, { color: c.ink, width: 2, head: 8, alpha: km })
      dbl(a, 690, 237, 690, 282, { color: c.ink, width: 2, head: 8, alpha: km })
      a.text('2 km', 742, 210, { size: 22, weight: 900, align: 'center', alpha: km })
      a.text('2 km', 742, 260, { size: 22, weight: 900, align: 'center', alpha: km })
      a.text('비무장 지대', 440, 210, { size: 24, weight: 900, align: 'center', color: c.green, alpha: k(5.6, 6.1) })
      // 대화로 평화
      const ev = [
        ['1972년', '7·4 남북 공동 성명'],
        ['2000년', '첫 남북 정상 회담, 6·15 남북 공동 선언'],
        ['2018년', '판문점 선언'],
      ]
      ev.forEach(([yr, s], i) => {
        const y = 362 + i * 42
        const al = k(7.8 + i * 0.6, 8.3 + i * 0.6)
        a.text(yr, 150, y, { size: 24, weight: 900, align: 'right', color: c.soc, alpha: al })
        a.text(s, 172, y, { size: 24, weight: 800, alpha: al })
      })
    },
  }
})()
