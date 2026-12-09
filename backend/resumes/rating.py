"""Resume scoring. Rule-based (works offline); optional written feedback from Claude if ANTHROPIC_API_KEY is set."""
import json
import os
import re
import urllib.request

ACTION_VERBS = {
    "built", "developed", "designed", "created", "implemented", "led", "managed", "improved", "increased",
    "reduced", "launched", "delivered", "automated", "optimized", "optimised", "analyzed", "analysed",
    "integrated", "deployed", "wrote", "tested", "maintained", "collaborated", "organized", "organised",
    "coordinated", "presented", "trained", "streamlined", "configured", "migrated", "debugged", "researched",
    "established", "achieved", "supported", "handled", "produced", "refactored", "contributed", "assisted",
}


def _csv(s):
    return [x.strip() for x in (s or "").split(",") if x.strip()]


def _lines(s):
    return [x.strip() for x in (s or "").split("\n") if x.strip()]


def _item(label, got, mx, tip):
    return {"label": label, "score": round(got, 1), "max": mx, "tip": "" if got >= mx - 0.5 else tip}


def rate(r, job=None):
    items = []
    exp = [e for e in r.get("experience", []) if any(e.values())]
    proj = [p for p in r.get("projects", []) if any(p.values())]
    edu = [e for e in r.get("education", []) if any(e.values())]
    skills = _csv(r.get("skills"))

    # Contact (10)
    c = 0
    c += 4 if r.get("email") else 0
    c += 3 if r.get("phone") else 0
    c += 1.5 if r.get("location") else 0
    c += 1.5 if (r.get("linkedin") or r.get("website")) else 0
    items.append(_item("Contact details", c, 10, "Add email, phone, city and a LinkedIn or GitHub link."))

    # Summary (10)
    summ = (r.get("summary") or "").strip()
    n = len(summ)
    s = 0 if n == 0 else 4 if n < 120 else 10 if n <= 600 else 7
    items.append(_item("Professional summary", s, 10, "Write 2–4 sentences (about 150–500 characters) on who you are and the role you want."))

    # Experience & projects bullets (25)
    entries = exp + proj
    bullets = [b for e in entries for b in _lines(e.get("details"))]
    e_score = 0
    if entries:
        e_score += 10 if exp else 6
        avg = len(bullets) / len(entries)
        e_score += 5 if avg >= 3 else 3 if avg >= 2 else 1 if avg >= 1 else 0
        verbs = sum(1 for b in bullets if re.sub(r"[^a-z]", "", (b.split() or [""])[0].lower()) in ACTION_VERBS)
        e_score += 5 * (verbs / len(bullets)) if bullets else 0
        nums = sum(1 for b in bullets if re.search(r"\d", b))
        e_score += 5 if nums >= 2 else 2.5 if nums == 1 else 0
    items.append(_item("Experience & achievements", e_score, 25,
                       "Use 3+ bullet points per entry, start each with an action verb (Built, Led, Improved) and add numbers (users, %, time saved)."))

    # Education (10)
    ed = 0
    if edu:
        e0 = edu[0]
        ed = 4 + (3 if e0.get("degree") else 0) + (3 if e0.get("years") else 0)
    items.append(_item("Education", ed, 10, "Add your course, college and years."))

    # Skills (15)
    items.append(_item("Skills", min(15, len(skills) / 8 * 15), 15, "List at least 8 relevant skills (tools, languages, frameworks)."))

    # Projects (10)
    good = [p for p in proj if p.get("name") and _lines(p.get("details"))]
    items.append(_item("Projects", 10 if len(good) >= 2 else 5 if len(good) == 1 else 0, 10,
                       "Add at least 2 projects with a short description and the tech used."))

    # Extras (10)
    x = (5 if _lines(r.get("certifications")) else 0) + (3 if r.get("languages") else 0) + (2 if r.get("interests") else 0)
    items.append(_item("Certifications & extras", x, 10, "Add certifications, languages and interests."))

    # Readability (10)
    rd = 0
    if bullets:
        avg_len = sum(len(b.split()) for b in bullets) / len(bullets)
        rd += 5 if 6 <= avg_len <= 28 else 2
    rd += 5 if entries and all(e.get("years") for e in exp + edu) and (exp or edu) else 0
    items.append(_item("Readability & dates", rd, 10, "Keep bullets short (6–28 words) and give dates for every job and course."))

    total = round(sum(i["score"] for i in items))
    grade = "Excellent" if total >= 85 else "Good" if total >= 70 else "Fair" if total >= 50 else "Needs work"
    out = {
        "score": total, "grade": grade, "breakdown": items,
        "strengths": [f"{i['label']}: strong" for i in items if i["score"] >= i["max"] - 0.5][:4],
        "improvements": [i["tip"] for i in sorted(items, key=lambda i: i["score"] - i["max"]) if i["tip"]][:4],
        "ai_enabled": bool(os.environ.get("ANTHROPIC_API_KEY")),
    }
    if job is not None:
        want = job.skill_set()
        have = {s.lower() for s in skills}
        out["job_match"] = {
            "title": job.title, "percent": round(100 * len(want & have) / len(want)) if want else 0,
            "missing": sorted(want - have),
        }
    return out


def resume_text(r):
    parts = [r.get("headline", ""), r.get("summary", ""), "Skills: " + (r.get("skills") or "")]
    for e in r.get("experience", []):
        parts.append(f"{e.get('role','')} at {e.get('company','')} ({e.get('years','')})\n{e.get('details','')}")
    for p in r.get("projects", []):
        parts.append(f"Project {p.get('name','')}: {p.get('details','')}")
    for e in r.get("education", []):
        parts.append(f"{e.get('degree','')}, {e.get('school','')} ({e.get('years','')})")
    parts.append("Certifications: " + (r.get("certifications") or ""))
    return "\n".join(parts)[:6000]


def ai_feedback(r):
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        return None
    body = {
        "model": os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-5"),
        "max_tokens": 600,
        "messages": [{"role": "user", "content":
            "You are a friendly recruiter reviewing a student or junior resume. Give exactly: 3 strengths, "
            "3 specific improvements, and one rewritten example bullet point. Maximum 180 words, plain text, no markdown.\n\n"
            + resume_text(r)}],
    }
    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages", data=json.dumps(body).encode(),
        headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.load(resp)["content"][0]["text"]
    except Exception:
        return None
