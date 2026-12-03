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

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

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

  // Origami / Craft Paper Themes & 14-Color 색종이 Palette
  const THEMES = {
    dark: {
      shapeStroke: "#f4efe6",
      shapeFill: "#2a2724",
      glyphBgDot: "rgba(244, 239, 230, 0.22)",
      accent: "#64a8de",
      amber: "#edc453",
      red: "#e8685d",
      targetBorder: "#fffaf0",
      targetWash: "rgba(255, 252, 245, 0.24)",
      pieceShadow: "rgba(0, 0, 0, 0.38)",
      targetShadow: "rgba(0, 0, 0, 0.54)",
      gridLine: "rgba(244, 239, 230, 0.05)",
      gridDotMajor: "rgba(244, 239, 230, 0.22)",
      gridDotMinor: "rgba(244, 239, 230, 0.09)",
      dangerFill: "rgba(232, 104, 93, 0.08)",
      ceilingMask: "rgba(30, 28, 26, 0.78)",
      ceilingLine: "rgba(244, 239, 230, 0.4)",
      paperBack: "#efe8da",
      padRingIdle: "rgba(244, 239, 230, 0.09)",
      padRingVisited: "rgba(244, 239, 230, 0.24)",
      padNodeIdleFill: "#1e1c1a",
      padNodeIdleStroke: "#7a7168",
      labelBg: "rgba(30, 28, 26, 0.94)",
      labelInk: "#f4efe6",
      labelInkBorder: "rgba(244, 239, 230, 0.28)",
      labelShadow: "rgba(0, 0, 0, 0.38)",
    },
    light: {
      shapeStroke: "#2b2520",
      shapeFill: "#efe9dc",
      glyphBgDot: "rgba(43, 37, 32, 0.18)",
      accent: "#2e6b9e",
      amber: "#c28818",
      red: "#d64840",
      targetBorder: "#1f1a16",
      targetWash: "rgba(255, 255, 255, 0.3)",
      pieceShadow: "rgba(58, 44, 28, 0.16)",
      targetShadow: "rgba(58, 44, 28, 0.28)",
      gridLine: "rgba(82, 70, 56, 0.07)",
      gridDotMajor: "rgba(82, 70, 56, 0.24)",
      gridDotMinor: "rgba(82, 70, 56, 0.09)",
      dangerFill: "rgba(214, 72, 64, 0.08)",
      ceilingMask: "rgba(250, 246, 238, 0.84)",
      ceilingLine: "rgba(68, 56, 44, 0.42)",
      paperBack: "#fbf8f2",
      padRingIdle: "rgba(68, 56, 44, 0.1)",
      padRingVisited: "rgba(43, 37, 32, 0.22)",
      padNodeIdleFill: "#faf6ee",
      padNodeIdleStroke: "#9e9283",
      labelBg: "rgba(250, 246, 238, 0.96)",
      labelInk: "#2b2520",
      labelInkBorder: "rgba(68, 56, 44, 0.24)",
      labelShadow: "rgba(68, 54, 38, 0.16)",
    },
  };

  // Curated matte origami paper colors (same shapeId always gets the same color)
  const PAPER_PALETTE = [
    { fill: "#e8685d", stroke: "#a33a32", light: "#f49890", ink: "#fffaf3" }, // Coral Red
    { fill: "#64a8de", stroke: "#2e6b9e", light: "#98c8ee", ink: "#1b2836" }, // Cerulean Sky
    { fill: "#edc453", stroke: "#a6811e", light: "#f6dd92", ink: "#2d230c" }, // Marigold Yellow
    { fill: "#76bd78", stroke: "#3c7c3e", light: "#a4d8a6", ink: "#182b19" }, // Leaf Green
    { fill: "#a482cf", stroke: "#664691", light: "#c4ade3", ink: "#fffaf3" }, // Lavender
    { fill: "#ee9654", stroke: "#a85a20", light: "#f5b889", ink: "#2d1a0b" }, // Tangerine
    { fill: "#58bdb2", stroke: "#267c73", light: "#8fd6ce", ink: "#142926" }, // Mint Teal
    { fill: "#e57fa1", stroke: "#9e4160", light: "#f0acc3", ink: "#2d141d" }, // Rose Pink
    { fill: "#6c7fd1", stroke: "#384894", light: "#9aa8e3", ink: "#fffaf3" }, // Cobalt
    { fill: "#a5bf5b", stroke: "#657d24", light: "#c4d68c", ink: "#232b0e" }, // Olive Lime
    { fill: "#d47c62", stroke: "#8f442e", light: "#e5a795", ink: "#fffaf3" }, // Terracotta
    { fill: "#d6b587", stroke: "#8f7147", light: "#e6d0b0", ink: "#2d2418" }, // Kraft Sand
    { fill: "#4daec2", stroke: "#206e7f", light: "#85cbd9", ink: "#13292e" }, // Turquoise
    { fill: "#c46fa8", stroke: "#803768", light: "#da9ec6", ink: "#fffaf3" }, // Plum Berry
  ];

  function createPaperGrainCanvas(isDark) {
    const size = 160;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    const img = ctx.createImageData(size, size);
    const data = img.data;
    let seed = isDark ? 9137 : 4271;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < data.length; i += 4) {
      const n = rand();
      if (isDark) {
        if (n > 0.65) {
          data[i] = 255;
          data[i + 1] = 248;
          data[i + 2] = 236;
          data[i + 3] = Math.floor((n - 0.65) * 28);
        } else if (n < 0.28) {
          data[i] = 0;
          data[i + 1] = 0;
          data[i + 2] = 0;
          data[i + 3] = Math.floor((0.28 - n) * 44);
        }
      } else {
        if (n > 0.62) {
          data[i] = 255;
          data[i + 1] = 253;
          data[i + 2] = 247;
          data[i + 3] = Math.floor((n - 0.62) * 34);
        } else if (n < 0.35) {
          data[i] = 112;
          data[i + 1] = 92;
          data[i + 2] = 68;
          data[i + 3] = Math.floor((0.35 - n) * 32);
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    ctx.lineCap = "round";
    for (let i = 0; i < 96; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 3 + rand() * 7;
      const ang = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(ang + 0.45) * len * 0.5,
        y + Math.sin(ang + 0.45) * len * 0.5,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len
      );
      ctx.lineWidth = 0.6 + rand() * 0.55;
      if (isDark) {
        ctx.strokeStyle = rand() > 0.45 ? "rgba(255, 248, 236, 0.04)" : "rgba(0, 0, 0, 0.08)";
      } else {
        ctx.strokeStyle = rand() > 0.35 ? "rgba(118, 96, 70, 0.055)" : "rgba(255, 255, 255, 0.1)";
      }
      ctx.stroke();
    }

    return c;
  }

  const PAPER_GRAIN = {
    dark: createPaperGrainCanvas(true),
    light: createPaperGrainCanvas(false),
  };

  // Neutral subtle grain overlay for inside colored-paper cutouts
  const PIECE_GRAIN_CANVAS = createPaperGrainCanvas(false);

  let currentTheme = localStorage.getItem("nine_theme") === "light" ? "light" : "dark";
  const getTheme = () => THEMES[currentTheme];

  const MONO_COLOR = THEMES.dark.shapeStroke;
  const MONO_FILL_FLAT = THEMES.dark.shapeFill;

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

    // --- Lv.6–7: Complex Single Simple Polygons ---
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
  ].map((s, idx) => {
    const paper = PAPER_PALETTE[idx % PAPER_PALETTE.length];
    const polyVerts = s.path.slice(0, -1).map(ptOf);
    return {
      ...s,
      verts: polyVerts,
      paper,
      color: paper.stroke,
      fillFlat: paper.fill,
      variants: getCongruentSignatures(s.path),
    };
  });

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
    const theme = getTheme();
    const {
      lineWidth = 2.4,
      dotRadius = 1.9,
      alpha = 1,
      strokeColor = theme.shapeStroke,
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
      ctx.fillStyle = theme.glyphBgDot;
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
  const GRID_Y = 38;
  const DANGER_LINE_Y = GRID_Y; // 38 (Top overflow boundary)
  const FLOOR_LINE_Y = GRID_Y + GRID_ROWS_U * CELL_U; // 514 (Bottom floor)

  const boardCanvas = document.getElementById("boardCanvas");
  const boardCtx = boardCanvas.getContext("2d");
  const padCanvas = document.getElementById("padCanvas");
  const padCtx = padCanvas.getContext("2d");

  const settingsBtnEl = document.getElementById("settingsBtn");
  const settingsOverlayEl = document.getElementById("settingsOverlay");
  const scoreValEl = document.getElementById("scoreVal");
  const hudBestBadgeEl = document.getElementById("hudBestBadge");
  const levelValEl = document.getElementById("levelVal");
  const comboValEl = document.getElementById("comboVal");
  const comboPillEl = document.getElementById("comboPill");
  const dangerBannerEl = document.getElementById("dangerBanner");

  const gameOverOverlayEl = document.getElementById("gameOverOverlay");
  const newBestBadgeEl = document.getElementById("newBestBadge");

  const finalScoreEl = document.getElementById("finalScore");
  const finalLevelEl = document.getElementById("finalLevel");
  const finalBestEl = document.getElementById("finalBest");

  const sound = new SoundEngine();

  let gameState = "idle"; // idle | playing | paused | gameover
  let nextPieceId = 1;
  // Each piece stores its own transformed `verts` (relative to gx, gy)
  let pieces = []; // { id, gx, gy, prevGy, shapeId, verts }
  let spawnStats = {}; // Smoothed per-shape spawn counter for uniform distribution

  let fallingDrops = [];
  let pendingShatters = []; // { piece, fromGy, toGy, age, delay }
  let pendingStepTimer = 0;
  let stepAnimDuration = 0.18;
  let nextFeedGyTop = 18;
  let particles = [];
  let centerLabel = null; // { text, tone, age, duration }
  let shockwaves = [];
  let hitStopTimer = 0;

  function showCenterLabel(text, tone = "ink", duration = 1.05) {
    centerLabel = { text, tone, age: 0, duration };
  }

  function triggerHitStop(duration = 0.055) {
    hitStopTimer = Math.max(hitStopTimer, duration);
  }

  const PAPER_GRAIN_URLS = {
    dark: `url("${PAPER_GRAIN.dark.toDataURL()}")`,
    light: `url("${PAPER_GRAIN.light.toDataURL()}")`,
  };
  let boardPaperPattern = null;
  let padPaperPattern = null;
  let piecePaperPattern = null;

  function refreshCanvasPatterns() {
    const grain = PAPER_GRAIN[currentTheme];
    boardPaperPattern = boardCtx.createPattern(grain, "repeat");
    padPaperPattern = padCtx.createPattern(grain, "repeat");
    piecePaperPattern = boardCtx.createPattern(PIECE_GRAIN_CANVAS, "repeat");
  }

  function applyTheme(themeName) {
    currentTheme = themeName === "light" ? "light" : "dark";
    if (currentTheme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    document.documentElement.style.setProperty("--paper-grain-url", PAPER_GRAIN_URLS[currentTheme]);
    localStorage.setItem("nine_theme", currentTheme);
    refreshCanvasPatterns();
  }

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
  // 5. Gravity Collapse & Polygonal Gap-Shatter Physics
  // =========================================================================
  const GEOM_CACHE = new Map();

  function getPieceGeomCache(verts) {
    const key = verts.map(([x, y]) => `${x},${y}`).join(";");
    let cached = GEOM_CACHE.get(key);
    if (cached) return cached;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of verts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    const localCells = [];
    for (let cy = Math.floor(minY); cy < Math.ceil(maxY); cy++) {
      for (let cx = Math.floor(minX); cx < Math.ceil(maxX); cx++) {
        let mask = 0;
        for (let bi = 0; bi < 32; bi++) {
          if (pointInPoly(cx + REGION_PTS[bi][0], cy + REGION_PTS[bi][1], verts)) {
            mask |= 1 << bi;
          }
        }
        if (mask !== 0) localCells.push({ dx: cx, dy: cy, mask: mask | 0 });
      }
    }

    const downSamples = [];
    for (let i = 0; i < verts.length; i++) {
      const [x1, y1] = verts[i];
      const [x2, y2] = verts[(i + 1) % verts.length];
      const dx = x2 - x1;
      const dy = y2 - y1;
      if (Math.abs(dx) < 1e-6) continue;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      if (pointInPoly(mx, my - 0.02, verts) && !pointInPoly(mx, my + 0.02, verts)) {
        const horizLen = Math.abs(dx);
        const count = Math.max(2, Math.round(horizLen * 4));
        const w = horizLen / count;
        const isFlat = Math.abs(dy) < 1e-6;
        for (let s = 0; s < count; s++) {
          const t = (s + 0.5) / count;
          downSamples.push({
            lx: x1 + dx * t,
            ly: y1 + dy * t + 0.02,
            w,
            isFlat,
          });
        }
      }
    }

    cached = {
      localCells,
      downSamples,
      bw: maxX - minX,
      bh: maxY - minY,
      minLx: minX,
      maxLx: maxX,
      centerLx: (minX + maxX) / 2,
    };
    GEOM_CACHE.set(key, cached);
    return cached;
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
    return getPieceMinGy(piece) < GRID_ROWS_U;
  }

  function getPieceCenter(piece, gyOverride = null, gxOverride = null) {
    const gx = gxOverride !== null ? gxOverride : piece.gx;
    const gy = gyOverride !== null ? gyOverride : piece.gy;
    let sx = 0;
    let sy = 0;
    for (const [vx, vy] of piece.verts) {
      sx += gx + vx;
      sy += gy + vy;
    }
    const n = piece.verts.length;
    return {
      x: GRID_X + (sx / n) * CELL_U,
      y: GRID_Y + (sy / n) * CELL_U,
    };
  }

  function isWorldPointSupported(wx, wy, allPieces, selfId) {
    if (wy >= GRID_ROWS_U) return true;
    for (const q of allPieces) {
      if (q.id === selfId) continue;
      if (wx < q.gx || wx > q.gx + 2.01 || wy < q.gy || wy > q.gy + 2.01) continue;
      if (pointInPoly(wx - q.gx, wy - q.gy, q.verts)) {
        return true;
      }
    }
    return false;
  }

  function analyzePieceSupport(piece, allPieces) {
    const geom = getPieceGeomCache(piece.verts);
    let total = 0;
    let supTotal = 0;
    let flatSup = 0;
    let leftSup = 0;
    let rightSup = 0;
    let leftGap = 0;
    let rightGap = 0;
    let slopeLeft = 0;
    let slopeRight = 0;

    const verts = piece.verts;
    for (let i = 0; i < verts.length; i++) {
      const [x1, y1] = verts[i];
      const [x2, y2] = verts[(i + 1) % verts.length];
      const dx = x2 - x1;
      const dy = y2 - y1;
      if (Math.abs(dx) < 1e-6 || Math.abs(dy) < 1e-6) continue;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      if (pointInPoly(mx, my - 0.02, verts) && !pointInPoly(mx, my + 0.02, verts)) {
        if ((dy / dx) > 0) slopeRight += Math.abs(dx);
        else slopeLeft += Math.abs(dx);
      }
    }

    for (const s of geom.downSamples) {
      total += s.w;
      const wx = piece.gx + s.lx;
      const wy = piece.gy + s.ly;
      const isLeft = s.lx < geom.centerLx - 1e-6;
      const isRight = s.lx > geom.centerLx + 1e-6;
      if (isWorldPointSupported(wx, wy, allPieces, piece.id)) {
        supTotal += s.w;
        if (s.isFlat) flatSup += s.w;
        if (isLeft) leftSup += s.w;
        else if (isRight) rightSup += s.w;
      } else {
        if (isLeft) leftGap += s.w;
        else if (isRight) rightGap += s.w;
      }
    }

    const supRatio = total > 0 ? supTotal / total : 0;
    const flatRatio = total > 0 ? flatSup / total : 0;
    const gapRatio = 1 - supRatio;
    const cradled = leftSup > 1e-6 && rightSup > 1e-6;

    return {
      gapRatio,
      supRatio,
      flatRatio,
      hasFlatSupport: flatSup > 1e-6,
      cradled,
      leftGap,
      rightGap,
      slopeLeft,
      slopeRight,
    };
  }

  function canPlacePieceOffset(piece, dx, dy, occ, allPieces) {
    const geom = getPieceGeomCache(piece.verts);
    if (piece.gx + geom.minLx + dx < 0 || piece.gx + geom.maxLx + dx > GRID_COLS_U) {
      return false;
    }
    for (const c of geom.localCells) {
      const nx = piece.gx + c.dx + dx;
      const ny = piece.gy + c.dy + dy;
      if (ny >= GRID_ROWS_U || nx < 0 || nx >= GRID_COLS_U) return false;
      if (ny >= 0 && (occ[ny * GRID_COLS_U + nx] & c.mask) !== 0) return false;
    }
    if (dx !== 0) {
      const hx = piece.gx + dx * 0.5;
      const hy = piece.gy + dy * 0.5;
      for (const q of allPieces) {
        if (q.id === piece.id) continue;
        if (Math.abs(q.gx - hx) > 2.5 || Math.abs(q.gy - hy) > 2.5) continue;
        for (const c of geom.localCells) {
          for (let bi = 0; bi < 32; bi += 2) {
            const wx = hx + c.dx + REGION_PTS[bi][0];
            const wy = hy + c.dy + REGION_PTS[bi][1];
            if (pointInPoly(wx - hx, wy - hy, piece.verts) && pointInPoly(wx - q.gx, wy - q.gy, q.verts)) {
              return false;
            }
          }
        }
      }
    }
    return true;
  }

  const gravityOcc = new Int32Array(GRID_COLS_U * GRID_ROWS_U);

  function resolveGravityCollapse() {
    const anchoredFloor = [];
    let boardPieces = [];
    const prePosMap = new Map();

    for (const p of pieces) {
      prePosMap.set(p.id, { gx: p.gx, gy: p.gy });
      if (getPieceMaxGy(p) > GRID_ROWS_U) {
        anchoredFloor.push(p);
      } else {
        boardPieces.push(p);
      }
    }

    const shatters = [];
    let rounds = 0;

    while (rounds++ < 24) {
      let anyChange = false;

      // Iteratively drop or slope-slide unsupported pieces downward (bottom-to-top)
      let settled = true;
      while (settled) {
        settled = false;
        gravityOcc.fill(0);

        const allPieces = [...boardPieces, ...anchoredFloor];
        for (const p of allPieces) {
          const { localCells } = getPieceGeomCache(p.verts);
          for (const c of localCells) {
            const cy = p.gy + c.dy;
            const cx = p.gx + c.dx;
            if (cy >= 0 && cy < GRID_ROWS_U && cx >= 0 && cx < GRID_COLS_U) {
              gravityOcc[cy * GRID_COLS_U + cx] |= c.mask;
            }
          }
        }

        boardPieces.sort((a, b) => getPieceMaxGy(b) - getPieceMaxGy(a));

        for (const p of boardPieces) {
          const { localCells } = getPieceGeomCache(p.verts);
          for (const c of localCells) {
            const cy = p.gy + c.dy;
            const cx = p.gx + c.dx;
            if (cy >= 0 && cy < GRID_ROWS_U && cx >= 0 && cx < GRID_COLS_U) {
              gravityOcc[cy * GRID_COLS_U + cx] ^= c.mask;
            }
          }

          if (canPlacePieceOffset(p, 0, 1, gravityOcc, allPieces)) {
            p.gy += 1;
            settled = true;
            anyChange = true;
          } else {
            const sup = analyzePieceSupport(p, allPieces);
            const canTrySlide =
              !sup.cradled &&
              (sup.flatRatio < 0.35 ||
                sup.gapRatio > 0.65 ||
                (!sup.hasFlatSupport && (sup.slopeLeft > 0 || sup.slopeRight > 0)));

            if (canTrySlide) {
              const leftScore = sup.leftGap + sup.slopeLeft * 0.5;
              const rightScore = sup.rightGap + sup.slopeRight * 0.5;
              const dirs = leftScore >= rightScore ? [-1, 1] : [1, -1];
              for (const dx of dirs) {
                if (canPlacePieceOffset(p, dx, 1, gravityOcc, allPieces)) {
                  p.gx += dx;
                  p.gy += 1;
                  settled = true;
                  anyChange = true;
                  break;
                }
              }
            }
          }

          for (const c of localCells) {
            const cy = p.gy + c.dy;
            const cx = p.gx + c.dx;
            if (cy >= 0 && cy < GRID_ROWS_U && cx >= 0 && cx < GRID_COLS_U) {
              gravityOcc[cy * GRID_COLS_U + cx] |= c.mask;
            }
          }
        }
      }

      // Preserve pieces with a flat supporting base (>= 24%) or cradled support; shatter only unsupported/tipping ones
      const allPieces = [...boardPieces, ...anchoredFloor];
      const toBreak = new Set();
      for (const p of boardPieces) {
        const sup = analyzePieceSupport(p, allPieces);
        if (sup.gapRatio <= 1e-6) continue;
        if ((sup.hasFlatSupport && sup.supRatio >= 0.24) || sup.cradled) continue;
        toBreak.add(p.id);
      }

      if (toBreak.size > 0) {
        const nextBoard = [];
        for (const p of boardPieces) {
          if (toBreak.has(p.id)) {
            const start = prePosMap.get(p.id);
            shatters.push({
              piece: p,
              fromGx: start.gx,
              fromGy: start.gy,
              toGx: p.gx,
              toGy: p.gy,
            });
          } else {
            nextBoard.push(p);
          }
        }
        boardPieces = nextBoard;
        anyChange = true;
      }

      if (!anyChange) break;
    }

    let landedCount = 0;
    for (const p of boardPieces) {
      const start = prePosMap.get(p.id);
      if (p.gx !== start.gx || p.gy !== start.gy) {
        p.prevGx = start.gx;
        p.prevGy = start.gy;
        landedCount += 1;
      } else {
        p.prevGx = p.gx;
        p.prevGy = p.gy;
      }
    }

    pieces = [...anchoredFloor, ...boardPieces];
    return { landedCount, shatters };
  }

  // =========================================================================
  // 6. Organic Mixed-Scale Mosaic Tiler (Supports Rotated/Flipped Pockets!)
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

  function addPiece(gx, gy, shapeId, verts, prevOffset = 0) {
    pieces.push({
      id: nextPieceId++,
      gx,
      gy,
      prevGx: gx,
      prevGy: gy + prevOffset,
      shapeId,
      verts,
    });
  }

  // Uniform Exact Subcell Mosaic Tiler (32-region exact cell partition)
  // All edges across the 74 shapes have |dx|,|dy| in {0,1,2} with gcd<=1 except
  // diagonals/knight moves, partitioning each 1x1 grid cell into 32 regions.
  const BAND_H = 4;
  const REGION_PTS = [
    [0.1775, 0.2428], [0.3, 0.0667], [0.7, 0.0667], [0.8225, 0.2428],
    [0.0667, 0.3], [0.2461, 0.178], [0.5, 0.15], [0.7539, 0.178],
    [0.9333, 0.3], [0.411, 0.2612], [0.589, 0.2612], [0.5, 0.3602],
    [0.2612, 0.4111], [0.3611, 0.4986], [0.6389, 0.4986], [0.7389, 0.4111],
    [0.15, 0.5], [0.85, 0.5], [0.0667, 0.7], [0.5, 0.638],
    [0.9333, 0.7], [0.2612, 0.589], [0.7389, 0.589], [0.178, 0.7539],
    [0.822, 0.7539], [0.2428, 0.8225], [0.411, 0.7389], [0.589, 0.7389],
    [0.7572, 0.8225], [0.5, 0.85], [0.3, 0.9333], [0.7, 0.9333],
  ];

  function pointInPoly(px, py, verts) {
    let inside = false;
    for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
      const [xi, yi] = verts[i];
      const [xj, yj] = verts[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  const BAND_EDGE_ID_MAP = new Map();
  function getBandEdgeId(x1, y1, x2, y2) {
    const ax = Math.round(x1 * 2);
    const ay = Math.round(y1 * 2);
    const bx = Math.round(x2 * 2);
    const by = Math.round(y2 * 2);
    const p1 = (ay << 6) | ax;
    const p2 = (by << 6) | bx;
    const k = p1 < p2 ? (p1 << 12) | p2 : (p2 << 12) | p1;
    let id = BAND_EDGE_ID_MAP.get(k);
    if (id === undefined) {
      id = BAND_EDGE_ID_MAP.size;
      BAND_EDGE_ID_MAP.set(k, id);
    }
    return id;
  }

  const SHAPE_INDEX = new Map(SHAPES.map((s, idx) => [s.id, idx]));
  const SHAPE_ORIENTATIONS = [];

  for (let sIdx = 0; sIdx < SHAPES.length; sIdx++) {
    const s = SHAPES[sIdx];
    const xs = s.verts.map((v) => v[0]);
    const ys = s.verts.map((v) => v[1]);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const normVerts = s.verts.map(([x, y]) => [x - minX, y - minY]);
    const bw = Math.max(...normVerts.map((v) => v[0]));
    const bh = Math.max(...normVerts.map((v) => v[1]));
    const seen = new Set();

    for (let f = 0; f < 2; f++) {
      for (let r = 0; r < 4; r++) {
        const tv = transformVerts(normVerts, r, f === 1, bw, bh);
        const txs = tv.map((v) => v[0]);
        const tys = tv.map((v) => v[1]);
        const tminX = Math.min(...txs);
        const tminY = Math.min(...tys);
        const shifted = tv.map(([x, y]) => [x - tminX, y - tminY]);
        const w = Math.max(...shifted.map((v) => v[0]));
        const h = Math.max(...shifted.map((v) => v[1]));

        const es = [];
        for (let i = 0; i < shifted.length; i++) {
          const [x1, y1] = shifted[i];
          const [x2, y2] = shifted[(i + 1) % shifted.length];
          const a = `${x1},${y1}`;
          const b = `${x2},${y2}`;
          es.push(a < b ? `${a}-${b}` : `${b}-${a}`);
        }
        const sig = es.sort().join("|");
        if (seen.has(sig)) continue;
        seen.add(sig);

        const cells = [];
        for (let cy = 0; cy < h; cy++) {
          for (let cx = 0; cx < w; cx++) {
            let mask = 0;
            for (let bi = 0; bi < 32; bi++) {
              if (pointInPoly(cx + REGION_PTS[bi][0], cy + REGION_PTS[bi][1], shifted)) {
                mask |= 1 << bi;
              }
            }
            if (mask !== 0) cells.push({ dx: cx, dy: cy, mask: mask | 0 });
          }
        }

        const localEdges = [];
        for (let i = 0; i < shifted.length; i++) {
          const [x1, y1] = shifted[i];
          const [x2, y2] = shifted[(i + 1) % shifted.length];
          const x1_2 = Math.round(x1 * 2);
          const y1_2 = Math.round(y1 * 2);
          const x2_2 = Math.round(x2 * 2);
          const y2_2 = Math.round(y2 * 2);
          const dx2 = x2_2 - x1_2;
          const dy2 = y2_2 - y1_2;
          const g = gcd(dx2, dy2);
          for (let k = 0; k < g; k++) {
            localEdges.push([
              (x1_2 + (dx2 / g) * k) / 2,
              (y1_2 + (dy2 / g) * k) / 2,
              (x1_2 + (dx2 / g) * (k + 1)) / 2,
              (y1_2 + (dy2 / g) * (k + 1)) / 2,
            ]);
          }
        }

        const edgeIdsByPos = [];
        for (let fy = 0; fy <= BAND_H - h; fy++) {
          for (let fx = 0; fx <= GRID_COLS_U - w; fx++) {
            const arr = new Int16Array(localEdges.length);
            for (let ei = 0; ei < localEdges.length; ei++) {
              const [x1, y1, x2, y2] = localEdges[ei];
              arr[ei] = getBandEdgeId(fx + x1, fy + y1, fx + x2, fy + y2);
            }
            edgeIdsByPos.push(arr);
          }
        }

        SHAPE_ORIENTATIONS.push({
          shapeId: s.id,
          shapeIdx: sIdx,
          unlockLevel: s.unlockLevel,
          w,
          h,
          strideX: GRID_COLS_U - w + 1,
          verts: shifted,
          cells,
          localEdges,
          edgeIdsByPos,
        });
      }
    }
  }

  const TOTAL_BAND_EDGE_IDS = BAND_EDGE_ID_MAP.size;
  const COVER_BY_BIT = Array.from({ length: 32 }, () => []);
  for (const orient of SHAPE_ORIENTATIONS) {
    for (const c of orient.cells) {
      for (let bit = 0; bit < 32; bit++) {
        if ((c.mask >>> bit) & 1) {
          COVER_BY_BIT[bit].push({ orient, anchorDx: c.dx, anchorDy: c.dy, anchorMask: c.mask });
        }
      }
    }
  }

  const tilerOcc = new Int32Array(GRID_COLS_U * BAND_H);
  const tilerEdgeOwner = new Int16Array(TOTAL_BAND_EDGE_IDS);
  const tilerSeamEdgeOwner = new Int16Array(TOTAL_BAND_EDGE_IDS);
  const tilerShapeCount = new Float64Array(SHAPES.length);
  const tilerShapeLimit = new Float64Array(SHAPES.length);
  const tilerStatBias = new Float64Array(SHAPES.length);
  const tilerBoardBias = new Float64Array(SHAPES.length);
  const SM_SQUARE_IDX = SHAPE_INDEX.get("sm_square");
  const SM_TRI_IDX = SHAPE_INDEX.get("sm_tri_right");
  const TRI_THIN_IDX = SHAPE_INDEX.get("tri_thin_right");
  const TRI_BIG_IDX = SHAPE_INDEX.get("tri_right_big");

  function getBandVarietyCap(lv) {
    if (lv <= 1) return 5;
    if (lv === 2) return 6;
    if (lv === 3) return 7;
    if (lv === 4) return 8;
    if (lv <= 6) return 9;
    return 10;
  }

  function selectBandPool(unlockedIds, cap, forceBothFillers = false) {
    if (unlockedIds.length <= cap) {
      return new Set(unlockedIds.map((id) => SHAPE_INDEX.get(id)));
    }
    const selected = new Set();
    selected.add(SM_SQUARE_IDX);
    if (forceBothFillers || Math.random() < 0.5) {
      selected.add(SM_TRI_IDX);
    }

    const rest = unlockedIds
      .map((id) => SHAPE_INDEX.get(id))
      .filter((idx) => !selected.has(idx))
      .map((idx) => {
        const s = SHAPES[idx];
        const newBoost = s.unlockLevel === level ? -0.6 : 0;
        return {
          idx,
          priority: (spawnStats[s.id] || 0) + newBoost + Math.random() * 0.75,
        };
      })
      .sort((a, b) => a.priority - b.priority);

    for (let i = 0; i < rest.length && selected.size < cap; i++) {
      selected.add(rest[i].idx);
    }
    return selected;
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

  function trySolveBand(activePool, bandCap, allowAdj, maxNodes, allowSelfIdxSet) {
    const W = GRID_COLS_U;
    const H = BAND_H;
    tilerOcc.fill(0);
    tilerEdgeOwner.set(tilerSeamEdgeOwner);

    let minPoolStat = Infinity;
    for (const idx of activePool) {
      const v = spawnStats[SHAPES[idx].id] || 0;
      if (v < minPoolStat) minPoolStat = v;
    }

    for (let i = 0; i < SHAPES.length; i++) {
      if (activePool.has(i)) {
        tilerShapeCount[i] = 0;
        tilerShapeLimit[i] = bandCap;
        tilerStatBias[i] = ((spawnStats[SHAPES[i].id] || 0) - minPoolStat) * 0.25;
      } else {
        tilerShapeCount[i] = 0;
        tilerShapeLimit[i] = -1;
        tilerStatBias[i] = 0;
      }
    }

    const activeCover = new Array(32);
    for (let bit = 0; bit < 32; bit++) {
      const src = COVER_BY_BIT[bit];
      const dst = [];
      for (let i = 0; i < src.length; i++) {
        const c = src[i];
        if (activePool.has(c.orient.shapeIdx)) {
          dst.push(c);
        }
      }
      activeCover[bit] = dst;
    }

    const placed = [];

    function canPlace(orient, fx, fy) {
      if (fx < 0 || fy < 0 || fx + orient.w > W || fy + orient.h > H) return false;
      const sIdx = orient.shapeIdx;
      if (tilerShapeCount[sIdx] >= tilerShapeLimit[sIdx]) return false;
      const cells = orient.cells;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if ((tilerOcc[(fy + c.dy) * W + (fx + c.dx)] & c.mask) !== 0) return false;
      }
      if (!allowAdj && !(allowSelfIdxSet && allowSelfIdxSet.has(sIdx))) {
        const eids = orient.edgeIdsByPos[fy * orient.strideX + fx];
        for (let i = 0; i < eids.length; i++) {
          if (tilerEdgeOwner[eids[i]] === sIdx) return false;
        }
      }
      return true;
    }

    function findNextTarget() {
      let bestTarget = null;
      let bestCount = Infinity;
      for (let cx = 0; cx < W; cx++) {
        for (let cy = 0; cy < H; cy++) {
          const m = tilerOcc[cy * W + cx];
          if (m === 0 || m === -1) continue;
          let rem = (~m) >>> 0;
          let unionCover = 0;
          while (rem !== 0) {
            const lsb = rem & -rem;
            const bit = 31 - Math.clz32(lsb);
            rem ^= lsb;
            if ((unionCover >>> bit) & 1) continue;
            const raw = activeCover[bit];
            let cnt = 0;
            for (let k = 0; k < raw.length; k++) {
              const c = raw[k];
              if (canPlace(c.orient, cx - c.anchorDx, cy - c.anchorDy)) {
                cnt++;
                unionCover |= c.anchorMask;
                if (cnt >= bestCount) break;
              }
            }
            if (cnt === 0) return -1;
            if (cnt < bestCount) {
              bestCount = cnt;
              bestTarget = (cx << 12) | (cy << 6) | bit;
              if (cnt === 1) return bestTarget;
            }
          }
        }
      }
      if (bestTarget !== null) return bestTarget;

      for (let cx = 0; cx < W; cx++) {
        for (let cy = 0; cy < H; cy++) {
          if (tilerOcc[cy * W + cx] === 0) return (cx << 12) | (cy << 6);
        }
      }
      return -2;
    }

    let nodes = 0;
    function dfs() {
      if (++nodes > maxNodes) return false;
      const target = findNextTarget();
      if (target === -2) return true;
      if (target === -1) return false;

      const cx = target >> 12;
      const cy = (target >> 6) & 63;
      const bit = target & 63;
      const rawCands = activeCover[bit];
      const valid = [];
      for (let i = 0; i < rawCands.length; i++) {
        const cand = rawCands[i];
        const fx = cx - cand.anchorDx;
        const fy = cy - cand.anchorDy;
        if (!canPlace(cand.orient, fx, fy)) continue;
        const sIdx = cand.orient.shapeIdx;
        const score =
          tilerShapeCount[sIdx] * 1.4 +
          tilerStatBias[sIdx] +
          tilerBoardBias[sIdx] +
          Math.random() * 0.45;
        valid.push({ orient: cand.orient, fx, fy, score });
      }
      valid.sort((a, b) => a.score - b.score);

      for (let i = 0; i < valid.length; i++) {
        const { orient, fx, fy } = valid[i];
        const sIdx = orient.shapeIdx;
        const cells = orient.cells;
        for (let j = 0; j < cells.length; j++) {
          const c = cells[j];
          tilerOcc[(fy + c.dy) * W + (fx + c.dx)] |= c.mask;
        }
        const eids = orient.edgeIdsByPos[fy * orient.strideX + fx];
        const prevOwners = new Int16Array(eids.length);
        for (let j = 0; j < eids.length; j++) {
          const eid = eids[j];
          prevOwners[j] = tilerEdgeOwner[eid];
          if (prevOwners[j] === -1) tilerEdgeOwner[eid] = sIdx;
        }
        tilerShapeCount[sIdx]++;
        placed.push({ orient, fx, fy });

        if (dfs()) return true;

        placed.pop();
        tilerShapeCount[sIdx]--;
        for (let j = 0; j < eids.length; j++) {
          tilerEdgeOwner[eids[j]] = prevOwners[j];
        }
        for (let j = 0; j < cells.length; j++) {
          const c = cells[j];
          tilerOcc[(fy + c.dy) * W + (fx + c.dx)] ^= c.mask;
        }
      }
      return false;
    }

    const ok = dfs();
    let cost = 0;
    if (ok) {
      const avgBand = placed.length / Math.max(1, activePool.size);
      for (const idx of activePool) {
        const d = tilerShapeCount[idx] - avgBand;
        cost += d * d;
      }
    }
    return { ok, placed, cost };
  }

  function spawnBlockBandAt(gyTop) {
    const H = BAND_H;
    const W = GRID_COLS_U;

    const unlockedIds = SHAPES.filter((s) => s.unlockLevel <= level).map((s) => s.id);
    syncSpawnStats(unlockedIds);

    const boardCounts = {};
    for (const p of pieces) {
      boardCounts[p.shapeId] = (boardCounts[p.shapeId] || 0) + 1;
    }
    let boardSum = 0;
    for (const id of unlockedIds) boardSum += boardCounts[id] || 0;
    const avgBoard = boardSum / unlockedIds.length;
    tilerBoardBias.fill(0);
    for (const id of unlockedIds) {
      tilerBoardBias[SHAPE_INDEX.get(id)] = 0.25 * ((boardCounts[id] || 0) - avgBoard);
    }

    // Collect boundary edges from existing pieces adjacent to this band [0..W, 0..H]
    tilerSeamEdgeOwner.fill(-1);
    for (const p of pieces) {
      const sIdx = SHAPE_INDEX.get(p.shapeId);
      const verts = p.verts;
      for (let i = 0; i < verts.length; i++) {
        const wx1 = p.gx + verts[i][0];
        const wy1 = p.gy + verts[i][1] - gyTop;
        const wx2 = p.gx + verts[(i + 1) % verts.length][0];
        const wy2 = p.gy + verts[(i + 1) % verts.length][1] - gyTop;
        if (
          ((wy1 === 0 && wy2 === 0) || (wy1 === H && wy2 === H)) &&
          wx1 >= 0 && wx1 <= W && wx2 >= 0 && wx2 <= W
        ) {
          const x1_2 = Math.round(wx1 * 2);
          const x2_2 = Math.round(wx2 * 2);
          const dx2 = x2_2 - x1_2;
          const g = Math.abs(dx2) || 1;
          const sx = dx2 / g;
          for (let k = 0; k < g; k++) {
            const eid = getBandEdgeId((x1_2 + sx * k) / 2, wy1, (x1_2 + sx * (k + 1)) / 2, wy2);
            tilerSeamEdgeOwner[eid] = sIdx;
          }
        }
      }
    }

    const cap = getBandVarietyCap(level);
    const activePool = selectBandPool(unlockedIds, cap, false);
    const allowSelf = new Set([TRI_BIG_IDX, TRI_THIN_IDX]);
    const baseCap = Math.max(3, Math.ceil(28 / Math.max(1, activePool.size)));

    const schedule = [
      [baseCap, false, 200, 2],
      [baseCap + 1, false, 300, 1],
      [baseCap + 3, false, 450, 1],
      [99, false, 700, 1],
      [99, true, 2500, 1],
    ];

    let best = null;
    for (const [bandCap, adj, budget, tries] of schedule) {
      for (let t = 0; t < tries; t++) {
        const res = trySolveBand(activePool, bandCap, adj, budget, allowSelf);
        if (res.ok && (!best || res.cost < best.cost)) {
          best = res;
        }
      }
      if (best) break;
    }
    if (!best) {
      const safePool = selectBandPool(unlockedIds, cap, true);
      safePool.add(SM_SQUARE_IDX);
      safePool.add(SM_TRI_IDX);
      best = trySolveBand(safePool, 99, true, 10000, allowSelf);
    }

    if (best && best.ok) {
      for (const p of best.placed) {
        addPiece(p.fx, gyTop + p.fy, p.orient.shapeId, p.orient.verts, 0);
        spawnStats[p.orient.shapeId] = (spawnStats[p.orient.shapeId] || 0) + 1;
      }
    }
  }

  function ensureStagedFeed() {
    while (nextFeedGyTop <= GRID_ROWS_U + 2) {
      spawnBlockBandAt(nextFeedGyTop);
      nextFeedGyTop += BAND_H;
    }
  }

  // =========================================================================
  // 8. Floating HUD Sync
  // =========================================================================
  function syncHud() {
    scoreValEl.textContent = score.toLocaleString();
    hudBestBadgeEl.classList.toggle("hidden", !(score > 0 && score >= bestScore));
    levelValEl.textContent = String(level);

    comboPillEl.classList.toggle("hidden", combo < 2);
    comboValEl.textContent = `×${combo}`;
  }

  // =========================================================================
  // 9. Turn-Based Step-Up Logic (Bottom-Supported Stack)
  // =========================================================================
  function stepBoardUpOneUnit() {
    ensureStagedFeed();

    let overflowed = false;
    for (const p of pieces) {
      p.prevGx = p.gx;
      p.prevGy = p.gy;
      p.gy -= 1;
      if (isPieceActive(p) && getPieceMinGy(p) < 0) {
        overflowed = true;
      }
    }
    nextFeedGyTop -= 1;

    stepAnimProgress = 0;
    stepAnimDuration = 0.18;
    sound.playStep();

    if (overflowed) {
      triggerGameOver();
      return;
    }

    ensureStagedFeed();

    // Prevent soft-lock if all active pieces were cleared on step-up
    let guard = 0;
    while (!pieces.some(isPieceActive) && guard++ < BAND_H) {
      for (const p of pieces) {
        p.gy -= 1;
        p.prevGy = p.gy;
      }
      nextFeedGyTop -= 1;
      ensureStagedFeed();
    }

    updateDangerState();
  }

  function updateDangerState() {
    const inDanger = pieces.some(
      (p) => isPieceActive(p) && getPieceMinGy(p) <= 2
    );
    dangerBannerEl.classList.toggle("active", inDanger && gameState === "playing");
  }

  function startNewGame() {
    pieces = [];
    spawnStats = {};
    fallingDrops = [];
    pendingShatters = [];
    pendingStepTimer = 0;
    particles = [];
    centerLabel = null;
    shockwaves = [];
    hitStopTimer = 0;
    score = 0;
    level = 1;
    clearedCount = 0;
    combo = 0;
    maxCombo = 1;
    stepAnimProgress = 1;
    stepAnimDuration = 0.18;

    resetPadStroke();
    gameState = "playing";

    gameOverOverlayEl.classList.remove("active");

    spawnBlockBandAt(10);
    spawnBlockBandAt(6);
    spawnBlockBandAt(14);
    nextFeedGyTop = 18;
    for (const p of pieces) {
      p.prevGx = p.gx;
      p.prevGy = p.gy;
    }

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
  // 10. Shattering, Orphan Drops & Scoring
  // =========================================================================
  function spawnBreakEffects(cx, cy, paper = null, shardCount = 14) {
    const theme = getTheme();
    const waveColor = paper ? paper.stroke : theme.accent;
    shockwaves.push({
      x: cx,
      y: cy,
      radius: 8,
      maxRadius: CELL_U * 1.9,
      color: waveColor,
      alpha: 0.9,
    });

    const scrapColors = paper
      ? [paper.fill, paper.light, theme.paperBack]
      : [theme.accent, theme.amber, theme.paperBack];

    for (let i = 0; i < shardCount; i++) {
      const angle = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.45;
      const speed = 75 + Math.random() * 185;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 4.5 + Math.random() * 5.5,
        color: scrapColors[i % 3],
        stroke: paper ? paper.stroke : null,
        kind: i % 2, // 0: torn paper triangle, 1: confetti strip
        alpha: 1,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 11,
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

  function flushPendingActions() {
    if (pendingShatters.length > 0) {
      let playedSound = false;
      const count = pendingShatters.length;
      for (const sh of pendingShatters) {
        const shape = SHAPE_BY_ID.get(sh.piece.shapeId);
        const center = getPieceCenter(sh.piece, sh.toGy, sh.toGx);
        spawnBreakEffects(center.x, center.y, shape ? shape.paper : null);
        if (!playedSound) {
          sound.playDropCascade(count);
          playedSound = true;
        }
      }
      pendingShatters = [];
    }
    if (pendingStepTimer > 0) {
      pendingStepTimer = 0;
      stepBoardUpOneUnit();
    }
  }

  function handleSubmittedPattern(shape) {
    flushPendingActions();
    if (gameState !== "playing") return;

    if (!shape) {
      combo = 0;
      triggerPadMiss();
      sound.playMiss();
      syncHud();
      return;
    }

    const targets = pieces.filter((p) => isPieceActive(p) && p.shapeId === shape.id);

    if (targets.length === 0) {
      combo = 0;
      triggerPadMiss();
      sound.playMiss();
      stepBoardUpOneUnit();
      syncHud();
      return;
    }

    combo += 1;
    if (combo > maxCombo) maxCombo = combo;
    const comboMult = 1 + (combo - 1) * 0.25;

    let totalEarned = 0;

    // Board Pieces
    let brokenCount = 0;
    const survivors = [];
    const brokenCenters = [];

    for (const p of pieces) {
      if (!isPieceActive(p) || p.shapeId !== shape.id) {
        survivors.push(p);
        continue;
      }

      brokenCount += 1;
      brokenCenters.push(getPieceCenter(p));
    }

    pieces = survivors;

    const collapseRes = brokenCount > 0 ? resolveGravityCollapse() : { landedCount: 0, shatters: [] };
    const collapseCount = collapseRes.shatters.length;

    if (collapseCount > 0) {
      for (const sh of collapseRes.shatters) {
        pendingShatters.push({
          piece: sh.piece,
          fromGx: sh.fromGx,
          fromGy: sh.fromGy,
          toGx: sh.toGx,
          toGy: sh.toGy,
          age: 0,
          delay: 0.14,
          tiltDir: sh.toGx !== sh.fromGx ? Math.sign(sh.toGx - sh.fromGx) : (Math.random() < 0.5 ? -1 : 1),
          soundCount: collapseCount,
        });
      }
    }

    if (brokenCount > 0) {
      const breakScore = Math.round(90 * brokenCount * Math.min(brokenCount, 5) * comboMult);
      const collapseScore = collapseCount > 0 ? Math.round(160 * collapseCount * comboMult) : 0;
      totalEarned += breakScore + collapseScore;
      clearedCount += brokenCount + collapseCount;

      brokenCenters.forEach((pt) => {
        spawnBreakEffects(pt.x, pt.y, shape.paper);
      });

      sound.playBreak(brokenCount, combo);
    }

    // All Clear check
    let didAllClear = false;
    const activeRemaining = pieces.filter(isPieceActive).length;
    if (activeRemaining === 0) {
      didAllClear = true;
      totalEarned += 500;
      pieces = [];
      spawnBlockBandAt(10);
      spawnBlockBandAt(6);
      spawnBlockBandAt(14);
      nextFeedGyTop = 18;
      for (const p of pieces) {
      p.prevGx = p.gx;
      p.prevGy = p.gy;
    }
    }

    score += totalEarned;

    // Level progression across all 7 tiers
    let newLevel = 1;
    if (clearedCount >= 225) {
      newLevel = 7 + Math.floor((clearedCount - 225) / 30);
    } else if (clearedCount >= 165) {
      newLevel = 6;
    } else if (clearedCount >= 115) {
      newLevel = 5;
    } else if (clearedCount >= 75) {
      newLevel = 4;
    } else if (clearedCount >= 42) {
      newLevel = 3;
    } else if (clearedCount >= 18) {
      newLevel = 2;
    }

    let leveledUp = false;
    if (newLevel > level) {
      level = newLevel;
      leveledUp = true;
      sound.playLevelUp();
    }

    // Brief frame stop on shatter / all clear
    if (didAllClear) {
      triggerHitStop(0.075);
    } else if (brokenCount > 0) {
      triggerHitStop(Math.min(0.07, 0.045 + brokenCount * 0.006));
    }

    // Unified single center effect label
    if (didAllClear) {
      showCenterLabel(`ALL CLEAR +${totalEarned}`, "amber", 1.2);
    } else if (leveledUp) {
      showCenterLabel(`LEVEL ${level}`, "accent", 1.15);
    } else if (collapseCount > 0) {
      showCenterLabel(`COLLAPSE ×${collapseCount} +${totalEarned}`, "accent", 1.1);
    } else if (brokenCount > 0) {
      showCenterLabel(`+${totalEarned}`, "ink", 0.95);
    }

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("nine_best", String(bestScore));
    }

    if (!didAllClear) {
      if (collapseCount > 0 || collapseRes.landedCount > 0) {
        stepAnimProgress = 0;
        stepAnimDuration = 0.14;
        pendingStepTimer = 0.16;
      } else {
        stepBoardUpOneUnit();
      }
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
      if (!appendNodeToPath(next.index)) {
        break;
      }
      changed = true;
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
  function drawPillPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function tracePolyPath(ctx, vertsPx) {
    ctx.beginPath();
    vertsPx.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
  }

  function drawPolygonOnBoard(ctx, vertsPx, shape, options = {}) {
    const theme = getTheme();
    const paper = shape.paper;
    const {
      isTargeted = false,
      alpha = 1,
      staged = false,
    } = options;

    ctx.save();
    ctx.globalAlpha = staged ? 0.42 : alpha;

    // 1) Cast cut-paper shadow underneath active/lifted cutouts
    if (!staged) {
      const sx = isTargeted ? 3.2 : 1.6;
      const sy = isTargeted ? 4.4 : 2.3;
      ctx.save();
      ctx.translate(sx, sy);
      tracePolyPath(ctx, vertsPx);
      ctx.fillStyle = isTargeted ? theme.targetShadow : theme.pieceShadow;
      ctx.fill();
      ctx.restore();
    }

    // Lift targeted paper pieces slightly toward the viewer
    if (isTargeted && !staged) {
      ctx.translate(-1.2, -2.0);
    }

    // 2) Colored paper body
    tracePolyPath(ctx, vertsPx);
    ctx.fillStyle = paper ? paper.fill : theme.shapeFill;
    ctx.fill();

    // 3) Subtle tactile paper grain clipped inside the cutout
    if (piecePaperPattern) {
      ctx.save();
      ctx.globalAlpha = (staged ? 0.42 : alpha) * 0.6;
      ctx.fillStyle = piecePaperPattern;
      ctx.fill();
      ctx.restore();
    }

    // Subtle bright paper sheen when matched on the pad
    if (isTargeted) {
      ctx.fillStyle = theme.targetWash;
      ctx.fill();
    }

    // 4) Crisp cut-paper edge stroke
    ctx.lineWidth = isTargeted ? 2.75 : 1.65;
    ctx.strokeStyle = isTargeted ? theme.targetBorder : (paper ? paper.stroke : theme.shapeStroke);
    ctx.lineJoin = "round";
    ctx.stroke();

    // 5) Subtle vertex guide dots so 3x3 geometry stays effortless to read
    if (!staged) {
      const dotColor = isTargeted
        ? theme.targetBorder
        : (paper ? paper.stroke : theme.shapeStroke);
      for (const [px, py] of vertsPx) {
        ctx.beginPath();
        ctx.arc(px, py, isTargeted ? 2.8 : 1.9, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function renderBoard(dt) {
    const theme = getTheme();
    boardCtx.clearRect(0, 0, BOARD_W, BOARD_H);

    // Textured paper backing sheet on the board canvas
    if (boardPaperPattern) {
      boardCtx.save();
      boardCtx.fillStyle = boardPaperPattern;
      boardCtx.fillRect(0, 0, BOARD_W, BOARD_H);
      boardCtx.restore();
    }

    // Subtle pencil drafting grid & pin dots
    boardCtx.save();
    boardCtx.strokeStyle = theme.gridLine;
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
        boardCtx.fillStyle = isMajor ? theme.gridDotMajor : theme.gridDotMinor;
        boardCtx.fill();
      }
    }
    boardCtx.restore();

    // Red pencil danger strip & dashed boundary (at top)
    boardCtx.fillStyle = theme.dangerFill;
    boardCtx.fillRect(GRID_X, 0, GRID_COLS_U * CELL_U, DANGER_LINE_Y);

    boardCtx.save();
    boardCtx.setLineDash([6, 5]);
    boardCtx.strokeStyle = theme.red;
    boardCtx.lineWidth = 1.5;
    boardCtx.beginPath();
    boardCtx.moveTo(GRID_X, DANGER_LINE_Y);
    boardCtx.lineTo(GRID_X + GRID_COLS_U * CELL_U, DANGER_LINE_Y);
    boardCtx.stroke();
    boardCtx.restore();

    const ease = 1 - Math.pow(1 - stepAnimProgress, 3);

    // 1) Incoming bottom floor preview zone
    boardCtx.save();
    boardCtx.beginPath();
    boardCtx.rect(0, FLOOR_LINE_Y, BOARD_W, BOARD_H - 12 - FLOOR_LINE_Y);
    boardCtx.clip();
    for (const p of pieces) {
      if (getPieceMaxGy(p) <= GRID_ROWS_U) continue;
      const shape = SHAPE_BY_ID.get(p.shapeId);
      if (!shape) continue;
      const startGx = p.prevGx !== undefined ? p.prevGx : p.gx;
      const drawGx = startGx + (p.gx - startGx) * ease;
      const drawGy = p.prevGy + (p.gy - p.prevGy) * ease;
      const vertsPx = p.verts.map(([vx, vy]) => [
        GRID_X + (drawGx + vx) * CELL_U,
        GRID_Y + (drawGy + vy) * CELL_U,
      ]);
      drawPolygonOnBoard(boardCtx, vertsPx, shape, {
        staged: true,
      });
    }
    boardCtx.restore();

    // 2) Active playfield zone (draw non-targeted first so lifted targeted cutouts sit cleanly on top)
    boardCtx.save();
    boardCtx.beginPath();
    boardCtx.rect(0, 0, BOARD_W, FLOOR_LINE_Y);
    boardCtx.clip();
    const targetedBatch = [];
    for (const p of pieces) {
      if (!isPieceActive(p)) continue;
      const shape = SHAPE_BY_ID.get(p.shapeId);
      if (!shape) continue;

      const startGx = p.prevGx !== undefined ? p.prevGx : p.gx;
      const drawGx = startGx + (p.gx - startGx) * ease;
      const drawGy = p.prevGy + (p.gy - p.prevGy) * ease;
      const vertsPx = p.verts.map(([vx, vy]) => [
        GRID_X + (drawGx + vx) * CELL_U,
        GRID_Y + (drawGy + vy) * CELL_U,
      ]);
      const isTargeted = liveMatchedShape && liveMatchedShape.id === shape.id;

      if (isTargeted) {
        targetedBatch.push({
          vertsPx,
          shape,
        });
      } else {
        drawPolygonOnBoard(boardCtx, vertsPx, shape, {
          isTargeted: false,
        });
      }
    }
    for (const item of targetedBatch) {
      drawPolygonOnBoard(boardCtx, item.vertsPx, item.shape, {
        isTargeted: true,
      });
    }

    // Falling/sliding pieces that will shatter on gap impact
    let batchSoundPlayed = false;
    for (let i = pendingShatters.length - 1; i >= 0; i--) {
      const sh = pendingShatters[i];
      sh.age += dt;
      const t = Math.min(1, sh.age / sh.delay);
      const fallEase = t * t;
      const curGx = sh.fromGx + (sh.toGx - sh.fromGx) * fallEase;
      const curGy = sh.fromGy + (sh.toGy - sh.fromGy) * fallEase;
      const shape = SHAPE_BY_ID.get(sh.piece.shapeId);

      if (t >= 1) {
        const center = getPieceCenter(sh.piece, sh.toGy, sh.toGx);
        spawnBreakEffects(center.x, center.y, shape ? shape.paper : null);
        if (!batchSoundPlayed) {
          sound.playDropCascade(sh.soundCount || 1);
          triggerHitStop(Math.min(0.065, 0.035 + (sh.soundCount || 1) * 0.005));
          batchSoundPlayed = true;
        }
        pendingShatters.splice(i, 1);
        continue;
      }

      if (!shape) continue;
      const center = getPieceCenter(sh.piece, curGy, curGx);
      const localVerts = sh.piece.verts.map(([vx, vy]) => [
        GRID_X + (curGx + vx) * CELL_U - center.x,
        GRID_Y + (curGy + vy) * CELL_U - center.y,
      ]);
      boardCtx.save();
      boardCtx.translate(center.x, center.y);
      boardCtx.rotate(sh.tiltDir * fallEase * 0.14);
      drawPolygonOnBoard(boardCtx, localVerts, shape, {
        alpha: 0.94,
      });
      boardCtx.restore();
    }
    boardCtx.restore();

    // Bottom floor anchor line & mask
    boardCtx.fillStyle = theme.ceilingMask;
    boardCtx.fillRect(0, BOARD_H - 12, BOARD_W, 12);

    boardCtx.strokeStyle = theme.ceilingLine;
    boardCtx.lineWidth = 2;
    boardCtx.beginPath();
    boardCtx.moveTo(GRID_X, FLOOR_LINE_Y);
    boardCtx.lineTo(GRID_X + GRID_COLS_U * CELL_U, FLOOR_LINE_Y);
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
      drawPolygonOnBoard(boardCtx, d.worldVerts, shape, {
        alpha: fade,
      });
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
      boardCtx.strokeStyle = sw.color || theme.accent;
      boardCtx.lineWidth = 2;
      boardCtx.stroke();
      boardCtx.restore();
    }

    // Origami Confetti / Torn Colored Paper Scraps
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.vx *= Math.max(0, 1 - dt * 1.4);
      pt.rot += pt.vRot * dt;
      pt.alpha -= dt * 1.75;
      if (pt.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      boardCtx.save();
      boardCtx.globalAlpha = Math.min(1, pt.alpha);
      boardCtx.translate(pt.x, pt.y);
      boardCtx.rotate(pt.rot);
      boardCtx.fillStyle = pt.color;

      if (pt.kind === 0) {
        const s = pt.size * 0.68;
        boardCtx.beginPath();
        boardCtx.moveTo(0, -s);
        boardCtx.lineTo(s * 0.9, s * 0.75);
        boardCtx.lineTo(-s * 0.85, s * 0.5);
        boardCtx.closePath();
        boardCtx.fill();
      } else {
        boardCtx.fillRect(-pt.size * 0.65, -pt.size * 0.32, pt.size * 1.3, pt.size * 0.64);
      }

      if (pt.stroke) {
        boardCtx.lineWidth = 0.75;
        boardCtx.strokeStyle = pt.stroke;
        boardCtx.stroke();
      }
      boardCtx.restore();
    }

    // Unified Center Effect Label (Paper Tag Pill)
    if (centerLabel) {
      centerLabel.age += dt;
      const t = centerLabel.age / centerLabel.duration;
      if (t >= 1) {
        centerLabel = null;
      } else {
        const popScale =
          centerLabel.age < 0.12 ? 1.08 - 0.08 * (centerLabel.age / 0.12) : 1;
        const alpha = t > 0.65 ? Math.max(0, (1 - t) / 0.35) : 1;
        const textColor =
          centerLabel.tone === "amber"
            ? theme.amber
            : centerLabel.tone === "accent"
              ? theme.accent
              : theme.labelInk;
        const borderColor =
          centerLabel.tone === "ink" ? theme.labelInkBorder : textColor;

        boardCtx.save();
        boardCtx.globalAlpha = alpha;
        boardCtx.translate(BOARD_W / 2, BOARD_H / 2);
        boardCtx.scale(popScale, popScale);
        boardCtx.font = '800 13px Inter, Pretendard, "Noto Sans KR", sans-serif';
        const tw = boardCtx.measureText(centerLabel.text).width;
        const pw = tw + 28;
        const ph = 32;

        // Subtle paper tag shadow
        drawPillPath(boardCtx, -pw / 2 + 1.5, -ph / 2 + 2.5, pw, ph, ph / 2);
        boardCtx.fillStyle = theme.labelShadow;
        boardCtx.fill();

        drawPillPath(boardCtx, -pw / 2, -ph / 2, pw, ph, ph / 2);
        boardCtx.fillStyle = theme.labelBg;
        boardCtx.fill();
        boardCtx.lineWidth = 1.5;
        boardCtx.strokeStyle = borderColor;
        boardCtx.stroke();

        boardCtx.textAlign = "center";
        boardCtx.textBaseline = "middle";
        boardCtx.fillStyle = textColor;
        boardCtx.fillText(centerLabel.text, 0, 0.5);
        boardCtx.restore();
      }
    }
  }

  function renderPad() {
    const theme = getTheme();
    padCtx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);

    if (padPaperPattern) {
      padCtx.save();
      padCtx.fillStyle = padPaperPattern;
      padCtx.fillRect(0, 0, PAD_SIZE, PAD_SIZE);
      padCtx.restore();
    }

    const matchedPaper = liveMatchedShape && liveMatchedShape.paper ? liveMatchedShape.paper : null;
    const strokeOuter = matchedPaper ? matchedPaper.stroke : theme.shapeStroke;
    const strokeInner = matchedPaper ? matchedPaper.fill : theme.shapeStroke;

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
      padCtx.lineCap = "round";
      padCtx.lineJoin = "round";
      if (matchedPaper) {
        padCtx.strokeStyle = strokeOuter;
        padCtx.lineWidth = 8.5;
        padCtx.stroke();
        padCtx.strokeStyle = strokeInner;
        padCtx.lineWidth = 5;
        padCtx.stroke();
      } else {
        padCtx.strokeStyle = strokeInner;
        padCtx.lineWidth = 6;
        padCtx.stroke();
      }
      padCtx.restore();
    }

    const visitedSet = new Set(activePath);
    for (const node of padNodes) {
      const isVisited = visitedSet.has(node.index);

      padCtx.beginPath();
      padCtx.arc(node.x, node.y, LINE_TOUCH_RADIUS, 0, Math.PI * 2);
      padCtx.strokeStyle = isVisited
        ? (matchedPaper ? strokeOuter : theme.padRingVisited)
        : theme.padRingIdle;
      padCtx.globalAlpha = isVisited && matchedPaper ? 0.35 : 1;
      padCtx.lineWidth = 1;
      padCtx.stroke();
      padCtx.globalAlpha = 1;

      padCtx.beginPath();
      padCtx.arc(node.x, node.y, isVisited ? 11.5 : 9, 0, Math.PI * 2);
      padCtx.fillStyle = isVisited ? strokeInner : theme.padNodeIdleFill;
      padCtx.strokeStyle = isVisited ? strokeOuter : theme.padNodeIdleStroke;
      padCtx.lineWidth = 2;
      padCtx.fill();
      padCtx.stroke();

      if (isVisited) {
        padCtx.beginPath();
        padCtx.arc(node.x, node.y, 3.8, 0, Math.PI * 2);
        padCtx.fillStyle = matchedPaper ? matchedPaper.ink : theme.padNodeIdleFill;
        padCtx.fill();
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    let simDt = dt;
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      simDt = 0;
    }

    if (gameState === "playing") {
      if (stepAnimProgress < 1) {
        stepAnimProgress = Math.min(1, stepAnimProgress + simDt / stepAnimDuration);
      }
      if (pendingStepTimer > 0) {
        pendingStepTimer -= simDt;
        if (pendingStepTimer <= 0) {
          pendingStepTimer = 0;
          stepBoardUpOneUnit();
        }
      }
    }

    renderBoard(simDt);
    renderPad();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 13. UI Event Bindings
  // =========================================================================
  function toggleSettingsModal(forceOpen) {
    if (!settingsOverlayEl) return;
    const isOpen = settingsOverlayEl.classList.contains("active");
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : !isOpen;
    if (shouldOpen) {
      if (gameState === "playing") {
        gameState = "paused";
      }
      settingsOverlayEl.classList.add("active");
      settingsOverlayEl.setAttribute("aria-hidden", "false");
    } else {
      settingsOverlayEl.classList.remove("active");
      settingsOverlayEl.setAttribute("aria-hidden", "true");
      if (gameState === "paused") {
        gameState = "playing";
      }
    }
  }

  document.getElementById("restartBtn").addEventListener("click", startNewGame);
  if (settingsBtnEl) {
    settingsBtnEl.addEventListener("click", () => {
      if (gameState === "gameover") return;
      toggleSettingsModal();
    });
  }
  if (settingsOverlayEl) {
    settingsOverlayEl.addEventListener("click", (e) => {
      if (e.target === settingsOverlayEl) {
        toggleSettingsModal(false);
      }
    });
  }

  applyTheme(currentTheme);
  startNewGame();
  requestAnimationFrame(loop);
})();
