# Email Blast Platform - Project Structure

```
email-blast-platform/
├── backend/
│   ├── server.js                  # Express server utama dengan semua routes
│   ├── database-schema.sql        # SQL migrations untuk Supabase
│   ├── package.json               # Backend dependencies
│   ├── .env                       # Backend configuration
│   └── node_modules/              # npm packages
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ContactsManager.jsx    # Component untuk manage contacts
│   │   │   ├── ContactsManager.css    # Styling untuk contacts
│   │   │   ├── TemplateBuilder.jsx    # Component untuk buat template
│   │   │   ├── TemplateBuilder.css    # Styling untuk templates
│   │   │   ├── EmailBlast.jsx         # Component untuk send email blast
│   │   │   └── EmailBlast.css         # Styling untuk blast sender
│   │   ├── lib/
│   │   │   ├── supabase.js        # Supabase client initialization
│   │   │   └── api.js             # API utility functions
│   │   ├── App.jsx                # Main component dengan navigation
│   │   ├── App.css                # Main app styling
│   │   ├── main.jsx               # Entry point
│   │   ├── index.css              # Global styles
│   │   └── styles.css             # Additional global styles
│   ├── public/                    # Static assets
│   ├── package.json               # Frontend dependencies
│   ├── .env                       # Frontend configuration
│   ├── vite.config.js             # Vite configuration
│   └── index.html                 # HTML template
│
├── SETUP_GUIDE.md                 # Lengkap setup instructions
├── README.md                      # Project overview
└── .gitignore                     # Git ignore rules
```

## Component Flow Diagram

```
App.jsx (Main)
├── Dashboard Tab
│   └── Overview & Instructions
├── Contacts Tab
│   └── ContactsManager.jsx
│       ├── List all contacts
│       ├── Add new contact
│       └── Delete contact
├── Templates Tab
│   └── TemplateBuilder.jsx
│       ├── Create template
│       ├── Add variables
│       └── List templates
└── Send Blast Tab
    └── EmailBlast.jsx
        ├── Select template
        ├── Select recipients
        ├── Send blast
        └── View history & logs
```

## Data Flow

```
Frontend Form
    ↓
API Call (axios)
    ↓
Backend Express Server
    ↓
Supabase Database
    ↓
Response back to Frontend
```

## Email Sending Flow

```
1. User selects template + recipients
2. POST /api/blasts/send
3. Backend:
   - Get template from DB
   - Get recipients from DB
   - Create blast record
   - Send emails async (tidak blocking)
   - Log each email result
   - Update blast status
4. Frontend shows status & history
```

## Key Features Implemented

✅ **Contact Management**
- Add/view/delete contacts
- Store contact details (email, name, company, phone)

✅ **Template System**
- Create email templates
- Dynamic variables ({{variable}})
- Template preview
- Reusable templates

✅ **Email Blast**
- Bulk email sending
- Personalization per recipient
- Async email processing
- Email logging & tracking

✅ **Dashboard**
- Recent blasts history
- Email sending status
- Delivery metrics (sent/failed)
- Detailed email logs

## Technology Stack

### Backend
- **Express.js** - Web server
- **Nodemailer** - Email sending
- **Supabase** - Database & Auth
- **CORS** - Cross-origin requests

### Frontend
- **React 19** - UI library
- **Vite** - Build tool
- **Axios** - HTTP client
- **CSS3** - Styling

### Database
- **PostgreSQL** (Supabase)
- Tables: contacts, email_templates, email_blasts, email_logs

## API Routes

### Contacts
```
GET    /api/contacts              # Get all contacts
POST   /api/contacts              # Create new contact
DELETE /api/contacts/:id          # Delete contact
```

### Templates
```
GET    /api/templates             # Get all templates
POST   /api/templates             # Create new template
```

### Email Blasts
```
GET    /api/blasts                # Get all blasts
POST   /api/blasts/send           # Send email blast
GET    /api/blasts/:id            # Get blast details
```

## Environment Variables

### Backend (.env)
```
SUPABASE_URL=...                  # Project URL
SUPABASE_SERVICE_ROLE=...         # Service role key
SMTP_HOST=smtp.gmail.com          # Email provider
SMTP_PORT=587
SMTP_USER=your-email@gmail.com    # Your email
SMTP_PASSWORD=...                 # App password
SENDER_NAME=Email Blast Platform
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_SUPABASE_URL=...             # Project URL (NO /rest/v1/)
VITE_SUPABASE_ANON_KEY=...        # Anon key
```

## Development Workflow

1. **Add Contact**
   - Go to "Contacts" tab
   - Fill form (email, name, company)
   - Click "Add Contact"

2. **Create Template**
   - Go to "Templates" tab
   - Write template with {{variables}}
   - Add variable list
   - Click "Create Template"

3. **Send Blast**
   - Go to "Send Blast" tab
   - Select template
   - Select recipients
   - Review preview
   - Click "Send Email Blast"
   - View status & logs

## Future Enhancements

- [ ] CSV bulk upload for contacts
- [ ] Email attachments support
- [ ] Scheduled sending
- [ ] Email open tracking
- [ ] Click tracking
- [ ] A/B testing templates
- [ ] Advanced analytics
- [ ] Multi-user support
- [ ] Email templates library
- [ ] Bounce handling

---

**Last Updated:** 2026-06-11
**Version:** 1.0.0
