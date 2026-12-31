# -*- coding: utf-8 -*-
"""
Baxt Karvon restorani: QR menyu, ofitsiant, oshxona va egasi paneli. Server.

Faqat Python (3.8+) kerak, hech narsa o'rnatilmaydi.
Ishga tushirish:   python3 server.py            (port 8080)
Boshqa port:       python3 server.py --port 8090

Mehmon menyusi:  http://SERVER/?stol=5   (har stolga QR kod: Egasi paneli > Stollar)
Ofitsiant:       http://SERVER/ofitsiant
Oshxona/mangal:  http://SERVER/oshxona
Egasi paneli:    http://SERVER/admin
Birinchi PIN kodlar: egasi 1234, ofitsiantlar 1111 va 2222, oshxona 3333. Darhol o'zgartiring.
"""
import argparse, base64, calendar, hashlib, hmac, json, os, re, secrets, sqlite3, threading, time, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TZ = 5 * 3600                      # Toshkent vaqti
BASE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(BASE, "index.html")
UPLOADS = os.path.join(BASE, "uploads")
MAX_BODY = 3 * 1024 * 1024
STATIONS = ("mangal", "oshxona", "bar")
ITEM_FLOW = ("pending", "new", "cooking", "ready", "served", "canceled")
PAYS = ("naqd", "karta", "click", "payme")

DEFAULT_SETTINGS = {
    "name": "Baxt Karvon", "about_uz": "Shashlik, milliy taomlar va issiq choy", "about_ru": "Шашлык, национальная кухня и горячий чай",
    "phone": "+998 90 000 00 00", "address": "Toshkent", "open_from": "10:00", "open_to": "23:30",
    "service": 10, "max_discount": 10, "wifi": "", "tg_token": "", "tg_chat": "", "guest_order": True,
}
CATS = [  # (uz, ru, stansiya, belgi)
    ("Shashliklar", "Шашлыки", "mangal", "six"), ("Milliy taomlar", "Национальные блюда", "oshxona", "qozon"),
    ("Salatlar", "Салаты", "oshxona", "salat"), ("Non va somsa", "Хлеб и самса", "oshxona", "non"),
    ("Ichimliklar", "Напитки", "bar", "choynak"), ("Shirinliklar", "Десерты", "bar", "tort")]
PRODUCTS = [  # (bo'lim, uz, ru, tavsif uz, tavsif ru, narx, birlik, belgilar)
    (0, "Mol go'shti shashlik", "Шашлык из говядины", "Yumshoq mol go'shti, piyoz bilan", "Нежная говядина с луком", 24000, "six", "top"),
    (0, "Qo'y go'shti shashlik", "Шашлык из баранины", "Yosh qo'zi go'shti", "Молодая баранина", 26000, "six", "top"),
    (0, "Lyulya kabob", "Люля-кебаб", "Qiyma, ziravorlar", "Фарш со специями", 22000, "six", ""),
    (0, "Jigar shashlik", "Шашлык из печени", "Dumba bilan", "С курдюком", 18000, "six", ""),
    (0, "Tovuq qanoti", "Куриные крылышки", "Mangalda, maxsus sous", "На мангале, фирменный соус", 20000, "porsiya", "new"),
    (0, "Mangal sabzavotlari", "Овощи на мангале", "Pomidor, qalampir, baqlajon", "Помидор, перец, баклажан", 18000, "porsiya", "veg"),
    (1, "Osh", "Плов", "Devzira guruch, mol go'shti", "Рис девзира, говядина", 40000, "porsiya", "top"),
    (1, "Qozon kabob", "Казан-кебаб", "Qo'y go'shti va kartoshka", "Баранина с картофелем", 85000, "porsiya", ""),
    (1, "Lag'mon", "Лагман", "Qo'lda cho'zilgan", "Тянутая лапша", 35000, "porsiya", "hot"),
    (1, "Sho'rva", "Шурпа", "Qo'y go'shtli", "С бараниной", 32000, "porsiya", ""),
    (1, "Manti", "Манты", "5 dona, qatiq bilan", "5 шт, с катыком", 32000, "porsiya", ""),
    (2, "Achchiq-chuchuk", "Аччик-чучук", "Pomidor, piyoz, qalampir", "Помидор, лук, перец", 14000, "porsiya", "veg"),
    (2, "Baxt Karvon salati", "Салат «Бахт Карвон»", "Oshpazning maxsus salati", "Фирменный салат шефа", 32000, "porsiya", "new"),
    (2, "Sezar", "Цезарь", "Tovuq, kruton, sous", "Курица, крутоны, соус", 32000, "porsiya", ""),
    (3, "Tandir non", "Тандырная лепёшка", "", "", 6000, "dona", ""),
    (3, "Patir", "Патыр", "", "", 8000, "dona", ""),
    (3, "Tandir somsa", "Тандырная самса", "Qo'y go'shtli", "С бараниной", 10000, "dona", ""),
    (4, "Ko'k choy", "Зелёный чай", "Choynak", "Чайник", 6000, "choynak", ""),
    (4, "Qora choy", "Чёрный чай", "Choynak, limon bilan", "Чайник, с лимоном", 7000, "choynak", ""),
    (4, "Limonad 1 l", "Лимонад 1 л", "Yalpiz, laym", "Мята, лайм", 30000, "dona", ""),
    (4, "Kompot 1 l", "Компот 1 л", "Uyda tayyorlangan", "Домашний", 20000, "dona", ""),
    (4, "Coca-Cola 1 l", "Coca-Cola 1 л", "", "", 15000, "dona", ""),
    (4, "Mineral suv", "Минеральная вода", "0,5 l", "0,5 л", 8000, "dona", ""),
    (5, "Medovik", "Медовик", "Bir bo'lak", "Один кусок", 25000, "dona", ""),
    (5, "Muzqaymoq", "Мороженое", "3 shar", "3 шарика", 18000, "porsiya", ""),
    (5, "Meva tarelkasi", "Фруктовая тарелка", "Mavsumiy mevalar", "Сезонные фрукты", 45000, "porsiya", "")]
STAFF = [("Egasi", "admin", "1234"), ("Jasur", "waiter", "1111"), ("Dilshod", "waiter", "2222"), ("Oshxona", "kitchen", "3333")]

lock = threading.RLock()
fails = {}
hits = {}


def now():
    return int(time.time())


def day(ts):
    return time.strftime("%Y-%m-%d", time.gmtime(ts + TZ))


def day_start(d):  # "2026-12-31" -> unix vaqt (Toshkent yarim tuni)
    return calendar.timegm(time.strptime(d, "%Y-%m-%d")) - TZ


def hpin(pin, salt=None):
    salt = salt or secrets.token_hex(8)
    return salt + "$" + hashlib.pbkdf2_hmac("sha256", pin.encode(), salt.encode(), 60000).hex()


def okpin(pin, stored):
    try:
        salt = stored.split("$", 1)[0]
    except Exception:
        return False
    return hmac.compare_digest(hpin(pin, salt), stored)


class Err(Exception):
    pass


class DB:
    def __init__(self, path):
        c = self.c = sqlite3.connect(path, check_same_thread=False)
        c.row_factory = sqlite3.Row
        c.executescript("""
        PRAGMA journal_mode=WAL;
        CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
        CREATE TABLE IF NOT EXISTS cats(id INTEGER PRIMARY KEY, uz TEXT, ru TEXT, station TEXT, icon TEXT, sort INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, cat_id INTEGER, uz TEXT, ru TEXT, duz TEXT, dru TEXT,
            price INTEGER, unit TEXT, tags TEXT, img TEXT DEFAULT '', available INTEGER DEFAULT 1, sort INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS staff(id INTEGER PRIMARY KEY, name TEXT, role TEXT, pin TEXT, active INTEGER DEFAULT 1);
        CREATE TABLE IF NOT EXISTS tables_(id INTEGER PRIMARY KEY, name TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
        CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, table_id INTEGER, status TEXT, opened INTEGER, closed INTEGER,
            waiter_id INTEGER, guests INTEGER DEFAULT 0, discount INTEGER DEFAULT 0, service INTEGER DEFAULT 0,
            pay TEXT DEFAULT '', subtotal INTEGER DEFAULT 0, total INTEGER DEFAULT 0, closed_by INTEGER, note TEXT DEFAULT '');
        CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, name TEXT, price INTEGER,
            qty INTEGER, station TEXT, status TEXT, source TEXT, comment TEXT DEFAULT '', created INTEGER, updated INTEGER, by_id INTEGER);
        CREATE TABLE IF NOT EXISTS calls(id INTEGER PRIMARY KEY, table_id INTEGER, kind TEXT, pay TEXT DEFAULT '', created INTEGER, done INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, staff_id INTEGER, expires INTEGER);
        CREATE INDEX IF NOT EXISTS i_items_order ON items(order_id);
        CREATE INDEX IF NOT EXISTS i_orders_status ON orders(status);
        """)
        if not self.get("settings"):
            self.set("settings", DEFAULT_SETTINGS)
            for i, (uz, ru, st, ic) in enumerate(CATS):
                c.execute("INSERT INTO cats(id,uz,ru,station,icon,sort) VALUES(?,?,?,?,?,?)", (i + 1, uz, ru, st, ic, i))
            for i, p in enumerate(PRODUCTS):
                c.execute("INSERT INTO products(cat_id,uz,ru,duz,dru,price,unit,tags,sort) VALUES(?,?,?,?,?,?,?,?,?)",
                          (p[0] + 1, p[1], p[2], p[3], p[4], p[5], p[6], p[7], i))
            for n, r, pin in STAFF:
                c.execute("INSERT INTO staff(name,role,pin) VALUES(?,?,?)", (n, r, hpin(pin)))
            for i in range(1, 16):
                c.execute("INSERT INTO tables_(name,sort) VALUES(?,?)", (str(i), i))
            c.commit()

    def get(self, k):
        r = self.c.execute("SELECT v FROM kv WHERE k=?", (k,)).fetchone()
        return json.loads(r[0]) if r else None

    def set(self, k, v):
        self.c.execute("INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)", (k, json.dumps(v, ensure_ascii=False)))
        self.c.commit()

    def rows(self, sql, *a):
        return [dict(r) for r in self.c.execute(sql, a).fetchall()]

    def one(self, sql, *a):
        r = self.c.execute(sql, a).fetchone()
        return dict(r) if r else None


# ---------- hisob-kitob ----------
def calc(items, discount, service):
    """Chek: tasdiqlangan (pending va canceled emas) taomlar yig'indisi, chegirma, xizmat haqi."""
    sub = sum(i["price"] * i["qty"] for i in items if i["status"] not in ("pending", "canceled"))
    disc = round(sub * discount / 100)
    serv = round((sub - disc) * service / 100)
    return {"subtotal": sub, "discount_sum": disc, "service_sum": serv, "total": sub - disc + serv}


def order_full(db, o):
    o = dict(o)
    o["items"] = db.rows("SELECT * FROM items WHERE order_id=? ORDER BY id", o["id"])
    o.update(calc(o["items"], o["discount"], o["service"]))
    t = db.one("SELECT name FROM tables_ WHERE id=?", o["table_id"])
    o["table"] = t["name"] if t else "?"
    w = db.one("SELECT name FROM staff WHERE id=?", o["waiter_id"]) if o["waiter_id"] else None
    o["waiter"] = w["name"] if w else ""
    return o


def open_order(db, table_id, waiter_id=None):
    o = db.one("SELECT * FROM orders WHERE table_id=? AND status='open'", table_id)
    if o:
        if waiter_id and not o["waiter_id"]:
            db.c.execute("UPDATE orders SET waiter_id=? WHERE id=?", (waiter_id, o["id"]))
        return o["id"]
    s = db.get("settings")
    cur = db.c.execute("INSERT INTO orders(table_id,status,opened,waiter_id,service) VALUES(?,?,?,?,?)",
                       (table_id, "open", now(), waiter_id, int(s.get("service") or 0)))
    return cur.lastrowid


def add_items(db, order_id, items, status, source, by_id):
    n = 0
    for it in items[:60]:
        p = db.one("SELECT p.*, c.station FROM products p JOIN cats c ON c.id=p.cat_id WHERE p.id=?", int(it.get("pid") or 0))
        q = int(it.get("qty") or 0)
        if not p or q < 1:
            continue
        if not p["available"]:
            raise Err(p["uz"] + " hozir tugagan.")
        q = min(q, 99)
        db.c.execute("INSERT INTO items(order_id,product_id,name,price,qty,station,status,source,comment,created,updated,by_id) "
                     "VALUES(?,?,?,?,?,?,?,?,?,?,?,?)", (order_id, p["id"], p["uz"], p["price"], q, p["station"], status, source,
                                                       str(it.get("comment") or "")[:120], now(), now(), by_id))
        n += 1
    if not n:
        raise Err("Taom tanlanmagan.")


def table_id(db, name):
    t = db.one("SELECT id FROM tables_ WHERE (id=? OR name=?) AND active=1", str(name), str(name))
    if not t:
        raise Err("Bunday stol yo'q.")
    return t["id"]


def tg(db, text):
    s = db.get("settings")
    if not (s.get("tg_token") and s.get("tg_chat")):
        return

    def go():
        try:
            data = urllib.parse.urlencode({"chat_id": s["tg_chat"], "text": text}).encode()
            urllib.request.urlopen("https://api.telegram.org/bot%s/sendMessage" % s["tg_token"], data, timeout=8)
        except Exception as e:
            print("Telegram xatosi:", e)
    threading.Thread(target=go, daemon=True).start()


def report(db, d1, d2):
    a, b = day_start(d1), day_start(d2) + 86400
    orders = [order_full(db, o) for o in db.rows("SELECT * FROM orders WHERE status='closed' AND closed>=? AND closed<? ORDER BY closed", a, b)]
    tot = sum(o["total"] for o in orders)
    pays, waiters, dishes, hours, days, canceled = {}, {}, {}, [0] * 24, {}, 0
    for o in orders:
        pays[o["pay"] or "naqd"] = pays.get(o["pay"] or "naqd", 0) + o["total"]
        w = waiters.setdefault(o["waiter"] or "-", {"sum": 0, "cheks": 0, "service": 0})
        w["sum"] += o["total"]; w["cheks"] += 1; w["service"] += o["service_sum"]
        hours[int(time.gmtime(o["closed"] + TZ).tm_hour)] += o["total"]
        days[day(o["closed"])] = days.get(day(o["closed"]), 0) + o["total"]
        for i in o["items"]:
            if i["status"] == "canceled":
                canceled += i["price"] * i["qty"]
                continue
            if i["status"] == "pending":
                continue
            d = dishes.setdefault(i["name"], {"qty": 0, "sum": 0})
            d["qty"] += i["qty"]; d["sum"] += i["price"] * i["qty"]
    top = sorted(({"name": k, **v} for k, v in dishes.items()), key=lambda x: -x["sum"])
    return {"total": tot, "cheks": len(orders), "avg": round(tot / len(orders)) if orders else 0,
            "guests": sum(o["guests"] or 0 for o in orders), "service": sum(o["service_sum"] for o in orders),
            "discount": sum(o["discount_sum"] for o in orders), "canceled": canceled, "pays": pays,
            "waiters": waiters, "top": top, "hours": hours, "days": days,
            "orders": [{k: o[k] for k in ("id", "table", "waiter", "opened", "closed", "pay", "subtotal", "discount_sum",
                                         "service_sum", "total", "guests")} for o in orders][-300:]}


def public_menu(db):
    s = db.get("settings")
    pub = {k: v for k, v in s.items() if k not in ("tg_token", "tg_chat")}
    return {"settings": pub, "cats": db.rows("SELECT * FROM cats ORDER BY sort,id"),
            "products": db.rows("SELECT * FROM products ORDER BY sort,id"),
            "tables": db.rows("SELECT id,name FROM tables_ WHERE active=1 ORDER BY sort,id")}


def rate(key, limit, window):
    t = now()
    arr = [x for x in hits.get(key, []) if x > t - window]
    if len(arr) >= limit:
        raise Err("Juda ko'p so'rov. Birozdan keyin urinib ko'ring.")
    arr.append(t)
    hits[key] = arr


# ---------- API ----------
def handle(db, act, d, token, ip):
    with lock:
        if act == "menu":
            return public_menu(db)
        if act == "guest_state":
            tid = table_id(db, d.get("table"))
            o = db.one("SELECT * FROM orders WHERE table_id=? AND status='open'", tid)
            calls = db.rows("SELECT kind,created FROM calls WHERE table_id=? AND done=0", tid)
            if not o:
                return {"order": None, "calls": calls}
            f = order_full(db, o)
            return {"order": {k: f[k] for k in ("id", "items", "subtotal", "discount_sum", "service_sum", "total", "service", "discount")},
                    "calls": calls}
        if act == "guest_order":
            rate("go" + ip, 8, 600)
            if not db.get("settings").get("guest_order", True):
                raise Err("Buyurtmani ofitsiantga ayting.")
            tid = table_id(db, d.get("table"))
            oid = open_order(db, tid)
            add_items(db, oid, d.get("items") or [], "pending", "guest", None)
            db.c.commit()
            tg(db, "Stol %s: mehmon buyurtma berdi" % d.get("table"))
            return True
        if act == "guest_call":
            rate("gc" + ip, 10, 600)
            tid = table_id(db, d.get("table"))
            kind = "bill" if d.get("kind") == "bill" else "waiter"
            if not db.one("SELECT id FROM calls WHERE table_id=? AND kind=? AND done=0", tid, kind):
                db.c.execute("INSERT INTO calls(table_id,kind,pay,created) VALUES(?,?,?,?)",
                             (tid, kind, d.get("pay") if d.get("pay") in PAYS else "", now()))
                db.c.commit()
            return True
        if act == "login":
            k = "l" + ip
            if len([x for x in fails.get(k, []) if x > now() - 600]) >= 8:
                raise Err("Ko'p xato urinish. 10 daqiqadan keyin urinib ko'ring.")
            pin = str(d.get("pin") or "")
            for s in db.rows("SELECT * FROM staff WHERE active=1"):
                if okpin(pin, s["pin"]):
                    tok = secrets.token_hex(20)
                    db.c.execute("INSERT INTO sessions VALUES(?,?,?)", (tok, s["id"], now() + 16 * 3600))
                    db.c.execute("DELETE FROM sessions WHERE expires<?", (now(),))
                    db.c.commit()
                    return {"token": tok, "staff": {"id": s["id"], "name": s["name"], "role": s["role"]}}
            fails.setdefault(k, []).append(now())
            raise Err("PIN kod noto'g'ri.")

        ses = db.one("SELECT s.* FROM sessions x JOIN staff s ON s.id=x.staff_id WHERE x.token=? AND x.expires>? AND s.active=1", token, now())
        if not ses:
            raise Err("AUTH")
        me, role = ses["id"], ses["role"]

        def need(*roles):
            if role != "admin" and role not in roles:
                raise Err("Bu amal uchun ruxsat yo'q.")

        if act == "logout":
            db.c.execute("DELETE FROM sessions WHERE token=?", (token,)); db.c.commit(); return True
        if act == "state":
            orders = [order_full(db, o) for o in db.rows("SELECT * FROM orders WHERE status='open' ORDER BY opened")]
            calls = db.rows("SELECT c.*, t.name AS table_name FROM calls c JOIN tables_ t ON t.id=c.table_id WHERE c.done=0 ORDER BY c.created")
            return {"orders": orders, "calls": calls, "now": now(), "me": {"id": me, "name": ses["name"], "role": role}}
        if act == "waiter_add":
            need("waiter")
            tid = table_id(db, d.get("table_id"))
            oid = open_order(db, tid, me)
            add_items(db, oid, d.get("items") or [], "new", "waiter", me)
            db.c.commit(); return True
        if act == "confirm":
            need("waiter")
            o = db.one("SELECT * FROM orders WHERE id=? AND status='open'", int(d.get("order_id") or 0))
            if not o:
                raise Err("Chek topilmadi.")
            db.c.execute("UPDATE items SET status='new', updated=?, by_id=? WHERE order_id=? AND status='pending'", (now(), me, o["id"]))
            if not o["waiter_id"]:
                db.c.execute("UPDATE orders SET waiter_id=? WHERE id=?", (me, o["id"]))
            db.c.commit(); return True
        if act == "item_status":
            it = db.one("SELECT i.* FROM items i JOIN orders o ON o.id=i.order_id WHERE i.id=? AND o.status='open'", int(d.get("id") or 0))
            st = d.get("status")
            if not it or st not in ITEM_FLOW:
                raise Err("Taom topilmadi.")
            if st in ("cooking", "ready"):
                need("kitchen", "waiter")
            elif st == "canceled" and it["status"] in ("cooking", "ready", "served"):
                need()  # tayyorlanayotgan taomni faqat egasi bekor qiladi
            else:
                need("waiter")
            db.c.execute("UPDATE items SET status=?, updated=?, by_id=? WHERE id=?", (st, now(), me, it["id"]))
            db.c.commit(); return True
        if act == "item_qty":
            need("waiter")
            it = db.one("SELECT i.* FROM items i JOIN orders o ON o.id=i.order_id WHERE i.id=? AND o.status='open'", int(d.get("id") or 0))
            if not it or it["status"] not in ("pending", "new"):
                raise Err("Tayyorlanayotgan taomni o'zgartirib bo'lmaydi.")
            q = max(1, min(99, int(d.get("qty") or 1)))
            db.c.execute("UPDATE items SET qty=?, updated=? WHERE id=?", (q, now(), it["id"])); db.c.commit(); return True
        if act == "call_done":
            need("waiter")
            db.c.execute("UPDATE calls SET done=? WHERE id=?", (now(), int(d.get("id") or 0))); db.c.commit(); return True
        if act == "order_set":
            need("waiter")
            o = db.one("SELECT * FROM orders WHERE id=? AND status='open'", int(d.get("order_id") or 0))
            if not o:
                raise Err("Chek topilmadi.")
            if "guests" in d:
                db.c.execute("UPDATE orders SET guests=? WHERE id=?", (max(0, min(99, int(d["guests"] or 0))), o["id"]))
            if "discount" in d:
                disc = max(0, min(100, int(d["discount"] or 0)))
                if role != "admin" and disc > int(db.get("settings").get("max_discount") or 0):
                    raise Err("Bunday chegirmani faqat egasi qila oladi.")
                db.c.execute("UPDATE orders SET discount=? WHERE id=?", (disc, o["id"]))
            if "service" in d:
                need()
                db.c.execute("UPDATE orders SET service=? WHERE id=?", (max(0, min(30, int(d["service"] or 0))), o["id"]))
            if "note" in d:
                db.c.execute("UPDATE orders SET note=? WHERE id=?", (str(d["note"])[:200], o["id"]))
            if "table_id" in d:
                nt = table_id(db, d["table_id"])
                if db.one("SELECT id FROM orders WHERE table_id=? AND status='open' AND id<>?", nt, o["id"]):
                    raise Err("Bu stol band.")
                db.c.execute("UPDATE orders SET table_id=? WHERE id=?", (nt, o["id"]))
                db.c.execute("UPDATE calls SET table_id=? WHERE table_id=? AND done=0", (nt, o["table_id"]))
            db.c.commit(); return True
        if act == "close":
            need("waiter")
            o = db.one("SELECT * FROM orders WHERE id=? AND status='open'", int(d.get("order_id") or 0))
            if not o:
                raise Err("Chek topilmadi.")
            f = order_full(db, o)
            if any(i["status"] == "pending" for i in f["items"]):
                raise Err("Avval mehmon buyurtmasini tasdiqlang yoki bekor qiling.")
            if f["total"] <= 0:
                db.c.execute("UPDATE orders SET status='canceled', closed=?, closed_by=? WHERE id=?", (now(), me, o["id"]))
            else:
                pay = d.get("pay") if d.get("pay") in PAYS else "naqd"
                db.c.execute("UPDATE orders SET status='closed', closed=?, closed_by=?, pay=?, subtotal=?, total=? WHERE id=?",
                             (now(), me, pay, f["subtotal"], f["total"], o["id"]))
            db.c.execute("UPDATE calls SET done=? WHERE table_id=? AND done=0", (now(), o["table_id"]))
            db.c.commit()
            tg(db, "Stol %s yopildi: %s so'm (%s)" % (f["table"], "{:,}".format(f["total"]).replace(",", " "), d.get("pay") or "naqd"))
            return order_full(db, db.one("SELECT * FROM orders WHERE id=?", o["id"]))
        if act == "order_get":
            need("waiter")
            o = db.one("SELECT * FROM orders WHERE id=?", int(d.get("id") or 0))
            if not o:
                raise Err("Chek topilmadi.")
            return order_full(db, o)

        # --- faqat egasi ---
        need()
        if act == "report":
            d1 = d.get("from") or day(now()); d2 = d.get("to") or d1
            if not (re.match(r"^\d{4}-\d\d-\d\d$", d1) and re.match(r"^\d{4}-\d\d-\d\d$", d2)):
                raise Err("Sana noto'g'ri.")
            return report(db, d1, d2)
        if act == "admin_data":
            return {**public_menu(db), "settings": db.get("settings"),
                    "staff": db.rows("SELECT id,name,role,active FROM staff ORDER BY id"),
                    "all_tables": db.rows("SELECT * FROM tables_ ORDER BY sort,id")}
        if act == "save_settings":
            s = db.get("settings")
            for k in DEFAULT_SETTINGS:
                if k in d:
                    v = d[k]
                    if k in ("service", "max_discount"):
                        v = max(0, min(50, int(v or 0)))
                    elif k == "guest_order":
                        v = bool(v)
                    else:
                        v = str(v)[:300]
                    s[k] = v
            db.set("settings", s); return True
        if act == "save_cat":
            st = d.get("station") if d.get("station") in STATIONS else "oshxona"
            vals = (str(d.get("uz") or "")[:60], str(d.get("ru") or "")[:60], st, str(d.get("icon") or "qozon")[:20], int(d.get("sort") or 0))
            if not vals[0]:
                raise Err("Nomini yozing.")
            if d.get("id"):
                db.c.execute("UPDATE cats SET uz=?,ru=?,station=?,icon=?,sort=? WHERE id=?", vals + (int(d["id"]),))
            else:
                db.c.execute("INSERT INTO cats(uz,ru,station,icon,sort) VALUES(?,?,?,?,?)", vals)
            db.c.commit(); return True
        if act == "del_cat":
            if db.one("SELECT id FROM products WHERE cat_id=?", int(d.get("id") or 0)):
                raise Err("Avval bo'limdagi taomlarni o'chiring yoki ko'chiring.")
            db.c.execute("DELETE FROM cats WHERE id=?", (int(d.get("id") or 0),)); db.c.commit(); return True
        if act == "save_product":
            price = int(d.get("price") or 0)
            if not str(d.get("uz") or "").strip() or price <= 0:
                raise Err("Nomi va narxini yozing.")
            if not db.one("SELECT id FROM cats WHERE id=?", int(d.get("cat_id") or 0)):
                raise Err("Bo'limni tanlang.")
            img = str(d.get("img") or "")
            if img.startswith("data:image/"):
                m = re.match(r"^data:image/(jpeg|png|webp);base64,(.+)$", img)
                if not m:
                    raise Err("Rasm JPG, PNG yoki WEBP bo'lsin.")
                raw = base64.b64decode(m.group(2))
                if len(raw) > 2 * 1024 * 1024:
                    raise Err("Rasm 2 MB dan kichik bo'lsin.")
                os.makedirs(UPLOADS, exist_ok=True)
                fn = secrets.token_hex(8) + "." + {"jpeg": "jpg", "png": "png", "webp": "webp"}[m.group(1)]
                with open(os.path.join(UPLOADS, fn), "wb") as f:
                    f.write(raw)
                img = "/uploads/" + fn
            elif img and not re.match(r"^/uploads/[0-9a-f]{16}\.(jpg|png|webp)$", img):
                img = ""
            vals = (int(d["cat_id"]), str(d.get("uz"))[:80], str(d.get("ru") or "")[:80], str(d.get("duz") or "")[:160],
                    str(d.get("dru") or "")[:160], price, str(d.get("unit") or "porsiya")[:20], str(d.get("tags") or "")[:40],
                    img, 1 if d.get("available", True) else 0, int(d.get("sort") or 0))
            if d.get("id"):
                db.c.execute("UPDATE products SET cat_id=?,uz=?,ru=?,duz=?,dru=?,price=?,unit=?,tags=?,img=?,available=?,sort=? WHERE id=?",
                             vals + (int(d["id"]),))
            else:
                db.c.execute("INSERT INTO products(cat_id,uz,ru,duz,dru,price,unit,tags,img,available,sort) VALUES(?,?,?,?,?,?,?,?,?,?,?)", vals)
            db.c.commit(); return True
        if act == "toggle_product":
            db.c.execute("UPDATE products SET available=1-available WHERE id=?", (int(d.get("id") or 0),)); db.c.commit(); return True
        if act == "del_product":
            db.c.execute("DELETE FROM products WHERE id=?", (int(d.get("id") or 0),)); db.c.commit(); return True
        if act == "save_staff":
            name = str(d.get("name") or "").strip()[:40]
            r = d.get("role") if d.get("role") in ("admin", "waiter", "kitchen") else "waiter"
            pin = str(d.get("pin") or "")
            if not name:
                raise Err("Ismini yozing.")
            if pin and not re.match(r"^\d{4,8}$", pin):
                raise Err("PIN 4-8 ta raqam bo'lsin.")
            if pin and any(okpin(pin, s["pin"]) for s in db.rows("SELECT id,pin FROM staff") if s["id"] != int(d.get("id") or 0)):
                raise Err("Bu PIN boshqa xodimda bor. Boshqasini tanlang.")
            if d.get("id"):
                sid = int(d["id"])
                if sid == me and (r != "admin" or not d.get("active", True)):
                    raise Err("O'zingizni egasilikdan chiqara olmaysiz.")
                db.c.execute("UPDATE staff SET name=?, role=?, active=? WHERE id=?", (name, r, 1 if d.get("active", True) else 0, sid))
                if pin:
                    db.c.execute("UPDATE staff SET pin=? WHERE id=?", (hpin(pin), sid))
                    db.c.execute("DELETE FROM sessions WHERE staff_id=? AND token<>?", (sid, token))
            else:
                if not pin:
                    raise Err("Yangi xodimga PIN kod bering.")
                db.c.execute("INSERT INTO staff(name,role,pin) VALUES(?,?,?)", (name, r, hpin(pin)))
            db.c.commit(); return True
        if act == "save_tables":
            names = [str(x).strip()[:20] for x in (d.get("names") or []) if str(x).strip()][:200]
            if not names:
                raise Err("Kamida bitta stol bo'lsin.")
            if len(set(names)) != len(names):
                raise Err("Stol nomlari takrorlanmasin.")
            old = {t["name"]: t["id"] for t in db.rows("SELECT * FROM tables_")}
            busy = {r["name"] for r in db.rows("SELECT t.name FROM orders o JOIN tables_ t ON t.id=o.table_id WHERE o.status='open'")}
            if busy - set(names):
                raise Err("Band stolni o'chirib bo'lmaydi: " + ", ".join(sorted(busy - set(names))))
            db.c.execute("UPDATE tables_ SET active=0")
            for i, n in enumerate(names):
                if n in old:
                    db.c.execute("UPDATE tables_ SET active=1, sort=? WHERE id=?", (i, old[n]))
                else:
                    db.c.execute("INSERT INTO tables_(name,sort) VALUES(?,?)", (n, i))
            db.c.commit(); return True
        if act == "export_csv":
            r = report(db, d.get("from") or day(now()), d.get("to") or d.get("from") or day(now()))
            lines = ["Chek;Stol;Ofitsiant;Ochildi;Yopildi;To'lov;Taomlar;Chegirma;Xizmat;Jami"]
            for o in r["orders"]:
                f = lambda t: time.strftime("%Y-%m-%d %H:%M", time.gmtime(t + TZ)) if t else ""
                lines.append(";".join(str(x) for x in (o["id"], o["table"], o["waiter"], f(o["opened"]), f(o["closed"]), o["pay"],
                                                       o["subtotal"], o["discount_sum"], o["service_sum"], o["total"])))
            return "\ufeff" + "\n".join(lines)
    raise Err("Noma'lum amal.")


class H(BaseHTTPRequestHandler):
    db = None

    def log_message(self, *a):
        pass

    def ip(self):
        return self.headers.get("X-Real-IP") or self.client_address[0]

    def send(self, code, body, ctype="application/json; charset=utf-8", cache="no-store"):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", cache)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        p = urllib.parse.urlparse(self.path).path.rstrip("/") or "/"
        if p in ("/", "/ofitsiant", "/oshxona", "/admin", "/index.html"):
            with open(INDEX, "rb") as f:
                return self.send(200, f.read(), "text/html; charset=utf-8", "no-cache")
        if p in ("/qrcode.js", "/app.js"):
            with open(os.path.join(BASE, p[1:]), "rb") as f:
                return self.send(200, f.read(), "application/javascript; charset=utf-8", "no-cache")
        m = re.match(r"^/uploads/([0-9a-f]{16}\.(jpg|png|webp))$", p)
        if m and os.path.exists(os.path.join(UPLOADS, m.group(1))):
            with open(os.path.join(UPLOADS, m.group(1)), "rb") as f:
                return self.send(200, f.read(), {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}[m.group(2)], "public, max-age=31536000")
        self.send(404, "Topilmadi".encode(), "text/plain; charset=utf-8")

    def do_POST(self):
        if urllib.parse.urlparse(self.path).path != "/api":
            return self.send(404, b"{}")
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            return self.send(413, json.dumps({"ok": False, "error": "Juda katta so'rov."}).encode())
        try:
            q = json.loads(self.rfile.read(n) or b"{}")
            out = {"ok": True, "result": handle(self.db, str(q.get("action") or ""), q.get("data") or {}, str(q.get("token") or ""), self.ip())}
        except Err as e:
            out = {"ok": False, "error": str(e)}
        except Exception as e:
            print("Xato:", repr(e))
            out = {"ok": False, "error": "Serverda xato. Qayta urinib ko'ring."}
        self.send(200, json.dumps(out, ensure_ascii=False).encode())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8080)
    ap.add_argument("--db", default=os.path.join(BASE, "restoran.db"))
    a = ap.parse_args()
    H.db = DB(a.db)
    print("Ishlayapti: http://localhost:%d/  (ofitsiant: /ofitsiant, oshxona: /oshxona, egasi: /admin)" % a.port)
    try:
        ThreadingHTTPServer(("0.0.0.0", a.port), H).serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
