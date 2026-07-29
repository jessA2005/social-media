import crypto from "node:crypto";
export function encryption(plaintext: string) {
  //any algorithm => 8 byte => 256 = 32*8 so secret key must be of length=32
  //iv => random string
  const iv = crypto.randomBytes(16); //mul by 2 and must in the end be of length = SK
  //iv is random number
  const cypher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from("12345678123456781234567812345678"),
    iv,
  );
  let encryptedData = cypher.update(plaintext, "utf-8", "hex"); //returns empty string
  encryptedData += cypher.final("hex");
  return `${iv.toString("hex")}:${encryptedData}`;
}

//to decrypt we need secret key + iteration vector
export function decryption(encryptedData: string) {
  const [iv, encryptVal] = encryptedData.split(":");
  const ivBuffeLike = Buffer.from(iv as string, "hex");
  const decypher = crypto.createDecipheriv(
    "aes-256-cbc",
    Buffer.from("12345678123456781234567812345678"),
    ivBuffeLike,
  );
  let decryptedVal = decypher.update(encryptVal as string, "hex", "utf-8");
  decryptedVal += decypher.final("utf-8");
  return decryptedVal;
}
