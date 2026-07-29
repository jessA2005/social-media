export interface ICacheProvider {
  set(key: string, value: string | number, expireInSeconds?: number): Promise<void>;
  get(key: string): Promise<string | null>;
  delete(key: string): Promise<void>;
  addToSet(key: string, value: string): Promise<void>;
  removeFromSet(key: string, value: string): Promise<void>;
  getSetMembers(key: string): Promise<string[]>;
}
