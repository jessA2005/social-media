"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalFields = void 0;
const zod_1 = __importDefault(require("zod"));
const enums_1 = require("../enums");
exports.generalFields = {
    email: zod_1.default.email(),
    gender: zod_1.default.enum(enums_1.SYS_GENDER, { message: "must be a valid gender." }).optional(),
    password: zod_1.default
        .string()
        .regex(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^\w\d\s:])([^\s]){8,16}$/gm),
    userName: zod_1.default.string({ message: "username is required" }).min(2).max(20),
    phoneNumber: zod_1.default.string().regex(/^(00201|\+201|01)[0-25]{1}[0-9]{8}$/),
};
