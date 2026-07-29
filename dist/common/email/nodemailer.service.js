"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.nodeMailerProvider = exports.NodeMailerProvider = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const dev_config_1 = require("../../config/dev.config");
class NodeMailerProvider {
    transporter;
    fromAddress;
    constructor(config) {
        this.transporter = nodemailer_1.default.createTransport({
            service: config.service,
            host: config.host,
            port: config.port,
            auth: config.auth,
        });
        this.fromAddress = config.fromAddress;
    }
    async send(to, subject, html) {
        await this.transporter.sendMail({
            from: this.fromAddress,
            to,
            subject,
            html,
        });
    }
}
exports.NodeMailerProvider = NodeMailerProvider;
// Instance initialization
exports.nodeMailerProvider = new NodeMailerProvider({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    auth: {
        user: dev_config_1.SEND_MAIL_USER,
        pass: dev_config_1.SEND_MAIL_PASS,
    },
    fromAddress: 'JESSY"<yasmen2262005@gmail.com>"',
});
