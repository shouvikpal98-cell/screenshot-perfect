/**
 * Draft policy text. Edit it in the admin area (Policies) without touching code.
 *
 * Format: "## Heading" starts a section, "- item" is a bullet, a blank line separates
 * paragraphs. Text in [[double brackets]] is a decision the business still has to make;
 * it is highlighted on the page until it is replaced. {{brand}} becomes the brand name.
 */
export type PolicySlug =
  | "privacy-policy"
  | "return-policy"
  | "refund-policy"
  | "shipping-policy"
  | "terms-and-conditions"
  | "terms-of-use";

export type PolicyDraft = { slug: PolicySlug; title: string; summary: string; updated: string; body: string };

const UPDATED = "2026-12-26";

export const policyDrafts: Record<PolicySlug, PolicyDraft> = {
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary: "What information we receive when you browse, enquire or order, and how it is used.",
    updated: UPDATED,
    body: `## Overview
This policy explains how {{brand}} handles the information you share when you use this website, send an enquiry or place an order with us on WhatsApp.

## Information collected through enquiries
When you contact us or place an order, we receive the details you choose to share. These may include:
- Your name
- Your phone number and WhatsApp profile name
- Your delivery city, PIN code and delivery address
- The products, pack sizes and quantities you ask about
- Any instructions or messages you send us

## Cart storage
Your cart is saved only in your own browser, using local storage, so that it is still there when you return or refresh the page. Your cart is not sent to us until you choose to send your order on WhatsApp. You can clear it at any time from the cart page or by clearing your browser data.

## Customer contact details
We use your contact details only to respond to your enquiry, confirm and deliver your order, and handle any return, refund or quality concern connected to it.

## WhatsApp communication
Orders and enquiries are sent through WhatsApp, a service provided by Meta. This website only prepares a message for you; nothing is sent until you press send in WhatsApp. Messages you send us are also subject to WhatsApp's own terms and privacy policy.

## Purpose of data collection
We use the information you share to:
- Confirm product availability, prices and delivery charges
- Process, pack and deliver your order
- Respond to questions, complaints, returns and refund requests
- Keep the business records we are required to keep

We do not sell your personal information.

## Data retention and deletion requests
We keep order and enquiry information for [[retention period to be confirmed by the business]], or longer where the law requires it. You may ask us to correct or delete the personal information we hold about you by contacting us. We will act on your request unless we are required to keep the information.

## Third-party services
We rely on a small number of service providers to run this website and our business, such as website hosting, WhatsApp for messaging, and delivery partners who need your name, phone number and address to deliver your order. [[List of delivery partners and other services to be confirmed by the business.]]

## Changes to this policy
We may update this policy from time to time. The date at the top of the page shows when it was last revised.`,
  },
  "return-policy": {
    slug: "return-policy",
    title: "Return Policy",
    summary: "What to do if something arrives damaged, incorrect, incomplete or not as expected.",
    updated: UPDATED,
    body: `## Overview
We want every order from {{brand}} to reach you in good condition. Because our products are food items, returns are handled case by case. Please contact us on WhatsApp as soon as you notice a problem.

## Damaged products
If a product arrives damaged, leaking or with broken packaging, tell us within [[reporting window to be confirmed by the business]] of delivery and share photographs of the product and the outer package.

## Incorrect products
If you receive a product or pack size different from the one confirmed on WhatsApp, let us know within [[reporting window to be confirmed by the business]]. Please keep the product unopened.

## Missing items
If an item confirmed in your order is missing from the delivery, contact us within [[reporting window to be confirmed by the business]] with a photograph of everything you received.

## Product quality complaints
If you have a concern about the quality of a product, contact us with a description of the issue and photographs. We review every quality complaint individually.

## Evidence requirements
To help us resolve the matter quickly, please share:
- Your name and the date of your order
- Clear photographs or a short video of the product and its packaging
- A photograph of the outer package as delivered
- A short description of the problem

## Return eligibility
[[Return eligibility to be confirmed by the business: which products can be returned, in what condition, within what period, and who arranges and pays for return transport.]]

Opened or partly used food products can generally not be returned unless there is a quality concern.

## How returns are resolved
Once we have reviewed your request we will confirm on WhatsApp whether we will replace the product, arrange a return, or issue a refund under our Refund Policy.`,
  },
  "refund-policy": {
    slug: "refund-policy",
    title: "Refund Policy",
    summary: "When refunds apply, how they are processed and how to cancel an order.",
    updated: UPDATED,
    body: `## Overview
This policy explains when {{brand}} issues refunds and how they are processed. It should be read together with our Return Policy.

## When a refund may apply
A refund or replacement may be offered when:
- A product arrives damaged
- An incorrect product or pack size is delivered
- An item you paid for is missing from your delivery
- A product quality complaint is accepted after review
- An order you have paid for is cancelled before dispatch

## Evidence requirements
We ask for your order details and photographs of the product and packaging before approving a refund. See our Return Policy for the full list.

## Refund processing
Approved refunds are made to [[refund method to be confirmed by the business]] within [[refund timeline to be confirmed by the business]] of approval. We will confirm the amount and method with you on WhatsApp.

## Cancellation requests
To cancel an order, message us on WhatsApp as early as possible. [[Cancellation rules to be confirmed by the business: until what stage an order can be cancelled and whether any charges apply.]]

## Non-refundable situations
[[Non-refundable situations to be confirmed by the business.]]

## Questions
If you are unsure whether your situation qualifies, contact us and we will help.`,
  },
  "shipping-policy": {
    slug: "shipping-policy",
    title: "Shipping and Delivery Policy",
    summary: "Where we deliver, how orders are confirmed and dispatched, and what happens if a delivery goes wrong.",
    updated: UPDATED,
    body: `## Delivery availability
Delivery availability depends on your location. Share your delivery city and PIN code with your order and we will confirm whether we can deliver to you. [[Delivery areas to be confirmed by the business.]]

## Order confirmation
An order is confirmed only after we have replied on WhatsApp confirming product availability, the final price and the delivery charge, and you have agreed to them. Sending a cart from this website is a request, not a confirmed order.

## Dispatch timelines
[[Dispatch and delivery timelines to be confirmed by the business.]] We will tell you the expected dispatch date when we confirm your order.

## Shipping charges
Shipping charges depend on your location and the weight of your order. [[Shipping charges to be confirmed by the business.]] The delivery charge for your order is always confirmed on WhatsApp before you agree to it.

## Delivery issues
Please make sure the name, phone number and address you give us are complete and correct. If your delivery is delayed, arrives damaged or does not arrive, contact us on WhatsApp with your order details and we will follow up with the delivery partner.

If a delivery fails because the address was incorrect or nobody was available to receive it, [[re-delivery terms to be confirmed by the business]].`,
  },
  "terms-and-conditions": {
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    summary: "The terms that apply when you order products from us.",
    updated: UPDATED,
    body: `## About these terms
These terms apply to orders placed with {{brand}} through this website and WhatsApp. By placing an order you agree to them.

## Product availability
All products are subject to availability. Farm produce is seasonal and stock can change. We confirm availability for every order on WhatsApp.

## Pricing confirmation
Prices shown on the website, where shown, are indicative. Where a product shows “Price on WhatsApp”, the price is shared when you enquire. The final price and delivery charge for your order are the ones we confirm on WhatsApp before you agree to the order.

## WhatsApp order acceptance
Sending us a cart or a message is an offer to buy. An order is accepted only when we confirm it on WhatsApp. We may decline an order, for example if a product is unavailable or we cannot deliver to your location.

## Payment
[[Accepted payment methods and payment timing to be confirmed by the business.]]

## Product information
We describe our products as accurately as we can. Photographs are for illustration; colour, size and appearance of natural farm produce vary from batch to batch. Nothing on this website is medical or nutritional advice.

## Order cancellation
You may ask to cancel an order on WhatsApp. Cancellations and refunds are handled under our Refund Policy.

## Customer responsibilities
You agree to:
- Give accurate contact and delivery details
- Be available to receive your delivery
- Check your order on delivery and report any problem promptly
- Store products appropriately after delivery

## Intellectual property
The brand name, logo, text, photographs and design of this website belong to {{brand}} or its licensors and may not be used without permission.

## Limitation of liability
[[Limitation of liability wording to be confirmed by the business with its legal adviser.]]

## Applicable law
These terms are governed by the laws of India. [[Jurisdiction for disputes to be confirmed by the business.]]`,
  },
  "terms-of-use": {
    slug: "terms-of-use",
    title: "Terms of Use",
    summary: "The rules for using this website.",
    updated: UPDATED,
    body: `## Using this website
This website is provided by {{brand}} so that you can learn about our products and prepare an order or enquiry. By using it you agree to these terms.

## Acceptable use
Please do not:
- Use the website for any unlawful purpose
- Attempt to interfere with or gain unauthorised access to the website
- Copy, scrape or republish its content without permission
- Send false, misleading or abusive enquiries

## Website content
We try to keep product information, pack sizes and availability up to date, but the website may occasionally contain errors or be out of date. Availability, prices and delivery are always confirmed on WhatsApp.

## Your cart
Your cart is stored in your own browser. It may be lost if you clear your browser data or switch devices.

## Links to other services
The website links to WhatsApp and may link to other third-party services. We are not responsible for their content or practices.

## Intellectual property
All content on this website belongs to {{brand}} or its licensors.

## Changes
We may change the website or these terms at any time. The date at the top of the page shows when the terms were last revised.

## Applicable law
These terms are governed by the laws of India. [[Jurisdiction for disputes to be confirmed by the business.]]`,
  },
};

export const policyOrder: PolicySlug[] = ["privacy-policy", "return-policy", "refund-policy", "shipping-policy", "terms-and-conditions", "terms-of-use"];

export function isPolicySlug(value: string): value is PolicySlug {
  return value in policyDrafts;
}
