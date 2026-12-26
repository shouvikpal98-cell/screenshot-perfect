import { describe, expect, it } from "vitest";

import { cartTotals, searchProducts, sortProducts, variantPriceLabel, type Category, type Product } from "@/lib/catalog";
import { buildOrderMessage, normalizeWhatsappNumber, whatsappUrl } from "@/lib/whatsapp";

const product = (name: string, categorySlug: string, altNames: string[], sizes: [string, number | null][], sortOrder = 0): Product => ({
  id: name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  categorySlug,
  description: "",
  processing: null,
  storage: null,
  altNames,
  variants: sizes.map(([size, price]) => ({ size, price, available: true })),
  images: [],
  featured: false,
  sortOrder,
  status: "active",
});

const categories: Category[] = [
  { slug: "pulses", name: "Pulses & Dals", blurb: "", sortOrder: 1, imageUrl: null },
  { slug: "oils", name: "Cold-Pressed Oils", blurb: "", sortOrder: 2, imageUrl: null },
];
const mung = product("Residue Free Gavran Mung Dal", "pulses", ["moong"], [["500 gm", null], ["1 kg", null]], 1);
const tur = product("Residue Free Gavran Tur Dal", "pulses", ["toor"], [["1 kg", 180]], 2);
const groundnut = product("Cold Pressed / Lakdi Ghana Groundnut Oil", "oils", ["peanut"], [["1 lit", 320], ["5 lit", 1500]], 3);
const all = [mung, tur, groundnut];

describe("WhatsApp order message", () => {
  it("lists every cart line with pack size, quantity and the total item count", () => {
    const message = buildOrderMessage([
      { name: "Residue Free Gavran Mung Dal", size: "1 kg", quantity: 2 },
      { name: "Cold Pressed Groundnut Oil", size: "5 lit", quantity: 1 },
      { name: "Natural Jaggery Powder", size: "500 gm", quantity: 2 },
    ]);
    expect(message.startsWith("Hello, I would like to place an order.")).toBe(true);
    expect(message).toContain("1. Residue Free Gavran Mung Dal\n   Pack Size: 1 kg\n   Quantity: 2");
    expect(message).toContain("2. Cold Pressed Groundnut Oil\n   Pack Size: 5 lit\n   Quantity: 1");
    expect(message).toContain("3. Natural Jaggery Powder\n   Pack Size: 500 gm\n   Quantity: 2");
    expect(message).toContain("Total Items: 5");
    expect(message).toContain("Please confirm product availability, final price and delivery charges.");
  });

  it("includes customer details only when they were entered", () => {
    const lines = [{ name: "Natural Jaggery Block", size: "950 gm", quantity: 1 }];
    const bare = buildOrderMessage(lines, { name: "  ", city: "" });
    expect(bare).not.toContain("Customer Name");
    expect(bare).not.toContain("Delivery City");
    expect(bare).not.toContain("PIN Code");
    const full = buildOrderMessage(lines, { name: "Asha", city: "Pune", pin: "411001", notes: "Call before delivery" });
    expect(full).toContain("Customer Name: Asha");
    expect(full).toContain("Delivery City: Pune");
    expect(full).toContain("PIN Code: 411001");
    expect(full).toContain("Additional Instructions: Call before delivery");
  });
});

describe("WhatsApp link", () => {
  it("is not created when no valid number is configured", () => {
    expect(whatsappUrl("", "hi")).toBeNull();
    expect(whatsappUrl("12345", "hi")).toBeNull();
    expect(normalizeWhatsappNumber(undefined)).toBeNull();
  });

  it("uses the international number and a URL-encoded message", () => {
    expect(whatsappUrl("+91 98765 43210", "Hello & welcome\nLine 2")).toBe("https://wa.me/919876543210?text=Hello%20%26%20welcome%0ALine%202");
  });
});

describe("prices", () => {
  it("shows Price on WhatsApp instead of inventing a price", () => {
    expect(variantPriceLabel({ size: "1 kg", price: null, available: true })).toBe("Price on WhatsApp");
    expect(variantPriceLabel({ size: "1 kg", price: 180, available: true })).toBe("₹180");
  });

  it("never reports a full total when any line has no price", () => {
    const none = cartTotals([{ quantity: 2, price: null }]);
    expect(none).toMatchObject({ itemCount: 2, allPriced: false, anyPriced: false, pricedSubtotal: 0 });
    const mixed = cartTotals([
      { quantity: 2, price: 180 },
      { quantity: 1, price: null },
    ]);
    expect(mixed).toMatchObject({ itemCount: 3, allPriced: false, anyPriced: true, pricedSubtotal: 360 });
    const full = cartTotals([
      { quantity: 2, price: 180 },
      { quantity: 1, price: 320 },
    ]);
    expect(full).toMatchObject({ allPriced: true, pricedSubtotal: 680 });
  });

  it("sorts by price with unpriced products last in both directions", () => {
    expect(sortProducts(all, "price-asc").map((p) => p.name)).toEqual([tur.name, groundnut.name, mung.name]);
    expect(sortProducts(all, "price-desc").map((p) => p.name)).toEqual([groundnut.name, tur.name, mung.name]);
  });
});

describe("product search", () => {
  const names = (query: string) => searchProducts(all, categories, query).map((p) => p.name);

  it("matches alternative names", () => {
    expect(names("moong")).toEqual([mung.name]);
    expect(names("Toor")).toEqual([tur.name]);
    expect(names("peanut")).toEqual([groundnut.name]);
  });

  it("matches product names, categories and pack sizes", () => {
    expect(names("lakdi ghana")).toEqual([groundnut.name]);
    expect(names("cold pressed")).toEqual([groundnut.name]);
    expect(names("dals")).toEqual([mung.name, tur.name]);
    expect(names("5 lit")).toEqual([groundnut.name]);
  });

  it("returns nothing for an empty or unmatched search", () => {
    expect(names("   ")).toEqual([]);
    expect(names("quinoa")).toEqual([]);
  });
});
