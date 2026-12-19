
const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
});

const sendEmail = async (to, subject, htmlContent) => {
    try {
        const response = await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: "Expense Tracker",
                email: process.env.EMAIL_FROM
            },
            to: [{ email: to }],
            subject,
            htmlContent
        });

        return response;

    } catch (error) {
        console.error(
            "Email sending failed:",
            error.message,
            error.body || ""
        );

        throw new Error("Unable to send email.");
    }
};

module.exports = sendEmail;