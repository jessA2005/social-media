"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
const dev_config_1 = require("../config/dev.config");
function connectDB() {
    mongoose_1.default
        .connect(dev_config_1.DB_URL)
        .then(() => console.log("SB connected successfully"))
        .catch((err) => console.log("failed to connect to DB"));
}
