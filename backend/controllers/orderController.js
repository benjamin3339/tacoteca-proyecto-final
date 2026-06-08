import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Stripe from "stripe";

export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No order items" });
    }

    const productIds = items.map((i) => i.product);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = {};

    products.forEach((p) => {
      productMap[p._id.toString()] = p;
    });

    for (const item of items) {
      const product = productMap[item.product];
      if (!product || (product.stock ?? 0) < item.quantity) {
        return res.status(404).json({ message: "Product out of stock" });
      }
    }

    const orderItems = items.map((item) => {
      const dbProduct = productMap[item.product];
      if (!dbProduct) throw new Error(`Product ${item.product} not found`);
      return {
        product: dbProduct._id,
        name: dbProduct.name,
        image: dbProduct.image,
        price: dbProduct.price,
        quantity: item.quantity,
        unit: dbProduct.unit,
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = subtotal > 20 ? 0 : 1.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

    const order = await Order.create({
      userId: req.user.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      deliveryFee,
      tax,
      total,
      statusHistory: [{ status: "Placed", note: "Order placed successfully", timestamp: new Date() }],
    });

    if (paymentMethod === "card") {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

      const session = await stripe.checkout.sessions.create({
        success_url: `${req.headers.origin}/orders?clearCart=true`,
        cancel_url: `${req.headers.origin}/checkout`,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: "Payment Groceries",
              },
              unit_amount: Math.round(total * 100),
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        metadata: { orderId: order._id.toString() },
      });
      return res.json({ url: session.url });
    }

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    const obj = order.toObject();
    obj.id = obj._id;

    res.json({ order: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const { status } = req.query;

    const query = {
      userId: req.user.id,
      $not: {
        $and: [{ paymentMethod: "card" }, { isPaid: false }],
      },
    };

    if (status && status !== "all") {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate("deliveryPartnerId", "name phone")
      .sort({ createdAt: -1 });

    const formattedOrders = orders.map((ord) => {
      const obj = ord.toObject();
      obj.id = obj._id;
      if (obj.deliveryPartnerId) {
        obj.deliveryPartner = obj.deliveryPartnerId;
        delete obj.deliveryPartnerId;
      }
      return obj;
    });

    res.json({ orders: formattedOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id })
      .populate("deliveryPartnerId", "name phone avatar vehicleType");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const obj = order.toObject();
    obj.id = obj._id;
    if (obj.deliveryPartnerId) {
      obj.deliveryPartner = obj.deliveryPartnerId;
      delete obj.deliveryPartnerId;
    }

    res.json({ order: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
    history.push({ status, note: note || `Order ${status.toLowerCase()}`, timestamp: new Date() });

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status, statusHistory: history },
      { new: true }
    );

    const obj = updatedOrder.toObject();
    obj.id = obj._id;

    res.json({ order: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $not: {
        $and: [{ paymentMethod: "card" }, { isPaid: false }],
      },
    })
      .populate("userId", "name email")
      .populate("deliveryPartnerId", "name phone email")
      .sort({ createdAt: -1 });

    const formattedOrders = orders.map((ord) => {
      const obj = ord.toObject();
      obj.id = obj._id;
      if (obj.userId) {
        obj.user = obj.userId;
        delete obj.userId;
      }
      if (obj.deliveryPartnerId) {
        obj.deliveryPartner = obj.deliveryPartnerId;
        delete obj.deliveryPartnerId;
      }
      return obj;
    });

    res.json({ orders: formattedOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderLocation = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id })
      .select("liveLocation status");

    if (!order) return res.status(404).json({ message: "Order not found" });

    res.json({ liveLocation: order.liveLocation, status: order.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};