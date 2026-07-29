"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const dev_config_1 = require("../../config/dev.config");
const sendMail = async ({ to, subject, html }) => {
    const transporter = nodemailer_1.default.createTransport({
        service: "gmail",
        host: "smtp.gmail.com",
        port: 587,
        auth: {
            user: dev_config_1.SEND_MAIL_USER,
            pass: dev_config_1.SEND_MAIL_PASS,
        },
    });
    return transporter.sendMail({
        from: 'JESSY"<yasmen2262005@gmail.com>"',
        to,
        subject,
        html,
    });
};
exports.sendMail = sendMail;
