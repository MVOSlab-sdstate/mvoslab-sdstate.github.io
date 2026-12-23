"use client";
import React, { useState, useRef, useCallback, useEffect } from "react";

const ORT_CDN_BASE = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/";
const ORT_SCRIPT_URL = `${ORT_CDN_BASE}ort.min.js`;

const SAMPLE_ASSETS = {
  modelUrl: "/yolo-samples/weed-detection-best.onnx",
  modelLabel: "weed-detection-best.onnx",
  yamlUrl: "/yolo-samples/weed-data.yaml",
  yamlLabel: "weed-data.yaml",
  imageUrl: "/yolo-samples/weed-sample-field.jpg",
  imageLabel: "weed-sample-field.jpg",
};

const COCO_SK = [
  [16, 14], [14, 12], [17, 15], [15, 13], [12, 13],
  [6, 12], [7, 13], [6, 7], [6, 8], [7, 9], [8, 10], [9, 11],
  [2, 3], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7],
];

const MIN_CAND = 0.05;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function hsl2rgb(h, s, l) {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n) =>
    ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255].map(Math.round);
}

function colorOf(c) {
  return hsl2rgb((c * 137.508) % 360, 85, 55);
}

function parseNames(text) {
  const clean = (s) =>
    s
      .replace(/#.*$/, "")
      .trim()
      .replace(/^['"]|['"]$/g, "")
      .trim();
  const lines = text.replace(/\r/g, "").split("\n");
  const i = lines.findIndex((l) => /^\s*names\s*:/.test(l));
  if (i < 0) {
    return lines
      .filter((l) => !/^\s*#/.test(l) && !/^\s*[\w.]+\s*:/.test(l))
      .map((l) => clean(l.replace(/^\s*-\s*/, "")))
      .filter(Boolean);
  }
  const rest = lines[i]
    .replace(/^\s*names\s*:/, "")
    .replace(/#.*$/, "")
    .trim();
  if (rest.startsWith("[")) {
    let s = rest;
    let j = i;
    while (!s.includes("]") && j + 1 < lines.length) {
      j++;
      s += " " + lines[j].replace(/#.*$/, "");
    }
    s = s.slice(s.indexOf("[") + 1, s.lastIndexOf("]"));
    return s.split(",").map(clean).filter(Boolean);
  }
  if (rest.startsWith("{")) {
    let s = rest;
    let j = i;
    while (!s.includes("}") && j + 1 < lines.length) {
      j++;
      s += " " + lines[j].replace(/#.*$/, "");
    }
    const out = [];
    s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"))
      .split(",")
      .forEach((t) => {
        const idx = t.indexOf(":");
        if (idx > -1) {
          const k = clean(t.slice(0, idx));
          const v = clean(t.slice(idx + 1));
          if (/^\d+$/.test(k) && v) out[Number(k)] = v;
        }
      });
    return Array.from(out, (x) => x ?? "");
  }
  const out = [];
  for (let j = i + 1; j < lines.length; j++) {
    const l = lines[j];
    if (l.trim() === "" || /^\s*#/.test(l)) continue;
    let m = l.match(/^\s*['"]?(\d+)['"]?\s*:\s*(.+)$/);
    if (m) {
      out[Number(m[1])] = clean(m[2]);
      continue;
    }
    m = l.match(/^\s*-\s*(.+)$/);
    if (m) {
      const val = clean(m[1]);
      if (val) out.push(val);
      continue;
    }
    break;
  }
  return Array.from(out, (x) => x ?? "");
}

function iouOf(a, b) {
  const x1 = Math.max(a.x1, b.x1);
  const y1 = Math.max(a.y1, b.y1);
  const x2 = Math.min(a.x2, b.x2);
  const y2 = Math.min(a.y2, b.y2);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const ua =
    (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
  return ua > 0 ? inter / ua : 0;
}

function buildMask(d, proto) {
  const HW = 160 * 160;
  const m = new Uint8Array(HW);
  for (let p = 0; p < HW; p++) {
    let s = 0;
    for (let k = 0; k < 32; k++) s += d.coef[k] * proto[k * HW + p];
    m[p] = s > 0 ? 1 : 0;
  }
  return m;
}

let ortPromise = null;
function loadOrt() {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser required"));
  if (window.ort) {
    window.ort.env.wasm.wasmPaths = ORT_CDN_BASE;
    window.ort.env.wasm.numThreads = 1;
    return Promise.resolve(window.ort);
  }
  if (!ortPromise) {
    ortPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${ORT_SCRIPT_URL}"]`);
      if (existing) {
        existing.addEventListener("load", () => {
          window.ort.env.wasm.wasmPaths = ORT_CDN_BASE;
          window.ort.env.wasm.numThreads = 1;
          resolve(window.ort);
        });
        existing.addEventListener("error", () =>
          reject(new Error("Failed to load ONNX Runtime Web"))
        );
        return;
      }
      const script = document.createElement("script");
      script.src = ORT_SCRIPT_URL;
      script.async = true;
      script.onload = () => {
        window.ort.env.wasm.wasmPaths = ORT_CDN_BASE;
        window.ort.env.wasm.numThreads = 1;
        resolve(window.ort);
      };
      script.onerror = () => reject(new Error("Failed to load ONNX Runtime Web"));
      document.head.appendChild(script);
    });
  }
  return ortPromise;
}

export default function YoloModelTester() {
  const [taskSetting, setTaskSetting] = useState("auto");
  const [insize, setInsize] = useState(640);
  const [namesText, setNamesText] = useState("");
  const [classNames, setClassNames] = useState([]);
  const [conf, setConf] = useState(0.25);
  const [iou, setIou] = useState(0.45);
  const [maskOp, setMaskOp] = useState(0.45);
  const [maxDet, setMaxDet] = useState(100);
  const [showLabels, setShowLabels] = useState(true);
  const [classVis, setClassVis] = useState({});

  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLabel, setModelLabel] = useState("");
  const [loadingModel, setLoadingModel] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [modelError, setModelError] = useState("");
  const [outInfo, setOutInfo] = useState([]);
  const [inferError, setInferError] = useState("");
  const [hasImage, setHasImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [resultView, setResultView] = useState(null);

  const canvasRef = useRef(null);
  const imgInputRef = useRef(null);
  const sessionRef = useRef(null);
  const imgRef = useRef(null);
  const imgUrlRef = useRef(null);
  const rawRef = useRef(null);
  const ppRef = useRef(null);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (imgUrlRef.current) URL.revokeObjectURL(imgUrlRef.current);
    };
  }, []);

  const nameOf = useCallback(
    (c, namesOverride) => {
      const list = namesOverride ?? classNames;
      return list[c] || `class ${c}`;
    },
    [classNames]
  );

  const guessTask = useCallback((info, namesList) => {
    if (info.some((o) => o.dims.length === 4)) return "segment";
    const o = info.find((item) => item.dims.length === 3);
    if (!o) return "classify";
    if (o.dims[2] === 6) return "detect";
    const F = Math.min(o.dims[1], o.dims[2]);
    if (namesList.length ? F - 55 === namesList.length : F === 56) return "pose";
    return "detect";
  }, []);

  const resolvedTask =
    taskSetting === "auto" ? guessTask(outInfo, classNames) : taskSetting;

  const expectedNC = (() => {
    if (!outInfo.length) return null;
    if (resolvedTask === "classify") return outInfo[0] ? outInfo[0].dims[1] : null;
    const o = outInfo.find((item) => item.dims.length === 3);
    if (!o || o.dims[2] === 6) return null;
    const F = Math.min(o.dims[1], o.dims[2]);
    return resolvedTask === "segment"
      ? F - 36
      : resolvedTask === "pose"
      ? F - 55
      : F - 4;
  })();

  const boxImg = (d, meta) => {
    if (!meta || meta.sc === undefined) {
      return [d.x1, d.y1, d.x2, d.y2].map(Math.round);
    }
    return [
      (d.x1 - meta.px) / meta.sc,
      (d.y1 - meta.py) / meta.sc,
      (d.x2 - meta.px) / meta.sc,
      (d.y2 - meta.py) / meta.sc,
    ].map((v) => Math.round(v));
  };

  const redraw = useCallback(
    (overrides = {}) => {
      const img = imgRef.current;
      const cv = canvasRef.current;
      if (!img || !cv) return;

      const curConf = overrides.conf ?? conf;
      const curIou = overrides.iou ?? iou;
      const curMaskOp = overrides.maskOp ?? maskOp;
      const curMaxDet = overrides.maxDet ?? maxDet;
      const curShowLabels = overrides.showLabels ?? showLabels;
      const curClassVis = overrides.classVis ?? classVis;
      const curNames = overrides.classNames ?? classNames;

      const ctx = cv.getContext("2d");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      const raw = rawRef.current;
      if (!raw) {
        ppRef.current = null;
        setResultView(null);
        return;
      }

      const { task, meta, S } = raw;

      if (task === "classify") {
        let p = Array.from(Object.values(raw.out)[0].data);
        const sum = p.reduce((a, b) => a + b, 0);
        if (Math.abs(sum - 1) > 0.02 || p.some((v) => v < 0)) {
          const m = Math.max(...p);
          const e = p.map((v) => Math.exp(v - m));
          const z = e.reduce((a, b) => a + b, 0);
          p = e.map((v) => v / z);
        }
        ppRef.current = { task, probs: p, meta };

        const idx = p
          .map((_, i) => i)
          .sort((a, b) => p[b] - p[a])
          .slice(0, 5);
        const fs = Math.max(18, cv.width / 22);
        const txt = `${nameOf(idx[0], curNames)} ${(p[idx[0]] * 100).toFixed(1)}%`;
        ctx.font = `bold ${fs}px sans-serif`;
        ctx.fillStyle = "#0c2340";
        ctx.fillRect(0, 0, ctx.measureText(txt).width + 24, fs + 14);
        ctx.fillStyle = "#ffd100";
        ctx.fillText(txt, 12, fs + 2);

        setResultView({
          type: "classify",
          top5: idx.map((i) => ({
            cls: i,
            name: nameOf(i, curNames),
            prob: p[i],
          })),
        });
        return;
      }

      // Build candidates once per inference
      if (!raw.cands) {
        const pred = Object.values(raw.out).find((t) => t.dims.length === 3);
        const proto = Object.values(raw.out).find((t) => t.dims.length === 4);
        const d = pred.dims;
        const P = pred.data;
        const cands = [];
        let nc = curNames.length;

        if (d[2] === 6 && d[1] !== 6) {
          for (let r = 0; r < d[1]; r++) {
            const b = r * 6;
            const sc = P[b + 4];
            if (sc < MIN_CAND) continue;
            cands.push({
              x1: P[b],
              y1: P[b + 1],
              x2: P[b + 2],
              y2: P[b + 3],
              score: sc,
              cls: Math.round(P[b + 5]),
            });
          }
          if (!nc && cands.length) {
            nc = Math.max(...cands.map((c) => c.cls)) + 1;
          }
        } else {
          const transposed = d[2] < d[1];
          const F = transposed ? d[2] : d[1];
          const A = transposed ? d[1] : d[2];
          nc = task === "segment" ? F - 36 : task === "pose" ? F - 55 : F - 4;
          const kOff = 4 + nc;
          const get = (f, a) => (transposed ? P[a * F + f] : P[f * A + a]);
          for (let a = 0; a < A; a++) {
            let best = -1;
            let bc = 0;
            for (let c = 0; c < nc; c++) {
              const s = get(4 + c, a);
              if (s > best) {
                best = s;
                bc = c;
              }
            }
            if (best < MIN_CAND) continue;
            const cx = get(0, a);
            const cy = get(1, a);
            const w = get(2, a);
            const h = get(3, a);
            const det = {
              x1: cx - w / 2,
              y1: cy - h / 2,
              x2: cx + w / 2,
              y2: cy + h / 2,
              score: best,
              cls: bc,
            };
            if (task === "segment") {
              det.coef = new Float32Array(32);
              for (let k = 0; k < 32; k++) det.coef[k] = get(kOff + k, a);
            }
            if (task === "pose") {
              det.kp = new Float32Array(51);
              for (let k = 0; k < 51; k++) det.kp[k] = get(kOff + k, a);
            }
            cands.push(det);
          }
        }
        cands.sort((p, q) => q.score - p.score);
        raw.cands = { cands, proto: proto ? proto.data : null, nc: Math.max(0, nc) };
      }

      const kept = [];
      for (const c of raw.cands.cands) {
        if (c.score < curConf) break;
        if (kept.length >= curMaxDet) break;
        if (kept.every((k) => k.cls !== c.cls || iouOf(k, c) < curIou)) {
          kept.push(c);
        }
      }

      const pp = {
        task,
        meta,
        dets: kept,
        proto: raw.cands.proto,
        nc: raw.cands.nc,
      };
      ppRef.current = pp;

      const W = cv.width;
      const lw = Math.max(2, W / 350);
      const fs = Math.max(12, W / 45);
      const vis = pp.dets.filter((d) => curClassVis[d.cls] !== false);
      const toImg = (x, y) => [(x - meta.px) / meta.sc, (y - meta.py) / meta.sc];

      if (pp.task === "segment" && pp.proto) {
        const mc = document.createElement("canvas");
        mc.width = S;
        mc.height = S;
        const mctx = mc.getContext("2d");
        const id = mctx.createImageData(S, S);
        const buf = id.data;
        const alpha = Math.round(curMaskOp * 255);
        for (const d of vis) {
          if (!d.mask) d.mask = buildMask(d, pp.proto);
          const [r, g, b] = colorOf(d.cls);
          const x0 = clamp(Math.floor(d.x1), 0, S - 1);
          const x1 = clamp(Math.ceil(d.x2), 0, S - 1);
          const y0 = clamp(Math.floor(d.y1), 0, S - 1);
          const y1 = clamp(Math.ceil(d.y2), 0, S - 1);
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const pi =
                clamp(Math.floor((y * 160) / S), 0, 159) * 160 +
                clamp(Math.floor((x * 160) / S), 0, 159);
              if (d.mask[pi]) {
                const idx = (y * S + x) * 4;
                buf[idx] = r;
                buf[idx + 1] = g;
                buf[idx + 2] = b;
                buf[idx + 3] = alpha;
              }
            }
          }
        }
        mctx.putImageData(id, 0, 0);
        ctx.drawImage(mc, -meta.px / meta.sc, -meta.py / meta.sc, S / meta.sc, S / meta.sc);
      }

      for (const d of vis) {
        const [x1, y1] = toImg(d.x1, d.y1);
        const [x2, y2] = toImg(d.x2, d.y2);
        const [r, g, b] = colorOf(d.cls);
        const col = `rgb(${r},${g},${b})`;
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        if (curShowLabels) {
          const txt = `${nameOf(d.cls, curNames)} ${(d.score * 100).toFixed(0)}%`;
          ctx.font = `bold ${fs}px sans-serif`;
          const tw = ctx.measureText(txt).width;
          ctx.fillStyle = col;
          ctx.fillRect(x1, y1 - fs - 4, tw + 8, fs + 4);
          ctx.fillStyle = r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#000" : "#fff";
          ctx.fillText(txt, x1 + 4, y1 - 4);
        }
        if (pp.task === "pose" && d.kp) {
          const pts = [];
          for (let j = 0; j < 17; j++) {
            const v = d.kp[3 * j + 2];
            pts[j] = v >= 0.5 ? toImg(d.kp[3 * j], d.kp[3 * j + 1]) : null;
          }
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(1, lw / 2);
          for (const [a, bb] of COCO_SK) {
            const p1 = pts[a - 1];
            const p2 = pts[bb - 1];
            if (p1 && p2) {
              ctx.beginPath();
              ctx.moveTo(p1[0], p1[1]);
              ctx.lineTo(p2[0], p2[1]);
              ctx.stroke();
            }
          }
          ctx.fillStyle = "#fff";
          for (const p of pts) {
            if (p) {
              ctx.beginPath();
              ctx.arc(p[0], p[1], lw, 0, 2 * Math.PI);
              ctx.fill();
            }
          }
        }
      }

      const counts = new Array(pp.nc).fill(0);
      pp.dets.forEach((d) => {
        if (d.cls < pp.nc) counts[d.cls]++;
      });

      setResultView({
        type: "detections",
        nc: pp.nc,
        counts,
        rows: vis.slice(0, 300).map((d) => ({
          cls: d.cls,
          name: nameOf(d.cls, curNames),
          score: d.score,
          box: boxImg(d, meta),
        })),
      });
    },
    [conf, iou, maskOp, maxDet, showLabels, classVis, classNames, nameOf]
  );

  const runInference = useCallback(
    async (overrides = {}) => {
      const session = sessionRef.current;
      const img = imgRef.current;
      if (!session || !img) return;
      setInferError("");
      try {
        const ort = await loadOrt();
        const S = Number(overrides.insize ?? insize) || 640;
        const info = overrides.outInfo ?? outInfo;
        const namesList = overrides.classNames ?? classNames;
        const tChoice = overrides.taskSetting ?? taskSetting;
        const t = tChoice === "auto" ? guessTask(info, namesList) : tChoice;

        const c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const x = c.getContext("2d");
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        let meta = {};
        if (t === "classify") {
          const sc = S / Math.min(w, h);
          const dw = w * sc;
          const dh = h * sc;
          x.drawImage(img, (S - dw) / 2, (S - dh) / 2, dw, dh);
        } else {
          const sc = Math.min(S / w, S / h);
          const nw = w * sc;
          const nh = h * sc;
          const px = (S - nw) / 2;
          const py = (S - nh) / 2;
          x.fillStyle = "rgb(114,114,114)";
          x.fillRect(0, 0, S, S);
          x.drawImage(img, px, py, nw, nh);
          meta = { sc, px, py };
        }
        const d = x.getImageData(0, 0, S, S).data;
        const N = S * S;
        const tensor = new Float32Array(3 * N);
        for (let p = 0; p < N; p++) {
          tensor[p] = d[p * 4] / 255;
          tensor[N + p] = d[p * 4 + 1] / 255;
          tensor[2 * N + p] = d[p * 4 + 2] / 255;
        }

        const res = await session.run({
          [session.inputNames[0]]: new ort.Tensor("float32", tensor, [1, 3, S, S]),
        });
        rawRef.current = { task: t, S, meta, out: res, cands: null };
        redraw(overrides);
      } catch (e) {
        setInferError(`Inference failed: ${e.message}`);
      }
    },
    [insize, outInfo, classNames, taskSetting, guessTask, redraw]
  );

  const loadModelBuffer = async (buffer, label, runOpts = {}) => {
    setLoadingModel(true);
    setModelError("");
    try {
      const ort = await loadOrt();
      const session = await ort.InferenceSession.create(buffer, {
        executionProviders: ["wasm"],
      });
      const S = Number(insize) || 640;
      const res = await session.run({
        [session.inputNames[0]]: new ort.Tensor(
          "float32",
          new Float32Array(3 * S * S),
          [1, 3, S, S]
        ),
      });
      const info = Object.entries(res).map(([name, t]) => ({
        name,
        dims: t.dims,
      }));
      sessionRef.current = session;
      setOutInfo(info);
      setModelLabel(label || "model.onnx");
      setModelLoaded(true);
      if (imgRef.current && !runOpts.skipAutoRun) {
        await runInference({ outInfo: info, ...runOpts });
      }
      return info;
    } catch (e) {
      sessionRef.current = null;
      setModelLoaded(false);
      setModelLabel("");
      setOutInfo([]);
      setModelError(`Could not load the model: ${e.message}`);
      return null;
    } finally {
      setLoadingModel(false);
    }
  };

  const handleModelUpload = async (file) => {
    if (!file) return;
    await loadModelBuffer(await file.arrayBuffer(), file.name);
  };

  const handleLoadSampleModel = async (runOpts = {}) => {
    setLoadingModel(true);
    setModelError("");
    try {
      const resp = await fetch(SAMPLE_ASSETS.modelUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const buffer = await resp.arrayBuffer();
      return await loadModelBuffer(buffer, SAMPLE_ASSETS.modelLabel, runOpts);
    } catch (e) {
      setLoadingModel(false);
      setModelError(`Could not fetch sample model: ${e.message}`);
      return null;
    }
  };

  const loadImageUrl = (url, { isObjectUrl = false, skipAutoRun = false, runOpts = {} } = {}) =>
    new Promise((resolve, reject) => {
      if (imgUrlRef.current) {
        URL.revokeObjectURL(imgUrlRef.current);
        imgUrlRef.current = null;
      }
      if (isObjectUrl) imgUrlRef.current = url;
      const im = new window.Image();
      im.onload = () => {
        imgRef.current = im;
        rawRef.current = null;
        setHasImage(true);
        if (!skipAutoRun) {
          if (sessionRef.current) {
            runInference(runOpts);
          } else {
            redraw(runOpts);
          }
        }
        resolve(im);
      };
      im.onerror = () => reject(new Error("Failed to load image"));
      im.src = url;
    });

  const handleImageFile = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    loadImageUrl(url, { isObjectUrl: true }).catch(() => {});
  };

  const handleLoadSampleImage = async (opts = {}) => {
    try {
      await loadImageUrl(SAMPLE_ASSETS.imageUrl, opts);
    } catch (e) {
      setInferError(`Could not load sample image: ${e.message}`);
    }
  };

  const handleApplyNames = (textOverride, { skipAutoRun = false } = {}) => {
    const parsed = parseNames(textOverride ?? namesText);
    setClassNames(parsed);
    setClassVis({});
    if (!skipAutoRun && sessionRef.current && imgRef.current) {
      runInference({ classNames: parsed, classVis: {} });
    }
    return parsed;
  };

  const handleNamesFile = async (file) => {
    if (!file) return;
    const txt = await file.text();
    setNamesText(txt);
    handleApplyNames(txt);
  };

  const handleLoadSampleYaml = async ({ skipAutoRun = false } = {}) => {
    try {
      const resp = await fetch(SAMPLE_ASSETS.yamlUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const txt = await resp.text();
      setNamesText(txt);
      return handleApplyNames(txt, { skipAutoRun });
    } catch (e) {
      setInferError(`Could not load sample YAML: ${e.message}`);
      return [];
    }
  };

  const handleLoadDemo = async () => {
    if (loadingDemo) return;
    setLoadingDemo(true);
    setInferError("");
    try {
      const [parsedNames] = await Promise.all([
        handleLoadSampleYaml({ skipAutoRun: true }),
        handleLoadSampleImage({ skipAutoRun: true }),
      ]);
      const info = await handleLoadSampleModel({
        skipAutoRun: true,
        classNames: parsedNames,
        classVis: {},
      });
      if (info && imgRef.current) {
        await runInference({
          outInfo: info,
          classNames: parsedNames,
          classVis: {},
        });
      }
    } finally {
      setLoadingDemo(false);
    }
  };

  const handleDownloadJson = () => {
    const pp = ppRef.current;
    if (!pp) return;
    let payload;
    if (pp.task === "classify") {
      payload = {
        task: "classify",
        probabilities: pp.probs.map((p, i) => ({ class: nameOf(i), score: p })),
      };
    } else {
      payload = {
        task: pp.task,
        detections: pp.dets
          .filter((d) => classVis[d.cls] !== false)
          .map((d) => ({
            class: nameOf(d.cls),
            score: Number(d.score.toFixed(4)),
            box_xyxy: boxImg(d, pp.meta),
          })),
      };
    }
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "predictions.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      {/* Quick-Start Pretrained Demo Bar */}
      <div className="bg-gradient-to-r from-[#0c2340] via-[#003087] to-[#0c2340] text-white rounded-2xl p-4 sm:p-5 shadow-md ring-1 ring-[#0033a0]/20 border-b-4 border-[#ffd100]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffd100] mb-1">
              Quick Start &bull; AST 426L Weed Detection Sample
            </p>
            <p className="text-sm font-semibold text-white">
              Try our pretrained MVOS Lab weed-detection YOLO model right away
            </p>
            <p className="text-xs text-[#cbd5e1] mt-1">
              Includes 4 classes (<code>reference</code>, <code>waterhemp</code>,{" "}
              <code>foxtail</code>, <code>dandelion</code>), sample <code>data.yaml</code>, and a field test image.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadDemo}
              disabled={loadingDemo || loadingModel}
              className="px-4 py-2 rounded-lg bg-[#ffd100] hover:bg-[#f1c400] disabled:opacity-60 text-[#0c2340] text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              {loadingDemo ? "Loading Demo…" : "Load Full Demo (Model + YAML + Image)"}
            </button>
            <a
              href={SAMPLE_ASSETS.modelUrl}
              download="best.onnx"
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              best.onnx
            </a>
            <a
              href={SAMPLE_ASSETS.yamlUrl}
              download="data.yaml"
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              data.yaml
            </a>
            <a
              href={SAMPLE_ASSETS.imageUrl}
              download="sample-field.jpg"
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              sample.jpg
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
      {/* Left Controls Column */}
      <aside className="flex flex-col gap-4">
        {/* 1. Model */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0]">
              1. Model (.onnx)
            </h3>
            <button
              type="button"
              onClick={() => handleLoadSampleModel()}
              disabled={loadingModel || loadingDemo}
              className="text-[11px] font-semibold text-[#0033a0] hover:text-[#0c2340] underline underline-offset-2 disabled:opacity-50 cursor-pointer"
            >
              Load sample model
            </button>
          </div>
          <input
            type="file"
            accept=".onnx"
            onChange={(e) => handleModelUpload(e.target.files?.[0])}
            className="block w-full text-xs text-[#334155] file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0033a0] file:text-white hover:file:bg-[#003087] file:cursor-pointer"
          />
          <div className="mt-2.5 text-xs leading-relaxed">
            {loadingModel && (
              <p className="text-[#0033a0] font-medium">Loading model&hellip;</p>
            )}
            {modelError && <p className="text-[#b00020] font-medium">{modelError}</p>}
            {!loadingModel && !modelError && !modelLoaded && (
              <p className="text-[#64748b]">
                No model loaded. Upload your <code>.onnx</code> file or click <strong>Load sample model</strong>.
              </p>
            )}
            {!loadingModel && !modelError && modelLoaded && (
              <div className="space-y-1 text-[#1e293b]">
                <p>
                  <strong className="text-[#0033a0]">Loaded:</strong>{" "}
                  <span className="font-mono text-[11px]">{modelLabel}</span> ({insize}&times;{insize})
                </p>
                <p className="text-[#475569] break-words">
                  Outputs:{" "}
                  {outInfo.map((o) => `${o.name} [${o.dims.join("×")}]`).join(", ")}
                </p>
                <p>
                  Task: <strong className="text-[#0c2340]">{resolvedTask}</strong>
                </p>
                {expectedNC != null &&
                  classNames.length > 0 &&
                  expectedNC !== classNames.length && (
                    <p className="text-[#9a5b00] font-medium">
                      Model has {expectedNC} classes, but {classNames.length} names were given.
                    </p>
                  )}
                {expectedNC != null && classNames.length === 0 && (
                  <p className="text-[#64748b]">
                    Model has {expectedNC} classes. Add names in step 3.
                  </p>
                )}
              </div>
            )}
          </div>
          <details className="mt-3 text-xs text-[#475569]">
            <summary className="cursor-pointer font-semibold text-[#0033a0] hover:text-[#0c2340]">
              How to export best.pt to ONNX
            </summary>
            <div className="mt-2 space-y-1.5 bg-[#f8fafc] rounded-lg p-2.5 border border-[#e2e8f0]">
              <p>Run once on your computer, then upload the resulting <code>.onnx</code> file:</p>
              <p className="font-mono text-[11px] bg-white px-2 py-1 rounded border border-[#e2e8f0] text-[#0c2340]">
                pip install ultralytics
              </p>
              <p className="font-mono text-[11px] bg-white px-2 py-1 rounded border border-[#e2e8f0] text-[#0c2340]">
                yolo export model=best.pt format=onnx imgsz=640
              </p>
              <p className="text-[11px]">
                Use the same <code>imgsz</code> you trained with. Keep default FP32 export (not half precision).
              </p>
            </div>
          </details>
        </div>

        {/* 2. Task */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-2.5">
            2. Task
          </h3>
          <select
            value={taskSetting}
            onChange={(e) => {
              const val = e.target.value;
              setTaskSetting(val);
              if (sessionRef.current && imgRef.current) {
                runInference({ taskSetting: val });
              }
            }}
            className="w-full px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] bg-white text-xs text-[#0c2340] font-medium focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
          >
            <option value="auto">Auto-detect</option>
            <option value="detect">Object detection</option>
            <option value="segment">Segmentation</option>
            <option value="pose">Pose estimation</option>
            <option value="classify">Classification</option>
          </select>
          <label className="block text-xs font-medium text-[#334155] mt-3">
            Input size (px)
            <input
              type="number"
              value={insize}
              min="32"
              step="32"
              onChange={(e) => {
                const val = Number(e.target.value);
                setInsize(val);
                if (sessionRef.current && imgRef.current && val >= 32) {
                  runInference({ insize: val });
                }
              }}
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] bg-white text-xs text-[#0c2340] font-medium focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
            />
          </label>
        </div>

        {/* 3. Class names */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0]">
              3. Class Names
            </h3>
            <button
              type="button"
              onClick={() => handleLoadSampleYaml()}
              className="text-[11px] font-semibold text-[#0033a0] hover:text-[#0c2340] underline underline-offset-2 cursor-pointer"
            >
              Load sample YAML
            </button>
          </div>
          <textarea
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            placeholder="One name per line, or paste the contents of data.yaml"
            className="w-full h-24 p-2 rounded-lg border border-[#cbd5e1] text-xs font-mono text-[#0c2340] focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
          />
          <input
            type="file"
            accept=".yaml,.yml,.txt"
            onChange={(e) => handleNamesFile(e.target.files?.[0])}
            className="mt-2 block w-full text-xs text-[#334155] file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#edf1f8] file:text-[#0c2340] hover:file:bg-[#dde4f2] file:cursor-pointer"
          />
          <button
            type="button"
            onClick={() => handleApplyNames()}
            className="mt-2.5 w-full px-3 py-1.5 rounded-lg bg-[#ffd100] text-[#0c2340] text-xs font-bold hover:bg-[#f1c400] transition-colors cursor-pointer"
          >
            Apply names
          </button>
          {classNames.length > 0 && (
            <p className="mt-2 text-[11px] font-medium text-[#0033a0] bg-[#edf1f8] rounded-lg px-2.5 py-1.5">
              Extracted {classNames.length} {classNames.length === 1 ? "class" : "classes"}:{" "}
              <span className="font-mono text-[#0c2340]">
                {classNames.slice(0, 8).join(", ")}
                {classNames.length > 8 ? ` (+${classNames.length - 8} more)` : ""}
              </span>
            </p>
          )}
          <p className="mt-2 text-[11px] text-[#64748b] leading-relaxed">
            Upload your dataset&apos;s <code>data.yaml</code> or <code>names.txt</code>, or type names directly. Class names are extracted automatically from YAML lists, dicts, or plain text.
          </p>
        </div>

        {/* 4. Settings */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-2.5">
            4. Settings
          </h3>
          <label className="block text-xs font-medium text-[#334155] mb-2">
            Confidence: <strong className="text-[#0c2340]">{conf.toFixed(2)}</strong>
            <input
              type="range"
              min="0.05"
              max="0.95"
              step="0.05"
              value={conf}
              onChange={(e) => {
                const v = Number(e.target.value);
                setConf(v);
                redraw({ conf: v });
              }}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <label className="block text-xs font-medium text-[#334155] mb-2">
            IoU threshold: <strong className="text-[#0c2340]">{iou.toFixed(2)}</strong>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={iou}
              onChange={(e) => {
                const v = Number(e.target.value);
                setIou(v);
                redraw({ iou: v });
              }}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <label className="block text-xs font-medium text-[#334155] mb-2">
            Mask opacity: <strong className="text-[#0c2340]">{maskOp.toFixed(2)}</strong>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={maskOp}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMaskOp(v);
                redraw({ maskOp: v });
              }}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <label className="block text-xs font-medium text-[#334155] mb-2.5">
            Max detections: <strong className="text-[#0c2340]">{maxDet}</strong>
            <input
              type="range"
              min="1"
              max="300"
              step="1"
              value={maxDet}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMaxDet(v);
                redraw({ maxDet: v });
              }}
              className="w-full mt-1 accent-[#0033a0]"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1e293b] cursor-pointer">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => {
                const checked = e.target.checked;
                setShowLabels(checked);
                redraw({ showLabels: checked });
              }}
              className="rounded accent-[#0033a0] w-3.5 h-3.5"
            />
            Show labels
          </label>
        </div>

        {/* 5. Image */}
        <div className="bg-white rounded-2xl p-4 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#ffd100]">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0]">
              5. Image
            </h3>
            <button
              type="button"
              onClick={() => handleLoadSampleImage()}
              className="text-[11px] font-semibold text-[#0033a0] hover:text-[#0c2340] underline underline-offset-2 cursor-pointer"
            >
              Load sample image
            </button>
          </div>
          <div
            role="button"
            tabIndex={0}
            onClick={() => imgInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                imgInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleImageFile(e.dataTransfer.files?.[0]);
            }}
            className={`border-2 border-dashed rounded-xl p-5 text-center text-xs font-medium cursor-pointer transition-colors ${
              isDragging
                ? "border-[#0033a0] bg-[#edf1f8] text-[#0c2340]"
                : "border-[#94a3b8] bg-[#f8fafc] text-[#475569] hover:border-[#0033a0] hover:text-[#0c2340]"
            }`}
          >
            Click or drop an image here
          </div>
          <input
            ref={imgInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleImageFile(e.target.files?.[0])}
            className="hidden"
          />
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={() => runInference()}
              disabled={!modelLoaded || !hasImage}
              className="flex-1 px-3 py-2 rounded-lg bg-[#0033a0] hover:bg-[#003087] disabled:opacity-45 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Run model
            </button>
            {resultView && (
              <button
                type="button"
                onClick={handleDownloadJson}
                className="px-3 py-2 rounded-lg bg-[#edf1f8] hover:bg-[#dde4f2] text-[#0c2340] text-xs font-semibold transition-colors cursor-pointer"
              >
                JSON
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Right Canvas & Results Column */}
      <div className="flex flex-col gap-5 min-w-0">
        <div className="bg-white rounded-2xl p-5 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#0033a0]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0]">
              Inference Preview
            </h3>
            {!hasImage && (
              <span className="text-xs text-[#64748b]">
                Upload an .onnx model &amp; test image to begin
              </span>
            )}
          </div>
          <div className="relative flex items-center justify-center bg-[#f8fafc] rounded-xl border border-[#e2e8f0] overflow-hidden min-h-[320px]">
            <canvas
              ref={canvasRef}
              width={640}
              height={420}
              className={`max-w-full h-auto block ${hasImage ? "" : "opacity-0 absolute"}`}
            />
            {!hasImage && (
              <div className="text-center px-6 py-12 max-w-md">
                <p className="text-sm font-semibold text-[#0c2340]">
                  Ready for in-browser YOLO inference
                </p>
                <p className="text-xs text-[#64748b] mt-1.5 leading-relaxed">
                  Supports Ultralytics YOLOv8 / YOLO11 ONNX models for{" "}
                  <strong>Object Detection</strong>, <strong>Segmentation</strong>,{" "}
                  <strong>Pose Estimation</strong>, and <strong>Classification</strong>.
                  Your model and images never leave your browser.
                </p>
              </div>
            )}
          </div>

          {resultView?.type === "classify" && (
            <div className="mt-4 pt-4 border-t border-[#e2e8f0]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0033a0] mb-2">
                Top 5 Predictions
              </p>
              <div className="space-y-2">
                {resultView.top5.map((item) => (
                  <div
                    key={item.cls}
                    className="grid grid-cols-[120px_1fr_54px] gap-3 items-center text-xs"
                  >
                    <span className="font-medium text-[#0c2340] truncate">
                      {item.name}
                    </span>
                    <div className="h-3 rounded-full bg-[#edf1f8] overflow-hidden">
                      <div
                        className="h-full bg-[#ffd100] rounded-full"
                        style={{ width: `${(item.prob * 100).toFixed(1)}%` }}
                      />
                    </div>
                    <strong className="text-right text-[#0c2340] tabular-nums">
                      {(item.prob * 100).toFixed(1)}%
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-md ring-1 ring-[#0033a0]/10 border-t-4 border-[#ffd100]">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0033a0] mb-3">
            Detections &amp; Class Filter
          </h3>

          {inferError && (
            <p className="text-xs font-medium text-[#b00020] mb-3">{inferError}</p>
          )}

          {!resultView && !inferError && (
            <p className="text-xs text-[#64748b]">
              Detection boxes, confidence scores, and per-class toggles will appear here after running a model.
            </p>
          )}

          {resultView?.type === "detections" && (
            <div className="space-y-4">
              {resultView.nc > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#0c2340] mb-2">
                    Classes <span className="font-normal text-[#64748b]">(tick to show or hide)</span>
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {Array.from({ length: resultView.nc }, (_, c) => {
                      const [r, g, b] = colorOf(c);
                      const checked = classVis[c] !== false;
                      return (
                        <label
                          key={c}
                          className="inline-flex items-center gap-1.5 text-xs text-[#1e293b] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const nextVis = { ...classVis, [c]: e.target.checked };
                              setClassVis(nextVis);
                              redraw({ classVis: nextVis });
                            }}
                            className="rounded accent-[#0033a0]"
                          />
                          <span
                            className="inline-block w-3 h-3 rounded-sm"
                            style={{ backgroundColor: `rgb(${r},${g},${b})` }}
                          />
                          <span>
                            {nameOf(c)} ({resultView.counts[c] || 0})
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-bold text-[#0c2340] mb-2">
                  {resultView.rows.length}{" "}
                  {resultView.rows.length === 1 ? "detection" : "detections"}
                </p>
                {resultView.rows.length === 0 ? (
                  <p className="text-xs text-[#64748b]">
                    Nothing above the confidence threshold.
                  </p>
                ) : (
                  <div className="overflow-x-auto max-h-72 overflow-y-auto border border-[#e2e8f0] rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#f8fafc] sticky top-0 text-[#0c2340]">
                        <tr>
                          <th className="py-2 px-3 font-semibold border-b border-[#e2e8f0]">
                            Class
                          </th>
                          <th className="py-2 px-3 font-semibold border-b border-[#e2e8f0]">
                            Score
                          </th>
                          <th className="py-2 px-3 font-semibold border-b border-[#e2e8f0]">
                            Box (x1, y1, x2, y2)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {resultView.rows.map((row, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-[#f1f5f9] last:border-0 hover:bg-[#f8fafc]"
                          >
                            <td className="py-1.5 px-3 font-medium text-[#0c2340]">
                              {row.name}
                            </td>
                            <td className="py-1.5 px-3 tabular-nums text-[#334155]">
                              {(row.score * 100).toFixed(1)}%
                            </td>
                            <td className="py-1.5 px-3 font-mono text-[11px] text-[#475569]">
                              {row.box.join(", ")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
