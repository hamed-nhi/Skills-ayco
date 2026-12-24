#!/usr/bin/env python3
"""
Deterministic mechanical Persian style auditor for persian-pro-writer.
Checks JSON content files (front_matter, ch1, ch2, ch3, proposal) or Markdown/text files for:
  1. Paragraphs starting with 'در '
  2. Red-list machine/bureaucratic phrases & AI tells
  3. Arabic letterforms (ي / ك) in Persian text
  4. Missing ZWNJ in common Persian verbs (inspired by check-fa.py)
  5. Em-dashes (—) inside prose
  6. Fake Arabic tanvin on Persian roots
  7. Reference citation completeness against references.json (when present)
"""
import argparse
import json
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

RED_LIST = [
    "می‌باشد", "می‌باشند", "می‌گردد", "می‌گردند", "گردید",
    "مورد بررسی قرار گرفت", "مورد استفاده قرار", "لازم به ذکر است", "شایان ذکر است",
    "اگرچه", "نه‌تنها", "نه تنها", "بلکه", "علاوه بر این", "افزون بر این",
    "از سوی دیگر", "با این حال", "در ادامه به بررسی", "در ادامه،", "در ادامه ",
    "در این راستا", "در همین راستا", "در جهت نیل به", "موارد فوق", "در نتیجه",
    "علی‌ای‌حال", "گفته نماند", "در دنیای امروز", "در عصر دیجیتال",
    "در واقعیت اما", "اینجاست که", "تصور کنید",
    "نقش بسزایی", "از اهمیت ویژه‌ای برخوردار", "تصویر روشنی از",
    "از دل ", "راهکار جامع", "تاب‌آوری", "اهرم‌سازی", "پیمایش", "گام برداشتن",
    "تلفناً", "ناچاراً", "زباناً",
    "طبق درخواست", "بر اساس توضیحات شما", "امیدوارم مفید",
]

ZWNJ_VERB_ERRORS = [
    "میشود", "میشوند", "میشد", "میکند", "میکنند", "میکرد", "میتوان", "میتواند",
    "میتوانند", "میدهد", "میدهند", "میگیرد", "میگیرند", "میباشد", "میگردد",
    "میرود", "میآید", "میسازد", "میخواهد", "میگوید", "میداند", "میآورد",
    "میماند", "میافتد", "میپردازد", "نمیشود", "نمیشوند", "نمیکند", "نمیتوان",
    "نمیتواند", "نمیدهد",
]

# Standard CS/AI/IR acronyms, models, benchmarks & metrics that MUST stay in English script
FORBIDDEN_TRANSLITERATIONS = [
    ("BM25", r"بی[\u200c\s]?ام[\u200c\s]?[۲2][۵5]"),
    ("SPLADE", r"اسپلید"),
    ("MIRACL", r"میراکل"),
    ("MLDR", r"ام[\u200c\s]?ال[\u200c\s]?دی[\u200c\s]?آر"),
    ("QuDAR", r"کودار"),
    ("ColBERT", r"کول[\u200c\s]?برت|کل[\u200c\s]?برت"),
    ("DPR", r"دی[\u200c\s]?پی[\u200c\s]?آر"),
    ("RAG", r"(?<![ا-ی])رگ(?![ا-ی])"),
    ("DAT", r"(?<![ا-ی])دیت(?![ا-ی])"),
    ("MoR", r"ام[\u200c\s]?او[\u200c\s]?آر"),
    ("RRF", r"آر[\u200c\s]?آر[\u200c\s]?اف"),
    ("BEIR", r"بی[\u200c\s]?ئی[\u200c\s]?آی[\u200c\s]?آر|بی[\u200c\s]?ای[\u200c\s]?آی[\u200c\s]?آر"),
    ("MS MARCO", r"ام[\u200c\s]?اس[\u200c\s]?مارکو"),
    ("FiQA", r"فیکا"),
    ("SciDocs", r"سایداکس"),
    ("LLM", r"ال[\u200c\s]?ال[\u200c\s]?ام"),
    ("MLP", r"ام[\u200c\s]?ال[\u200c\s]?پی"),
    ("LightGBM", r"لایت[\u200c\s]?جی[\u200c\s]?بی[\u200c\s]?ام"),
    ("HTR", r"اچ[\u200c\s]?تی[\u200c\s]?آر"),
    ("QDAP", r"کیو[\u200c\s]?دی[\u200c\s]?ای[\u200c\s]?پی|کیوداپ"),
    ("Llama", r"(?<![ا-ی])لاما(?![ا-ی])"),
    ("Qwen", r"کوئن"),
    ("BGE", r"بی[\u200c\s]?جی[\u200c\s]?ئی|بی[\u200c\s]?جی[\u200c\s]?ای"),
    ("IDF", r"آی[\u200c\s]?دی[\u200c\s]?اف"),
    ("TF-IDF", r"تی[\u200c\s]?اف[\u200c\s\-]?آی[\u200c\s]?دی[\u200c\s]?اف"),
    ("nDCG", r"ان[\u200c\s]?دی[\u200c\s]?سی[\u200c\s]?جی"),
    ("MRR", r"ام[\u200c\s]?آر[\u200c\s]?آر"),
    ("MODA", r"(?<![ا-ی])مودا(?![ا-ی])"),
    ("BERT", r"(?<![ا-ی])برت(?![ا-ی])"),
]

def extract_paragraphs(path):
    """Returns list of (loc_label, text) for prose paragraphs & bullets."""
    ext = os.path.splitext(path)[1].lower()
    out = []
    if ext == ".json":
        data = json.load(open(path, encoding="utf-8"))
        if "abstract_fa" in data:
            out.append(("abstract", data["abstract_fa"]))
        elif "sections" in data:
            for sec, blks in data["sections"].items():
                for i, b in enumerate(blks):
                    if b.get("type") in ("p", "bullet"):
                        out.append((f"sec:{sec}[{i}]", b["text"]))
        elif "blocks" in data:
            for i, b in enumerate(data["blocks"]):
                if b.get("type") in ("p", "bullet"):
                    out.append((f"blk[{i}]", b["text"]))
    else:
        raw = open(path, encoding="utf-8").read()
        for i, para in enumerate(re.split(r"\n\s*\n", raw)):
            s = para.strip()
            if s and not s.startswith(("#", "|", "```")):
                out.append((f"para[{i}]", s))
    return out

def audit_file(path):
    paras = extract_paragraphs(path)
    issues = {
        "starts_with_dar": [],
        "red_list": [],
        "arabic_chars": [],
        "zwnj_verbs": [],
        "em_dash": [],
        "transliterations": [],
    }
    word_counts = []
    for loc, txt in paras:
        clean = txt.lstrip("• ").strip()
        # Skip numbered bullet prefix like "۱. "
        clean_no_num = re.sub(r"^[۰-۹0-9]+\.\s*", "", clean)
        word_counts.append(len(clean.split()))

        if clean_no_num.startswith("در "):
            issues["starts_with_dar"].append((loc, clean[:60]))

        for phrase in RED_LIST:
            if phrase in ("می‌گردد", "می‌گردند", "گردید"):
                if re.search(r"(?:^|\s)" + re.escape(phrase) + r"(?:\s|$|[،.؛؟:])", clean):
                    issues["red_list"].append((loc, phrase))
            elif phrase in clean:
                issues["red_list"].append((loc, phrase))

        if "ي" in clean or "ك" in clean:
            issues["arabic_chars"].append(loc)

        for zv in ZWNJ_VERB_ERRORS:
            if re.search(r"(?:^|\s)" + re.escape(zv) + r"(?:\s|$|[،.؛؟:])", clean):
                issues["zwnj_verbs"].append((loc, zv))

        if "—" in clean:
            issues["em_dash"].append(loc)

        for en_name, pat in FORBIDDEN_TRANSLITERATIONS:
            if re.search(pat, clean):
                issues["transliterations"].append((loc, en_name))

    avg_w = sum(word_counts) / max(1, len(word_counts))
    total_err = sum(len(v) for v in issues.values())
    return {
        "file": os.path.basename(path),
        "paras": len(paras),
        "avg_words": round(avg_w, 1),
        "total_errors": total_err,
        "issues": issues,
    }

def main():
    parser = argparse.ArgumentParser(description="Audit Persian prose in UTF-8 text, Markdown, or supported JSON files.")
    parser.add_argument("files", nargs="+", metavar="FILE", help="path to an input file")
    targets = parser.parse_args().files

    for path in targets:
        if not os.path.isfile(path):
            parser.error(f"not a file: {path}")

    grand_err = 0
    for t in targets:
        try:
            res = audit_file(t)
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
            parser.error(f"cannot read prose from {t}: {error}")
        if res["paras"] == 0:
            parser.error(f"no prose found in {t}")
        grand_err += res["total_errors"]
        status = "PASS" if res["total_errors"] == 0 else "FAIL"
        print(f"[{status}] {res['file']:20s} | paras={res['paras']:3d} | avg_words={res['avg_words']:5.1f} | errors={res['total_errors']}")
        for k, vals in res["issues"].items():
            if vals:
                print(f"    - {k} ({len(vals)}): {vals[:8]}")

    # Also verify 100% reference coverage if references.json exists alongside content
    if targets:
        cdir = os.path.dirname(targets[0])
        ref_path = os.path.join(cdir, "references.json")
        if os.path.exists(ref_path):
            refs = json.load(open(ref_path, encoding="utf-8"))["by_key"]
            sem_text = ""
            for fn in ["front_matter.json", "ch1.json", "ch2.json", "ch3.json"]:
                fp = os.path.join(cdir, fn)
                if os.path.exists(fp):
                    sem_text += " " + open(fp, encoding="utf-8").read()
            uncited = [v["cite"] for k, v in refs.items() if v["cite"].split()[0].rstrip(",") not in sem_text]
            print(f"\n[REFS] Total={len(refs)} | Uncited={len(uncited)}")
            if uncited:
                print("  Uncited:", uncited)
                grand_err += len(uncited)

    print("=" * 60)
    print(f"OVERALL STYLE AUDIT: {'PASS (0 errors)' if grand_err == 0 else f'FAIL ({grand_err} errors)'}")
    sys.exit(0 if grand_err == 0 else 1)

if __name__ == "__main__":
    main()
