import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import DeliveryPartner from "../models/DeliveryPartner.js";
import bcrypt from "bcrypt";

export const getAdminStats = async (req, res) => {
  try {
    const orderQuery = {
      $not: {
        $and: [{ paymentMethod: "card" }, { isPaid: false }]
      }
    };

    const [totalOrders, totalUsers, totalProducts, outOfStock, totalPartners, recentOrders] = await Promise.all([
      Order.countDocuments(orderQuery),
      User.countDocuments(),
      Product.countDocuments(),
      Product.countDocuments({ stock: 0 }),
      DeliveryPartner.countDocuments(),
      Order.find(orderQuery)
        .sort({ createdAt: -1 })
        .limit(8)
        .populate("userId", "name email")
        .populate("deliveryPartnerId", "name phone")
    ]);

    const formattedOrders = recentOrders.map((ord) => {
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

    res.json({
      totalOrders,
      totalUsers,
      totalProducts,
      outOfStock,
      totalPartners,
      recentOrders: formattedOrders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDeliveryPartners = async (req, res) => {
  try {
    const partners = await DeliveryPartner.find().sort({ createdAt: -1 });
    const formattedPartners = partners.map((p) => {
      const obj = p.toObject();
      obj.id = obj._id;
      return obj;
    });
    res.json({ partners: formattedPartners });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createDeliveryPartner = async (req, res) => {
  try {
    const { name, email, password, phone, vehicleType } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const partner = await DeliveryPartner.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      vehicleType
    });

    const obj = partner.toObject();
    obj.id = obj._id;

    res.status(201).json({ partner: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDeliveryPartner = async (req, res) => {
  const { name, phone, vehicleType, isActive } = req.body;
  const data = {};
  if (name) data.name = name;
  if (phone) data.phone = phone;
  if (vehicleType) data.vehicleType = vehicleType;
  if (isActive !== undefined) data.isActive = isActive;

  try {
    const partner = await DeliveryPartner.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }
    const obj = partner.toObject();
    obj.id = obj._id;
    res.json({ partner: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const assignDeliveryPartner = async (req, res) => {
  try {
    const { partnerId } = req.body;

    const order = await Order.findById(req.params.id);
    const partner = await DeliveryPartner.findById(partnerId);

    if (!order || !partner) {
      return res.status(404).json({ message: "Order or Partner not found" });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    let status = order.status;
    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];

    if (order.status === "Placed" || order.status === "Confirmed") {
      status = "Assigned";
      history.push({
        status: "Assigned",
        note: `Assigned to ${partner.name}`,
        timestamp: new Date()
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      order._id,
      { deliveryPartnerId: partner._id, deliveryOtp: otp, status, statusHistory: history },
      { new: true }
    );

    const obj = updatedOrder.toObject();
    obj.id = obj._id;

    res.json({ order: obj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};