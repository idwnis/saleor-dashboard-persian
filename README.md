<div align="center">

# Saleor Dashboard – Persian & RTL

### پنل مدیریت فروشگاه Saleor با زبان فارسی و چیدمان راست‌به‌چپ

**The [Saleor](https://github.com/saleor/saleor) admin panel, fully translated into Persian (Farsi) with a mirrored right-to-left layout.**

[![React 18](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Saleor 3.23](https://img.shields.io/badge/Saleor-3.23-111111)](https://github.com/saleor/saleor)
[![Persian: 5,112/5,112 messages](https://img.shields.io/badge/Persian-5%2C112%2F5%2C112_messages-239F40)](locale/fa.json)
[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD--3--Clause-blue)](LICENSE)

[English](#english) · [فارسی](#فارسی) · [Quick start](#quick-start) · [Screenshots](#screenshots) · [How it works](#how-it-works) · [Known limits](#known-limits)

<img src="docs/persian/product.png" alt="Product editing page in Persian, laid out right to left" width="100%" />

</div>

> [!NOTE]
> This is an unofficial community fork of [saleor/saleor-dashboard](https://github.com/saleor/saleor-dashboard). It is not made or endorsed by Saleor Commerce. The original project's documentation is kept in [README.upstream.md](README.upstream.md).

<a id="english"></a>

## What this fork adds

|                       | Original dashboard | This fork                                                                                      |
| --------------------- | ------------------ | ---------------------------------------------------------------------------------------------- |
| **Persian messages**  | 1,113 of 5,112     | All 5,112                                                                                      |
| **Layout in Persian** | Left-to-right      | Right-to-left: sidebar, forms, menus, arrows and icons                                         |
| **Persian font**      | None               | [Vazirmatn](https://github.com/rastikerdar/vazirmatn), mixed cleanly with Inter for Latin text |

Arabic gets the mirrored layout too. Left-to-right languages keep their original layout.

## Screenshots

|                          Products                           |                         Orders                          |
| :---------------------------------------------------------: | :-----------------------------------------------------: |
| <img src="docs/persian/products.png" alt="Product list" />  | <img src="docs/persian/orders.png" alt="Order list" />  |
|                        **Settings**                         |                       **Sign in**                       |
| <img src="docs/persian/settings.png" alt="Settings page" /> | <img src="docs/persian/login.png" alt="Sign-in page" /> |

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

| Styles                                  | How they are mirrored                                                                                                       |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| CSS Modules and Macaw UI (Saleor's kit) | At build time, by `postcss-rtlcss` in [`vite.config.js`](vite.config.js), as separate left-to-right and right-to-left rules |
| Older Material UI styles                | In the browser, by `jss-rtl` in [`TextDirectionProvider.tsx`](src/components/Locale/TextDirectionProvider.tsx)              |
| Spacing written inside components       | With CSS logical properties such as `marginInlineStart`                                                                     |

[`persianFont.ts`](src/components/Locale/persianFont.ts) registers Vazirmatn for Persian characters only, so browsers download it only when Persian text appears. Translations are in [`locale/fa.json`](locale/fa.json).

To see every change, [compare this fork with the original](https://github.com/saleor/saleor-dashboard/compare/main...idwnis:saleor-dashboard-persian:main).

## Known limits

- **Tables stay left-to-right.** The data grid is drawn on a canvas that has no right-to-left mode. Persian text inside the cells reads correctly.
- **Date pickers use the Western calendar.** Dates shown in tables do use the Persian calendar, for example ۲۴ آذر ۱۴۰۵.
- **Some numbers use Latin digits**, such as order numbers.
- **Some dialogs and forms were not checked.** 43 main screens are opened in Persian in a real browser and checked for errors, layout overflow and mirrored spacing. Pop-up dialogs and less common forms are not covered. If something looks wrong, please [report it](https://github.com/idwnis/saleor-dashboard-persian/issues).

Type checks, lint, the full test suite (more than 7,200 tests) and the production build pass.

## Contributing

Better Persian wording, RTL fixes and bug reports are all welcome in [issues](https://github.com/idwnis/saleor-dashboard-persian/issues) and pull requests. Before opening a pull request, run `pnpm run check-types` and `pnpm test`.

<a id="فارسی"></a>

<div dir="rtl">

## فارسی

این پروژه نسخهٔ فارسی و راست‌به‌چپ پنل مدیریت [Saleor](https://github.com/saleor/saleor) است. در نسخهٔ اصلی فقط بخشی از متن‌ها ترجمه شده بود؛ اینجا هر ۵۱۱۲ پیام فارسی شده‌اند.

### امکانات

- ترجمهٔ کامل پنل مدیریت
- چیدمان راست‌به‌چپ برای منوی کناری، فرم‌ها، دکمه‌ها و آیکن‌ها
- فونت وزیرمتن برای متن فارسی، در کنار Inter برای متن لاتین
- نمایش تاریخ شمسی در جدول‌ها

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

- جدول‌ها چپ‌به‌راست می‌مانند، ولی متن فارسی داخل آن‌ها درست خوانده می‌شود.
- انتخابگر تاریخ هنوز از تقویم میلادی استفاده می‌کند.

اگر ترجمهٔ بهتری سراغ دارید یا ایرادی دیدید، لطفاً یک [issue](https://github.com/idwnis/saleor-dashboard-persian/issues) باز کنید.

</div>

## License and credits

The dashboard is built by [Saleor Commerce](https://github.com/saleor) and released under the [BSD 3-Clause License](LICENSE). This fork keeps the same license.

Persian text is set in [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar. Saleor is a trademark of its owner, used here only to say where the project comes from.
