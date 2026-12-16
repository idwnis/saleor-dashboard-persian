/**
 * Opens the main dashboard screens in Persian, saves a screenshot of each, and checks that the
 * right-to-left layout is the mirror image of the left-to-right one: for every element, the
 * left padding, margin and border in one direction must equal the right one in the other.
 *
 * Fails when a screen does not load or throws. Mirroring differences are listed, not failed.
 */
import fs from "node:fs";
import process from "node:process";

import { chromium } from "playwright";

const APP = "http://localhost:9001";
const API = "http://localhost:8000/graphql/";
// PHONE=1 opens the same screens at phone size and lists everything that does not fit.
const PHONE = Boolean(process.env.PHONE);
const OUT = PHONE ? "persian-phone" : "persian-screens";
// Phones hide the menu, so a loaded page has fewer elements.
const MIN_ELEMENTS = PHONE ? 30 : 130;
const MAX_BUTTONS = PHONE ? 10 : 25;
// The demo superuser `populatedb --createsuperuser` creates in the throwaway Saleor.
const EMAIL = "admin@example.com";
const PASSWORD = "admin";

const gql = async (query, token) => {
  const response = await fetch(API, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query }),
  });
  const { data, errors } = await response.json();

  if (errors) console.log("API:", JSON.stringify(errors.map(e => e.message)));

  return data;
};

const measure = () => {
  const style = document.createElement("style");

  style.textContent = "*{transition:none!important;animation:none!important}";
  document.head.append(style);

  const elements = [...document.querySelectorAll("body *")].filter(
    e => e instanceof HTMLElement && e.offsetWidth && !e.closest('[dir="ltr"]'),
  );
  const read = () =>
    elements.map(e => {
      const s = getComputedStyle(e);

      return [
        s.paddingLeft,
        s.paddingRight,
        s.marginLeft,
        s.marginRight,
        s.borderLeftWidth,
        s.borderRightWidth,
      ].map(parseFloat);
    });
  const rtl = read();

  document.documentElement.dir = "ltr";

  const ltr = read();

  document.documentElement.dir = "rtl";

  const differences = new Set();

  elements.forEach((e, i) => {
    ["padding", "margin", "border"].forEach((name, n) => {
      const k = n * 2;

      if (Math.abs(rtl[i][k] - ltr[i][k + 1]) > 1 || Math.abs(rtl[i][k + 1] - ltr[i][k]) > 1) {
        const classes = String(e.className)
          .split(" ")
          .filter(c => !/^_[a-z0-9]+s[a-z0-9]{1,3}$/.test(c))
          .slice(0, 3)
          .join(".");

        differences.add(
          `${name} ${e.tagName}.${classes} ltr(${ltr[i][k]},${ltr[i][k + 1]}) rtl(${rtl[i][k]},${rtl[i][k + 1]})`,
        );
      }
    });
  });

  return {
    elements: elements.length,
    direction: document.documentElement.dir,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    differences: [...differences],
    english: [
      ...new Set(
        elements
          .filter(
            e => !e.children.length && /^[A-Z][a-z]+( [a-z]+)+[.!?…]*$/.test(e.textContent.trim()),
          )
          .map(e => e.textContent.trim()),
      ),
    ].slice(0, 8),
  };
};

/**
 * Lists and pop-ups that are placed from code with `left`, but did not end up there. Happens when a
 * mirrored `right` wins from that `left`.
 */
const findMisplaced = () =>
  [...document.querySelectorAll('[style*="left:"]')]
    .filter(e => {
      const s = getComputedStyle(e);
      const left = parseFloat(e.style.left);

      return (
        e.offsetWidth > 4 &&
        e.style.left.endsWith("px") &&
        /absolute|fixed/.test(s.position) &&
        Math.abs(e.offsetLeft - left - parseFloat(s.marginLeft)) > 2
      );
    })
    .map(e =>
      `${e.tagName}.${e.className} left=${e.style.left} but at ${e.offsetLeft}`.slice(0, 160),
    );

/** Visible elements that stick out of the screen and cannot be scrolled to. */
const findCutOff = () => {
  const found = new Set();

  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect();

    if (r.width < 4 || r.height < 4 || (r.left >= -3 && r.right <= window.innerWidth + 3)) continue;
    if (e.closest(".dvn-scroller, svg *, [aria-hidden=true], .sxep88s, [class*=_toast_]")) continue;

    let parent = e.parentElement;
    let canScroll = false;
    let inside = false;

    while (parent) {
      const p = parent.getBoundingClientRect();

      if (/auto|scroll/.test(getComputedStyle(parent).overflowX)) canScroll = true;
      // Only name the outermost element that sticks out.
      if (p.width > 4 && (p.left < -3 || p.right > window.innerWidth + 3)) inside = true;
      parent = parent.parentElement;
    }

    if (canScroll || inside) continue;

    const style = getComputedStyle(e);

    if (style.visibility === "hidden" || style.opacity === "0") continue;

    found.add(
      `${e.tagName}${e.dataset.testId ? `[${e.dataset.testId}]` : ""}.${String(e.className)
        .split(" ")
        .filter(c => !/^_[a-z0-9]+s[a-z0-9]{1,5}$/.test(c))
        .slice(0, 2)
        .join(
          ".",
        )} ${Math.round(r.left)}..${Math.round(r.right)} "${e.textContent.trim().slice(0, 40)}"`,
    );
  }

  return [...found].slice(0, 6);
};

const main = async () => {
  fs.mkdirSync(OUT, { recursive: true });

  const { tokenCreate } = await gql(
    `mutation{tokenCreate(email:"${EMAIL}",password:"${PASSWORD}"){token errors{message}}}`,
  );
  const first = "(first:1){edges{node{id}}}";
  const ids = await gql(
    `{products${first} categories${first} collections${first} pages${first} attributes${first}
      productTypes${first} pageTypes${first} orders${first} customers${first} vouchers${first}
      promotions${first} menus${first} warehouses${first} shippingZones${first} channels{id}}`,
    tokenCreate.token,
  );
  const id = key =>
    encodeURIComponent(ids[key]?.edges?.[0]?.node.id ?? ids[key]?.[0]?.id ?? "none");

  const screens = {
    home: "/",
    products: "/products",
    product: `/products/${id("products")}`,
    categories: "/categories",
    category: `/categories/${id("categories")}`,
    collections: "/collections",
    collection: `/collections/${id("collections")}`,
    "gift-cards": "/gift-cards",
    orders: "/orders",
    order: `/orders/${id("orders")}`,
    drafts: "/orders/drafts",
    "order-settings": "/orders/settings",
    customers: "/customers",
    customer: `/customers/${id("customers")}`,
    vouchers: "/discounts/vouchers",
    voucher: `/discounts/vouchers/${id("vouchers")}`,
    "voucher-new": "/discounts/vouchers/add",
    promotions: "/discounts/sales",
    promotion: `/discounts/sales/${id("promotions")}`,
    models: "/models",
    model: `/models/${id("pages")}`,
    "model-types": "/model-types",
    "model-type": `/model-types/${id("pageTypes")}`,
    structures: "/structures",
    structure: `/structures/${id("menus")}`,
    attributes: "/attributes",
    attribute: `/attributes/${id("attributes")}`,
    "product-types": "/product-types",
    "product-type": `/product-types/${id("productTypes")}`,
    settings: "/configuration",
    channels: "/channels",
    channel: `/channels/${id("channels")}`,
    shipping: "/shipping",
    "shipping-zone": `/shipping/${id("shippingZones")}`,
    warehouses: "/warehouses",
    warehouse: `/warehouses/${id("warehouses")}`,
    staff: "/staff",
    permissions: "/permission-groups",
    "site-settings": "/site-settings",
    taxes: "/taxes/channels",
    translations: "/translations",
    extensions: "/extensions/installed",
    explore: "/extensions/explore",
  };

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: PHONE ? { width: 375, height: 812 } : { width: 1440, height: 900 },
    hasTouch: PHONE,
  });
  const page = await context.newPage();
  let errors = [];

  page.on("pageerror", e => errors.push(String(e).slice(0, 200)));
  await page.goto(APP);
  await page.waitForSelector("input[name=email]");
  await page.screenshot({ path: `${OUT}/login.png` });
  await page.fill("input[name=email]", EMAIL);
  await page.fill("input[name=password]", PASSWORD);
  await page.click("[data-test-id=submit]");
  await page.waitForSelector("input[name=password]", { state: "detached" });
  await page.waitForTimeout(3000);

  const byDifference = {};
  const failed = [];
  let layers = 0;

  for (const [name, path] of Object.entries(screens)) {
    errors = [];

    try {
      await page.goto(APP + path);
      await page.waitForFunction(
        min => document.querySelectorAll("body *").length > min,
        MIN_ELEMENTS,
      );
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${name}.png` });
    } catch (e) {
      errors.push(`did not load: ${String(e).split("\n")[0]}`);
      await page.screenshot({ path: `${OUT}/${name}.png` }).catch(() => {});
    }

    const cutOff = PHONE ? await page.evaluate(findCutOff) : [];
    const result = await page.evaluate(measure);

    for (const item of cutOff) console.log(`CUT OFF ${name}: ${item}`);

    console.log(
      `${errors.length ? "FAIL" : "ok  "} ${name} elements=${result.elements} overflow=${result.overflow}`,
      result.english.length ? `| English: ${result.english.join(" / ")}` : "",
      errors.length ? `| ${[...new Set(errors)].join(" | ")}` : "",
    );

    if (errors.length) failed.push(name);

    for (const difference of result.differences) (byDifference[difference] ??= []).push(name);

    // Press every button of the page and look at each dialog, menu or list that opens.
    const pressed = new Set();

    for (let n = 0; n < MAX_BUTTONS; n++) {
      const LAYER =
        '[role="dialog"],[role="menu"],[role="listbox"],[role="presentation"] [role="document"]';

      try {
        if (n === 0 || (await page.locator(LAYER).count()) || !page.url().endsWith(path)) {
          await page.goto(APP + path);
          await page.waitForFunction(
            min => document.querySelectorAll("body *").length > min,
            MIN_ELEMENTS,
          );
          await page.waitForTimeout(1800);
        }

        const buttons = page.locator('main button:visible:enabled, main [role="combobox"]:visible');
        const count = await buttons.count();
        let button = null;

        for (let i = 0; i < count && !button; i++) {
          const key = await buttons
            .nth(i)
            .evaluate(
              e =>
                `${e.dataset.testId ?? ""}|${e.getAttribute("aria-label") ?? ""}|${e.textContent.trim().slice(0, 40)}`,
            );

          if (!pressed.has(key)) {
            pressed.add(key);
            button = buttons.nth(i);
          }
        }

        if (!button) break;

        errors = [];
        await button.click({ timeout: 3000 });
        await page.waitForTimeout(900);

        if (await page.locator(LAYER).count()) {
          const file = `${name}--${pressed.size}`;
          const layerCutOff = PHONE ? await page.evaluate(findCutOff) : [];
          const layer = await page.evaluate(measure);

          for (const item of layerCutOff) console.log(`CUT OFF ${file}: ${item}`);

          layers++;

          const misplaced = await page.evaluate(findMisplaced);

          if (misplaced.length) errors.push(`misplaced: ${misplaced.join("; ")}`);

          await page.screenshot({ path: `${OUT}/${file}.jpg`, type: "jpeg", quality: 70 });
          for (const d of layer.differences) (byDifference[d] ??= []).push(file);
          if (errors.length) {
            console.log(`FAIL ${file} ${[...new Set(errors)].join(" | ")}`);
            failed.push(file);
          }
        }
      } catch (e) {
        console.log(
          `skip ${name} button ${pressed.size}: ${String(e).split("\n")[0].slice(0, 120)}`,
        );
      }
    }
  }

  console.log(`\nDIALOGS AND MENUS ${layers}`);
  console.log("\nNOT MIRRORED");

  for (const [difference, names] of Object.entries(byDifference)) {
    console.log(
      `${difference} <- ${names.length > 4 ? `${names.length} screens` : names.join(", ")}`,
    );
  }

  await browser.close();

  if (failed.length) {
    console.log(`\nFailed: ${failed.join(", ")}`);
    process.exitCode = 1;
  }
};

main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
