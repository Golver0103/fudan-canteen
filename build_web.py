"""用本地静态资源生成单文件网页。CSV 在浏览器内独立导入。"""
import json, base64
from pathlib import Path
from storage import builtin, POT, export

export()
root = Path(__file__).resolve().parent
template = (root/'web/page.html').read_text(encoding='utf-8')
script = (root/'web/app.js').read_text(encoding='utf-8')
template=template.replace('/* CAMPUS */',(root/'web/entrance.css').read_text(encoding='utf8')).replace('<!-- GATE -->',(root/'web/entrance.html').read_text(encoding='utf8'))
script += '\n' + (root/'web/entrance.js').read_text(encoding='utf8')
script = script.replace('// PROFILE_MODULE', (root/'web/decision.js').read_text(encoding='utf-8') + '\n' +  (root/'web/profile.js').read_text(encoding='utf-8'))
script = (root/'web/food.js').read_text(encoding='utf-8') + "\n" + script
script = "const potData=" + json.dumps(POT,ensure_ascii=False).replace("<",r"\u003c") + ";\n" + script
template=template.replace("POT_IMAGE",base64.b64encode((root/'web/pot.png').read_bytes()).decode())
template=template.replace("FOOD_SHEET",base64.b64encode((root/'web/dishes.png').read_bytes()).decode())
data = json.dumps(builtin(), ensure_ascii=False).replace('<', r'\u003c')
page = template.replace('<script src="menu.js"></script>', '<script>const base='+data+';</script>')
page = page.replace('<script src="app.js"></script>', '<script>'+script+'</script>')
(root/"docs").mkdir(exist_ok=True)
(root/"docs/index.html").write_bytes(page.encode("utf-8"))

