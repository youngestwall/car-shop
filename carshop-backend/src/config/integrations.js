// Payment Gateway Integration Examples

// ===== VNPay Configuration =====
const vnpayConfig = {
  tmnCode: process.env.VNPAY_TMNCODE,
  hashSecret: process.env.VNPAY_HASHSECRET,
  returnUrl: process.env.VNPAY_RETURNURL,
  notifyUrl: process.env.VNPAY_NOTIFYURL,
  endpoint: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
};

// ===== Momo Configuration =====
const momoConfig = {
  endpoint: process.env.MOMO_ENDPOINT,
  partnerId: process.env.MOMO_PARTNERID,
  accessKey: process.env.MOMO_ACCESSKEY,
  secretKey: process.env.MOMO_SECRETKEY,
  partnerName: "CarShop",
  storeId: "CarShop Store",
};

// ===== Stripe Configuration =====
const stripeConfig = {
  secretKey: process.env.STRIPE_SECRET_KEY,
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
};

// ===== Email Configuration =====
const emailConfig = {
  service: "gmail",
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
};

// ===== SMS Configuration (Twilio) =====
const twilioConfig = {
  accountSid: process.env.TWILIO_ACCOUNT_SID,
  authToken: process.env.TWILIO_AUTH_TOKEN,
  phoneNumber: process.env.TWILIO_PHONE_NUMBER,
};

// ===== OAuth Configuration =====
const oauthConfig = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: process.env.GOOGLE_CALLBACK_URL,
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID,
    appSecret: process.env.FACEBOOK_APP_SECRET,
    callbackUrl: process.env.FACEBOOK_CALLBACK_URL,
  },
};

// ===== Cloudinary Configuration =====
const cloudinaryConfig = {
  cloudName: process.env.CLOUDINARY_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET,
};

// ===== AWS S3 Configuration =====
const awsConfig = {
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  bucket: process.env.AWS_S3_BUCKET,
};

module.exports = {
  vnpayConfig,
  momoConfig,
  stripeConfig,
  emailConfig,
  twilioConfig,
  oauthConfig,
  cloudinaryConfig,
  awsConfig,
};
