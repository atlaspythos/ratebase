#!/usr/bin/env python3
"""
Generate 6 role-specific SEO landing pages for RateBase from index.html
and rebuild sitemap.xml covering all 7 URLs.
"""

from __future__ import annotations

import datetime as dt
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE_URL = "https://atlaspythos.github.io/ratebase"
TEMPLATE_PATH = ROOT / "index.html"
SITEMAP_PATH = ROOT / "sitemap.xml"

ROLES = [
    {
        "slug": "developer-rate-calculator.html",
        "preset": "developer",
        "title": "Freelance Web Developer Rate Calculator — RateBase",
        "h1": "Freelance Web Developer Rate Calculator",
        "description": "Calculate your minimum freelance software or web developer hourly rate, day rate, and 3-tier fixed project quotes—pre-loaded with developer income, tax, and overhead benchmarks.",
        "subtitle": "Pre-loaded with typical freelance developer benchmarks ($110k target take-home, 30% combined tax, $750/mo tools & infra, 65% billable utilization). Adjust any number to match your stack and region.",
    },
    {
        "slug": "designer-rate-calculator.html",
        "preset": "designer",
        "title": "Freelance Graphic & UX Designer Rate Calculator — RateBase",
        "h1": "Freelance Graphic & UX Designer Rate Calculator",
        "description": "Calculate your sustainable freelance graphic, brand, or UX designer hourly rate, day rate, and 3-tier client proposal quotes—accounting for revisions, taxes, and unpaid admin time.",
        "subtitle": "Pre-loaded with typical freelance design benchmarks ($80k target take-home, 28% tax, $600/mo creative suite & software overhead, 65% billable time). Edit any field to fit your studio.",
    },
    {
        "slug": "copywriter-rate-calculator.html",
        "preset": "writer",
        "title": "Freelance Copywriter Rate Calculator — RateBase",
        "h1": "Freelance Copywriter Rate Calculator",
        "description": "Find out what to charge as a freelance copywriter or content writer—work backward from your take-home pay, taxes, research hours, and realistic billable utilization.",
        "subtitle": "Pre-loaded with typical freelance copywriting benchmarks ($65k target take-home, 26% tax, 35 total hrs/wk, 60% billable writing time). Turn your hourly floor into fixed deliverable packages.",
    },
    {
        "slug": "video-editor-rate-calculator.html",
        "preset": "video",
        "title": "Freelance Video Editor Rate Calculator — RateBase",
        "h1": "Freelance Video Editor Rate Calculator",
        "description": "Calculate your freelance video editing hourly rate, day rate, and project package quotes—accounting for storage, GPU hardware, software licenses, taxes, and revisions.",
        "subtitle": "Pre-loaded with freelance video editor benchmarks ($75k target take-home, 27% tax, $800/mo hardware, storage & subscription overhead, 65% billable time). Adjust for short-form or long-form projects.",
    },
    {
        "slug": "consultant-rate-calculator.html",
        "preset": "consultant",
        "title": "Independent Consultant Rate Calculator — RateBase",
        "h1": "Independent Consultant Rate Calculator",
        "description": "Calculate your independent consulting hourly rate, day rate, and retainer pricing—built around lower billable utilization (sales & advisory time) and a stronger revenue buffer.",
        "subtitle": "Pre-loaded with independent consulting benchmarks ($130k target take-home, 32% tax, $900/mo overhead, 55% billable utilization, 20% buffer). Frame engagements as 3-tier fixed retainers.",
    },
    {
        "slug": "marketer-rate-calculator.html",
        "preset": "marketer",
        "title": "Freelance Marketer Rate Calculator — RateBase",
        "h1": "Freelance Marketer Rate Calculator",
        "description": "Calculate your freelance digital marketing, SEO, or growth consultant hourly rate, monthly retainer, and 3-tier project quotes factoring in taxes, reporting tools, and client calls.",
        "subtitle": "Pre-loaded with freelance marketer benchmarks ($85k target take-home, 28% tax, $550/mo analytics & tool stack, 60% billable time). Convert your floor rate into predictable monthly retainers.",
    },
]


def main() -> None:
    base_html = TEMPLATE_PATH.read_text(encoding="utf-8")
    today = dt.datetime.now(dt.timezone.utc).date().isoformat()

    for role in ROLES:
        page_url = f"{BASE_URL}/{role['slug']}"
        out = base_html

        out = re.sub(r"<title>.*?</title>", f"<title>{html.escape(role['title'])}</title>", out, count=1, flags=re.S)
        out = re.sub(
            r'<meta name="description" content="[^"]*" />',
            f'<meta name="description" content="{html.escape(role["description"])}" />',
            out,
            count=1,
        )
        out = re.sub(
            r'<link rel="canonical" href="[^"]*" />',
            f'<link rel="canonical" href="{page_url}" />',
            out,
            count=1,
        )
        out = re.sub(
            r'<meta property="og:url" content="[^"]*" />',
            f'<meta property="og:url" content="{page_url}" />',
            out,
            count=1,
        )
        out = re.sub(
            r'<meta property="og:title" content="[^"]*" />',
            f'<meta property="og:title" content="{html.escape(role["title"])}" />',
            out,
            count=1,
        )
        out = re.sub(
            r'<meta property="og:description" content="[^"]*" />',
            f'<meta property="og:description" content="{html.escape(role["description"])}" />',
            out,
            count=1,
        )
        out = re.sub(
            r'<meta name="twitter:title" content="[^"]*" />',
            f'<meta name="twitter:title" content="{html.escape(role["title"])}" />',
            out,
            count=1,
        )
        out = re.sub(
            r'<meta name="twitter:description" content="[^"]*" />',
            f'<meta name="twitter:description" content="{html.escape(role["description"])}" />',
            out,
            count=1,
        )
        out = out.replace(
            "<body>",
            f'<body data-default-preset="{role["preset"]}">',
            1,
        )
        out = re.sub(
            r"<h1>.*?</h1>",
            f"<h1>{html.escape(role['h1'])}</h1>",
            out,
            count=1,
            flags=re.S,
        )
        out = re.sub(
            r'<p class="hero-sub">.*?</p>',
            f'<p class="hero-sub">\n        {html.escape(role["subtitle"])}\n      </p>',
            out,
            count=1,
            flags=re.S,
        )
        # Update home link so visitors can easily jump back to the flagship page
        out = out.replace(
            '<a href="#top" class="brand" id="brand-home">',
            '<a href="./index.html" class="brand" id="brand-home">',
            1,
        )

        (ROOT / role["slug"]).write_text(out, encoding="utf-8")
        print(f"[OK] Generated {role['slug']} (preset={role['preset']})")

    # Rebuild sitemap.xml with all 7 URLs
    urls = [(f"{BASE_URL}/", "1.0")] + [(f"{BASE_URL}/{r['slug']}", "0.8") for r in ROLES]
    entries = "\n".join(
        f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{prio}</priority>\n  </url>"
        for u, prio in urls
    )
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}\n"
        "</urlset>\n"
    )
    SITEMAP_PATH.write_text(sitemap, encoding="utf-8")
    print(f"[OK] Updated sitemap.xml with {len(urls)} URLs")


if __name__ == "__main__":
    main()
