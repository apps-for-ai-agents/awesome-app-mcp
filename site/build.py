import html
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
BASE = "https://apps-for-ai-agents.github.io/awesome-app-mcp/"
PATH = "/awesome-app-mcp/"
REPO = "https://github.com/apps-for-ai-agents/awesome-app-mcp"
WIDER = "https://github.com/punkpeye/awesome-mcp-servers"
SKIP = {"Contents", "Licence", "What counts"}
OURS = ("Affiche", "voxyard", "earful", "Underpaint", "Ledge", "Playset")
TITLE = "Awesome App MCP: MCP servers that let AI agents drive apps"
H1_NAME = "Awesome App MCP"
H1_SUB = "MCP servers that let AI agents drive real apps"
DESC = ("A curated list of MCP servers and bridges that let Claude Code, Cursor, Codex and other AI agents "
        "drive real apps: Blender MCP, Figma MCP, Unity MCP, Godot MCP, Canva, Photoshop, DaVinci Resolve, "
        "Ableton, KiCad, FreeCAD, Minecraft, Office and browsers. Official servers are marked; every link was opened.")
OG_ALT = "Awesome App MCP: MCP servers that let AI agents drive real apps"
HERO_QUERY = "blender"

SECTIONS = {
    "Design and 2D graphics": ("design", "Design"),
    "3D": ("model", "3D"),
    "Game engines": ("games", "Games"),
    "Minecraft and voxel worlds": ("voxel", "Minecraft"),
    "Audio and music": ("audio", "Audio"),
    "Video, motion and streaming": ("video", "Video"),
    "CAD, BIM and GIS": ("cad", "CAD"),
    "Electronics": ("pcb", "Electronics"),
    "Office and documents": ("office", "Office"),
    "Browsers": ("browser", "Browsers"),
    "Operating systems and any app": ("desktop", "Any app"),
    "Other lists": (None, "Other lists"),
}

LINK = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
ENTRY = re.compile(r"^- \[([^\]]+)\]\((https?://[^)\s]+)\)( \(official\))? - (\S.*\.)$")
GH = re.compile(r"^https://github\.com/([^/]+)/([^/#?]+)/?$")


def esc(s):
    return html.escape(s, quote=True)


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


def words(s):
    return len(s.split())


def join_and(names):
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1]


def article(word):
    return "an" if re.match(r"[AEIOaeio]|Unreal", word) else "a"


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


def iso(checked):
    try:
        return datetime.strptime(checked, "%d %b %Y").strftime("%Y-%m-%d")
    except ValueError:
        return ""


def nice_date(stamp):
    try:
        d = datetime.strptime(stamp[:10], "%Y-%m-%d")
    except (TypeError, ValueError):
        return ""
    return f"{d.day} {d.strftime('%b %Y')}"


def part_items(items, part):
    out = []
    for p in part if isinstance(part, list) else [part]:
        sec, _, sub = p.partition(" / ")
        out += [i for i in items if i["section"] == sec and (not sub or i["subsection"] == sub)]
    return out


def fill(text, items, part_entries):
    def rep(m):
        key = m[1]
        if key == "n":
            return str(len(part_entries))
        if key == "k":
            return str(sum(i["official"] for i in part_entries))
        if key == "total":
            return str(len(items))
        if key == "official":
            return str(sum(i["official"] for i in items))
        if key.startswith("n:"):
            return str(sum(i["section"] == key[2:] for i in items))
        raise KeyError(key)
    return re.sub(r"\{(n|k|total|official|n:[^}]+)\}", rep, text)


def generated(code, page, entries, checked):
    app = page["app"]
    off = [plain(i["name"]) for i in entries if i["official"]]
    com = [plain(i["name"]) for i in entries if not i["official"]]
    if code == "G1":
        q = f"Is there an official {app} MCP server?"
        if off:
            verb = "is" if len(off) == 1 else "are"
            a = (f"Yes. {join_and(off)} {verb} published by the app's own maker and listed first in the table, "
                 f"with a link to the maker's setup page.")
            if com:
                a += (f" {len(com)} community {'server follows' if len(com) == 1 else 'servers follow'}, ordered by use.")
            a += f" The list was last checked on {checked}."
        else:
            a = (f"Not on this list as of {checked}. The {len(com)} entries here are community projects, ordered by use, "
                 f"and each had a commit in the six months before that check. An official server is added when the "
                 f"app's maker publishes one.")
    elif code == "G2":
        q = f"Which {app} MCP server should I start with?"
        if off and com:
            a = (f"Start with {off[0]}, which comes from the app's maker. Among community servers, {com[0]} is listed "
                 f"first because it is the most used here. Each row in the table says what the agent can do with it, "
                 f"so pick by the job.")
        elif off:
            a = ("All entries here come from the app makers. Each row in the table says what the agent can do with it "
                 "and links to the maker's own setup page, so pick by the app you use.")
        else:
            a = (f"{com[0]} is listed first because it is the most used here; the others follow in order of use. Each "
                 f"row in the table says what the agent can do with it, so pick the one whose tools match the job.")
    else:
        q = f"How do I add {article(app)} {app} MCP server to Claude Code?"
        a = ("Follow the setup in the entry's README or on the maker's page, linked in the table. In Claude Code, a "
             "local server is added with claude mcp add <name> -- <command>, and a hosted one with claude mcp add "
             "--transport http <name> <url>. Some entries also need an add-on or plugin inside the app.")
    return {"q": q, "a": a}


def load_pages(items, checked, bad, warn):
    pages = json.loads((SITE / "pages.json").read_text())
    parts = {i["section"] for i in items} | {f"{i['section']} / {i['subsection']}" for i in items if i["subsection"]}
    slugs = set()
    for p in pages:
        if p["slug"] in slugs:
            bad.append(f"pages.json: slug {p['slug']} twice")
        slugs.add(p["slug"])
        for part in p["part"] if isinstance(p["part"], list) else [p["part"]]:
            if part not in parts:
                bad.append(f"pages.json {p['slug']}: README part '{part}' no longer exists")
        entries = part_items(items, p["part"])
        if not entries:
            continue
        p["entries"] = entries
        p["intro"] = fill(p["intro"], items, entries)
        p["meta"] = fill(p["meta"], items, entries)
        faq = [generated(c, p, entries, checked) for c in p.get("generated", [])]
        p["faq_all"] = faq + [{"q": fill(f["q"], items, entries), "a": fill(f["a"], items, entries)} for f in p["faq"]]
        if len(p["title"]) > 60:
            bad.append(f"pages.json {p['slug']}: title is {len(p['title'])} characters (at most 60)")
        if not 140 <= len(p["meta"]) <= 155:
            bad.append(f"pages.json {p['slug']}: meta description is {len(p['meta'])} characters (140 to 155)")
        if not 40 <= words(p["intro"]) <= 70:
            bad.append(f"pages.json {p['slug']}: first paragraph is {words(p['intro'])} words (40 to 70)")
        for f in p["faq_all"]:
            if not 30 <= words(f["a"]) <= 60:
                bad.append(f"pages.json {p['slug']}: answer to '{f['q']}' is {words(f['a'])} words (30 to 60)")
        copy = " ".join([p["title"], p["h1"], p["meta"], p["intro"], p["label"]] + [f["q"] + " " + f["a"] for f in p["faq"]])
        for name in OURS:
            if re.search(rf"\b{re.escape(name)}\b", copy, re.I):
                bad.append(f"pages.json {p['slug']}: copy names {name}")
        now = [plain(i["name"]) for i in entries]
        if now != p.get("names"):
            warn.append(f"pages.json {p['slug']}: entries changed since the copy was written, re-read it "
                        f"(was {p.get('names')}, now {now})")
    for p in pages:
        for s in p["more"]:
            if s not in slugs:
                bad.append(f"pages.json {p['slug']}: links to unknown page {s}")
    return [p for p in pages if p.get("entries")]


def fetch_json(url, token=None, timeout=12):
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json", "User-Agent": "awesome-app-mcp-site"})
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def repo_stats(items):
    cache = {}
    try:
        for e in fetch_json(BASE + "entries.json")["entries"]:
            if e.get("stars") is not None:
                cache[e["url"]] = (e["stars"], e.get("pushed_at"))
    except Exception as err:
        print(f"note: no cached stars from the live site ({err.__class__.__name__})")
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if os.environ.get("SITE_STARS", "1" if token else "0") == "1":
        def one(it):
            m = GH.match(it["url"])
            if not m:
                return it["url"], None
            try:
                d = fetch_json(f"https://api.github.com/repos/{m[1]}/{m[2]}", token)
                return it["url"], (d["stargazers_count"], d["pushed_at"])
            except Exception:
                return it["url"], None
        with ThreadPoolExecutor(8) as pool:
            fresh = dict(pool.map(one, items))
        got = 0
        for url, v in fresh.items():
            if v:
                cache[url] = v
                got += 1
        print(f"stars: {got} repositories from the GitHub API")
    return {u: v for u, v in cache.items() if GH.match(u)}


def scene_of(section):
    return SECTIONS.get(section, (None, section))[0]


def rank(items, query):
    ws = query.lower().split()
    hits = []
    for n, it in enumerate(items):
        text = search_text(it)
        if all(w in text for w in ws):
            name = plain(it["name"]).lower()
            hits.append((0 if all(w in name for w in ws) else 1, n, it))
    return [h[2] for h in sorted(hits, key=lambda h: (h[0], h[1]))]


def search_text(it):
    return " ".join([plain(it["name"]), plain(it["description"]), it["url"], it["subsection"] or "", it["section"],
                     "official" if it["official"] else ""]).lower()


def hero_hits(items, query, total):
    hits = rank(items, query)
    rows = []
    for it in hits[:4]:
        pill = '<span class="pill">official</span>' if it["official"] else ""
        rows.append(f'<li><a class="hit" href="{esc(it["url"])}" data-k="{scene_of(it["section"]) or ""}">'
                    f'<span class="dot" aria-hidden="true"></span><span class="hit-n">{esc(plain(it["name"]))}</span>'
                    f'{pill}<span class="hit-h">{esc(where(it["url"]))}</span></a></li>')
    return "".join(rows), f"{len(hits)} of {total} entries"


def card(it, i):
    pill = '<span class="pill">official</span>' if it["official"] else ""
    return (f'<a class="card" href="{esc(it["url"])}" style="--i:{i}">'
            f'<span class="n">{rich(it["name"])}{pill}</span>'
            f'<span class="h">{esc(where(it["url"]))}</span>'
            f'<span class="d">{rich(it["description"])}</span></a>')


def page_of(pages, section, sub):
    key = f"{section} / {sub}" if sub else section
    for p in pages:
        if p["part"] == key:
            return p
    return None


def poster(key, cls="poster"):
    return (f'<img class="{cls}" src="media/scene-{key}.webp" width="720" height="720" alt="" loading="lazy" decoding="async">')


def body(items, pages):
    parts, sections = [], []
    for it in items:
        if not sections or sections[-1][0] != it["section"]:
            sections.append((it["section"], []))
        groups = sections[-1][1]
        if not groups or groups[-1][0] != it["subsection"]:
            groups.append((it["subsection"], []))
        groups[-1][1].append(it)
    for idx, (name, groups) in enumerate(sections):
        key, _ = SECTIONS.get(name, (None, name))
        entries = [i for g in groups for i in g[1]]
        off = sum(i["official"] for i in entries)
        links = []
        for sub, ents in groups:
            p = page_of(pages, name, sub)
            if p:
                links.append(f'<a href="{p["slug"]}/">{esc(p["label"])}</a>')
        hub = next((p for p in pages if isinstance(p["part"], list) and name in p["part"]), None)
        if hub:
            links.append(f'<a href="{hub["slug"]}/">{esc(hub["label"])}</a>')
        flip = " flip" if idx % 2 else ""
        parts.append(f'<section class="chapter" data-s="{esc(name)}">')
        if key:
            parts.append(f'<div class="ch-head{flip}"><div class="ch-copy">'
                         f'<h2 id="{anchor(name)}">{esc(name)}</h2>'
                         f'<p class="ch-count">{len(entries)} entries, {off} official</p>'
                         + (f'<p class="ch-links">{"".join(links)}</p>' if links else "") +
                         f'</div><div class="ch-obj" data-scene="{key}" aria-hidden="true">{poster(key)}</div></div>')
        else:
            parts.append(f'<div class="ch-head plain"><div class="ch-copy"><h2 id="{anchor(name)}">{esc(name)}</h2>'
                         f'<p class="ch-count">{len(entries)} entries</p></div></div>')
        n = 0
        for sub, ents in groups:
            parts.append('<div class="grp">')
            if sub:
                p = page_of(pages, name, sub)
                cmp = (f'<a class="g-more" href="{p["slug"]}/">Compare all {len(ents)}'
                       f'<span class="vh"> {esc(p["h1"])}</span></a>') if p else ""
                parts.append(f'<div class="g-head"><h3 id="{anchor(sub)}">{esc(sub)}</h3>{cmp}</div>')
            parts.append('<div class="grid">')
            for it in ents:
                parts.append(card(it, n % 12))
                n += 1
            parts.append("</div></div>")
        parts.append("</section>")
    return "\n".join(parts)


def browse(items, pages):
    cols = []
    for name, (key, _) in SECTIONS.items():
        ps = [p for p in pages if isinstance(p["part"], str) and (p["part"] == name or p["part"].startswith(name + " / "))]
        ps.sort(key=lambda p: items.index(p["entries"][0]))
        ps += [p for p in pages if isinstance(p["part"], list) and p["part"][0] == name]
        if not ps:
            continue
        lis = "".join(f'<li><a href="{p["slug"]}/"><span>{esc(p["label"])}</span><b>{len(p["entries"])}</b></a></li>'
                      for p in ps)
        cols.append(f'<div class="b-col"><h3>{esc(name)}</h3><ul>{lis}</ul></div>')
    return "".join(cols)


def faq_html(faq, cls="faq"):
    out = []
    for f in faq:
        out.append(f'<details class="{cls}"><summary><h3>{esc(f["q"])}</h3><span class="plus" aria-hidden="true"></span></summary>'
                   f'<div class="ans"><p>{esc(f["a"])}</p></div></details>')
    return "".join(out)


def ld_faq(faq):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in faq]}


def ld(data):
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def head(title, desc, url, og_title, og_desc, extra=""):
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#07090e">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Awesome App MCP">
<meta property="og:title" content="{esc(og_title)}">
<meta property="og:description" content="{esc(og_desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}media/og.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="{esc(OG_ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(og_title)}">
<meta name="twitter:description" content="{esc(og_desc)}">
<meta name="twitter:image" content="{BASE}media/og.png">
<meta name="twitter:image:alt" content="{esc(OG_ALT)}">
<link rel="icon" href="{PATH}media/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{PATH}media/apple-touch-icon.png">
<link rel="alternate" type="text/plain" title="llms.txt" href="{BASE}llms.txt">
<link rel="alternate" type="application/json" title="Entries as JSON" href="{BASE}entries.json">
{extra}<link rel="stylesheet" href="{PATH}style.css">
<script>document.documentElement.classList.add("js",location.hash.length>1?"deep":"js")</script>"""


def home_copy(items, checked):
    n, k = len(items), sum(i["official"] for i in items)
    meta = (f"A curated list of {n} MCP servers that let Claude Code, Cursor and other AI agents drive real apps: "
            f"Blender, Figma, Unity, Godot, Ableton, KiCad and more.")
    if len(meta) > 155:
        meta = meta.replace("other AI agents", "other agents")
    intro = (f"Awesome App MCP is a curated list of {n} MCP servers and bridges that let Claude Code, Cursor, Codex and "
             f"other AI agents work inside real applications: Blender, Figma, Unity, Godot, Ableton, DaVinci Resolve, "
             f"KiCad, FreeCAD, Excel and more. {k} come from the app's own maker and are marked official. Every link "
             f"was opened, and every repository had a commit in the six months before the check.")
    og = (f"{n} MCP servers that let Claude Code, Cursor and other agents drive Blender, Figma, Unity, Godot, Ableton, "
          f"KiCad and more. Official ones marked.")
    faq = [
        {"q": "What is an app MCP server?",
         "a": "An MCP server for an app lets an AI agent work inside that application: open it or its files, change "
              "them with the app's own tools and read the result back. Many come with an add-on or plugin that runs "
              "inside the app, such as Blender, Unity or Figma."},
        {"q": "What are the best MCP servers for Claude Code?",
         "a": f"It depends on the apps you work in. For desktop and creative apps, start with the app maker's own "
              f"server where one exists: {k} of the {n} entries here are official, such as Figma's, Blender Lab's, "
              f"Unity's and Roblox Studio's. For GitHub, Slack or databases, see awesome-mcp-servers."},
        {"q": "How are entries chosen?",
         "a": "Each entry lets an agent open a real application or its files, change them with the app's own tools and "
              "read the result back. Official servers come first in each section, then the most used. Every repository "
              "had a commit in the six months before the check, and every link was opened."},
        {"q": "What is not on the list?",
         "a": "Connectors to SaaS data such as Slack, Jira or GitHub, hosted image, music or video generation APIs, and "
              "agent frameworks are left out. The wider MCP world is in punkpeye's awesome-mcp-servers, which this "
              "list links to."},
        {"q": "Can an agent read this list?",
         "a": "Yes. entries.json has every entry with its name, link, description, section and official flag, and "
              "llms.txt has the same list as Markdown for language models. Both are rebuilt from the README on every "
              "change, together with this page."},
    ]
    return meta, intro, og, faq


def what_counts(md):
    m = re.search(r"^## What counts\n\n(.+?)\n\n(.+?)\n\n## ", md, re.S | re.M)
    def to_html(s):
        s = html.escape(s, quote=False)
        s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)
        return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)
    return to_html(m[1]), to_html(m[2])


def table(p, stats):
    rows = []
    for n, it in enumerate(p["entries"]):
        maker = "Official" if it["official"] else "Community"
        st = stats.get(it["url"])
        if GH.match(it["url"]) and st:
            stars, pushed = f"{st[0]:,}", nice_date(st[1]) or "maker's page"
        elif GH.match(it["url"]):
            stars = pushed = "–"
        else:
            stars = pushed = "maker's page"
        rows.append(f'<tr style="--i:{n % 12}"><th scope="row"><a href="{esc(it["url"])}">{rich(it["name"])}</a>'
                    f'<span class="t-host">{esc(where(it["url"]))}</span></th>'
                    f'<td class="t-maker" data-l="Maker"><span class="{"pill" if it["official"] else "com"}">{maker}</span></td>'
                    f'<td class="t-desc" data-l="What the agent can do">{rich(it["description"])}</td>'
                    f'<td class="t-num" data-l="Stars">{stars}</td>'
                    f'<td class="t-num" data-l="Last commit">{pushed}</td></tr>')
    return "".join(rows)


def app_page(p, pages, items, stats, checked, modified):
    url = f"{BASE}{p['slug']}/"
    entries = p["entries"]
    k = sum(i["official"] for i in entries)
    secs = p["part"] if isinstance(p["part"], list) else [p["part"]]
    sec = secs[0].split(" / ")[0]
    key = scene_of(sec) or "model"
    by = {q["slug"]: q for q in pages}
    more = [by[s] for s in p["more"]]
    same = [q for q in pages if q is not p and q not in more and isinstance(q["part"], str)
            and q["part"].split(" / ")[0] == sec]
    more_html = "".join(
        f'<li><a href="../{q["slug"]}/"><span class="m-n">{esc(q["h1"])}</span>'
        f'<span class="m-c">{len(q["entries"])} {"entry" if len(q["entries"]) == 1 else "entries"}</span></a></li>'
        for q in more + same)
    more_html += (f'<li><a href="../#list"><span class="m-n">Search all {len(items)} entries</span>'
                  f'<span class="m-c">Awesome App MCP</span></a></li>')
    if isinstance(p["part"], list):
        rows = []
        for part in p["part"]:
            sub_p = {"entries": part_items(items, part)}
            label = part.split(" / ")[-1]
            rows.append(f'<tbody><tr class="t-sub"><th colspan="5" scope="colgroup">{esc(label)}</th></tr>{table(sub_p, stats)}</tbody>')
        tbody = "".join(rows)
    else:
        tbody = f"<tbody>{table(p, stats)}</tbody>"
    data = [
        {"@context": "https://schema.org", "@type": "CollectionPage", "name": p["h1"], "url": url,
         "description": p["meta"], "dateModified": iso(checked) or modified[:10],
         "isPartOf": {"@type": "CollectionPage", "name": "Awesome App MCP", "url": BASE},
         "license": "https://creativecommons.org/publicdomain/zero/1.0/",
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(entries), "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "name": plain(e["name"]), "url": e["url"]}
             for i, e in enumerate(entries)]}},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Awesome App MCP", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": p["h1"], "item": url}]},
        ld_faq(p["faq_all"]),
    ]
    tpl = (SITE / "app.html").read_text()
    return (tpl.replace("{{HEAD}}", head(p["title"], p["meta"], url, p["title"], p["meta"]))
               .replace("{{JSONLD}}", ld(data))
               .replace("{{H1}}", esc(p["h1"]))
               .replace("{{INTRO}}", esc(p["intro"]))
               .replace("{{STAT}}", f'{len(entries)} {"entry" if len(entries) == 1 else "entries"}, {k} official. Last checked {esc(checked)}.')
               .replace("{{SCENE}}", key)
               .replace("{{TBODY}}", tbody)
               .replace("{{FAQ}}", faq_html(p["faq_all"]))
               .replace("{{MORE}}", more_html)
               .replace("{{FOOT}}", footer(checked))
               .replace("{{REPO}}", REPO)
               .replace("{{COUNT}}", str(len(items))))


def footer(checked):
    return (f'<footer class="foot"><div class="foot-in">'
            f'<p class="foot-big">Know an app MCP server that belongs here?</p>'
            f'<p class="foot-links"><a class="cta" href="{REPO}/issues/new?template=entry.yml">Suggest an entry</a>'
            f'<a href="{REPO}">Source on GitHub</a><a href="{REPO}/blob/main/CONTRIBUTING.md">Rules for entries</a>'
            f'<a href="{PATH}entries.json">entries.json</a><a href="{PATH}llms.txt">llms.txt</a>'
            f'<a href="{WIDER}">awesome-mcp-servers</a></p>'
            f'<p class="foot-note">"Official" means the app\'s own maker publishes the entry; everything else is a '
            f'community project. Last checked {esc(checked)}. This site is built from the list\'s README on every '
            f'change. CC0.</p></div></footer>')


def llms(items, checked, pages):
    lines = ["# Awesome App MCP", "", f"> {DESC}", "",
             "Each entry lets an AI agent drive a real application through MCP or an interface made for agents. "
             f"(official) means the app's own vendor publishes it. Entries last checked: {checked}. "
             f"Source of truth: {REPO}/blob/main/README.md", "", "## Pages", ""]
    for p in pages:
        k = sum(i["official"] for i in p["entries"])
        n = len(p["entries"])
        lines.append(f"- [{p['h1']}]({BASE}{p['slug']}/): {n} {'entry' if n == 1 else 'entries'}, {k} official")
    lines.append("")
    current = None
    for it in items:
        h = it["section"] + (f" / {it['subsection']}" if it["subsection"] else "")
        if h != current:
            lines += ["", f"## {h}", ""] if current else [f"## {h}", ""]
            current = h
        off = " (official)" if it["official"] else ""
        lines.append(f"- [{plain(it['name'])}]({it['url']}){off}: {plain(it['description'])}")
    return "\n".join(lines) + "\n"


def assets_ok(out):
    missing = []
    for f in out.rglob("*.html"):
        text = f.read_text()
        refs = re.findall(r'(?:src|href|poster)="([^"]+)"', text) + re.findall(r'srcset="([^" ,]+)', text)
        for ref in refs:
            if ref.startswith(("http:", "https:", "mailto:", "#", "data:")) or ref.startswith("//"):
                if ref.startswith(BASE):
                    ref = PATH + ref[len(BASE):]
                else:
                    continue
            ref = ref.split("#")[0].split("?")[0]
            if not ref:
                continue
            target = (out / ref[len(PATH):]) if ref.startswith(PATH) else (f.parent / ref)
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                missing.append(f"{f.relative_to(out)} -> {ref}")
    css = (out / "style.css").read_text()
    for ref in re.findall(r"url\(([^)]+)\)", css):
        ref = ref.strip("'\"")
        if not ref.startswith(("data:", "#")) and not (out / ref).exists():
            missing.append(f"style.css -> {ref}")
    return missing


def main():
    md = (ROOT / "README.md").read_text()
    items, bad = parse(md)
    bad = check(items, bad)
    checked = checked_on(md)
    warn = []
    pages = load_pages(items, checked, bad, warn) if not bad else []
    if bad:
        print("\n".join(bad))
        sys.exit(1)
    for w in warn:
        print("warning:", w)
    if len(sys.argv) > 1 and sys.argv[1] == "--check":
        print(f"{len(items)} entries, {len(pages)} pages, format and duplicates OK")
        return
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
    modified = subprocess.run(["git", "-C", str(ROOT), "log", "-1", "--format=%cI"],
                              capture_output=True, text=True).stdout.strip()
    stats = repo_stats(items)
    n, k = len(items), sum(i["official"] for i in items)
    meta, intro, og_desc, faq = home_copy(items, checked)
    counts, excl = what_counts(md)
    hits, hits_count = hero_hits(items, HERO_QUERY, n)
    home_ld = [{
        "@context": "https://schema.org", "@type": "CollectionPage", "name": "Awesome App MCP", "url": BASE,
        "description": meta, "dateModified": modified, "isBasedOn": REPO,
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "about": {"@type": "Thing", "name": "Model Context Protocol servers for desktop and creative apps"},
        "hasPart": [{"@type": "CollectionPage", "name": p["h1"], "url": f"{BASE}{p['slug']}/"} for p in pages],
        "mainEntity": {"@type": "ItemList", "numberOfItems": n, "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "url": it["url"], "name": plain(it["name"])}
            for i, it in enumerate(items)]},
    }, ld_faq(faq)]
    chips = "".join(
        f'<button type="button" class="chip" data-c="{esc(s)}" aria-pressed="false" title="{esc(s)}">{esc(SECTIONS.get(s, (None, s))[1])}</button>'
        for s in dict.fromkeys(i["section"] for i in items))
    about = " ".join(f'<span class="w">{esc(w)}</span>' for w in intro.split())
    preload = ('<link rel="preload" as="image" href="media/hero.webp" type="image/webp" media="(min-width: 901px)" fetchpriority="high">\n'
               '<link rel="preload" as="image" href="media/hero-m.webp" type="image/webp" media="(max-width: 900px)" fetchpriority="high">\n')
    page = (SITE / "page.html").read_text()
    page = (page.replace("{{HEAD}}", head(TITLE, meta, BASE, "Awesome App MCP: MCP servers for real apps", og_desc, preload))
                .replace("{{JSONLD}}", ld(home_ld))
                .replace("{{H1_NAME}}", esc(H1_NAME))
                .replace("{{H1_SUB}}", esc(H1_SUB))
                .replace("{{HERO_Q}}", esc(HERO_QUERY))
                .replace("{{HITS}}", hits)
                .replace("{{HITS_COUNT}}", esc(hits_count))
                .replace("{{ABOUT}}", about)
                .replace("{{ABOUT_PLAIN}}", esc(intro))
                .replace("{{BROWSE}}", browse(items, pages))
                .replace("{{PAGES}}", str(len(pages)))
                .replace("{{CHIPS}}", chips)
                .replace("{{BODY}}", body(items, pages))
                .replace("{{COUNTS}}", counts)
                .replace("{{EXCL}}", excl)
                .replace("{{FAQ}}", faq_html(faq))
                .replace("{{FOOT}}", footer(checked))
                .replace("{{REPO}}", REPO)
                .replace("{{CHECKED}}", esc(checked))
                .replace("{{OFFICIAL}}", str(k))
                .replace("{{COUNT}}", str(n)))
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    shutil.copytree(ROOT / "media", out / "media")
    for f in ("style.css", "app.js", "gl.js"):
        shutil.copy(SITE / f, out / f)
    shutil.copy(ROOT / "README.md", out / "README.md")
    (out / "index.html").write_text(page)
    for p in pages:
        d = out / p["slug"]
        d.mkdir()
        (d / "index.html").write_text(app_page(p, pages, items, stats, checked, modified))
    nf = (SITE / "404.html").read_text()
    (out / "404.html").write_text(nf.replace("{{HEAD}}", head("Page not found | Awesome App MCP",
                                                              "This page is not on Awesome App MCP. Search the list of MCP servers that let AI agents drive real apps.",
                                                              BASE, "Awesome App MCP", meta).replace("<meta name=\"theme-color\"", "<meta name=\"robots\" content=\"noindex\">\n<meta name=\"theme-color\""))
                                    .replace("{{REPO}}", REPO).replace("{{COUNT}}", str(n)).replace("{{FOOT}}", footer(checked)))
    (out / "llms.txt").write_text(llms(items, checked, pages))
    entries = []
    for i in items:
        e = {**i, "name": plain(i["name"]), "description": plain(i["description"])}
        st = stats.get(i["url"])
        if st:
            e["stars"], e["pushed_at"] = st[0], st[1]
        entries.append(e)
    (out / "entries.json").write_text(json.dumps(
        {"count": n, "official": k, "checked": checked, "source": REPO, "entries": entries},
        ensure_ascii=False, indent=1))
    (out / "a4c309187af055a4940e855602bbdc19.txt").write_text("a4c309187af055a4940e855602bbdc19\n")
    (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n")
    last = iso(checked) or modified[:10]
    urls = [BASE] + [f"{BASE}{p['slug']}/" for p in pages]
    (out / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{u}</loc><lastmod>{last}</lastmod></url>\n" for u in urls)
        + "</urlset>\n")
    (out / ".nojekyll").write_text("")
    missing = assets_ok(out)
    for key, _ in SECTIONS.values():
        if key and not (out / "media" / f"scene-{key}.webp").exists():
            missing.append(f"media/scene-{key}.webp")
    for f in ("hero.webp", "hero-m.webp", "og.png", "favicon.svg", "apple-touch-icon.png"):
        if not (out / "media" / f).exists():
            missing.append(f"media/{f}")
    if missing:
        print("missing assets:\n" + "\n".join(sorted(set(missing))))
        sys.exit(1)
    print(f"{n} entries, {len(pages)} pages -> {out}")


main()
