"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAuthenticateGraphQL = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const isAuthenticateGraphQL = (headers) => {
    const authorization = headers?.authorization;
    if (!authorization) {
        throw new Error("No authorization token provided");
    }
    const token = authorization.split(" ")[1];
    if (!token) {
        throw new Error("Invalid token format");
    }
    try {
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "default_secret");
        return payload;
    }
    catch (error) {
        throw new Error("Invalid or expired token");
    }
};
exports.isAuthenticateGraphQL = isAuthenticateGraphQL;
