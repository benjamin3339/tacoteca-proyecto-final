import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/authRoutes.js";
import productRouter from "./routes/productRoutes.js";
import uploadRouter from "./routes/uploadRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import addressRouter from "./routes/addressRoutes.js";
import adminRouter from "./routes/adminRouter.js";
import deliveryPartnerRouter from "./routes/deliveryPartnerRoutes.js";
import { stripeWebhook } from "./controllers/webhooks.js";

// Nota sobre Inngest: Si tu tutor usa "Inngest" para tareas en segundo plano (background jobs),
// puedes descomentar las siguientes dos líneas si decides instalarlo y usarlo. 
// De lo contrario, puedes ignorarlo o removerlo si no lo implementas en Mongoose.
// import { serve } from "inngest/express";
// import { inngest, functions } from "./inngest/index.js";

const app = express();

// Webhook de Stripe (Debe ir ANTES de express.json() para que reciba los datos crudos)
app.post(
  "/api/stripe",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

// Middlewares globales requeridos
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 5000;

// Ruta base de prueba
app.get("/", (req, res) => {
  res.send("Server is Live!");
});

// Registro de las rutas de tu API REST (Patrón MVC)
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/orders", orderRouter);
app.use("/api/addresses", addressRouter);
app.use("/api/admin", adminRouter);
app.use("/api/delivery", deliveryPartnerRouter);

// Si usas Inngest, descomenta esta línea:
// app.use("/api/inngest", serve({ client: inngest, functions }));

// Middleware global para manejo de errores
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: error.message });
});

// Arrancar el servidor
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});