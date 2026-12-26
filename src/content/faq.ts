export type Faq = { question: string; answer: string };

/** Only confirmed business information. Anything undecided points the customer to the business. */
export const faqs: Faq[] = [
  {
    question: "How can I place an order?",
    answer:
      "Add the products and pack sizes you want to your cart, then choose “Order via WhatsApp”. A WhatsApp chat opens with your complete order already written out. Check it, add anything you like, and press send. We then confirm availability, final price and delivery charges with you directly.",
  },
  {
    question: "Can I order multiple products together?",
    answer:
      "Yes. Add as many different products and pack sizes as you need. Everything in your cart is sent together in a single WhatsApp message, with each product, pack size and quantity listed.",
  },
  {
    question: "What pack sizes are available?",
    answer:
      "Pack sizes depend on the product. Pulses and whole legumes come in 500 gm and 1 kg packs, grains and millets in 1 kg, 2 kg and 5 kg packs, oils from 200 ml to 5 litres, and jaggery in 500 gm, 500 ml and 950 gm packs. Each product page shows exactly which sizes it comes in.",
  },
  {
    question: "How do I check product prices?",
    answer:
      "Where a price is listed it is shown next to the pack size. Where you see “Price on WhatsApp”, send us your order or an enquiry and we will share the current price before you confirm anything.",
  },
  {
    question: "How can I enquire about delivery?",
    answer:
      "Delivery availability and charges depend on your location and order. Add your delivery city and PIN code on the order review page, or simply ask us on WhatsApp, and we will confirm the details for your address.",
  },
  {
    question: "What is Lakdi Ghana cold pressing?",
    answer:
      "Lakdi Ghana is the traditional wooden press used to extract oil from seeds and nuts. Our coconut, safflower, sunflower and groundnut oils are cold pressed this way.",
  },
  {
    question: "How can I contact the brand?",
    answer: "The quickest way is WhatsApp. You will also find all our current contact details on the Contact page.",
  },
  {
    question: "How do I request a return or refund?",
    answer:
      "Please contact us as soon as possible with your order details and photographs of the product you received. Our Return Policy and Refund Policy pages explain the process, and we will guide you through it on WhatsApp.",
  },
];
