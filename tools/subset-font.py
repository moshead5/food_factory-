"""게임 코드에 쓰인 글자만 남겨 Galmuri 폰트 서브셋(woff2)을 다시 만든다.
사용: pip install fonttools brotli galmuri 원본 ttf 경로를 GALMURI_DIR에 지정 후 실행.
  GALMURI_DIR=node_modules/galmuri/dist python3 tools/subset-font.py
"""
import glob, os, subprocess
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.environ.get('GALMURI_DIR', 'node_modules/galmuri/dist')
s = set()
for f in ['index.html', 'manifest.json'] + glob.glob(os.path.join(root, 'js', '*.js')):
    s |= set(open(os.path.join(root, f) if not os.path.isabs(f) else f, encoding='utf-8').read())
s |= {chr(c) for c in range(0x20, 0x7f)} | set('₩×·…→←↑↓★☆♥%+-')
chars = ''.join(sorted(c for c in s if ord(c) >= 0x20))
tmp = os.path.join(root, 'fonts', '.chars.txt')
open(tmp, 'w', encoding='utf-8').write(chars)
for name in ['Galmuri11', 'Galmuri11-Bold']:
    subprocess.run(['pyftsubset', os.path.join(src, name + '.ttf'), '--text-file=' + tmp, '--flavor=woff2',
                    '--layout-features=*', '--output-file=' + os.path.join(root, 'fonts', name + '.woff2')], check=True)
os.remove(tmp)
print('done:', len(chars), 'chars')
