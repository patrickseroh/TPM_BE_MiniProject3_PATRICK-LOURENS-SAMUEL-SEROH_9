import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 2525,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
});

function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function sendWelcomeEmail(email) {
    try {
        await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to: email,
            subject: "Welcome to Leaderboard Maker!",
            text: `Hi ${email},\n\nYour account is ready. Create a space, add a leaderboard and start tracking your teams.\n\nHave fun competing!`,
            html: `<h2>Welcome to Leaderboard Maker!</h2>
                    <p>Hi <b>${escapeHtml(email)}</b>,</p>
                    <p>Your account is ready. Create a space, add a leaderboard and start tracking your teams.</p>
                    <p>Have fun competing!</p>`,
        });
        
        console.log(`Welcome email sent to ${email}`);
        return true;
    } catch (error) {
        console.error("Welcome email failed:", error.message);
        return false;
    }
}