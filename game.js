(() => {
  "use strict";

  // =========================================================================
  // 1. Unified 3x3 Closed Shape Catalog (74 Geometrically Unique Simple Polygons)
  //    Congruent variants (rotations + reflections + translations on 3x3)
  //    are unified automatically so drawing any orientation matches!
  //    Grid indices 0..8:
  //      0 1 2
  //      3 4 5
  //      6 7 8
  // =========================================================================
  const ptOf = (i) => [i % 3, Math.floor(i / 3)];
  const idxOf = (x, y) => y * 3 + x;
  const rot90Idx = (i) => {
    const [x, y] = ptOf(i);
    return idxOf(2 - y, x);
  };
  const flipXIdx = (i) => {
    const [x, y] = ptOf(i);
    return idxOf(2 - x, y);
  };
  const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

  function expandCollinearPath(path) {
    const out = [path[0]];
    for (let i = 1; i < path.length; i++) {
      const a = out[out.length - 1];
      const b = path[i];
      const [ax, ay] = ptOf(a);
      const [bx, by] = ptOf(b);
      const dx = bx - ax;
      const dy = by - ay;
      if (Math.abs(dx) % 2 === 0 && Math.abs(dy) % 2 === 0 && (dx !== 0 || dy !== 0)) {
        out.push(idxOf(ax + dx / 2, ay + dy / 2));
      }
      out.push(b);
    }
    return out;
  }

  function buildEdgeSet(path) {
    const expanded = expandCollinearPath(path);
    const set = new Set();
    for (let i = 0; i < expanded.length - 1; i++) {
      set.add(edgeKey(expanded[i], expanded[i + 1]));
    }
    return [...set].sort().join(",");
  }

  function getCongruentSignatures(path) {
    const expanded = expandCollinearPath(path);
    const baseEdges = [];
    for (let i = 0; i < expanded.length - 1; i++) {
      baseEdges.push([expanded[i], expanded[i + 1]]);
    }
    const variants = new Set();
    for (let f = 0; f < 2; f++) {
      for (let r = 0; r < 4; r++) {
        const mapPt = (p) => {
          let q = f ? flipXIdx(p) : p;
          for (let k = 0; k < r; k++) q = rot90Idx(q);
          return q;
        };
        const mapped = baseEdges.map(([a, b]) => [mapPt(a), mapPt(b)]);
        const xs = mapped.flatMap(([a, b]) => [ptOf(a)[0], ptOf(b)[0]]);
        const ys = mapped.flatMap(([a, b]) => [ptOf(a)[1], ptOf(b)[1]]);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);

        for (let tx = -minX; tx <= 2 - maxX; tx++) {
          for (let ty = -minY; ty <= 2 - maxY; ty++) {
            const es = mapped.map(([a, b]) => {
              const [ax, ay] = ptOf(a);
              const [bx, by] = ptOf(b);
              return edgeKey(idxOf(ax + tx, ay + ty), idxOf(bx + tx, by + ty));
            });
            variants.add([...new Set(es)].sort().join(","));
          }
        }
      }
    }
    return [...variants];
  }

  // Flat vector monochrome palette
  const MONO_COLOR = "#e8ecf2";
  const MONO_FILL_FLAT = "#1e232d";

  const SHAPES = [
    // --- Lv.1: Core Squares & Right Triangles ---
    { id: "sm_square", name: "작은사각", path: [0, 1, 4, 3, 0], unlockLevel: 1 },
    { id: "sm_tri_right", name: "작은직각", path: [0, 1, 3, 0], unlockLevel: 1 },
    { id: "rect_2x1", name: "직사각", path: [0, 1, 2, 5, 4, 3, 0], unlockLevel: 1 },
    { id: "square", name: "큰사각", path: [0, 1, 2, 5, 8, 7, 6, 3, 0], unlockLevel: 1 },
    { id: "tri_right_big", name: "큰직각", path: [0, 3, 6, 7, 8, 4, 0], unlockLevel: 1 },

    // --- Lv.2: Diamond, Wedges, Small Trapezoid & Small Parallelogram ---
    { id: "diamond", name: "다이아", path: [1, 5, 7, 3, 1], unlockLevel: 2 },
    { id: "tri_thin_right", name: "긴직각", path: [0, 1, 6, 3, 0], unlockLevel: 2 },
    { id: "tri_wedge", name: "넓은소삼각", path: [0, 1, 2, 4, 0], unlockLevel: 2 },
    { id: "trap_right_s", name: "작은사다리", path: [0, 1, 5, 3, 0], unlockLevel: 2 },
    { id: "para_1", name: "작은평행", path: [0, 1, 5, 4, 0], unlockLevel: 2 },

    // --- Lv.3: Isosceles, Trapezoid, Pentagons, Hexagon & Cut Squares ---
    { id: "tri_iso_big", name: "이등변삼각", path: [1, 6, 7, 8, 1], unlockLevel: 3 },
    { id: "trap_right", name: "큰사다리", path: [0, 1, 8, 7, 6, 3, 0], unlockLevel: 3 },
    { id: "pent_house", name: "오각형", path: [1, 5, 8, 7, 6, 3, 1], unlockLevel: 3 },
    { id: "hex_bevel", name: "육각형", path: [0, 1, 5, 8, 7, 3, 0], unlockLevel: 3 },
    { id: "pent_l", name: "기억다각", path: [0, 1, 4, 5, 8, 7, 6, 3, 0], unlockLevel: 3 },
    { id: "chamfer_sq", name: "깎인사각", path: [0, 1, 2, 5, 7, 6, 3, 0], unlockLevel: 3 },
    { id: "slant_trap", name: "빗변사각", path: [0, 1, 5, 8, 4, 0], unlockLevel: 3 },
    { id: "cut_pent", name: "사선오각", path: [0, 1, 5, 8, 3, 0], unlockLevel: 3 },

    // --- Lv.4: Skewed Polygons, Kite, Dart, Crown & Boomerang ---
    { id: "para_2", name: "큰평행", path: [0, 1, 8, 7, 0], unlockLevel: 4 },
    { id: "tri_obtuse", name: "둔각삼각", path: [0, 4, 8, 5, 0], unlockLevel: 4 },
    { id: "tri_obtuse_s", name: "작은둔각", path: [0, 1, 5, 0], unlockLevel: 4 },
    { id: "tri_skew", name: "사선삼각", path: [0, 5, 7, 0], unlockLevel: 4 },
    { id: "kite", name: "연모양", path: [0, 5, 8, 7, 0], unlockLevel: 4 },
    { id: "dart", name: "화살촉", path: [1, 8, 4, 6, 1], unlockLevel: 4 },
    { id: "crown", name: "왕관", path: [0, 3, 6, 7, 8, 5, 2, 4, 0], unlockLevel: 4 },
    { id: "chevron_quad", name: "부메랑", path: [0, 5, 4, 7, 0], unlockLevel: 4 },
    { id: "step_hex", name: "계단다각", path: [0, 1, 5, 8, 7, 4, 0], unlockLevel: 4 },
    { id: "sickle_quad", name: "낫사각", path: [0, 1, 2, 4, 7, 0], unlockLevel: 4 },
    { id: "axe_pent", name: "도끼오각", path: [0, 1, 2, 4, 7, 3, 0], unlockLevel: 4 },
    { id: "bent_wing", name: "꺾인날개", path: [0, 1, 2, 4, 8, 7, 0], unlockLevel: 4 },
    { id: "slant_pent", name: "기울오각", path: [0, 1, 5, 7, 4, 0], unlockLevel: 4 },

    // --- Lv.5: Single Concave & Asymmetric Polygons ---
    { id: "flag", name: "깃발형", path: [0, 2, 4, 7, 6, 0], unlockLevel: 5 },
    { id: "gem_pent", name: "수정오각", path: [0, 1, 5, 7, 3, 0], unlockLevel: 5 },
    { id: "ray_quad", name: "가오리", path: [0, 1, 5, 7, 0], unlockLevel: 5 },
    { id: "kite_tall", name: "긴연모양", path: [0, 2, 5, 7, 0], unlockLevel: 5 },
    { id: "twin_wing", name: "쌍날개", path: [0, 4, 5, 7, 0], unlockLevel: 5 },
    { id: "claw", name: "집게다각", path: [0, 2, 4, 5, 8, 6, 0], unlockLevel: 5 },
    { id: "rocket", name: "로켓형", path: [1, 3, 4, 7, 5, 1], unlockLevel: 5 },
    { id: "fork_pent", name: "갈래오각", path: [0, 1, 4, 8, 3, 0], unlockLevel: 5 },
    { id: "z_wing", name: "Z날개형", path: [0, 1, 4, 8, 7, 0], unlockLevel: 5 },
    { id: "bend_pent", name: "굽은오각", path: [0, 1, 5, 4, 7, 0], unlockLevel: 5 },
    { id: "sharp_wing", name: "예각날개", path: [0, 1, 8, 3, 4, 0], unlockLevel: 5 },
    { id: "scissor_pent", name: "가위오각", path: [0, 1, 8, 4, 7, 0], unlockLevel: 5 },
    { id: "zig_wing", name: "지그날개", path: [0, 4, 1, 5, 7, 0], unlockLevel: 5 },

    // --- Lv.6–7: Complex Single Simple Polygons (High Level & Boss Pool) ---
    { id: "bolt_hex", name: "번개육각", path: [0, 2, 4, 5, 7, 3, 0], unlockLevel: 6 },
    { id: "wing_m", name: "M날개형", path: [0, 1, 4, 2, 7, 0], unlockLevel: 6 },
    { id: "rake", name: "갈퀴다각", path: [0, 2, 4, 8, 7, 3, 0], unlockLevel: 6 },
    { id: "hook_sharp", name: "갈고리형", path: [0, 2, 4, 5, 6, 0], unlockLevel: 6 },
    { id: "skew_wing", name: "기울날개", path: [0, 2, 4, 5, 7, 0], unlockLevel: 6 },
    { id: "concave_hex", name: "오목육각", path: [0, 2, 4, 5, 8, 3, 0], unlockLevel: 6 },
    { id: "anvil_hex", name: "모루육각", path: [0, 1, 2, 4, 5, 7, 6, 3, 0], unlockLevel: 6 },
    { id: "split_hex", name: "갈라진육각", path: [0, 1, 2, 4, 5, 8, 7, 0], unlockLevel: 6 },
    { id: "p_hex", name: "P자육각", path: [0, 1, 2, 5, 4, 7, 3, 0], unlockLevel: 6 },
    { id: "thorn_hex", name: "가시육각", path: [0, 1, 2, 5, 4, 8, 3, 0], unlockLevel: 6 },
    { id: "fang_hex", name: "송곳육각", path: [0, 1, 2, 5, 4, 8, 7, 0], unlockLevel: 6 },
    { id: "horn_hex", name: "뿔육각", path: [0, 1, 4, 2, 5, 7, 0], unlockLevel: 6 },
    { id: "twin_horn", name: "이중뿔", path: [0, 1, 4, 2, 7, 3, 0], unlockLevel: 6 },
    { id: "step_corner", name: "ㄱ계단형", path: [0, 1, 4, 5, 7, 3, 0], unlockLevel: 6 },
    { id: "wing_step", name: "날개계단", path: [0, 1, 4, 5, 8, 3, 0], unlockLevel: 6 },
    { id: "notch_hept", name: "요철칠각", path: [0, 2, 4, 5, 8, 7, 3, 0], unlockLevel: 7 },
    { id: "v_pent", name: "V컷오각", path: [0, 2, 4, 8, 3, 0], unlockLevel: 7 },
    { id: "wave_pent", name: "물결오각", path: [0, 2, 5, 4, 7, 0], unlockLevel: 7 },
    { id: "zig_pent", name: "지그다각", path: [0, 1, 4, 5, 7, 0], unlockLevel: 7 },
    { id: "c_hex", name: "C오목육각", path: [0, 1, 5, 4, 7, 3, 0], unlockLevel: 7 },
    { id: "fin_pent", name: "지느러미", path: [0, 1, 5, 6, 4, 0], unlockLevel: 7 },
    { id: "shield_wing", name: "방패날개", path: [0, 1, 5, 7, 6, 4, 0], unlockLevel: 7 },
    { id: "pincer_hex", name: "집게육각", path: [0, 1, 5, 4, 8, 3, 0], unlockLevel: 7 },
    { id: "wave_hex", name: "물결육각", path: [0, 1, 5, 4, 8, 7, 0], unlockLevel: 7 },
    { id: "claw_hex", name: "갈퀴육각", path: [0, 1, 5, 7, 3, 4, 0], unlockLevel: 7 },
    { id: "dent_shield", name: "오목방패", path: [0, 1, 5, 8, 3, 4, 0], unlockLevel: 7 },
    { id: "big_notch", name: "대형요철", path: [0, 1, 2, 5, 4, 8, 7, 3, 0], unlockLevel: 7 },
    { id: "crown_hept", name: "왕관칠각", path: [0, 1, 4, 2, 5, 7, 3, 0], unlockLevel: 7 },
    { id: "notch_step", name: "요철계단", path: [0, 1, 4, 5, 8, 7, 3, 0], unlockLevel: 7 },
    { id: "wave_hept", name: "물결칠각", path: [0, 1, 5, 4, 8, 7, 3, 0], unlockLevel: 7 },
  ].map((s) => ({
    ...s,
    color: MONO_COLOR,
    fillFlat: MONO_FILL_FLAT,
    variants: getCongruentSignatures(s.path),
  }));

  const SHAPE_BY_SIG = new Map();
  SHAPES.forEach((s) => {
    s.variants.forEach((sig) => SHAPE_BY_SIG.set(sig, s));
  });
  const SHAPE_BY_ID = new Map(SHAPES.map((s) => [s.id, s]));

  function getIntermediateNode(a, b) {
    if (a === b) return null;
    const [ax, ay] = ptOf(a);
    const [bx, by] = ptOf(b);
    const dx = bx - ax;
    const dy = by - ay;
    if (Math.abs(dx) % 2 === 0 && Math.abs(dy) % 2 === 0) {
      return idxOf(ax + dx / 2, ay + dy / 2);
    }
    return null;
  }

  // =========================================================================
  // 2. Web Audio Synthesizer
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem("nine_muted") === "1";
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem("nine_muted", this.muted ? "1" : "0");
      return this.muted;
    }

    playDot(stepIndex) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const scale = [330, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 987.77];
      const freq = scale[Math.min(stepIndex, scale.length - 1)];
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    playBreak(count, combo) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const base = 440 * Math.pow(1.06, Math.min(combo, 10));
      [1, 1.25, 1.5].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(base * mult, now + idx * 0.03);
        osc.frequency.exponentialRampToValueAtTime(base * mult * 1.18, now + idx * 0.03 + 0.18);
        gain.gain.setValueAtTime(0.09 + Math.min(count, 4) * 0.015, now + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.03);
        osc.stop(now + idx * 0.03 + 0.24);
      });
    }

    playBossHit() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [261.63, 392, 523.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.03);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + idx * 0.03 + 0.2);
        gain.gain.setValueAtTime(0.085, now + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.03);
        osc.stop(now + idx * 0.03 + 0.24);
      });
    }

    playBossSpawn() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [164.81, 196, 146.83].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.06, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.24);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.26);
      });
    }

    playDropCascade(count) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = Math.min(5, Math.max(2, count));
      for (let i = 0; i < notes; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const startFreq = 720 - i * 85;
        osc.frequency.setValueAtTime(startFreq, now + i * 0.045);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 0.6, now + i * 0.045 + 0.14);
        gain.gain.setValueAtTime(0.075, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.15);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.16);
      }
    }

    playArmorHit() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    playMiss() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.linearRampToValueAtTime(125, now + 0.14);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playStep() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.055);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    playLevelUp() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.08, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.24);
      });
    }

    playGameOver() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [349.23, 311.13, 277.18, 220].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.06, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.26);
      });
    }
  }

  // =========================================================================
  // 3. Minimal Flat Vector Glyph Renderer
  // =========================================================================
  function drawShapeGlyph(ctx, shape, x, y, size, options = {}) {
    const {
      lineWidth = 2.4,
      dotRadius = 1.9,
      alpha = 1,
      strokeColor = "#e8ecf2",
    } = options;

    ctx.save();
    ctx.globalAlpha = alpha;
    const pad = size * 0.22;
    const step = (size - pad * 2) / 2;

    const pt = (idx) => ({
      px: x + pad + (idx % 3) * step,
      py: y + pad + Math.floor(idx / 3) * step,
    });

    for (let i = 0; i < 9; i++) {
      const { px, py } = pt(i);
      ctx.beginPath();
      ctx.arc(px, py, dotRadius * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.fill();
    }

    ctx.beginPath();
    shape.path.forEach((nodeIdx, i) => {
      const { px, py } = pt(nodeIdx);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    const visited = new Set(shape.path);
    visited.forEach((nodeIdx) => {
      const { px, py } = pt(nodeIdx);
      ctx.beginPath();
      ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = strokeColor;
      ctx.fill();
    });

    ctx.restore();
  }

  // =========================================================================
  // 4. Expanded Pattern Pad Board Geometry (10x14 unit grid = 11x15 dots)
  // =========================================================================
  const BOARD_W = 384;
  const BOARD_H = 560;
  const GRID_COLS_U = 10;
  const GRID_ROWS_U = 14;
  const CELL_U = 34;
  const GRID_X = (BOARD_W - GRID_COLS_U * CELL_U) / 2; // 22
  const GRID_Y = 52;
  const DANGER_LINE_Y = GRID_Y + GRID_ROWS_U * CELL_U; // 528

  const boardCanvas = document.getElementById("boardCanvas");
  const boardCtx = boardCanvas.getContext("2d");
  const padCanvas = document.getElementById("padCanvas");
  const padCtx = padCanvas.getContext("2d");

  const hudPillEl = document.querySelector(".hud-pill");
  const scoreValEl = document.getElementById("scoreVal");
  const bestValEl = document.getElementById("bestVal");
  const levelValEl = document.getElementById("levelVal");
  const comboValEl = document.getElementById("comboVal");
  const comboPillEl = document.getElementById("comboPill");
  const dangerBannerEl = document.getElementById("dangerBanner");

  const gameOverOverlayEl = document.getElementById("gameOverOverlay");
  const newBestBadgeEl = document.getElementById("newBestBadge");

  const finalScoreEl = document.getElementById("finalScore");
  const finalLevelEl = document.getElementById("finalLevel");
  const finalBestEl = document.getElementById("finalBest");

  const bossFloatEl = document.getElementById("bossFloat");
  const bossSlotsEl = document.getElementById("bossSlots");

  const sound = new SoundEngine();

  let gameState = "idle"; // idle | playing | paused | gameover
  let nextPieceId = 1;
  // Each piece stores its own transformed `verts` (relative to gx, gy)
  let pieces = []; // { id, gx, gy, prevGy, shapeId, verts, hp, hitFlash }
  let spawnStats = {}; // Smoothed per-shape spawn counter for uniform distribution
  // Non-physical Boss wave: array of 3 { shapeId, cleared }
  let bossPatterns = null;
  let lastBossLevel = 0;

  let fallingDrops = [];
  let particles = [];
  let floatingTexts = [];
  let shockwaves = [];

  let score = 0;
  let bestScore = Number(localStorage.getItem("nine_best") || 0);
  let level = 1;
  let clearedCount = 0;
  let combo = 0;
  let maxCombo = 1;

  let stepAnimProgress = 1;
  let lastFrameTime = performance.now();

  // Pattern pad state
  const PAD_SIZE = 320;
  const PAD_PADDING = 54;
  const PAD_SPACING = (PAD_SIZE - PAD_PADDING * 2) / 2;
  const NODE_HIT_RADIUS = 26;
  const LINE_TOUCH_RADIUS = 23;

  const padNodes = Array.from({ length: 9 }, (_, i) => ({
    index: i,
    x: PAD_PADDING + (i % 3) * PAD_SPACING,
    y: PAD_PADDING + Math.floor(i / 3) * PAD_SPACING,
  }));

  let isDrawing = false;
  let activePath = [];
  let usedEdges = new Set();
  let pointerPos = null;
  let liveMatchedShape = null;

  // =========================================================================
  // 5. Edge Connectivity (BFS from Ceiling)
  // =========================================================================
  function unitEdgeKey(x1, y1, x2, y2) {
    if (x1 < x2 || (x1 === x2 && y1 < y2)) {
      return `${x1},${y1}-${x2},${y2}`;
    }
    return `${x2},${y2}-${x1},${y1}`;
  }

  function getPieceUnitEdges(piece) {
    const verts = piece.verts;
    const edges = [];
    for (let i = 0; i < verts.length; i++) {
      const [ax, ay] = verts[i];
      const [bx, by] = verts[(i + 1) % verts.length];
      const x1 = piece.gx + ax;
      const y1 = piece.gy + ay;
      const x2 = piece.gx + bx;
      const y2 = piece.gy + by;
      const dx = x2 - x1;
      const dy = y2 - y1;
      if (Math.abs(dx) % 2 === 0 && Math.abs(dy) % 2 === 0 && (dx !== 0 || dy !== 0)) {
        const mx = x1 + dx / 2;
        const my = y1 + dy / 2;
        edges.push(unitEdgeKey(x1, y1, mx, my));
        edges.push(unitEdgeKey(mx, my, x2, y2));
      } else {
        edges.push(unitEdgeKey(x1, y1, x2, y2));
      }
    }
    return edges;
  }

  function getPieceMinGy(piece) {
    let minY = Infinity;
    for (const [, vy] of piece.verts) {
      if (piece.gy + vy < minY) minY = piece.gy + vy;
    }
    return minY;
  }

  function getPieceMaxGy(piece) {
    let maxY = -Infinity;
    for (const [, vy] of piece.verts) {
      if (piece.gy + vy > maxY) maxY = piece.gy + vy;
    }
    return maxY;
  }

  function isPieceActive(piece) {
    return getPieceMaxGy(piece) > 0;
  }

  function hasCeilingEdge(piece) {
    if (getPieceMinGy(piece) < 0) return true;
    const verts = piece.verts;
    for (let i = 0; i < verts.length; i++) {
      const y1 = piece.gy + verts[i][1];
      const y2 = piece.gy + verts[(i + 1) % verts.length][1];
      if (y1 === 0 && y2 === 0) return true;
    }
    return false;
  }

  function getPieceCenter(piece) {
    let sx = 0;
    let sy = 0;
    for (const [vx, vy] of piece.verts) {
      sx += piece.gx + vx;
      sy += piece.gy + vy;
    }
    const n = piece.verts.length;
    return {
      x: GRID_X + (sx / n) * CELL_U,
      y: GRID_Y + (sy / n) * CELL_U,
    };
  }

  function detachDisconnectedPieces() {
    const active = pieces.filter(isPieceActive);
    const staged = pieces.filter((p) => !isPieceActive(p));

    const edgeToPieces = new Map();
    for (const p of active) {
      for (const ek of getPieceUnitEdges(p)) {
        if (!edgeToPieces.has(ek)) edgeToPieces.set(ek, []);
        edgeToPieces.get(ek).push(p);
      }
    }

    const anchoredIds = new Set();
    const queue = [];

    for (const p of active) {
      if (hasCeilingEdge(p)) {
        anchoredIds.add(p.id);
        queue.push(p);
      }
    }

    let head = 0;
    while (head < queue.length) {
      const curr = queue[head++];
      for (const ek of getPieceUnitEdges(curr)) {
        const list = edgeToPieces.get(ek) || [];
        for (const nb of list) {
          if (!anchoredIds.has(nb.id)) {
            anchoredIds.add(nb.id);
            queue.push(nb);
          }
        }
      }
    }

    const keptActive = [];
    const detached = [];
    for (const p of active) {
      if (anchoredIds.has(p.id)) keptActive.push(p);
      else detached.push(p);
    }

    pieces = [...staged, ...keptActive];
    return detached;
  }

  // =========================================================================
  // 6. Non-Physical 3-Pattern Boss Wave
  // =========================================================================
  function spawnBossWave() {
    lastBossLevel = level;
    // Pick 3 distinct challenging single polygons (no compound multi-shape patterns)
    const pool = SHAPES.filter((s) => {
      if (level <= 3) return s.unlockLevel >= 4;
      return s.unlockLevel >= 5;
    });
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    bossPatterns = shuffled.slice(0, 3).map((s) => ({
      shapeId: s.id,
      cleared: false,
    }));

    sound.playBossSpawn();
    renderBossCard();
    floatingTexts.push({
      x: BOARD_W / 2,
      y: BOARD_H * 0.28,
      text: "BOSS WAVE",
      color: "#38bdf8",
      alpha: 1.4,
      vy: -24,
      scale: 1.25,
    });
  }

  function renderBossCard() {
    if (!bossPatterns) {
      bossFloatEl.classList.add("hidden");
      return;
    }
    bossFloatEl.classList.remove("hidden");
    bossSlotsEl.innerHTML = "";

    bossPatterns.forEach((bp) => {
      const shape = SHAPE_BY_ID.get(bp.shapeId);
      const slot = document.createElement("div");
      slot.className = "boss-slot" + (bp.cleared ? " cleared" : "");
      slot.dataset.shapeId = bp.shapeId;

      const c = document.createElement("canvas");
      c.width = 48;
      c.height = 48;
      const ctx = c.getContext("2d");
      drawShapeGlyph(ctx, shape, 3, 3, 42, {
        lineWidth: 2.6,
        dotRadius: 2.0,
        alpha: bp.cleared ? 0.35 : 1,
        strokeColor: "#e8ecf2",
      });

      slot.appendChild(c);
      bossSlotsEl.appendChild(slot);
    });
  }

  function updateBossHighlight(shape) {
    if (!bossPatterns) return;
    bossSlotsEl.querySelectorAll(".boss-slot").forEach((el) => {
      const match =
        shape &&
        el.dataset.shapeId === shape.id &&
        !el.classList.contains("cleared");
      el.classList.toggle("highlight", Boolean(match));
    });
  }

  // =========================================================================
  // 7. Organic Mixed-Scale Mosaic Tiler (Supports Rotated/Flipped Pockets!)
  // =========================================================================
  function transformVerts(verts, rot90Count, flipX, boxW, boxH) {
    let cur = verts.map(([x, y]) => (flipX ? [boxW - x, y] : [x, y]));
    let w = boxW;
    let h = boxH;
    for (let r = 0; r < rot90Count; r++) {
      cur = cur.map(([x, y]) => [h - y, x]);
      [w, h] = [h, w];
    }
    return cur;
  }

  function addPiece(gx, gy, shapeId, verts, prevOffset = -1) {
    const armoredChance = level >= 3 ? Math.min(0.16, 0.05 + (level - 3) * 0.03) : 0;
    const hp = gy >= -2 && Math.random() < armoredChance ? 2 : 1;
    pieces.push({
      id: nextPieceId++,
      gx,
      gy,
      prevGy: gy + prevOffset,
      shapeId,
      verts,
      hp,
      hitFlash: 0,
    });
  }

  // Balanced & Adjacency-Diverse Mosaic Tiler
  // Compact verified pocket library: [w, h, minLevel, hasInternalSameAdj, [[shapeId, verts], ...]]
  const POCKET_TEMPLATES = [
    [2,2,7,0,[["pincer_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [2,2,7,0,[["pincer_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["pincer_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,7,0,[["pincer_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]]]],
    [2,2,7,0,[["wave_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [2,2,7,0,[["wave_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["wave_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,7,0,[["wave_hex",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]]]],
    [2,2,7,0,[["claw_hex",[[0,0],[1,0],[2,1],[1,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["claw_hex",[[0,0],[1,0],[2,1],[1,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["claw_hex",[[0,0],[1,0],[2,1],[1,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,7,0,[["dent_shield",[[0,0],[1,0],[2,1],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [2,2,7,0,[["dent_shield",[[0,0],[1,0],[2,1],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["dent_shield",[[0,0],[1,0],[2,1],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_thin_right",[[2,2],[3,2],[2,0]]],["tri_obtuse_s",[[3,2],[3,1],[2,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [3,2,7,0,[["dent_shield",[[0,0],[1,0],[2,1],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_thin_right",[[2,2],[3,2],[2,0]]],["tri_obtuse_s",[[3,2],[3,1],[2,0]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,7,0,[["big_notch",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["big_notch",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,7,0,[["big_notch",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,7,0,[["crown_hept",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["crown_hept",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["crown_hept",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,7,0,[["notch_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[1,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["notch_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[1,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse_s",[[2,2],[2,1],[3,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["notch_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[1,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_wedge",[[3,0],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[2,1],[3,2]]]]],
    [2,2,7,0,[["wave_hept",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["wave_hept",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,7,0,[["wave_hept",[[0,0],[1,0],[2,1],[1,1],[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,6,0,[["anvil_hex",[[0,0],[2,0],[1,1],[2,1],[1,2],[0,2]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["anvil_hex",[[0,0],[2,0],[1,1],[2,1],[1,2],[0,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["anvil_hex",[[0,0],[2,0],[1,1],[2,1],[1,2],[0,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [2,2,6,0,[["split_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]]]],
    [2,2,6,0,[["split_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[1,2]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["split_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_thin_right",[[2,2],[3,2],[2,0]]],["tri_obtuse_s",[[3,2],[3,1],[2,0]]]]],
    [3,2,6,0,[["split_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_wedge",[[2,2],[2,0],[3,1]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [2,2,6,0,[["p_hex",[[0,0],[2,0],[2,1],[1,1],[1,2],[0,1]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["p_hex",[[0,0],[2,0],[2,1],[1,1],[1,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[1,1],[2,1],[1,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["p_hex",[[0,0],[2,0],[2,1],[1,1],[1,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[1,1],[2,1],[1,2]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,6,0,[["thorn_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[0,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [2,2,6,0,[["thorn_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[0,1]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["thorn_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,6,0,[["thorn_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]]]],
    [2,2,6,0,[["fang_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [2,2,6,0,[["fang_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["fang_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,6,0,[["fang_hex",[[0,0],[2,0],[2,1],[1,1],[2,2],[1,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]]]],
    [2,2,6,0,[["horn_hex",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [2,2,6,0,[["horn_hex",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["horn_hex",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["horn_hex",[[0,0],[1,0],[1,1],[2,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [2,2,6,0,[["twin_horn",[[0,0],[1,0],[1,1],[2,0],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_thin_right",[[2,2],[1,2],[2,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,6,0,[["twin_horn",[[0,0],[1,0],[1,1],[2,0],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_obtuse_s",[[2,0],[2,1],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["twin_horn",[[0,0],[1,0],[1,1],[2,0],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_obtuse_s",[[2,0],[2,1],[1,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["twin_horn",[[0,0],[1,0],[1,1],[2,0],[1,2],[0,1]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_obtuse_s",[[2,0],[2,1],[1,2]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,6,0,[["step_corner",[[0,0],[1,0],[1,1],[2,1],[1,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["step_corner",[[0,0],[1,0],[1,1],[2,1],[1,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_right_big",[[1,2],[3,2],[3,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["step_corner",[[0,0],[1,0],[1,1],[2,1],[1,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse",[[3,0],[1,2],[2,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,6,0,[["wing_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [2,2,6,0,[["wing_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["wing_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse_s",[[2,2],[2,1],[3,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [3,2,6,0,[["wing_step",[[0,0],[1,0],[1,1],[2,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse_s",[[2,2],[2,1],[3,0]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,5,0,[["fork_pent",[[0,0],[1,0],[1,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [2,2,5,0,[["fork_pent",[[0,0],[1,0],[1,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,5,0,[["fork_pent",[[0,0],[1,0],[1,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse_s",[[2,2],[2,1],[3,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [3,2,5,0,[["fork_pent",[[0,0],[1,0],[1,1],[2,2],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse_s",[[2,2],[2,1],[3,0]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,5,0,[["z_wing",[[0,0],[1,0],[1,1],[2,2],[1,2]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [2,2,5,0,[["z_wing",[[0,0],[1,0],[1,1],[2,2],[1,2]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,5,0,[["z_wing",[[0,0],[1,0],[1,1],[2,2],[1,2]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["tri_obtuse_s",[[2,2],[2,1],[3,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [3,2,5,0,[["z_wing",[[0,0],[1,0],[1,1],[2,2],[1,2]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[3,0],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_thin_right",[[3,2],[2,2],[3,0]]],["twin_wing",[[3,0],[2,1],[1,1],[2,2]]]]],
    [2,2,5,0,[["bend_pent",[[0,0],[1,0],[2,1],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [2,2,5,0,[["bend_pent",[[0,0],[1,0],[2,1],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,5,0,[["bend_pent",[[0,0],[1,0],[2,1],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[1,1],[2,1],[1,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,5,0,[["bend_pent",[[0,0],[1,0],[2,1],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[1,1],[2,1],[1,2]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [2,2,5,0,[["sharp_wing",[[0,0],[1,0],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_obtuse_s",[[2,2],[2,1],[1,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [2,2,5,0,[["sharp_wing",[[0,0],[1,0],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_obtuse_s",[[2,2],[2,1],[1,0]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,5,0,[["sharp_wing",[[0,0],[1,0],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_obtuse",[[1,0],[3,2],[2,2]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]]]],
    [3,2,5,0,[["sharp_wing",[[0,0],[1,0],[2,2],[0,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_obtuse",[[1,0],[3,2],[2,2]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,5,0,[["scissor_pent",[[0,0],[1,0],[2,2],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_obtuse_s",[[2,2],[2,1],[1,0]]],["sm_tri_right",[[1,2],[1,1],[2,2]]]]],
    [2,2,5,0,[["scissor_pent",[[0,0],[1,0],[2,2],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["tri_obtuse_s",[[2,2],[2,1],[1,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[1,2],[1,1],[2,2]]]]],
    [3,2,5,0,[["scissor_pent",[[0,0],[1,0],[2,2],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_obtuse",[[1,0],[3,2],[2,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[1,2],[1,1],[2,2]]]]],
    [3,2,5,0,[["scissor_pent",[[0,0],[1,0],[2,2],[1,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["twin_wing",[[1,0],[2,1],[3,1],[2,2]]],["sm_tri_right",[[1,2],[1,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [2,2,5,0,[["zig_wing",[[0,0],[1,1],[1,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[1,1],[0,0]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [2,2,5,0,[["zig_wing",[[0,0],[1,1],[1,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[1,1],[0,0]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,5,0,[["zig_wing",[[0,0],[1,1],[1,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[1,1],[0,0]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,5,0,[["zig_wing",[[0,0],[1,1],[1,0],[2,1],[1,2]]],["sm_tri_right",[[1,0],[1,1],[0,0]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [2,2,4,0,[["sickle_quad",[[0,0],[2,0],[1,1],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [2,2,4,0,[["sickle_quad",[[0,0],[2,0],[1,1],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_thin_right",[[2,2],[1,2],[2,0]]],["tri_obtuse_s",[[1,2],[1,1],[2,0]]]]],
    [3,2,4,0,[["sickle_quad",[[0,0],[2,0],[1,1],[1,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["rect_2x1",[[1,1],[3,1],[3,2],[1,2]]]]],
    [3,2,4,0,[["sickle_quad",[[0,0],[2,0],[1,1],[1,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_thin_right",[[1,2],[1,1],[3,2]]],["tri_obtuse_s",[[1,1],[2,1],[3,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]]]],
    [2,2,4,0,[["axe_pent",[[0,0],[2,0],[1,1],[1,2],[0,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,4,0,[["axe_pent",[[0,0],[2,0],[1,1],[1,2],[0,1]]],["tri_thin_right",[[2,2],[1,2],[2,0]]],["tri_obtuse_s",[[1,2],[1,1],[2,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,4,0,[["axe_pent",[[0,0],[2,0],[1,1],[1,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["rect_2x1",[[1,1],[3,1],[3,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,4,0,[["axe_pent",[[0,0],[2,0],[1,1],[1,2],[0,1]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_thin_right",[[1,2],[1,1],[3,2]]],["tri_obtuse_s",[[1,1],[2,1],[3,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,4,0,[["bent_wing",[[0,0],[2,0],[1,1],[2,2],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_wedge",[[2,0],[2,2],[1,1]]]]],
    [2,2,4,0,[["bent_wing",[[0,0],[2,0],[1,1],[2,2],[1,2]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["tri_wedge",[[2,0],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,4,0,[["bent_wing",[[0,0],[2,0],[1,1],[2,2],[1,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_wedge",[[1,1],[3,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,4,0,[["bent_wing",[[0,0],[2,0],[1,1],[2,2],[1,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["trap_right_s",[[3,2],[2,2],[1,1],[3,1]]]]],
    [2,2,4,0,[["slant_pent",[[0,0],[1,0],[2,1],[1,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [2,2,4,0,[["slant_pent",[[0,0],[1,0],[2,1],[1,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_obtuse_s",[[1,2],[1,1],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,4,0,[["slant_pent",[[0,0],[1,0],[2,1],[1,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]],["sm_tri_right",[[3,1],[3,2],[2,1]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,4,0,[["slant_pent",[[0,0],[1,0],[2,1],[1,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [2,2,3,0,[["slant_trap",[[0,0],[1,0],[2,1],[2,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]],["sm_tri_right",[[1,2],[1,1],[2,2]]]]],
    [2,2,3,0,[["slant_trap",[[0,0],[1,0],[2,1],[2,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["trap_right_s",[[0,1],[1,1],[2,2],[0,2]]]]],
    [3,2,3,0,[["slant_trap",[[0,0],[1,0],[2,1],[2,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_wedge",[[2,2],[2,0],[3,1]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]],["sm_tri_right",[[1,2],[1,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,3,0,[["slant_trap",[[0,0],[1,0],[2,1],[2,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["tri_wedge",[[2,2],[2,0],[3,1]]],["trap_right_s",[[0,1],[1,1],[2,2],[0,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [2,2,3,0,[["cut_pent",[[0,0],[1,0],[2,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [3,2,3,0,[["cut_pent",[[0,0],[1,0],[2,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["tri_wedge",[[2,2],[2,0],[3,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_tri_right",[[3,2],[2,2],[3,1]]]]],
    [3,2,3,0,[["cut_pent",[[0,0],[1,0],[2,1],[2,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[3,0],[3,1],[2,0]]],["trap_right_s",[[3,2],[3,1],[2,0],[2,2]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [2,2,7,0,[["notch_hept",[[0,0],[2,0],[1,1],[2,1],[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["notch_hept",[[1,0],[3,0],[2,1],[3,1],[3,2],[2,2],[1,1]]],["flag",[[0,2],[2,2],[1,1],[1,0],[0,0]]],["sm_tri_right",[[3,1],[2,1],[3,0]]]]],
    [3,2,7,0,[["notch_hept",[[0,0],[2,0],[1,1],[2,1],[2,2],[1,2],[0,1]]],["tri_obtuse_s",[[3,0],[2,0],[1,1]]],["wave_pent",[[3,0],[3,2],[2,2],[2,1],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,7,0,[["v_pent",[[0,0],[2,0],[1,1],[2,2],[0,1]]],["tri_wedge",[[2,0],[2,2],[1,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [2,2,7,0,[["v_pent",[[0,0],[2,0],[1,1],[2,2],[0,1]]],["tri_wedge",[[2,0],[2,2],[1,1]]],["tri_obtuse_s",[[2,2],[1,2],[0,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["v_pent",[[3,0],[3,2],[2,1],[1,2],[2,0]]],["trap_right",[[0,2],[1,2],[2,0],[0,0]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["v_pent",[[1,0],[3,0],[2,1],[3,2],[1,1]]],["flag",[[0,2],[2,2],[1,1],[1,0],[0,0]]],["tri_wedge",[[3,0],[3,2],[2,1]]],["tri_obtuse_s",[[3,2],[2,2],[1,1]]]]],
    [2,2,7,0,[["wave_pent",[[0,0],[2,0],[2,1],[1,1],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [2,2,7,0,[["wave_pent",[[0,0],[2,0],[2,1],[1,1],[1,2]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["wave_pent",[[3,0],[3,2],[2,2],[2,1],[1,1]]],["claw",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,2]]],["tri_obtuse_s",[[3,0],[2,0],[1,1]]]]],
    [3,2,7,0,[["wave_pent",[[1,0],[3,0],[3,1],[2,1],[2,2]]],["tri_obtuse",[[2,2],[0,0],[1,0]]],["tri_right_big",[[0,0],[0,2],[2,2]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [2,2,7,0,[["zig_pent",[[0,0],[1,0],[1,1],[2,1],[1,2]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["zig_pent",[[0,0],[1,0],[1,1],[2,1],[1,2]]],["rect_2x1",[[1,0],[3,0],[3,1],[1,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [3,2,7,0,[["zig_pent",[[0,0],[1,0],[1,1],[2,1],[1,2]]],["claw",[[3,2],[1,2],[2,1],[1,1],[1,0],[3,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [2,2,7,0,[["c_hex",[[0,0],[1,0],[2,1],[1,1],[1,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["c_hex",[[0,0],[1,0],[2,1],[1,1],[1,2],[0,1]]],["claw",[[3,0],[1,0],[2,1],[1,1],[1,2],[3,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,7,0,[["c_hex",[[0,0],[1,0],[2,1],[1,1],[1,2],[0,1]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["trap_right_s",[[1,1],[2,1],[3,2],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,7,0,[["fin_pent",[[0,0],[1,0],[2,1],[0,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_wedge",[[0,2],[0,0],[1,1]]],["tri_thin_right",[[2,2],[2,1],[0,2]]]]],
    [3,2,7,0,[["fin_pent",[[0,0],[1,0],[2,1],[0,2],[1,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["tri_wedge",[[0,2],[0,0],[1,1]]],["tri_obtuse_s",[[0,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["fin_pent",[[0,0],[1,0],[2,1],[0,2],[1,1]]],["flag",[[3,0],[1,0],[2,1],[2,2],[3,2]]],["tri_wedge",[[0,2],[0,0],[1,1]]],["tri_thin_right",[[2,2],[2,1],[0,2]]]]],
    [2,2,7,0,[["shield_wing",[[0,0],[1,0],[2,1],[1,2],[0,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_wedge",[[0,2],[0,0],[1,1]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,7,0,[["shield_wing",[[0,0],[1,0],[2,1],[1,2],[0,2],[1,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["tri_wedge",[[0,2],[0,0],[1,1]]]]],
    [3,2,7,0,[["shield_wing",[[0,0],[1,0],[2,1],[1,2],[0,2],[1,1]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["tri_wedge",[[0,2],[0,0],[1,1]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["bolt_hex",[[3,0],[3,2],[2,1],[2,2],[1,1],[2,0]]],["crown",[[2,0],[0,0],[0,2],[2,2],[1,1]]],["sm_tri_right",[[2,2],[2,1],[3,2]]]]],
    [3,2,6,0,[["bolt_hex",[[0,0],[2,0],[1,1],[2,1],[1,2],[0,1]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["tri_right_big",[[1,2],[3,2],[3,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,6,0,[["wing_m",[[0,0],[1,0],[1,1],[2,0],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_thin_right",[[2,2],[1,2],[2,0]]]]],
    [2,2,6,0,[["wing_m",[[0,0],[1,0],[1,1],[2,0],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["tri_thin_right",[[2,2],[1,2],[2,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["wing_m",[[0,0],[1,0],[1,1],[2,0],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["trap_right",[[3,0],[2,0],[1,2],[3,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [3,2,6,0,[["wing_m",[[0,0],[1,0],[1,1],[2,0],[1,2]]],["sm_tri_right",[[1,0],[2,0],[1,1]]],["tri_obtuse",[[1,2],[3,0],[2,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_right_big",[[1,2],[3,2],[3,0]]]]],
    [2,2,6,0,[["rake",[[0,0],[2,0],[1,1],[2,2],[1,2],[0,1]]],["tri_wedge",[[2,0],[2,2],[1,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,6,0,[["rake",[[1,0],[3,0],[2,1],[3,2],[2,2],[1,1]]],["flag",[[0,2],[2,2],[1,1],[1,0],[0,0]]],["tri_wedge",[[3,0],[3,2],[2,1]]]]],
    [3,2,6,0,[["rake",[[1,0],[3,0],[2,1],[3,2],[2,2],[1,1]]],["sm_square",[[0,0],[1,0],[1,1],[0,1]]],["tri_wedge",[[3,0],[3,2],[2,1]]],["trap_right_s",[[0,1],[1,1],[2,2],[0,2]]]]],
    [2,2,6,0,[["hook_sharp",[[0,0],[2,0],[1,1],[2,1],[0,2]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_thin_right",[[2,2],[2,1],[0,2]]]]],
    [3,2,6,0,[["hook_sharp",[[0,0],[2,0],[1,1],[2,1],[0,2]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["tri_right_big",[[1,2],[3,2],[3,0]]],["tri_obtuse_s",[[0,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["hook_sharp",[[0,0],[2,0],[1,1],[2,1],[0,2]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]],["tri_thin_right",[[2,2],[2,1],[0,2]]]]],
    [2,2,6,0,[["skew_wing",[[0,0],[2,0],[1,1],[2,1],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,6,0,[["skew_wing",[[0,0],[2,0],[1,1],[2,1],[1,2]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_right_big",[[1,2],[3,2],[3,0]]]]],
    [3,2,6,0,[["skew_wing",[[0,0],[2,0],[1,1],[2,1],[1,2]]],["tri_obtuse_s",[[3,0],[2,0],[1,1]]],["hook_sharp",[[3,2],[1,2],[2,1],[1,1],[3,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [2,2,6,0,[["concave_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,1]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [3,2,6,0,[["concave_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,1]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [3,2,6,0,[["concave_hex",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,1]]],["trap_right_s",[[3,0],[2,0],[1,1],[3,1]]],["tri_thin_right",[[0,2],[0,1],[2,2]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [2,2,5,0,[["flag",[[0,0],[2,0],[1,1],[1,2],[0,2]]],["trap_right_s",[[1,2],[1,1],[2,0],[2,2]]]]],
    [2,2,5,0,[["flag",[[0,0],[2,0],[1,1],[1,2],[0,2]]],["tri_thin_right",[[2,2],[1,2],[2,0]]],["tri_obtuse_s",[[1,2],[1,1],[2,0]]]]],
    [3,2,5,0,[["flag",[[0,0],[2,0],[1,1],[1,2],[0,2]]],["chamfer_sq",[[3,2],[1,2],[1,1],[2,0],[3,0]]]]],
    [3,2,5,0,[["flag",[[0,0],[2,0],[1,1],[1,2],[0,2]]],["step_hex",[[1,2],[1,1],[2,0],[3,0],[3,1],[2,1]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [3,2,5,0,[["gem_pent",[[0,0],[1,0],[2,1],[1,2],[0,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,5,0,[["gem_pent",[[0,0],[1,0],[2,1],[1,2],[0,1]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [2,2,5,0,[["ray_quad",[[0,0],[1,0],[2,1],[1,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,5,0,[["ray_quad",[[0,0],[1,0],[2,1],[1,2]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [3,2,5,0,[["ray_quad",[[0,0],[1,0],[2,1],[1,2]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [2,2,5,0,[["kite_tall",[[0,0],[2,0],[2,1],[1,2]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,5,0,[["kite_tall",[[3,0],[3,2],[2,2],[1,1]]],["crown",[[2,0],[0,0],[0,2],[2,2],[1,1]]],["tri_obtuse_s",[[3,0],[2,0],[1,1]]]]],
    [3,2,5,0,[["kite_tall",[[3,0],[3,2],[2,2],[1,1]]],["tri_right_big",[[2,0],[0,0],[0,2]]],["tri_obtuse_s",[[3,0],[2,0],[1,1]]],["tri_wedge",[[2,2],[0,2],[1,1]]]]],
    [2,2,5,0,[["twin_wing",[[0,0],[1,1],[2,1],[1,2]]],["trap_right_s",[[2,1],[1,1],[0,0],[2,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,5,0,[["twin_wing",[[3,0],[2,1],[2,2],[1,1]]],["crown",[[2,0],[0,0],[0,2],[2,2],[1,1]]],["tri_obtuse_s",[[3,0],[2,0],[1,1]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]]]],
    [3,2,5,0,[["twin_wing",[[0,0],[1,1],[2,1],[1,2]]],["para_1",[[0,0],[1,0],[2,1],[1,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [2,2,5,0,[["claw",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,2]]],["sm_tri_right",[[2,1],[1,1],[2,0]]]]],
    [3,2,5,0,[["claw",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,2]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]]]],
    [3,2,5,0,[["claw",[[0,0],[2,0],[1,1],[2,1],[2,2],[0,2]]],["trap_right_s",[[3,0],[2,0],[1,1],[3,1]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [3,2,5,0,[["rocket",[[1,0],[0,1],[1,1],[1,2],[2,1]]],["sm_tri_right",[[0,0],[1,0],[0,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]]]],
    [3,2,5,0,[["rocket",[[1,0],[0,1],[1,1],[1,2],[2,1]]],["sm_tri_right",[[0,0],[1,0],[0,1]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["sm_square",[[0,1],[1,1],[1,2],[0,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [2,2,4,0,[["para_2",[[0,0],[1,0],[2,2],[1,2]]],["tri_thin_right",[[2,0],[1,0],[2,2]]],["tri_obtuse_s",[[0,0],[0,1],[1,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,4,0,[["para_2",[[0,0],[1,0],[2,2],[1,2]]],["trap_right",[[3,2],[2,2],[1,0],[3,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [3,2,4,0,[["para_2",[[0,0],[1,0],[2,2],[1,2]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_obtuse",[[1,0],[3,2],[2,2]]]]],
    [2,2,4,0,[["tri_obtuse",[[0,0],[2,2],[2,1]]],["tri_thin_right",[[2,0],[2,1],[0,0]]],["tri_right_big",[[0,0],[0,2],[2,2]]]]],
    [2,2,4,0,[["tri_obtuse",[[0,0],[2,2],[2,1]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_right_big",[[0,0],[0,2],[2,2]]]]],
    [3,2,4,0,[["tri_obtuse",[[2,0],[0,2],[1,2]]],["tri_right_big",[[2,0],[0,0],[0,2]]],["trap_right",[[3,0],[2,0],[1,2],[3,2]]]]],
    [3,2,4,0,[["tri_obtuse",[[2,0],[0,2],[1,2]]],["tri_right_big",[[2,0],[0,0],[0,2]]],["kite",[[1,2],[2,0],[3,0],[3,1]]],["tri_thin_right",[[3,2],[3,1],[1,2]]]]],
    [2,2,4,0,[["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["trap_right",[[2,2],[2,1],[0,0],[0,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]]]],
    [2,2,4,0,[["tri_obtuse_s",[[0,1],[1,1],[2,2]]],["sm_square",[[0,0],[1,0],[1,1],[0,1]]],["trap_right_s",[[1,0],[1,1],[2,2],[2,0]]],["tri_thin_right",[[0,2],[0,1],[2,2]]]]],
    [3,2,4,0,[["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["trap_right",[[2,2],[2,1],[0,0],[0,2]]],["trap_right_s",[[3,1],[2,1],[1,0],[3,0]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [3,2,4,0,[["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["trap_right",[[2,2],[2,1],[0,0],[0,2]]],["tri_wedge",[[1,0],[3,0],[2,1]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]]]],
    [2,2,4,0,[["tri_skew",[[0,0],[2,1],[1,2]]],["tri_thin_right",[[2,0],[2,1],[0,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [2,2,4,0,[["tri_skew",[[0,0],[2,1],[1,2]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,4,0,[["tri_skew",[[0,0],[2,1],[1,2]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [3,2,4,0,[["tri_skew",[[0,0],[2,1],[1,2]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [2,2,4,0,[["kite",[[0,0],[2,1],[2,2],[1,2]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]]]],
    [3,2,4,0,[["kite",[[1,0],[3,1],[3,2],[2,2]]],["trap_right",[[0,0],[1,0],[2,2],[0,2]]],["tri_thin_right",[[3,0],[3,1],[1,0]]]]],
    [2,2,4,0,[["dart",[[1,0],[2,2],[1,1],[0,2]]],["tri_thin_right",[[0,0],[1,0],[0,2]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_obtuse_s",[[2,2],[2,1],[1,0]]],["tri_wedge",[[2,2],[0,2],[1,1]]]]],
    [3,2,4,0,[["dart",[[1,0],[2,2],[1,1],[0,2]]],["tri_thin_right",[[0,0],[1,0],[0,2]]],["trap_right",[[3,2],[2,2],[1,0],[3,0]]],["tri_wedge",[[2,2],[0,2],[1,1]]]]],
    [3,2,4,0,[["dart",[[2,1],[0,2],[1,1],[0,0]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["crown",[[1,2],[3,2],[3,0],[1,0],[2,1]]],["tri_wedge",[[0,2],[0,0],[1,1]]],["tri_obtuse_s",[[0,2],[1,2],[2,1]]]]],
    [2,2,4,0,[["crown",[[0,0],[0,2],[2,2],[2,0],[1,1]]],["tri_wedge",[[0,0],[2,0],[1,1]]]]],
    [3,2,4,0,[["crown",[[2,0],[0,0],[0,2],[2,2],[1,1]]],["pent_house",[[1,1],[2,0],[3,0],[3,2],[2,2]]]]],
    [3,2,4,0,[["crown",[[0,0],[0,2],[2,2],[2,0],[1,1]]],["tri_wedge",[[0,0],[2,0],[1,1]]],["rect_2x1",[[3,0],[3,2],[2,2],[2,0]]]]],
    [2,2,4,0,[["chevron_quad",[[0,0],[2,1],[1,1],[1,2]]],["tri_obtuse_s",[[0,0],[1,0],[2,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [3,2,4,0,[["chevron_quad",[[1,0],[3,1],[2,1],[2,2]]],["trap_right",[[0,0],[1,0],[2,2],[0,2]]],["tri_thin_right",[[3,0],[3,1],[1,0]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [3,2,4,0,[["chevron_quad",[[1,0],[3,1],[2,1],[2,2]]],["tri_obtuse",[[2,2],[0,0],[1,0]]],["tri_thin_right",[[3,0],[3,1],[1,0]]],["tri_right_big",[[0,0],[0,2],[2,2]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [2,2,4,0,[["step_hex",[[0,0],[1,0],[2,1],[2,2],[1,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]]]],
    [2,2,4,0,[["step_hex",[[0,0],[1,0],[2,1],[2,2],[1,2],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["tri_thin_right",[[0,2],[1,2],[0,0]]],["tri_obtuse_s",[[1,2],[1,1],[0,0]]]]],
    [3,2,4,0,[["step_hex",[[0,0],[1,0],[2,1],[2,2],[1,2],[1,1]]],["trap_right_s",[[3,1],[2,1],[1,0],[3,0]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [3,2,4,0,[["step_hex",[[0,0],[1,0],[2,1],[2,2],[1,2],[1,1]]],["tri_wedge",[[1,0],[3,0],[2,1]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]]]],
    [2,2,3,0,[["tri_iso_big",[[1,0],[0,2],[2,2]]],["tri_thin_right",[[0,0],[1,0],[0,2]]],["tri_thin_right",[[2,0],[1,0],[2,2]]]]],
    [3,2,3,0,[["tri_iso_big",[[1,0],[0,2],[2,2]]],["tri_thin_right",[[0,0],[1,0],[0,2]]],["trap_right",[[3,2],[2,2],[1,0],[3,0]]]]],
    [2,2,3,0,[["trap_right",[[0,0],[1,0],[2,2],[0,2]]],["tri_thin_right",[[2,0],[1,0],[2,2]]]]],
    [3,2,3,0,[["trap_right",[[0,0],[1,0],[2,2],[0,2]]],["tri_thin_right",[[2,0],[1,0],[2,2]]],["rect_2x1",[[3,0],[3,2],[2,2],[2,0]]]]],
    [2,2,3,0,[["pent_house",[[1,0],[2,1],[2,2],[0,2],[0,1]]],["sm_tri_right",[[0,0],[1,0],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]]]],
    [3,2,3,0,[["pent_house",[[2,1],[1,2],[0,2],[0,0],[1,0]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [2,2,3,0,[["hex_bevel",[[0,0],[1,0],[2,1],[2,2],[1,2],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,3,0,[["hex_bevel",[[0,0],[1,0],[2,1],[2,2],[1,2],[0,1]]],["trap_right_s",[[3,1],[2,1],[1,0],[3,0]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [3,2,3,0,[["hex_bevel",[[0,0],[1,0],[2,1],[2,2],[1,2],[0,1]]],["tri_wedge",[[1,0],[3,0],[2,1]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,3,0,[["pent_l",[[0,0],[1,0],[1,1],[2,1],[2,2],[0,2]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]]]],
    [3,2,3,0,[["pent_l",[[0,0],[1,0],[1,1],[2,1],[2,2],[0,2]]],["rect_2x1",[[1,0],[3,0],[3,1],[1,1]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [2,2,3,0,[["chamfer_sq",[[0,0],[2,0],[2,1],[1,2],[0,2]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [3,2,3,0,[["chamfer_sq",[[0,0],[2,0],[2,1],[1,2],[0,2]]],["sm_square",[[2,0],[3,0],[3,1],[2,1]]],["trap_right_s",[[3,1],[2,1],[1,2],[3,2]]]]],
    [3,2,3,0,[["chamfer_sq",[[0,0],[2,0],[2,1],[1,2],[0,2]]],["trap_right_s",[[2,0],[2,1],[3,2],[3,0]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [4,2,2,0,[["diamond",[[2,0],[3,1],[2,2],[1,1]]],["tri_right_big",[[2,0],[0,0],[0,2]]],["tri_right_big",[[4,2],[4,0],[2,0]]],["tri_wedge",[[2,2],[0,2],[1,1]]],["tri_wedge",[[4,2],[2,2],[3,1]]]]],
    [4,2,2,0,[["diamond",[[2,0],[3,1],[2,2],[1,1]]],["tri_right_big",[[2,0],[0,0],[0,2]]],["para_1",[[2,0],[3,0],[4,1],[3,1]]],["sm_tri_right",[[4,0],[4,1],[3,0]]],["trap_right_s",[[4,1],[3,1],[2,2],[4,2]]],["tri_wedge",[[2,2],[0,2],[1,1]]]]],
    [2,2,2,0,[["tri_wedge",[[0,0],[2,0],[1,1]]],["para_1",[[1,2],[1,1],[0,0],[0,1]]],["trap_right_s",[[1,2],[1,1],[2,0],[2,2]]],["sm_tri_right",[[0,2],[0,1],[1,2]]]]],
    [2,2,2,0,[["tri_wedge",[[0,0],[2,0],[1,1]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["sm_tri_right",[[2,1],[1,1],[2,0]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [3,2,2,0,[["tri_wedge",[[0,0],[2,0],[1,1]]],["trap_right_s",[[3,0],[2,0],[1,1],[3,1]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["rect_2x1",[[1,1],[3,1],[3,2],[1,2]]]]],
    [3,2,2,0,[["tri_wedge",[[0,0],[2,0],[1,1]]],["para_1",[[3,0],[2,0],[1,1],[2,1]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["trap_right_s",[[2,2],[2,1],[3,0],[3,2]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [2,2,2,0,[["trap_right_s",[[0,0],[1,0],[2,1],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["rect_2x1",[[0,1],[2,1],[2,2],[0,2]]]]],
    [2,2,2,0,[["trap_right_s",[[0,1],[1,1],[2,2],[0,2]]],["tri_right_big",[[2,2],[2,0],[0,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]]]],
    [3,2,2,0,[["trap_right_s",[[1,0],[1,1],[0,2],[0,0]]],["square",[[1,0],[3,0],[3,2],[1,2]]],["sm_tri_right",[[1,2],[0,2],[1,1]]]]],
    [3,2,2,0,[["trap_right_s",[[2,0],[2,1],[1,2],[1,0]]],["rect_2x1",[[1,0],[1,2],[0,2],[0,0]]],["rect_2x1",[[3,0],[3,2],[2,2],[2,0]]],["sm_tri_right",[[2,2],[1,2],[2,1]]]]],
    [2,2,2,0,[["para_1",[[0,0],[1,0],[2,1],[1,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["sm_square",[[1,1],[2,1],[2,2],[1,2]]]]],
    [3,2,2,0,[["para_1",[[0,0],[1,0],[2,1],[1,1]]],["trap_right_s",[[3,1],[2,1],[1,0],[3,0]]],["trap_right_s",[[1,2],[1,1],[0,0],[0,2]]],["rect_2x1",[[1,1],[3,1],[3,2],[1,2]]]]],
    [2,2,1,0,[["square",[[0,0],[2,0],[2,2],[0,2]]]]],
    [3,2,1,0,[["square",[[0,0],[2,0],[2,2],[0,2]]],["rect_2x1",[[3,0],[3,2],[2,2],[2,0]]]]],
    [2,2,1,0,[["tri_right_big",[[0,0],[0,2],[2,2]]],["sm_tri_right",[[1,0],[1,1],[0,0]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [3,2,2,0,[["diamond",[[1,0],[2,1],[1,2],[0,1]]],["sm_tri_right",[[0,0],[1,0],[0,1]]],["tri_right_big",[[3,2],[3,0],[1,0]]],["sm_tri_right",[[0,2],[0,1],[1,2]]],["tri_wedge",[[3,2],[1,2],[2,1]]]]],
    [3,2,2,0,[["tri_right_big",[[0,0],[0,2],[2,2]]],["trap_right_s",[[2,1],[1,1],[0,0],[2,0]]],["rect_2x1",[[3,0],[3,2],[2,2],[2,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]]]],
    [3,2,2,0,[["tri_right_big",[[0,0],[0,2],[2,2]]],["para_1",[[0,0],[1,0],[2,1],[1,1]]],["trap_right_s",[[3,1],[2,1],[1,0],[3,0]]],["sm_tri_right",[[2,1],[2,2],[1,1]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [3,2,2,0,[["para_1",[[0,0],[1,0],[2,1],[1,1]]],["trap_right_s",[[3,1],[2,1],[1,0],[3,0]]],["sm_tri_right",[[0,1],[0,0],[1,1]]],["rect_2x1",[[0,1],[2,1],[2,2],[0,2]]],["sm_square",[[2,1],[3,1],[3,2],[2,2]]]]],
    [2,1,1,0,[["rect_2x1",[[0,0],[2,0],[2,1],[0,1]]]]],
    [2,1,2,1,[["tri_thin_right",[[0,0],[2,0],[0,1]]],["tri_thin_right",[[2,0],[2,1],[0,1]]]]],
    [2,1,2,0,[["trap_right_s",[[0,0],[1,0],[2,1],[0,1]]],["sm_tri_right",[[1,0],[2,0],[2,1]]]]],
    [2,1,2,0,[["para_1",[[0,0],[1,0],[2,1],[1,1]]],["sm_tri_right",[[0,0],[1,1],[0,1]]],["sm_tri_right",[[1,0],[2,0],[2,1]]]]],
    [1,1,1,0,[["sm_square",[[0,0],[1,0],[1,1],[0,1]]]]],
  ];

  const BAND_H = 4;
  const encodeBandEdge = (x1, y1, x2, y2) => {
    const p1 = (y1 << 4) | x1;
    const p2 = (y2 << 4) | x2;
    return p1 < p2 ? (p1 << 8) | p2 : (p2 << 8) | p1;
  };
  const encodeBandPt = (x, y) => (y << 4) | x;

  const POCKET_VARIANTS = [];
  const VARIANTS_BY_SHAPE = new Map();
  const VARIANTS_BY_SIZE = new Map();

  for (const [baseW, baseH, minLevel, hasInternalSameAdj, rawItems] of POCKET_TEMPLATES) {
    const seen = new Set();
    for (let f = 0; f < 2; f++) {
      for (let r = 0; r < 4; r++) {
        const items = rawItems.map(([shapeId, verts]) => ({
          shapeId,
          verts: transformVerts(verts, r, f === 1, baseW, baseH),
        }));
        const w = r % 2 === 1 ? baseH : baseW;
        const h = r % 2 === 1 ? baseW : baseH;
        const sig = items
          .map((it) => it.shapeId + ":" + it.verts.map((v) => v[0] + "," + v[1]).join(";"))
          .sort()
          .join("|");
        if (seen.has(sig)) continue;
        seen.add(sig);

        const countsMap = new Map();
        for (const it of items) {
          it.localEdges = [];
          for (let i = 0; i < it.verts.length; i++) {
            const [x1, y1] = it.verts[i];
            const [x2, y2] = it.verts[(i + 1) % it.verts.length];
            const dx = x2 - x1;
            const dy = y2 - y1;
            if (Math.abs(dx) % 2 === 0 && Math.abs(dy) % 2 === 0 && (dx !== 0 || dy !== 0)) {
              const mx = x1 + dx / 2;
              const my = y1 + dy / 2;
              it.localEdges.push([x1, y1, mx, my]);
              it.localEdges.push([mx, my, x2, y2]);
            } else {
              it.localEdges.push([x1, y1, x2, y2]);
            }
          }
          countsMap.set(it.shapeId, (countsMap.get(it.shapeId) || 0) + 1);
        }

        const variant = {
          w,
          h,
          minLevel,
          hasInternalSameAdj: hasInternalSameAdj === 1,
          items,
          counts: [...countsMap.entries()],
        };
        POCKET_VARIANTS.push(variant);

        const sizeKey = `${w}x${h}`;
        if (!VARIANTS_BY_SIZE.has(sizeKey)) VARIANTS_BY_SIZE.set(sizeKey, []);
        VARIANTS_BY_SIZE.get(sizeKey).push(variant);

        for (const [shapeId] of variant.counts) {
          if (!VARIANTS_BY_SHAPE.has(shapeId)) VARIANTS_BY_SHAPE.set(shapeId, []);
          VARIANTS_BY_SHAPE.get(shapeId).push(variant);
        }
      }
    }
  }

  function syncSpawnStats(unlockedIds) {
    const existingVals = Object.values(spawnStats);
    const existingAvg = existingVals.length
      ? existingVals.reduce((s, v) => s + v, 0) / existingVals.length
      : 0;
    for (const id of unlockedIds) {
      if (spawnStats[id] === undefined) {
        spawnStats[id] = Math.max(0, existingAvg - 1);
      }
    }
    let minVal = Infinity;
    for (const id of unlockedIds) {
      if (spawnStats[id] < minVal) minVal = spawnStats[id];
    }
    if (minVal > 0 && Number.isFinite(minVal)) {
      for (const id of unlockedIds) spawnStats[id] -= minVal;
    }
  }

  function spawnBlockBandAt(gyTop) {
    const H = BAND_H;
    const W = GRID_COLS_U;
    const occ = new Uint8Array(W * H);
    const vis = new Uint8Array(W * H);
    const stack = new Int32Array(W * H);

    const unlockedIds = SHAPES.filter((s) => s.unlockLevel <= level).map((s) => s.id);
    syncSpawnStats(unlockedIds);

    const boardCounts = {};
    for (const p of pieces) {
      boardCounts[p.shapeId] = (boardCounts[p.shapeId] || 0) + 1;
    }
    let boardSum = 0;
    for (const id of unlockedIds) boardSum += boardCounts[id] || 0;
    const avgBoard = boardSum / unlockedIds.length;

    // Collect boundary edges & vertices from existing pieces adjacent to this band [0..W, 0..H]
    const seamEdges = new Map();
    const seamVerts = new Map();
    for (const p of pieces) {
      const verts = p.verts;
      for (let i = 0; i < verts.length; i++) {
        const wx1 = p.gx + verts[i][0];
        const wy1 = p.gy + verts[i][1] - gyTop;
        const wx2 = p.gx + verts[(i + 1) % verts.length][0];
        const wy2 = p.gy + verts[(i + 1) % verts.length][1] - gyTop;
        if (wy1 >= 0 && wy1 <= H && wx1 >= 0 && wx1 <= W) {
          const pk = encodeBandPt(wx1, wy1);
          if (!seamVerts.has(pk)) seamVerts.set(pk, []);
          seamVerts.get(pk).push(p.shapeId);
        }
        if ((wy1 === 0 && wy2 === 0) || (wy1 === H && wy2 === H)) {
          const dx = wx2 - wx1;
          if (Math.abs(dx) === 2) {
            const mx = wx1 + dx / 2;
            const e1 = encodeBandEdge(wx1, wy1, mx, wy1);
            const e2 = encodeBandEdge(mx, wy1, wx2, wy2);
            seamEdges.set(e1, p.shapeId);
            seamEdges.set(e2, p.shapeId);
          } else if (Math.abs(dx) === 1) {
            seamEdges.set(encodeBandEdge(wx1, wy1, wx2, wy2), p.shapeId);
          }
        }
      }
    }

    const bandEdgeMap = new Map();
    const bandVertMap = new Map();
    const bandCounts = {};

    const isFree = (rx, ry, rw, rh) => {
      if (rx < 0 || ry < 0 || rx + rw > W || ry + rh > H) return false;
      for (let y = ry; y < ry + rh; y++) {
        const row = y * W;
        for (let x = rx; x < rx + rw; x++) {
          if (occ[row + x]) return false;
        }
      }
      return true;
    };

    const analyzeRemaining = (rx, ry, rw, rh) => {
      vis.fill(0);
      let odd = false;
      let thinCells = 0;
      const freeAt = (nx, ny) =>
        nx >= 0 &&
        ny >= 0 &&
        nx < W &&
        ny < H &&
        !occ[ny * W + nx] &&
        !(nx >= rx && nx < rx + rw && ny >= ry && ny < ry + rh);

      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (!freeAt(x, y)) continue;
          const in2x2 =
            (freeAt(x - 1, y - 1) && freeAt(x, y - 1) && freeAt(x - 1, y)) ||
            (freeAt(x + 1, y - 1) && freeAt(x, y - 1) && freeAt(x + 1, y)) ||
            (freeAt(x - 1, y + 1) && freeAt(x, y + 1) && freeAt(x - 1, y)) ||
            (freeAt(x + 1, y + 1) && freeAt(x, y + 1) && freeAt(x + 1, y));
          if (!in2x2) thinCells++;

          const startIdx = y * W + x;
          if (vis[startIdx]) continue;
          let cnt = 0;
          let sp = 0;
          stack[sp++] = startIdx;
          vis[startIdx] = 1;
          while (sp > 0) {
            const ci = stack[--sp];
            const cx = ci % W;
            const cy = (ci / W) | 0;
            cnt++;
            if (cx + 1 < W && freeAt(cx + 1, cy) && !vis[ci + 1]) {
              vis[ci + 1] = 1;
              stack[sp++] = ci + 1;
            }
            if (cx - 1 >= 0 && freeAt(cx - 1, cy) && !vis[ci - 1]) {
              vis[ci - 1] = 1;
              stack[sp++] = ci - 1;
            }
            if (cy + 1 < H && freeAt(cx, cy + 1) && !vis[ci + W]) {
              vis[ci + W] = 1;
              stack[sp++] = ci + W;
            }
            if (cy - 1 >= 0 && freeAt(cx, cy - 1) && !vis[ci - W]) {
              vis[ci - W] = 1;
              stack[sp++] = ci - W;
            }
          }
          if (cnt % 2 === 1) {
            odd = true;
            break;
          }
        }
        if (odd) break;
      }
      return odd ? -1 : thinCells;
    };

    const effectiveCount = (id) =>
      spawnStats[id] + 0.35 * ((boardCounts[id] || 0) - avgBoard);

    const getAvgEff = () => {
      let sum = 0;
      for (let i = 0; i < unlockedIds.length; i++) sum += effectiveCount(unlockedIds[i]);
      return sum / unlockedIds.length;
    };

    const scorePlacement = (v, fx, fy, targetId, avgEff, thinCells) => {
      let score = v.hasInternalSameAdj ? 3000 : 0;

      for (let ii = 0; ii < v.items.length; ii++) {
        const it = v.items[ii];
        for (let ei = 0; ei < it.localEdges.length; ei++) {
          const [x1, y1, x2, y2] = it.localEdges[ei];
          const ek = encodeBandEdge(fx + x1, fy + y1, fx + x2, fy + y2);
          const list = bandEdgeMap.get(ek);
          if (list) {
            for (let li = 0; li < list.length; li++) {
              if (list[li] === it.shapeId) score += 5000;
            }
          }
          if (seamEdges.get(ek) === it.shapeId) score += 5000;
        }
        for (let vi = 0; vi < it.verts.length; vi++) {
          const pk = encodeBandPt(fx + it.verts[vi][0], fy + it.verts[vi][1]);
          const vlist = bandVertMap.get(pk);
          if (vlist) {
            for (let li = 0; li < vlist.length; li++) {
              if (vlist[li] === it.shapeId) score += 35;
            }
          }
          const slist = seamVerts.get(pk);
          if (slist) {
            for (let li = 0; li < slist.length; li++) {
              if (slist[li] === it.shapeId) score += 35;
            }
          }
        }
      }

      for (let ci = 0; ci < v.counts.length; ci++) {
        const [id, cnt] = v.counts[ci];
        const cur = effectiveCount(id);
        const inBand = bandCounts[id] || 0;
        const weight = id === targetId ? 2.8 : 0.85;
        for (let k = 0; k < cnt; k++) {
          const excess = cur + k - avgEff;
          score += excess * weight * 45;
          if (excess > 0) score += excess * excess * 12;
          score += (inBand + k) * 55;
        }
      }

      const rectExcess = effectiveCount("rect_2x1") - avgEff;
      if (thinCells > 0 && rectExcess > -1) {
        score += thinCells * (45 + Math.max(0, rectExcess) * 15);
      }

      return score + Math.random() * 8;
    };

    const placeVariant = (v, fx, fy) => {
      for (let y = fy; y < fy + v.h; y++) {
        const row = y * W;
        for (let x = fx; x < fx + v.w; x++) occ[row + x] = 1;
      }
      for (const it of v.items) {
        addPiece(fx, gyTop + fy, it.shapeId, it.verts);
        spawnStats[it.shapeId] = (spawnStats[it.shapeId] || 0) + 1;
        boardCounts[it.shapeId] = (boardCounts[it.shapeId] || 0) + 1;
        bandCounts[it.shapeId] = (bandCounts[it.shapeId] || 0) + 1;

        for (const [x1, y1, x2, y2] of it.localEdges) {
          const ek = encodeBandEdge(fx + x1, fy + y1, fx + x2, fy + y2);
          if (!bandEdgeMap.has(ek)) bandEdgeMap.set(ek, []);
          bandEdgeMap.get(ek).push(it.shapeId);
        }
        for (const [vx, vy] of it.verts) {
          const pk = encodeBandPt(fx + vx, fy + vy);
          if (!bandVertMap.has(pk)) bandVertMap.set(pk, []);
          bandVertMap.get(pk).push(it.shapeId);
        }
      }
    };

    // Phase 1: Target-first balanced placement across 2x2, 3x2, and 4x2 pockets
    for (let step = 0; step < 12; step++) {
      const avgEff = getAvgEff();
      const remCache = new Map();
      const getRem = (fx, fy, w, h) => {
        const key = (w << 12) | (h << 8) | (fy << 4) | fx;
        const cached = remCache.get(key);
        if (cached !== undefined) return cached;
        let res = -1;
        if (isFree(fx, fy, w, h)) res = analyzeRemaining(fx, fy, w, h);
        remCache.set(key, res);
        return res;
      };

      const ranked = unlockedIds
        .map((id) => ({
          id,
          rank: effectiveCount(id) + (bandCounts[id] || 0) * 0.75 + Math.random() * 0.25,
        }))
        .sort((a, b) => a.rank - b.rank);

      let placedOne = false;
      for (let ri = 0; ri < ranked.length; ri++) {
        const targetId = ranked[ri].id;
        const cands = VARIANTS_BY_SHAPE.get(targetId) || [];
        let best = null;
        let bestScore = Infinity;

        for (let vi = 0; vi < cands.length; vi++) {
          const v = cands[vi];
          if (v.minLevel > level || v.w * v.h < 4) continue;
          for (let fy = 0; fy <= H - v.h; fy++) {
            for (let fx = 0; fx <= W - v.w; fx++) {
              const thinCells = getRem(fx, fy, v.w, v.h);
              if (thinCells < 0) continue;
              const sc = scorePlacement(v, fx, fy, targetId, avgEff, thinCells);
              if (sc < bestScore) {
                bestScore = sc;
                best = { v, fx, fy };
              }
            }
          }
        }

        if (best) {
          placeVariant(best.v, best.fx, best.fy);
          placedOne = true;
          break;
        }
      }
      if (!placedOne) break;
    }

    // Phase 2: Fill remaining cells cleanly with 2x2 / 2x1 / 1x2 pockets
    while (true) {
      let fx = -1;
      let fy = -1;
      for (let y = 0; y < H && fy === -1; y++) {
        for (let x = 0; x < W; x++) {
          if (!occ[y * W + x]) {
            fx = x;
            fy = y;
            break;
          }
        }
      }
      if (fy === -1) break;

      const avgEff = getAvgEff();
      let best = null;
      let bestScore = Infinity;
      for (const sk of ["2x2", "2x1", "1x2"]) {
        const list = VARIANTS_BY_SIZE.get(sk) || [];
        if (list.length === 0) continue;
        const sample = list[0];
        if (!isFree(fx, fy, sample.w, sample.h)) continue;
        const thinCells = analyzeRemaining(fx, fy, sample.w, sample.h);
        if (thinCells < 0) continue;
        for (let vi = 0; vi < list.length; vi++) {
          const v = list[vi];
          if (v.minLevel > level) continue;
          const sc = scorePlacement(v, fx, fy, null, avgEff, thinCells);
          if (sc < bestScore) {
            bestScore = sc;
            best = v;
          }
        }
      }
      if (!best) best = VARIANTS_BY_SIZE.get("1x1")[0];
      placeVariant(best, fx, fy);
    }
  }

  function ensureStagedFeed() {
    let minGy = 999;
    for (const p of pieces) {
      if (p.gy < minGy) minGy = p.gy;
    }
    if (pieces.length === 0 || minGy > -2) {
      const targetTop = pieces.length === 0 ? -4 : minGy - 4;
      spawnBlockBandAt(targetTop);
    }
  }

  // =========================================================================
  // 8. Floating HUD Sync
  // =========================================================================
  function syncHud() {
    scoreValEl.textContent = score.toLocaleString();
    bestValEl.textContent = bestScore.toLocaleString();
    levelValEl.textContent = String(level);

    comboPillEl.classList.toggle("hidden", combo < 2);
    comboValEl.textContent = `×${combo}`;
  }

  // =========================================================================
  // 9. Turn-Based Step-Down Logic
  // =========================================================================
  function stepBoardDownOneUnit() {
    ensureStagedFeed();

    let overflowed = false;
    for (const p of pieces) {
      p.prevGy = p.gy;
      p.gy += 1;
      if (isPieceActive(p) && getPieceMaxGy(p) > GRID_ROWS_U) {
        overflowed = true;
      }
    }

    stepAnimProgress = 0;
    sound.playStep();

    if (overflowed) {
      triggerGameOver();
      return;
    }

    const droppedOnEntry = detachDisconnectedPieces();
    if (droppedOnEntry.length > 0) {
      spawnDropEntities(droppedOnEntry);
    }

    ensureStagedFeed();
    updateDangerState();
  }

  function updateDangerState() {
    const inDanger = pieces.some(
      (p) => isPieceActive(p) && getPieceMaxGy(p) >= GRID_ROWS_U - 2
    );
    dangerBannerEl.classList.toggle("active", inDanger && gameState === "playing");
  }

  function startNewGame() {
    pieces = [];
    spawnStats = {};
    bossPatterns = null;
    lastBossLevel = 0;
    fallingDrops = [];
    particles = [];
    floatingTexts = [];
    shockwaves = [];
    score = 0;
    level = 1;
    clearedCount = 0;
    combo = 0;
    maxCombo = 1;
    stepAnimProgress = 1;

    resetPadStroke();
    renderBossCard();
    gameState = "playing";

    gameOverOverlayEl.classList.remove("active");

    spawnBlockBandAt(0);
    spawnBlockBandAt(-4);
    for (const p of pieces) p.prevGy = p.gy;

    syncHud();
    updateDangerState();
  }

  function triggerGameOver() {
    gameState = "gameover";
    dangerBannerEl.classList.remove("active");
    sound.playGameOver();

    const isNewBest = score > bestScore && score > 0;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("nine_best", String(bestScore));
    }

    newBestBadgeEl.classList.toggle("hidden", !isNewBest);
    finalScoreEl.textContent = score.toLocaleString();
    finalLevelEl.textContent = String(level);
    finalBestEl.textContent = bestScore.toLocaleString();

    gameOverOverlayEl.classList.add("active");
    syncHud();
  }

  // =========================================================================
  // 10. Shattering, Boss Pattern Hits, Orphan Drops & Scoring
  // =========================================================================
  function spawnBreakEffects(cx, cy, pointsText, shardCount = 14) {
    shockwaves.push({
      x: cx,
      y: cy,
      radius: 8,
      maxRadius: CELL_U * 1.9,
      color: "#ffffff",
      alpha: 0.9,
    });

    for (let i = 0; i < shardCount; i++) {
      const angle = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.4;
      const speed = 80 + Math.random() * 190;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3.5 + Math.random() * 5,
        color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#cbd5e1" : "#94a3b8",
        alpha: 1,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
      });
    }

    if (pointsText) {
      floatingTexts.push({
        x: cx,
        y: cy - 8,
        text: pointsText,
        color: "#f8fafc",
        alpha: 1,
        vy: -52,
      });
    }
  }

  function spawnDropEntities(detached) {
    for (const d of detached) {
      const shape = SHAPE_BY_ID.get(d.shapeId);
      const center = getPieceCenter(d);
      const worldVerts = d.verts.map(([vx, vy]) => [
        GRID_X + (d.gx + vx) * CELL_U - center.x,
        GRID_Y + (d.gy + vy) * CELL_U - center.y,
      ]);
      fallingDrops.push({
        x: center.x,
        y: center.y,
        vx: (Math.random() - 0.5) * 45,
        vy: 30 + Math.random() * 60,
        rot: 0,
        vRot: (Math.random() - 0.5) * 4,
        shapeId: d.shapeId,
        worldVerts,
      });
    }
  }

  function triggerPadMiss() {
    padCanvas.classList.remove("shake", "miss");
    void padCanvas.offsetWidth;
    padCanvas.classList.add("shake", "miss");
    setTimeout(() => padCanvas.classList.remove("miss"), 240);
  }

  function handleSubmittedPattern(shape) {
    if (gameState !== "playing") return;

    if (!shape) {
      combo = 0;
      triggerPadMiss();
      sound.playMiss();
      syncHud();
      return;
    }

    const targets = pieces.filter((p) => isPieceActive(p) && p.shapeId === shape.id);
    const bossMatch = bossPatterns
      ? bossPatterns.find((bp) => !bp.cleared && bp.shapeId === shape.id)
      : null;

    if (targets.length === 0 && !bossMatch) {
      combo = 0;
      triggerPadMiss();
      sound.playMiss();
      stepBoardDownOneUnit();
      syncHud();
      return;
    }

    combo += 1;
    if (combo > maxCombo) maxCombo = combo;
    const comboMult = 1 + (combo - 1) * 0.25;

    let totalEarned = 0;

    // 1. Non-physical Boss Pattern Check-off
    if (bossMatch) {
      bossMatch.cleared = true;
      const bossClearAll = bossPatterns.every((bp) => bp.cleared);
      if (bossClearAll) {
        const bonus = Math.round(2000 * comboMult);
        totalEarned += bonus;
        clearedCount += 4;
        spawnBreakEffects(BOARD_W / 2, BOARD_H * 0.35, `BOSS CLEAR +${bonus}`, 28);
        sound.playLevelUp();
        bossPatterns = null;
        renderBossCard();
      } else {
        const hitScore = Math.round(450 * comboMult);
        totalEarned += hitScore;
        clearedCount += 1;
        spawnBreakEffects(BOARD_W / 2, BOARD_H * 0.25, `BOSS +${hitScore}`, 16);
        sound.playBossHit();
        renderBossCard();
      }
    }

    // 2. Normal Board Pieces
    let brokenCount = 0;
    let damagedOnly = 0;
    const survivors = [];
    const brokenCenters = [];

    for (const p of pieces) {
      if (!isPieceActive(p) || p.shapeId !== shape.id) {
        survivors.push(p);
        continue;
      }

      p.hp -= 1;
      const center = getPieceCenter(p);
      if (p.hp <= 0) {
        brokenCount += 1;
        brokenCenters.push(center);
      } else {
        damagedOnly += 1;
        p.hitFlash = 1;
        survivors.push(p);
        floatingTexts.push({
          x: center.x,
          y: center.y - 10,
          text: "CRACK",
          color: "#38bdf8",
          alpha: 1,
          vy: -40,
        });
      }
    }

    pieces = survivors;

    const detached = brokenCount > 0 ? detachDisconnectedPieces() : [];
    const dropCount = detached.length;
    if (dropCount > 0) {
      spawnDropEntities(detached);
    }

    if (brokenCount > 0) {
      const breakScore = Math.round(90 * brokenCount * Math.min(brokenCount, 5) * comboMult);
      const dropScore = dropCount > 0 ? Math.round(160 * dropCount * comboMult) : 0;
      totalEarned += breakScore + dropScore;
      clearedCount += brokenCount + dropCount;

      brokenCenters.forEach((pt, idx) => {
        spawnBreakEffects(pt.x, pt.y, idx === 0 ? `+${breakScore}` : null);
      });

      if (!bossMatch) sound.playBreak(brokenCount, combo);

      if (dropCount > 0) {
        sound.playDropCascade(dropCount);
        const recent = fallingDrops.slice(-dropCount);
        const avgX = recent.reduce((s, d) => s + d.x, 0) / dropCount;
        const avgY = recent.reduce((s, d) => s + d.y, 0) / dropCount;
        floatingTexts.push({
          x: avgX,
          y: avgY,
          text: `DROP ×${dropCount} +${dropScore}`,
          color: "#38bdf8",
          alpha: 1.2,
          vy: -35,
          scale: 1.15,
        });
      }
    } else if (damagedOnly > 0) {
      sound.playArmorHit();
      totalEarned += 30 * damagedOnly;
    }

    score += totalEarned;

    // All Clear check
    let didAllClear = false;
    const activeRemaining = pieces.filter(isPieceActive).length;
    if (activeRemaining === 0) {
      didAllClear = true;
      score += 500;
      floatingTexts.push({
        x: BOARD_W / 2,
        y: BOARD_H * 0.42,
        text: "ALL CLEAR +500",
        color: "#facc15",
        alpha: 1.3,
        vy: -30,
        scale: 1.3,
      });
      pieces = [];
      spawnBlockBandAt(0);
      spawnBlockBandAt(-4);
      for (const p of pieces) p.prevGy = p.gy;
    }

    // Level progression across all 7 tiers
    let newLevel = 1;
    if (clearedCount >= 66) {
      newLevel = 7 + Math.floor((clearedCount - 66) / 14);
    } else if (clearedCount >= 52) {
      newLevel = 6;
    } else if (clearedCount >= 38) {
      newLevel = 5;
    } else if (clearedCount >= 26) {
      newLevel = 4;
    } else if (clearedCount >= 16) {
      newLevel = 3;
    } else if (clearedCount >= 7) {
      newLevel = 2;
    }

    if (newLevel > level) {
      level = newLevel;
      sound.playLevelUp();
      floatingTexts.push({
        x: BOARD_W / 2,
        y: BOARD_H * 0.34,
        text: `LEVEL ${level}`,
        color: "#38bdf8",
        alpha: 1.2,
        vy: -32,
        scale: 1.35,
      });

      if (!bossPatterns && level >= 3 && level % 2 === 1 && level > lastBossLevel) {
        spawnBossWave();
      }
    }

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("nine_best", String(bestScore));
    }

    if (!didAllClear) {
      stepBoardDownOneUnit();
    } else {
      updateDangerState();
    }
    syncHud();
  }

  // =========================================================================
  // 11. 3x3 Pattern Pad Input (Edge-Based Crossing Support)
  // =========================================================================
  function getPadCoords(evt) {
    const rect = padCanvas.getBoundingClientRect();
    const scaleX = PAD_SIZE / rect.width;
    const scaleY = PAD_SIZE / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY,
    };
  }

  function segmentHitParam(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) {
      return { t: 0, dist: Math.hypot(px - x1, py - y1) };
    }
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return {
      t,
      dist: Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)),
    };
  }

  function collectNodesAlongSegment(x1, y1, x2, y2, radius, excludeIndex = -1) {
    const hits = [];
    for (const node of padNodes) {
      if (node.index === excludeIndex) continue;
      const { t, dist } = segmentHitParam(node.x, node.y, x1, y1, x2, y2);
      if (dist <= radius) {
        hits.push({ index: node.index, t, dist });
      }
    }
    hits.sort((a, b) => a.t - b.t || a.dist - b.dist);
    return hits;
  }

  function canAppendNode(targetIdx) {
    if (activePath.length === 0) return true;
    const last = activePath[activePath.length - 1];
    if (targetIdx === last) return false;
    const mid = getIntermediateNode(last, targetIdx);
    if (mid !== null) {
      return !usedEdges.has(edgeKey(last, mid)) || !usedEdges.has(edgeKey(mid, targetIdx));
    }
    return !usedEdges.has(edgeKey(last, targetIdx));
  }

  function tryAddSegment(nextIdx) {
    const last = activePath[activePath.length - 1];
    if (nextIdx === last) return false;
    const ek = edgeKey(last, nextIdx);
    if (usedEdges.has(ek)) return false;
    usedEdges.add(ek);
    activePath.push(nextIdx);
    sound.playDot(activePath.length - 1);
    return true;
  }

  function appendNodeToPath(targetIdx) {
    if (activePath.length === 0) {
      activePath.push(targetIdx);
      sound.playDot(0);
      return true;
    }

    const last = activePath[activePath.length - 1];
    if (targetIdx === last) return false;

    const mid = getIntermediateNode(last, targetIdx);
    if (mid !== null) {
      const a = tryAddSegment(mid);
      const b = tryAddSegment(targetIdx);
      return a || b;
    }
    return tryAddSegment(targetIdx);
  }

  function evaluateLiveMatch() {
    if (activePath.length < 2) {
      liveMatchedShape = null;
    } else {
      const sig = buildEdgeSet(activePath);
      liveMatchedShape = SHAPE_BY_SIG.get(sig) || null;
    }

    padCanvas.classList.toggle("matched", Boolean(liveMatchedShape));
    updateBossHighlight(liveMatchedShape);
  }

  function resetPadStroke() {
    isDrawing = false;
    activePath = [];
    usedEdges = new Set();
    pointerPos = null;
    liveMatchedShape = null;
    evaluateLiveMatch();
  }

  padCanvas.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    padCanvas.setPointerCapture(e.pointerId);
    const pos = getPadCoords(e);
    isDrawing = true;
    activePath = [];
    usedEdges = new Set();
    pointerPos = pos;

    const hits = collectNodesAlongSegment(pos.x, pos.y, pos.x, pos.y, NODE_HIT_RADIUS);
    if (hits.length > 0) {
      appendNodeToPath(hits[0].index);
    }
    evaluateLiveMatch();
  });

  padCanvas.addEventListener("pointermove", (e) => {
    if (!isDrawing) return;
    const prevPos = pointerPos;
    const pos = getPadCoords(e);
    pointerPos = pos;

    let changed = false;
    if (activePath.length === 0) {
      const startHits = prevPos
        ? collectNodesAlongSegment(prevPos.x, prevPos.y, pos.x, pos.y, NODE_HIT_RADIUS)
        : collectNodesAlongSegment(pos.x, pos.y, pos.x, pos.y, NODE_HIT_RADIUS);
      if (startHits.length > 0) {
        changed = appendNodeToPath(startHits[0].index);
      }
    }

    // Connect any node touched by either the active moving line (lastNode -> pos)
    // or the pointer sweep (prevPos -> pos), ordered cleanly from lastNode
    for (let step = 0; step < 5 && activePath.length > 0; step++) {
      const lastNode = padNodes[activePath[activePath.length - 1]];
      const lineHits = collectNodesAlongSegment(
        lastNode.x,
        lastNode.y,
        pos.x,
        pos.y,
        LINE_TOUCH_RADIUS,
        lastNode.index
      );
      const pointerHits = prevPos
        ? collectNodesAlongSegment(
            prevPos.x,
            prevPos.y,
            pos.x,
            pos.y,
            NODE_HIT_RADIUS,
            lastNode.index
          )
        : [];

      // Merge line hits first (ordered along active line), then pointer sweep hits
      const candidates = [...lineHits, ...pointerHits];
      const next = candidates.find((h) => canAppendNode(h.index));
      if (!next) break;
      if (appendNodeToPath(next.index)) {
        changed = true;
      } else {
        break;
      }
    }

    if (changed) {
      evaluateLiveMatch();
    }
  });

  function finishStroke() {
    if (!isDrawing) return;
    const matched = liveMatchedShape;
    const hadStroke = activePath.length >= 2;
    resetPadStroke();

    if (gameState === "playing" && hadStroke) {
      handleSubmittedPattern(matched);
    }
  }

  padCanvas.addEventListener("pointerup", finishStroke);
  padCanvas.addEventListener("pointercancel", resetPadStroke);

  // =========================================================================
  // 12. Render Loop (Simple Flat Vector Design)
  // =========================================================================
  function drawPolygonOnBoard(ctx, vertsPx, shape, options = {}) {
    const {
      isTargeted = false,
      hp = 1,
      hitFlash = 0,
      alpha = 1,
      staged = false,
    } = options;

    ctx.save();
    ctx.globalAlpha = staged ? 0.24 : alpha;

    ctx.beginPath();
    vertsPx.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();

    if (hitFlash > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    } else if (isTargeted) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    } else {
      ctx.fillStyle = shape.fillFlat;
    }
    ctx.fill();

    ctx.lineWidth = isTargeted ? 2.8 : 1.75;
    ctx.strokeStyle = isTargeted ? "#38bdf8" : shape.color;
    ctx.lineJoin = "round";
    ctx.stroke();

    if (hp > 1 && !staged) {
      let cx = 0;
      let cy = 0;
      vertsPx.forEach(([px, py]) => {
        cx += px;
        cy += py;
      });
      cx /= vertsPx.length;
      cy /= vertsPx.length;

      ctx.beginPath();
      vertsPx.forEach(([px, py], i) => {
        const ix = cx + (px - cx) * 0.68;
        const iy = cy + (py - cy) * 0.68;
        if (i === 0) ctx.moveTo(ix, iy);
        else ctx.lineTo(ix, iy);
      });
      ctx.closePath();
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = isTargeted ? "#ffffff" : "rgba(232, 236, 242, 0.75)";
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (!staged) {
      for (const [px, py] of vertsPx) {
        ctx.beginPath();
        ctx.arc(px, py, isTargeted ? 3 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = isTargeted ? "#38bdf8" : "#e8ecf2";
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function renderBoard(dt) {
    boardCtx.clearRect(0, 0, BOARD_W, BOARD_H);

    // Architectural Flat Vector Grid & Dots
    boardCtx.save();
    boardCtx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    boardCtx.lineWidth = 1;
    for (let c = 0; c <= GRID_COLS_U; c++) {
      const x = GRID_X + c * CELL_U;
      boardCtx.beginPath();
      boardCtx.moveTo(x, GRID_Y);
      boardCtx.lineTo(x, DANGER_LINE_Y);
      boardCtx.stroke();
    }
    for (let r = 0; r <= GRID_ROWS_U; r++) {
      const y = GRID_Y + r * CELL_U;
      boardCtx.beginPath();
      boardCtx.moveTo(GRID_X, y);
      boardCtx.lineTo(GRID_X + GRID_COLS_U * CELL_U, y);
      boardCtx.stroke();
    }

    for (let r = 0; r <= GRID_ROWS_U; r++) {
      for (let c = 0; c <= GRID_COLS_U; c++) {
        const x = GRID_X + c * CELL_U;
        const y = GRID_Y + r * CELL_U;
        const isMajor = r % 2 === 0 && c % 2 === 0;
        boardCtx.beginPath();
        boardCtx.arc(x, y, isMajor ? 1.8 : 1.0, 0, Math.PI * 2);
        boardCtx.fillStyle = isMajor
          ? "rgba(255, 255, 255, 0.22)"
          : "rgba(255, 255, 255, 0.09)";
        boardCtx.fill();
      }
    }
    boardCtx.restore();

    // Flat Vector Danger Strip & Dashed Boundary
    boardCtx.fillStyle = "rgba(255, 69, 58, 0.06)";
    boardCtx.fillRect(GRID_X, DANGER_LINE_Y, GRID_COLS_U * CELL_U, BOARD_H - DANGER_LINE_Y);

    boardCtx.save();
    boardCtx.setLineDash([6, 5]);
    boardCtx.strokeStyle = "#ff453a";
    boardCtx.lineWidth = 1.5;
    boardCtx.beginPath();
    boardCtx.moveTo(GRID_X, DANGER_LINE_Y);
    boardCtx.lineTo(GRID_X + GRID_COLS_U * CELL_U, DANGER_LINE_Y);
    boardCtx.stroke();
    boardCtx.restore();

    const ease = 1 - Math.pow(1 - stepAnimProgress, 3);

    // 1) Incoming ceiling preview zone
    boardCtx.save();
    boardCtx.beginPath();
    boardCtx.rect(0, 12, BOARD_W, GRID_Y - 12);
    boardCtx.clip();
    for (const p of pieces) {
      const shape = SHAPE_BY_ID.get(p.shapeId);
      if (!shape) continue;
      const drawGy = p.prevGy + (p.gy - p.prevGy) * ease;
      const vertsPx = p.verts.map(([vx, vy]) => [
        GRID_X + (p.gx + vx) * CELL_U,
        GRID_Y + (drawGy + vy) * CELL_U,
      ]);
      drawPolygonOnBoard(boardCtx, vertsPx, shape, { staged: true });
    }
    boardCtx.restore();

    // 2) Active playfield zone
    boardCtx.save();
    boardCtx.beginPath();
    boardCtx.rect(0, GRID_Y, BOARD_W, BOARD_H - GRID_Y);
    boardCtx.clip();
    for (const p of pieces) {
      if (!isPieceActive(p)) continue;
      const shape = SHAPE_BY_ID.get(p.shapeId);
      if (!shape) continue;

      if (p.hitFlash > 0) {
        p.hitFlash = Math.max(0, p.hitFlash - dt * 4.5);
      }

      const drawGy = p.prevGy + (p.gy - p.prevGy) * ease;
      const vertsPx = p.verts.map(([vx, vy]) => [
        GRID_X + (p.gx + vx) * CELL_U,
        GRID_Y + (drawGy + vy) * CELL_U,
      ]);
      const isTargeted = liveMatchedShape && liveMatchedShape.id === shape.id;

      drawPolygonOnBoard(boardCtx, vertsPx, shape, {
        isTargeted,
        hp: p.hp,
        hitFlash: p.hitFlash,
      });
    }
    boardCtx.restore();

    // Top ceiling anchor line
    boardCtx.fillStyle = "rgba(14, 16, 20, 0.72)";
    boardCtx.fillRect(0, 0, BOARD_W, 12);

    boardCtx.strokeStyle = "rgba(232, 236, 242, 0.42)";
    boardCtx.lineWidth = 2;
    boardCtx.beginPath();
    boardCtx.moveTo(GRID_X, GRID_Y);
    boardCtx.lineTo(GRID_X + GRID_COLS_U * CELL_U, GRID_Y);
    boardCtx.stroke();

    // Falling drops
    for (let i = fallingDrops.length - 1; i >= 0; i--) {
      const d = fallingDrops[i];
      d.vy += 1250 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vRot * dt;

      if (d.y > BOARD_H + 60) {
        fallingDrops.splice(i, 1);
        continue;
      }

      const shape = SHAPE_BY_ID.get(d.shapeId);
      if (!shape) continue;
      const fade = d.y > DANGER_LINE_Y ? Math.max(0, 1 - (d.y - DANGER_LINE_Y) / 80) : 1;

      boardCtx.save();
      boardCtx.translate(d.x, d.y);
      boardCtx.rotate(d.rot);
      drawPolygonOnBoard(boardCtx, d.worldVerts, shape, { alpha: fade });
      boardCtx.restore();
    }

    // Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += dt * 240;
      sw.alpha -= dt * 2.4;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      boardCtx.save();
      boardCtx.globalAlpha = sw.alpha;
      boardCtx.beginPath();
      boardCtx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      boardCtx.strokeStyle = "#38bdf8";
      boardCtx.lineWidth = 2;
      boardCtx.stroke();
      boardCtx.restore();
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.rot += pt.vRot * dt;
      pt.alpha -= dt * 1.9;
      if (pt.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      boardCtx.save();
      boardCtx.globalAlpha = pt.alpha;
      boardCtx.translate(pt.x, pt.y);
      boardCtx.rotate(pt.rot);
      boardCtx.fillStyle = pt.color;
      boardCtx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
      boardCtx.restore();
    }

    // Floating Texts (Crisp Geometric Typography, No Blurry Shadow)
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= dt * 1.1;
      if (ft.alpha <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      boardCtx.save();
      boardCtx.globalAlpha = Math.min(1, ft.alpha);
      boardCtx.font = `700 ${Math.round(14 * (ft.scale || 1))}px Inter, Pretendard, sans-serif`;
      boardCtx.textAlign = "center";
      boardCtx.fillStyle = ft.color;
      boardCtx.fillText(ft.text, ft.x, ft.y);
      boardCtx.restore();
    }
  }

  function renderPad() {
    padCtx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);
    const activeColor = liveMatchedShape ? "#38bdf8" : "#e8ecf2";

    if (activePath.length > 0) {
      padCtx.save();
      padCtx.beginPath();
      activePath.forEach((nodeIdx, i) => {
        const n = padNodes[nodeIdx];
        if (i === 0) padCtx.moveTo(n.x, n.y);
        else padCtx.lineTo(n.x, n.y);
      });
      if (isDrawing && pointerPos) {
        padCtx.lineTo(pointerPos.x, pointerPos.y);
      }
      padCtx.strokeStyle = activeColor;
      padCtx.lineWidth = 6;
      padCtx.lineCap = "round";
      padCtx.lineJoin = "round";
      padCtx.stroke();
      padCtx.restore();
    }

    const visitedSet = new Set(activePath);
    for (const node of padNodes) {
      const isVisited = visitedSet.has(node.index);

      padCtx.beginPath();
      padCtx.arc(node.x, node.y, LINE_TOUCH_RADIUS, 0, Math.PI * 2);
      padCtx.strokeStyle = isVisited
        ? (liveMatchedShape ? "rgba(56, 189, 248, 0.35)" : "rgba(232, 236, 242, 0.22)")
        : "rgba(255, 255, 255, 0.08)";
      padCtx.lineWidth = 1;
      padCtx.stroke();

      padCtx.beginPath();
      padCtx.arc(node.x, node.y, isVisited ? 11.5 : 9, 0, Math.PI * 2);
      padCtx.fillStyle = isVisited ? activeColor : "#14171d";
      padCtx.strokeStyle = isVisited ? activeColor : "#64748b";
      padCtx.lineWidth = 2;
      padCtx.fill();
      padCtx.stroke();

      if (isVisited) {
        padCtx.beginPath();
        padCtx.arc(node.x, node.y, 3.8, 0, Math.PI * 2);
        padCtx.fillStyle = "#14171d";
        padCtx.fill();
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (gameState === "playing" && stepAnimProgress < 1) {
      stepAnimProgress = Math.min(1, stepAnimProgress + dt / 0.18);
    }

    renderBoard(dt);
    renderPad();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 13. UI Event Bindings
  // =========================================================================
  document.getElementById("restartBtn").addEventListener("click", startNewGame);
  hudPillEl.addEventListener("click", () => {
    hudPillEl.classList.toggle("expanded");
  });

  startNewGame();
  requestAnimationFrame(loop);
})();
