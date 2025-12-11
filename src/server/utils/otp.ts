import { customAlphabet } from "nanoid";

const nanoid = customAlphabet("0123456789", 6);

export function generateOTP(): string {
  return nanoid();
}

export function getOTPExpiry(): Date {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + 10);
  return expiry;
}

