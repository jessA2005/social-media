"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = require("../DB/models/user/user.model");
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Authentication token missing or invalid" });
        }
        const token = authHeader.split(" ")[1];
        const secret = (process.env.JWT_SECRET || "default_secret");
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        // Find user
        const user = await user_model_1.User.findById((decoded.sub || decoded._id));
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }
        if (user.isDeleted) {
            return res.status(401).json({ message: "User account deleted" });
        }
        req.user = user;
        next();
    }
    catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
};
exports.authenticate = authenticate;
const authorize = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden: Insufficient privileges" });
        }
        next();
    };
};
exports.authorize = authorize;
