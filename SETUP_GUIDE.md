# Email Blast Platform - Complete Setup Guide

## 📋 Daftar Isi
1. [Database Setup](#database-setup)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Email Configuration](#email-configuration)
5. [Running the Application](#running-the-application)

---

## Database Setup

### 1. Login ke Supabase Dashboard
- Go to [https://supabase.com](https://supabase.com)
- Sign in dengan akun Anda
- Buka project Anda

### 2. Run SQL Migration
- Buka **SQL Editor** di sidebar
- Copy-paste isi dari `backend/database-schema.sql`
- Click **Run** untuk membuat semua tabel

**Tabel yang dibuat:**
- `contacts` - Data penerima email
- `email_templates` - Template email yang dapat digunakan kembali
- `email_blasts` - Record dari setiap pengiriman email
- `email_logs` - Detail log setiap email yang dikirim

### 3. Set RLS Policies (Optional)
Jika ingin menambahkan security, set Row Level Security untuk masing-masing tabel.

---

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Konfigurasi Environment Variables (`.env`)
```env
SUPABASE_URL=https://[your-project].supabase.co
SUPABASE_SERVICE_ROLE=sb_secret_xxxxxxxxxxxx

# Email Configuration (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

SENDER_NAME=Email Blast Platform
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### 3. Setup Gmail untuk Nodemailer
Gmail sekarang memerlukan **App Password** bukan password biasa:

1. Enable 2-Factor Authentication di Google Account
2. Go to [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Select "Mail" dan "Windows Computer"
4. Copy generated 16-character password
5. Paste ke `SMTP_PASSWORD` di `.env`

### 4. Test Backend
```bash
npm run dev
```
Jika sukses, Anda akan melihat:
```
✅ Server running on http://localhost:5000
```

---

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Konfigurasi Environment Variables (`.env`)
```env
VITE_SUPABASE_URL=https://[your-project].supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxx
```

**PENTING:** 
- URL harus **tanpa** `/rest/v1/`
- Gunakan **ANON_KEY** bukan SERVICE_ROLE

### 3. Test Frontend
```bash
npm run dev
```
Buka [http://localhost:5173](http://localhost:5173)

---

## Email Configuration

### Cara Kerja Email Blast:
1. **Template** berisi subject dan body dengan variables seperti `{{email}}`, `{{contact_name}}`
2. **Contacts** berisi daftar penerima dengan data mereka
3. **Saat mengirim**, sistem akan:
   - Mengganti variables dengan data contact
   - Mengirim email individual ke setiap contact
   - Mencatat hasil di database

### Contoh Template:
**Subject:**
```
Application for {{position}} at {{company_name}}
```

**Body:**
```html
<p>Dear {{contact_name}},</p>

<p>I am interested in the {{position}} position at {{company_name}}.</p>

<p>Please find my CV attached.</p>

<p>Best regards,<br/>
Your Name</p>
```

### Variables yang Tersedia:
- `{{email}}` - Email address
- `{{contact_name}}` - Contact name
- `{{company_name}}` - Company name
- `{{phone}}` - Phone number
- Custom variables sesuai kebutuhan

---

## Running the Application

### Terminal 1 - Backend Server
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend Dev Server
```bash
cd frontend
npm run dev
```

### Akses Aplikasi
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api

---

## Features & Workflow

### 1️⃣ Dashboard
- Overview dari fitur-fitur aplikasi
- Petunjuk penggunaan

### 2️⃣ Manage Contacts
- Tambah contact baru (email, nama, perusahaan, phone)
- Lihat daftar semua contact
- Hapus contact

### 3️⃣ Create Templates
- Buat template email baru
- Tambahkan dynamic variables
- Preview template
- Simpan untuk digunakan kembali

### 4️⃣ Send Email Blast
- Pilih template yang sudah dibuat
- Select recipients dari contact list
- Custom subject jika diperlukan
- Send untuk mengirim ke semua recipients
- Tracking status pengiriman

---

## API Endpoints

### Contacts
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Add new contact
- `DELETE /api/contacts/:id` - Delete contact

### Templates
- `GET /api/templates` - Get all templates
- `POST /api/templates` - Create new template

### Email Blasts
- `GET /api/blasts` - Get all blasts
- `POST /api/blasts/send` - Send email blast
- `GET /api/blasts/:id` - Get blast details

---

## Troubleshooting

### Backend tidak bisa terhubung ke Supabase
- Cek `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE` di `.env`
- URL harus **tanpa** `/rest/v1/`
- Service role key harus dimulai dengan `sb_secret_`

### Frontend tidak bisa fetch dari backend
- Pastikan backend running di port 5000
- Cek `FRONTEND_URL` di backend `.env`
- CORS harus properly configured

### Email tidak terkirim
- Pastikan SMTP credentials benar
- Check firewall/antivirus tidak block port 587
- Cek email logs di database untuk error message
- Jika Gmail, pastikan sudah setup App Password

### Database error saat query
- Jalankan SQL migration lagi di Supabase
- Pastikan semua tabel ada: `contacts`, `email_templates`, `email_blasts`, `email_logs`

---

## Next Steps

### Fitur yang bisa ditambahkan:
- ✅ Email attachments (CV, cover letter)
- ✅ Scheduled sending
- ✅ Template preview/rendering
- ✅ Batch upload contacts dari CSV
- ✅ Advanced analytics & reporting
- ✅ Custom email headers
- ✅ Unsubscribe links

---

**Good luck with your job application emails! 🚀**
