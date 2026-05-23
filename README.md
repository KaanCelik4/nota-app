<div align="center">

# 📚 Nota

### Yapay Zeka Destekli Akıllı Ders Notu Çıkarıcı

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://prisma.io)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)

Ders notlarını yapay zeka ile analiz et, otomatik flashcard ve quiz oluştur, öğrenmeni hızlandır.

</div>

---

## ✨ Özellikler

| Özellik | Açıklama |
|---|---|
| 🤖 **AI Analiz** | Google Gemini AI ile otomatik not çıkarma |
| 📄 **Dosya Yükleme** | PDF, TXT ve MD dosyalarını yükleme |
| 🃏 **Flashcard** | Otomatik soru-cevap kartları oluşturma |
| 🧠 **Quiz Modu** | Çoktan seçmeli sınav sistemi |
| 🏷️ **Kavram Haritası** | Anahtar terim ve kavram çıkarma |
| 📊 **Dashboard** | Kişisel öğrenme istatistikleri |
| 🔐 **Kullanıcı Sistemi** | Kayıt, giriş ve oturum yönetimi |
| 💾 **Veritabanı** | SQLite ile kalıcı veri saklama |

---

## 🛠️ Teknoloji Stack

- **Framework:** Next.js 14 (App Router)
- **Dil:** TypeScript
- **AI:** Google Gemini 2.5 Flash API
- **Veritabanı:** SQLite + Prisma ORM
- **Auth:** Iron Session
- **Stil:** Tailwind CSS
- **İkonlar:** Lucide React

---

## 🚀 Kurulum

### Gereksinimler

- [Node.js](https://nodejs.org) v18 veya üzeri
- [Git](https://git-scm.com)
- Google Gemini API Anahtarı (ücretsiz)

### 1. Projeyi Klonla

    git clone https://github.com/KaanCelik4/nota-app.git
    cd nota-app

### 2. Bağımlılıkları Yükle

    npm install

### 3. Gemini API Anahtarı Al (Ücretsiz)

1. https://aistudio.google.com/apikey adresine git
2. Google hesabınla giriş yap
3. "Create API Key" butonuna tıkla
4. Çıkan AIza... ile başlayan anahtarı kopyala

### 4. Ortam Değişkenlerini Ayarla

Proje klasöründe `.env` adında dosya oluştur ve şunu yaz:

    DATABASE_URL="file:./dev.db"
    SESSION_SECRET="istedigin-gizli-bir-kelime-yaz"
    GEMINI_API_KEY="buraya-gemini-api-anahtarini-yapistir"

### 5. Veritabanını Hazırla

    npx prisma generate
    npx prisma db push
    npx prisma db seed

Seed komutu demo hesap oluşturur:
- E-posta: demo@nota.app
- Şifre: demo1234

### 6. Uygulamayı Başlat

    npm run dev

Tarayıcıda http://localhost:3000 adresine git.

---

## 📖 Kullanım

### Yeni Not Oluşturma
1. Sol menüden "Yeni Not" tıkla
2. Ders notunu yapıştır veya PDF/TXT dosyası yükle
3. Zorluk seviyesini seç (Temel / Orta / İleri)
4. "AI ile Analiz Et" butonuna tıkla
5. Otomatik oluşturulan özet, flashcard ve kavramları incele

### Flashcard Çalışma
1. "Notlarım" sayfasından bir not seç
2. "Flashcard" sekmesine geç
3. Soruları okuyup cevapları kontrol et

### Quiz Modu
1. Sol menüden "Quiz" tıkla
2. Çalışmak istediğin notu seç
3. Çoktan seçmeli soruları cevapla
4. Sonuçlarını ve açıklamaları gör

---

## 📁 Proje Yapısı

    nota-app/
    ├── src/
    │   ├── app/
    │   │   ├── api/              # REST API endpoint'leri
    │   │   │   ├── analyze/      # AI analiz
    │   │   │   ├── auth/         # Giriş, kayıt, çıkış
    │   │   │   ├── notes/        # Not CRUD
    │   │   │   ├── quiz/         # Quiz oturumları
    │   │   │   ├── upload/       # Dosya yükleme
    │   │   │   └── dashboard/    # İstatistikler
    │   │   ├── auth/             # Giriş & kayıt sayfaları
    │   │   ├── dashboard/        # Ana panel
    │   │   ├── notes/            # Not listesi & detay
    │   │   ├── quiz/             # Quiz modu
    │   │   └── upload/           # Not oluşturma
    │   ├── components/           # React bileşenleri
    │   ├── lib/                  # Yardımcı kütüphaneler
    │   └── middleware.ts         # Route koruması
    ├── prisma/
    │   └── schema.prisma         # Veritabanı şeması
    ├── .env                      # Ortam değişkenleri (git'e yüklenmez)
    └── README.md

---

## 🗄️ Veritabanı Komutları

    # Şemayı güncelle
    npx prisma db push

    # Prisma Studio (görsel veritabanı editörü)
    npx prisma studio

    # Veritabanını sıfırla
    npx prisma db push --force-reset
    npx prisma db seed

---

## ⚠️ Önemli Notlar

- .env dosyasını asla GitHub'a yükleme (.gitignore tarafından korunuyor)
- Her kullanıcı kendi Gemini API anahtarını kullanmalı
- Gemini ücretsiz katman: günlük 250 istek, dakikada 10 istek

---

## 🤝 Katkı

1. Fork'la
2. Feature branch oluştur: `git checkout -b feature/yeni-ozellik`
3. Commit et: `git commit -m 'Yeni özellik eklendi'`
4. Push et: `git push origin feature/yeni-ozellik`
5. Pull Request aç

---

## 📄 Lisans

MIT License — dilediğin gibi kullanabilirsin.

---

<div align="center">
Yazılım Mühendisliği Projesi • Next.js + Gemini AI + Prisma
</div>