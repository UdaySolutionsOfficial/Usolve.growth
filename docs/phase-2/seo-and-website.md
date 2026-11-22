# SEO, Metadata & Web Architecture — USolve Growth Platform

## 1. Overview
The corporate website for **USolve** is architected for maximum organic search discovery, social media richness, and static performance on Cloudflare Pages.

---

## 2. Meta Tags & OpenGraph

Each page exports tailored metadata containing:
- **Title**: Formatted with brand title template: `%s | USolve — Engineering Scalable Software & Digital Growth`.
- **Description**: Actionable, concise value propositions highlighting USolve's 5 core pillars.
- **OpenGraph & Twitter Card**: Rich preview tags configured for high click-through rates across LinkedIn, Meta, and Twitter.
- **Canonical URLs**: Generated cleanly per route.

---

## 3. Structured Data (JSON-LD)

Implemented directly in `src/app/(public)/layout.tsx`:
- **Organization Schema**:
  ```json
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "USolve",
    "url": "https://usolve.in",
    "logo": "https://usolve.in/assets/brand/logo-usolve-transparent.png",
    "sameAs": [
      "https://www.linkedin.com/company/usolve-software",
      "https://twitter.com/usolve_in"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "email": "contact@usolve.in"
    }
  }
  ```
- **WebSite Schema**:
  Enables Google search box indexing and breadcrumbs.

---

## 4. Search Engine Crawlability (`sitemap.xml` & `robots.txt`)

- **Dynamic Sitemap (`src/app/sitemap.ts`)**:
  Prerendered at static build time into `/out/sitemap.xml`. Indexes all public corporate pages with appropriate `changeFrequency` and `priority` values (`1.0` for homepage, `0.9` for services and join-us, `0.8` for work).
- **Robots Policy (`src/app/robots.ts`)**:
  Prerendered into `/out/robots.txt`. Allows full crawling of all public routes while strictly disallowing crawlers on administrative and private associate areas:
  ```txt
  User-agent: *
  Allow: /
  Disallow: /admin/
  Disallow: /portal/
  Disallow: /setup-account
  Sitemap: https://usolve.in/sitemap.xml
  ```
