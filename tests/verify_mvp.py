import os, re, shutil, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rhu(x): return int(Decimal(x).quantize(Decimal('1'), rounding=ROUND_HALF_UP))
ok = True
def check(name, cond):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name)
    ok = ok and cond
# independent python recomputation of key T-cases
def teate(std):
    base = rhu(Decimal(std) / 30 / 10) * 10
    return rhu(Decimal(base) * 2 / 3) * 98
check('py T01 teate 653366', teate(300000) == 653366)
check('py T02 teate 784000', teate(360000) == 784000)
check('py T03 teate 609560', teate(280000) == 609560)
check('py T03 highcost 87740', 85800 + rhu((480000 - 286000) * Decimal('0.01')) == 87740)
check('py T02 tax 44493', rhu(Decimal(148309) * Decimal('0.30')) == 44493)
check('py T05 tax 5250 / pension 268800', rhu(Decimal(35000) * Decimal('0.15')) == 5250 and 15 * 17920 == 268800)
node = shutil.which('node')
r = subprocess.run([node, os.path.join(ROOT, 'tests', 'cases.js')], capture_output=True, text=True)
print(r.stdout.strip()); check('JS calc cases T01-T06', r.returncode == 0)
# static checks
txt = ''
for f in ['index.html', 'style.css', 'app.js', 'calc.js']:
    txt += open(os.path.join(ROOT, f), encoding='utf-8').read()
check('no CDN/external scripts', not re.search(r'<script[^>]+src="https?:', txt))
check('no a8.net / a8sns', 'a8.net' not in txt.lower() and 'a8sns' not in txt.lower())
check('no henachokoo personal URL', not re.search(r'henachokoo\.(com|jp|net|hatenablog)|hatenablog', txt, re.I))
check('no X/Twitter', not re.search(r'twitter\.com|x\.com/|t\.co/', txt))
check('no placeholder', not re.search(r'example\.com|TODO|XXXX|lorem', txt, re.I))
tags = set(re.findall(r'tag=([A-Za-z0-9\-]+)', txt))
check('amazon tag only henachokoo09-22', tags == {'henachokoo09-22'})
check('localStorage key', 'childbirth_cost_checker_v1' in txt)
env = dict(os.environ)
env.setdefault('NODE_PATH', '/opt/node-tools/node_modules:/usr/local/lib/node_modules_global')
cr = '/opt/pw-browsers/chromium'
if os.path.exists(cr) and 'PW_CHROMIUM' not in env: env['PW_CHROMIUM'] = cr
r = subprocess.run([node, os.path.join(ROOT, 'tests', 'ui_smoke.js')], capture_output=True, text=True, env=env)
print(r.stdout.strip(), r.stderr.strip()[-500:]); check('Playwright 390px UI smoke', r.returncode == 0)
print('RESULT: ALL PASS' if ok else 'RESULT: FAIL')
sys.exit(0 if ok else 1)
