import "dotenv/config";
import mongoose from "mongoose";
import { User } from "./models.js";
if (!process.argv[2])
  throw Error("Supply the email of your own registered account");
await mongoose.connect(process.env.MONGODB_URI);
const user = await User.findOneAndUpdate(
  { email: process.argv[2].toLowerCase(), active: true, role: "Customer" },
  { role: "Admin", $inc: { version: 1 } },
);
console.log(user ? "Promoted. Sign in again." : "No matching active customer.");
await mongoose.disconnect();
