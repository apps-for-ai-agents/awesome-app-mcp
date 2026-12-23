import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://mikamika06.github.io/awesome-app-mcp/"
REPO = "https://github.com/mikamika06/awesome-app-mcp"
SKIP = {"Contents", "Licence", "What counts"}
TITLE = "Awesome App MCP: MCP servers for Blender, Figma, Unity, Godot, Ableton, KiCad and other apps"
DESC = ("A curated list of MCP servers and bridges that let Claude Code, Cursor, Codex and other AI agents "
        "drive real apps: Blender MCP, Figma MCP, Unity MCP, Godot MCP, Canva, Photoshop, DaVinci Resolve, "
        "Ableton, KiCad, FreeCAD, Minecraft, Office and browsers. Official servers are marked; every link was opened.")

LINK = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
ENTRY = re.compile(r"^- \[([^\]]+)\]\((https?://[^)\s]+)\)( \(official\))? - (\S.*\.)$")


def anchor(text):
    return re.sub(r"[^\w\- ]", "", text.lower()).strip().replace(" ", "-")


def plain(md):
    return LINK.sub(r"\1", md).replace("`", "").replace("**", "")


def rich(md):
    out = html.escape(LINK.sub(r"\1", md).replace("**", ""), quote=False)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", out)


def where(url):
    p = urlparse(url)
    return (p.netloc.removeprefix("www.") + p.path).rstrip("/")[:70]


def parse(md):
    items, bad = [], []
    h2 = h3 = None
    for n, raw in enumerate(md.splitlines(), 1):
        line = raw.rstrip()
        if m := re.match(r"^## (.+)", line):
            h2, h3 = m[1], None
            continue
        if m := re.match(r"^### (.+)", line):
            h3 = m[1]
            continue
        if not h2 or h2 in SKIP or not line.startswith("- ["):
            continue
        m = ENTRY.match(line)
        if not m:
            bad.append(f"line {n}: not in the form '- [name](https://link) - Sentence.' or '- [name](https://link) (official) - Sentence.'")
            continue
        items.append({"name": m[1], "url": m[2], "official": bool(m[3]), "description": m[4],
                      "section": h2, "subsection": h3})
    return items, bad


def check(items, bad):
    seen = {}
    for it in items:
        key = it["url"].lower().rstrip("/")
        if key in seen:
            bad.append(f"duplicate link {it['url']} ({seen[key]} and {it['name']})")
        seen[key] = it["name"]
    return bad


def checked_on(md):
    m = re.search(r"last%20checked-(\d+)%20(\w+)%20(\d{4})", md)
    return f"{m[1]} {m[2]} {m[3]}" if m else ""


def body(items):
    parts, sections = [], []
    for it in items:
        if not sections or sections[-1][0] != it["section"]:
            sections.append((it["section"], []))
        groups = sections[-1][1]
        if not groups or groups[-1][0] != it["subsection"]:
            groups.append((it["subsection"], []))
        groups[-1][1].append(it)
    for name, groups in sections:
        parts.append(f'<section class="sec" data-s="{html.escape(name)}">')
        parts.append(f'<h2 id="{anchor(name)}">{html.escape(name)}</h2>')
        for sub, entries in groups:
            parts.append('<div class="grp">')
            if sub:
                parts.append(f'<h3 id="{anchor(sub)}">{html.escape(sub)}</h3>')
            parts.append('<div class="grid">')
            for k, it in enumerate(entries):
                text = " ".join([plain(it["name"]), plain(it["description"]), it["url"], sub or "", name,
                                 "official" if it["official"] else ""]).lower()
                badge = '<span class="off">official</span>' if it["official"] else ""
                parts.append(
                    f'<a class="card" style="animation-delay:{min(k, 24) * 18}ms" href="{html.escape(it["url"])}" '
                    f'data-s="{html.escape(name)}" data-t="{html.escape(text)}">'
                    f'<h4 class="n">{rich(it["name"])}{badge}</h4>'
                    f'<p class="h">{html.escape(where(it["url"]))}</p>'
                    f'<p class="d">{rich(it["description"])}</p></a>')
            parts.append("</div></div>")
        parts.append("</section>")
    return "\n".join(parts)


def jsonld(items, modified):
    data = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "Awesome App MCP",
        "url": BASE,
        "description": DESC,
        "dateModified": modified,
        "isBasedOn": REPO,
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "about": {"@type": "Thing", "name": "Model Context Protocol servers for desktop and creative apps"},
        "mainEntity": {
            "@type": "ItemList",
            "numberOfItems": len(items),
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "url": it["url"], "name": plain(it["name"])}
                for i, it in enumerate(items)
            ],
        },
    }
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def llms(items, checked):
    lines = ["# Awesome App MCP", "", f"> {DESC}", "",
             "Each entry lets an AI agent drive a real application through MCP or an interface made for agents. "
             f"(official) means the app's own vendor publishes it. Entries last checked: {checked}. "
             f"Source of truth: {REPO}/blob/main/README.md", ""]
    current = None
    for it in items:
        head = it["section"] + (f" / {it['subsection']}" if it["subsection"] else "")
        if head != current:
            lines += ["", f"## {head}", ""] if current else [f"## {head}", ""]
            current = head
        off = " (official)" if it["official"] else ""
        lines.append(f"- [{plain(it['name'])}]({it['url']}){off}: {plain(it['description'])}")
    return "\n".join(lines) + "\n"


def main():
    md = (ROOT / "README.md").read_text()
    items, bad = parse(md)
    bad = check(items, bad)
    if bad:
        print("\n".join(bad))
        sys.exit(1)
    if len(sys.argv) > 1 and sys.argv[1] == "--check":
        print(f"{len(items)} entries, format and duplicates OK")
        return
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
    checked = checked_on(md)
    modified = subprocess.run(["git", "-C", str(ROOT), "log", "-1", "--format=%cI"],
                              capture_output=True, text=True).stdout.strip()
    sections = list(dict.fromkeys(i["section"] for i in items if i["section"] != "Other lists"))
    stats = [(len(items), "entries"), (sum(i["official"] for i in items), "official"),
             (len(sections), "kinds of app")]
    page = (ROOT / "site" / "page.html").read_text()
    page = (page.replace("{{TITLE}}", html.escape(TITLE))
                .replace("{{DESC}}", html.escape(DESC))
                .replace("{{BASE}}", BASE)
                .replace("{{REPO}}", REPO)
                .replace("{{CHECKED}}", html.escape(checked))
                .replace("{{COUNT}}", str(len(items)))
                .replace("{{STATS}}", "".join(f'<div class="stat"><b data-n="{n}">{n}</b><span>{l}</span></div>' for n, l in stats))
                .replace("{{JSONLD}}", jsonld(items, modified))
                .replace("{{BODY}}", body(items)))
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    shutil.copytree(ROOT / "media", out / "media")
    shutil.copy(ROOT / "site" / "style.css", out / "style.css")
    shutil.copy(ROOT / "site" / "app.js", out / "app.js")
    shutil.copy(ROOT / "README.md", out / "README.md")
    (out / "index.html").write_text(page)
    (out / "llms.txt").write_text(llms(items, checked))
    (out / "entries.json").write_text(json.dumps(
        {"count": len(items), "official": sum(i["official"] for i in items), "checked": checked, "source": REPO,
         "entries": [{**i, "name": plain(i["name"]), "description": plain(i["description"])} for i in items]},
        ensure_ascii=False, indent=1))
    (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n")
    (out / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"<url><loc>{BASE}</loc><lastmod>{modified[:10]}</lastmod></url>\n"
        f"<url><loc>{BASE}llms.txt</loc><lastmod>{modified[:10]}</lastmod></url>\n"
        "</urlset>\n")
    (out / ".nojekyll").write_text("")
    print(f"{len(items)} entries -> {out}")


main()
