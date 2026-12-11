import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import HttpError from "../models/http-error.js";
import logger from "../util/logger.js";

const rateLimitLogger = logger.child({ component: "rate-limit" });

/**
 * Creates a standardized 1-minute sliding/fixed-window rate limiter middleware.
 */
const createRateLimiter = ({
  name,
  windowMs = 60 * 1000,
  limit,
  message,
  byUser = false,
}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method === "OPTIONS",
    keyGenerator: (req) => {
      if (byUser && req.userData?.userId) {
        return `user:${req.userData.userId}`;
      }
      return `ip:${ipKeyGenerator(req.ip || "127.0.0.1")}`;
    },
    handler: (req, res, next) => {
      const activeLogger =
        req.logger?.child({ component: "rate-limit" }) || rateLimitLogger;
      activeLogger.warn("Rate limit exceeded", {
        limiter: name,
        method: req.method,
        path: req.originalUrl?.split("?")[0] || req.path,
        userId: req.userData?.userId,
        ip: req.ip,
      });

      next(new HttpError(message, 429));
    },
  });

const apiLimiter = createRateLimiter({
  name: "api_global",
  windowMs: 60 * 1000,
  limit: 120,
  message: "Too many requests from this IP. Please slow down and try again in a minute.",
});

const authLimiter = createRateLimiter({
  name: "auth",
  windowMs: 60 * 1000,
  limit: 10,
  message: "Too many authentication attempts. Please wait a minute and try again.",
});

const aiAskLimiter = createRateLimiter({
  name: "ai_ask_place",
  windowMs: 60 * 1000,
  limit: 10,
  message: "Too many AI assistant questions. Please wait a minute before asking again.",
});

const aiTripLimiter = createRateLimiter({
  name: "ai_plan_trip",
  windowMs: 60 * 1000,
  limit: 5,
  byUser: true,
  message: "Too many trip planning requests. Please wait a minute before generating another itinerary.",
});

const aiEditLimiter = createRateLimiter({
  name: "ai_content_tools",
  windowMs: 60 * 1000,
  limit: 10,
  byUser: true,
  message: "Too many AI image/text requests. Please wait a minute and try again.",
});

const placeWriteLimiter = createRateLimiter({
  name: "place_write",
  windowMs: 60 * 1000,
  limit: 10,
  byUser: true,
  message: "Too many place create/update requests. Please wait a minute and try again.",
});

const paymentLimiter = createRateLimiter({
  name: "payment",
  windowMs: 60 * 1000,
  limit: 10,
  byUser: true,
  message: "Too many payment requests. Please wait a minute and try again.",
});

const followActionLimiter = createRateLimiter({
  name: "follow_action",
  windowMs: 60 * 1000,
  limit: 20,
  byUser: true,
  message: "Too many follow requests. Please wait a minute and try again.",
});

export {
  aiAskLimiter,
  aiEditLimiter,
  aiTripLimiter,
  apiLimiter,
  authLimiter,
  followActionLimiter,
  paymentLimiter,
  placeWriteLimiter,
};
