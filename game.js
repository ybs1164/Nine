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

  function polySubEdges2x(verts2x) {
    const set = new Set();
    for (let i = 0; i < verts2x.length; i++) {
      const [x1, y1] = verts2x[i];
      const [x2, y2] = verts2x[(i + 1) % verts2x.length];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const g = gcd(dx, dy);
      const sx = dx / g;
      const sy = dy / g;
      for (let k = 0; k < g; k++) {
        const p1 = `${x1 + sx * k},${y1 + sy * k}`;
        const p2 = `${x1 + sx * (k + 1)},${y1 + sy * (k + 1)}`;
        set.add(p1 < p2 ? `${p1}-${p2}` : `${p2}-${p1}`);
      }
    }
    return [...set].sort().join("|");
  }

  function getPolyCongruentSigs(verts) {
    const base2x = verts.map(([x, y]) => [Math.round(x * 2), Math.round(y * 2)]);
    const variants = new Set();
    for (let f = 0; f < 2; f++) {
      for (let r = 0; r < 4; r++) {
        let cur = base2x.map(([x, y]) => (f ? [4 - x, y] : [x, y]));
        for (let k = 0; k < r; k++) {
          cur = cur.map(([x, y]) => [4 - y, x]);
        }
        const xs = cur.map((v) => v[0]);
        const ys = cur.map((v) => v[1]);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);
        for (let tx = -minX; tx <= 4 - maxX; tx += 2) {
          for (let ty = -minY; ty <= 4 - maxY; ty += 2) {
            variants.add(polySubEdges2x(cur.map(([x, y]) => [x + tx, y + ty])));
          }
        }
      }
    }
    return [...variants];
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
      hitFlashFill: "rgba(255, 250, 240, 0.78)",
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
      hitFlashFill: "rgba(255, 252, 245, 0.85)",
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

    // --- Boss Exclusive: Intersecting-Line Cutout Polygons (Non-dot Intersections) ---
    { id: "cross_tri_s", name: "교차소삼각", verts: [[0,0],[1,0],[0.5,0.5]], bossOnly: true, bossLevel: 3 },
    { id: "cross_notch_sq", name: "V홈소사각", verts: [[0,0],[0.5,0.5],[1,0],[1,1],[0,1]], bossOnly: true, bossLevel: 3 },
    { id: "cross_wedge_s", name: "반쪽예각", verts: [[0,0],[1,0],[1,0.5]], bossOnly: true, bossLevel: 3 },
    { id: "cross_trap_half", name: "반틈사다리", verts: [[0,0],[1,0.5],[1,1],[0,1]], bossOnly: true, bossLevel: 3 },
    { id: "cross_tri_wide", name: "교차넓삼각", verts: [[0,0],[2,0],[1,0.5]], bossOnly: true, bossLevel: 3 },
    { id: "cross_tri_side", name: "교차측삼각", verts: [[0,0],[1,0.5],[0,1]], bossOnly: true, bossLevel: 3 },
    { id: "cross_step_2x1", name: "교차계단", verts: [[0,0],[1,0],[1,0.5],[2,1],[0,1]], bossOnly: true, bossLevel: 3 },
    { id: "cross_arrow", name: "교차화살", verts: [[1,0],[2,1],[1,0.5],[0,1]], bossOnly: true, bossLevel: 3 },
    { id: "cross_notch_2x1", name: "V홈직사각", verts: [[0,0],[1,0.5],[2,0],[2,1],[0,1]], bossOnly: true, bossLevel: 5 },
    { id: "cross_twin_notch", name: "쌍홈직사각", verts: [[0,0],[0.5,0.5],[1,0],[1.5,0.5],[2,0],[2,1],[0,1]], bossOnly: true, bossLevel: 5 },
    { id: "cross_v_shield", name: "V컷방패", verts: [[0,0],[1,0.5],[2,0],[2,1],[1,2],[0,1]], bossOnly: true, bossLevel: 5 },
    { id: "cross_fang_2x2", name: "교차송곳", verts: [[0,0],[2,0],[1,0.5],[1,2],[0,2]], bossOnly: true, bossLevel: 5 },
    { id: "cross_blade_2x2", name: "교차칼날", verts: [[2,0],[2,2],[1,2],[1,0.5]], bossOnly: true, bossLevel: 5 },
    { id: "cross_wing_2x2", name: "교차날개", verts: [[0,0],[2,0],[1.5,0.5],[2,1],[0,2]], bossOnly: true, bossLevel: 5 },
    { id: "cross_bevel_2x2", name: "교차사선육각", verts: [[0,0],[1,0],[1.5,0.5],[1,1],[2,2],[0,2]], bossOnly: true, bossLevel: 5 },
    { id: "cross_ribbon_cut", name: "교차리본컷", verts: [[0,0],[2,0],[1.5,0.5],[2,1],[2,2],[0,2],[0.5,1.5],[0,1]], bossOnly: true, bossLevel: 5 },
  ].map((s, idx) => {
    const paper = PAPER_PALETTE[idx % PAPER_PALETTE.length];
    const polyVerts = s.verts || s.path.slice(0, -1).map(ptOf);
    return {
      ...s,
      verts: polyVerts,
      paper,
      color: paper.stroke,
      fillFlat: paper.fill,
      variants: s.path ? getCongruentSignatures(s.path) : [],
      variants2x: getPolyCongruentSigs(polyVerts),
    };
  });

  const SHAPE_BY_SIG = new Map();
  const SHAPE_BY_POLY_SIG = new Map();
  SHAPES.forEach((s) => {
    s.variants.forEach((sig) => SHAPE_BY_SIG.set(sig, s));
    s.variants2x.forEach((sig) => SHAPE_BY_POLY_SIG.set(sig, s));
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
  const GRID_Y = 52;
  const DANGER_LINE_Y = GRID_Y + GRID_ROWS_U * CELL_U; // 528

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
  let pieces = []; // { id, gx, gy, prevGy, shapeId, verts, hp, hitFlash, isBoss }
  let spawnStats = {}; // Smoothed per-shape spawn counter for uniform distribution
  let lastBossLevel = 0;

  let fallingDrops = [];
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
  let rawPoints = [];
  let pointerPos = null;
  let liveMatchedShape = null;
  let liveMatchedPoly = null;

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
      const x1 = Math.round((piece.gx + ax) * 2);
      const y1 = Math.round((piece.gy + ay) * 2);
      const x2 = Math.round((piece.gx + bx) * 2);
      const y2 = Math.round((piece.gy + by) * 2);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const g = gcd(dx, dy);
      const sx = dx / g;
      const sy = dy / g;
      for (let k = 0; k < g; k++) {
        edges.push(
          unitEdgeKey(x1 + sx * k, y1 + sy * k, x1 + sx * (k + 1), y1 + sy * (k + 1))
        );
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
  // 6. Map-Spawned 3-Pattern Boss Wave
  // =========================================================================
  function spawnBossWave(immediate = false) {
    lastBossLevel = level % 2 === 1 ? level : level - 1;
    // Pick 3 distinct intersecting-line cutout polygons
    const pool = SHAPES.filter((s) => s.bossOnly && s.bossLevel <= level);
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const bossShapeIds = shuffled.slice(0, 3).map((s) => s.id);

    if (immediate || pieces.length === 0) {
      pieces = [];
      spawnBlockBandAt(0, bossShapeIds);
      spawnBlockBandAt(-BAND_H);
      for (const p of pieces) p.prevGy = p.gy;
    } else {
      let minGy = Infinity;
      for (const p of pieces) {
        if (p.gy < minGy) minGy = p.gy;
      }
      if (minGy <= -BAND_H) {
        // Top staged band is completely above the playfield; replace it so boss pieces enter immediately
        pieces = pieces.filter((p) => p.gy >= minGy + BAND_H);
        spawnBlockBandAt(minGy, bossShapeIds);
      } else {
        // Queue the boss band directly above the current top band
        spawnBlockBandAt(minGy - BAND_H, bossShapeIds);
      }
    }

    sound.playBossSpawn();
    showCenterLabel("BOSS WAVE", "accent", 1.25);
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

  function addPiece(gx, gy, shapeId, verts, prevOffset = -1, isBoss = false) {
    const armoredChance = level >= 3 ? Math.min(0.16, 0.05 + (level - 3) * 0.03) : 0;
    const hp = !isBoss && gy >= -2 && Math.random() < armoredChance ? 2 : 1;
    pieces.push({
      id: nextPieceId++,
      gx,
      gy,
      prevGy: gy + prevOffset,
      shapeId,
      verts,
      hp,
      hitFlash: 0,
      isBoss,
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
    // Boss-exclusive intersecting-line cutout pockets (minLevel: 99)
    [2,1,99,0,[["cross_tri_s",[[0,0],[1,0],[0.5,0.5]]],["cross_notch_sq",[[0,0],[0.5,0.5],[1,0],[1,1],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]]]],
    [2,1,99,0,[["cross_wedge_s",[[0,0],[1,0],[1,0.5]]],["cross_trap_half",[[0,0],[1,0.5],[1,1],[0,1]]],["sm_square",[[1,0],[2,0],[2,1],[1,1]]]]],
    [2,1,99,0,[["cross_tri_wide",[[0,0],[2,0],[1,0.5]]],["cross_notch_2x1",[[0,0],[1,0.5],[2,0],[2,1],[0,1]]]]],
    [2,1,99,0,[["cross_step_2x1",[[0,0],[1,0],[1,0.5],[2,1],[0,1]]],["cross_trap_half",[[1,0],[2,0],[2,1],[1,0.5]]]]],
    [2,1,99,0,[["cross_arrow",[[1,0],[2,1],[1,0.5],[0,1]]],["cross_tri_wide",[[0,1],[2,1],[1,0.5]]],["sm_tri_right",[[0,0],[1,0],[0,1]]],["sm_tri_right",[[2,0],[2,1],[1,0]]]]],
    [2,1,99,0,[["cross_tri_side",[[0,0],[1,0.5],[0,1]]],["cross_tri_side",[[2,0],[2,1],[1,0.5]]],["cross_tri_wide",[[0,0],[2,0],[1,0.5]]],["cross_tri_wide",[[2,1],[0,1],[1,0.5]]]]],
    [2,1,99,0,[["cross_twin_notch",[[0,0],[0.5,0.5],[1,0],[1.5,0.5],[2,0],[2,1],[0,1]]],["cross_tri_s",[[0,0],[1,0],[0.5,0.5]]],["cross_tri_s",[[1,0],[2,0],[1.5,0.5]]]]],
    [2,2,99,0,[["cross_v_shield",[[0,0],[1,0.5],[2,0],[2,1],[1,2],[0,1]]],["cross_tri_wide",[[0,0],[2,0],[1,0.5]]],["sm_tri_right",[[0,1],[1,2],[0,2]]],["sm_tri_right",[[2,1],[2,2],[1,2]]]]],
    [2,2,99,0,[["cross_fang_2x2",[[0,0],[2,0],[1,0.5],[1,2],[0,2]]],["cross_blade_2x2",[[2,0],[2,2],[1,2],[1,0.5]]]]],
    [2,2,99,0,[["cross_wing_2x2",[[0,0],[2,0],[1.5,0.5],[2,1],[0,2]]],["cross_tri_s",[[2,0],[2,1],[1.5,0.5]]],["tri_thin_right",[[2,1],[2,2],[0,2]]]]],
    [2,2,99,0,[["cross_bevel_2x2",[[0,0],[1,0],[1.5,0.5],[1,1],[2,2],[0,2]]],["cross_tri_s",[[1,0],[2,0],[1.5,0.5]]],["tri_wedge",[[2,0],[2,2],[1,1]]]]],
    [2,2,99,0,[["cross_ribbon_cut",[[0,0],[2,0],[1.5,0.5],[2,1],[2,2],[0,2],[0.5,1.5],[0,1]]],["cross_tri_s",[[2,0],[2,1],[1.5,0.5]]],["cross_tri_s",[[0,1],[0.5,1.5],[0,2]]]]],
  ];

  const BAND_H = 4;
  const encodeBandPt = (x, y) => (Math.round(y * 2) << 6) | Math.round(x * 2);
  const encodeBandEdge = (x1, y1, x2, y2) => {
    const p1 = encodeBandPt(x1, y1);
    const p2 = encodeBandPt(x2, y2);
    return p1 < p2 ? (p1 << 12) | p2 : (p2 << 12) | p1;
  };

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
            const x1_2 = Math.round(x1 * 2);
            const y1_2 = Math.round(y1 * 2);
            const x2_2 = Math.round(x2 * 2);
            const y2_2 = Math.round(y2 * 2);
            const dx2 = x2_2 - x1_2;
            const dy2 = y2_2 - y1_2;
            const g = gcd(dx2, dy2);
            for (let k = 0; k < g; k++) {
              it.localEdges.push([
                (x1_2 + (dx2 / g) * k) / 2,
                (y1_2 + (dy2 / g) * k) / 2,
                (x1_2 + (dx2 / g) * (k + 1)) / 2,
                (y1_2 + (dy2 / g) * (k + 1)) / 2,
              ]);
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

  function spawnBlockBandAt(gyTop, bossShapeIds = []) {
    const H = BAND_H;
    const W = GRID_COLS_U;
    const occ = new Uint8Array(W * H);
    const vis = new Uint8Array(W * H);
    const stack = new Int32Array(W * H);

    const unlockedIds = SHAPES.filter((s) => !s.bossOnly && s.unlockLevel <= level).map((s) => s.id);
    const statIds =
      bossShapeIds.length > 0 ? [...new Set([...unlockedIds, ...bossShapeIds])] : unlockedIds;
    syncSpawnStats(statIds);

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
          const x1_2 = Math.round(wx1 * 2);
          const x2_2 = Math.round(wx2 * 2);
          const dx2 = x2_2 - x1_2;
          const g = Math.abs(dx2) || 1;
          const sx = dx2 / g;
          for (let k = 0; k < g; k++) {
            seamEdges.set(
              encodeBandEdge((x1_2 + sx * k) / 2, wy1, (x1_2 + sx * (k + 1)) / 2, wy2),
              p.shapeId
            );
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
      (spawnStats[id] || 0) + 0.35 * ((boardCounts[id] || 0) - avgBoard);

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

    const placeVariant = (v, fx, fy, pendingBossSet = null) => {
      for (let y = fy; y < fy + v.h; y++) {
        const row = y * W;
        for (let x = fx; x < fx + v.w; x++) occ[row + x] = 1;
      }
      for (const it of v.items) {
        const isBossPiece = Boolean(pendingBossSet && pendingBossSet.has(it.shapeId));
        if (isBossPiece) pendingBossSet.delete(it.shapeId);
        addPiece(fx, gyTop + fy, it.shapeId, it.verts, -1, isBossPiece);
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

    // Phase 0: Place requested Boss Wave patterns directly into the band
    if (bossShapeIds.length > 0) {
      const pendingBoss = new Set(bossShapeIds);
      for (const bossId of bossShapeIds) {
        if (!pendingBoss.has(bossId)) continue;
        const cands = VARIANTS_BY_SHAPE.get(bossId) || [];
        const avgEff = getAvgEff();
        let best = null;
        let bestScore = Infinity;

        for (let vi = 0; vi < cands.length; vi++) {
          const v = cands[vi];
          if (v.w * v.h < 2) continue;
          for (let fy = 0; fy <= H - v.h; fy++) {
            for (let fx = 0; fx <= W - v.w; fx++) {
              if (!isFree(fx, fy, v.w, v.h)) continue;
              const thinCells = analyzeRemaining(fx, fy, v.w, v.h);
              if (thinCells < 0) continue;
              // Bias slightly toward lower rows (larger fy) so boss pieces enter the map sooner
              const sc = scorePlacement(v, fx, fy, bossId, avgEff, thinCells) - fy * 18;
              if (sc < bestScore) {
                bestScore = sc;
                best = { v, fx, fy };
              }
            }
          }
        }

        if (best) {
          placeVariant(best.v, best.fx, best.fy, pendingBoss);
        }
      }
    }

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
    hudBestBadgeEl.classList.toggle("hidden", !(score > 0 && score >= bestScore));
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
    lastBossLevel = 0;
    fallingDrops = [];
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

    resetPadStroke();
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
        isBoss: Boolean(d.isBoss),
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

    if (targets.length === 0) {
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
    let bossHit = false;
    let bossCleared = false;

    // Board Pieces
    let brokenCount = 0;
    let bossBrokenCount = 0;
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
        if (p.isBoss) bossBrokenCount += 1;
        brokenCenters.push(center);
      } else {
        damagedOnly += 1;
        p.hitFlash = 1;
        survivors.push(p);
      }
    }

    pieces = survivors;

    const detached = brokenCount > 0 ? detachDisconnectedPieces() : [];
    const dropCount = detached.length;
    const bossDroppedCount = detached.filter((d) => d.isBoss).length;
    const bossHitCount = bossBrokenCount + bossDroppedCount;
    if (dropCount > 0) {
      spawnDropEntities(detached);
    }

    if (brokenCount > 0) {
      const breakScore = Math.round(90 * brokenCount * Math.min(brokenCount, 5) * comboMult);
      const dropScore = dropCount > 0 ? Math.round(160 * dropCount * comboMult) : 0;
      totalEarned += breakScore + dropScore;
      clearedCount += brokenCount + dropCount;

      brokenCenters.forEach((pt) => {
        spawnBreakEffects(pt.x, pt.y, shape.paper);
      });

      if (bossHitCount === 0) {
        sound.playBreak(brokenCount, combo);
      }

      if (dropCount > 0) {
        sound.playDropCascade(dropCount);
      }
    } else if (damagedOnly > 0) {
      sound.playArmorHit();
      totalEarned += 30 * damagedOnly;
    }

    if (bossHitCount > 0) {
      const remainingBoss = pieces.some((p) => p.isBoss);
      if (!remainingBoss) {
        bossCleared = true;
        totalEarned += Math.round(1500 * comboMult);
        spawnBreakEffects(BOARD_W / 2, BOARD_H * 0.35, shape.paper, 28);
      } else {
        bossHit = true;
        totalEarned += Math.round(350 * bossHitCount * comboMult);
        sound.playBossHit();
      }
    }

    // All Clear check
    let didAllClear = false;
    const activeRemaining = pieces.filter(isPieceActive).length;
    if (activeRemaining === 0) {
      didAllClear = true;
      totalEarned += 500;
      const carryBossIds = pieces
        .filter((p) => !isPieceActive(p) && p.isBoss)
        .map((p) => p.shapeId);
      pieces = [];
      spawnBlockBandAt(0, carryBossIds);
      spawnBlockBandAt(-BAND_H);
      for (const p of pieces) p.prevGy = p.gy;
    }

    score += totalEarned;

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

    let leveledUp = false;
    let spawnedBoss = false;
    if (newLevel > level) {
      level = newLevel;
      leveledUp = true;
      sound.playLevelUp();

      const bossMilestone = level % 2 === 1 ? level : level - 1;
      if (bossMilestone >= 3 && bossMilestone > lastBossLevel) {
        spawnBossWave(didAllClear);
        spawnedBoss = true;
      }
    } else if (bossCleared) {
      sound.playLevelUp();
    }

    // Brief frame stop on shatter / boss burst
    if (bossCleared || didAllClear) {
      triggerHitStop(0.075);
    } else if (brokenCount > 0 || bossHit) {
      triggerHitStop(Math.min(0.07, 0.045 + brokenCount * 0.006));
    }

    // Unified single center effect label
    if (spawnedBoss) {
      showCenterLabel(`LV ${level} · BOSS WAVE`, "accent", 1.25);
    } else if (bossCleared) {
      showCenterLabel(`BOSS CLEAR +${totalEarned}`, "amber", 1.2);
    } else if (didAllClear) {
      showCenterLabel(`ALL CLEAR +${totalEarned}`, "amber", 1.2);
    } else if (leveledUp) {
      showCenterLabel(`LEVEL ${level}`, "accent", 1.15);
    } else if (bossHit) {
      showCenterLabel(`BOSS +${totalEarned}`, "accent", 1.05);
    } else if (dropCount > 0) {
      showCenterLabel(`DROP ×${dropCount} +${totalEarned}`, "accent", 1.1);
    } else if (brokenCount > 0) {
      showCenterLabel(`+${totalEarned}`, "ink", 0.95);
    } else if (damagedOnly > 0) {
      showCenterLabel("CRACK", "accent", 0.85);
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

  function padToGrid(pos) {
    return [
      (pos.x - PAD_PADDING) / PAD_SPACING,
      (pos.y - PAD_PADDING) / PAD_SPACING,
    ];
  }

  function gridToPad(gx, gy) {
    return {
      x: PAD_PADDING + gx * PAD_SPACING,
      y: PAD_PADDING + gy * PAD_SPACING,
    };
  }

  function rdpSimplify(pts, eps) {
    if (pts.length <= 2) return pts;
    const a = pts[0];
    const b = pts[pts.length - 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    let maxD = -1;
    let idx = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i];
      const d =
        len < 1e-6
          ? Math.hypot(p[0] - a[0], p[1] - a[1])
          : Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len;
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD > eps) {
      const left = rdpSimplify(pts.slice(0, idx + 1), eps);
      const right = rdpSimplify(pts.slice(idx), eps);
      return [...left.slice(0, -1), ...right];
    }
    return [a, b];
  }

  function segIntersection(a, b, c, d) {
    const r = [b[0] - a[0], b[1] - a[1]];
    const s = [d[0] - c[0], d[1] - c[1]];
    const denom = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(denom) < 1e-8) return null;
    const qp = [c[0] - a[0], c[1] - a[1]];
    const t = (qp[0] * s[1] - qp[1] * s[0]) / denom;
    const u = (qp[0] * r[1] - qp[1] * r[0]) / denom;
    if (t < -1e-6 || t > 1 + 1e-6 || u < -1e-6 || u > 1 + 1e-6) return null;
    return { t: Math.max(0, Math.min(1, t)), u: Math.max(0, Math.min(1, u)) };
  }

  function extendSegmentEnd(a, b, dist) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return b;
    return [b[0] + (dx / len) * dist, b[1] + (dy / len) * dist];
  }

  function extractArrangement(rawSegments) {
    if (rawSegments.length < 3) return { faces: [], outer: null };
    const splits = rawSegments.map(() => [0, 1]);
    for (let i = 0; i < rawSegments.length; i++) {
      for (let j = i + 1; j < rawSegments.length; j++) {
        const hit = segIntersection(
          rawSegments[i][0],
          rawSegments[i][1],
          rawSegments[j][0],
          rawSegments[j][1]
        );
        if (hit) {
          splits[i].push(hit.t);
          splits[j].push(hit.u);
        }
      }
    }

    const verts = [];
    const addVert = (pt) => {
      for (let i = 0; i < verts.length; i++) {
        if (Math.hypot(verts[i][0] - pt[0], verts[i][1] - pt[1]) < 0.08) return i;
      }
      verts.push([pt[0], pt[1]]);
      return verts.length - 1;
    };

    const edgeSet = new Set();
    const edges = [];
    for (let i = 0; i < rawSegments.length; i++) {
      const ts = [...splits[i]].sort((a, b) => a - b);
      const [a, b] = rawSegments[i];
      for (let k = 0; k < ts.length - 1; k++) {
        if (ts[k + 1] - ts[k] < 1e-4) continue;
        const u = addVert([
          a[0] + ts[k] * (b[0] - a[0]),
          a[1] + ts[k] * (b[1] - a[1]),
        ]);
        const v = addVert([
          a[0] + ts[k + 1] * (b[0] - a[0]),
          a[1] + ts[k + 1] * (b[1] - a[1]),
        ]);
        if (u === v) continue;
        const key = u < v ? `${u}-${v}` : `${v}-${u}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([u, v]);
        }
      }
    }

    // Iteratively prune degree-1 dangling tails (e.g. overshoot or crossing tails)
    const adj = verts.map(() => new Set());
    for (const [u, v] of edges) {
      adj[u].add(v);
      adj[v].add(u);
    }
    const q = [];
    for (let i = 0; i < verts.length; i++) {
      if (adj[i].size === 1) q.push(i);
    }
    while (q.length > 0) {
      const u = q.pop();
      for (const v of adj[u]) {
        adj[v].delete(u);
        if (adj[v].size === 1) q.push(v);
      }
      adj[u].clear();
    }

    const dirAdj = verts.map((_, u) =>
      [...adj[u]].sort(
        (a, b) =>
          Math.atan2(verts[a][1] - verts[u][1], verts[a][0] - verts[u][0]) -
          Math.atan2(verts[b][1] - verts[u][1], verts[b][0] - verts[u][0])
      )
    );

    const usedDir = new Set();
    const faces = [];
    let outer = null;
    for (let u = 0; u < verts.length; u++) {
      for (const v of dirAdj[u]) {
        if (usedDir.has(`${u}->${v}`)) continue;
        const cycle = [];
        let curU = u;
        let curV = v;
        let safe = 0;
        while (safe++ < 50) {
          const k = `${curU}->${curV}`;
          if (usedDir.has(k)) break;
          usedDir.add(k);
          cycle.push(curU);
          const list = dirAdj[curV];
          if (list.length === 0) break;
          const backIdx = list.indexOf(curU);
          const nextV = list[(backIdx - 1 + list.length) % list.length];
          curU = curV;
          curV = nextV;
          if (curU === u && curV === v) break;
        }
        if (cycle.length >= 3 && curU === u && curV === v) {
          let area2 = 0;
          for (let i = 0; i < cycle.length; i++) {
            const p1 = verts[cycle[i]];
            const p2 = verts[cycle[(i + 1) % cycle.length]];
            area2 += p1[0] * p2[1] - p2[0] * p1[1];
          }
          const pts = cycle.map((idx) => verts[idx]);
          if (area2 > 1e-4) faces.push(pts);
          else if (area2 < -1e-4) outer = [...pts].reverse();
        }
      }
    }
    return { faces, outer };
  }

  function trySnapMatch(poly) {
    if (!poly) return null;
    const snapped2x = [];
    for (const [x, y] of poly) {
      const rx = Math.round(x * 2);
      const ry = Math.round(y * 2);
      if (rx < 0 || rx > 4 || ry < 0 || ry > 4 || Math.hypot(x - rx / 2, y - ry / 2) > 0.24) {
        return null;
      }
      if (
        snapped2x.length === 0 ||
        snapped2x[snapped2x.length - 1][0] !== rx ||
        snapped2x[snapped2x.length - 1][1] !== ry
      ) {
        snapped2x.push([rx, ry]);
      }
    }
    if (
      snapped2x.length >= 3 &&
      snapped2x[0][0] === snapped2x[snapped2x.length - 1][0] &&
      snapped2x[0][1] === snapped2x[snapped2x.length - 1][1]
    ) {
      snapped2x.pop();
    }
    if (snapped2x.length < 3) return null;
    const shape = SHAPE_BY_POLY_SIG.get(polySubEdges2x(snapped2x)) || null;
    if (!shape) return null;
    return { shape, poly: snapped2x.map(([rx, ry]) => [rx / 2, ry / 2]) };
  }

  function matchArrangement(segs) {
    const { faces, outer } = extractArrangement(segs);
    const matches = faces.map(trySnapMatch).filter(Boolean);
    if (matches.length === 1 && faces.length === 1) return matches[0];
    if (
      matches.length === faces.length &&
      matches.length > 0 &&
      new Set(matches.map((m) => m.shape.id)).size === 1
    ) {
      return matches[0];
    }
    return trySnapMatch(outer);
  }

  function matchRawPoints(pts) {
    if (pts.length < 3) return null;
    const simp = rdpSimplify(pts, 0.20);
    if (simp.length < 3) return null;
    const snapped = simp.map(([x, y]) => {
      const rx = Math.round(x * 2);
      const ry = Math.round(y * 2);
      if (rx >= 0 && rx <= 4 && ry >= 0 && ry <= 4 && Math.hypot(x - rx / 2, y - ry / 2) <= 0.24) {
        return [rx / 2, ry / 2];
      }
      return [x, y];
    });
    const dedup = [];
    for (const p of snapped) {
      if (
        dedup.length === 0 ||
        Math.hypot(p[0] - dedup[dedup.length - 1][0], p[1] - dedup[dedup.length - 1][1]) > 0.05
      ) {
        dedup.push(p);
      }
    }
    if (dedup.length < 3) return null;
    const segs = [];
    for (let i = 0; i < dedup.length - 1; i++) {
      let endPt = dedup[i + 1];
      if (i === dedup.length - 2) {
        if (Math.hypot(endPt[0] - dedup[0][0], endPt[1] - dedup[0][1]) <= 0.24) {
          endPt = dedup[0];
        } else {
          endPt = extendSegmentEnd(dedup[i], endPt, 0.22);
        }
      }
      segs.push([dedup[i], endPt]);
    }
    return matchArrangement(segs);
  }

  function getStrokeLength(pts) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    return len;
  }

  function pointToSegDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-8) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function hasDeepOffPathBend(segs, pts) {
    if (segs.length === 0 || pts.length < 3) return false;
    for (const [px, py] of pts) {
      let minD = Infinity;
      for (const [a, b] of segs) {
        const d = pointToSegDist(px, py, a[0], a[1], b[0], b[1]);
        if (d < minD) minD = d;
      }
      if (minD > 0.28) return true;
    }
    return false;
  }

  function evaluateLiveMatch() {
    liveMatchedShape = null;
    liveMatchedPoly = null;

    if (activePath.length >= 2) {
      const activeSegs = [];
      for (let i = 0; i < activePath.length - 1; i++) {
        activeSegs.push([ptOf(activePath[i]), ptOf(activePath[i + 1])]);
      }

      const sig = buildEdgeSet(activePath);
      const exact = SHAPE_BY_SIG.get(sig) || null;
      if (exact) {
        liveMatchedShape = exact;
      } else {
        const segs = [...activeSegs];
        if (pointerPos) {
          const lastPt = ptOf(activePath[activePath.length - 1]);
          const startPt = ptOf(activePath[0]);
          const pEnd = padToGrid(pointerPos);
          const distFromLast = Math.hypot(pEnd[0] - lastPt[0], pEnd[1] - lastPt[1]);
          if (distFromLast > 0.14) {
            if (distFromLast > 0.25 && Math.hypot(pEnd[0] - startPt[0], pEnd[1] - startPt[1]) <= 0.32) {
              segs.push([lastPt, startPt]);
            } else {
              segs.push([lastPt, extendSegmentEnd(lastPt, pEnd, 0.28)]);
            }
          }
        }
        const hit = matchArrangement(segs);
        if (hit) {
          liveMatchedShape = hit.shape;
          liveMatchedPoly = hit.poly;
        }
      }

      if (liveMatchedShape && !liveMatchedShape.bossOnly && hasDeepOffPathBend(activeSegs, rawPoints)) {
        const rawHit = rawPoints.length >= 3 ? matchRawPoints(rawPoints) : null;
        if (rawHit && rawHit.shape.bossOnly) {
          liveMatchedShape = rawHit.shape;
          liveMatchedPoly = rawHit.poly;
        }
      }
    }

    if (!liveMatchedShape && rawPoints.length >= 3) {
      const hit = matchRawPoints(rawPoints);
      if (hit) {
        liveMatchedShape = hit.shape;
        liveMatchedPoly = hit.poly;
      }
    }

    padCanvas.classList.toggle("matched", Boolean(liveMatchedShape));
  }

  function resetPadStroke() {
    isDrawing = false;
    activePath = [];
    usedEdges = new Set();
    rawPoints = [];
    pointerPos = null;
    liveMatchedShape = null;
    liveMatchedPoly = null;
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
    rawPoints = [padToGrid(pos)];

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

    const gPos = padToGrid(pos);
    const lastRaw = rawPoints[rawPoints.length - 1];
    if (!lastRaw || Math.hypot(gPos[0] - lastRaw[0], gPos[1] - lastRaw[1]) >= 0.04) {
      rawPoints.push(gPos);
    }

    if (activePath.length === 0) {
      const startHits = prevPos
        ? collectNodesAlongSegment(prevPos.x, prevPos.y, pos.x, pos.y, NODE_HIT_RADIUS)
        : collectNodesAlongSegment(pos.x, pos.y, pos.x, pos.y, NODE_HIT_RADIUS);
      if (startHits.length > 0) {
        appendNodeToPath(startHits[0].index);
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
    }

    evaluateLiveMatch();
  });

  function finishStroke() {
    if (!isDrawing) return;
    if (pointerPos) {
      const gPos = padToGrid(pointerPos);
      const lastRaw = rawPoints[rawPoints.length - 1];
      if (!lastRaw || Math.hypot(gPos[0] - lastRaw[0], gPos[1] - lastRaw[1]) >= 0.01) {
        rawPoints.push(gPos);
      }
    }
    evaluateLiveMatch();
    const matched = liveMatchedShape;
    const hadStroke = activePath.length >= 2 || getStrokeLength(rawPoints) >= 0.35;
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
      hp = 1,
      hitFlash = 0,
      alpha = 1,
      staged = false,
      isBoss = false,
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
    if (hitFlash > 0) {
      ctx.fillStyle = theme.hitFlashFill;
    } else {
      ctx.fillStyle = paper ? paper.fill : theme.shapeFill;
    }
    ctx.fill();

    // 3) Subtle tactile paper grain clipped inside the cutout
    if (piecePaperPattern && hitFlash === 0) {
      ctx.save();
      ctx.globalAlpha = (staged ? 0.42 : alpha) * 0.6;
      ctx.fillStyle = piecePaperPattern;
      ctx.fill();
      ctx.restore();
    }

    // Subtle bright paper sheen when matched on the pad
    if (isTargeted && hitFlash === 0) {
      ctx.fillStyle = theme.targetWash;
      ctx.fill();
    }

    // 3b) Inner golden frame clipped inside Boss cutouts
    if (isBoss) {
      ctx.save();
      tracePolyPath(ctx, vertsPx);
      ctx.clip();
      ctx.lineWidth = 7.5;
      ctx.lineJoin = "round";
      ctx.strokeStyle = theme.amber;
      ctx.stroke();
      ctx.restore();
      tracePolyPath(ctx, vertsPx);
    }

    // 4) Crisp cut-paper edge stroke
    ctx.lineWidth = isTargeted ? 2.75 : (isBoss ? 2.1 : 1.65);
    ctx.strokeStyle = isTargeted ? theme.targetBorder : (paper ? paper.stroke : theme.shapeStroke);
    ctx.lineJoin = "round";
    ctx.stroke();

    // 5) Folded / stitched crease for armored double-ply paper (hp > 1)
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
      ctx.strokeStyle = isTargeted
        ? theme.targetBorder
        : (paper ? paper.ink : theme.shapeStroke);
      ctx.globalAlpha = (staged ? 0.42 : alpha) * 0.72;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = staged ? 0.42 : alpha;
    }

    // 6) Subtle vertex guide dots so 3x3 geometry stays effortless to read
    if (!staged) {
      const dotColor = isTargeted
        ? theme.targetBorder
        : (paper ? paper.stroke : theme.shapeStroke);
      for (const [px, py] of vertsPx) {
        ctx.beginPath();
        ctx.arc(px, py, isTargeted ? 2.8 : (isBoss ? 3.1 : 1.9), 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
        if (isBoss) {
          ctx.beginPath();
          ctx.arc(px, py, 1.7, 0, Math.PI * 2);
          ctx.fillStyle = theme.amber;
          ctx.fill();
        }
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

    // Red pencil danger strip & dashed boundary
    boardCtx.fillStyle = theme.dangerFill;
    boardCtx.fillRect(GRID_X, DANGER_LINE_Y, GRID_COLS_U * CELL_U, BOARD_H - DANGER_LINE_Y);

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
      drawPolygonOnBoard(boardCtx, vertsPx, shape, {
        staged: true,
        isBoss: Boolean(p.isBoss),
      });
    }
    boardCtx.restore();

    // 2) Active playfield zone (draw non-targeted first so lifted targeted cutouts sit cleanly on top)
    boardCtx.save();
    boardCtx.beginPath();
    boardCtx.rect(0, GRID_Y, BOARD_W, BOARD_H - GRID_Y);
    boardCtx.clip();
    const targetedBatch = [];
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

      if (isTargeted) {
        targetedBatch.push({
          vertsPx,
          shape,
          hp: p.hp,
          hitFlash: p.hitFlash,
          isBoss: Boolean(p.isBoss),
        });
      } else {
        drawPolygonOnBoard(boardCtx, vertsPx, shape, {
          isTargeted: false,
          hp: p.hp,
          hitFlash: p.hitFlash,
          isBoss: Boolean(p.isBoss),
        });
      }
    }
    for (const item of targetedBatch) {
      drawPolygonOnBoard(boardCtx, item.vertsPx, item.shape, {
        isTargeted: true,
        hp: item.hp,
        hitFlash: item.hitFlash,
        isBoss: item.isBoss,
      });
    }
    boardCtx.restore();

    // Top ceiling anchor line
    boardCtx.fillStyle = theme.ceilingMask;
    boardCtx.fillRect(0, 0, BOARD_W, 12);

    boardCtx.strokeStyle = theme.ceilingLine;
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
      drawPolygonOnBoard(boardCtx, d.worldVerts, shape, {
        alpha: fade,
        isBoss: Boolean(d.isBoss),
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

    // Highlight matched crossing/non-dot polygon face directly on the pad
    if (liveMatchedPoly && liveMatchedPoly.length >= 3) {
      padCtx.save();
      padCtx.beginPath();
      liveMatchedPoly.forEach(([gx, gy], i) => {
        const pt = gridToPad(gx, gy);
        if (i === 0) padCtx.moveTo(pt.x, pt.y);
        else padCtx.lineTo(pt.x, pt.y);
      });
      padCtx.closePath();
      if (matchedPaper) {
        padCtx.globalAlpha = 0.24;
        padCtx.fillStyle = matchedPaper.fill;
        padCtx.fill();
        padCtx.globalAlpha = 1;
      }
      padCtx.lineJoin = "round";
      padCtx.lineCap = "round";
      padCtx.strokeStyle = strokeOuter;
      padCtx.lineWidth = 8.5;
      padCtx.stroke();
      padCtx.strokeStyle = strokeInner;
      padCtx.lineWidth = 5;
      padCtx.stroke();

      for (const [gx, gy] of liveMatchedPoly) {
        const isGridDot = Math.abs(gx - Math.round(gx)) < 1e-6 && Math.abs(gy - Math.round(gy)) < 1e-6;
        if (!isGridDot) {
          const pt = gridToPad(gx, gy);
          padCtx.beginPath();
          padCtx.arc(pt.x, pt.y, 6.5, 0, Math.PI * 2);
          padCtx.fillStyle = theme.amber;
          padCtx.strokeStyle = strokeOuter;
          padCtx.lineWidth = 2;
          padCtx.fill();
          padCtx.stroke();
        }
      }
      padCtx.restore();
    }

    // Subtle freehand trace for non-dot paths or off-dot starts
    if (rawPoints.length >= 2) {
      padCtx.save();
      padCtx.beginPath();
      rawPoints.forEach(([gx, gy], i) => {
        const pt = gridToPad(gx, gy);
        if (i === 0) padCtx.moveTo(pt.x, pt.y);
        else padCtx.lineTo(pt.x, pt.y);
      });
      padCtx.lineCap = "round";
      padCtx.lineJoin = "round";
      padCtx.globalAlpha = activePath.length === 0 ? 0.72 : 0.24;
      padCtx.strokeStyle = strokeInner;
      padCtx.lineWidth = activePath.length === 0 ? 4.5 : 3;
      padCtx.stroke();
      padCtx.restore();
    }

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
      if (matchedPaper && !liveMatchedPoly) {
        padCtx.strokeStyle = strokeOuter;
        padCtx.lineWidth = 8.5;
        padCtx.stroke();
        padCtx.strokeStyle = strokeInner;
        padCtx.lineWidth = 5;
        padCtx.stroke();
      } else {
        padCtx.globalAlpha = liveMatchedPoly ? 0.45 : 1;
        padCtx.strokeStyle = strokeInner;
        padCtx.lineWidth = liveMatchedPoly ? 3.5 : 6;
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

    if (gameState === "playing" && stepAnimProgress < 1) {
      stepAnimProgress = Math.min(1, stepAnimProgress + simDt / 0.18);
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
