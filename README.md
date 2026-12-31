# Baxt Karvon: restoran tizimi

QR menyu + ofitsiant + oshxona + egasi paneli. Hamma telefonlar bitta serverga ulanadi va hisob-kitob o'zi yuradi.

## Kim nima qiladi
- **Mehmon:** saytni oddiy ochgan odam menyu, rasm va narxlarni ko'radi (faqat tomosha). Buyurtma, ofitsiant chaqirish va hisob so'rash faqat stoldagi QR kod bilan ochiladi (har stolning o'z maxfiy kodi: `/?t=...`), aks holda "stoldagi QR kodni skanerlang" oynasi chiqadi. Menyu 4 tilda (o'zbekcha, ўзбекча, русский, English), taom tanlab buyurtma beradi, ofitsiantni chaqiradi, hisob so'raydi (naqd/karta/Click/Payme), o'z chekini va taomlar holatini ko'radi.
- **Ofitsiant** (`/ofitsiant`, o'z logini va paroli bilan): faqat o'z stollari va hali hech kimga biriktirilmagan stollar bilan ishlaydi. Boshqa ofitsiant stoli "Band · ism" bo'lib ko'rinadi, ochib bo'lmaydi. mehmon buyurtmasini tasdiqlaydi, o'zi taom qo'shadi, tayyor taomni "Keltirildi" qiladi, chegirma, stolni ko'chirish, chek chop etish, to'lov turi va qaytimni hisoblab stolni yopadi. Yangi buyurtma, chaqiruv va tayyor taomda ovoz chiqadi.
- **Oshpaz** (`/oshxona`, o'z logini va paroli bilan): faqat o'z bo'limi taomlarini ko'radi (masalan, mangalchi faqat shashliklarni), narx va pul ko'rinmaydi. "Boshlash" → "Tayyor". 10 va 20 daqiqadan oshgan buyurtma rangi o'zgaradi.
- **Egasi** (`/admin`): kunlik/haftalik/oylik tushum, cheklar, o'rtacha chek, to'lov turlari, ofitsiantlar savdosi va xizmat haqi, eng ko'p sotilgan taomlar, soatlar bo'yicha grafik, bekor qilingan taomlar, CSV (Excel) yuklab olish; menyu, narx, "tugadi" tugmasi, rasm; stollar va QR kodlarni chop etish (QR kod yo'qolsa yoki kimdir rasmga olib ketsa, bitta stol yoki hamma stollar kodini yangilash: eski kod ishlamay qoladi); ishchilar; xizmat haqi foizi, chegirma chegarasi, Telegram xabarlari.

## Egasi paneli
- Bosh sahifa: bugungi tushum, ogohlantirishlar (chaqiruv, tasdiq kutayotgan taom, ofitsiantsiz stol) va jildlar: Har kuni (Hisobot, Zal, Ishchilar nazorati), Menyu va stollar (Menyu, Stollar va QR), Boshqaruv (Ishchilar, Ko'rinish va sozlamalar). Har jildda "← Bosh sahifa" tugmasi.

## Tillar
- Hamma (mehmon, ofitsiant, oshpaz, egasi) o'z telefonida tilni tanlaydi: O'zb, Ўзб, Рус, Eng. Birinchi ochilganda o'zbekcha, tanlangan til shu telefonda eslab qolinadi.
- Ishchilar paneli tarjimasi `tr.js` faylida (o'zbekcha → ruscha, inglizcha). Kirillcha o'zi yoziladi.
- QR kartochkada QR ostida katta "3-STOL" yozuvi va "Стол 3 · Table 3".

## Ko'rinish
- **Mehmon menyusi:** tepada katta fon rasmi, logotip, ochiq/yopiq holati, Wi‑Fi (bosilsa nusxalanadi), telefon, stol raqami. Bo'limlar rasmli tugmalar bilan, "Eng mashhurlari" qatori, har taom rasmli kartochkada. Taom bosilsa katta rasm va tavsif bilan ochiladi. Tillar: o'zbekcha (asosiy), o'zbekcha kirill, ruscha, inglizcha. Kirillcha menyu o'zbekcha matndan o'zi yoziladi, ruscha va inglizcha nomlarni egasi taom oynasida kiritadi. Tepada "1 Taomni tanlang › 2 Savatni oching › 3 Buyurtma bering" ko'rsatmasi.
- **Kun / tun rejimi:** butun saytda (mehmon, ofitsiant, oshxona, egasi). 🌙 tugmasi bilan almashtiriladi, boshlang'ich holatni egasi tanlaydi (telefonga qarab, kun yoki tun).
- **Egasi o'zi o'zgartiradi (Ko'rinish va sozlamalar):** logotip, fon rasmi (tayyorlardan yoki o'zi yuklaydi), asosiy rang (6 xil), nomi, tavsifi, telefon, manzil, ish vaqti, Wi‑Fi, xizmat haqi.
- **Menyu:** taomlar rasmli kartochkalarda; narxni shu yerning o'zida o'zgartirish; rasmni telefondan yuklash yoki tayyor rasmlardan tanlash (yuklangan rasm o'zi kichraytiriladi).
- Namunaviy taom rasmlari Unsplash'dan (LITSENZIYALAR.md). Haqiqiy taom rasmlari bilan almashtirish tavsiya etiladi.

## Ishchilar va nazorat (Egasi paneli)
- **Ishchilar:** yangi ishchi qo'shish (ism, vazifa, oshpaz uchun bo'lim, telefon, login, parol). Saqlangach login va parol bitta oynada chiqadi, ishchiga berasiz. Parolni almashtirish, vaqtincha o'chirish, ishdan bo'shatish (eski cheklarda ismi qoladi). Parol yoki vazifa o'zgarsa, ishchi tizimdan chiqarib yuboriladi.
- **Ishchilar nazorati:** kim hozir tizimda (yashil nuqta), har bir ofitsiantning hozirgi stollari va summasi, har bir oshpaz hozir nima tayyorlayapti. Tanlangan kun/hafta/oy bo'yicha: ofitsiantlar reytingi (cheklar, savdo, o'rtacha chek, mehmonlar, stollar, keltirgan taomlar, bekor qilganlari), oshpazlar (nechta taom, o'rtacha tayyorlash vaqti), qaysi stolga qaysi ofitsiant necha marta borgani, to'liq faoliyat jurnali (kim qachon kirdi, nima qo'shdi, nima bekor qildi, kimga chegirma qildi, narxni kim o'zgartirdi).
- **Zal:** band stolni bosib, uni boshqa ofitsiantga biriktirish.
- **Menyu:** bo'lim va taom qo'shish, nom, narx, tavsif, rasm (masalan shashlik rasmi), "tugadi" tugmasi.

## Qo'shimcha imkoniyatlar (v7)
- **Bron:** mehmon saytdagi "📅 Stol band qilish" tugmasi bilan ism, telefon, sana, vaqt va necha kishi ekanini yozib bron qiladi. Egasi "Bronlar" jildida tasdiqlaydi, stol biriktiradi, "Keldi/Kelmadi/Bekor" qiladi. Telefon orqali kelgan bronni "+ Bron qo'shish" bilan yozadi. Ofitsiantlar bugungi bronlarni o'z panelining tepasida ko'radi.
- **Ombor:** har mahsulot (go'sht, guruch, un, ichimlik...) qoldig'i, eng kam miqdori va narxi. Har mahsulotga "qaysi taomga qancha ketadi" yoziladi, chek yopilganda o'zi ayiriladi. "+ Kirim", "− Chiqim", "Sanash" tugmalari. Kam qolsa bosh sahifada va Telegram'da ogohlantirish.
- **Xarajat va sof foyda:** ijara, ish haqi, gaz, mahsulot va boshqa xarajatlar yoziladi. Tushum − xarajat = sof foyda, kunlar bo'yicha jadval.
- **Doimiy mijozlar (bonus):** ofitsiant stolni yopayotganda mijoz telefonini yozadi, har to'lovdan sozlamadagi foizcha ball yig'iladi (1 ball = 1 so'm). Keyingi safar ball bilan to'lash mumkin. Mehmon o'z balini saytda "🎁 Bonuslarim" orqali ko'radi.
- **Smena va choychaqa:** ofitsiant va oshpaz "Smenani boshlash/tugatish" tugmasini bosadi. Choychaqa stolni yopishda yoziladi. Egasi kim necha soat ishlaganini, savdosini va choychaqasini ko'radi.
- **Mehmon fikrlari:** mehmon stol QR'i orqali ovqat va xizmatga 1-5 yulduz va fikr qoldiradi. Egasi o'rtacha bahoni va ofitsiantlar bo'yicha bahoni ko'radi. Past baho Telegram'ga keladi.
- **Telegram kunlik hisobot:** Sozlamalarda @BotFather orqali ochilgan bot tokeni va Chat ID yoziladi, "Har kuni kunlik hisobot" yoqiladi va vaqti tanlanadi (masalan 23:30). Hisobotda tushum, cheklar, xarajat, sof foyda, choychaqa, eng ko'p sotilgan taomlar, eng yaxshi ofitsiant, baholar va kam qolgan mahsulotlar bo'ladi. Bot tokeni hech kimga ko'rsatilmaydi.
- **Saytning o'zida QR skanerlash:** QR'siz kirgan mehmon "📷 Stol QR kodini skanerlash" tugmasini bosadi, kamera sahifaning ichida ochiladi va stol QR kodini o'qiydi, keyin o'sha stol uchun buyurtma ochiladi. Kameraga ruxsat berilmasa yoki kamera ochilmasa, QR kod rasmini tanlash mumkin. Brauzerlar kamerani faqat https manzilda ochadi: restoran serveri oddiy http (masalan 192.168...) bo'lsa, rasm tanlash ishlaydi, kamera esa https ulanganda ishlaydi.
Bonus, bron va baholashni Sozlamalarda o'chirib qo'yish mumkin.

## Hisob-kitob qoidasi
Taomlar yig'indisi − chegirma (%) + xizmat haqi (% chegirmadan keyingi summadan) − ishlatilgan bonus ball. Mehmon yuborgan, ofitsiant hali tasdiqlamagan taom hisobga kirmaydi. Tayyorlanayotgan taomni faqat egasi bekor qila oladi.

## Ishga tushirish (server)
Faqat Python 3.8+ kerak, hech narsa o'rnatilmaydi:
```
python3 server.py --port 8080
```
Fayllar bir papkada: `server.py`, `index.html`, `app.js`, `tr.js`, `qrcode.js`, `jsqr.js`. Ma'lumotlar `restoran.db` faylida (zaxira uchun shu faylni nusxalang).
Birinchi loginlar (login / parol): egasi / 1234, jasur / 1111, dilshod / 2222, oshpaz / 3333 (oshxona va bar), mangalchi / 4444 (mangal). Darhol Egasi paneli > Ishchilar'da parollarni o'zgartiring.
Eski bazadan yangilansa, har bir xodimga ismidan login yasaladi va eski PIN kodi parol bo'lib qoladi.
Parollar bazada shifrlangan holda (PBKDF2) saqlanadi. 10 daqiqada 8 marta xato kiritilsa, kirish vaqtincha to'xtaydi.

Doim ishlab turishi uchun VPS'da systemd (buyurtma-sayt/README.md dagidek), domen va https uchun nginx + certbot.

## Namuna sayt (namuna-sayt papkasi)
Serversiz, GitHub Pages'da ochiladi. Ma'lumot faqat o'sha telefon/brauzerda saqlanadi, shuning uchun faqat ko'rsatish va sinash uchun. Yuqoridagi qora chiziqdan Mehmon / Ofitsiant / Oshxona / Egasi o'rtasida almashtirasiz, "Boshidan" hammasini qaytaradi. "Chiqish" bosilsa, login oynasi chiqadi va boshqa ishchi bo'lib kirib ko'rish mumkin (loginlar o'sha oynada yozilgan).
