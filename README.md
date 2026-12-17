<div align="center">

# Persian Dashboard for Saleor

### پنل مدیریت فارسی و راست‌به‌چپ برای فروشگاه‌های Saleor

**An admin panel for [Saleor](https://github.com/saleor/saleor) stores, made for Persian: every message translated, every screen laid out right to left, and usable on a phone.**

[![React 18](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Saleor 3.23](https://img.shields.io/badge/Saleor-3.23-111111)](https://github.com/saleor/saleor)
[![Persian: 5,113/5,113 messages](https://img.shields.io/badge/Persian-5%2C113%2F5%2C113_messages-239F40)](locale/fa.json)
[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD--3--Clause-blue)](LICENSE)

[Features](#features) · [فارسی](#فارسی) · [Quick start](#quick-start) · [Screenshots](#screenshots) · [How it works](#how-it-works) · [Known limits](#known-limits)

<img src="docs/persian/products.png" alt="Product list in Persian, with the menu and the table laid out right to left" width="100%" />

</div>

## Features

- **Fully Persian.** All 5,113 messages are translated, including errors, hints and empty pages.
- **Right to left everywhere.** The sidebar, tables, forms, dialogs, menus, arrows and icons are all mirrored.
- **Works on phones.** Pages, filters, forms and dialogs fit a small screen.
- **Persian calendar.** Every date is shown in the Persian (Jalali) calendar, for example ۲۴ آذر ۱۴۰۵. Date fields take a Jalali date, typed as ۱۴۰۵/۰۹/۲۴ or picked from a right-to-left calendar that works by keyboard and on phones, and still send Saleor the usual Gregorian date.
- **A proper Persian font.** [Vazirmatn](https://github.com/rastikerdar/vazirmatn) for Persian text, mixed cleanly with Inter for Latin text.
- **Everything a Saleor store needs.** Products, orders, customers, discounts, shipping, taxes, translations and extensions.

Staff can also switch to Arabic, which is laid out right to left too, or to English and other left-to-right languages.

## Screenshots

|                           Orders                            |                         Editing a product                         |
| :---------------------------------------------------------: | :---------------------------------------------------------------: |
|   <img src="docs/persian/orders.png" alt="Order list" />    | <img src="docs/persian/product.png" alt="Product editing page" /> |
|                        **Settings**                         |                            **Sign in**                            |
| <img src="docs/persian/settings.png" alt="Settings page" /> |      <img src="docs/persian/login.png" alt="Sign-in page" />      |

### On a phone

|                                 Menu                                 |                                  Products                                   |                                 Editing a product                                  |                                   Settings                                   |
| :------------------------------------------------------------------: | :-------------------------------------------------------------------------: | :--------------------------------------------------------------------------------: | :--------------------------------------------------------------------------: |
| <img src="docs/persian/phone-menu.png" alt="Open menu on a phone" /> | <img src="docs/persian/phone-products.png" alt="Product list on a phone" /> | <img src="docs/persian/phone-product.png" alt="Product editing page on a phone" /> | <img src="docs/persian/phone-settings.png" alt="Settings page on a phone" /> |

The products and customers shown are sample data from Saleor's demo store.

## Quick start

You need **Node.js 24**, **pnpm**, and a running [Saleor](https://github.com/saleor/saleor) API.

```bash
git clone https://github.com/idwnis/saleor-dashboard-persian.git
cd saleor-dashboard-persian
cp .env.template .env
pnpm install
```

Set these values in `.env`:

```bash
API_URL=http://localhost:8000/graphql/   # keep the slash at the end
LOCALE_CODE=FA                           # open in Persian by default
```

Then start it:

```bash
pnpm run dev
```

Open <http://localhost:9000>. If the browser reports CORS errors, add this address to [`ALLOWED_CLIENT_HOSTS`](https://docs.saleor.io/setup/configuration#allowed_client_hosts) in Saleor.

**Switching language:** each staff member can choose a language in the preferences on their own staff profile page. The browser remembers that choice, and it takes priority over `LOCALE_CODE`.

### Docker

```bash
docker build --tag saleor-dashboard-persian .
docker run --publish 8080:80 \
  --env "API_URL=https://your-saleor.example/graphql/" \
  --env "LOCALE_CODE=FA" \
  saleor-dashboard-persian
```

Open <http://localhost:8080>. All other settings are in [docs/configuration.md](docs/configuration.md).

## How it works

The dashboard is styled in several ways, and each one needs its own way of mirroring:

| Styles                                  | How they are mirrored                                                                                                        |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| CSS Modules and Macaw UI (Saleor's kit) | At build time, by `postcss-rtlcss` in [`vite.config.js`](vite.config.js), as separate left-to-right and right-to-left rules  |
| Older Material UI styles                | In the browser, by `jss-rtl` in [`TextDirectionProvider.tsx`](src/components/Locale/TextDirectionProvider.tsx)               |
| Spacing written inside components       | With CSS logical properties such as `marginInlineStart`                                                                      |
| Tables (drawn on a canvas)              | The whole grid is flipped, then text, pictures and clicks are flipped back, in [`Datagrid/rtl`](src/components/Datagrid/rtl) |

[`persianFont.ts`](src/components/Locale/persianFont.ts) registers Vazirmatn for Persian characters only, so browsers download it only when Persian text appears. Translations are in [`locale/fa.json`](locale/fa.json).

## Known limits

- **Exported files keep Gregorian dates.** CSV and Excel exports are made by the Saleor server.
- **Time boxes use the browser's own time input**, which may show Latin digits.
- **Some numbers use Latin digits**, such as order numbers.
- **Rare forms were not checked.** 43 main screens are opened in Persian in a real browser, at desktop and phone size, together with the dialogs and menus their buttons open. Forms that need special data or several steps are not covered. If something looks wrong, please [report it](https://github.com/idwnis/saleor-dashboard-persian/issues).

Type checks, lint, the full test suite (more than 7,200 tests) and the production build pass.

## Contributing

Better Persian wording, RTL fixes and bug reports are all welcome in [issues](https://github.com/idwnis/saleor-dashboard-persian/issues) and pull requests. Before opening a pull request, run `pnpm run check-types` and `pnpm test`.

<a id="فارسی"></a>

<div dir="rtl">

## فارسی

این پروژه یک پنل مدیریت فارسی و راست‌به‌چپ برای فروشگاه‌هایی است که با [Saleor](https://github.com/saleor/saleor) ساخته شده‌اند. هر ۵۱۱۳ پیام پنل به فارسی ترجمه شده و همهٔ صفحه‌ها برای خواندن از راست به چپ چیده شده‌اند.

### امکانات

- ترجمهٔ کامل پنل مدیریت
- چیدمان راست‌به‌چپ برای منوی کناری، جدول‌ها، فرم‌ها، پنجره‌ها، دکمه‌ها و آیکن‌ها
- فونت وزیرمتن برای متن فارسی، در کنار Inter برای متن لاتین
- تقویم شمسی برای همهٔ تاریخ‌ها: نمایش، تایپ تاریخ (مثل ۱۴۰۵/۰۹/۲۴) و انتخاب از تقویم راست‌به‌چپ، با صفحه‌کلید و روی موبایل
- نمایش درست صفحه‌ها، فیلترها، فرم‌ها و پنجره‌ها روی موبایل

### راه‌اندازی

به Node.js نسخهٔ ۲۴، ابزار pnpm و یک سرور Saleor در حال اجرا نیاز دارید.

</div>

```bash
git clone https://github.com/idwnis/saleor-dashboard-persian.git
cd saleor-dashboard-persian
cp .env.template .env
pnpm install
pnpm run dev
```

<div dir="rtl">

پیش از اجرای `pnpm run dev`، این مقدارها را در فایل `.env` تنظیم کنید:

</div>

```bash
API_URL=http://localhost:8000/graphql/
LOCALE_CODE=FA
```

<div dir="rtl">

سپس نشانی <http://localhost:9000> را باز کنید. هر کاربر می‌تواند زبان را از بخش تنظیمات شخصی در صفحهٔ پروفایل خود تغییر دهد.

### محدودیت‌ها

- فایل‌های خروجی CSV و Excel را سرور Saleor می‌سازد و تاریخ‌هایشان میلادی است.
- کادر ساعت همان کادر خود مرورگر است و ممکن است رقم لاتین نشان دهد.
- بعضی عددها، مثل شمارهٔ سفارش، با رقم لاتین نمایش داده می‌شوند.
- فرم‌های کم‌کاربرد که چند مرحله یا دادهٔ خاص لازم دارند بررسی نشده‌اند.

اگر ترجمهٔ بهتری سراغ دارید یا ایرادی دیدید، لطفاً یک [issue](https://github.com/idwnis/saleor-dashboard-persian/issues) باز کنید.

</div>

## License and credits

This is an independent project. It is built on [Saleor Dashboard](https://github.com/saleor/saleor-dashboard) by Saleor Commerce, whose code is released under the [BSD 3-Clause License](LICENSE), and it uses the same license. The original documentation is kept in [README.upstream.md](README.upstream.md).

Persian text is set in [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar. Saleor is a trademark of its owner. This project is not made or endorsed by Saleor Commerce.
