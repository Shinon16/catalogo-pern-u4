import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { openapi } from "./docs/openapi.js";
import { crearProductsRouter } from "./routes/products.routes.js";
import { productsRepository as repositorioReal } from "./repositories/products.repository.js";
import { rutaNoEncontrada, manejarErrores } from "./middlewares/errors.js";

// Crea la aplicación Express. Se separa de server.js para que Supertest
// pueda probarla sin abrir un puerto.
export function createApp({ productsRepository = repositorioReal } = {}) {
  const app = express();

  app.use(helmet());
  app.use(cors({
    origin: (process.env.FRONTEND_ORIGIN || "http://localhost:5173").split(",")
  }));
  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }
  app.use(express.json({ limit: "100kb" }));

  // Comprobar que el servidor funciona
  app.get("/health", (req, res) => {
    res.status(200).json({ message: "Backend funcionando correctamente" });
  });

  // Documentación interactiva de la API (Swagger UI)
  app.get("/api/docs.json", (req, res) => res.json(openapi));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi, {
    customSiteTitle: "API Catálogo PERN"
  }));

  // Productos
  app.use("/api/products", crearProductsRouter(productsRepository));

  // Errores
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);

  return app;
}
