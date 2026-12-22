"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";

const DATASETS = [
  { id: "circle", label: "Circle" },
  { id: "xor", label: "XOR" },
  { id: "gauss", label: "Gaussian" },
  { id: "spiral", label: "Spiral" },
];

const FEATURE_NAMES = ["X₁", "X₂", "X₁²", "X₂²", "X₁X₂"];
const LEARNING_RATES = [0.001, 0.003, 0.03, 0.1, 0.3];

function rnd(a, b) {
  return a + (b - a) * Math.random();
}

function gaussRand() {
  let u = 0;
  let v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function activate(z, act) {
  if (act === "relu") return Math.max(0, z);
  if (act === "sigmoid") return 1 / (1 + Math.exp(-z));
  return Math.tanh(z);
}

function dact(a, act) {
  if (act === "relu") return a > 0 ? 1 : 0;
  if (act === "sigmoid") return a * (1 - a);
  return 1 - a * a;
}

function extractFeatures(p, enabled) {
  const f = [];
  if (enabled[0]) f.push(p.x);
  if (enabled[1]) f.push(p.y);
  if (enabled[2]) f.push(p.x * p.x);
  if (enabled[3]) f.push(p.y * p.y);
  if (enabled[4]) f.push(p.x * p.y);
  return f;
}

function rgbArr(v) {
  const clamped = Math.max(-1, Math.min(1, v));
  if (clamped >= 0) {
    return [255 - 225 * clamped, 255 - 135 * clamped, 255 - 35 * clamped];
  }
  const t = -clamped;
  return [255 - 15 * t, 255 - 85 * t, 255 - 225 * t];
}

function rgb(v) {
  return `rgb(${rgbArr(v).map(Math.round).join(",")})`;
}

function generateDataset(ds, noise, ratio) {
  const n = 400;
  const data = [];
  for (let i = 0; i < n; i++) {
    let x;
    let y;
    let lab;
    if (ds === "circle") {
      x = rnd(-1, 1);
      y = rnd(-1, 1);
      lab = x * x + y * y < 0.45 ? 1 : 0;
    } else if (ds === "xor") {
      x = rnd(-1, 1);
      y = rnd(-1, 1);
      lab = x * y > 0 ? 1 : 0;
    } else if (ds === "gauss") {
      const c = Math.random() < 0.5 ? 1 : 0;
      const m = c ? 0.45 : -0.45;
      x = m + 0.28 * gaussRand();
      y = m + 0.28 * gaussRand();
      lab = c;
    } else {
      const c = i % 2;
      const r = 0.08 + 0.9 * Math.random();
      const th = 3.5 * r * Math.PI + c * Math.PI;
      x = r * Math.cos(th);
      y = r * Math.sin(th);
      lab = c;
    }
    const j = (noise / 100) * 0.25;
    x += j * gaussRand();
    y += j * gaussRand();
    data.push({ x, y, lab });
  }
  data.sort(() => Math.random() - 0.5);
  const nTr = Math.round((n * ratio) / 100);
  return {
    data,
    trainSet: data.slice(0, nTr),
    testSet: data.slice(nTr),
  };
}

function initWeights(inputCount, hidden) {
  const sizes = [inputCount, ...hidden, 1];
  const W = [];
  const B = [];
  for (let l = 0; l < sizes.length - 1; l++) {
    const nin = sizes[l];
    const nout = sizes[l + 1];
    const s = Math.sqrt(6 / (nin + nout));
    W.push(
      Array.from({ length: nout }, () =>
        Array.from({ length: nin }, () => rnd(-s, s))
      )
    );
    B.push(new Array(nout).fill(0));
  }
  return { W, B };
}

function forwardPass(f, W, B, act) {
  const acts = [f];
  let a = f;
  for (let l = 0; l < W.length; l++) {
    const isOut = l === W.length - 1;
    const z = W[l].map((row, j) => {
      let s = B[l][j];
      for (let i = 0; i < row.length; i++) s += row[i] * a[i];
      return s;
    });
    a = isOut ? z.map((v) => 1 / (1 + Math.exp(-v))) : z.map((v) => activate(v, act));
    acts.push(a);
  }
  return acts;
}

function evalDataset(set, W, B, features, act) {
  if (!set.length) return { loss: 0, acc: 0 };
  let L = 0;
  let c = 0;
  for (const s of set) {
    const acts = forwardPass(extractFeatures(s, features), W, B, act);
    const p = acts[acts.length - 1][0];
    const q = Math.min(Math.max(p, 1e-7), 1 - 1e-7);
    L += -(s.lab * Math.log(q) + (1 - s.lab) * Math.log(1 - q));
    if ((p > 0.5) === (s.lab === 1)) c++;
  }
  return { loss: L / set.length, acc: c / set.length };
}

export default function NeuralNetworkPlayground() {
  const [ds, setDs] = useState("circle");
  const [noise, setNoise] = useState(0);
  const [ratio, setRatio] = useState(50);
  const [features, setFeatures] = useState([true, true, false, false, false]);
  const [hidden, setHidden] = useState([4, 2]);
  const [act, setAct] = useState("tanh");
  const [lr, setLr] = useState(0.03);
  const [batch, setBatch] = useState(10);
  const [playing, setPlaying] = useState(false);

  const [stats, setStats] = useState({
    iter: 0,
    tr: { loss: 0, acc: 0 },
    te: { loss: 0, acc: 0 },
  });
  const [netSnapshot, setNetSnapshot] = useState(null);

  const boundaryRef = useRef(null);
  const lossRef = useRef(null);
  const offscreenRef = useRef(null);

  const engineRef = useRef({
    ds: "circle",
    noise: 0,
    ratio: 50,
    features: [true, true, false, false, false],
    hidden: [4, 2],
    act: "tanh",
    lr: 0.03,
    batch: 10,
    playing: false,
    data: [],
    trainSet: [],
    testSet: [],
    W: [],
    B: [],
    ptr: 0,
    iter: 0,
    hist: { tr: [], te: [] },
    last: { tr: { loss: 0, acc: 0 }, te: { loss: 0, acc: 0 } },
    frameN: 0,
  });

  const drawCanvasesAndNet = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.W.length) return;

    // 1. Update SVG snapshot
    const sizes = [eng.W[0][0].length, ...eng.hidden, 1];
    const probe = eng.trainSet[0] || eng.data[0] || { x: 0, y: 0 };
    const acts = forwardPass(
      extractFeatures(probe, eng.features),
      eng.W,
      eng.B,
      eng.act
    );
    setNetSnapshot({
      sizes,
      W: eng.W.map((layer) => layer.map((row) => [...row])),
      acts,
      names: FEATURE_NAMES.filter((_, k) => eng.features[k]),
    });

    // 2. Decision boundary canvas
    const bc = boundaryRef.current;
    if (bc) {
      const bctx = bc.getContext("2d");
      const G = 60;
      if (!offscreenRef.current) {
        const off = document.createElement("canvas");
        off.width = G;
        off.height = G;
        offscreenRef.current = {
          canvas: off,
          ctx: off.getContext("2d"),
          img: off.getContext("2d").createImageData(G, G),
        };
      }
      const { canvas: off, ctx: octx, img } = offscreenRef.current;
      for (let gy = 0; gy < G; gy++) {
        for (let gx = 0; gx < G; gx++) {
          const x = -1.1 + (2.2 * (gx + 0.5)) / G;
          const y = 1.1 - (2.2 * (gy + 0.5)) / G;
          const out = forwardPass(
            extractFeatures({ x, y }, eng.features),
            eng.W,
            eng.B,
            eng.act
          );
          const p = out[out.length - 1][0];
          const c = rgbArr(2 * p - 1);
          const k = (gy * G + gx) * 4;
          img.data[k] = c[0];
          img.data[k + 1] = c[1];
          img.data[k + 2] = c[2];
          img.data[k + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      bctx.drawImage(off, 0, 0, 300, 300);

      const mapPt = (x, y) => [((x + 1.1) / 2.2) * 300, ((1.1 - y) / 2.2) * 300];
      const drawPts = (arr, alpha) => {
        for (const p of arr) {
          const [px, py] = mapPt(p.x, p.y);
          bctx.beginPath();
          bctx.arc(px, py, 4, 0, 2 * Math.PI);
          bctx.fillStyle = p.lab
            ? `rgba(30,110,220,${alpha})`
            : `rgba(240,170,30,${alpha})`;
          bctx.fill();
          bctx.lineWidth = 1;
          bctx.strokeStyle = `rgba(255,255,255,${alpha})`;
          bctx.stroke();
        }
      };
      drawPts(eng.trainSet, 1);
      drawPts(eng.testSet, 0.55);
    }

    // 3. Loss curve canvas
    const lc = lossRef.current;
    if (lc) {
      const lctx = lc.getContext("2d");
      const w = lc.width;
      const h = lc.height;
      const pad = 34;
      lctx.clearRect(0, 0, w, h);
      lctx.fillStyle = "#fbfcfe";
      lctx.fillRect(0, 0, w, h);
      const ymax = Math.max(0.8, ...eng.hist.tr, ...eng.hist.te);
      lctx.strokeStyle = "#d6dce8";
      lctx.fillStyle = "#64748b";
      lctx.font = "11px sans-serif";
      for (let t = 0; t <= 4; t++) {
        const y = h - pad - ((h - 2 * pad) * t) / 4;
        lctx.beginPath();
        lctx.moveTo(pad, y);
        lctx.lineTo(w - 10, y);
        lctx.stroke();
        lctx.fillText(((ymax * t) / 4).toFixed(2), 2, y + 4);
      }
      const plot = (arr, color) => {
        if (arr.length < 2) return;
        lctx.beginPath();
        arr.forEach((v, i) => {
          const x = pad + ((w - pad - 10) * i) / (arr.length - 1);
          const y = h - pad - ((h - 2 * pad) * v) / ymax;
          if (i) lctx.lineTo(x, y);
          else lctx.moveTo(x, y);
        });
        lctx.strokeStyle = color;
        lctx.lineWidth = 2;
        lctx.stroke();
      };
      plot(eng.hist.tr, "#0033a0");
      plot(eng.hist.te, "#e0a100");
      lctx.fillStyle = "#64748b";
      lctx.fillText("training steps →", w - 118, h - 10);
    }

    // 4. Stats
    setStats({
      iter: eng.iter,
      tr: { ...eng.last.tr },
      te: { ...eng.last.te },
    });
  }, []);

  const recordMetrics = useCallback(() => {
    const eng = engineRef.current;
    eng.last = {
      tr: evalDataset(eng.trainSet, eng.W, eng.B, eng.features, eng.act),
      te: evalDataset(eng.testSet, eng.W, eng.B, eng.features, eng.act),
    };
    eng.hist.tr.push(eng.last.tr.loss);
    eng.hist.te.push(eng.last.te.loss);
    if (eng.hist.tr.length > 800) {
      eng.hist.tr.shift();
      eng.hist.te.shift();
    }
  }, []);

  const resetWeights = useCallback(() => {
    const eng = engineRef.current;
    const inputCount = eng.features.filter(Boolean).length;
    const { W, B } = initWeights(inputCount, eng.hidden);
    eng.W = W;
    eng.B = B;
    eng.iter = 0;
    eng.ptr = 0;
    eng.hist = { tr: [], te: [] };
    recordMetrics();
    drawCanvasesAndNet();
  }, [recordMetrics, drawCanvasesAndNet]);

  const rebuildDataAndReset = useCallback(
    (nextDs, nextNoise, nextRatio) => {
      const eng = engineRef.current;
      const generated = generateDataset(nextDs, nextNoise, nextRatio);
      eng.data = generated.data;
      eng.trainSet = generated.trainSet;
      eng.testSet = generated.testSet;
      eng.ptr = 0;
      resetWeights();
    },
    [resetWeights]
  );

  const runTrainStep = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.trainSet.length) return;
    const bs = Math.min(eng.batch, eng.trainSet.length);
    const sampleBatch = [];
    for (let i = 0; i < bs; i++) {
      sampleBatch.push(eng.trainSet[eng.ptr]);
      eng.ptr = (eng.ptr + 1) % eng.trainSet.length;
    }

    const gW = eng.W.map((m) => m.map((r) => r.map(() => 0)));
    const gB = eng.B.map((v) => v.map(() => 0));

    for (const s of sampleBatch) {
      const acts = forwardPass(
        extractFeatures(s, eng.features),
        eng.W,
        eng.B,
        eng.act
      );
      let delta = [acts[acts.length - 1][0] - s.lab];
      for (let l = eng.W.length - 1; l >= 0; l--) {
        const aPrev = acts[l];
        for (let j = 0; j < eng.W[l].length; j++) {
          gB[l][j] += delta[j];
          for (let i = 0; i < aPrev.length; i++) {
            gW[l][j][i] += delta[j] * aPrev[i];
          }
        }
        if (l > 0) {
          const nd = new Array(aPrev.length).fill(0);
          for (let i = 0; i < aPrev.length; i++) {
            let g = 0;
            for (let j = 0; j < eng.W[l].length; j++) {
              g += eng.W[l][j][i] * delta[j];
            }
            nd[i] = g * dact(aPrev[i], eng.act);
          }
          delta = nd;
        }
      }
    }

    const k = eng.lr / sampleBatch.length;
    for (let l = 0; l < eng.W.length; l++) {
      for (let j = 0; j < eng.W[l].length; j++) {
        eng.B[l][j] -= k * gB[l][j];
        for (let i = 0; i < eng.W[l][j].length; i++) {
          eng.W[l][j][i] -= k * gW[l][j][i];
        }
      }
    }
    eng.iter++;
  }, []);

  // Initialize once on mount
  useEffect(() => {
    rebuildDataAndReset("circle", 0, 50);
  }, [rebuildDataAndReset]);

  // Animation loop only while playing
  useEffect(() => {
    engineRef.current.playing = playing;
    if (!playing) return;
    let rafId;
    const loop = () => {
      if (!engineRef.current.playing) return;
      for (let i = 0; i < 3; i++) runTrainStep();
      if (engineRef.current.frameN % 3 === 0) recordMetrics();
      engineRef.current.frameN++;
      drawCanvasesAndNet();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playing, runTrainStep, recordMetrics, drawCanvasesAndNet]);

  // Handlers
  const handleSelectDataset = (id) => {
    setDs(id);
    engineRef.current.ds = id;
    rebuildDataAndReset(id, engineRef.current.noise, engineRef.current.ratio);
  };

  const handleNoiseChange = (val) => {
    setNoise(val);
    engineRef.current.noise = val;
    rebuildDataAndReset(engineRef.current.ds, val, engineRef.current.ratio);
  };

  const handleRatioChange = (val) => {
    setRatio(val);
    engineRef.current.ratio = val;
    rebuildDataAndReset(engineRef.current.ds, engineRef.current.noise, val);
  };

  const handleNewData = () => {
    rebuildDataAndReset(
      engineRef.current.ds,
      engineRef.current.noise,
      engineRef.current.ratio
    );
  };

  const handleToggleFeature = (idx) => {
    const next = [...features];
    next[idx] = !next[idx];
    if (!next.some(Boolean)) return;
    setFeatures(next);
    engineRef.current.features = next;
    resetWeights();
  };

  const handleAdjustNeurons = (layerIdx, delta) => {
    const next = [...hidden];
    next[layerIdx] = Math.max(1, Math.min(8, next[layerIdx] + delta));
    setHidden(next);
    engineRef.current.hidden = next;
    resetWeights();
  };

  const handleAddLayer = () => {
    if (hidden.length >= 4) return;
    const next = [...hidden, 3];
    setHidden(next);
    engineRef.current.hidden = next;
    resetWeights();
  };

  const handleRemoveLayer = () => {
    if (!hidden.length) return;
    const next = hidden.slice(0, -1);
    setHidden(next);
    engineRef.current.hidden = next;
    resetWeights();
  };

  const handleActChange = (val) => {
    setAct(val);
    engineRef.current.act = val;
    resetWeights();
  };

  const handleLrChange = (val) => {
    setLr(val);
    engineRef.current.lr = val;
  };

  const handleBatchChange = (val) => {
    setBatch(val);
    engineRef.current.batch = val;
  };

  const handleStep = () => {
    runTrainStep();
    recordMetrics();
    drawCanvasesAndNet();
  };

  // Precompute SVG coordinates
  const svgElements = (() => {
    if (!netSnapshot) return null;
    const { sizes, W, acts, names } = netSnapshot;
    const X = sizes.map((_, l) => 70 + l * (580 / Math.max(1, sizes.length - 1)));
    const Y = sizes.map((n) =>
      n === 1 ? [150] : Array.from({ length: n }, (_, i) => 30 + (i * 240) / (n - 1))
    );

    const lines = [];
    for (let l = 0; l < W.length; l++) {
      for (let j = 0; j < W[l].length; j++) {
        for (let i = 0; i < W[l][j].length; i++) {
          const w = W[l][j][i];
          lines.push(
            <line
              key={`w-${l}-${j}-${i}`}
              x1={X[l]}
              y1={Y[l][i]}
              x2={X[l + 1]}
              y2={Y[l + 1][j]}
              stroke={w >= 0 ? "#1e6edc" : "#f0a500"}
              strokeWidth={Number((0.5 + Math.min(3, Math.abs(w) * 2.5)).toFixed(2))}
              opacity={Number(Math.min(0.9, 0.12 + Math.abs(w) * 0.6).toFixed(2))}
            />
          );
        }
      }
    }

    const circles = [];
    for (let l = 0; l < sizes.length; l++) {
      for (let i = 0; i < sizes[l]; i++) {
        const v =
          l === sizes.length - 1 ? 2 * acts[acts.length - 1][0] - 1 : acts[l][i];
        circles.push(
          <circle
            key={`n-${l}-${i}`}
            cx={X[l]}
            cy={Y[l][i]}
            r={14}
            fill={rgb(v)}
            stroke="#0c2340"
            strokeWidth={1.5}
          />
        );
      }
    }

    return (
      <>
        {lines}
        {circles}
        {names.map((name, i) => (
          <text
            key={`lbl-${name}`}
            x={X[0] - 28}
            y={Y[0][i] + 4}
            fontSize="12"
            fontWeight="600"
            textAnchor="end"
            fill="#0c2340"
          >
            {name}
          </text>
        ))}
        <text
          x={X[sizes.length - 1] + 22}
          y={154}
          fontSize="12"
          fontWeight="600"
          fill="#0c2340"
        >
          P(class 1)
        </text>
        {sizes.slice(1, -1).map((n, idx) => (
          <text
            key={`hl-${idx}`}
            x={X[idx + 1]}
            y={292}
            fontSize="12"
            textAnchor="middle"
            fill="#475569"
          >
            {n} {n === 1 ? "neuron" : "neurons"}
          </text>
        ))}
      </>
    );
  })();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-5 items-start">
      {/* Left Controls Column */}
      <aside className="flex flex-col gap-4">
        {/* Data Panel */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-3">
            Data
          </h3>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {DATASETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectDataset(item.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  ds === item.id
                    ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                    : "bg-[#0c2340] text-white hover:bg-[#0033a0]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <label className="block text-xs font-medium text-[#334155] mb-2">
            Noise: <strong className="text-[#0c2340]">{noise}%</strong>
            <input
              type="range"
              min="0"
              max="50"
              value={noise}
              onChange={(e) => handleNoiseChange(Number(e.target.value))}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <label className="block text-xs font-medium text-[#334155] mb-3">
            Train / test split:{" "}
            <strong className="text-[#0c2340]">{ratio}%</strong>
            <input
              type="range"
              min="10"
              max="90"
              value={ratio}
              onChange={(e) => handleRatioChange(Number(e.target.value))}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <button
            type="button"
            onClick={handleNewData}
            className="w-full px-3 py-1.5 rounded-lg bg-[#ffd100] text-[#0c2340] text-xs font-bold hover:bg-[#f1c400] transition-colors cursor-pointer"
          >
            New dataset
          </button>
        </div>

        {/* Features Panel */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-2.5">
            Features
          </h3>
          <div className="flex flex-wrap lg:flex-col gap-2">
            {FEATURE_NAMES.map((name, idx) => (
              <label
                key={name}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#1e293b] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={features[idx]}
                  onChange={() => handleToggleFeature(idx)}
                  className="rounded accent-[#0033a0] w-3.5 h-3.5"
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Network Panel */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-2.5">
            Network
          </h3>
          <div className="space-y-2 mb-3">
            {hidden.map((n, l) => (
              <div
                key={l}
                className="flex items-center justify-between text-xs text-[#1e293b]"
              >
                <span>
                  Hidden layer {l + 1}:{" "}
                  <strong className="text-[#0c2340]">{n}</strong>
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleAdjustNeurons(l, -1)}
                    aria-label={`Remove neuron from hidden layer ${l + 1}`}
                    className="w-6 h-6 rounded bg-[#0c2340] hover:bg-[#0033a0] text-white font-bold text-xs flex items-center justify-center cursor-pointer"
                  >
                    &minus;
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustNeurons(l, 1)}
                    aria-label={`Add neuron to hidden layer ${l + 1}`}
                    className="w-6 h-6 rounded bg-[#0c2340] hover:bg-[#0033a0] text-white font-bold text-xs flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={handleAddLayer}
              disabled={hidden.length >= 4}
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0033a0] hover:bg-[#003087] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              + Layer
            </button>
            <button
              type="button"
              onClick={handleRemoveLayer}
              disabled={hidden.length === 0}
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0c2340] hover:bg-[#003087] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              &minus; Layer
            </button>
          </div>
          <label className="block text-xs font-medium text-[#334155]">
            Activation
            <select
              value={act}
              onChange={(e) => handleActChange(e.target.value)}
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] bg-white text-xs text-[#0c2340] font-medium focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
            >
              <option value="tanh">tanh</option>
              <option value="relu">ReLU</option>
              <option value="sigmoid">sigmoid</option>
            </select>
          </label>
        </div>

        {/* Training Panel */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#ffd100]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-2.5">
            Training
          </h3>
          <label className="block text-xs font-medium text-[#334155] mb-2.5">
            Learning rate
            <select
              value={lr}
              onChange={(e) => handleLrChange(Number(e.target.value))}
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] bg-white text-xs text-[#0c2340] font-medium focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
            >
              {LEARNING_RATES.map((rate) => (
                <option key={rate} value={rate}>
                  {rate}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-[#334155] mb-3">
            Batch size: <strong className="text-[#0c2340]">{batch}</strong>
            <input
              type="range"
              min="1"
              max="50"
              value={batch}
              onChange={(e) => handleBatchChange(Number(e.target.value))}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                playing
                  ? "bg-[#ffd100] text-[#0c2340]"
                  : "bg-[#0033a0] text-white hover:bg-[#003087]"
              }`}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="px-3 py-2 rounded-lg bg-[#0c2340] text-white text-xs font-semibold hover:bg-[#0033a0] transition-colors cursor-pointer"
            >
              Step
            </button>
            <button
              type="button"
              onClick={resetWeights}
              className="w-full px-3 py-1.5 rounded-lg bg-[#edf1f8] text-[#0c2340] text-xs font-semibold hover:bg-[#dde4f2] transition-colors cursor-pointer"
            >
              Reset weights
            </button>
          </div>
        </div>
      </aside>

      {/* Right Visualization Column */}
      <div className="flex flex-col gap-5 min-w-0">
        {/* Network SVG Panel */}
        <div className="bg-white rounded-2xl p-5 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-3">
            Network: color = activation &bull; line = weight (blue positive, gold negative)
          </h3>
          <svg
            viewBox="0 0 760 300"
            className="w-full h-auto block bg-[#fbfcfe] rounded-xl border border-[#e2e8f0]"
            role="img"
            aria-label="Live neural network architecture and weight visualization"
          >
            {svgElements}
          </svg>
        </div>

        {/* Boundary, Loss, and Status Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[auto_1fr_220px] gap-5">
          {/* Decision Boundary */}
          <div className="bg-white rounded-2xl p-5 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0] flex flex-col items-center">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-3 self-start">
              Decision Boundary
            </h3>
            <canvas
              ref={boundaryRef}
              width={300}
              height={300}
              className="rounded-xl border border-[#cbd5e1] max-w-full h-auto"
            />
            <div className="flex items-center gap-4 text-xs text-[#334155] mt-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#1e6edc] inline-block" />
                Class 1
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#f0a500] inline-block" />
                Class 0
              </span>
            </div>
          </div>

          {/* Loss Curve */}
          <div className="bg-white rounded-2xl p-5 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0] flex flex-col">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-3">
              Loss
            </h3>
            <canvas
              ref={lossRef}
              width={380}
              height={300}
              className="rounded-xl border border-[#cbd5e1] w-full h-auto"
            />
            <div className="flex items-center gap-4 text-xs text-[#334155] mt-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#0033a0] inline-block" />
                Train
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#e0a100] inline-block" />
                Test
              </span>
            </div>
          </div>

          {/* Status */}
          <div className="bg-white rounded-2xl p-5 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#ffd100] md:col-span-2 xl:col-span-1">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-3">
              Status
            </h3>
            <dl className="space-y-2.5 text-sm text-[#334155]">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#64748b]">
                  Iteration
                </dt>
                <dd className="text-xl font-bold text-[#0c2340] tabular-nums">
                  {stats.iter}
                </dd>
              </div>
              <div className="pt-2 border-t border-[#e2e8f0]">
                <dt className="text-xs uppercase tracking-wider text-[#64748b]">
                  Train
                </dt>
                <dd className="font-semibold text-[#0c2340] tabular-nums">
                  Loss {stats.tr.loss.toFixed(3)} &bull;{" "}
                  {(stats.tr.acc * 100).toFixed(0)}% acc
                </dd>
              </div>
              <div className="pt-2 border-t border-[#e2e8f0]">
                <dt className="text-xs uppercase tracking-wider text-[#64748b]">
                  Test
                </dt>
                <dd className="font-semibold text-[#0c2340] tabular-nums">
                  Loss {stats.te.loss.toFixed(3)} &bull;{" "}
                  {(stats.te.acc * 100).toFixed(0)}% acc
                </dd>
              </div>
              <div className="pt-2 border-t border-[#e2e8f0]">
                <dt className="text-xs uppercase tracking-wider text-[#64748b]">
                  Hidden Layers
                </dt>
                <dd className="font-semibold text-[#0033a0]">
                  {hidden.length ? hidden.join(" → ") : "None (single neuron)"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
