const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

const getTransporter = () => {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: env.SMTP_HOST,
            port: env.SMTP_PORT,
            secure: env.SMTP_PORT === 465,
            auth: {
                user: env.SMTP_USER,
                pass: env.SMTP_PASS
            }
        });
    }
    return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const info = await getTransporter().sendMail({
            from: env.EMAIL_FROM,
            to,
            subject,
            html: html || undefined,
            text: text || undefined
        });
        console.log(`[EMAIL] Sent to ${to}: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error(`[EMAIL] Failed to send to ${to}:`, error.message);
        // Don't throw – email failure shouldn't break business flow
        return null;
    }
};

const sendOtpEmail = async (email, otp) => {
    return sendEmail({
        to: email,
        subject: 'Clinixa – Email Verification OTP',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #1e40af;">Clinixa</h2>
        <p>Your OTP for email verification is:</p>
        <div style="font-size: 32px; font-weight: bold; color: #1e40af; letter-spacing: 8px; text-align: center; padding: 16px; background: #eff6ff; border-radius: 8px; margin: 16px 0;">${otp}</div>
        <p style="color: #6b7280; font-size: 13px;">This code expires in 10 minutes. Do not share it with anyone.</p>
      </div>
    `
    });
};

const sendAppointmentConfirmation = async (email, details) => {
    return sendEmail({
        to: email,
        subject: 'Clinixa – Appointment Confirmed',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #059669;">Appointment Confirmed ✓</h2>
        <p><strong>Doctor:</strong> ${details.doctorName}</p>
        <p><strong>Date:</strong> ${details.date}</p>
        <p><strong>Time:</strong> ${details.startTime} – ${details.endTime}</p>
        <p><strong>Amount Paid:</strong> ₹${details.amount}</p>
        <p style="color: #6b7280; font-size: 13px; margin-top: 16px;">Thank you for choosing Clinixa.</p>
      </div>
    `
    });
};

const sendCancellationEmail = async (email, details) => {
    return sendEmail({
        to: email,
        subject: 'Clinixa – Appointment Cancelled',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #dc2626;">Appointment Cancelled</h2>
        <p><strong>Doctor:</strong> ${details.doctorName}</p>
        <p><strong>Date:</strong> ${details.date}</p>
        <p><strong>Refund:</strong> ₹${details.refundAmount}</p>
        <p style="color: #6b7280; font-size: 13px; margin-top: 16px;">Refund will be processed within 5-7 business days.</p>
      </div>
    `
    });
};

module.exports = {
    sendEmail,
    sendOtpEmail,
    sendAppointmentConfirmation,
    sendCancellationEmail
};
