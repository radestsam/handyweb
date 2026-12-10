# Changelog

All notable changes to HandyWeb are listed here. The project uses [Semantic Versioning](https://semver.org/).

## Unreleased

## 1.5.1 - 2026-12-10

### Added

- The sitemap lists a `lastmod` date for each tool page. The date comes from the last Git change to that tool.

### Changed

- Dependencies: Astro 7.5.0, Vite 8.4.1, Playwright 1.65.2, Prettier 3.10.2, marked 18.4.0, `@cfworker/json-schema` 4.1.7, and `actions/setup-node` 7.2.0. The `css-what` package moves to 8.1.0 to clear the audit warnings.
- The browser test jobs in CI have a 40-minute limit, and three browser tests allow for differences in Firefox and WebKit.

### Fixed

- Time Zone Converter: the page renders the same on the server and in the browser, so the hydration error in Firefox and WebKit is gone.
- Image Watermark: the preview no longer fails when the font does not load.

## 1.5.0 - 2026-12-07

### Added

- Markdown to PDF: Markdown or an `.md` file to a PDF with text that can be selected. Pick the body, heading, and code fonts from ten self-hosted fonts (Vazirmatn, Estedad, Noto Naskh Arabic, Lalezar, Inter, Noto Sans, Merriweather, Noto Serif, JetBrains Mono, Fira Code), the page size, margins, text size, and direction. A line with `<!-- pagebreak -->` or `\pagebreak` starts a new page. The browser makes the PDF through its print dialog, and the first level 1 heading names the file.

### Changed

- The "New" badge moves to Markdown to PDF.
- The Markdown to PDF page says that its fonts are from Google Fonts under the SIL Open Font License 1.1. The files load from this site, and no font request goes to Google.

## 1.4.0 - 2026-12-06

### Added

- ROT13 Decoder and Encoder: one step encodes and decodes, with ROT47 for digits and symbols. The page says that it is not encryption.
- GCD and LCM Calculator: two or more whole numbers, with Persian digits. Very large numbers stay exact.
- Prime Number Checker and Generator: check a number, see its prime factors and the next and previous prime, or list the primes of a range up to 10 million.
- Scientific Notation Converter: scientific, E, engineering, and standard forms, with optional rounding to significant figures. No digit is lost.
- Full-Width and Half-Width Converter: turn characters such as ＡＢＣ and １２３ into normal text, or make full-width text.
- A "New" badge on the newest tool, in the tool lists, in the sidebar, and on its page. It moves when the next tool is added.
- Bookmarks: a Bookmark button next to the title of each tool page, and a Bookmarked Tools section above Popular Tools on the home page. The list stays in your browser.

### Changed

- The browser stores a third key, `handyweb:bookmarks`, with the ids of the bookmarked tools only. The privacy page lists it.
- Titles, descriptions, and keywords of the new tools use the phrases that people search for, in Persian and English.

## 1.3.1 - 2026-12-05

### Changed

- Updated `marked` to 18.3.0, `sql-formatter` to 15.10.0, and the dev tools `@axe-core/playwright`, `@types/node`, `@types/react`, `eslint-plugin-astro`, `typescript-eslint`, and `vitest`.

## 1.3.0 - 2026-12-05

### Added

- SEO tools: Meta Tag Generator, Robots.txt Generator, Robots.txt Validator, Schema Markup Generator, UTM Link Builder, XML Sitemap Generator, Heading Checker, Keyword Density Analyzer, Meta Description Preview, Open Graph Preview, and OG Image Generator.
- CSV to Excel and Excel to CSV: convert in both directions with Persian text, dates, and leading zeros kept. It needs no new package.
- SQLite Viewer: open a `.db` or `.sqlite` file, browse the tables, run a `SELECT` query, and export the result as CSV. The file stays on your device. It uses `sql.js` 1.17.0 in a worker, and the Stop button ends a long query.

### Changed

- Titles, descriptions, and keywords of the new tools use the phrases that people search for, in Persian and English.

### Fixed

- DOMPurify is 3.5.1, which fixes the `SAFE_FOR_TEMPLATES` bypass.
- `minimatch` is 11.0.10.
- The deploy job turns off the package cache of `actions/setup-node`.

## 1.2.1 - 2026-12-01

### Added

- A call to action card under the QR tools and the `nw` network tools. Each tool has its own text, and the card links to [pvnd.io](https://pvnd.io) or [nwrk.ir](https://nwrk.ir).

### Changed

- The popular tools on the home page are now 16 tools that people search for most, such as PDF Merge, PDF Compress, Image Compressor, and Images to PDF. Each row has a title and one line in the words of a search, and no category line.
- Links to other sites open in a new tab: the call to action, the `nw` install link, the GitHub links, and the credit link. Screen readers announce it.
- SEO: every page has a `robots` meta tag with large preview limits, and the `twitter:title`, `twitter:description`, `og:image:type`, and `application-name` tags. Eleven tool descriptions now fit 70 to 160 characters.

### Fixed

- The DOCX reader has its own chunk and size budget.
- `cross-spawn` is pinned to a patched version.

## 1.2.0 - 2026-12-01

### Added

- PDF Page Numbers: position, format, start number, first page, size, and Persian or Latin digits.
- PDF Form Filler: text fields, check boxes, drop-down lists, radio buttons, and option lists, with an optional flatten step.
- PDF Annotator: highlight, underline, pen, and Persian or English notes on a page preview, with undo.
- PDF Redactor: mark areas on a page preview. Pages with a box become pictures, and the metadata, bookmarks, and form are removed, so the removed text does not stay in the file.
- PDF Compare: page-by-page text differences of two PDFs, and a picture of the visual difference of a page.
- PDF Signature: draw a signature or upload a picture, place it on a page preview, and put it on one page or all pages. It is a picture, not a digital signature.
- PDF Crop: trim the margins of one page or all pages by dragging on a preview or typing percentages. The cut part stays in the file, and the page says so.
- PDF Flatten: turn form fields and annotations into fixed page content.
- PDF Image Extractor: the pictures of a PDF as JPEG (unchanged) or PNG, one by one or in a ZIP file.
- Text to PDF: plain text or a TXT file to A4 or Letter pages, with Persian text shaped by the browser and the direction of each paragraph found automatically.
- Markdown Editor: a PDF download of the preview text, made with the Text to PDF code.
- PDF Text Extractor: a Markdown output with headings (from the text size), lists, and joined paragraphs.
- CBZ and CBR to PDF: the pictures of a comic archive, in number order, one for each page. A CBR is read with `libarchive.js` in a worker; a CBR with a password is refused.
- PDF Watermark and Overlay: a picture or pages of another PDF can go on every page, besides text.
- DOCX to Markdown: headings, lists, tables, bold and italic text, links, and pictures from the Word styles.
- Markdown to DOCX: headings, lists, tables, links, and code as Word styles, with right-to-left paragraphs for Persian text.
- Invoice Generator: a PDF invoice with a Persian template (Jalali date, Toman, VAT, total in words) or an English one.
- Resume Builder: a one-column Persian or English resume as a PDF or an HTML file.

## 1.1.0 - 2026-11-30

### Added

- Live previews in the image tools. Rotate, flip, blur, pixelate, crop, resize, watermark, and collage redraw the result while you change a setting. The compressor, the converter, and the favicon generator make the real file a short time after the last change.
- JSON tools: JSON Tree Viewer, JSONPath Tester, JSON Schema Generator, JSON to Code, JSON to TOML, JSON to XML, JSON to SQL, and JSON to HTML Table.
- CSV tools: CSV Editor, CSV Cleaner, CSV Column Manager, CSV Transposer, CSV to TSV, CSV to XML, CSV to SQL, CSV to Markdown, CSV to Chart, SQL to CSV, and Pivot Table.
- Developer tools: OpenAPI Viewer, OpenAPI Generator, cURL Builder, cURL to Fetch, Mock API Generator, Mock Data Generator, .env Editor, .gitignore Generator, Dockerfile Generator, Nginx Config Generator, PWA Manifest Generator, README Generator, Changelog Generator, Commit Message Generator, and License Picker.
- nw tools: nw Command Builder and seven guide pages (DNS Lookup, TLS Certificate Check, Diagnose, Iran Internet Check, Path Trace, Interference Check, and Network Settings). They build the command for the [`nw`](https://nwrk.ir) CLI. They do not run a check.
- Testers: CSS Selector Tester, XPath Tester, and Glob Tester.
- Web and content tools: Markdown Table Editor, HTML Table Generator, iframe Generator, Code Screenshot, ZIP Tool, and Image Collage.
- The JWT tool can build and sign tokens. The Base64 tool has a Basic Auth mode. The Regex Tester explains the pattern.
- Google Analytics through Google Tag Manager.

### Changed

- The image tools download the result directly. The separate apply step is gone.
- Tool pages no longer show the "works on your device" badge. The sidebar already says it.
- Page copy of the new tools is written for the phrases people search for.

## 1.0.0 - 2026-11-28

### Added

- Each tool page links to the GitHub bug form, with the tool, the page, and the release filled in.
- Security headers from one source (`apps/web/security-headers.json`): an enforced Content-Security-Policy with script and style hashes, HSTS, `Permissions-Policy`, `Referrer-Policy: no-referrer`, and cache rules. The build writes a Cloudflare `_headers` file, nginx snippets, and a CSP meta tag in each page.
- Tool pages contain the tool UI in their HTML, so the page does not move when the tool starts.
- Static site with Persian (RTL) and English (LTR) pages, light and dark themes, and self-hosted Noto Sans and Estedad fonts.
- Metric-matched system font fallbacks, so the page does not move when the web fonts load.
- Tool registry, runtime, worker protocol, and file helpers.
- Base64 Encoder and Decoder.
- JSON Formatter and Validator.
- SHA-256, SHA-384, and SHA-512 Hash Generator for text and files, plus MD5 and SHA-1 with a legacy warning.
- Persian Text Normalizer and Digit Converter.
- Jalali and Gregorian Date Converter.
- Word and Character Counter.
- Case Converter (UPPERCASE, lowercase, Title Case, Sentence case).
- Remove Duplicate Lines.
- Sort Lines Alphabetically, with Persian alphabetical order and natural number order.
- Text Cleaner, with a Persian preset.
- URL Encoder and Decoder, for one part of a URL or a full URL.
- HTML Entity Encoder and Decoder.
- Unicode Escape and Unescape.
- Unicode Character Inspector.
- XML Formatter and Validator.
- JWT Decoder, with a clear note that it does not verify the signature.
- HMAC Generator and Verifier.
- Password and Passphrase Generator, with the EFF large wordlist.
- Random Token and Bytes Generator.
- UUID and ULID Generator, with an inspector for the version and the time.
- Text Diff Checker, by lines, words, or characters, with a unified patch.
- Regex Tester, with a time limit and a warning for slow patterns.
- Unix Timestamp Converter, with Jalali dates.
- Number Base Converter, for bases 2 to 36 with exact large numbers.
- QR Code Generator, with PNG and SVG download.
- Reverse Text, Text Repeater, and Text Splitter and Joiner.
- Find and Replace, with plain text and regex modes.
- JSON String Escaper and Unescaper.
- Slug Generator, with Latin and Persian slugs.
- Lorem Ipsum Generator, with Persian placeholder text.
- Email, URL, and Phone Extractor.
- Number to Persian Words, with decimals, ordinals, and Rial or Toman.
- Persian Half-Space (ZWNJ) Fixer.
- Persian Punctuation Fixer and Persian Text Direction Fixer.
- YAML Formatter and Validator, and JSON and YAML Converter.
- SQL Formatter for six dialects.
- HTML, CSS, and JavaScript Formatters.
- JSON and CSV Converter, with an Excel-friendly download.
- JSON Diff.
- JSON Schema Validator.
- Color Converter, with WCAG contrast.
- URL Parser and Inspector, with warning signs for deceptive links.
- Cron Expression Parser.
- HTTP Header Parser, with a security header check, and User-Agent Parser.
- Text to Hex and Text to Binary Converters.
- File to Base64 and Data URI.
- Gzip and Deflate Compressor.
- Subtitle Converter (SRT and VTT), with time shift and Windows-1256 repair.
- Text Encryption with a Passphrase (AES-256-GCM, PBKDF2).
- TOTP Code Generator.
- File Type Detector.
- Certificate and CSR Decoder.
- HTML Previewer in a sandboxed frame.
- Markdown Editor and Preview, with sanitized HTML.
- Image Resizer, with a size check before decoding.
- Image Rotator and Image Flipper.
- Image Cropper with aspect ratios.
- Image Converter (PNG, JPEG, WebP).
- Image Compressor, with a warning when the result is larger.
- Image Metadata Viewer and Remover (lossless, checked by reading the output again).
- Image Color Picker.
- Image Palette Extractor.
- Image Comparer (slider, opacity, and pixel difference).
- Image Blur Tool, for the whole picture or one area.
- Image Pixelator, for the whole picture or one area.
- Image Watermark Tool (Persian or English text, or a logo).
- Favicon Generator (ICO, Apple and app icons, manifest, and HTML in one ZIP).
- SVG Viewer and SVG to PNG, with unsafe parts removed.
- SVG Optimizer.
- Unit Converter, with Iranian units.
- Percentage Calculator.
- Discount Calculator.
- VAT Calculator, with a rate that the user enters.
- Date Difference Calculator for Persian (Jalali) and Gregorian dates.
- Aspect Ratio Calculator.
- Image Resolution and Print Size Calculator.
- CSS Unit Converter.
- Roman Numeral Converter.
- Binary and Hex Calculator.
- Color Contrast Checker (WCAG).
- Time Zone Converter (uses the time zone data of the browser).
- Barcode Generator (Code 128, EAN-13, EAN-8, UPC-A).
- QR Code and Barcode Reader (camera or picture).
- IP Subnet Calculator for IPv4 and IPv6.
- MAC Address Formatter.
- HTTP Status Code Reference, with its data source in `docs/reference-data.md`.
- MIME Type and File Extension Lookup.
- Private and Reserved IP Ranges reference.
- QR Code Generator: Wi-Fi, email, and contact (vCard) forms.
- PDF Merger, with reordering. The PDF library loads only when a PDF is opened.
- Images to PDF (JPEG, PNG, WebP, GIF, BMP), with A4, Letter, or image-sized pages and margins.
- PDF to Images (PNG or JPEG at 72, 150, or 300 dpi), with a page list and a ZIP download.
- PDF Metadata Editor: view, edit, or remove the title, author, app, and dates. It also removes XMP metadata and unused objects.
- PDF Text Extractor, with page headers, copy, and a TXT download.
- PDF Watermark, with Persian text, color, layout, angle, size, and opacity.
- PDF Page Organizer: page thumbnails, turn, reorder, remove, extract selected pages, and split into single pages.
- PDF Compressor (experimental): compresses JPEG images again and removes unused parts. It does not promise a smaller file.
- Password Strength Checker (zxcvbn-ts), with the time to guess and Persian and English suggestions.
- Installable app (web app manifest per language) and a service worker that keeps the site and opened tools working offline.
- About, Privacy, Open Source, and Contribute pages.
- Privacy, accessibility, and end-to-end tests.
