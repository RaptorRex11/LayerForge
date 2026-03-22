import { Clock, Package, Truck, CheckCircle } from "lucide-react";

export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const BUILD_VOLUME = { length: 260, width: 260, height: 260 };

export const NEXT_STATES = {
  "Pending Review": [],
  "Awaiting Payment": [],
  "In Queue": ["Printing"],
  Printing: ["Shipped"],
  Shipped: ["Delivered"],
  Delivered: [],
};

export const calcPrice = (length, width, height, material) => {
  const l = Number(length);
  const w = Number(width);
  const h = Number(height);
  if (!l || !w || !h) return 0;

  const volumeCm3 = (l * w * h) / 1000;
  const effectiveVolume = volumeCm3 * 0.2;
  const gramsUsed = effectiveVolume * 1.24;
  const materialCost = (gramsUsed / 1000) * 22;
  const materialMultiplier = material === "PLA-CF" ? 1.6 : 1;

  const rawPrice = materialCost * 2.0 * materialMultiplier;
  return Math.max(5, Math.round(rawPrice + 2));
};

export const getStatusColor = (status) => {
  switch (status) {
    case "Pending Review":
      return "bg-amber-50 text-amber-800 border border-amber-200";
    case "Awaiting Payment":
      return "status-awaiting-payment border border-orange-200";
    case "Rejected":
      return "bg-red-50 text-red-800 border border-red-200";
    case "In Queue":
      return "status-in-queue border border-navy-200";
    case "Printing":
      return "status-printing border border-steel-300";
    case "Shipped":
      return "status-shipped border border-navy-300";
    case "Delivered":
      return "status-delivered border border-orange-200";
    default:
      return "bg-slate-100 text-slate-800";
  }
};

export const getStatusIcon = (status) => {
  switch (status) {
    case "Pending":
    case "Pending Review":
      return Clock;
    case "In Queue":
    case "Printing":
      return Package;
    case "Shipped":
      return Truck;
    case "Delivered":
      return CheckCircle;
    default:
      return null;
  }
};
