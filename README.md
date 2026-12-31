# Baxt Karvon: restoran tizimi

QR menyu + ofitsiant + oshxona + egasi paneli. Hamma telefonlar bitta serverga ulanadi va hisob-kitob o'zi yuradi.

## Kim nima qiladi
- **Mehmon** stoldagi QR kodni skanerlaydi (`/?stol=5`): menyu (o'zbek/rus), taom tanlab buyurtma beradi, ofitsiantni chaqiradi, hisob so'raydi (naqd/karta/Click/Payme), o'z chekini va taomlar holatini ko'radi.
- **Ofitsiant** (`/ofitsiant`, o'z PIN kodi bilan): hamma stollar rangli ko'rinadi, mehmon buyurtmasini tasdiqlaydi, o'zi taom qo'shadi, tayyor taomni "Keltirildi" qiladi, chegirma, stolni ko'chirish, chek chop etish, to'lov turi va qaytimni hisoblab stolni yopadi. Yangi buyurtma, chaqiruv va tayyor taomda ovoz chiqadi.
- **Oshxona/mangal** (`/oshxona`): faqat tayyorlanadigan taomlar, Mangal/Oshxona/Bar bo'yicha. "Boshlash" → "Tayyor". 10 va 20 daqiqadan oshgan buyurtma rangi o'zgaradi.
- **Egasi** (`/admin`): kunlik/haftalik/oylik tushum, cheklar, o'rtacha chek, to'lov turlari, ofitsiantlar savdosi va xizmat haqi, eng ko'p sotilgan taomlar, soatlar bo'yicha grafik, bekor qilingan taomlar, CSV (Excel) yuklab olish; menyu, narx, "tugadi" tugmasi, rasm; stollar va QR kodlarni chop etish; xodimlar va PIN kodlar; xizmat haqi foizi, chegirma chegarasi, Telegram xabarlari.

## Hisob-kitob qoidasi
Taomlar yig'indisi − chegirma (%) + xizmat haqi (% chegirmadan keyingi summadan). Mehmon yuborgan, ofitsiant hali tasdiqlamagan taom hisobga kirmaydi. Tayyorlanayotgan taomni faqat egasi bekor qila oladi.

## Ishga tushirish (server)
Faqat Python 3.8+ kerak, hech narsa o'rnatilmaydi:
```
python3 server.py --port 8080
```
Fayllar bir papkada: `server.py`, `index.html`, `app.js`, `qrcode.js`. Ma'lumotlar `restoran.db` faylida (zaxira uchun shu faylni nusxalang).
Birinchi PIN kodlar: egasi 1234, ofitsiantlar 1111 va 2222, oshxona 3333. Darhol Egasi paneli > Xodimlar'da o'zgartiring.

Doim ishlab turishi uchun VPS'da systemd (buyurtma-sayt/README.md dagidek), domen va https uchun nginx + certbot.

## Namuna sayt (namuna-sayt papkasi)
Serversiz, GitHub Pages'da ochiladi. Ma'lumot faqat o'sha telefon/brauzerda saqlanadi, shuning uchun faqat ko'rsatish va sinash uchun. Yuqoridagi qora chiziqdan Mehmon / Ofitsiant / Oshxona / Egasi o'rtasida almashtirasiz, "Boshidan" hammasini qaytaradi.
