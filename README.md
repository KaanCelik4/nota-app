# Nota — Akıllı Ders Notu Çıkarıcı

Gemini AI destekli ders notu analiz, flashcard ve quiz platformu.

## Kurulum

### 1. Bağımlılıkları yükle
```bash
npm install
```

### 2. Gemini API anahtarını al (ÜCRETSİZ)
1. https://aistudio.google.com/apikey adresine git
2. Google hesabınla giriş yap
3. "Create API Key" butonuna tıkla
4. Çıkan anahtarı kopyala

### 3. .env.local dosyasını düzenle
```
GEMINI_API_KEY="buraya-kopyaladığın-anahtarı-yapıştır"
```

### 4. Veritabanını hazırla
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Çalıştır
```bash
npm run dev
```

→ http://localhost:3000

Demo hesap: demo@nota.app / demo1234

## Özellikler
- Kullanıcı kaydı & girişi
- PDF, TXT, MD dosya yükleme
- Gemini AI ile otomatik analiz (ÜCRETSİZ)
- Otomatik özet & notlar
- Flashcard oluşturma & çalışma
- Kavram & terim çıkarma
- Çoktan seçmeli quiz modu
- Dashboard & istatistikler
