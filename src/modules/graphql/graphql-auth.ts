import jwt from "jsonwebtoken";

export const isAuthenticateGraphQL = (headers: any) => {
  const authorization = headers?.authorization;
  if (!authorization) {
    throw new Error("No authorization token provided");
  }

  const token = authorization.split(" ")[1];
  if (!token) {
    throw new Error("Invalid token format");
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "default_secret");
    return payload as { sub: string; email: string };
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
};
