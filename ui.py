"""交互界面。0 返回上一问，空行跳过可选项。"""

from storage import POT, estimate
import math
import re
from engine import explain, collect, matches, rank



def words(s):
    return set(filter(None, re.split(r"[,，、\s]+", s)))


def multi(s, values):
    nums = words(s)
    if not nums or not all(x.isascii() and x.isdigit() and 1 <= int(x) <= len(values) for x in nums):
        invalid()
    return {values[int(x)-1] for x in nums}


def choose(title, values, default=None):
    print(title)
    for i, v in enumerate(values, 1):
        label = f"{v} 楼" if type(v) is int else v
        print(f"{i:2}. {label}")
    return ask("编号" + ("（回车不限）" if default is None else "（回车选第一项）"),
               lambda s: values[int(s)-1] if s.isascii() and s.isdigit()
               and 1 <= int(s) <= len(values) else invalid(), default)


def invalid():
    raise ValueError()


class Back(Exception):
    pass


def ask(label, parser, default=None):
    while True:
        s = input(label + " > ").strip()
        if s.lower() == "q":
            raise EOFError
        if s == "0":
            raise Back
        if not s:
            return default
        try:
            return parser(s)
        except (ValueError, OverflowError):
            print("输入无效，请按提示重试。")


def positive(s):
    x = float(s)
    return x if math.isfinite(x) and x > 0 else invalid()


def count(s):
    n = int(s)
    return n if 1 <= n <= 200 else invalid()


def question(step, answers, tree, rows):
    if step == 0:
        return choose("今天想吃点什么？先选食堂", list(tree), next(iter(tree)))
    floors = tree[answers[0]]
    if step == 1:
        return choose("想去哪层？", sorted(floors))
    if step == 2:
        windows = list(dict.fromkeys(d["window"] for d in rows))
        for i, name in enumerate(windows, 1):
            print(f"{i:2}. {name}")
        return ask("选窗口，可输入多个编号（空格或逗号分隔，回车全选）", lambda s: multi(s, windows))
    if step == 3:
        return choose("选品类", list(dict.fromkeys(d["category"] for d in rows)))
    if step == 4:
        return ask("预算上限（元，回车不限）", positive)
    if step == 5:
        return ask("排除哪些菜名关键词？空格分隔，回车跳过", words, set())
    if step == 6:
        return ask("优先哪些菜名关键词？例如 肥牛 鸡丝（回车跳过）", words, set())
    if step == 7:
        return choose("优先哪层？仅影响排序", sorted(floors))
    return ask("展示前几款？1 至 200，默认 5", count, 5)


def pot_menu(rows, category=None):
    for d in rows:
        if not d.get('by_weight') or (category and d['category']!=category):
            continue
        print(d['canteen'],d['floor'],'楼',d['window'],d['name'],f"{d['price']:g} 元/{d['unit']}",d['note'])
    if rows[0]['canteen']=='北区':
        print("、".join(POT["methods"]))
        print("仅按香锅价目估算，其他做法请向窗口确认。")
    total = 0
    for d in rows:
        if not d.get('by_weight') or not d['price'] or (category and d['category']!=category):
            continue
        grams = ask(d['name']+' 重量（克，回车跳过）',positive,0)
        total += grams*d['price']/(500 if d['unit']=='500g' else 50)
    print(f"称重估价 {total:.2f} 元")


def show(rows, a):
    _, _, windows, category, budget, avoid, likes, prefer, n = a
    if any(d.get("by_weight") and (not category or category==d["category"]) for d in rows) and (category or windows):
        pot_menu(rows, category)
        if not any(not d.get("by_weight") and (not category or category==d["category"]) for d in rows):
            return
    pool = [d for d in rows if not d.get("by_weight") and matches(d, budget, avoid, category)]
    print(f"\n窗口范围 {len(rows)} 款，筛选后 {len(pool)} 款。")
    if not pool:
        print("没有匹配项，请调整预算、分类或排除词。")
        return
    low = min(d["price"] for d in pool)
    for i, (d, score, parts, hits) in enumerate(rank(pool, likes, prefer, n), 1):
        print(f"\n{i}. {d['name']}  {d['price']:g} 元/{d['unit']}" + (f"   推荐指数 {score:g}/100" if score is not None else ""))
        print(f"   {d['canteen']}  {d['floor']}楼  {d['window']}  {d['category']}")
        print("   推荐理由：" + explain(d, low, hits, prefer, budget))
        for alt in d["alternatives"]:
            if budget is None or alt["price"] <= budget:
                print(f"   另有 {alt['unit']}，{alt['price']:g} 元")
        if d["note"]:
            print("   备注", d["note"])


def run(tree, index):
    print("0 返回上一问，q 退出。关键词只匹配菜名，配料请向窗口确认。")
    a = []
    while True:
        step = len(a)
        rows = [index[k] for k in collect(tree, a[:3])]
        try:
            if step == 3 and rows and all(d.get("by_weight") for d in rows):
                pot_menu(rows)
                ask("回车重新选，0 返回，q 退出", lambda s: invalid())
                a = []
            elif step == 7 and a[1] is not None:
                a.append(None)
            elif step < 9:
                if step <= 3:
                    print(f"\n当前范围 {len(rows)} 款")
                a.append(question(step, a, tree, rows))
            else:
                show(rows, a)
                action = ask("回车重新选，b 改预算，0 返回，q 退出",
                             lambda s: s if s == "b" else invalid())
                a = a[:4] if action else []
        except Back:
            if a:
                a.pop()
                if len(a) == 7 and a[1] is not None:
                    a.pop()


if __name__ == "__main__":
    assert words("鸡丝，肥牛 鸡丝") == {"肥牛", "鸡丝"}
    print("输入解析通过")
