import { AbstractRepository } from "../../abstract.repository";
import { Notification } from "./notification.model";
import { INotification } from "../../../common";

export class NotificationRepository extends AbstractRepository<INotification> {
  constructor() {
    super(Notification);
  }
}
export const notificationRepository = new NotificationRepository();
