import { initializeApp, cert, App } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { INotificationProvider } from "../notification.interface";
import fs from "fs";
import path from "path";

export class FirebasePushNotificationProvider implements INotificationProvider {
  private client: App;

  constructor(config: any) {
    this.client = initializeApp({
      credential: cert(config.credential),
    });
  }

  async send(
    token: string,
    data: { title: string; body: string },
  ): Promise<void> {
    await getMessaging(this.client).send({
      token,
      notification: {
        title: data.title,
        body: data.body,
      },
    });
  }
}

// Load service account from src/config resolving securely from process.cwd()
const serviceAccountPath = path.resolve(process.cwd(), "src/config/service-account.json");
let serviceAccountConfig;

try {
  const fileContent = fs.readFileSync(serviceAccountPath, "utf-8");
  serviceAccountConfig = JSON.parse(fileContent);
} catch (error) {
  console.warn("Could not load service-account.json. Firebase will not initialize properly without it.", error);
  // Provide empty config to prevent hard crashes during build/test without the JSON file
  serviceAccountConfig = {};
}

export const firebaseNotificationProvider = new FirebasePushNotificationProvider({
  credential: serviceAccountConfig
});
