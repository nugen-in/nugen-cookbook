import json
import re
import sys

PATH = sys.argv[1] if len(sys.argv) > 1 else "community/spotlight.json"
KEYS = ["github_url", "type", "live_url", "name", "industry", "description_short_100chars", "description_long_50words"]
MAX_CHARS = {"name": 60, "industry": 40, "description_short_100chars": 120}
OPTIONAL = {"live_url"}
TYPES = {"application", "plugin", "integration"}
GITHUB_URL = re.compile(r"^https://github\.com/[A-Za-z0-9-]+/[A-Za-z0-9._-]+/?$")
HTTPS_URL = re.compile(r"^https://[^\s/$.?#][^\s]*$")
MAX_LONG_WORDS = 60


def load(path):
    try:
        with open(path, encoding="utf-8-sig") as f:
            text = f.read()
        if not text.strip():
            return None, [f"{path} is empty"]
        data = json.loads(text)
    except FileNotFoundError:
        return None, [f"{path} not found"]
    except json.JSONDecodeError as e:
        return None, [f"invalid JSON: {e.msg} (line {e.lineno}, column {e.colno})"]
    if isinstance(data, dict) and len(data) == 1 and isinstance(next(iter(data.values())), list):
        data = next(iter(data.values()))
    if not isinstance(data, list):
        return None, ["top level must be a list of entries (or an object with one key holding that list)"]
    return data, []


def check_entry(i, entry, seen):
    label = f"entry {i + 1}"
    if not isinstance(entry, dict):
        return [f"{label}: must be an object"]
    errors = []
    for key in KEYS:
        if key not in entry and key not in OPTIONAL:
            errors.append(f"{label}: missing key '{key}'")
    for key in entry:
        if key not in KEYS:
            errors.append(f"{label}: unknown key '{key}' (allowed: {', '.join(KEYS)})")
    for key in KEYS:
        if key in entry and (not isinstance(entry[key], str) or not entry[key].strip()):
            errors.append(f"{label}: '{key}' must be a non-empty string")

    def value(key):
        v = entry.get(key)
        return v.strip() if isinstance(v, str) else None

    url = value("github_url")
    if url:
        if not GITHUB_URL.match(url):
            errors.append(f"{label}: github_url must look like https://github.com/<user-or-org>/<repo>, got '{url}'")
        normalized = url.lower().rstrip("/")
        if normalized in seen:
            errors.append(f"{label}: duplicate github_url '{url}' (also in entry {seen[normalized]})")
        seen.setdefault(normalized, i + 1)
    t = value("type")
    if t and t not in TYPES:
        errors.append(f"{label}: type must be one of {', '.join(sorted(TYPES))}, got '{t}'")
    live = value("live_url")
    if live and not HTTPS_URL.match(live):
        errors.append(f"{label}: live_url must be an https:// URL, got '{live}'")
    for key, limit in MAX_CHARS.items():
        v = value(key)
        if v and len(v) > limit:
            errors.append(f"{label}: {key} is {len(v)} characters (max {limit})")
    long = value("description_long_50words")
    if long and len(long.split()) > MAX_LONG_WORDS:
        errors.append(f"{label}: description_long_50words is {len(long.split())} words (max {MAX_LONG_WORDS})")
    return errors


def main():
    entries, errors = load(PATH)
    if entries is not None:
        if not entries:
            errors.append("must have at least one entry")
        seen = {}
        for i, entry in enumerate(entries):
            errors.extend(check_entry(i, entry, seen))
    if errors:
        print(f"{PATH} has {len(errors)} problem(s):")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)
    print(f"{PATH} is valid ({len(entries)} entries)")


main()
