import nodemailer from 'nodemailer';
import env from '../config/env.js';

function createTransporter() {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

export async function sendEnquiryNotifications(enquiry, businessEmail = '') {
  const transporter = createTransporter();
  const recipientAdmin = businessEmail || env.smtp.notifyTo || env.smtp.user;

  if (!transporter) {
    console.log(
      `[Email] SMTP not configured. Enquiry ${enquiry.referenceCode} saved for ${enquiry.fullName} (${enquiry.weddingLocation}).`
    );
    return { sent: false, reason: 'smtp_unconfigured' };
  }

  const servicesList = (enquiry.requiredServices || []).join(', ') || 'General Enquiry';
  const dateText = enquiry.weddingDate
    ? new Date(enquiry.weddingDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'To be decided';

  try {
    if (recipientAdmin) {
      await transporter.sendMail({
        from: `"Rajvadi Anish Sinh Website" <${env.smtp.user}>`,
        to: recipientAdmin,
        subject: `New Wedding Enquiry [${enquiry.referenceCode}] - ${enquiry.fullName}`,
        text: [
          `New Wedding Enquiry Received`,
          `Reference: ${enquiry.referenceCode}`,
          `Name: ${enquiry.fullName}`,
          `Phone: ${enquiry.phoneNumber}`,
          `Email: ${enquiry.email}`,
          `Wedding Date: ${dateText}`,
          `Location: ${enquiry.weddingLocation}`,
          `Event Type: ${enquiry.eventType}`,
          `Number of Events: ${enquiry.numberOfEvents}`,
          `Required Services: ${servicesList}`,
          `Estimated Budget: ${enquiry.estimatedBudget}`,
          `Message: ${enquiry.additionalMessage || 'N/A'}`,
        ].join('\n'),
      });
    }

    if (enquiry.email) {
      await transporter.sendMail({
        from: `"Rajvadi Anish Sinh" <${env.smtp.user}>`,
        to: enquiry.email,
        subject: `We Received Your Wedding Enquiry (${enquiry.referenceCode}) | Rajvadi Anish Sinh`,
        text: [
          `Namaste ${enquiry.fullName},`,
          ``,
          `Thank you for reaching out to Rajvadi Anish Sinh.`,
          `We have received your enquiry (Reference: ${enquiry.referenceCode}) for ${enquiry.eventType} in ${enquiry.weddingLocation} on ${dateText}.`,
          ``,
          `Our team will review your requirements and connect with you shortly with a bespoke wedding coverage proposal.`,
          ``,
          `Warm regards,`,
          `Rajvadi Anish Sinh`,
          `Instagram: https://www.instagram.com/rajvadi__anish_sinh__81/`,
        ].join('\n'),
      });
    }

    return { sent: true };
  } catch (err) {
    console.error('[Email] Notification failed:', err.message);
    return { sent: false, reason: err.message };
  }
}
