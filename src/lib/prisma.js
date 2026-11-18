import { DATABASE_URL } from "../config/env.js";
import pkg from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const { PrismaClient } = pkg;

const adapter = new PrismaBetterSqlite3({
  url: DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
