import { dials } from "@/config/dials";

import type { PolicySection } from "./shipping-returns-copy";

// INVENTED wording, for the founder to review -- including the age line and the
// choice of Virginia law, which he has not been asked about. Not legal advice.
export const termsCopy: {
  email: string;
  updated: string;
  sections: PolicySection[];
} = {
  email: dials.contactEmail,
  updated: "December 14, 2026",
  sections: [
    {
      heading: "Using this site",
      bullets: [
        "This site is run by Swamp Magazine. By using it or placing an order, you agree to these terms.",
        "If you are under 18, you need a parent or guardian's permission to order or to send us anything.",
        "Do not misuse the site, try to break into it or interfere with how it works.",
      ],
    },
    {
      heading: "Orders and payment",
      bullets: [
        "Prices are in US dollars. Payment is taken when you place your order.",
        "Every piece is made to order.",
        `Ordering opens for ${dials.orderWindowDays} days at a time. It closes at the end of those ${dials.orderWindowDays} days or after ${dials.orderCapacity} orders, whichever comes first.`,
        "We may cancel and refund an order if we cannot make it or if there is an error in its price or description.",
        "Pieces are printed by hand, so each one may differ slightly from its photos.",
      ],
    },
    {
      heading: "Shipping and returns",
      bullets: [
        "We ship only within the continental United States. Campus pickup is also available.",
        "Our Shipping & Returns page, linked at the bottom of this page, is part of these terms.",
      ],
    },
    {
      heading: "Our work",
      bullets: [
        "The designs, photos, films, text and logos on this site belong to Swamp Magazine or the people who made them.",
        "Please do not copy, reprint or sell them without our written permission.",
      ],
    },
    {
      heading: "What you send us",
      bullets: [
        "Only send photos, work and ideas that are yours to share.",
        "Your work stays yours. We will ask before we publish or produce any of it.",
        "Sending something does not guarantee a reply, a role or payment.",
      ],
    },
    {
      heading: "Emails and texts",
      bullets: [
        "If you join the mailing list, we may send you news about drops. If you give us your phone number, we may text you too.",
        "Unsubscribe from emails at any time, or reply STOP to a text. Message and data rates may apply.",
      ],
    },
    {
      heading: "Liability",
      bullets: [
        "The site is provided as is. We cannot promise it will always be available or free of errors.",
        "As far as the law allows, we are not liable for indirect losses, and our total liability for an order is limited to what you paid for it.",
        "Nothing here takes away rights that the law gives you.",
      ],
    },
    {
      heading: "Law and changes",
      bullets: [
        "These terms are governed by the laws of Virginia.",
        "We may update these terms. The version posted when you order is the one that applies to that order.",
      ],
    },
  ],
};
