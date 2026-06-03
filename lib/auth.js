import { timingSafeEqual } from "node:crypto";

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left || "", "utf8");
  const rightBuffer = Buffer.from(right || "", "utf8");

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function isValidAdminCredential({ username, password, expectedUsername, expectedPassword }) {
  return safeEqual(username, expectedUsername) && safeEqual(password, expectedPassword);
}

export function getAdminSession(request) {
  const cookieValue = request.cookies.admin_session;
  if (!cookieValue) {
    return null;
  }

  const parsed = request.unsignCookie(cookieValue);
  if (!parsed.valid) {
    return null;
  }

  return parsed.value;
}
