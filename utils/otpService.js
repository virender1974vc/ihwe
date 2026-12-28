const crypto = require("crypto");
const axios = require("axios");
const aisensy = require("./aisensyService");

// OTP generate - cryptographically secure 4 digit OTP
const generateOtp = () => crypto.randomInt(1000, 10000).toString();

// Send OTP on WhatsApp/SMS
const sendOtpWhatsapp = async (mobile, otp) => {
  const aisensyResult = await aisensy.sendTemplate({
    campaignEnvKey: "AISENSY_CAMPAIGN_OTP",
    phone: mobile,
    templateParams: [otp],
    buttonValue: otp
  });
  if (aisensyResult.success) return aisensyResult;
  if (!aisensyResult.skipped) {
    console.warn(`[otpService] AiSensy OTP attempt failed, falling back to Opus: ${aisensyResult.error || aisensyResult.reason}`);
  }

  const apiKey = (process.env.OPUS_API_KEY || "").trim();
  if (!apiKey) {
    return { success: false, error: "OPUS_API_KEY is not configured" };
  }

  const msg = `Your Health & Wellness Expo login OTP is ${otp}. Valid for 1 minute.`;
  const url = `https://api.opustechnology.in/wapp/v2/api/send?apikey=${apiKey}&mobile=${encodeURIComponent(mobile)}&msg=${encodeURIComponent(msg)}`;

  const res = await axios.get(url, { timeout: 15000 });
  const data = res.data || {};
  const apiStatus = String(data.status || data.Status || data.success || "").toLowerCase();
  const apiCode = Number(data.statuscode ?? data.statusCode ?? 0);
  if (
    (apiStatus && ["false", "failed", "fail", "error", "0"].includes(apiStatus)) ||
    (Number.isFinite(apiCode) && apiCode >= 400)
  ) {
    return { success: false, error: data.msg || data.message || "WhatsApp API rejected" };
  }
  return { success: true, data };
};

module.exports = { generateOtp, sendOtpWhatsapp };
