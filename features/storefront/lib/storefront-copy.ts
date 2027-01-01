// The storefront's words, apart from the markup, so the founder can review the
// voice without reading a component -- same register and the same LIFTED /
// INVENTED flagging as features/checkout/lib/order-copy.ts.
//
// Direction A ("the store as an A24 film page") added one line that is not yet
// his: see `issueDate`.

export const storefrontCopy = {
  /** The founder's own words, 2026-12-23: shown alone under the door while the
   * shop is closed. */
  lockedNotice:
    "Swamp's website is currently locked as we finish printing and delivering products. Follow socials to get early access for our reopening.",
  /** The founder's words, 2026-12-31: the button beside the password, which
   * shows the clothes without selling them, and the line under each of the
   * two. */
  displayButton: "Display",
  passwordNote: "Looking to purchase",
  displayNote: "Looking to look",
  /** The founder's words, 2027-01-01: on a garment pointed at in the desktop
   * grid. */
  quickAdd: "Throw in cart",
  /** LIFTED -- the masthead, verbatim off every mockup. */
  wordmark: "SWAMP MAGAZINE",
  /** The wordmark under the National Issue theme. */
  nationalWordmark: "NATIONAL ISSUE",
  // Stands where the wordmark does beside the theme switch once it is on.
  nationalSwitchMark: "V",
  /** LIFTED -- the byline under it, verbatim. */
  byline: "FROM LALO FARRO",
  /** The founder's: the line above the product grid (the issue on sale). */
  issueHeading: "FIRST ISSUE F/W 25",
  /** The founder's: the line above the National Issue's row of the grid. */
  nationalIssueHeading: "NATIONAL ISSUE F/W 26",
  /** LIFTED -- his own name for the drop; already shipped on coming-soon. */
  issue: "THE NATIONAL ISSUE",
  /**
   * Issue name and season corrected by Zach on 2026-09-08 (the drop was then
   * called the third issue; the founder renamed it THE NATIONAL ISSUE on
   * 2026-10-14) -- dated FALL 2026; the site had shipped "FIRST"/"FALL 2025".
   * The dateline itself is still ours, not his: Direction A dates the issue the
   * way a film's title card does, and that placement still wants founder sign-off.
   */
  issueDate: "THE NATIONAL ISSUE — FALL 2026",
  /** LIFTED, adapted at P2 and still flagged: the Thames-style ticker line. */
  ticker: "SWAMP MAGAZINE * THE NATIONAL ISSUE * ",
  /** LIFTED -- the order mockups' way back, verbatim. */
  back: "BACK",
  /** The founder's words: the way back up from a page inside WORLD. */
  backToWorld: "BACK TO WORLD",
  /**
   * INVENTED -- the holding line on a footer page whose copy the founder has
   * not written yet (/about, /contact, /stockists, /shipping, /faq, /privacy,
   * /terms). Deliberately flat: a placeholder written in the magazine's voice
   * is a placeholder that ships by accident. Every page carrying it is
   * `robots: noindex` until it is replaced.
   */
  pagePending: "THIS PAGE IS STILL BEING WRITTEN.",
} as const;
