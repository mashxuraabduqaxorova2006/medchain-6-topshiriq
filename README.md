# MedChain 🏥 | Blockchain Asosidagi Elektron Tibbiy Karta Tizimi

> **6-topshiriq** — Poliklinika uchun bemorlar bilan ishlovchi blockchain tizimi

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![Ethers.js](https://img.shields.io/badge/Ethers.js-5.7-purple)](https://ethers.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Imkoniyatlar

| # | Talab | Solidity | Frontend |
|---|-------|----------|----------|
| 1 | Bemorning elektron tibbiy kartasini yaratish va blockchain'da saqlash | `registerPatient()` | 🪪 Mening Kartam |
| 2 | Faqat ruxsat berilgan shifokor bemor ma'lumotlarini o'qiydi | `hasAccess modifier` | 👨‍⚕️ Shifokor Paneli |
| 3 | Bemor kim ko'rishini o'zi belgilaydi | `grantAccess()` / `revokeAccess()` | 🔑 Ruxsat Boshqaruvi |
| 4 | Dorining haqiqiyligini blockchain orqali tekshirish | `verifyDrug()` | 💊 Dori Tekshirish |
| 5 | Yangi tashxis yoki davolanish ma'lumotlarini qo'shish | `addMedicalRecord()` | ➕ Yozuv Qo'shish |
| 6 | Kim, qachon, qanday ma'lumotga kirganini kuzatish | Events (emit) | 📋 Audit Log |

---

## 🛠 Texnologiyalar

- **Solidity 0.8.20** — Smart-kontrakt
- **Ethers.js v5.7** — Blockchain aloqasi
- **HTML5 / Vanilla CSS / JS** — Premium Dark UI
- **GitHub Pages** — Bepul hosting

---

## 📂 Fayl Tuzilmasi

```
6-topshiriq-medchain/
├── MedChain.sol    → Smart-kontrakt (barcha mantiq)
├── index.html      → Premium 6-panel DApp interfeysi
├── style.css       → Dark medical UI (glassmorphism)
├── app.js          → Ethers.js DApp logikasi
└── README.md       → Hujjat
```

---

## 🚀 Loyihani Ishlatish

### 1. Smart-Kontraktni Deploy Qilish

1. [Remix IDE](https://remix.ethereum.org/) ni oching
2. `MedChain.sol` mazmunini nusxalab joylashtiring
3. **Sepolia Testnet** da MetaMask orqali deploy qiling
4. Deploy qilingandan keyin kontrakt manzilini nusxalang

### 2. DApp ni Sozlash

1. [GitHub Pages linkini](https://mashxuraabduqaxorova2006.github.io/medchain-6-topshiriq/) oching
2. Dashboard'da kontrakt manzilini kiriting va "Saqlash" bosing
3. MetaMask'ni ulang

### 3. Tizimdan Foydalanish

**Bemor sifatida:**
- "Mening Kartam" → Ro'yxatdan o'ting
- "Ruxsat Boshqaruvi" → Shifokorga ruxsat bering

**Shifokor sifatida (Admin tomonidan ro'yxatdan o'tkazilgan):**
- "Shifokor Paneli" → Bemorni ko'ring va yozuv qo'shing

---

## 📜 Smart-Kontrakt Arxitekturasi

```solidity
contract MedChain {
    // Strukturalar
    struct Patient { ... }        // Bemor elektron kartasi
    struct MedicalRecord { ... }  // Tibbiy yozuv
    struct Drug { ... }           // Dori ma'lumoti

    // Asosiy mantiq
    function registerPatient()    // Karta yaratish
    function grantAccess()        // Ruxsat berish
    function revokeAccess()       // Ruxsat olish
    function addMedicalRecord()   // Yangi yozuv
    function getMedicalRecords()  // O'qish (ruxsat bilan)
    function verifyDrug()         // Dori tekshirish

    // Audit Events
    event PatientRegistered(...)
    event AccessGranted(...)
    event RecordAdded(...)
    event DrugVerified(...)
}
```

---

## 🌐 Demo (GitHub Pages)

👉 **https://mashxuraabduqaxorova2006.github.io/medchain-6-topshiriq/**

---

*6-topshiriq — Blockchain Asosidagi Tibbiy Tizim*
