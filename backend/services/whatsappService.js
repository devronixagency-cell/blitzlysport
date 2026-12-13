const WHATSAPP_API_VERSION = process.env.WHATSAPP_API_VERSION || "v21.0";

const isConfigured = () =>
  Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

const normalizePhone = (phone) => String(phone || "").replace(/\D/g, "");

const sendMessage = async (to, body) => {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    return { success: false, skipped: true, reason: "WhatsApp API not configured" };
  }

  const recipient = normalizePhone(to);
  if (!recipient) {
    return { success: false, error: "Invalid recipient phone number" };
  }

  const url = `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      ...body,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error("WhatsApp API error:", data);
    return { success: false, error: data.error?.message || "WhatsApp send failed", data };
  }

  return { success: true, data };
};

const sendText = (to, text) =>
  sendMessage(to, { type: "text", text: { preview_url: true, body: text } });

const sendImage = (to, imageUrl, caption = "") => {
  const payload = {
    type: "image",
    image: { link: imageUrl },
  };
  if (caption) {
    payload.image.caption = caption.slice(0, 1024);
  }
  return sendMessage(to, payload);
};

/**
 * Send order notification to admin with product images.
 * Requires WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ADMIN_NUMBER in .env
 */
const sendOrderNotification = async ({ messageText, items = [] }) => {
  const adminNumber = process.env.WHATSAPP_ADMIN_NUMBER || "923020722000";

  if (!isConfigured()) {
    return {
      success: false,
      skipped: true,
      reason: "WhatsApp Business API not configured. Add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to .env",
    };
  }

  const results = { text: null, images: [] };

  results.text = await sendText(adminNumber, messageText);

  for (const item of items) {
    if (!item.imageUrl || !item.imageUrl.startsWith("http")) {
      results.images.push({ item: item.title, skipped: true, reason: "No public image URL" });
      continue;
    }

    const caption = [
      item.title,
      `SKU: #${item.sku || "N/A"} | Size: ${item.size || "N/A"}`,
      `Qty: ${item.quantity || 1} × $${Number(item.price || 0).toFixed(2)}`,
    ].join("\n");

    const imageResult = await sendImage(adminNumber, item.imageUrl, caption);
    results.images.push({ item: item.title, ...imageResult });

    // Small delay to avoid rate limits
    await new Promise((r) => setTimeout(r, 400));
  }

  const anySuccess =
    results.text?.success || results.images.some((img) => img.success);

  return {
    success: anySuccess,
    results,
  };
};

module.exports = {
  isConfigured,
  sendText,
  sendImage,
  sendOrderNotification,
};
