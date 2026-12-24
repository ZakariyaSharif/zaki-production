/* ==========================================================================
   ZAKI PRODUCTION: SITE CONFIG
   --------------------------------------------------------------------------
   Edit this file to change contact details, prices, tracking IDs and videos.
   You do NOT need to touch index.html for anything listed here.
   ========================================================================== */
window.ZP_CONFIG = {
  /* ---- Contact ---------------------------------------------------------- */
  email: "zakiproduction10@gmail.com",
  // International format, digits only (no +, spaces or leading 0)
  whatsappNumber: "32456541151",
  whatsappDisplay: "+32 456 54 11 51",
  whatsappMessage: "Hi Zaki! I'd like to ask about availability for my event.",

  /* ---- Contact form ----------------------------------------------------- */
  // Web3Forms emails the inquiry to the address above. The access key is public
  // by design. If Web3Forms fails, the page offers WhatsApp and email drafts.
  web3formsAccessKey: "37f2c22d-3c1f-4f92-8152-c022efe770aa",
  web3formsEndpoint: "https://api.web3forms.com/submit",

  /* ---- Social ----------------------------------------------------------- */
  social: {
    instagram: "https://www.instagram.com/zakiproduction",
    tiktok: "https://www.tiktok.com/@zaki.production4",
    facebook: "https://www.facebook.com/people/Zaki-Production/61593037636174/"
  },

  /* ---- Packages & prices -----------------------------------------------
     Shown as "From €X". Use a string so you can write "1.450" or "On request". */
  prices: {
    photo: "399",
    video: "799",
    combo: "1.099",
    session: "199"
  },
  currency: "€",

  /* ---- Portfolio highlight reels ----------------------------------------
     Paste a YouTube or Vimeo ID (the part after v= or vimeo.com/).
     Leave empty ("") to show a "coming soon" note in the lightbox. */
  videos: {
    "video-01": { type: "youtube", id: "" },
    "video-02": { type: "youtube", id: "" },
    "video-03": { type: "vimeo",   id: "" }
  },

  /* ---- Analytics (only load AFTER cookie consent) ------------------------ */
  googleAnalyticsId: "",   // e.g. "G-XXXXXXXXXX"
  metaPixelId: "",         // e.g. "123456789012345"

  /* ---- Belgian business info (footer) ---------------------------------- */
  business: {
    legalName: "Zaki Production",
    companyNumber: "BE 0XXX.XXX.XXX",  // KBO/BCE number
    vat: "BE 0XXX.XXX.XXX",
    address: "Ghent, Belgium"
  }
};
