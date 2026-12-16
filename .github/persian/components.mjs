/**
 * Draws every Storybook story left-to-right and right-to-left, with the same English texts, and
 * checks that each element sits at the mirror image of its place. Lists what does not.
 */
import fs from "node:fs";
import process from "node:process";

import { chromium } from "playwright";

const URL_BASE = "http://localhost:6007";
const OUT = "persian-components";
const PARALLEL = 4;

const read = () => {
  const label = e =>
    `${e.tagName.toLowerCase()}${e.dataset.testId ? `[${e.dataset.testId}]` : ""}${e.dataset.macawUiComponent ? `<${e.dataset.macawUiComponent}>` : ""}.${String(
      e.className,
    )
      .split(" ")
      .filter(c => c && !/^_[a-z0-9]+s[a-z0-9]{1,4}$/.test(c))
      .slice(0, 2)
      .join(".")}`;
  const out = [];
  const visit = (e, parent, path) => {
    if (!(e instanceof HTMLElement) || ["SCRIPT", "STYLE", "CANVAS"].includes(e.tagName)) return;
    // The data grid stays left-to-right on purpose.
    if (e.matches('[dir="ltr"]:not([role],[data-radix-popper-content-wrapper])')) return;

    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    const i = out.length;

    out.push({
      parent,
      path,
      label: label(e),
      inline: s.display === "inline" || s.display === "contents",
      l: r.left,
      r: r.right,
      t: r.top,
      w: r.width,
      h: r.height,
    });
    [...e.children].forEach(c => visit(c, i, `${path} > ${label(c)}`));
  };

  [...document.body.children]
    .filter(e => e.id === "storybook-root" || !/^(storybook|sb-)/.test(e.id + e.className))
    .forEach(e => visit(e, -1, label(e)));

  return { items: out, width: document.documentElement.clientWidth };
};

const compare = (ltr, rtl) => {
  if (ltr.items.length !== rtl.items.length)
    return [`elements differ: ${ltr.items.length} and ${rtl.items.length}`];

  const bad = [];

  ltr.items.forEach((a, i) => {
    const b = rtl.items[i];

    if (a.label !== b.label && a.label.split(".")[0] !== b.label.split(".")[0]) return;
    if (a.w < 2 || a.inline || b.w < 2) return;

    const pa = a.parent < 0 ? { l: 0, r: ltr.width, t: 0 } : ltr.items[a.parent];
    const pb = b.parent < 0 ? { l: 0, r: rtl.width, t: 0 } : rtl.items[b.parent];

    if (pa.inline) return;

    // Distance to the reading edge of the parent has to be the same both ways.
    const start = a.l - pa.l - (pb.r - b.r);
    const size = b.w - a.w;

    if (Math.abs(start) > 2 || Math.abs(size) > 2)
      bad.push(
        `${a.path.split(" > ").slice(-3).join(" > ")} | off by ${Math.round(start)}px, width ${Math.round(a.w)} -> ${Math.round(b.w)}`,
      );
  });

  return bad;
};

const main = async () => {
  fs.mkdirSync(OUT, { recursive: true });

  const { entries } = await (await fetch(`${URL_BASE}/index.json`)).json();
  const stories = Object.values(entries).filter(e => e.type === "story");
  const browser = await chromium.launch();
  const queue = [...stories];
  const found = {};
  const broken = [];
  let clean = 0;

  const worker = async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const open = async (story, direction) => {
      const errors = [];
      const onError = e => errors.push(String(e).split("\n")[0].slice(0, 160));

      page.on("pageerror", onError);
      await page.goto(
        `${URL_BASE}/iframe.html?viewMode=story&id=${story.id}&globals=direction:${direction}`,
      );
      await page
        .waitForFunction(
          () =>
            document.querySelector("#storybook-root")?.childElementCount ||
            document.body.classList.contains("sb-show-errordisplay"),
          { timeout: 15000 },
        )
        .catch(() => errors.push("did not draw"));
      await page.waitForTimeout(900);
      page.off("pageerror", onError);

      if (await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay")))
        errors.push("story error");

      return { ...(await page.evaluate(read)), errors };
    };

    while (queue.length) {
      const story = queue.shift();

      try {
        const ltr = await open(story, "ltr");
        const rtl = await open(story, "rtl");

        await page.screenshot({ path: `${OUT}/${story.id}.jpg`, type: "jpeg", quality: 60 });

        // Only errors that left-to-right does not have are about direction.
        const fresh = rtl.errors.filter(e => !ltr.errors.includes(e));

        if (fresh.length) broken.push(`${story.id}: ${fresh.join(" | ")}`);

        const bad = compare(ltr, rtl);

        if (!bad.length) clean++;

        for (const b of new Set(bad)) (found[b] ??= []).push(story.id);
      } catch (e) {
        broken.push(`${story.id}: ${String(e).split("\n")[0]}`);
      }
    }
  };

  await Promise.all(Array.from({ length: PARALLEL }, worker));
  await browser.close();

  console.log(`RESULT stories=${stories.length} mirrored=${clean} broken=${broken.length}`);
  broken.forEach(b => console.log(`BROKEN ${b}`));
  Object.entries(found)
    .sort((a, b) => b[1].length - a[1].length)
    .forEach(([k, v]) => console.log(`DIFF ${v.length}x ${k} <- ${v.slice(0, 2).join(", ")}`));
};

main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
