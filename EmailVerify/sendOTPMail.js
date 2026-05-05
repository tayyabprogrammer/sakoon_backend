import nodemailer from 'nodemailer';
import 'dotenv/config';


export const sendOTPMail = async (otp, email) => {
  // Gmail transporter setup
  const transporter = nodemailer.createTransport({
    service: "gmail",        // Gmail use kar rahe ho
    auth: {
      user: process.env.MAIL_USER,  // full Gmail address
      pass: process.env.MAIL_PASS,  // Gmail App Password
    },
  });

  try {
    const info = await transporter.sendMail({
      from: `"Mood Tools Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Password Reset OTP",
      html: `
        <p>Your OTP for password reset is: <b>${otp}<b/><p/>
      `,
    });

    console.log("OTP Sent Successfully %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
};