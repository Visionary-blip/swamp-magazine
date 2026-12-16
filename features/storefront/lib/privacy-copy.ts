import { dials } from "@/config/dials";

import type { PolicySection } from "./shipping-returns-copy";

// INVENTED wording, for the founder to review. Each line describes what the code
// does today, so change it here when what is collected or who handles it
// changes. Not legal advice.
export const privacyCopy: {
  email: string;
  updated: string;
  sections: PolicySection[];
} = {
  email: dials.contactEmail,
  updated: "December 16, 2026",
  sections: [
    {
      heading: "What we collect",
      bullets: [
        "Orders: your name, email address, what you bought and, if we ship it, your shipping address.",
        "Payments: your card or wallet details go straight to Stripe. We never see or store your card number.",
        "The mailing list: your email address and, if you give it, your phone number.",
        "The waitlist: your email address and size, so we can tell you about open spots.",
        "Get Involved forms: your name, contact details, location and whatever else you send us, including photos. The model form also asks for your gender.",
        "Time on the site: which pages are viewed and for how long, under a random number that lasts until you close the tab. It is not linked to your name or orders.",
        "Visits: our hosting provider records standard technical information, such as your IP address and browser.",
      ],
    },
    {
      heading: "How we use it",
      bullets: [
        "To take, fulfill and support your order.",
        "To send you news about drops if you asked for it.",
        "To review what you send us and to contact you about it.",
        "To run the site, keep it secure and meet our legal duties.",
      ],
    },
    {
      heading: "Who sees it",
      bullets: [
        "We do not sell your personal information.",
        "We share it only with the services that run the shop: Stripe for payments, Supabase for storage, Vercel for hosting and Resend for email.",
        "We may also share it if the law requires it.",
      ],
    },
    {
      heading: "Cookies and storage",
      bullets: [
        "Your browser stores your cart and display settings on your device.",
        "Stripe may set cookies at checkout to prevent fraud.",
        "We do not use advertising trackers or outside analytics services.",
      ],
    },
    {
      heading: "Your choices",
      bullets: [
        "Leave the mailing list at any time with the unsubscribe link, or by replying and asking us to stop.",
        "Email us to see, correct or delete the information we hold about you. We may need to keep order records for tax and accounting.",
        "We keep information only as long as we need it for the reasons above.",
      ],
    },
    {
      heading: "Children",
      bullets: [
        "This site is not meant for children under 13, and we do not knowingly collect their information.",
      ],
    },
    {
      heading: "Changes",
      bullets: [
        "If this policy changes, we will post the new version here with a new date.",
      ],
    },
  ],
};
