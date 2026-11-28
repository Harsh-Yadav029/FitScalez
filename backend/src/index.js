import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { seedContent } from "./db/seedContent.js";
import { app } from "./app.js";
import { User } from "./models/user.model.js";

dotenv.config({ path: "./.env" });

const seedDefaultAdmin = async () => {
  const existingAdmin = await User.findOne({ role: "admin" });
  if (existingAdmin) return;

  await User.create({
    username: process.env.ADMIN_USERNAME || "admin",
    email: process.env.ADMIN_EMAIL || "admin@fitscalez.com",
    password: process.env.ADMIN_PASSWORD || "ChangeMe123!",
    fullName: "Fitscalez Admin",
    role: "admin",
  });
  console.log("Seeded default admin account from environment variables.");
};

const port = process.env.PORT || 8000;

connectDB()
  .then(async () => {
    await seedDefaultAdmin();
    await seedContent();
    app.listen(port, () => {
      console.log(`Atlas Studio backend listening on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
