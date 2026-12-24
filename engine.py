"""决策树与可解释评分。"""
WEIGHTS = {"菜名": 50, "楼层": 10}


def build_tree(rows):
    tree, index = {}, {}
    for d in rows:
        floors = tree.setdefault(d["canteen"], {})
        windows = floors.setdefault(d["floor"], {})
        windows.setdefault(d["window"], []).append(d["id"])
        index[d["id"]] = d
    return tree, index


def collect(node, path=()):
    """path 中 None 代表所有分支。返回新列表，不改树。"""
    if isinstance(node, list):
        return node.copy()
    key = path[0] if path else None
    ids = []
    for label, child in node.items():
        if key is None or label == key or (isinstance(key, set) and label in key):
            ids.extend(collect(child, path[1:]))
    return ids


def matches(d, budget=None, avoid=(), category=None):
    if category and d["category"] != category:
        return False
    if budget is not None and d["price"] > budget:
        return False
    return not any(word in d["name"] for word in avoid)


def rank(rows, likes=(), prefer=None, n=5):
    rows = [d for d in rows if not d.get("by_weight")]
    if not rows or n <= 0:
        return []
    likes = set(likes)
    active = 0
    if likes:
        active += WEIGHTS["菜名"]
    if prefer is not None:
        active += WEIGHTS["楼层"]
    result = []
    for d in rows:
        hits = sorted(word for word in likes if word in d["name"])
        factors = {"菜名": len(hits)/len(likes) if likes else 0,
                   "楼层": prefer == d["floor"]}
        parts = {k: 100 * v * WEIGHTS[k] / (active or 1) for k, v in factors.items()}
        result.append((d, round(sum(parts.values()), 2) if active else None, parts, hits))
    return sorted(result, key=lambda x: -(x[1] or 0))[:n]


def explain(d, low, hits, prefer, budget):
    reasons = []
    if hits:
        reasons.append("菜名包含“" + "、".join(hits) + "”")
    if d["floor"] == prefer:
        reasons.append("位于你优先选择的楼层")
    if budget is not None and budget >= d["price"]:
        gap = budget - d["price"]
        reasons.append(f"比预算低 {gap:g} 元" if gap else "正好符合预算")
    return "，".join(reasons) or f"符合筛选条件，来自{d['window']}窗口"


if __name__ == "__main__":
    from storage import combined
    tree, index = build_tree(combined())
    assert set(collect(tree)) == set(index)
    print("树与索引一致", len(index))
