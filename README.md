# Mecheria Shopping — 3D Website Mockup

A premium, fully-animated landing page mockup for **Mecheria Shopping** — a buying intermediary based in Mecheria, Algeria, that sources products from Temu, AliExpress and other global marketplaces.

- Instagram: [@mecheriabuying](https://www.instagram.com/mecheriabuying/) · 36.4K followers
- TikTok: [@mecheriabuying](https://www.tiktok.com/@mecheriabuying)

## Preview

Open `index.html` in any modern browser, or serve the folder locally:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## What's inside

- **Animated loader** with brand mark and progress percentage
- **Custom blend-mode cursor** with hover scaling
- **Three.js 3D hero scene** — 12 floating physically-based objects (gift packages with bows, shopping bags with handles, extruded 3D hearts, glossy orbs, toruses), 240 additive-blended particles, mouse parallax, scroll-driven camera zoom, ACES tone mapping
- **Glassmorphism nav** that condenses on scroll
- **Bilingual EN / AR toggle** (full RTL support; Cairo + Playfair Display + Space Grotesk fonts)
- **3D rotating profile card** in About — mouse-controlled tilt
- **4-step "How it works"** with tilt-on-hover cards
- **Service cards** with animated shine sweep
- **Animated stat counters** over a dark parallax glow band
- **Recent hauls gallery** matching the Instagram highlight names (Inspos 8, تصويرنا, H.K items, ✨ توضيح, Our hauls, etc.)
- **Testimonials** in EN + AR
- **Quick-order contact form** + Instagram / TikTok / WhatsApp channel cards
- **Marquee strip** with brand keywords
- **Reveal-on-scroll** for every section, fully responsive (down to mobile)

## Stack

- Pure HTML / CSS / vanilla JS — **no build step**
- [Three.js](https://threejs.org/) 0.160 via ES module importmap (loaded from unpkg CDN)
- Google Fonts: Cairo (Arabic), Playfair Display (display), Space Grotesk (body)

## Files

| File | Purpose |
|------|---------|
| `index.html` | Markup for all sections (loader, nav, hero, about, how, services, stats, gallery, testimonials, contact, footer) |
| `style.css` | Full design system, animations, responsive breakpoints |
| `hero3d.js` | Three.js hero scene (packages, bags, hearts, orbs, particles) |
| `app.js` | Loader, custom cursor, scroll reveals, 3D card tilt, counters, language toggle |

## Color palette

Pulled from the Instagram avatar — warm peach / pink / cream:

| Swatch | Hex | Use |
|--------|-----|-----|
| 🟧 | `#fff7f1` | Background |
| 🌸 | `#ff8a9b` | Pink accent |
| 🍑 | `#ffb88c` | Peach accent |
| 🥐 | `#ffd6a5` | Cream |
| 💗 | `#ff6f91` | Rose highlight |

## Mobile

Fully responsive down to ~360px. Custom cursor disabled on touch devices. Three.js scene scales with viewport.

---

Crafted with care for the Mecheria Shopping brand.
