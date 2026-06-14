import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import multer from "multer";
import path from "path";

dotenv.config();

const app = express();

// Multer setup: store files in memory as Buffer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max per file
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error("Only PDF, Word, and image files are allowed"));
  },
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);

// Initialize Email Service
let transporter;
try {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
} catch (error) {
  console.log("Email service not configured yet");
}

// ==================== CONTACTS ROUTES ====================
// GET all contacts
app.get("/api/contacts", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new contact
app.post("/api/contacts", async (req, res) => {
  try {
    const { email, company_name, contact_name, phone } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const { data, error } = await supabase
      .from("contacts")
      .insert([{
        email,
        company_name,
        contact_name,
        phone,
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE contact
app.delete("/api/contacts/:id", async (req, res) => {
  try {
    const { error } = await supabase
      .from("contacts")
      .delete()
      .eq("id", req.params.id);

    if (error) throw error;
    res.json({ message: "Contact deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== EMAIL TEMPLATES ROUTES ====================
// GET all templates
app.get("/api/templates", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("email_templates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new template
app.post("/api/templates", async (req, res) => {
  try {
    const { name, subject, body, variables } = req.body;

    if (!name || !subject || !body) {
      return res.status(400).json({
        error: "Name, subject, and body are required"
      });
    }

    const { data, error } = await supabase
      .from("email_templates")
      .insert([{
        name,
        subject,
        body,
        variables: variables || [],
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE template
app.delete("/api/templates/:id", async (req, res) => {
  try {
    const { error } = await supabase
      .from("email_templates")
      .delete()
      .eq("id", req.params.id);

    if (error) throw error;
    res.json({ message: "Template deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== EMAIL BLAST ROUTES ====================
// GET all email blasts
app.get("/api/blasts", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("email_blasts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST send email blast (multipart/form-data to support file uploads)
app.post("/api/blasts/send", upload.array("attachments", 5), async (req, res) => {
  try {
    // When using multer, body fields that are JSON strings must be parsed
    const template_id = req.body.template_id;
    const recipient_ids = JSON.parse(req.body.recipient_ids || "[]");
    const custom_subject = req.body.custom_subject || "";
    const portfolio_link = req.body.portfolio_link || "";
    const schedule_at = req.body.schedule_at || null;

    if (!template_id || !recipient_ids || recipient_ids.length === 0) {
      return res.status(400).json({
        error: "template_id and recipient_ids are required"
      });
    }

    // Build nodemailer-compatible attachments from uploaded files
    const fileAttachments = (req.files || []).map((file) => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype,
    }));

    // Get template
    const { data: template, error: templateError } = await supabase
      .from("email_templates")
      .select("*")
      .eq("id", template_id)
      .single();

    if (templateError) throw templateError;

    // Get recipients
    const { data: recipients, error: recipientsError } = await supabase
      .from("contacts")
      .select("*")
      .in("id", recipient_ids);

    if (recipientsError) throw recipientsError;

    // Store blast record
    const { data: blast, error: blastError } = await supabase
      .from("email_blasts")
      .insert([{
        template_id,
        subject: custom_subject || template.subject,
        recipient_count: recipients.length,
        status: "sending",
        scheduled_at: schedule_at,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (blastError) throw blastError;

    // Send emails asynchronously
    if (!schedule_at || new Date(schedule_at) <= new Date()) {
      sendEmailsAsync(blast.id, template, recipients, fileAttachments, portfolio_link);
    }

    res.status(201).json({
      message: `Email blast started! Mengirim ke ${recipients.length} penerima.`,
      blastId: blast.id,
      totalRecipients: recipients.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET blast details
app.get("/api/blasts/:id", async (req, res) => {
  try {
    const { data: blast, error } = await supabase
      .from("email_blasts")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (error) throw error;

    const { data: logs } = await supabase
      .from("email_logs")
      .select("*")
      .eq("blast_id", req.params.id);

    res.json({ blast, logs: logs || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== HELPER FUNCTIONS ====================
async function sendEmailsAsync(blastId, template, recipients, fileAttachments = [], portfolioLink = "") {
  let successCount = 0;
  let failureCount = 0;

  // Build portfolio/link footer HTML if provided
  const linkFooterHtml = portfolioLink
    ? `<hr style="margin:24px 0;border:none;border-top:1px solid #e2e8f0;">
       <p style="font-size:12px;color:#64748b;">
         🔗 Lihat profil/portofolio saya: 
         <a href="${portfolioLink}" target="_blank" style="color:#4f46e5;font-weight:600;text-decoration:none;">${portfolioLink}</a>
       </p>`
    : "";

  for (const recipient of recipients) {
    try {
      // Replace variables in subject and body
      let subject = template.subject;
      let body = template.body;

      if (template.variables) {
        template.variables.forEach(variable => {
          const value = recipient[variable] || "";
          const regex = new RegExp(`{{${variable}}}`, "g");
          subject = subject.replace(regex, value);
          body = body.replace(regex, value);
        });
      }

      // Wrap plain text body in basic HTML with link footer appended
      const htmlBody = `<div style="font-family:sans-serif;font-size:14px;line-height:1.7;color:#1e293b;">${body.replace(/\n/g, "<br>")}</div>${linkFooterHtml}`;

      // Send email
      await transporter.sendMail({
        from: `"${process.env.SENDER_NAME}" <${process.env.SMTP_USER}>`,
        to: recipient.email,
        subject,
        html: htmlBody,
        attachments: fileAttachments,
      });

      successCount++;

      // Log success
      await supabase
        .from("email_logs")
        .insert([{
          blast_id: blastId,
          recipient_email: recipient.email,
          status: "sent",
          created_at: new Date().toISOString()
        }]);
    } catch (error) {
      failureCount++;

      // Log failure
      await supabase
        .from("email_logs")
        .insert([{
          blast_id: blastId,
          recipient_email: recipient.email,
          status: "failed",
          error_message: error.message,
          created_at: new Date().toISOString()
        }]);
    }
  }

  // Update blast status
  await supabase
    .from("email_blasts")
    .update({
      status: "completed",
      success_count: successCount,
      failure_count: failureCount
    })
    .eq("id", blastId);
}

// ==================== HEALTH CHECK ====================
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Email Blast API is running" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
