"""北区 JSON 与其他食堂 CSV。启动时合并，不改源数据。"""
import csv
import json
import math
import shutil
from pathlib import Path

DATA = Path(__file__).resolve().parent / "data"
MENU = DATA / "menu.json"
EXTRA = DATA / "新增食堂菜单.csv"
FIELDS = ["食堂", "楼层", "窗口", "菜名", "价格", "分类", "规格", "备注"]


def clean_window(name):
    return name.strip().removesuffix("（暂称）").removesuffix("（暂存）").strip()


def validate(rows):
    if not isinstance(rows, list) or not rows:
        raise ValueError("菜单应为非空列表")
    ids, keys, result = set(), set(), []
    for i, item in enumerate(rows, 1):
        if not isinstance(item, dict):
            raise ValueError(f"第 {i} 条应为字典")
        d = dict(category="其他", unit="份", note="", alternatives=[])
        d.update(item)
        for key in ["id", "canteen", "window", "name", "category", "unit"]:
            if not isinstance(d.get(key), str) or not d[key].strip():
                raise ValueError(f"第 {i} 条缺少 {key}")
            d[key] = d[key].strip()
        d["window"] = clean_window(d["window"])
        if not d["window"]:
            raise ValueError(f"第 {i} 条窗口为空")
        if type(d.get("floor")) != int or d["floor"] <= 0:
            raise ValueError(f"第 {i} 条楼层应为正整数")
        if not isinstance(d["alternatives"], list):
            raise ValueError(f"第 {i} 条附加规格无效")
        for option in [d] + d["alternatives"]:
            if not isinstance(option, dict) or not option.get("unit"):
                raise ValueError(f"第 {i} 条缺规格")
            p = option.get("price")
            if type(p) not in (int, float) or not math.isfinite(p) or p < 0 or (
                p == 0 and not (d.get("by_weight") and d["unit"]=="随餐" and d["name"]=="米饭")):
                raise ValueError(f"第 {i} 条价格应为正数")
        key = tuple(d[k] for k in ("canteen","floor","window","name","unit"))
        if d["id"] in ids or key in keys:
            raise ValueError(f"第 {i} 条编号或菜品重复：{d['window']} {d['name']}")
        ids.add(d["id"])
        keys.add(key)
        result.append(d)
    return result


POT = json.loads((DATA / "左麻右辣.json").read_text(encoding="utf-8"))


def weighted():
    return [dict(id=f"POT{i}", name=item["name"], window=POT["window"],
                 canteen=POT["canteen"], floor=POT["floor"], unit="两",
                 category="香锅称重", price=item["price"], by_weight=True)
            for i, item in enumerate(POT["prices"])]


def estimate(weights):
    if len(weights) != 3 or any(x < 0 or not math.isfinite(x) for x in weights):
        raise ValueError("请输入三个非负重量")
    return round(sum(w * r["price"] for w, r in zip(weights, POT["prices"])), 2)


def load(path=MENU):
    with open(path, encoding="utf-8-sig") as f:
        return validate(json.load(f))


def save(rows, path=MENU):
    path = Path(path)
    text = json.dumps(validate(rows), ensure_ascii=False, indent=2)
    temp = path.with_suffix(".tmp")
    temp.write_text(text, encoding="utf-8")
    if path.exists():
        shutil.copyfile(path, str(path) + ".bak")
    temp.replace(path)


def read_extra(path=EXTRA):
    result = []
    with open(path, encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        if next(reader, []) != FIELDS:
            raise ValueError("新增表表头应为 " + ",".join(FIELDS))
        for row in reader:
            row = [s.strip() for s in row]
            if not any(row):
                continue
            try:
                if not 5 <= len(row) <= 8:
                    raise ValueError("每行应有 5 至 8 列")
                canteen, floor, window, name, price, category, unit, note = row + [""]*(8-len(row))
                d = dict(id=f"X{reader.line_num:06}", canteen=canteen,
                         floor=int(floor.upper().removesuffix("F").removesuffix("楼")),
                         window=window, name=name, price=float(price.removesuffix("元")),
                         category=category or "其他", unit=unit or "份", note=note)
                result.extend(validate([d]))
            except ValueError as e:
                raise ValueError(f"新增表第 {reader.line_num} 行：{e}") from e
    return result


def combined(base=MENU, extra=EXTRA):
    rows = builtin() if base == MENU else load(base)
    try:
        return validate(rows + read_extra(extra))
    except (ValueError, OSError, csv.Error) as e:
        print(f"新增表未载入，仍可查询原菜单。请修正后重启。{e}")
        return rows





def builtin():
    """三食堂内置菜单。一个菜名只占一张卡，附带其他规格。"""
    import uuid
    ids = json.loads((DATA/'菜品编号.json').read_text(encoding='utf-8'))
    rows = load() + weighted()
    for item in read_extra(DATA/'北区一楼西餐厅与饮料站.csv'):
        item['id']='WE'+str(uuid.uuid5(uuid.NAMESPACE_URL,item['window']+'|'+item['name']))
        rows.append(item)
    for area in ('南区','旦苑'):
        items = {}
        with open(DATA / (area+'食堂菜单.csv'), encoding='utf-8-sig', newline='') as f:
            reader = csv.DictReader(f)
            assert reader.fieldnames == FIELDS
            for r in reader:
                assert r['食堂'] == area
                key = (int(r['楼层']),r['窗口'],r['菜名'])
                unit,price = r['规格'],float(r['价格'])
                if key in items:
                    d = items[key]
                    if unit in [o['unit'] for o in [d]+d['alternatives']] or price < d['price']:
                        raise ValueError(f'{key} 规格重复或未按价格升序')
                    d['alternatives'].append(dict(unit=unit,price=price))
                    continue
                items[key] = dict(id=ids.get(json.dumps([area,*key],ensure_ascii=False),
                    str(uuid.uuid5(uuid.NAMESPACE_URL,repr((area,key))))),canteen=area,floor=key[0],
                    window=key[1], name=key[2],category=r['分类'],price=price,
                    unit=unit,note=r['备注'],alternatives=[],
                    by_weight=unit in ('两','500g','50克（一两）','随餐'))
        rows.extend(items.values())
    return validate(rows)


def export():
    with open(DATA/'三食堂菜单.csv','w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(FIELDS)
        for d in builtin():
            for opt in [d]+d['alternatives']:
                writer.writerow([d['canteen'],d['floor'],d['window'],d['name'],
                                 format(opt['price'],'g'),d['category'],opt['unit'],d['note']])

    with open(DATA/'三食堂菜单.csv',encoding='utf-8-sig') as src, open(DATA/'北区食堂菜单.csv','w',encoding='utf-8-sig',newline='') as dst:
        reader=csv.reader(src)
        out=csv.writer(dst)
        out.writerow(next(reader))
        out.writerows(sorted((r for r in reader if r[0]=='北区'),key=lambda r:r[1]))

if __name__ == "__main__":
    export()
    print("已载入",len(combined()),"条")
