import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    documentCode: {
      type: String,
      unique: true,
      required: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    documentType: {
      type: String,
      enum: [
        "registration_certificate",
        "inspection_report",
        "insurance_document",
        "contract",
        "receipt",
        "invoice",
        "license",
        "id_card",
        "passport",
        "driver_license",
        "warranty",
        "other",
      ],
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSize: Number,
    fileType: String,
    documentDate: Date,
    expiryDate: Date,
    documentNumber: String,
    issuedBy: String,
    status: {
      type: String,
      enum: ["valid", "expired", "pending_verification"],
      default: "pending_verification",
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    verificationDate: Date,
    notes: String,
    metadata: mongoose.Schema.Types.Mixed,
  },
  {
    timestamps: true,
  }
);

// Indexes
documentSchema.index({ documentCode: 1 });
documentSchema.index({ documentType: 1 });
documentSchema.index({ customerId: 1 });
documentSchema.index({ orderId: 1 });
documentSchema.index({ status: 1 });

export default mongoose.model("Document", documentSchema);
