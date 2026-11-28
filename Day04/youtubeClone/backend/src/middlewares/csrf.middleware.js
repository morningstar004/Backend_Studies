import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { apiError } from "../utils/apiError.js";

const isProduction =
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";
const csrfSecret =
  process.env.CSRF_SECRET ||
  (!isProduction ? process.env.ACCESS_TOKEN_SECRET : undefined);
const csrfTokenLifetimeMs = 60 * 60 * 1000;

if (isProduction && (!csrfSecret || Buffer.byteLength(csrfSecret) < 32)) {
  throw new Error("CSRF_SECRET must be set to at least 32 bytes in production.");
}

if (!csrfSecret) {
  throw new Error(
    "Set CSRF_SECRET or ACCESS_TOKEN_SECRET before starting the backend.",
  );
}

const signToken = (issuedAt, nonce) =>
  createHmac("sha256", csrfSecret)
    .update(`${issuedAt}.${nonce}`)
    .digest("base64url");

export const createCsrfToken = () => {
  const issuedAt = Date.now().toString();
  const nonce = randomBytes(32).toString("base64url");
  return `${issuedAt}.${nonce}.${signToken(issuedAt, nonce)}`;
};

export const isValidCsrfToken = (headerToken) => {
  if (typeof headerToken !== "string") {
    return false;
  }

  const [issuedAt, nonce, signature, ...extraParts] = headerToken.split(".");
  const issuedAtMs = Number(issuedAt);
  const now = Date.now();
  if (
    extraParts.length ||
    !/^\d{13}$/.test(issuedAt || "") ||
    !Number.isSafeInteger(issuedAtMs) ||
    issuedAtMs > now + 60_000 ||
    now - issuedAtMs > csrfTokenLifetimeMs ||
    !/^[A-Za-z0-9_-]{43}$/.test(nonce || "") ||
    !/^[A-Za-z0-9_-]{43}$/.test(signature || "")
  ) {
    return false;
  }

  const expectedSignature = signToken(issuedAt, nonce);
  const suppliedSignature = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);
  const signatureMatches =
    suppliedSignature.length === expectedSignatureBuffer.length &&
    timingSafeEqual(suppliedSignature, expectedSignatureBuffer);

  return signatureMatches;
};

export const createCsrfProtection = (isTrustedOrigin) => (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  if (!isTrustedOrigin(req.get("Origin"))) {
    return next(new apiError(403, "Untrusted or missing Origin."));
  }

  if (!isValidCsrfToken(req.get("X-CSRF-Token"))) {
    return next(new apiError(403, "CSRF token is missing or invalid."));
  }

  return next();
};
