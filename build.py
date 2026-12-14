"""Build a standalone offline preview; include script hash and restrict all fetches."""
import argparse
import base64
import hashlib
from pathlib import Path

ROOT=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('out',type=Path)
out=p.parse_args().out
template=(ROOT/'index.html').read_text()
styles=(ROOT/'style.css').read_text()
script=(ROOT/'app.js').read_text()
assert '</script' not in script.lower() and '</style' not in styles.lower()
checksum=base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
csp=f"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-{checksum}'; style-src 'unsafe-inline'; img-src data:; media-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">"""
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(template.replace('<meta name="color-scheme"',csp+'<meta name="color-scheme"').replace('<link rel="stylesheet" href="style.css">','<style>'+styles+'</style>').replace('<script src="app.js"></script>','<script>'+script+'</script>'))
