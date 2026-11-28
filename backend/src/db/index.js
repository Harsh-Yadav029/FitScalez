import dns from "node:dns";
import mongoose from "mongoose";

// Use public DNS resolvers so mongodb+srv SRV lookups work on networks whose router/ISP DNS refuses SRV queries
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  const baseUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const dbName = process.env.DB_NAME || "atlas_studio";
  const connectionInstance = await mongoose.connect(baseUri, { dbName });
  console.log(`MongoDB connected: ${connectionInstance.connection.host}`);
};

export default connectDB;
