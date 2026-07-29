"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.firebaseNotificationProvider = exports.FirebasePushNotificationProvider = void 0;
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class FirebasePushNotificationProvider {
    client;
    constructor(config) {
        this.client = (0, app_1.initializeApp)({
            credential: (0, app_1.cert)(config.credential),
        });
    }
    async send(token, data) {
        await (0, messaging_1.getMessaging)(this.client).send({
            token,
            notification: {
                title: data.title,
                body: data.body,
            },
        });
    }
}
exports.FirebasePushNotificationProvider = FirebasePushNotificationProvider;
// Load service account from src/config resolving securely from process.cwd()
const serviceAccountPath = path_1.default.resolve(process.cwd(), "src/config/service-account.json");
let serviceAccountConfig;
try {
    const fileContent = fs_1.default.readFileSync(serviceAccountPath, "utf-8");
    serviceAccountConfig = JSON.parse(fileContent);
}
catch (error) {
    console.warn("Could not load service-account.json. Firebase will not initialize properly without it.", error);
    // Provide empty config to prevent hard crashes during build/test without the JSON file
    serviceAccountConfig = {};
}
exports.firebaseNotificationProvider = new FirebasePushNotificationProvider({
    credential: serviceAccountConfig
});
