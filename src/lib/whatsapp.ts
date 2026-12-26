/** WhatsApp click-to-chat helpers. Nothing is ever sent automatically. */

export type OrderLine = { name: string; size: string; quantity: number; price?: number | null };
export type OrderDetails = { name?: string; city?: string; pin?: string; notes?: string };

/** Returns digits only when the number is a plausible international number, otherwise null. */
export function normalizeWhatsappNumber(raw: string | null | undefined): string | null {
  const digits = (raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function whatsappUrl(rawNumber: string | null | undefined, message: string): string | null {
  const number = normalizeWhatsappNumber(rawNumber);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function buildOrderMessage(lines: OrderLine[], details: OrderDetails = {}): string {
  const out: string[] = ["Hello, I would like to place an order.", "", "Order Details:", ""];
  lines.forEach((line, index) => {
    out.push(`${index + 1}. ${line.name}`);
    out.push(`   Pack Size: ${line.size}`);
    out.push(`   Quantity: ${line.quantity}`);
    if (typeof line.price === "number") out.push(`   Listed Price: ${formatRupees(line.price)} each`);
    out.push("");
  });
  out.push(`Total Items: ${lines.reduce((sum, line) => sum + line.quantity, 0)}`);

  const customer: string[] = [];
  const name = details.name?.trim();
  const city = details.city?.trim();
  const pin = details.pin?.trim();
  const notes = details.notes?.trim();
  if (name) customer.push(`Customer Name: ${name}`);
  if (city) customer.push(`Delivery City: ${city}`);
  if (pin) customer.push(`PIN Code: ${pin}`);
  if (notes) customer.push(`Additional Instructions: ${notes}`);
  if (customer.length > 0) out.push("", ...customer);

  out.push("", "Please confirm product availability, final price and delivery charges.", "", "Thank you.");
  return out.join("\n");
}

export function buildEnquiryMessage(brandName: string, productName?: string, size?: string): string {
  if (productName) {
    return `Hello ${brandName}, I would like to know more about ${productName}${size ? ` (${size})` : ""}. Please share the price and availability.`;
  }
  return `Hello ${brandName}, I have an enquiry about your products.`;
}
