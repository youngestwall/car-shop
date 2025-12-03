import axios from "axios";
import qs from "qs";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

// VNPay Configuration
export const createVNPayPayment = async (orderInfo) => {
  const { orderId, amount, returnUrl, ipAddress } = orderInfo;

  const params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: process.env.VNPAY_TMNCODE,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: orderId,
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
    vnp_OrderType: "other",
    vnp_Amount: amount * 100,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ipAddress,
    vnp_CreateDate: new Date()
      .toISOString()
      .replace(/[-:T.]/g, "")
      .slice(0, 14),
  };

  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {});

  const signData = qs.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac("sha512", process.env.VNPAY_HASHSECRET);
  const signature = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  const paymentUrl = `${process.env.VNPAY_URL}/payexpress?${signData}&vnp_SecureHash=${signature}`;

  return {
    paymentUrl,
    params: sortedParams,
  };
};

export const verifyVNPayResponse = (query) => {
  const vnpParams = { ...query };
  const secureHash = vnpParams.vnp_SecureHash;
  delete vnpParams.vnp_SecureHash;
  delete vnpParams.vnp_SecureHashType;

  const sortedParams = Object.keys(vnpParams)
    .sort()
    .reduce((acc, key) => {
      acc[key] = vnpParams[key];
      return acc;
    }, {});

  const signData = qs.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac("sha512", process.env.VNPAY_HASHSECRET);
  const computedHash = hmac
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  return secureHash === computedHash;
};

// MoMo Configuration
export const createMoMoPayment = async (orderInfo) => {
  const { orderId, amount, returnUrl, description } = orderInfo;

  const requestId = `${Date.now()}`;
  const orderIdMoMo = `${orderId}_${Date.now()}`;

  const rawSignature = `accessKey=${process.env.MOMO_ACCESS_KEY}&amount=${amount}&description=${description}&ipnUrl=${returnUrl}&orderId=${orderIdMoMo}&orderInfo=${description}&partnerCode=${process.env.MOMO_PARTNER_CODE}&redirectUrl=${returnUrl}&requestId=${requestId}&requestType=captureWallet`;

  const signature = crypto
    .createHmac("sha256", process.env.MOMO_SECRET_KEY)
    .update(rawSignature)
    .digest("hex");

  const requestBody = {
    partnerCode: process.env.MOMO_PARTNER_CODE,
    partnerName: "CarShop",
    storeId: "123456",
    requestId,
    amount,
    orderId: orderIdMoMo,
    orderInfo: description,
    redirectUrl: returnUrl,
    ipnUrl: returnUrl,
    requestType: "captureWallet",
    signature,
    lang: "vi",
  };

  try {
    const response = await axios.post(
      "https://test-payment.momo.vn/v3/gateway/api/create",
      requestBody
    );
    return response.data;
  } catch (error) {
    console.error("✗ MoMo payment error:", error);
    throw error;
  }
};

// Stripe Configuration
export const createStripePayment = (stripe) => {
  return {
    createPaymentIntent: async (amount, currency = "usd", metadata = {}) => {
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100),
          currency,
          metadata,
        });
        return paymentIntent;
      } catch (error) {
        console.error("✗ Stripe payment error:", error);
        throw error;
      }
    },
    createPaymentSession: async (orderInfo) => {
      try {
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: orderInfo.carName,
                  description: orderInfo.description,
                },
                unit_amount: Math.round(orderInfo.amount * 100),
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: orderInfo.successUrl,
          cancel_url: orderInfo.cancelUrl,
          metadata: {
            orderId: orderInfo.orderId,
            customerId: orderInfo.customerId,
          },
        });
        return session;
      } catch (error) {
        console.error("✗ Stripe session error:", error);
        throw error;
      }
    },
  };
};
