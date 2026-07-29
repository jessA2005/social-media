"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryption = encryption;
exports.decryption = decryption;
const node_crypto_1 = __importDefault(require("node:crypto"));
function encryption(plaintext) {
    //any algorithm => 8 byte => 256 = 32*8 so secret key must be of length=32
    //iv => random string
    const iv = node_crypto_1.default.randomBytes(16); //mul by 2 and must in the end be of length = SK
    //iv is random number
    const cypher = node_crypto_1.default.createCipheriv("aes-256-cbc", Buffer.from("12345678123456781234567812345678"), iv);
    let encryptedData = cypher.update(plaintext, "utf-8", "hex"); //returns empty string
    encryptedData += cypher.final("hex");
    return `${iv.toString("hex")}:${encryptedData}`;
}
//to decrypt we need secret key + iteration vector
function decryption(encryptedData) {
    const [iv, encryptVal] = encryptedData.split(":");
    const ivBuffeLike = Buffer.from(iv, "hex");
    const decypher = node_crypto_1.default.createDecipheriv("aes-256-cbc", Buffer.from("12345678123456781234567812345678"), ivBuffeLike);
    let decryptedVal = decypher.update(encryptVal, "hex", "utf-8");
    decryptedVal += decypher.final("utf-8");
    return decryptedVal;
}
