import Stripe from "stripe";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const stripeWebhook = async (request, response) => {
  let event;
  if (endpointSecret) {
    const signature = request.headers["stripe-signature"];
    try {
      event = stripe.webhooks.constructEvent(request.body, signature, endpointSecret);
    } catch (err) {
      console.log(`⚠️ Webhook signature verification failed.`, err.message);
      return response.sendStatus(400);
    }

    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object;
        const paymentIntentId = paymentIntent.id;

        const session = await stripe.checkout.sessions.list({
          payment_intent: paymentIntentId,
        });
        const { orderId } = session.data[0].metadata;

        const paidOrder = await Order.findByIdAndUpdate(
          orderId,
          { isPaid: true },
          { new: true }
        );

        const orderItems = Array.isArray(paidOrder.items) ? paidOrder.items : [];

        for (const item of orderItems) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity },
          });
        }
        break;
      }

      case "payment_intent.canceled":
      case "payment_intent.payment_failed": {
        const paymentIntentFailure = event.data.object;
        const paymentIntentFailureId = paymentIntentFailure.id;

        const sessionFailure = await stripe.checkout.sessions.list({
          payment_intent: paymentIntentFailureId,
        });

        const failureOrderId = sessionFailure.data[0].metadata.orderId;

        await Order.findByIdAndDelete(failureOrderId);
        break;
      }

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    response.json({ received: true });
  }
};