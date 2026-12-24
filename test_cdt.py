"""运行 python -m unittest -v。前两组用独立模拟数据，最后一组检查随包菜单。"""
import io
import tempfile
import unittest
from storage import builtin
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch
from storage import DATA, load, save, validate
from engine import build_tree, collect, rank, matches
from ui import run, words, positive, count


class StorageTests(unittest.TestCase):
    def setUp(self):
        self.row = dict(id="A", name="饭", price=12, window="一", canteen="甲",floor=1)

    def test_defaults(self):
        self.assertEqual(validate([self.row])[0]["unit"],"份")

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            validate([self.row, self.row])

    def test_missing(self):
        with self.assertRaises(ValueError):
            validate([{}])

    def test_price(self):
        for p in [-1, 0, "12", float("nan"), True]:
            with self.assertRaises(ValueError):
                validate([dict(self.row, price=p)])

    def test_bad_file(self):
        with tempfile.TemporaryDirectory() as root:
            p = Path(root)/"a.json"
            with self.assertRaises(FileNotFoundError):
                load(p)
            p.write_text("{")
            with self.assertRaises(ValueError):
                load(p)

    def test_backup(self):
        with tempfile.TemporaryDirectory() as root:
            p = Path(root)/"a.json"
            save([self.row], p)
            save([dict(self.row, price=14)], p)
            self.assertEqual(load(p)[0]["price"], 14)
            self.assertEqual(load(str(p)+".bak")[0]["price"], 12)


class EngineTests(unittest.TestCase):
    def setUp(self):
        self.rows = load(DATA/"demo.json")
        self.first = self.rows[0]
        self.tree, self.index = build_tree(self.rows)

    def test_leaf(self):
        self.assertEqual(collect(self.tree, ["示例食堂", 2, "面馆"]), ["3","4"])

    def test_all(self):
        self.assertEqual(len(collect(self.tree)), 6)

    def test_unknown_branch(self):
        self.assertEqual(collect(self.tree, ["无"]), [])

    def test_budget(self):
        self.assertTrue(matches(self.first, budget=15))
        self.assertFalse(matches(self.first, budget=14.9))

    def test_exclusion(self):
        self.assertFalse(matches(self.first, avoid=["牛肉"]))

    def test_empty(self):
        self.assertEqual(rank([]), [])

    def test_equal_prices(self):
        self.assertEqual(rank([self.first])[0][1], None)

    def test_partial(self):
        self.assertEqual(rank([self.first], ["番茄","鸡"])[0][2]["菜名"],50)

    def test_top(self):
        self.assertEqual([x[0]["price"] for x in rank(self.rows,n=2)],[x["price"] for x in self.rows[:2]])

class PotTests(unittest.TestCase):
    def test_window(self):
        from storage import weighted
        rows = load()+weighted()
        tree, index = build_tree(rows)
        self.assertEqual(len(index),196)
        self.assertEqual(len(tree["北区"][1]),9)
        self.assertEqual(len(collect(tree,["北区",1,"左麻右辣"])),3)

    def test_price(self):
        from storage import estimate
        self.assertEqual(estimate([2,3,2]),10.9)
        self.assertEqual(estimate([0,0,1]),0.2)
        with self.assertRaises(ValueError):
            estimate([-1,0,2])

    def test_separate_units(self):
        from storage import weighted
        self.assertEqual(rank(weighted()),[])
        self.assertEqual(rank(load()+weighted()),rank(load()))


class InterfaceTests(unittest.TestCase):
    def test_multi(self):
        from ui import multi
        windows = multi("1，2 1", ["川香小炒","路湘遇"])
        tree, _ = build_tree(load())
        self.assertEqual(len(collect(tree, ["北区", 1, windows])), 31)
        with self.assertRaises(ValueError):
            multi("1 3", ["川香小炒","路湘遇"])

    def test_tea(self):
        pool = [d for d in load() if d["category"]=="鲜奶茶"]
        self.assertEqual([r[1] for r in rank(pool,n=3)], [None]*3)
        self.assertEqual(rank(pool,["茉莉"],2)[0][1],100)
        self.assertEqual(rank(pool,prefer=2)[0][1],100)

    def test_display(self):
        out=self.simulate(["1","1","1 3","","15","","","3","q"])
        self.assertIn("窗口范围 31",out)
        self.assertIn("推荐理由",out)
        for word in ("命中","暂称","暂存"):
            self.assertNotIn(word,out)

    def test_words(self):
        self.assertEqual(words("面，鸡 鸡"), {"面","鸡"})

    def test_invalid(self):
        for f, s in [(positive,"nan"), (positive,"-1"), (count,"201")]:
            with self.assertRaises(ValueError):
                f(s)

    def test_real_data(self):
        rows = load()
        self.assertEqual(len(rows), 193)
        self.assertEqual(len(set(x["window"] for x in rows)), 13)
        self.assertEqual(set(x["floor"] for x in rows), {1,2})
        self.assertEqual(sum(len(x["alternatives"]) for x in rows),9)

    def simulate(self, inputs):
        buf = io.StringIO()
        with patch("builtins.input",side_effect=inputs), redirect_stdout(buf):
            with self.assertRaises(EOFError):
                run(*build_tree(load()))
        return buf.getvalue()

    def test_path_retry_back(self):
        out = self.simulate(["99","1","2","0","1","1","1","15","","肥牛","3","q"])
        self.assertIn("输入无效", out)
        self.assertIn("1. 葱爆肥牛盖饭",out)
        self.assertIn("筛选后 10",out)

    def test_empty_retry(self):
        out = self.simulate(["1","1","1","1","2","","","3","b","15","","肥牛","3","q"])
        self.assertIn("没有匹配项",out)
        self.assertIn("推荐指数 100/100",out)


from storage import combined, FIELDS, read_extra, EXTRA


class ExtraTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.p = Path(self.tmp.name)/"new.csv"

    def write(self, text):
        self.p.write_text(",".join(FIELDS)+"\n"+text, encoding="utf-8-sig")

    def test_blank(self):
        self.write(",,,,,,,\n")
        self.assertEqual(combined(extra=self.p), builtin())

    def test_same_name(self):
        self.write("测试食堂,1,川香小炒,鱼香肉丝盖饭,9")
        tree, index = build_tree(combined(extra=self.p))
        self.assertEqual(len(tree), 4)
        self.assertEqual(len(collect(tree,["北区"])),336)
        self.assertEqual(len(index),868)
        self.assertEqual(index[collect(tree,["测试食堂"])[0]]["price"],9)

    def test_floor(self):
        self.write("测试食堂,2楼,面馆,面,11元")
        self.assertEqual(read_extra(self.p)[0]["floor"],2)

    def test_bad_price(self):
        self.write("测试食堂,2,面馆,面,-1")
        with self.assertRaisesRegex(ValueError,"第 2 行"):
            read_extra(self.p)

    def test_fallback(self):
        self.write("测试食堂,2,,,")
        with redirect_stdout(io.StringIO()):
            self.assertEqual(combined(extra=self.p),builtin())

    def test_duplicate(self):
        self.write("测试食堂,1,面馆,面,3\n"*2)
        with redirect_stdout(io.StringIO()):
            self.assertEqual(combined(extra=self.p),builtin())

    def test_multi(self):
        self.write("测试甲,1,甲,饭,1\n测试乙,1,甲,饭,2")
        self.assertEqual(len(build_tree(combined(extra=self.p))[0]),5)


if __name__ == "__main__":
    unittest.main(verbosity=2)
