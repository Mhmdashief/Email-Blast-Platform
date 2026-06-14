# 📨 Email Blast Platform

Sistem email blast untuk melamar magang dan kerja dengan interface yang mudah digunakan. Kirim email personalisasi ke banyak penerima dengan template yang dapat disesuaikan.

## ✨ Fitur Utama

- **📇 Contact Management** - Kelola daftar email penerima
- **📧 Email Templates** - Buat template dengan variabel dinamis
- **🚀 Bulk Email Sending** - Kirim ke banyak penerima sekaligus
- **📊 Tracking & Logs** - Monitor status pengiriman setiap email
- **🎨 Modern UI** - Interface yang user-friendly

## 🚀 Quick Start

### 1. Setup Supabase Database
Jalankan SQL dari `backend/database-schema.sql` di Supabase SQL Editor.

### 2. Setup Backend
```bash
cd backend
npm install
# Edit .env dengan Supabase credentials dan email config
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
# Edit .env dengan Supabase URL dan anon key
npm run dev
```

### 4. Akses Aplikasi
- **Frontend:** http://localhost:5173
- **API:** http://localhost:5000/api

## 📖 Dokumentasi Lengkap

Baca [SETUP_GUIDE.md](./SETUP_GUIDE.md) untuk instruksi lengkap:
- Database setup
- Backend configuration
- Email configuration
- Troubleshooting

Baca [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) untuk:
- Project structure
- Component flow
- API documentation
- Technology stack

## 🛠️ Tech Stack

- **Frontend:** React 19 + Vite + Axios
- **Backend:** Express.js + Nodemailer
- **Database:** PostgreSQL (Supabase)
- **Email:** Gmail SMTP

## 📋 Workflow

### 1. Add Contacts
Tambahkan daftar email penerima dengan info mereka.

```
Email → Contact Name → Company → Phone
```

### 2. Create Templates
Buat template email dengan variabel dinamis.

```
Subject: Application for {{position}} at {{company_name}}

Body:
Dear {{contact_name}},

I am interested in {{position}} position at {{company_name}}.

Best regards,
John Doe
```

### 3. Send Blast
Pilih template dan recipients, lalu kirim sekaligus ke semua.

### 4. Track Results
Lihat status pengiriman, berapa yang sukses, dan error details.

## 📊 Database Schema

**Contacts**
- id, email, company_name, contact_name, phone, created_at

**Email Templates**
- id, name, subject, body, variables (JSON), created_at

**Email Blasts**
- id, template_id, subject, recipient_count, success_count, failure_count, status, created_at

**Email Logs**
- id, blast_id, recipient_email, status (sent/failed), error_message, created_at

## 🔑 Environment Variables

### Backend
```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE=sb_secret_xxx
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=app-password-from-google
SENDER_NAME=Email Blast Platform
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Frontend
```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxx
```

## 🎯 API Endpoints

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

## 💡 Contoh Usage

### Template dengan Variables
```
Variables: email, contact_name, company_name, position

Subject:
Application for {{position}} at {{company_name}}

Body:
<p>Dear {{contact_name}},</p>

<p>I am writing to express my interest in the {{position}} position 
at {{company_name}}.</p>

<p>With my background in [your expertise], I am confident I can 
contribute value to your team.</p>

<p>Best regards,<br/>
Your Name<br/>
{{email}}</p>
```

## 🐛 Troubleshooting

### Backend Error: Cannot connect to Supabase
- ✓ Check SUPABASE_URL (no `/rest/v1/`)
- ✓ Check SUPABASE_SERVICE_ROLE is correct
- ✓ Ensure keys start with `sb_secret_` for service role

### Frontend Error: Cannot fetch from API
- ✓ Backend running on port 5000?
- ✓ Check browser console for error details
- ✓ Ensure CORS configured in backend

### Email not sending
- ✓ Check SMTP credentials
- ✓ Gmail: Setup App Password, not regular password
- ✓ Check firewall not blocking port 587
- ✓ See email logs in database for error details

## 📱 Screenshots

[Dashboard] → See overview and statistics
[Contacts] → Manage recipient list
[Templates] → Create and manage templates
[Send Blast] → Send emails in bulk
[Tracking] → Monitor delivery status

## 🤝 Contributing

Contributions are welcome! Feel free to fork and submit PRs.

## 📝 License

MIT License - feel free to use this for personal projects.

## 🙋 Support

For issues or questions, check:
1. [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Setup instructions
2. [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - Architecture details
3. Database logs for email errors

---

**Happy email blasting! 🚀**

Need help? See SETUP_GUIDE.md for complete documentation.
