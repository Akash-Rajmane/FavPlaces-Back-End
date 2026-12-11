import express from "express";
import checkAuth from "../middleware/check-auth.js";
import { paymentLimiter } from "../middleware/rate-limit.js";
import {
  createOrder,
  verifyPayment,
  getPaymentStatus,
} from "../controllers/payment-controllers.js";

const router = express.Router();

// All payment routes require active authentication
router.use(checkAuth);

router.post("/create-order", paymentLimiter, createOrder);
router.post("/verify", paymentLimiter, verifyPayment);
router.get("/status", getPaymentStatus);

export default router;
