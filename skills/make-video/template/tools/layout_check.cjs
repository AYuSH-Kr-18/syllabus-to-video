/**
 * Run Remotion layout/overlap checks (and optional PNG still capture) inside one Chromium session.
 * Called by tools/check.py; reads JSON spec from argv[2].
 */
const fs = require("node:fs");
const path = require("node:path");

const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const rrPath = path.join(spec.studioDir, "node_modules", "@remotion", "renderer");
const rr = require(rrPath);
const { setPropsAndEnv } = require(path.join(rrPath, "dist", "set-props-and-env"));
const { seekToFrame } = require(path.join(rrPath, "dist", "seek-to-frame"));
const { takeFrame } = require(path.join(rrPath, "dist", "take-frame"));

function auditFrame(subtitlesEnabled) {
  const issues = [];
  const effOpacity = (el) => {
    let op = 1;
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden") return 0;
      op *= parseFloat(cs.opacity || "1");
      if (op < 0.25) return 0;
    }
    return op;
  };
  const tightTextRect = (el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    const rects = [...r.getClientRects()].filter((x) => x.width > 0.5 && x.height > 0.5);
    if (!rects.length) return el.getBoundingClientRect();
    const left = Math.min(...rects.map((x) => x.left));
    const top = Math.min(...rects.map((x) => x.top));
    const right = Math.max(...rects.map((x) => x.right));
    const bottom = Math.max(...rects.map((x) => x.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };
  const toRect = (r) => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
  const intersect = (a, b) => {
    const left = Math.max(a.left, b.left), top = Math.max(a.top, b.top);
    const right = Math.min(a.right, b.right), bottom = Math.min(a.bottom, b.bottom);
    return { w: right - left, h: bottom - top };
  };
  const padRect = (r, px, py = px) => ({ left: r.left - px, top: r.top - py, right: r.right + px, bottom: r.bottom + py, width: r.width + 2 * px, height: r.height + 2 * py });
  const strictlyInside = (inner, outer, m = 3) =>
    inner.left >= outer.left + m && inner.right <= outer.right - m && inner.top >= outer.top + m && inner.bottom <= outer.bottom - m;
  const segIntersectsRect = (x1, y1, x2, y2, r) => {
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const checks = [[-dx, x1 - r.left], [dx, r.right - x1], [-dy, y1 - r.top], [dy, r.bottom - y1]];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-6) { if (q < 0) return false; }
      else {
        const t = q / p;
        if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
        else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
    }
    return t0 <= t1;
  };
  const describe = (kind, el) => {
    const name = el.getAttribute("data-name");
    if (name) return `${kind}(${name})`;
    const txt = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 36);
    return txt ? `${kind}("${txt}")` : kind;
  };

  const isMapScreen = !!document.querySelector('[data-ui="chapter-map"]');
  const skipKinds = new Set(["layout", "svg-under", "svg-over", "chapter-map", "decor", "mark", "draw", "facts", "arrow"]);
  const textKinds = new Set(["text", "path-label", "header", "scene3d-label"]);
  const boxKinds = new Set(["card", "code", "terminal", "bubble", "diamond", "fact-card", "path-label"]);
  const subCheckKinds = new Set(["text", "card", "code", "terminal", "bubble", "diamond", "think", "fact-card", "checklist-row", "scene3d-label"]);
  const vessels = new Set(["glass", "bowl"]);

  const items = [];
  const arrows = [];
  let headerRect = null;
  const factRects = [];

  for (const el of document.querySelectorAll("[data-ui]")) {
    const kind = el.getAttribute("data-ui");
    if (!effOpacity(el)) continue;
    if (kind === "arrow") {
      const f = (el.getAttribute("data-from") || "").split(",").map(Number);
      const t = (el.getAttribute("data-to") || "").split(",").map(Number);
      const svg = el.closest("svg");
      const sr = svg ? svg.getBoundingClientRect() : { left: 0, top: 0 };
      if (f.length === 2 && t.length === 2) {
        arrows.push({ el, from: [sr.left + f[0], sr.top + f[1]], to: [sr.left + t[0], sr.top + t[1]], width: Number(el.getAttribute("data-width") || 10) });
      }
      continue;
    }
    if (skipKinds.has(kind)) continue;
    const rect = textKinds.has(kind) ? tightTextRect(el) : toRect(el.getBoundingClientRect());
    if (rect.width < 1 || rect.height < 1) continue;
    if (kind === "header") headerRect = headerRect ? {
      left: Math.min(headerRect.left, rect.left), top: Math.min(headerRect.top, rect.top),
      right: Math.max(headerRect.right, rect.right), bottom: Math.max(headerRect.bottom, rect.bottom),
      width: 0, height: 0,
    } : rect;
    if (kind === "fact-card") factRects.push(rect);
    if (kind === "scene3d-label") {
      const parent3d = el.closest('[data-scene3d="true"]');
      if (parent3d && !strictlyInside(rect, toRect(parent3d.getBoundingClientRect()), 2)) {
        issues.push(`${describe(kind, el)} extends outside Scene3D box`);
      }
    }

    // Check internal overflow / clipping inside boxes & text
    if ((boxKinds.has(kind) && !el.hasAttribute("data-scene3d")) || kind === "text") {
      if (el.scrollWidth > el.clientWidth + 3 || el.scrollHeight > el.clientHeight + 3) {
        issues.push(`text overflows ${describe(kind, el)} (${Math.round(el.scrollWidth)}x${Math.round(el.scrollHeight)} inside ${Math.round(el.clientWidth)}x${Math.round(el.clientHeight)})`);
      }
      if (kind === "code" || kind === "terminal") {
        for (const row of el.querySelectorAll("div")) {
          if (row.scrollWidth > row.clientWidth + 3) {
            issues.push(`line overflows ${describe(kind, el)}: "${(row.textContent || "").trim().slice(0, 32)}"`);
            break;
          }
        }
      }
    }

    const name = el.getAttribute("data-name") || "";
    const allowContain = (kind === "card" && el.getAttribute("data-container") === "true") || (kind === "prop" && vessels.has(name));
    items.push({ el, kind, rect, allowContain, overlapOk: el.getAttribute("data-overlap") === "ok", desc: describe(kind, el) });
  }

  // Also inspect bare custom shapes/atomic groups inside <Svg> / <Overlay> not wrapped by a named component
  const walkSvg = (parent) => {
    for (const el of parent.children) {
      if (el.hasAttribute("data-ui")) continue;
      if (!effOpacity(el)) continue;
      const tag = el.tagName.toLowerCase();
      if (tag === "g") {
        if (el.querySelector("[data-ui], g")) {
          walkSvg(el);
        } else {
          const r = toRect(el.getBoundingClientRect());
          if (r.width >= 14 || r.height >= 14) {
            items.push({ el, kind: "custom-shape", rect: r, allowContain: r.width * r.height > 12000, overlapOk: el.getAttribute("data-overlap") === "ok", desc: "shape:group" });
          }
        }
        continue;
      }
      if (!["rect", "polygon", "ellipse", "circle", "text", "path"].includes(tag)) continue;
      const cs = getComputedStyle(el);
      const r = toRect(el.getBoundingClientRect());
      if (r.width < 14 && r.height < 14) continue;
      if (r.width > 1750 && r.height > 900) continue;
      if (tag !== "text" && cs.fill === "none") continue;
      items.push({ el, kind: "custom-shape", rect: r, allowContain: r.width * r.height > 4000, overlapOk: el.getAttribute("data-overlap") === "ok", desc: `shape:${tag}` });
    }
  };
  for (const svg of document.querySelectorAll('[data-ui="svg-under"], [data-ui="svg-over"]')) {
    if (effOpacity(svg)) walkSvg(svg);
  }

  const factsRect = factRects.length ? {
    left: Math.min(...factRects.map((r) => r.left)), top: Math.min(...factRects.map((r) => r.top)),
    right: Math.max(...factRects.map((r) => r.right)), bottom: Math.max(...factRects.map((r) => r.bottom)),
    width: Math.max(...factRects.map((r) => r.right)) - Math.min(...factRects.map((r) => r.left)),
    height: Math.max(...factRects.map((r) => r.bottom)) - Math.min(...factRects.map((r) => r.top)),
  } : null;

  for (const it of items) {
    const r = it.rect;
    if (r.left < 12 || r.right > 1908 || r.top < 12 || r.bottom > 1068) {
      issues.push(`${it.desc} clipped outside safe canvas (${Math.round(r.left)},${Math.round(r.top)}..${Math.round(r.right)},${Math.round(r.bottom)})`);
    }
    if (subtitlesEnabled && !isMapScreen && subCheckKinds.has(it.kind) && r.bottom > 955) {
      issues.push(`${it.desc} enters subtitle zone (bottom=${Math.round(r.bottom)} > 955)`);
    }
    if (headerRect && it.kind !== "header" && !it.overlapOk) {
      const ov = intersect(r, padRect(headerRect, 0, 6));
      if (ov.w > 2 && ov.h > 2) issues.push(`${it.desc} overlaps chapter title`);
    }
    if (factsRect && it.kind !== "header" && it.kind !== "fact-card" && !it.overlapOk) {
      const ov = intersect(r, padRect(factsRect, 8, 4));
      if (ov.w > 2 && ov.h > 2) issues.push(`${it.desc} overlaps Facts column`);
    }
  }

  for (let i = 0; i < items.length; i++) {
    const a = items[i];
    if (a.overlapOk || a.kind === "header") continue;
    for (let j = i + 1; j < items.length; j++) {
      const b = items[j];
      if (b.overlapOk || b.kind === "header") continue;
      if (a.kind === "fact-card" && b.kind === "fact-card") continue;
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ov = intersect(a.rect, b.rect);
      if (ov.w <= 3 || ov.h <= 3) continue;
      const aInB = b.allowContain && a.kind !== "path-label" && strictlyInside(a.rect, b.rect, 3);
      const bInA = a.allowContain && b.kind !== "path-label" && strictlyInside(b.rect, a.rect, 3);
      if (aInB || bInA) continue;
      issues.push(`overlap (${Math.round(ov.w)}x${Math.round(ov.h)}px): ${a.desc} vs ${b.desc}`);
    }
  }

  for (const ar of arrows) {
    const [x1, y1] = ar.from, [x2, y2] = ar.to;
    for (const it of items) {
      if (it.overlapOk || it.kind === "header") continue;
      if (it.allowContain && strictlyInside({ left: x1, top: y1, right: x1, bottom: y1 }, it.rect, 2) && strictlyInside({ left: x2, top: y2, right: x2, bottom: y2 }, it.rect, 2)) continue;
      if (it.kind === "card" && it.allowContain) continue;
      if (segIntersectsRect(x1, y1, x2, y2, padRect(it.rect, 1))) {
        issues.push(`arrow [${Math.round(x1)},${Math.round(y1)}]->[${Math.round(x2)},${Math.round(y2)}] overlaps ${it.desc}`);
      }
    }
  }

  return [...new Set(issues)];
}

(async () => {
  const scale = spec.scale || 0.65;
  const chromiumOptions = spec.gl ? { gl: spec.gl } : undefined;
  const browser = await rr.openBrowser("chrome", { chromeMode: "headless-shell", forceDeviceScaleFactor: scale, chromiumOptions });
  const srv = await rr.RenderInternals.prepareServer({
    webpackConfigOrServeUrl: spec.buildDir,
    port: null,
    remotionRoot: spec.studioDir,
    offthreadVideoThreads: 1,
    logLevel: "error",
    indent: false,
    offthreadVideoCacheSizeInBytes: null,
    binariesDirectory: null,
    forceIPv4: false,
    sampleRate: 48000,
  });

  const errors = [];
  try {
    const comps = await rr.getCompositions(srv.serveUrl, { puppeteerInstance: browser, logLevel: "error", chromeMode: "headless-shell" });
    const byComp = new Map();
    for (const f of spec.frames) {
      if (!byComp.has(f.compId)) byComp.set(f.compId, []);
      byComp.get(f.compId).push(f);
    }

    for (const [compId, items] of byComp.entries()) {
      const comp = comps.find((c) => c.id === compId);
      if (!comp) throw new Error(`Composition ${compId} not found in bundle`);
      const page = await browser.newPage({ logLevel: "error", indent: false, pageIndex: 0 });
      try {
        await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: scale });
        await setPropsAndEnv({
          serializedInputPropsWithCustomSchema: JSON.stringify(comp.defaultProps || {}),
          envVariables: null,
          page,
          serveUrl: srv.serveUrl,
          initialFrame: 0,
          attempt: 1,
          timeoutInMilliseconds: 30000,
          proxyPort: srv.offthreadPort,
          retriesRemaining: 2,
          audioEnabled: false,
          videoEnabled: true,
          indent: false,
          logLevel: "error",
          onServeUrlVisited: () => {},
          isMainTab: true,
          mediaExtractionGroup: null,
          mediaCacheSizeInBytes: null,
          preferredEffectBackend: "auto",
          initialMemoryAvailable: null,
          darkMode: false,
          sampleRate: 48000,
        });
        await page.evaluate((c) => {
          window.remotion_setBundleMode({
            type: "composition",
            frameRange: null,
            compositionName: c.id,
            serializedResolvedPropsWithSchema: JSON.stringify(c.defaultProps || {}),
            compositionDurationInFrames: c.durationInFrames,
            compositionFps: c.fps,
            compositionHeight: c.height,
            compositionWidth: c.width,
            compositionDefaultCodec: c.defaultCodec,
            compositionDefaultOutName: c.defaultOutName,
            compositionDefaultVideoImageFormat: c.defaultVideoImageFormat,
            compositionDefaultPixelFormat: c.defaultPixelFormat,
            compositionDefaultProResProfile: c.defaultProResProfile,
            compositionDefaultSampleRate: c.defaultSampleRate,
          });
        }, comp);

        for (const item of items) {
          const frame = Math.max(0, Math.min(comp.durationInFrames - 1, item.frame));
          await seekToFrame({
            frame,
            videoEnabled: true,
            audioEnabled: false,
            page,
            composition: comp.id,
            timeoutInMilliseconds: 30000,
            indent: false,
            logLevel: "error",
            attempt: 0,
          });
          if (!item.noAudit) {
            const issues = await page.evaluate(auditFrame, Boolean(spec.subtitles));
            for (const msg of issues) errors.push(`${item.label} (frame ${frame}): ${msg}`);
          }
          if (item.outPng) {
            await takeFrame({
              freePage: page,
              height: 1080,
              width: 1920,
              imageFormat: "png",
              jpegQuality: 90,
              output: item.outPng,
              scale,
              wantsBuffer: false,
              timeoutInMilliseconds: 30000,
              remotionSharedMemory: null,
            });
          }
        }
      } finally {
        await page.close();
      }
    }
  } finally {
    await srv.closeServer(true);
    await browser.close({ silent: true });
  }

  if (errors.length) {
    console.log(JSON.stringify({ ok: false, errors }, null, 2));
    process.exit(2);
  }
  console.log(JSON.stringify({ ok: true, checked: spec.frames.length }));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
