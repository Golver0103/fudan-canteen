"""仅更新菜单时需要 openpyxl。初次运行已有现成 JSON。"""
import csv
import hashlib
from openpyxl import load_workbook
from storage import DATA, save, clean_window

SHEET = DATA / "北区食堂窗口菜单.xlsx"
def read_excel():
    book = load_workbook(SHEET, read_only=True, data_only=True)
    rows = []
    for row in book["菜单明细"].iter_rows(min_row=6, max_col=10, values_only=True):
        _, window, name, price, unit, category, other, size, photo, note = row
        if not any(row[1:]):
            continue
        window = clean_window(window)
        uid = hashlib.sha256(f"北区/{window}/{name}/{unit}".encode()).hexdigest()[:10]
        options = [] if other is None else [dict(unit=size, price=other)]
        rows.append(dict(id="D"+uid, name=name, canteen="北区",
                         window=window, price=price, category=category, 

                         note=note or "", unit=unit, alternatives=options,
                         photo=str(photo), source_month="2026-12"))
    book.close()
    return rows


def rebuild():
    rows = read_excel()
    with (DATA / "窗口楼层.csv").open(encoding="utf-8-sig", newline="") as f:
        floors = {r["窗口"]: int(r["楼层"]) for r in csv.DictReader(f) if r["楼层"]}
    for d in rows:
        d["floor"] = floors[d["window"]]
    save(rows)
    print("北区更新完成",len(rows),"条。新增表独立保留。")


if __name__ == "__main__":
    rebuild()
