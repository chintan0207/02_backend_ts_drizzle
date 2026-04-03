import jwt from "jsonwebtoken";
import "dotenv/config";

export interface UserTokenPayload {
  id: string;
}

const JWT_SECRET = "myjwtsecret";

export const createUserToken = (payload: UserTokenPayload) => {
  const token = jwt.sign(payload, JWT_SECRET);
  return token;
};

export const verifyToken = (token: string) => {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as UserTokenPayload;
    return payload;
  } catch (error) {
    return null;
  }
};
