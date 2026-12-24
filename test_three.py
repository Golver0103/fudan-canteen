import unittest
from storage import builtin
from engine import rank,build_tree,collect

class ThreeTests(unittest.TestCase):
    def test_population(self):
        tree,index=build_tree(builtin())
        self.assertEqual([len(collect(tree,[a])) for a in ['北区','南区','旦苑']],[336,189,342])
        self.assertEqual(len(collect(tree,['南区',1])),71)
        self.assertNotIn('自选餐',tree['旦苑'][2])
        self.assertEqual(sum(bool(x.get('by_weight')) for x in index.values()),11)
    def test_neutral_price(self):
        rows=[dict(name='牛肉',price=p,floor=1) for p in [19,8]]
        self.assertEqual([r[0]['price'] for r in rank(rows,['牛肉'])],[19,8])
        self.assertEqual([r[1] for r in rank(rows,['牛肉'],2)],[83.33,83.33])
    def test_size(self):
        d=next(x for x in builtin() if x['canteen']=='南区' and x['name']=='荠菜小馄饨')
        self.assertEqual(d['alternatives'],[dict(unit='大份',price=12)])
