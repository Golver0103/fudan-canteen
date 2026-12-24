"""组长练习区。每次替换一个函数的 return，然后运行 python practice.py。
初始函数调用参考实现，测试通过仅表示接线正确。"""
import unittest
import engine
import test_cdt
import ui


def collect(node, path=()):
    # 先写终止条件。如果 node 是列表，返回一份副本。
    # 再遍历字典的键值对，只对命中的分支递归，合并返回的 ID。
    return engine.collect(node, path)


def matches(d, budget=None, avoid=(), category=None):
    # 每遇到一项不满足的硬条件，立即返回 False。注意 0 和 None 的区别。
    return engine.matches(d, budget, avoid, category)


def rank(rows, likes=(), prefer=None, n=5):
    # 返回列表，元素为 (菜品字典, 总分, 分项字典, 命中关键词列表)。
    # 思考空列表、同分的顺序、没有偏好时分别怎么处理。
    return engine.rank(rows, likes, prefer, n)


if __name__ == "__main__":
    for name in ["collect","matches","rank"]:
        setattr(test_cdt, name, globals()[name])
        setattr(ui, name, globals()[name])
    unittest.main(module=test_cdt, verbosity=2)
