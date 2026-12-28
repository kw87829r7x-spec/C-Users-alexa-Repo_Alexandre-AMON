"""python3 -I src/build.py <dossier maplibre dist> <sortie.html> [parcours.json]"""
import sys, pathlib
d, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
h = (pathlib.Path(__file__).parent / "template.html").read_text()
h = h.replace("/*CSS*/", (d / "maplibre-gl.css").read_text(), 1)
h = h.replace("/*JS*/", (d / "maplibre-gl.js").read_text().replace("</script", "<\\/script"), 1)
if len(sys.argv) > 3:
    j = pathlib.Path(sys.argv[3]).read_text().replace("<", "\\u003c")
    h = h.replace('type="application/json">null<', f'type="application/json">{j}<', 1)
out.write_text(h)
