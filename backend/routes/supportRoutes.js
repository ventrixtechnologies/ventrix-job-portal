"use strict";

const crypto = require("crypto");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { authenticateToken } = require("../middleware/authMiddleware");
const {
  sendSupportTicketAlertEmail,
  sendSupportTicketReceivedEmail
} = require("../services/emailService");

const router = express.Router();

const DEFAULT_SUPPORT_TO = "ventrixtechnologies@gmail.com";

const CATEGORIES = [
  "Account / login issue",
  "Job / application related",
  "AI tools",
  "Resume upload",
  "Technical issue",
  "Feedback / suggestion",
  "Other"
];
const PRIORITIES = ["low", "medium", "high"];

const ticketLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many tickets sent. Please try again in a few minutes."
  }
});

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

// Where new tickets are emailed.
function supportAdminEmail() {
  return (
    String(process.env.SUPPORT_ALERT_EMAIL || process.env.CONTACT_TO || DEFAULT_SUPPORT_TO)
      .split(",")[0]
      .trim() || DEFAULT_SUPPORT_TO
  );
}

// A short number people can quote, such as VCO-2026-4F7K2Q.
function newTicketNumber() {
  const code = crypto.randomBytes(4).toString("hex").slice(0, 6).toUpperCase();
  return `VCO-${new Date().getFullYear()}-${code}`;
}

function ticketDto(ticket) {
  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    category: ticket.category,
    subject: ticket.subject,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    adminReply: ticket.adminReply || "",
    repliedAt: ticket.repliedAt,
    createdAt: ticket.createdAt
  };
}

// Submit a ticket. The user must be logged in, so the ticket shows on their list.
router.post("/tickets", authenticateToken, ticketLimiter, async (req, res) => {
  const prisma = req.app.locals.prisma;
  const category = cleanText(req.body?.category, 80);
  const subject = cleanText(req.body?.subject, 200);
  const description = cleanText(req.body?.description, 5000);
  const phone = cleanText(req.body?.phone, 20);
  const priority = PRIORITIES.includes(req.body?.priority) ? req.body.priority : "medium";

  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ success: false, message: "Please choose what your ticket is about." });
  }
  if (subject.length < 4) {
    return res.status(400).json({ success: false, message: "Please add a short subject." });
  }
  if (description.length < 10) {
    return res.status(400).json({
      success: false,
      message: "Please describe the problem in at least 10 characters."
    });
  }
  if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    return res.status(400).json({ success: false, message: "Please enter a valid phone number." });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth.userId },
      select: { id: true, name: true, email: true, isActive: true }
    });
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: "Please log in again." });
    }

    let ticket = null;
    for (let attempt = 0; attempt < 5 && !ticket; attempt += 1) {
      try {
        ticket = await prisma.supportTicket.create({
          data: {
            ticketNumber: newTicketNumber(),
            userId: user.id,
            name: (user.name || "Job seeker").slice(0, 120),
            email: user.email,
            phone: phone || null,
            category,
            subject,
            description,
            priority
          }
        });
      } catch (error) {
        if (error.code !== "P2002") throw error; // P2002: ticket number already used.
      }
    }
    if (!ticket) throw new Error("Could not create a ticket number.");

    // The ticket is saved. A failed email must not lose it.
    sendSupportTicketAlertEmail(supportAdminEmail(), ticket).catch((error) => {
      console.error("Support ticket alert email failed:", error.message);
    });
    sendSupportTicketReceivedEmail(ticket).catch((error) => {
      console.error("Support ticket confirmation email failed:", error.message);
    });

    return res.status(201).json({
      success: true,
      message: `Ticket ${ticket.ticketNumber} sent. We'll reply by email.`,
      ticket: ticketDto(ticket)
    });
  } catch (error) {
    console.error("Support ticket error:", error.message);
    return res.status(500).json({
      success: false,
      message: "We could not send your ticket. Please try again."
    });
  }
});

// The logged-in user's own tickets, newest first.
router.get("/tickets", authenticateToken, async (req, res) => {
  try {
    const tickets = await req.app.locals.prisma.supportTicket.findMany({
      where: { userId: req.auth.userId },
      orderBy: { createdAt: "desc" },
      take: 50
    });
    return res.json({ success: true, tickets: tickets.map(ticketDto) });
  } catch (error) {
    console.error("Support ticket list error:", error.message);
    return res.status(500).json({ success: false, message: "Could not load your tickets." });
  }
});

router.get("/categories", (req, res) => {
  res.json({ success: true, categories: CATEGORIES });
});

module.exports = router;
