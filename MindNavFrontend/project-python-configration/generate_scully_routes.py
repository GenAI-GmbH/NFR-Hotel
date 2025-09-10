# project-python-configration\generate_scully_routes.py
import json, os

CONFIG = 'src/config/config.json'
AUTO = 'scully.auto-routes.json'

with open(CONFIG, 'r', encoding='utf-8') as f:
    cfg = json.load(f)
proj = cfg.get('current_project')
header_path = cfg['projects'][proj]['headerPath']

with open(header_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

langs = [l['value'] for l in data.get('languages', [])]
tabs = [t['route'].lstrip('/') for t in data.get('tabs', [])]

# Pages that are safe to pre-render (skip auth-only stuff like dashboard/profile, unless you *want* them)
skip = {'dashboard','profile'}
simple = [t for t in tabs if t not in skip]

extra = []
for lang in langs:
    for page in simple:
        extra.append(f'/{lang}/{page}')

# If you have other dynamic pages, build full paths here too:
# Example “details” if you have an index of items:
# details = json.load(open('src/assets/genai-institute/content/pages/details-index.json','r',encoding='utf-8'))
# for lang in langs:
#     for d in details:
#         extra.append(f"/{lang}/details/{d['pagename']}/{d['filename']}/{d['title']}")

with open(AUTO, 'w', encoding='utf-8') as f:
    json.dump({"extraRoutes": extra}, f, ensure_ascii=False, indent=2)

print(f"Wrote {len(extra)} routes to {AUTO}")