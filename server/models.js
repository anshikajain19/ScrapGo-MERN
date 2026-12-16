import mongoose from "mongoose";
const { Schema } = mongoose,
  required = { type: String, required: true },
  ref = (name) => ({ type: Schema.Types.ObjectId, ref: name }),
  model = (name, fields) =>
    mongoose.model(
      name,
      new Schema(fields, { timestamps: true, optimisticConcurrency: true }),
    );
export const User = model("User", {
  name: required,
  email: { ...required, unique: true },
  hash: { ...required, select: false },
  role: { ...required, enum: ["Customer", "Collector", "Admin"] },
  mobile: required,
  address: required,
  city: String,
  pin: String,
  business: String,
  areas: [String],
  categories: [String],
  vehicle: String,
  verification: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
  available: { type: Boolean, default: true },
  active: { type: Boolean, default: true },
  version: { type: Number, default: 0 },
});
export const Category = model("Category", {
  name: { ...required, unique: true },
  group: required,
  description: required,
  rate: { type: Number, required: true, min: 0 },
  unit: { ...required, enum: ["kg", "item"] },
  enabled: { type: Boolean, default: true },
  history: [{ rate: Number, at: Date }],
});
export const flow = [
  "Pending",
  "Accepted",
  "Scheduled",
  "On the Way",
  "Collected",
  "Completed",
];
export const Pickup = model("Pickup", {
  customer: { ...ref("User"), required: true, index: true },
  collector: { ...ref("User"), index: true },
  collectorName: String,
  declined: [ref("User")],
  status: {
    ...required,
    enum: [...flow, "Cancelled", "Rejected"],
    index: true,
  },
  history: [{ status: String, at: Date, reason: String }],
  items: [
    {
      category: ref("Category"),
      name: String,
      rate: Number,
      unit: String,
      qty: Number,
      actual: Number,
    },
  ],
  estimate: Number,
  total: Number,
  method: { type: String, enum: ["Cash", "UPI"] },
  paidAt: Date,
  rating: Number,
  review: String,
  date: { ...required, index: true },
  slot: required,
  location: {
    name: String,
    mobile: String,
    house: String,
    street: String,
    locality: String,
    landmark: String,
    city: String,
    pin: String,
    instructions: String,
  },
  description: String,
  photo: String,
  resolution: String,
  demo: { type: String, unique: true, sparse: true },
});
export const Notice = model("Notice", {
  user: { ...ref("User"), index: true },
  message: required,
  read: Boolean,
  demo: { type: String, unique: true, sparse: true },
});
export const Ticket = model("Ticket", {
  user: ref("User"),
  message: required,
  response: String,
  status: { type: String, default: "Open" },
});
