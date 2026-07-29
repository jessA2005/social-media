import bcrypt from "bcrypt";
export function hash(password: string) {
  return bcrypt.hash(password, 10);
}

/**
 *
 * @param return promise of boolean
 *
 */
export async function compare(password: string, hashedPassword: string) {
  return bcrypt.compare(password, hashedPassword);
}
