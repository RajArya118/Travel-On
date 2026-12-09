import crypto from 'node:crypto';
import { Request, Response } from 'express';
import { getEnv } from '../config/env.js';
import { AuthenticatedRequest } from '../middleware/authenticate.js';
import { Booking } from '../models/Booking.js';
import { Payment } from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export const createPaymentOrder = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = getEnv();
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      throw new ApiError(503, 'Payment gateway is not configured on the server');
    }

    const { bookingId } = req.body as { bookingId: string };
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }
    if (booking.user.toString() !== req.user!.id) {
      throw new ApiError(403, 'You do not have permission to pay for this booking');
    }
    if (booking.paymentStatus === 'PAID') {
      throw new ApiError(400, 'This booking is already paid');
    }

    const amountCents = Math.round(booking.totalUsd * 100);
    const authHeader = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');

    const rzRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amountCents,
        currency: 'USD',
        receipt: booking.reference,
        notes: {
          bookingId: booking.id,
          userId: req.user!.id
        }
      })
    });

    if (!rzRes.ok) {
      throw new ApiError(502, 'Unable to initialize payment order with provider');
    }

    const rzOrder = (await rzRes.json()) as { id: string; amount: number; currency: string };

    const payment = await Payment.create({
      bookingId: booking._id,
      userId: req.user!.id,
      provider: 'razorpay',
      orderId: rzOrder.id,
      amountUsd: booking.totalUsd,
      status: 'CREATED'
    });

    return sendSuccess(res, 201, 'Payment order created', {
      orderId: payment.orderId,
      amountCents: rzOrder.amount,
      amountUsd: booking.totalUsd,
      currency: rzOrder.currency || 'USD',
      keyId: RAZORPAY_KEY_ID,
      bookingId: booking.id,
      reference: booking.reference
    });
  }
);

export const verifyPayment = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { RAZORPAY_KEY_SECRET } = getEnv();
    if (!RAZORPAY_KEY_SECRET) {
      throw new ApiError(503, 'Payment gateway is not configured on the server');
    }

    const { bookingId, orderId, paymentId, signature } = req.body as {
      bookingId: string;
      orderId: string;
      paymentId: string;
      signature: string;
    };

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }
    if (booking.user.toString() !== req.user!.id) {
      throw new ApiError(403, 'You do not have permission to verify this payment');
    }

    const payment = await Payment.findOne({ orderId, bookingId: booking._id });
    if (!payment) {
      throw new ApiError(404, 'Payment order not found');
    }

    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSignature, signature)) {
      payment.status = 'FAILED';
      await payment.save();
      booking.paymentStatus = 'FAILED';
      await booking.save();
      throw new ApiError(400, 'Invalid payment signature');
    }

    payment.paymentId = paymentId;
    payment.signature = signature;
    payment.status = 'CAPTURED';
    await payment.save();

    booking.paymentStatus = 'PAID';
    booking.status = 'CONFIRMED';
    await booking.save();

    return sendSuccess(res, 200, 'Payment verified and booking confirmed', {
      bookingId: booking.id,
      reference: booking.reference,
      paymentStatus: booking.paymentStatus,
      paymentId: payment.paymentId
    });
  }
);

export const handlePaymentWebhook = asyncHandler(async (req: Request, res: Response) => {
  const { RAZORPAY_WEBHOOK_SECRET } = getEnv();
  if (!RAZORPAY_WEBHOOK_SECRET) {
    throw new ApiError(503, 'Payment webhook secret is not configured');
  }

  const signature = req.get('x-razorpay-signature');
  if (!signature) {
    throw new ApiError(400, 'Missing webhook signature');
  }

  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(JSON.stringify(req.body ?? {}), 'utf8');

  const expected = crypto
    .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  if (!timingSafeHexEqual(expected, signature)) {
    throw new ApiError(400, 'Invalid webhook signature');
  }

  const event = JSON.parse(rawBody.toString('utf8')) as {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
        };
      };
    };
  };

  const orderId = event.payload?.payment?.entity?.order_id;
  const paymentId = event.payload?.payment?.entity?.id;
  const eventId =
    req.get('x-razorpay-event-id') || `${event.event || 'unknown'}:${orderId || paymentId || ''}`;

  if (!orderId) {
    return sendSuccess(res, 200, 'Webhook acknowledged (no order reference)', { ignored: true });
  }

  // Idempotent duplicate-event check
  const alreadyProcessed = await Payment.findOne({ webhookEventId: eventId });
  if (alreadyProcessed) {
    return sendSuccess(res, 200, 'Webhook event already processed', { duplicate: true });
  }

  const payment = await Payment.findOne({ orderId });
  if (!payment) {
    return sendSuccess(res, 200, 'Webhook acknowledged (order not found locally)', {
      ignored: true
    });
  }

  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    payment.status = 'CAPTURED';
    if (paymentId) payment.paymentId = paymentId;
    payment.webhookEventId = eventId;
    await payment.save();

    await Booking.findByIdAndUpdate(payment.bookingId, {
      paymentStatus: 'PAID',
      status: 'CONFIRMED'
    });
  } else if (event.event === 'payment.failed') {
    payment.status = 'FAILED';
    payment.webhookEventId = eventId;
    await payment.save();

    await Booking.findByIdAndUpdate(payment.bookingId, {
      paymentStatus: 'FAILED'
    });
  }

  return sendSuccess(res, 200, 'Webhook processed', { processed: true, event: event.event });
});
