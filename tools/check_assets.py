import re
import os
import html

ROOT = os.path.dirname(os.path.dirname(__file__))
FILES = sorted(
    filename for filename in os.listdir(ROOT)
    if filename.endswith('.html') and os.path.isfile(os.path.join(ROOT, filename))
)
paths = set()

# Matches src/href attributes that include asset/
pattern_src = re.compile(r"(?:src|href)=[\"']([^\"']*asset/[^\"']+)[\"']", re.I)
# Matches CSS url(...) values that include asset/
pattern_url = re.compile(r"url\((?:'|\")?([^\)\'\"]*asset/[^\)\'\"]+)(?:'|\")?\)", re.I)

for fn in FILES:
    fp = os.path.join(ROOT, fn)
    if not os.path.exists(fp):
        print(f"WARN: {fn} not found")
        continue
    with open(fp, 'r', encoding='utf-8') as f:
        txt = f.read()
    for m in pattern_src.findall(txt):
        paths.add(html.unescape(m))
    for m in pattern_url.findall(txt):
        paths.add(html.unescape(m))

print(f"Found {len(paths)} asset references:\n")
missing = []
for p in sorted(paths):
    full = os.path.join(ROOT, p.replace('/', os.sep))
    exists = os.path.exists(full)
    print(f"{p} -> {'OK' if exists else 'MISSING'}")
    if not exists:
        missing.append(p)

print('\nSummary:')
print(f"Total referenced: {len(paths)}")
print(f"Missing: {len(missing)}")
if missing:
    print('\nMissing list:')
    for m in missing:
        print(m)
