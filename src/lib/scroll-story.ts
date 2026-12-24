import type { Project } from "@/lib/portfolio-content";
import { fitImageWidth, storyImageUrl } from "@/lib/story-images";

/**
 * Scroll-driven project story: the screenshots start as a fanned stack beside the
 * intro, then each one in turn flies to full size over its own coloured sheet,
 * lifts a few pieces of its UI off the page, and docks as a thumbnail while the
 * next one arrives. After the last project an accent band sweeps over the stage.
 *
 * Elements are found by data-story attributes inside `root`. The script decides
 * whether to animate (enough height, no reduced-motion preference) and toggles
 * the `motion` class on <html>; without it the page keeps its static layout.
 */

type StoryProject = Pick<Project, "source" | "lifts" | "focus" | "dark">;

export type StoryClasses = {
  navInk: string;
  navAccent: string;
  navSolid: string;
  slotsPale: string;
  wait: string;
};

type Pose = { x: number; y: number; k: number; rx: number; ry: number; rz: number };

type Geometry = {
  vw: number;
  vh: number;
  wide: boolean;
  m: number;
  F: number;
  fx: number;
  fy: number;
  sw: number;
  /** Screens of scrolling per project. */
  U: number;
  h: number[];
  slot: (i: number) => { x: number; y: number };
  over: number[];
  /** Per window: how much its lifted pieces grow at full lift. */
  liftScale: number[];
};

export const MOTION_CLASS = "motion";

/** Smallest growth that still reads as a lift; below this a piece keeps its designed scale. */
const MIN_LIFT = 1.1;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const io = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const out = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
const mix = (a: Pose, b: Pose, t: number): Pose => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  k: lerp(a.k, b.k, t),
  rx: lerp(a.rx, b.rx, t),
  ry: lerp(a.ry, b.ry, t),
  rz: lerp(a.rz, b.rz, t),
});
/** Vertical offset for text-bearing elements, snapped to whole pixels so glyphs stay on the pixel grid. */
const shiftY = (px: number) => {
  const y = Math.round(px);
  return y === 0 ? "none" : `translateY(${y}px)`;
};
/** Hold on each whole step, then ease to the next, so every project rests for a while. */
const hold = (r: number) => {
  const n = Math.floor(r);
  return n + io((r - n - 0.24) / 0.52);
};

export function shouldAnimate() {
  return window.innerHeight >= 520 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function mountScrollStory(root: HTMLElement, projects: readonly StoryProject[], cls: StoryClasses) {
  const all = (name: string, scope: ParentNode = root) =>
    Array.from(scope.querySelectorAll<HTMLElement>(`[data-story="${name}"]`));
  const one = (name: string, scope: ParentNode = root) => {
    const el = scope.querySelector<HTMLElement>(`[data-story="${name}"]`);
    if (!el) throw new Error(`scroll story: missing [data-story="${name}"]`);
    return el;
  };

  const N = projects.length;
  const html = document.documentElement;
  const story = one("story");
  const stage = one("stage");
  const nav = one("nav");
  const slab = one("slab");
  const hero = one("hero");
  const skills = one("skills");
  const slotNav = one("slots");
  const slots = all("slot");
  const sheets = all("sheet");
  const bodies = sheets.map((s) => one("sheet-body", s));
  const texts = sheets.map((s) => one("txt", s));
  const flows = sheets.map((s) => one("flow", s));
  const cases = sheets.map((s) => Array.from(one("case", s).children) as HTMLElement[]);
  const sheetWins = all("sheet-win");
  const wins = all("win");
  const liftBoxes = wins.map((w) => one("lifts", w));
  const lifts = wins.map((w) => all("lift", w));
  const reveals = wins.map((w) => w.querySelector<HTMLElement>('[data-story="reveal"]'));
  const risers = all("reveal-on-scroll");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listen = { signal: events.signal };

  let G = {} as Geometry;
  let on = false;
  let disposed = false;
  let cur = 0;
  let intro = 0;
  let tm = 0;
  let last: number | null = null;
  let running = false;
  let frame = 0;
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  /** True while a light sheet sits behind the menu. */
  let lit = false;
  /** True while the screenshots carry will-change (see setLayers). */
  let layered = false;
  /** Latest sized-image URL requested per window image (see showImage). */
  const wantedImages = new Map<string, string>();
  const minSourceWidth = Math.min(...projects.map((p) => p.source.width));
  /** Round to whole device pixels, so resting images are not resampled at a sub-pixel offset. */
  const snap = (v: number) => {
    const dpr = window.devicePixelRatio || 1;
    return Math.round(v * dpr) / dpr;
  };

  function measure() {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const wide = vw >= 900;
    const m = clamp(vw * 0.05, 20, 84);
    const dpr = window.devicePixelRatio || 1;
    let F: number, H: number, fx: number, fy: number;
    if (wide) {
      F = Math.min(vw * 0.56, (vh - 400) * 2);
      // Snap the window to a width the screenshots exist at, so at rest they draw 1:1 with device pixels
      const fit = fitImageWidth(F * dpr, minSourceWidth);
      F = fit.exact ? fit.width / dpr : snap(F);
      H = F / 2.1;
      fx = vw - m - F / 2;
      fy = 72 + Math.max(24, (vh - 72 - H - 300) / 2) + H / 2;
    } else {
      F = snap(vw - 2 * m);
      fx = vw / 2;
      H = Math.min(F / 1.3, vh * 0.3);
      fy = 66 + H / 2;
    }
    const tw = wide ? Math.min(vw - 2 * m - F - vw * 0.04, 620) : vw - 2 * m;
    const sw = Math.min(wide ? 92 : 62, (tw - (N - 1) * 14) / N);
    const U = wide ? 1.2 : 1.75;
    // Unpin as soon as the closing band covers the stage (by 0.65 into the last step), not a full step later
    story.style.height = `${((N + 0.65) * U + 1) * vh}px`;
    const h = projects.map((p) => (wide ? F / (p.source.width / p.source.height) : H));
    story.style.setProperty("--tw", `${tw}px`);
    story.style.setProperty("--wb", `${fy + H / 2}px`);
    story.style.setProperty("--wt", `${fy - H / 2 - 6}px`);
    story.style.setProperty("--gap", `${Math.max(92, F * 0.112)}px`);

    const liftScale = wins.map((w, i) => {
      const { source, lifts: pieces, focus } = projects[i];
      const ar = source.width / source.height;
      w.style.width = `${F}px`;
      w.style.height = `${h[i]}px`;
      // s: drawn width of the whole screenshot. Wide screens show all of it; narrow ones a zoomed crop.
      let s = F;
      let x = 0;
      let y = 0;
      let shot = fitImageWidth(F * dpr, minSourceWidth);
      if (!wide) {
        const want = Math.max(F * 1.62, h[i] * ar);
        shot = fitImageWidth(want * dpr, source.width);
        s = shot.exact ? shot.width / dpr : snap(want);
        const sh = s / ar;
        x = clamp(F / 2 - focus[0] * s, F - s, 0);
        y = clamp(h[i] / 2 - focus[1] * sh, h[i] - sh, 0);
      }
      liftBoxes[i].style.clipPath = wide
        ? "none"
        : `inset(${-y}px ${s - F + x}px ${s / ar - h[i] + y - 40}px ${-x}px round 10px)`;
      w.style.setProperty("--sw", `${s}px`);
      w.style.setProperty("--sx", `${snap(x)}px`);
      w.style.setProperty("--sy", `${snap(y)}px`);
      showImage(w, `shot-${i}`, "--img", storyImageUrl(source.src, shot.width));

      // Lifted pieces are laid out at their fully lifted size and scaled down while resting on the
      // page, so at full lift they too draw 1:1. When the source is too small for the designed lift
      // on this screen, they lift a little less (never below MIN_LIFT) rather than turn soft.
      if (!pieces.length) return 1;
      const designed = Math.max(...pieces.map((l) => (wide ? l[6] : 1 + (l[6] - 1) * 0.4)));
      const lift = fitImageWidth(s * dpr * designed, source.width, Math.max(1, designed / MIN_LIFT));
      const D = lift.exact ? lift.width : Math.round(s * dpr * designed); // image width as drawn at full lift, device px
      const Dh = D / ar;
      showImage(w, `lift-${i}`, "--img-lift", storyImageUrl(source.src, lift.width));
      lifts[i].forEach((el, j) => {
        const [lx, ly, lw, lh] = pieces[j];
        const bw = Math.round(lw * D) / dpr;
        const bh = Math.round(lh * Dh) / dpr;
        const cx = (lx + lw / 2) * s;
        const cy = ((ly + lh / 2) * s) / ar;
        el.style.left = `${snap(cx - bw / 2)}px`;
        el.style.top = `${snap(cy - bh / 2)}px`;
        el.style.width = `${bw}px`;
        el.style.height = `${bh}px`;
        el.style.backgroundSize = `${D / dpr}px auto`;
        el.style.backgroundPosition = `${-Math.round(lx * D) / dpr}px ${-Math.round(ly * Dh) / dpr}px`;
      });
      return D / (s * dpr);
    });

    const sh = (sw * H) / F;
    story.style.setProperty("--sh", `${sh}px`);
    // Thumbnails stay clear of the longest text
    const low = fy - H / 2 + 8 + Math.max(...texts.map((t) => t.offsetHeight));
    const slot = (i: number) => ({
      x: m + sw / 2 + i * (sw + 14),
      y: wide ? Math.max(fy + H / 2, low + sh) - sh / 2 : vh - 18 - sh / 2,
    });
    const over = flows.map((f) =>
      wide ? 0 : Math.max(0, f.offsetHeight - (f.parentElement?.clientHeight ?? 0) + 8),
    );
    G = { vw, vh, wide, m, F, fx, fy, sw, U, h, slot, over, liftScale };
    slots.forEach((b, i) => {
      const p = slot(i);
      b.style.left = `${p.x - sw / 2}px`;
      b.style.top = `${p.y - sh / 2}px`;
      b.style.width = `${sw}px`;
      b.style.height = `${sh}px`;
    });
  }

  /**
   * Point a CSS image variable at a sized screenshot, but only once it has loaded and decoded,
   * so the window never flashes empty; until then the stylesheet's default image shows.
   */
  function showImage(el: HTMLElement, key: string, prop: string, url: string) {
    if (wantedImages.get(key) === url) return;
    wantedImages.set(key, url);
    const img = new Image();
    img.src = url;
    img.decode().then(
      () => {
        if (!disposed && on && wantedImages.get(key) === url) el.style.setProperty(prop, `url("${url}")`);
      },
      () => {},
    );
  }

  // Placement of window i: fanned stack, docked thumbnail, or full project view
  function stackAt(i: number): Pose {
    const { vw, vh, wide, F } = G;
    const s = intro;
    return wide
      ? { x: vw * 0.705 + i * vw * 0.035 * s, y: vh * 0.6 - i * vh * 0.095 * s, k: (0.66 * vw * 0.55) / F - 0.03 * i, rx: 10, ry: -24, rz: 3 }
      : { x: vw * 0.44 + i * vw * 0.045 * s, y: vh * 0.83 - i * vh * 0.042 * s, k: 0.72 - 0.03 * i, rx: 8, ry: -20, rz: 3 };
  }
  const dockAt = (i: number): Pose => ({ ...G.slot(i), k: G.sw / G.F, rx: 0, ry: 0, rz: 0 });
  const fullAt = (): Pose => ({ x: G.fx, y: G.fy, k: 1, rx: 0, ry: 0, rz: 0 });

  function draw(r: number) {
    const q = hold(clamp(r, 0, N + 1));
    const n = Math.min(N, Math.floor(q));
    const f = q - n;
    const active = Math.round(q);
    const { vw, vh, wide } = G;
    const at = (i: number, s: number) =>
      s === 0 ? stackAt(i) : s === i + 1 || (s === N + 1 && i === N - 1) ? fullAt() : dockAt(i);

    wins.forEach((w, i) => {
      const a = at(i, n);
      const b = at(i, n + 1);
      const g = b.k > a.k ? 1 - Math.pow(1 - f, 1.9) : b.k < a.k ? Math.pow(f, 1.9) : f;
      const p = mix(a, b, n ? g : f);
      const arc = Math.sin(f * Math.PI);
      const moving = (n === i + 1 || n + 1 === i + 1) && n > 0 && n < N;
      if (moving) {
        p.rz += arc * (n === i + 1 ? -5 : 4);
        p.ry += arc * 14;
      }
      // The stack leans toward the pointer while the intro is showing
      const near = clamp(1 - q);
      p.ry += px * 5 * near;
      p.rx -= py * 4 * near;
      w.style.zIndex = String(q < 0.5 ? 7 - i : active === i + 1 ? 7 : 5);
      w.style.transform = `translate(${snap(p.x - G.F / 2)}px,${snap(p.y - G.h[i] / 2)}px) scale(${p.k.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;

      const L = out((r - (i + 1 - 0.2)) / 0.42) * (1 - io((r - (i + 1.2)) / 0.22));
      const M = wide ? 1 : 0.45;
      const grow = G.liftScale[i];
      lifts[i].forEach((el, j) => {
        const l = projects[i].lifts[j];
        const e = clamp(L * 1.25 - j * 0.1);
        // Each piece is laid out at full-lift size: resting it is scaled down to cover its spot on the page
        el.style.transform = `translate(${snap(l[4] * G.F * M * e)}px,${snap(l[5] * G.F * M * e)}px) scale(${lerp(1 / grow, 1, e).toFixed(4)})`;
        el.style.boxShadow =
          e > 0.01
            ? `0 ${(18 * e * grow).toFixed(1)}px ${(34 * e * grow).toFixed(1)}px -10px rgba(10,14,30,${(0.5 * e).toFixed(2)})`
            : "none";
      });

      const reveal = reveals[i];
      if (reveal) {
        const t = r - i;
        const inset = t < 0.6 ? 100 - out((t - 0.22) / 0.12) * 100 : out((t - 0.74) / 0.46) * 100;
        reveal.style.clipPath = `inset(0 0 0 ${inset.toFixed(2)}%)`;
      }

      // The project's sheet slides up under its screenshot, then the next sheet covers it
      const e = clamp(q - i);
      const gone = clamp(q - i - 1);
      const sheet = sheets[i];
      const sliding = (e > 0 && e < 1) || (gone > 0 && gone < 1);
      sheet.style.visibility = e > 0 && gone < 1 ? "visible" : "hidden";
      sheet.style.transform = shiftY((1 - e - (i < N - 1 ? gone * 0.16 : 0)) * vh);
      // Only promote the sheet to its own layer while it moves: text on a composited
      // layer loses subpixel antialiasing, so at rest it is painted normally and stays sharp
      sheet.style.willChange = sliding ? "transform" : "auto";
      bodies[i].style.opacity = String(clamp((e - 0.7) / 0.24));
      cases[i].forEach((c, j) => {
        const s = wide ? out((q - i - 0.5 - j * 0.07) / 0.36) : 1;
        c.style.opacity = String(s);
        c.style.transform = shiftY((1 - s) * 70);
      });
      const scrolled = clamp((r - (i + 0.86)) / 0.36);
      flows[i].style.transform = G.over[i] ? shiftY(-G.over[i] * scrolled) : "none";
      flows[i].style.willChange = G.over[i] && scrolled > 0 && scrolled < 1 ? "transform" : "auto";
    });

    const ho = clamp(1 - q * 2.4);
    hero.style.opacity = String(ho);
    hero.style.transform = shiftY(-q * 90);
    hero.style.visibility = ho > 0.01 ? "visible" : "hidden";

    // The topmost sheet that already fills the strip behind the fixed menu
    let under = -1;
    for (let e = 0; e < N; e++) if (q - e > 1 - 36 / vh) under = e;
    lit = under >= 0 && !projects[under].dark;
    slotNav.classList.toggle(cls.slotsPale, Boolean(projects[Math.min(N, active) - 1]?.dark));
    slots.forEach((b, i) => {
      b.style.opacity = String(clamp((q - 0.55) * 3));
      b.style.visibility = q > 0.55 && q < N + 0.6 ? "visible" : "hidden";
      b.setAttribute("aria-current", String(active === i + 1));
    });

    const top = wide ? 72 : 0;
    const [a0, a1] = wide ? [0.7, 0.93] : [0.7, 0.9];
    slab.style.zIndex = q > N ? "9" : "1";
    if (q > N) {
      // From the last project the band grows over everything
      const s = out(f);
      slab.style.clipPath = wide
        ? `inset(${top}px 0 0 ${((1 - s) * vw).toFixed(1)}px)`
        : `inset(${Math.max(60, (1 - s) * vh).toFixed(1)}px 0 0 0)`;
    } else {
      slab.style.clipPath = wide
        ? `inset(${top}px ${((1 - a1) * vw).toFixed(1)}px 0 ${(a0 * vw).toFixed(1)}px)`
        : `inset(${(a0 * vh).toFixed(1)}px 0 ${((1 - a1) * vh).toFixed(1)}px 0)`;
    }
    navTone();
  }

  const target = () => (window.scrollY - story.offsetTop) / (G.vh * G.U);

  function tick(now: number) {
    if (!on || disposed) {
      running = false;
      last = null;
      return;
    }
    const dt = last === null ? 0.016 : Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = clamp(target(), -0.2, N + 1.2);
    cur += (t - cur) * (1 - Math.exp(-dt * 11));
    if (Math.abs(t - cur) < 0.0004) cur = t;
    tm = Math.min(1, tm + dt / 1.3);
    intro = 0.25 + 0.75 * out(tm);
    px += (tx - px) * (1 - Math.exp(-dt * 6));
    py += (ty - py) * (1 - Math.exp(-dt * 6));
    draw(cur);
    if (cur !== t || tm < 1 || (cur < 1 && Math.abs(tx - px) + Math.abs(ty - py) > 0.002)) {
      frame = requestAnimationFrame(tick);
    } else {
      running = false;
      last = null;
      setLayers(false);
    }
  }

  /**
   * GPU layers keep motion smooth, but Chrome rasterizes a will-change layer once and
   * then only scales that bitmap, so a screenshot that grew from a thumbnail stays soft.
   * Promote while animating; once settled, drop the hint so Chrome redraws it sharply.
   */
  function setLayers(active: boolean) {
    if (layered === active) return;
    layered = active;
    const value = active ? "transform" : "auto";
    wins.forEach((w) => (w.style.willChange = value));
    lifts.flat().forEach((el) => (el.style.willChange = value));
  }

  const wake = () => {
    if (on && !running && !disposed) {
      running = true;
      setLayers(true);
      frame = requestAnimationFrame(tick);
    }
  };

  function navTone() {
    const s = skills.getBoundingClientRect();
    const y = 36;
    const overSkills = s.top <= y && s.bottom > y;
    nav.classList.toggle(cls.navInk, on && lit);
    nav.classList.toggle(cls.navAccent, overSkills || (on && cur > N + 0.6 && s.top > y));
    nav.classList.toggle(cls.navSolid, !overSkills && (!on || s.bottom <= y) && window.scrollY > 40);
  }

  const behavior = (): ScrollBehavior => (calm.matches ? "auto" : "smooth");

  function toProject(k: number) {
    const y = on
      ? story.offsetTop + (G.wide ? k : k - 0.17) * G.vh * G.U
      : sheetWins[k - 1].getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: y, behavior: behavior() });
  }

  const animated = () => [story, ...wins, ...sheets, ...bodies, ...flows, ...cases.flat(), hero, slab, ...slots];

  function clearInlineStyles() {
    animated().forEach((el) => el.removeAttribute("style"));
    lifts.flat().forEach((el) => el.removeAttribute("style"));
    wantedImages.clear();
    layered = false;
    risers.forEach((el) => el.classList.remove(cls.wait));
  }

  function setup() {
    on = shouldAnimate();
    html.classList.toggle(MOTION_CLASS, on);
    if (on) {
      measure();
      cur = clamp(target(), 0, N + 1);
      wake();
    } else {
      cancelAnimationFrame(frame);
      running = false;
      last = null;
      clearInlineStyles();
    }
    navTone();
  }

  root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener(
      "click",
      (e) => {
        const hash = a.getAttribute("href") ?? "";
        if (hash === "#work") {
          e.preventDefault();
          toProject(1);
          return;
        }
        const dest = hash === "#top" ? null : document.getElementById(hash.slice(1));
        if (hash !== "#top" && !dest) return;
        e.preventDefault();
        window.scrollTo({ top: dest ? dest.getBoundingClientRect().top + window.scrollY : 0, behavior: behavior() });
      },
      listen,
    ),
  );
  root.querySelectorAll<HTMLElement>("[data-project]").forEach((b) =>
    b.addEventListener("click", () => toProject(Number(b.dataset.project)), listen),
  );
  wins.forEach((w, i) =>
    w.addEventListener(
      "click",
      () => {
        if (on && Math.round(hold(clamp(cur, 0, N + 1))) !== i + 1) toProject(i + 1);
      },
      listen,
    ),
  );
  window.addEventListener(
    "scroll",
    () => {
      navTone();
      wake();
    },
    { passive: true, signal: events.signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (shouldAnimate() !== on) {
        setup();
        return;
      }
      if (on) {
        measure();
        wake();
        draw(cur);
      }
      navTone();
    },
    listen,
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (cur < 1) wake();
    },
    { passive: true, signal: events.signal },
  );
  calm.addEventListener("change", setup, listen);

  setup();
  document.fonts?.ready.then(() => {
    if (!disposed && on) {
      measure();
      draw(cur);
    }
  });

  // Later sections rise in as they scroll into view
  let observer: IntersectionObserver | null = null;
  if (on && "IntersectionObserver" in window) {
    const ob = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove(cls.wait);
            ob.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    risers.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add(cls.wait);
        ob.observe(el);
      }
    });
    observer = ob;
  }

  return () => {
    disposed = true;
    events.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    clearInlineStyles();
    nav.classList.remove(cls.navInk, cls.navAccent, cls.navSolid);
    slotNav.classList.remove(cls.slotsPale);
    html.classList.remove(MOTION_CLASS);
  };
}
