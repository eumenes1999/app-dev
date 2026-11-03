#!/usr/bin/env python3
"""Notionのスナップショットと自作問題のMarkdownから、アプリが読む notion_data.js を作る。

使い方(アプリのフォルダで):
    python3 notion/build_notion_data.py [自作問題のフォルダ]

- notion/notion_snapshot.json … Claudeが Notion MCP で「統計学ノート」「問題集」DBを読んで書き出したもの
- 自作問題のフォルダ … 既定は ~/Downloads/自分/学習/統計検定2級/問題集/(問題集DBの「リンク」欄が指す下書き)
"""
import json
import re
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
SNAP = APP / "notion" / "notion_snapshot.json"
OUT = APP / "notion_data.js"
DEFAULT_MD_DIR = Path.home() / "Downloads/自分/学習/統計検定2級/問題集"

# Notionの単元 → アプリの分野(問題の振り分け用。ノートは単元で直接ひも付ける)
UNIT_TO_CAT = {
    "データの種類・尺度": "desc",
    "1変数データの整理(代表値・散布度)": "desc",
    "2変数データの整理(相関・散布図)": "reg",
    "時系列分析の基礎": "desc",
    "標本調査法とバイアス": "collect",
    "実験計画の基礎": "anova",
    "確率の基礎(条件付き確率・ベイズの定理)": "prob",
    "二項分布・ポアソン分布": "dist",
    "正規分布": "dist",
    "標本分布・中心極限定理": "sampling",
    "点推定・区間推定": "est",
    "仮説検定の基礎": "test",
    "カイ二乗検定": "test",
    "t検定・F検定": "test",
    "分割表・オッズ比": "test",
    "単回帰分析": "reg",
    "回帰の残差分析": "reg",
    "重回帰分析・分散分析": "reg",
    "多重比較": "anova",
}


def section(text, name):
    m = re.search(rf"^## {name}\s*\n(.*?)(?=^## |^---|\Z)", text, re.S | re.M)
    return m.group(1).strip() if m else ""


def parse_problem(path):
    text = path.read_text(encoding="utf-8")
    body = section(text, "問題")
    choices = re.findall(r"^\s*\d+\.\s+(.+)$", body, re.M)
    stem = re.split(r"^\s*1\.\s", body, maxsplit=1, flags=re.M)[0].strip()
    ans = int(re.search(r"\d+", section(text, "答え")).group())
    if len(choices) < 2 or not 1 <= ans <= len(choices):
        raise ValueError(f"{path.name}: 選択肢か答えが読めない")
    c = [choices[ans - 1]] + [x for i, x in enumerate(choices) if i != ans - 1]
    exp = section(text, "解説")
    # アプリは選択肢を毎回並べ替えるので、解説の「選択肢2」「(3)」のような番号は語句に置き換える
    if re.search(r"選択肢\s*[1-9]", exp):
        print(f"注意: {path.name} の解説が選択肢を番号で参照している → 語句に置き換えた")
        pick = lambda m: f"「{choices[int(m.group(1)) - 1]}」" if int(m.group(1)) <= len(choices) else m.group(0)
        exp = re.sub(r"選択肢\s*([1-9])", pick, exp)
        exp = re.sub(r"\(([1-9])\)", lambda m: f"({pick(m)})", exp)
    return {"q": stem, "c": c, "exp": exp}


def main():
    md_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_MD_DIR
    snap = json.loads(SNAP.read_text(encoding="utf-8"))
    notes = [
        {**n, "desc": re.sub(r"\s*単元: .*$", "", n["desc"]).strip()}
        for n in snap["notes"] if n.get("desc") and n.get("status") != "削除予定"
    ]
    problems, links, missing = [], [], []
    for p in snap["problems"]:
        m = re.match(r"自作\((.+?)\)", p.get("link") or "")
        if not m:
            if p.get("link"):
                links.append({"title": p["title"], "unit": p.get("unit"), "link": p["link"], "url": p["url"]})
            continue
        path = md_dir / Path(m.group(1)).name
        if not path.exists():
            missing.append(path.name)
            continue
        body = parse_problem(path)
        problems.append({
            "id": "n_" + path.stem,
            "cat": UNIT_TO_CAT.get(p.get("unit"), "desc"),
            "unit": p.get("unit"),
            "title": p["title"],
            "url": p["url"],
            "init": {"count": p.get("count") or 0, "last": p.get("last"), "next": p.get("next")},
            **body,
        })
    data = {"fetched": snap["fetched"], "source": snap["source"], "notes": notes, "problems": problems, "links": links}
    OUT.write_text(
        "// 自動生成: notion/build_notion_data.py(手で編集しない)\n"
        f"const NOTION = {json.dumps(data, ensure_ascii=False, indent=1)};\n",
        encoding="utf-8",
    )
    print(f"notes {len(notes)} / problems {len(problems)} / links {len(links)} -> {OUT.name}")
    if missing:
        print("見つからなかった自作問題:", ", ".join(missing))


if __name__ == "__main__":
    main()
