"""Make labels-hidden copies of question pictures whose printed labels give away the answer.
Text boxes come from macOS Vision OCR (run scripts/ocr_vision.py first, output JSON path as argv[1]).
Each rule is a list of regexes; any OCR line matching one is blacked out with a '?' tag.
A rule starting with 'KEEP' inverts this: every line is blacked out except the ones matching.
usage: python mask_labels.py ocr.json [more.json]   (run from public/slides)"""
import json, re, sys
import fitz

# source picture -> (output picture, patterns). Guided-path questions show "<name>-q.jpg" (see
# src/learn/paths/hiddenVariants.ts); these rules cover labels the first pass of -q copies left visible.
RULES = {
    'geog104-lec3/path/nov17-p6-s45-divergent-q.jpg': ('geog104-lec3/path/nov17-p6-s45-divergent-q.jpg', [r'^Mid-ocean ridge']),
    'geog178-exam2/path/apr14-p11-s64-ld50.jpg': ('geog178-exam2/path/apr14-p11-s64-ld50-q.jpg', [r'amount of|needed to|population of study|LD50, is|the curve|High LD|low tox|Low LD|high tox|nonlethal|effective dose|may be measured']),
    'geog178-exam2/path/apr14-p4-s25-biomag.jpg': ('geog178-exam2/path/apr14-p4-s25-biomag-q.jpg', [r'predators|more prey|biomagnification|resulting|concentrations of|Biomagnification|caused many|American birds|decline from|through the|thinning']),
    # practice-exam picture: the NASA caption names the meanders
    'geog104-lec3/nov24-p3-s21-goosenecks.jpg': ('geog104-lec3/nov24-p3-s21-goosenecks-q.jpg', [r'San Juan|meanders|desert landscape']),
}
ocr = {f['file']: f for a in sys.argv[1:] for f in json.load(open(a))}
for name, (dst, pats) in RULES.items():
    f = ocr[name]
    W, H = f['w'], f['h']
    doc = fitz.open(name)
    pg = doc[0] if doc.is_pdf else None
    pix = fitz.Pixmap(name)
    out = fitz.open()
    page = out.new_page(width=W, height=H)
    page.insert_image(page.rect, filename=name)
    n = 0
    for it in f['items']:
        hit = any(re.search(p, it['t']) for p in pats if p != 'KEEP')
        if (pats[0] == 'KEEP') == hit:  # KEEP mode: mask everything that does NOT match
            continue
        n += 1
        pad = 0.006
        r = fitz.Rect((it['x'] - pad) * W, (it['y'] - pad) * H, (it['x'] + it['w'] + pad) * W, (it['y'] + it['h'] + pad) * H)
        page.draw_rect(r, color=(0.16, 0.18, 0.22), fill=(0.16, 0.18, 0.22), width=0)
        fs = max(8, min(r.height * 0.75, 30))
        page.insert_textbox(r + (0, (r.height - fs * 1.25) / 2, 0, 0), '?', fontsize=fs, color=(1, 0.8, 0.3), align=1)
    out[0].get_pixmap(matrix=fitz.Matrix(1, 1)).save(dst, jpg_quality=88)
    print(f'{dst}: {n} labels hidden')
