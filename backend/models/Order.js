import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: "DeliveryPartner" },
    paymentMethod: { type: String, required: true },
    isPaid: { type: Boolean, default: false },
    status: { type: String, required: true, default: "Placed" },
    deliveryOtp: { type: String },
    statusHistory: [
      {
        status: { type: String },
        note: { type: String },
        timestamp: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
