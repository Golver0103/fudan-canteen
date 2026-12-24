"""运行 python main.py。每次启动自动读取新增表。"""
import sys
from storage import combined, load, DATA
from engine import build_tree
from ui import run


def main():
    try:
        demo = "--demo" in sys.argv
        tree, index = build_tree(load(DATA / "demo.json") if demo else combined())
        print("CDT  食堂菜品智能决策导航系统  1.8")
        print("模拟数据" if demo else "三食堂资料截至 2026 年 12 月，价格以现场为准。")
        print(f"{len(tree)} 个食堂，{len(index)} 条菜单记录。称重项目单独计价。")
        run(tree, index)
    except (EOFError, KeyboardInterrupt):
        print("\n已退出。")
    except (OSError, ValueError) as exc:
        print("原菜单读取失败，请检查 data/menu.json。", exc)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
