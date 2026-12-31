# -*- coding: utf-8 -*-
"""
Baxt Karvon restorani: QR menyu, ofitsiant, oshxona va egasi paneli. Server.

Faqat Python (3.8+) kerak, hech narsa o'rnatilmaydi.
Ishga tushirish:   python3 server.py            (port 8080)
Boshqa port:       python3 server.py --port 8090

Mehmon menyusi:  faqat stoldagi QR kod orqali ochiladi (Egasi paneli > Stollar va QR)
Ofitsiant:       http://SERVER/ofitsiant
Oshxona/mangal:  http://SERVER/oshxona
Egasi paneli:    http://SERVER/admin
Birinchi loginlar (login / parol): egasi / 1234, jasur / 1111, dilshod / 2222, oshpaz / 3333, mangalchi / 4444.
Darhol Egasi paneli > Ishchilar bo'limida parollarni o'zgartiring.
"""
import argparse, base64, calendar, hashlib, hmac, json, os, re, secrets, sqlite3, threading, time, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TZ = 5 * 3600                      # O‘zbekiston vaqti (Samarqand)
BASE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(BASE, "index.html")
UPLOADS = os.path.join(BASE, "uploads")
MAX_BODY = 3 * 1024 * 1024
STATIONS = ("mangal", "oshxona", "bar")
ITEM_FLOW = ("pending", "new", "cooking", "ready", "served", "canceled")
PAYS = ("naqd", "karta", "click", "payme")

DEFAULT_SETTINGS = {
    "name": "Baxt Karvon", "about_uz": "Shashlik, milliy taomlar va issiq choy", "about_ru": "Шашлык, национальная кухня и горячий чай",
    "phone": "+998 90 000 00 00", "address": "Samarqand", "open_from": "10:00", "open_to": "23:30",
    "service": 10, "max_discount": 10, "wifi": "", "tg_token": "", "tg_chat": "", "guest_order": True,
    "logo": "", "cover": "https://images.unsplash.com/photo-1621790404813-df280c2de418", "accent": "#c2502e", "theme": "auto",
    "bonus_on": True, "bonus_pct": 3, "booking_on": True, "review_on": True, "tg_daily": False, "tg_daily_time": "23:30",
}
# namunaviy ombor: (nomi, birlik, qoldiq, eng kam, narxi so'm, [(taom, sarf)])
STOCK = [
    ("Mol go'shti", "kg", 25, 5, 110000, [("Mol go'shti shashlik", 0.12), ("Osh", 0.12), ("Lag'mon", 0.08), ("Manti", 0.1)]),
    ("Qo'y go'shti", "kg", 18, 4, 120000, [("Qo'y go'shti shashlik", 0.12), ("Qozon kabob", 0.35), ("Sho'rva", 0.15), ("Tandir somsa", 0.04)]),
    ("Qiyma", "kg", 8, 2, 100000, [("Lyulya kabob", 0.1)]),
    ("Guruch (devzira)", "kg", 30, 8, 28000, [("Osh", 0.15)]),
    ("Un", "kg", 40, 10, 7000, [("Tandir non", 0.25), ("Patir", 0.3), ("Lag'mon", 0.15), ("Manti", 0.12), ("Tandir somsa", 0.08)]),
    ("Piyoz", "kg", 20, 5, 5000, [("Mol go'shti shashlik", 0.03), ("Qo'y go'shti shashlik", 0.03), ("Osh", 0.05), ("Achchiq-chuchuk", 0.08)]),
    ("Pomidor", "kg", 12, 3, 15000, [("Achchiq-chuchuk", 0.15), ("Mangal sabzavotlari", 0.1)]),
    ("Choy (quruq)", "kg", 3, 0.5, 90000, [("Ko'k choy", 0.01), ("Qora choy", 0.01)]),
    ("Coca-Cola 1 l", "dona", 24, 6, 9000, [("Coca-Cola 1 l", 1)]),
    ("Mineral suv 0,5 l", "dona", 30, 6, 3000, [("Mineral suv", 1)]),
]
EXP_CATS = ("Mahsulot", "Ish haqi", "Ijara", "Kommunal", "Gaz", "Ta'mir", "Reklama", "Boshqa")
EN = {"Shashliklar": "Grill & kebabs", "Milliy taomlar": "Uzbek dishes", "Salatlar": "Salads", "Non va somsa": "Bread & samsa", "Ichimliklar": "Drinks", "Shirinliklar": "Desserts", "Mol go'shti shashlik": ["Beef shashlik", "Tender beef with onions"], "Qo'y go'shti shashlik": ["Lamb shashlik", "Young lamb"], "Lyulya kabob": ["Lula kebab", "Minced meat with spices"], "Jigar shashlik": ["Liver shashlik", "With lamb fat"], "Tovuq qanoti": ["Chicken wings", "Grilled, house sauce"], "Mangal sabzavotlari": ["Grilled vegetables", "Tomato, pepper, eggplant"], "Osh": ["Plov", "Devzira rice with beef"], "Qozon kabob": ["Kazan kebab", "Lamb with potatoes"], "Lag'mon": ["Lagman", "Hand-pulled noodles"], "Sho'rva": ["Shurpa", "Lamb soup"], "Manti": ["Manti", "5 pcs, with yogurt"], "Achchiq-chuchuk": ["Achichuk salad", "Tomato, onion, pepper"], "Baxt Karvon salati": ["Baxt Karvon salad", "Chef's special salad"], "Sezar": ["Caesar salad", "Chicken, croutons, sauce"], "Tandir non": ["Tandoor bread", ""], "Patir": ["Patir bread", ""], "Tandir somsa": ["Tandoor samsa", "With lamb"], "Ko'k choy": ["Green tea", "Teapot"], "Qora choy": ["Black tea", "Teapot, with lemon"], "Limonad 1 l": ["Lemonade 1 l", "Mint, lime"], "Kompot 1 l": ["Compote 1 l", "Homemade"], "Coca-Cola 1 l": ["Coca-Cola 1 l", ""], "Mineral suv": ["Mineral water", "0.5 l"], "Medovik": ["Honey cake", "One slice"], "Muzqaymoq": ["Ice cream", "3 scoops"], "Meva tarelkasi": ["Fruit plate", "Seasonal fruits"]}  # inglizcha nomlar
ACCENTS = ("#c2502e", "#b8860b", "#2e7d5b", "#2f6db5", "#8e3b8e", "#1f1f1f")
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
PHOTOS = {  "Mol go'shti shashlik": "photo-1603360946369-dc9bb6258143",  "Qo'y go'shti shashlik": "photo-1747253255646-3bffa4565a7a",  "Lyulya kabob": "photo-1594266063697-304befca9629",  "Jigar shashlik": "photo-1520252729650-ddced2015543",  "Tovuq qanoti": "photo-1727280376746-b89107a5b0df",  "Mangal sabzavotlari": "photo-1555939594-58d7cb561ad1",  "Osh": "photo-1785571903568-f53fcff99181",  "Qozon kabob": "photo-1797869385535-f44ff4c2f243",  "Lag'mon": "photo-1731460202531-bf8389d565f7",  "Sho'rva": "photo-1702096393822-4da65b6a65c1",  "Manti": "photo-1563245372-f21724e3856d",  "Achchiq-chuchuk": "photo-1592417817098-8fd3d9eb14a5",  "Baxt Karvon salati": "photo-1546793665-c74683f339c1",  "Sezar": "photo-1550304943-4f24f54ddde9",  "Tandir non": "photo-1640625314547-aee9a7696589",  "Patir": "photo-1743414256055-05993b349771",  "Tandir somsa": "photo-1601050690597-df0568f70950",  "Ko'k choy": "photo-1564890369478-c89ca6d9cde9",  "Qora choy": "photo-1543668722-97d99b5825c5",  "Limonad 1 l": "photo-1621263764928-df1444c5e859",  "Kompot 1 l": "photo-1598215439218-f79b46925d3d",  "Coca-Cola 1 l": "photo-1622708862830-a026e3ef60bd",  "Mineral suv": "photo-1523362628745-0c100150b504",  "Medovik": "photo-1624000961428-eeece184988b",  "Muzqaymoq": "photo-1570197788417-0e82375c9371",  "Meva tarelkasi": "photo-1523033904333-243d0283acae" }  # Unsplash litsenziyasi: bepul, tijoratda ham ishlatsa bo'ladi. Haqiqiy taom rasmlari bilan almashtiring.
PHOTO_BASE = "https://images.unsplash.com/"
COVERS = ["photo-1621790404813-df280c2de418", "photo-1414235077428-338989a2e8c0", "photo-1555939594-58d7cb561ad1", "photo-1793648127020-cd123f31f757"]
STAFF = [  # (ism, vazifa, login, parol, stansiyalar)
    ("Egasi", "admin", "egasi", "1234", ""), ("Jasur", "waiter", "jasur", "1111", ""), ("Dilshod", "waiter", "dilshod", "2222", ""),
    ("Oshpaz", "kitchen", "oshpaz", "3333", "oshxona,bar"), ("Mangalchi", "kitchen", "mangalchi", "4444", "mangal")]
ROLES = ("admin", "waiter", "kitchen")
LOGIN_RE = re.compile(r"^[a-z0-9_.]{3,20}$")

lock = threading.RLock()
fails = {}
hits = {}


def now():
    return int(time.time())


def day(ts):
    return time.strftime("%Y-%m-%d", time.gmtime(ts + TZ))


def day_start(d):  # "2026-12-31" -> unix vaqt (O‘zbekiston vaqti bilan yarim tun)
    return calendar.timegm(time.strptime(d, "%Y-%m-%d")) - TZ


def new_code():  # stol QR kodi uchun tasodifiy kalit: uni bilmagan odam menyuga kira olmaydi
    return secrets.token_urlsafe(8)[:10]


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
        c.execute("CREATE TABLE IF NOT EXISTS log(id INTEGER PRIMARY KEY, ts INTEGER, staff_id INTEGER, act TEXT, order_id INTEGER, detail TEXT)")
        c.executescript("""
        CREATE TABLE IF NOT EXISTS stock(id INTEGER PRIMARY KEY, name TEXT, unit TEXT, qty REAL DEFAULT 0, min_qty REAL DEFAULT 0, cost INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
        CREATE TABLE IF NOT EXISTS recipe(product_id INTEGER, stock_id INTEGER, amount REAL, PRIMARY KEY(product_id, stock_id));
        CREATE TABLE IF NOT EXISTS stock_log(id INTEGER PRIMARY KEY, ts INTEGER, stock_id INTEGER, delta REAL, reason TEXT, staff_id INTEGER, order_id INTEGER);
        CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY, name TEXT, phone TEXT, day TEXT, time TEXT, guests INTEGER, table_id INTEGER,
            note TEXT DEFAULT '', status TEXT DEFAULT 'new', created INTEGER, by_id INTEGER);
        CREATE TABLE IF NOT EXISTS expenses(id INTEGER PRIMARY KEY, day TEXT, cat TEXT, amount INTEGER, note TEXT DEFAULT '', staff_id INTEGER, created INTEGER);
        CREATE TABLE IF NOT EXISTS customers(id INTEGER PRIMARY KEY, phone TEXT UNIQUE, name TEXT DEFAULT '', points INTEGER DEFAULT 0,
            visits INTEGER DEFAULT 0, spent INTEGER DEFAULT 0, created INTEGER, last INTEGER);
        CREATE TABLE IF NOT EXISTS shifts(id INTEGER PRIMARY KEY, staff_id INTEGER, start INTEGER, end INTEGER);
        CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY, order_id INTEGER, table_id INTEGER, waiter_id INTEGER, food INTEGER, service INTEGER, text TEXT DEFAULT '', created INTEGER);
        CREATE INDEX IF NOT EXISTS i_book_day ON bookings(day);
        CREATE INDEX IF NOT EXISTS i_exp_day ON expenses(day);
        """)
        ocols = {r[1] for r in c.execute("PRAGMA table_info(orders)")}
        for col in ("tip", "customer_id", "points_used", "points_earned"):
            if col not in ocols:
                c.execute("ALTER TABLE orders ADD COLUMN %s INTEGER DEFAULT 0" % col)
        c.execute("CREATE INDEX IF NOT EXISTS i_log_ts ON log(ts)")
        cols = {r[1] for r in c.execute("PRAGMA table_info(staff)")}
        for col, ddl in (("login", "TEXT"), ("stations", "TEXT DEFAULT ''"), ("phone", "TEXT DEFAULT ''"), ("created", "INTEGER DEFAULT 0"), ("last_seen", "INTEGER DEFAULT 0")):
            if col not in cols:
                c.execute("ALTER TABLE staff ADD COLUMN %s %s" % (col, ddl))
        pcols = {r[1] for r in c.execute("PRAGMA table_info(products)")}
        for col in ("en", "den"):
            if col not in pcols:
                c.execute("ALTER TABLE products ADD COLUMN %s TEXT DEFAULT ''" % col)
        if "en" not in {r[1] for r in c.execute("PRAGMA table_info(cats)")}:
            c.execute("ALTER TABLE cats ADD COLUMN en TEXT DEFAULT ''")
        if "code" not in {r[1] for r in c.execute("PRAGMA table_info(tables_)")}:
            c.execute("ALTER TABLE tables_ ADD COLUMN code TEXT")
        icols = {r[1] for r in c.execute("PRAGMA table_info(items)")}
        for col in ("cook_by", "cook_at", "ready_by", "ready_at", "served_by", "served_at"):
            if col not in icols:
                c.execute("ALTER TABLE items ADD COLUMN %s INTEGER" % col)
        # eski bazada login yo'q bo'lsa: ismdan login yasaladi, eski PIN parol bo'lib qoladi
        used = set()
        for r in c.execute("SELECT id,name,login FROM staff").fetchall():
            if r[2]:
                used.add(r[2]); continue
            base = re.sub(r"[^a-z0-9]", "", r[1].lower().replace("'", "")) or "xodim"
            base = (base + "xodim")[:20] if len(base) < 3 else base[:16]
            lg, n = base, 1
            while lg in used:
                n += 1; lg = base + str(n)
            used.add(lg)
            c.execute("UPDATE staff SET login=? WHERE id=?", (lg, r[0]))
        c.execute("CREATE UNIQUE INDEX IF NOT EXISTS i_staff_login ON staff(login)")
        c.commit()
        if not self.get("settings"):
            self.set("settings", DEFAULT_SETTINGS)
            for i, (uz, ru, st, ic) in enumerate(CATS):
                c.execute("INSERT INTO cats(id,uz,ru,station,icon,sort) VALUES(?,?,?,?,?,?)", (i + 1, uz, ru, st, ic, i))
            for i, p in enumerate(PRODUCTS):
                c.execute("INSERT INTO products(cat_id,uz,ru,duz,dru,price,unit,tags,img,sort) VALUES(?,?,?,?,?,?,?,?,?,?)",
                          (p[0] + 1, p[1], p[2], p[3], p[4], p[5], p[6], p[7], PHOTO_BASE + PHOTOS[p[1]] if p[1] in PHOTOS else "", i))
            for n, r, lg, pw, st in STAFF:
                c.execute("INSERT INTO staff(name,role,pin,login,stations,created) VALUES(?,?,?,?,?,?)", (n, r, hpin(pw), lg, st, now()))
            for i in range(1, 16):
                c.execute("INSERT INTO tables_(name,sort,code) VALUES(?,?,?)", (str(i), i, new_code()))
            c.commit()
        # eski bazaga: yangi sozlamalar va rasmsiz namunaviy taomlarga rasm
        st = self.get("settings")
        if any(k not in st for k in DEFAULT_SETTINGS):
            self.set("settings", {**DEFAULT_SETTINGS, **st})
        for r in c.execute("SELECT id FROM tables_ WHERE code IS NULL OR code=''").fetchall():
            c.execute("UPDATE tables_ SET code=? WHERE id=?", (new_code(), r[0]))
        if not self.get("en_v1"):
            for k, v in EN.items():
                if isinstance(v, str):
                    c.execute("UPDATE cats SET en=? WHERE uz=? AND (en IS NULL OR en='')", (v, k))
                else:
                    c.execute("UPDATE products SET en=?, den=? WHERE uz=? AND (en IS NULL OR en='')", (v[0], v[1], k))
            if st.get("address") == "Toshkent":
                self.set("settings", {**self.get("settings"), "address": "Samarqand"})
            self.set("en_v1", True)
        c.commit()
        if not self.get("stock_v1"):
            if not c.execute("SELECT COUNT(*) FROM stock").fetchone()[0]:
                for nm, un, q, mn, cost, rec in STOCK:
                    sid = c.execute("INSERT INTO stock(name,unit,qty,min_qty,cost) VALUES(?,?,?,?,?)", (nm, un, q, mn, cost)).lastrowid
                    for pn, am in rec:
                        r = c.execute("SELECT id FROM products WHERE uz=?", (pn,)).fetchone()
                        if r:
                            c.execute("INSERT OR REPLACE INTO recipe VALUES(?,?,?)", (r[0], sid, am))
            self.set("stock_v1", True)
        if not self.get("photos_v1"):
            for nm, pid in PHOTOS.items():
                c.execute("UPDATE products SET img=? WHERE uz=? AND (img IS NULL OR img='')", (PHOTO_BASE + pid, nm))
            self.set("photos_v1", True)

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
def calc(items, discount, service, points=0):
    """Chek: tasdiqlangan (pending va canceled emas) taomlar yig'indisi, chegirma, xizmat haqi, bonus ball bilan to'langan qism."""
    sub = sum(i["price"] * i["qty"] for i in items if i["status"] not in ("pending", "canceled"))
    disc = round(sub * discount / 100)
    serv = round((sub - disc) * service / 100)
    pts = max(0, min(int(points or 0), sub - disc + serv))
    return {"subtotal": sub, "discount_sum": disc, "service_sum": serv, "points_sum": pts, "total": sub - disc + serv - pts}


def order_full(db, o):
    o = dict(o)
    o["items"] = db.rows("SELECT * FROM items WHERE order_id=? ORDER BY id", o["id"])
    o.update(calc(o["items"], o["discount"], o["service"], o.get("points_used") or 0))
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


IMG_URL = re.compile(r"^https://[A-Za-z0-9.-]+\.[A-Za-z]{2,}/[^\s\"'<>]{1,400}$")


def save_img(img, maxmb=2):
    """data:image -> /uploads/xxx.jpg; tayyor https rasm havolasi yoki /uploads yo'li shundayligicha; boshqasi bo'sh."""
    img = str(img or "")
    if img.startswith("data:image/"):
        m = re.match(r"^data:image/(jpeg|png|webp);base64,(.+)$", img)
        if not m:
            raise Err("Rasm JPG, PNG yoki WEBP bo'lsin.")
        raw = base64.b64decode(m.group(2))
        if len(raw) > maxmb * 1024 * 1024:
            raise Err("Rasm %d MB dan kichik bo'lsin." % maxmb)
        os.makedirs(UPLOADS, exist_ok=True)
        fn = secrets.token_hex(8) + "." + {"jpeg": "jpg", "png": "png", "webp": "webp"}[m.group(1)]
        with open(os.path.join(UPLOADS, fn), "wb") as f:
            f.write(raw)
        return "/uploads/" + fn
    if re.match(r"^/uploads/[0-9a-f]{16}\.(jpg|png|webp)$", img) or IMG_URL.match(img):
        return img
    return ""


def table_by_code(db, code):
    code = str(code or "")
    t = db.one("SELECT id,name FROM tables_ WHERE code=? AND active=1", code) if re.match(r"^[A-Za-z0-9_-]{6,20}$", code) else None
    if not t:
        raise Err("Stoldagi QR kodni qayta skanerlang.")
    return t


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


def money(v):
    return "{:,}".format(int(v or 0)).replace(",", " ")


def phone_of(v):
    """Telefon raqami: faqat raqamlar, oxirgi 9 tasi (masalan 901234567)."""
    d = re.sub(r"\D", "", str(v or ""))
    return d[-9:] if len(d) >= 9 else ""


def chk_day(v, name="Sana"):
    v = str(v or "")
    if not re.match(r"^\d{4}-\d\d-\d\d$", v):
        raise Err(name + " noto'g'ri.")
    return v


def stock_take(db, order_id, staff_id):
    """Chek yopilganda sotilgan taomlar uchun mahsulot ombordan ayiriladi. Kam qolganlar ro'yxati qaytadi."""
    use = {}
    for i in db.rows("SELECT product_id, qty FROM items WHERE order_id=? AND status NOT IN ('pending','canceled')", order_id):
        for r in db.rows("SELECT stock_id, amount FROM recipe WHERE product_id=?", i["product_id"]):
            use[r["stock_id"]] = use.get(r["stock_id"], 0) + r["amount"] * i["qty"]
    low = []
    for sid, am in use.items():
        st = db.one("SELECT * FROM stock WHERE id=?", sid)
        if not st:
            continue
        db.c.execute("UPDATE stock SET qty=qty-? WHERE id=?", (am, sid))
        db.c.execute("INSERT INTO stock_log(ts,stock_id,delta,reason,staff_id,order_id) VALUES(?,?,?,?,?,?)", (now(), sid, -am, "sotuv", staff_id, order_id))
        if st["qty"] - am <= st["min_qty"] < st["qty"]:
            low.append("%s: %s %s qoldi" % (st["name"], round(st["qty"] - am, 2), st["unit"]))
    return low


def daily_text(db, d1):
    r = report(db, d1, d1)
    ex = db.one("SELECT COALESCE(SUM(amount),0) s FROM expenses WHERE day=?", d1)["s"]
    tips = db.one("SELECT COALESCE(SUM(tip),0) s FROM orders WHERE status='closed' AND closed>=? AND closed<?", day_start(d1), day_start(d1) + 86400)["s"]
    rv = db.one("SELECT COUNT(*) n, AVG(food) f, AVG(service) s FROM reviews WHERE created>=? AND created<?", day_start(d1), day_start(d1) + 86400)
    low = db.rows("SELECT name, qty, unit FROM stock WHERE active=1 AND qty<=min_qty ORDER BY name")
    bk = db.one("SELECT COUNT(*) n FROM bookings WHERE day=? AND status IN ('new','ok')", day(now() + 86400))["n"]
    L = ["📊 %s · %s kunlik hisobot" % (db.get("settings").get("name", ""), d1), "",
         "💰 Tushum: %s so'm" % money(r["total"]), "🧾 Cheklar: %d · o'rtacha %s" % (r["cheks"], money(r["avg"])),
         "👥 Mehmonlar: %d" % r["guests"], "💸 Xarajat: %s so'm" % money(ex), "✅ Sof foyda: %s so'm" % money(r["total"] - ex)]
    if tips:
        L.append("🙏 Choychaqa: %s so'm" % money(tips))
    if r["top"]:
        L += ["", "🔥 Eng ko'p sotilgan:"] + ["%d. %s — %d ta" % (i + 1, t["name"], t["qty"]) for i, t in enumerate(r["top"][:5])]
    if rv["n"]:
        L += ["", "⭐ Baho: ovqat %.1f, xizmat %.1f (%d ta fikr)" % (rv["f"], rv["s"], rv["n"])]
    if low:
        L += ["", "⚠️ Omborda kam qoldi:"] + ["• %s: %s %s" % (x["name"], round(x["qty"], 2), x["unit"]) for x in low]
    if bk:
        L += ["", "📅 Ertangi bronlar: %d ta" % bk]
    return "\n".join(L)


def daily_loop(db):
    """Har daqiqada tekshiradi: belgilangan vaqt kelganda kunlik hisobot egasining Telegramiga ketadi."""
    while True:
        try:
            with lock:
                s = db.get("settings") or {}
                hm = time.strftime("%H:%M", time.gmtime(now() + TZ))
                today = day(now())
                if s.get("tg_daily") and s.get("tg_token") and s.get("tg_chat") and hm >= (s.get("tg_daily_time") or "23:30") and db.get("daily_sent") != today:
                    db.set("daily_sent", today)
                    tg(db, daily_text(db, today))
        except Exception as e:
            print("Kunlik hisobot xatosi:", e)
        time.sleep(60)


def log(db, sid, act, oid=None, detail=""):
    db.c.execute("INSERT INTO log(ts,staff_id,act,order_id,detail) VALUES(?,?,?,?,?)", (now(), sid, act, oid, str(detail)[:200]))


def stations_of(st):
    return [x for x in (st or "").split(",") if x in STATIONS] or list(STATIONS)


def team(db, d1, d2):
    """Har bir ishchi: nima qilyapti, qancha ishladi. Stol va ofitsiant jadvali."""
    a, b = day_start(d1), day_start(d2) + 86400
    staff = db.rows("SELECT id,name,role,login,stations,phone,active,last_seen,created FROM staff ORDER BY active DESC, role, id")
    opened = [order_full(db, o) for o in db.rows("SELECT * FROM orders WHERE status='open'")]
    closed = [order_full(db, o) for o in db.rows("SELECT * FROM orders WHERE status='closed' AND closed>=? AND closed<?", a, b)]
    tables = {}
    for o in closed:
        if o["waiter_id"]:
            tables.setdefault(o["table"], {}).setdefault(str(o["waiter_id"]), 0)
            tables[o["table"]][str(o["waiter_id"])] += 1
    out = []
    for s in staff:
        x = {**s, "online": s["last_seen"] > now() - 120}
        if s["role"] in ("waiter", "admin"):
            my = [o for o in closed if o["waiter_id"] == s["id"]]
            x["cheks"] = len(my); x["sum"] = sum(o["total"] for o in my); x["avg"] = round(x["sum"] / len(my)) if my else 0
            x["guests"] = sum(o["guests"] or 0 for o in my); x["service"] = sum(o["service_sum"] for o in my)
            x["discount"] = sum(o["discount_sum"] for o in my); x["tables_served"] = len({o["table"] for o in my})
            x["now_tables"] = [{"table": o["table"], "total": o["total"], "opened": o["opened"], "items": len([i for i in o["items"] if i["status"] != "canceled"]),
                                "ready": len([i for i in o["items"] if i["status"] == "ready"])} for o in opened if o["waiter_id"] == s["id"]]
            x["served"] = db.one("SELECT COUNT(*) n FROM items WHERE served_by=? AND served_at>=? AND served_at<?", s["id"], a, b)["n"]
        if s["role"] in ("kitchen", "admin"):
            r = db.one("SELECT COUNT(*) n, SUM(qty) q, AVG(ready_at-COALESCE(cook_at,created)) t FROM items WHERE ready_by=? AND ready_at>=? AND ready_at<?", s["id"], a, b)
            x["cooked"] = r["q"] or 0; x["cooked_lines"] = r["n"] or 0; x["avg_cook"] = round((r["t"] or 0) / 60, 1)
            x["now_cooking"] = db.rows("SELECT i.name,i.qty,i.cook_at,t.name AS table_name FROM items i JOIN orders o ON o.id=i.order_id JOIN tables_ t ON t.id=o.table_id "
                                       "WHERE i.status='cooking' AND i.cook_by=? AND o.status='open' ORDER BY i.cook_at", s["id"])
        x["cancels"] = db.one("SELECT COUNT(*) n FROM log WHERE staff_id=? AND act='bekor' AND ts>=? AND ts<?", s["id"], a, b)["n"]
        x["actions"] = db.one("SELECT COUNT(*) n FROM log WHERE staff_id=? AND ts>=? AND ts<?", s["id"], a, b)["n"]
        la = db.one("SELECT ts,act,detail FROM log WHERE staff_id=? ORDER BY id DESC LIMIT 1", s["id"])
        x["last_action"] = la
        out.append(x)
    return {"staff": out, "tables": tables, "unassigned": len([o for o in opened if not o["waiter_id"]])}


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
    if len(hits) > 5000:  # eski yozuvlarni tozalash
        for k in [k for k, v in hits.items() if not v or v[-1] < t - 3600]:
            hits.pop(k, None)


# ---------- API ----------
def handle(db, act, d, token, ip):
    with lock:
        if act == "menu":
            return public_menu(db)
        if act == "guest_table":
            t = table_by_code(db, d.get("code"))
            return {"table": t["name"]}
        if act == "guest_state":
            tid = table_by_code(db, d.get("code"))["id"]
            o = db.one("SELECT * FROM orders WHERE table_id=? AND status='open'", tid)
            calls = db.rows("SELECT kind,created FROM calls WHERE table_id=? AND done=0", tid)
            if not o:
                return {"order": None, "calls": calls}
            f = order_full(db, o)
            return {"order": {k: f[k] for k in ("id", "items", "subtotal", "discount_sum", "service_sum", "total", "service", "discount")},
                    "calls": calls}
        if act == "guest_order":
            # restoranda hamma mehmon bitta Wi-Fi'dan (bitta IP) kiradi, shuning uchun cheklov har stolga alohida
            rate("go" + str(d.get("code"))[:20], 10, 600)
            rate("goip" + ip, 300, 600)
            if not db.get("settings").get("guest_order", True):
                raise Err("Buyurtmani ofitsiantga ayting.")
            t = table_by_code(db, d.get("code"))
            oid = open_order(db, t["id"])
            add_items(db, oid, d.get("items") or [], "pending", "guest", None)
            db.c.commit()
            tg(db, "Stol %s: mehmon buyurtma berdi" % t["name"])
            return True
        if act == "guest_call":
            rate("gc" + str(d.get("code"))[:20], 12, 600)
            rate("gcip" + ip, 300, 600)
            tid = table_by_code(db, d.get("code"))["id"]
            kind = "bill" if d.get("kind") == "bill" else "waiter"
            if not db.one("SELECT id FROM calls WHERE table_id=? AND kind=? AND done=0", tid, kind):
                db.c.execute("INSERT INTO calls(table_id,kind,pay,created) VALUES(?,?,?,?)",
                             (tid, kind, d.get("pay") if d.get("pay") in PAYS else "", now()))
                db.c.commit()
            return True
        if act == "guest_book":
            st = db.get("settings")
            if not st.get("booking_on", True):
                raise Err("Bron hozircha qabul qilinmaydi. Telefon qiling.")
            rate("bk" + ip, 6, 3600)
            name = str(d.get("name") or "").strip()[:40]
            ph = phone_of(d.get("phone"))
            dd = chk_day(d.get("day"))
            tm = str(d.get("time") or "")
            g = int(d.get("guests") or 0)
            if not name:
                raise Err("Ismingizni yozing.")
            if not ph:
                raise Err("Telefon raqamini to'liq yozing.")
            if not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", tm):
                raise Err("Vaqtni tanlang.")
            if dd < day(now()) or dd > day(now() + 60 * 86400):
                raise Err("Bugundan boshlab 60 kun ichidagi sanani tanlang.")
            if dd == day(now()) and tm < time.strftime("%H:%M", time.gmtime(now() + TZ)):
                raise Err("Bu vaqt o'tib ketgan.")
            if not 1 <= g <= 60:
                raise Err("Mehmonlar sonini yozing.")
            db.c.execute("INSERT INTO bookings(name,phone,day,time,guests,note,status,created) VALUES(?,?,?,?,?,?,?,?)",
                         (name, ph, dd, tm, g, str(d.get("note") or "")[:200], "new", now()))
            db.c.commit()
            tg(db, "📅 Yangi bron: %s, %s %s, %d kishi, +998%s" % (name, dd, tm, g, ph))
            return True
        if act == "guest_points":
            rate("gp" + ip, 10, 600)
            ph = phone_of(d.get("phone"))
            if not ph:
                raise Err("Telefon raqamini to'liq yozing.")
            cu = db.one("SELECT points, visits FROM customers WHERE phone=?", ph)
            return {"found": bool(cu), "points": cu["points"] if cu else 0, "visits": cu["visits"] if cu else 0,
                    "pct": int(db.get("settings").get("bonus_pct") or 0)}
        if act == "guest_review":
            t = table_by_code(db, d.get("code"))
            rate("rv" + str(d.get("code"))[:20], 4, 3600)
            food, serv = int(d.get("food") or 0), int(d.get("service") or 0)
            if not (1 <= food <= 5 and 1 <= serv <= 5):
                raise Err("Yulduzchalarni belgilang.")
            o = db.one("SELECT * FROM orders WHERE table_id=? AND (status='open' OR (status='closed' AND closed>?)) ORDER BY id DESC LIMIT 1", t["id"], now() - 4 * 3600)
            db.c.execute("INSERT INTO reviews(order_id,table_id,waiter_id,food,service,text,created) VALUES(?,?,?,?,?,?,?)",
                         (o["id"] if o else None, t["id"], o["waiter_id"] if o else None, food, serv, str(d.get("text") or "").strip()[:500], now()))
            db.c.commit()
            if min(food, serv) <= 2:
                tg(db, "⚠️ Stol %s: past baho (ovqat %d, xizmat %d). %s" % (t["name"], food, serv, str(d.get("text") or "")[:200]))
            return True
        if act == "login":
            lg = str(d.get("login") or "").strip().lower()[:20]
            pw = str(d.get("password") or "")[:64]
            for k, lim in (("l" + ip, 40), ("u" + lg, 8)):
                if len([x for x in fails.get(k, []) if x > now() - 600]) >= lim:
                    raise Err("Ko'p xato urinish. 10 daqiqadan keyin urinib ko'ring.")
            s = db.one("SELECT * FROM staff WHERE login=?", lg)
            if s and okpin(pw, s["pin"]):
                if not s["active"]:
                    raise Err("Bu ishchi o'chirilgan. Egasiga murojaat qiling.")
                tok = secrets.token_hex(20)
                db.c.execute("INSERT INTO sessions VALUES(?,?,?)", (tok, s["id"], now() + 16 * 3600))
                db.c.execute("DELETE FROM sessions WHERE expires<?", (now(),))
                db.c.execute("UPDATE staff SET last_seen=? WHERE id=?", (now(), s["id"]))
                log(db, s["id"], "kirdi", None, ip)
                db.c.commit()
                return {"token": tok, "staff": {"id": s["id"], "name": s["name"], "role": s["role"], "stations": stations_of(s["stations"])}}
            for k in ("l" + ip, "u" + lg):
                fails.setdefault(k, []).append(now())
            raise Err("Login yoki parol noto'g'ri.")

        ses = db.one("SELECT s.* FROM sessions x JOIN staff s ON s.id=x.staff_id WHERE x.token=? AND x.expires>? AND s.active=1", token, now())
        if not ses:
            raise Err("AUTH")
        me, role = ses["id"], ses["role"]
        mystations = stations_of(ses["stations"])
        if ses["last_seen"] < now() - 30:
            db.c.execute("UPDATE staff SET last_seen=? WHERE id=?", (now(), me)); db.c.commit()

        def need(*roles):
            if role != "admin" and role not in roles:
                raise Err("Bu amal uchun ruxsat yo'q.")

        def mine(o):  # ofitsiant faqat o'z stoli yoki hali hech kimga biriktirilmagan stol bilan ishlaydi
            if role == "waiter" and o["waiter_id"] and o["waiter_id"] != me:
                w = db.one("SELECT name FROM staff WHERE id=?", o["waiter_id"])
                raise Err("Bu stol %s ga biriktirilgan." % (w["name"] if w else "boshqa ofitsiant"))
            return o

        def oget(oid):
            o = db.one("SELECT * FROM orders WHERE id=? AND status='open'", int(oid or 0))
            if not o:
                raise Err("Chek topilmadi.")
            return mine(o)

        if act == "logout":
            log(db, me, "chiqdi")
            db.c.execute("DELETE FROM sessions WHERE token=?", (token,)); db.c.commit(); return True
        if act == "state":
            orders = [order_full(db, o) for o in db.rows("SELECT * FROM orders WHERE status='open' ORDER BY opened")]
            calls = db.rows("SELECT c.*, t.name AS table_name FROM calls c JOIN tables_ t ON t.id=c.table_id WHERE c.done=0 ORDER BY c.created")
            sh = db.one("SELECT start FROM shifts WHERE staff_id=? AND end IS NULL ORDER BY id DESC LIMIT 1", me)
            info = {"id": me, "name": ses["name"], "role": role, "stations": mystations, "shift": sh["start"] if sh else 0}
            bks = db.rows("SELECT b.*, t.name AS table_name FROM bookings b LEFT JOIN tables_ t ON t.id=b.table_id WHERE b.day=? AND b.status IN ('new','ok') ORDER BY b.time", day(now()))
            if role == "waiter":
                others = [{"table_id": o["table_id"], "waiter": o["waiter"]} for o in orders if o["waiter_id"] and o["waiter_id"] != me]
                taken = {x["table_id"] for x in others}
                orders = [o for o in orders if o["table_id"] not in taken]
                calls = [c for c in calls if c["table_id"] not in taken]
                return {"orders": orders, "calls": calls, "others": others, "now": now(), "me": info, "bookings": bks}
            if role == "kitchen":
                ko = []
                for o in orders:
                    its = [{k: i[k] for k in ("id", "name", "qty", "station", "status", "comment", "created", "updated", "cook_at", "cook_by")}
                           for i in o["items"] if i["station"] in mystations and i["status"] in ("new", "cooking", "ready")]
                    if its:
                        ko.append({"id": o["id"], "table_id": o["table_id"], "table": o["table"], "waiter": o["waiter"], "opened": o["opened"], "items": its})
                return {"orders": ko, "calls": [], "now": now(), "me": info}
            return {"orders": orders, "calls": calls, "now": now(), "me": info, "bookings": bks}
        if act == "shift":
            sh = db.one("SELECT id,start FROM shifts WHERE staff_id=? AND end IS NULL ORDER BY id DESC LIMIT 1", me)
            if d.get("on"):
                if not sh:
                    db.c.execute("INSERT INTO shifts(staff_id,start) VALUES(?,?)", (me, now()))
                    log(db, me, "smena", None, "Smenani boshladi")
            elif sh:
                db.c.execute("UPDATE shifts SET end=? WHERE id=?", (now(), sh["id"]))
                log(db, me, "smena", None, "Smenani tugatdi (%s soat)" % round((now() - sh["start"]) / 3600, 1))
            db.c.commit(); return True
        if act == "customer_find":
            need("waiter")
            ph = phone_of(d.get("phone"))
            if not ph:
                raise Err("Telefon raqamini to'liq yozing.")
            cu = db.one("SELECT id,phone,name,points,visits,spent FROM customers WHERE phone=?", ph)
            return cu or {"phone": ph, "new": True, "points": 0, "visits": 0}
        if act == "booking_set":
            need("waiter")
            b = db.one("SELECT * FROM bookings WHERE id=?", int(d.get("id") or 0))
            if not b:
                raise Err("Bron topilmadi.")
            if "status" in d:
                stt = d["status"] if d["status"] in ("new", "ok", "came", "no", "canceled") else b["status"]
                if role == "waiter" and stt not in ("came", "ok"):
                    need()
                db.c.execute("UPDATE bookings SET status=? WHERE id=?", (stt, b["id"]))
                log(db, me, "bron", None, "%s %s %s: %s" % (b["name"], b["day"], b["time"], {"ok": "tasdiqlandi", "came": "keldi", "no": "kelmadi", "canceled": "bekor qilindi", "new": "yangi"}[stt]))
            if "table_id" in d:
                tid = int(d["table_id"] or 0) or None
                db.c.execute("UPDATE bookings SET table_id=? WHERE id=?", (tid, b["id"]))
            db.c.commit(); return True
        if act == "booking_add":
            need("waiter")
            name = str(d.get("name") or "").strip()[:40]
            dd = chk_day(d.get("day"))
            tm = str(d.get("time") or "")
            if not name or not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", tm):
                raise Err("Ism va vaqtni yozing.")
            db.c.execute("INSERT INTO bookings(name,phone,day,time,guests,table_id,note,status,created,by_id) VALUES(?,?,?,?,?,?,?,?,?,?)",
                         (name, phone_of(d.get("phone")), dd, tm, max(1, min(60, int(d.get("guests") or 2))), int(d.get("table_id") or 0) or None,
                          str(d.get("note") or "")[:200], "ok", now(), me))
            log(db, me, "bron", None, "Yangi bron: %s %s %s" % (name, dd, tm))
            db.c.commit(); return True
        if act == "bookings":
            need("waiter")
            d1 = chk_day(d.get("from") or day(now())); d2 = chk_day(d.get("to") or day(now() + 30 * 86400))
            return db.rows("SELECT b.*, t.name AS table_name FROM bookings b LEFT JOIN tables_ t ON t.id=b.table_id WHERE b.day>=? AND b.day<=? ORDER BY b.day, b.time", d1, d2)
        if act == "waiter_add":
            need("waiter")
            tid = table_id(db, d.get("table_id"))
            ex = db.one("SELECT * FROM orders WHERE table_id=? AND status='open'", tid)
            if ex:
                mine(ex)
            oid = open_order(db, tid, me if role == "waiter" else None)
            add_items(db, oid, d.get("items") or [], "new", "waiter", me)
            n = sum(int(x.get("qty") or 0) for x in (d.get("items") or []))
            log(db, me, "buyurtma", oid, "Stol %s: %d ta taom" % (db.one("SELECT name FROM tables_ WHERE id=?", tid)["name"], n))
            db.c.commit(); return True
        if act == "confirm":
            need("waiter")
            o = oget(d.get("order_id"))
            db.c.execute("UPDATE items SET status='new', updated=?, by_id=? WHERE order_id=? AND status='pending'", (now(), me, o["id"]))
            if not o["waiter_id"] and role == "waiter":
                db.c.execute("UPDATE orders SET waiter_id=? WHERE id=?", (me, o["id"]))
            log(db, me, "tasdiqladi", o["id"], "Mehmon buyurtmasi")
            db.c.commit(); return True
        if act == "item_status":
            it = db.one("SELECT i.* FROM items i JOIN orders o ON o.id=i.order_id WHERE i.id=? AND o.status='open'", int(d.get("id") or 0))
            st = d.get("status")
            if not it or st not in ITEM_FLOW:
                raise Err("Taom topilmadi.")
            o = db.one("SELECT * FROM orders WHERE id=?", it["order_id"])
            if st in ("cooking", "ready"):
                need("kitchen", "waiter")
                if role == "kitchen" and it["station"] not in mystations:
                    raise Err("Bu taom sizning bo'limingizga tegishli emas.")
            elif st == "canceled" and it["status"] in ("cooking", "ready", "served"):
                need()  # tayyorlanayotgan taomni faqat egasi bekor qiladi
            else:
                need("waiter")
            if role == "waiter":
                mine(o)
            db.c.execute("UPDATE items SET status=?, updated=?, by_id=? WHERE id=?", (st, now(), me, it["id"]))
            if st == "cooking":
                db.c.execute("UPDATE items SET cook_by=?, cook_at=? WHERE id=?", (me, now(), it["id"]))
            elif st == "ready":
                db.c.execute("UPDATE items SET ready_by=?, ready_at=?, cook_at=COALESCE(cook_at,?), cook_by=COALESCE(cook_by,?) WHERE id=?", (me, now(), now(), me, it["id"]))
            elif st == "served":
                db.c.execute("UPDATE items SET served_by=?, served_at=? WHERE id=?", (me, now(), it["id"]))
            tn = db.one("SELECT name FROM tables_ WHERE id=?", o["table_id"])["name"]
            log(db, me, {"cooking": "boshladi", "ready": "tayyor", "served": "keltirdi", "canceled": "bekor", "new": "tasdiqladi"}.get(st, st), o["id"],
                "Stol %s: %s × %d" % (tn, it["name"], it["qty"]))
            db.c.commit(); return True
        if act == "item_qty":
            need("waiter")
            it = db.one("SELECT i.* FROM items i JOIN orders o ON o.id=i.order_id WHERE i.id=? AND o.status='open'", int(d.get("id") or 0))
            if it:
                mine(db.one("SELECT * FROM orders WHERE id=?", it["order_id"]))
            if not it or it["status"] not in ("pending", "new"):
                raise Err("Tayyorlanayotgan taomni o'zgartirib bo'lmaydi.")
            q = max(1, min(99, int(d.get("qty") or 1)))
            db.c.execute("UPDATE items SET qty=?, updated=? WHERE id=?", (q, now(), it["id"])); db.c.commit(); return True
        if act == "call_done":
            need("waiter")
            c = db.one("SELECT * FROM calls WHERE id=?", int(d.get("id") or 0))
            if c:
                o = db.one("SELECT * FROM orders WHERE table_id=? AND status='open'", c["table_id"])
                if o:
                    mine(o)
                db.c.execute("UPDATE calls SET done=? WHERE id=?", (now(), c["id"]))
                log(db, me, "chaqiruv", o["id"] if o else None, "Stol %s: %s" % (db.one("SELECT name FROM tables_ WHERE id=?", c["table_id"])["name"], "hisob" if c["kind"] == "bill" else "chaqiruv"))
            db.c.commit(); return True
        if act == "order_set":
            need("waiter")
            o = oget(d.get("order_id"))
            if "waiter_id" in d:
                need()
                wid = int(d["waiter_id"] or 0) or None
                if wid and not db.one("SELECT id FROM staff WHERE id=? AND active=1 AND role IN ('waiter','admin')", wid):
                    raise Err("Bunday ofitsiant yo'q.")
                db.c.execute("UPDATE orders SET waiter_id=? WHERE id=?", (wid, o["id"]))
                w = db.one("SELECT name FROM staff WHERE id=?", wid) if wid else None
                log(db, me, "biriktirdi", o["id"], "Stolga: " + (w["name"] if w else "hech kim"))
            if "guests" in d:
                db.c.execute("UPDATE orders SET guests=? WHERE id=?", (max(0, min(99, int(d["guests"] or 0))), o["id"]))
            if "discount" in d:
                disc = max(0, min(100, int(d["discount"] or 0)))
                if role != "admin" and disc > int(db.get("settings").get("max_discount") or 0):
                    raise Err("Bunday chegirmani faqat egasi qila oladi.")
                db.c.execute("UPDATE orders SET discount=? WHERE id=?", (disc, o["id"]))
                log(db, me, "chegirma", o["id"], "%d%%" % disc)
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
                log(db, me, "ko'chirdi", o["id"], "Stol %s ga" % db.one("SELECT name FROM tables_ WHERE id=?", nt)["name"])
                db.c.execute("UPDATE calls SET table_id=? WHERE table_id=? AND done=0", (nt, o["table_id"]))
            db.c.commit(); return True
        if act == "close":
            need("waiter")
            o = oget(d.get("order_id"))
            f = order_full(db, o)
            if any(i["status"] == "pending" for i in f["items"]):
                raise Err("Avval mehmon buyurtmasini tasdiqlang yoki bekor qiling.")
            low = []
            if f["subtotal"] <= 0:
                db.c.execute("UPDATE orders SET status='canceled', closed=?, closed_by=? WHERE id=?", (now(), me, o["id"]))
            else:
                pay = d.get("pay") if d.get("pay") in PAYS else "naqd"
                st = db.get("settings")
                cu, used, earned = None, 0, 0
                ph = phone_of(d.get("phone"))
                if ph and st.get("bonus_on", True):
                    cu = db.one("SELECT * FROM customers WHERE phone=?", ph)
                    if not cu:
                        cid = db.c.execute("INSERT INTO customers(phone,name,created) VALUES(?,?,?)", (ph, str(d.get("cname") or "").strip()[:40], now())).lastrowid
                        cu = db.one("SELECT * FROM customers WHERE id=?", cid)
                    elif d.get("cname") and not cu["name"]:
                        db.c.execute("UPDATE customers SET name=? WHERE id=?", (str(d["cname"]).strip()[:40], cu["id"]))
                    if d.get("use_points"):
                        used = min(cu["points"], f["total"])
                    db.c.execute("UPDATE orders SET points_used=? WHERE id=?", (used, o["id"]))
                    f = order_full(db, db.one("SELECT * FROM orders WHERE id=?", o["id"]))
                    earned = int(f["total"] * int(st.get("bonus_pct") or 0) / 100)
                    db.c.execute("UPDATE customers SET points=points-?+?, visits=visits+1, spent=spent+?, last=? WHERE id=?", (used, earned, f["total"], now(), cu["id"]))
                tip = max(0, min(10 ** 8, int(d.get("tip") or 0)))
                db.c.execute("UPDATE orders SET status='closed', closed=?, closed_by=?, pay=?, subtotal=?, total=?, tip=?, customer_id=?, points_earned=? WHERE id=?",
                             (now(), me, pay, f["subtotal"], f["total"], tip, cu["id"] if cu else None, earned, o["id"]))
                low = stock_take(db, o["id"], me)
            db.c.execute("UPDATE calls SET done=? WHERE table_id=? AND done=0", (now(), o["table_id"]))
            if not o["waiter_id"] and role == "waiter":
                db.c.execute("UPDATE orders SET waiter_id=? WHERE id=?", (me, o["id"]))
            log(db, me, "yopdi", o["id"], "Stol %s: %s so'm, %s" % (f["table"], "{:,}".format(f["total"]).replace(",", " "), d.get("pay") or "naqd"))
            db.c.commit()
            tg(db, "Stol %s yopildi: %s so'm (%s)" % (f["table"], "{:,}".format(f["total"]).replace(",", " "), d.get("pay") or "naqd"))
            if low:
                tg(db, "⚠️ Omborda kam qoldi:\n" + "\n".join(low))
            r = order_full(db, db.one("SELECT * FROM orders WHERE id=?", o["id"]))
            if r.get("customer_id"):
                r["customer"] = db.one("SELECT name,phone,points FROM customers WHERE id=?", r["customer_id"])
            return r
        if act == "order_get":
            need("waiter")
            o = db.one("SELECT * FROM orders WHERE id=?", int(d.get("id") or 0))
            if not o:
                raise Err("Chek topilmadi.")
            if o["status"] == "open":
                mine(o)
            elif role == "waiter" and o["waiter_id"] != me:
                raise Err("Bu chek sizniki emas.")
            return order_full(db, o)

        # --- faqat egasi ---
        need()
        if act == "report":
            d1 = d.get("from") or day(now()); d2 = d.get("to") or d1
            if not (re.match(r"^\d{4}-\d\d-\d\d$", d1) and re.match(r"^\d{4}-\d\d-\d\d$", d2)):
                raise Err("Sana noto'g'ri.")
            return report(db, d1, d2)
        if act == "team":
            d1 = d.get("from") or day(now()); d2 = d.get("to") or d1
            if not (re.match(r"^\d{4}-\d\d-\d\d$", d1) and re.match(r"^\d{4}-\d\d-\d\d$", d2)):
                raise Err("Sana noto'g'ri.")
            return team(db, d1, d2)
        if act == "log":
            d1 = d.get("from") or day(now()); d2 = d.get("to") or d1
            q = "SELECT l.*, s.name, s.role FROM log l LEFT JOIN staff s ON s.id=l.staff_id WHERE l.ts>=? AND l.ts<?"
            a = [day_start(d1), day_start(d2) + 86400]
            if d.get("staff_id"):
                q += " AND l.staff_id=?"; a.append(int(d["staff_id"]))
            return db.rows(q + " ORDER BY l.id DESC LIMIT 400", *a)
        if act == "admin_data":
            return {**public_menu(db), "settings": db.get("settings"),
                    "library": [{"name": k, "url": PHOTO_BASE + v} for k, v in PHOTOS.items()],
                    "covers": [PHOTO_BASE + v for v in COVERS], "accents": list(ACCENTS),
                    "staff": db.rows("SELECT id,name,role,login,stations,phone,active,last_seen,created FROM staff ORDER BY active DESC, id"),
                    "all_tables": db.rows("SELECT * FROM tables_ ORDER BY sort,id")}
        if act == "home":
            t0 = day(now())
            return {"bookings_today": db.one("SELECT COUNT(*) n FROM bookings WHERE day=? AND status IN ('new','ok')", t0)["n"],
                    "bookings_new": db.one("SELECT COUNT(*) n FROM bookings WHERE day>=? AND status='new'", t0)["n"],
                    "low_stock": db.rows("SELECT id,name,qty,unit,min_qty FROM stock WHERE active=1 AND qty<=min_qty ORDER BY name"),
                    "stock_n": db.one("SELECT COUNT(*) n FROM stock WHERE active=1")["n"],
                    "exp_today": db.one("SELECT COALESCE(SUM(amount),0) s FROM expenses WHERE day=?", t0)["s"],
                    "exp_month": db.one("SELECT COALESCE(SUM(amount),0) s FROM expenses WHERE day>=?", t0[:8] + "01")["s"],
                    "customers": db.one("SELECT COUNT(*) n FROM customers")["n"],
                    "reviews": db.one("SELECT COUNT(*) n, AVG((food+service)/2.0) a FROM reviews WHERE created>?", now() - 30 * 86400),
                    "reviews_bad": db.one("SELECT COUNT(*) n FROM reviews WHERE created>? AND MIN(food,service)<=2", now() - 86400)["n"],
                    "on_shift": db.one("SELECT COUNT(*) n FROM shifts WHERE end IS NULL")["n"],
                    "tips_today": db.one("SELECT COALESCE(SUM(tip),0) s FROM orders WHERE status='closed' AND closed>=?", day_start(t0))["s"]}
        if act == "stock_list":
            st = db.rows("SELECT * FROM stock WHERE active=1 ORDER BY name")
            for x in st:
                x["recipe"] = db.rows("SELECT r.product_id, r.amount, p.uz AS product FROM recipe r JOIN products p ON p.id=r.product_id WHERE r.stock_id=? ORDER BY p.uz", x["id"])
                x["used7"] = -(db.one("SELECT COALESCE(SUM(delta),0) s FROM stock_log WHERE stock_id=? AND reason='sotuv' AND ts>?", x["id"], now() - 7 * 86400)["s"])
            logs = db.rows("SELECT l.*, s.name AS stock, s.unit, f.name AS who FROM stock_log l JOIN stock s ON s.id=l.stock_id LEFT JOIN staff f ON f.id=l.staff_id "
                           "WHERE l.reason<>'sotuv' ORDER BY l.id DESC LIMIT 60")
            return {"stock": st, "log": logs, "value": round(sum(max(0, x["qty"]) * (x["cost"] or 0) for x in st))}
        if act == "stock_save":
            name = str(d.get("name") or "").strip()[:60]
            if not name:
                raise Err("Nomini yozing.")
            unit = str(d.get("unit") or "kg")[:10]
            mn, cost = max(0.0, float(d.get("min_qty") or 0)), max(0, int(d.get("cost") or 0))
            if d.get("id"):
                sid = int(d["id"])
                db.c.execute("UPDATE stock SET name=?,unit=?,min_qty=?,cost=? WHERE id=?", (name, unit, mn, cost, sid))
            else:
                q = max(0.0, float(d.get("qty") or 0))
                sid = db.c.execute("INSERT INTO stock(name,unit,qty,min_qty,cost) VALUES(?,?,?,?,?)", (name, unit, q, mn, cost)).lastrowid
                if q:
                    db.c.execute("INSERT INTO stock_log(ts,stock_id,delta,reason,staff_id) VALUES(?,?,?,?,?)", (now(), sid, q, "kirim", me))
            if "recipe" in d:
                db.c.execute("DELETE FROM recipe WHERE stock_id=?", (sid,))
                for r in (d.get("recipe") or [])[:100]:
                    am = float(r.get("amount") or 0)
                    if am > 0 and db.one("SELECT id FROM products WHERE id=?", int(r.get("product_id") or 0)):
                        db.c.execute("INSERT OR REPLACE INTO recipe VALUES(?,?,?)", (int(r["product_id"]), sid, am))
            log(db, me, "ombor", None, "Mahsulot saqlandi: " + name)
            db.c.commit(); return sid
        if act == "stock_move":
            st = db.one("SELECT * FROM stock WHERE id=?", int(d.get("id") or 0))
            if not st:
                raise Err("Mahsulot topilmadi.")
            kind = d.get("kind")
            v = float(d.get("qty") or 0)
            if kind == "count":
                delta, reason = v - st["qty"], "sanash"
            elif kind == "out":
                delta, reason = -abs(v), "chiqim"
            else:
                delta, reason = abs(v), "kirim"
            if not delta and kind != "count":
                raise Err("Miqdorni yozing.")
            db.c.execute("UPDATE stock SET qty=qty+? WHERE id=?", (delta, st["id"]))
            db.c.execute("INSERT INTO stock_log(ts,stock_id,delta,reason,staff_id) VALUES(?,?,?,?,?)", (now(), st["id"], delta, reason + ((": " + str(d.get("note"))[:80]) if d.get("note") else ""), me))
            if reason == "kirim" and d.get("expense") and st["cost"]:
                db.c.execute("INSERT INTO expenses(day,cat,amount,note,staff_id,created) VALUES(?,?,?,?,?,?)", (day(now()), "Mahsulot", round(abs(delta) * st["cost"]), "%s %s %s" % (st["name"], round(abs(delta), 2), st["unit"]), me, now()))
            log(db, me, "ombor", None, "%s: %s %s %s" % (st["name"], reason, round(delta, 2), st["unit"]))
            db.c.commit(); return True
        if act == "stock_del":
            db.c.execute("UPDATE stock SET active=0 WHERE id=?", (int(d.get("id") or 0),))
            db.c.execute("DELETE FROM recipe WHERE stock_id=?", (int(d.get("id") or 0),))
            db.c.commit(); return True
        if act == "expenses":
            d1 = chk_day(d.get("from") or day(now())); d2 = chk_day(d.get("to") or d1)
            r = report(db, d1, d2)
            ex = db.rows("SELECT e.*, s.name AS who FROM expenses e LEFT JOIN staff s ON s.id=e.staff_id WHERE e.day>=? AND e.day<=? ORDER BY e.day DESC, e.id DESC", d1, d2)
            cats = {}
            for e in ex:
                cats[e["cat"]] = cats.get(e["cat"], 0) + e["amount"]
            tot = sum(cats.values())
            byday = {}
            for k, v in r["days"].items():
                byday.setdefault(k, [0, 0])[0] = v
            for e in ex:
                byday.setdefault(e["day"], [0, 0])[1] += e["amount"]
            return {"revenue": r["total"], "expenses": tot, "profit": r["total"] - tot, "cats": cats, "list": ex[:300], "cat_list": list(EXP_CATS),
                    "days": [{"day": k, "rev": v[0], "exp": v[1]} for k, v in sorted(byday.items())]}
        if act == "expense_save":
            amt = int(d.get("amount") or 0)
            if amt <= 0:
                raise Err("Summani yozing.")
            cat = str(d.get("cat") or "Boshqa")[:30]
            dd = chk_day(d.get("day") or day(now()))
            if d.get("id"):
                db.c.execute("UPDATE expenses SET day=?,cat=?,amount=?,note=? WHERE id=?", (dd, cat, amt, str(d.get("note") or "")[:200], int(d["id"])))
            else:
                db.c.execute("INSERT INTO expenses(day,cat,amount,note,staff_id,created) VALUES(?,?,?,?,?,?)", (dd, cat, amt, str(d.get("note") or "")[:200], me, now()))
            log(db, me, "xarajat", None, "%s: %s so'm" % (cat, money(amt)))
            db.c.commit(); return True
        if act == "expense_del":
            db.c.execute("DELETE FROM expenses WHERE id=?", (int(d.get("id") or 0),)); db.c.commit(); return True
        if act == "customers":
            q = "%" + str(d.get("q") or "").strip() + "%"
            return db.rows("SELECT * FROM customers WHERE phone LIKE ? OR name LIKE ? ORDER BY spent DESC LIMIT 300", q, q)
        if act == "customer_save":
            cu = db.one("SELECT * FROM customers WHERE id=?", int(d.get("id") or 0))
            if not cu:
                raise Err("Mijoz topilmadi.")
            pts = max(0, int(d.get("points") if d.get("points") is not None else cu["points"]))
            db.c.execute("UPDATE customers SET name=?, points=? WHERE id=?", (str(d.get("name") or "")[:40], pts, cu["id"]))
            if pts != cu["points"]:
                log(db, me, "bonus", None, "+998%s: ball %d → %d" % (cu["phone"], cu["points"], pts))
            db.c.commit(); return True
        if act == "shifts":
            d1 = chk_day(d.get("from") or day(now())); d2 = chk_day(d.get("to") or d1)
            a, b = day_start(d1), day_start(d2) + 86400
            out = []
            for x in db.rows("SELECT id,name,role,active FROM staff WHERE role<>'admin' OR id=? ORDER BY active DESC, role, id", me):
                sh = db.rows("SELECT * FROM shifts WHERE staff_id=? AND start<? AND COALESCE(end,?)>? ORDER BY start DESC", x["id"], b, now(), a)
                sec = sum(min(s2["end"] or now(), b) - max(s2["start"], a) for s2 in sh)
                od = db.one("SELECT COUNT(*) n, COALESCE(SUM(total),0) s, COALESCE(SUM(tip),0) t FROM orders WHERE status='closed' AND waiter_id=? AND closed>=? AND closed<?", x["id"], a, b)
                serv = sum(order_full(db, o)["service_sum"] for o in db.rows("SELECT * FROM orders WHERE status='closed' AND waiter_id=? AND closed>=? AND closed<?", x["id"], a, b))
                out.append({**x, "hours": round(sec / 3600, 1), "shifts": sh[:20], "on": any(not s2["end"] for s2 in sh), "cheks": od["n"], "sales": od["s"], "tips": od["t"], "service": serv})
            return out
        if act == "reviews":
            d1 = chk_day(d.get("from") or day(now() - 29 * 86400)); d2 = chk_day(d.get("to") or day(now()))
            a, b = day_start(d1), day_start(d2) + 86400
            rows = db.rows("SELECT r.*, t.name AS table_name, s.name AS waiter FROM reviews r LEFT JOIN tables_ t ON t.id=r.table_id LEFT JOIN staff s ON s.id=r.waiter_id "
                           "WHERE r.created>=? AND r.created<? ORDER BY r.id DESC LIMIT 300", a, b)
            ws = {}
            for r in rows:
                w = ws.setdefault(r["waiter"] or "—", [0, 0, 0])
                w[0] += 1; w[1] += r["food"]; w[2] += r["service"]
            n = len(rows)
            return {"list": rows, "n": n, "food": round(sum(r["food"] for r in rows) / n, 2) if n else 0, "service": round(sum(r["service"] for r in rows) / n, 2) if n else 0,
                    "waiters": [{"name": k, "n": v[0], "food": round(v[1] / v[0], 2), "service": round(v[2] / v[0], 2)} for k, v in ws.items()],
                    "stars": [len([r for r in rows if round((r["food"] + r["service"]) / 2) == i]) for i in range(1, 6)]}
        if act == "tg_test":
            st = db.get("settings")
            if not (st.get("tg_token") and st.get("tg_chat")):
                raise Err("Avval bot tokeni va Chat ID ni yozib saqlang.")
            tg(db, daily_text(db, day(now())))
            return True
        if act == "save_settings":
            s = db.get("settings")
            for k in DEFAULT_SETTINGS:
                if k in d:
                    v = d[k]
                    if k in ("service", "max_discount"):
                        v = max(0, min(50, int(v or 0)))
                    elif k in ("guest_order", "bonus_on", "booking_on", "review_on", "tg_daily"):
                        v = bool(v)
                    elif k == "bonus_pct":
                        v = max(0, min(30, int(v or 0)))
                    elif k == "tg_daily_time":
                        v = v if re.match(r"^([01]\d|2[0-3]):[0-5]\d$", str(v)) else "23:30"
                    elif k in ("logo", "cover"):
                        v = save_img(v, 3)
                    elif k == "accent":
                        v = v if re.match(r"^#[0-9a-fA-F]{6}$", str(v)) else "#c2502e"
                    elif k == "theme":
                        v = v if v in ("auto", "light", "dark") else "auto"
                    else:
                        v = str(v)[:300]
                    s[k] = v
            db.set("settings", s); log(db, me, "sozlama", None, "Sozlamalar saqlandi"); db.c.commit(); return True
        if act == "save_cat":
            st = d.get("station") if d.get("station") in STATIONS else "oshxona"
            vals = (str(d.get("uz") or "")[:60], str(d.get("ru") or "")[:60], st, str(d.get("icon") or "qozon")[:20], int(d.get("sort") or 0), str(d.get("en") or "")[:60])
            if not vals[0]:
                raise Err("Nomini yozing.")
            if d.get("id"):
                db.c.execute("UPDATE cats SET uz=?,ru=?,station=?,icon=?,sort=?,en=? WHERE id=?", vals + (int(d["id"]),))
            else:
                db.c.execute("INSERT INTO cats(uz,ru,station,icon,sort,en) VALUES(?,?,?,?,?,?)", vals)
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
            img = save_img(d.get("img"))
            vals = (int(d["cat_id"]), str(d.get("uz"))[:80], str(d.get("ru") or "")[:80], str(d.get("duz") or "")[:160],
                    str(d.get("dru") or "")[:160], price, str(d.get("unit") or "porsiya")[:20], str(d.get("tags") or "")[:40],
                    img, 1 if d.get("available", True) else 0, int(d.get("sort") or 0), str(d.get("en") or "")[:80], str(d.get("den") or "")[:160])
            if d.get("id"):
                old = db.one("SELECT price FROM products WHERE id=?", int(d["id"]))
                db.c.execute("UPDATE products SET cat_id=?,uz=?,ru=?,duz=?,dru=?,price=?,unit=?,tags=?,img=?,available=?,sort=?,en=?,den=? WHERE id=?",
                             vals + (int(d["id"]),))
                log(db, me, "menyu", None, "%s tahrirlandi%s" % (vals[1], (", narx %s → %s" % (old["price"], price)) if old and old["price"] != price else ""))
            else:
                db.c.execute("INSERT INTO products(cat_id,uz,ru,duz,dru,price,unit,tags,img,available,sort,en,den) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)", vals)
                log(db, me, "menyu", None, "Yangi taom: %s, %s so'm" % (vals[1], price))
            db.c.commit(); return True
        if act == "toggle_product":
            db.c.execute("UPDATE products SET available=1-available WHERE id=?", (int(d.get("id") or 0),)); db.c.commit(); return True
        if act == "del_product":
            p = db.one("SELECT uz FROM products WHERE id=?", int(d.get("id") or 0))
            db.c.execute("DELETE FROM products WHERE id=?", (int(d.get("id") or 0),))
            if p:
                log(db, me, "menyu", None, "O'chirildi: " + p["uz"])
            db.c.commit(); return True
        if act == "save_staff":
            name = str(d.get("name") or "").strip()[:40]
            r = d.get("role") if d.get("role") in ROLES else "waiter"
            lg = str(d.get("login") or "").strip().lower()
            pw = str(d.get("password") or "")
            sid = int(d.get("id") or 0)
            st = ",".join(x for x in (d.get("stations") or []) if x in STATIONS) if r == "kitchen" else ""
            if not name:
                raise Err("Ismini yozing.")
            if not LOGIN_RE.match(lg):
                raise Err("Login 3-20 ta belgi bo'lsin: kichik lotin harflar, raqam, nuqta yoki _ .")
            if db.one("SELECT id FROM staff WHERE login=? AND id<>?", lg, sid):
                raise Err("Bu login band. Boshqasini yozing.")
            if pw and len(pw) < 4:
                raise Err("Parol kamida 4 ta belgi bo'lsin.")
            active = 1 if d.get("active", True) else 0
            if sid:
                old = db.one("SELECT * FROM staff WHERE id=?", sid)
                if not old:
                    raise Err("Ishchi topilmadi.")
                if sid == me and (r != "admin" or not active):
                    raise Err("O'zingizni egasilikdan chiqara olmaysiz.")
                db.c.execute("UPDATE staff SET name=?, role=?, login=?, stations=?, phone=?, active=? WHERE id=?",
                             (name, r, lg, st, str(d.get("phone") or "")[:20], active, sid))
                if pw:
                    db.c.execute("UPDATE staff SET pin=? WHERE id=?", (hpin(pw), sid))
                if pw or not active or r != old["role"]:
                    db.c.execute("DELETE FROM sessions WHERE staff_id=? AND token<>?", (sid, token))
                log(db, me, "ishchi", None, "%s tahrirlandi%s%s" % (name, ", yangi parol" if pw else "", "" if active else ", o'chirildi"))
            else:
                if not pw:
                    raise Err("Yangi ishchiga parol bering.")
                cur = db.c.execute("INSERT INTO staff(name,role,pin,login,stations,phone,created) VALUES(?,?,?,?,?,?,?)",
                                   (name, r, hpin(pw), lg, st, str(d.get("phone") or "")[:20], now()))
                sid = cur.lastrowid
                log(db, me, "ishchi", None, "Yangi ishchi: %s (%s)" % (name, lg))
            db.c.commit(); return {"id": sid}
        if act == "del_staff":
            sid = int(d.get("id") or 0)
            if sid == me:
                raise Err("O'zingizni o'chira olmaysiz.")
            s2 = db.one("SELECT * FROM staff WHERE id=?", sid)
            if not s2:
                raise Err("Ishchi topilmadi.")
            if db.one("SELECT id FROM orders WHERE status='open' AND waiter_id=?", sid):
                raise Err("Bu ofitsiantda ochiq stol bor. Avval stolni boshqasiga biriktiring yoki yoping.")
            db.c.execute("DELETE FROM sessions WHERE staff_id=?", (sid,))
            used = db.one("SELECT 1 x FROM orders WHERE waiter_id=? OR closed_by=? UNION SELECT 1 FROM items WHERE by_id=? UNION SELECT 1 FROM log WHERE staff_id=? LIMIT 1", sid, sid, sid, sid)
            if used:  # tarix saqlanishi uchun butunlay o'chirilmaydi, faqat kira olmaydi
                db.c.execute("UPDATE staff SET active=0 WHERE id=?", (sid,))
                log(db, me, "ishchi", None, "%s ishdan bo'shatildi (tarixi saqlandi)" % s2["name"])
                db.c.commit(); return {"archived": True}
            db.c.execute("DELETE FROM staff WHERE id=?", (sid,))
            log(db, me, "ishchi", None, "%s o'chirildi" % s2["name"])
            db.c.commit(); return {"archived": False}
        if act == "new_codes":
            ids = [int(x) for x in (d.get("ids") or [])] or [r["id"] for r in db.rows("SELECT id FROM tables_")]
            for i in ids:
                db.c.execute("UPDATE tables_ SET code=? WHERE id=?", (new_code(), i))
            log(db, me, "sozlama", None, "QR kodlar yangilandi (%d ta stol)" % len(ids))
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
                    db.c.execute("INSERT INTO tables_(name,sort,code) VALUES(?,?,?)", (n, i, new_code()))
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
        if p in ("/qrcode.js", "/app.js", "/tr.js", "/jsqr.js"):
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
    threading.Thread(target=daily_loop, args=(H.db,), daemon=True).start()
    print("Ishlayapti: http://localhost:%d/  (ofitsiant: /ofitsiant, oshxona: /oshxona, egasi: /admin)" % a.port)
    try:
        ThreadingHTTPServer(("0.0.0.0", a.port), H).serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
