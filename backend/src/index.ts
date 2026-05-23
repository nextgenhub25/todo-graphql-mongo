import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

import graphqlUploadExpress from "graphql-upload/graphqlUploadExpress.mjs";

import { connectDB } from "./config/db";
import { schema } from "./graphql/schema";
import { getContext } from "./config/context";

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 7200;

app.use(
  cors({
    origin: "http://localhost:3300",
    credentials: true,
  })
);

// ✅ upload middleware FIRST
app.use(
  "/graphql",
  graphqlUploadExpress({
    maxFileSize: 10000000,
    maxFiles: 5,
  })
);

// ✅ THEN json parser
app.use(express.json());

app.use("/uploads", express.static("uploads"));

async function startServer() {
  const server = new ApolloServer({
    schema,
    csrfPrevention: false,
  });

  await server.start();

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: getContext,
    })
  );

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(error);
});