import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import DeliveryPartner from "../models/DeliveryPartner.js";
import Order from "../models/Order.js";

const generateToken = (id) => {
  return jwt.sign({ id, role: "delivery" }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

export const loginPartner = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const partner = await DeliveryPartner.findOne({ email: email.toLowerCase() });

    if (!partner) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!partner.isActive) {
      return res.status(403).json({ message: "Your account has been deactivated" });
    }

    const isMatch = await bcrypt.compare(password, partner.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(partner._id);
    
    const partnerData = partner.toObject();
    delete partnerData.password;
    partnerData.id = partnerData._id;

    res.json({ partner: partnerData, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyDeliveries = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { deliveryPartnerId: req.partner._id };

    if (status === "active") {
      query.status = { $in: ["Assigned", "Packed", "Out for Delivery"] };
    } else if (status === "completed") {
      query.status = { $in: ["Delivered", "Cancelled"] };
    }

    const orders = await Order.find(query)
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    const formattedOrders = orders.map((ord) => {
      const obj = ord.toObject();
      obj.id = obj._id;
      if (obj.userId) {
        obj.user = obj.userId;
        delete obj.userId;
      }
      return obj;
    });

    res.json({ orders: formattedOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDeliveryDetail = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      deliveryPartnerId: req.partner._id,
    }).populate("userId", "name email phone");

    if (!order) {
      return res.status(404).json({ message: "Delivery not found" });
    }

    const obj = order.toObject();
    obj.id = obj._id;
    if (obj.userId) {
      obj.user = obj.userId;
      delete obj.userId;
    }

    res.json({ order: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const completeDelivery = async (req, res) => {
  try {
    const { otp } = req.body;
    const order = await Order.findOne({
      _id: req.params.id,
      deliveryPartnerId: req.partner._id,
    });

    if (!order || order.status === "Cancelled" || order.status === "Delivered") {
      return res.status(400).json({ message: "Invalid Request" });
    }

    if (order.deliveryOtp !== otp) {
      return res.status(500).json({ message: "Invalid OTP" });
    }

    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
    history.push({ status: "Delivered", note: "Delivered by partner", timestamp: new Date() });

    const updatedOrder = await Order.findByIdAndUpdate(
      order._id,
      { status: "Delivered", statusHistory: history, deliveryOtp: "" },
      { new: true }
    );

    const obj = updatedOrder.toObject();
    obj.id = obj._id;

    res.json({ order: obj, message: "Delivery completed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelDelivery = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findOne({
      _id: req.params.id,
      deliveryPartnerId: req.partner._id,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "Delivered") {
      return res.status(400).json({ message: "Cannot cancel a delivered order" });
    }

    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
    history.push({ status: "Cancelled", note: reason || "", timestamp: new Date() });

    const updatedOrder = await Order.findByIdAndUpdate(
      order._id,
      { status: "Cancelled", statusHistory: history },
      { new: true }
    );

    const obj = updatedOrder.toObject();
    obj.id = obj._id;

    res.json({ order: obj, message: "Delivery cancelled" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDeliveryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Packed", "Out for Delivery"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status update" });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      deliveryPartnerId: req.partner._id,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
    history.push({ status, note: `Status updated to ${status}`, timestamp: new Date() });

    const updatedOrder = await Order.findByIdAndUpdate(
      order._id,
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

export const updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const order = await Order.findOne({
      _id: req.params.id,
      deliveryPartnerId: req.partner._id,
      status: { $in: ["Assigned", "Packed", "Out for Delivery"] },
    });

    if (!order) {
      return res.status(404).json({ message: "Active order not found" });
    }

    await Order.findByIdAndUpdate(order._id, {
      liveLocation: { lat, lng, updatedAt: new Date() },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};