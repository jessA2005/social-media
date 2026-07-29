"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mailjetProvider = exports.MailjetProvider = void 0;
class MailjetProvider {
    config;
    constructor(config) {
        this.config = config;
        // Initialization for mailjet client would happen here
    }
    async send(to, subject, html) {
        console.log(`[Mailjet] Sending email to ${to} with subject: ${subject}`);
        // A real implementation would call the mailjet SDK here:
        // await mailjetClient.post("send", { version: "v3.1" }).request({ Messages: [...] })
    }
}
exports.MailjetProvider = MailjetProvider;
// Instance initialization (using dummy keys since this is just an example of swapping providers)
exports.mailjetProvider = new MailjetProvider({
    apiKeyPublic: "dummy_public_key",
    apiKeyPrivate: "dummy_private_key",
});
