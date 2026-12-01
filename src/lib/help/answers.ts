/**
 * The in-app help bot ("Ask Siddhi" inside the software). No AI service, no running cost:
 * every answer is written here, and the best match is picked by the words in the question.
 */
export type Who = "team" | "seller";
export interface HelpAnswer { id: string; who: Who | "both"; q: string; keys: string[]; a: string[]; link?: { label: string; href: string } }

export const HELP: HelpAnswer[] = [
  // ---------- seller ----------
  { id: "s-new", who: "seller", q: "How do I send a new product?", keys: ["send", "new", "add", "product", "upload", "item", "list"],
    a: ["My products → orange button 'Send a new product'.", "Pick the type of product, fill name, size, stock, price and MRP.", "Add 3–6 clear photos (front, close-up, MRP label) → Send to team.", "The team writes the listings for every app and sends it back for your approval."], link: { label: "Open My products", href: "/launch" } },
  { id: "s-photos", who: "seller", q: "What photos should I add?", keys: ["photo", "photos", "image", "picture", "pic", "camera"],
    a: ["3 to 6 photos, taken in daylight on a plain white or light background.", "1st: the whole product. 2nd: close-up. 3rd: the label/tag with MRP (and FSSAI for food).", "No watermarks, no text written on the photo."] },
  { id: "s-approve", who: "seller", q: "How do I approve a product?", keys: ["approve", "approval", "accept", "ok", "yes", "confirm", "go", "live"],
    a: ["My products → open the product.", "Check the price on every app and 'You keep' (your money after fees).", "All good → 'Approve — go live'. Something wrong → write it in the box → 'Ask for changes'."], link: { label: "Open My products", href: "/launch" } },
  { id: "s-changes", who: "seller", q: "How do I ask for a change in price?", keys: ["change", "changes", "edit", "price", "wrong", "correct", "modify"],
    a: ["Open the product → type what to change, e.g. 'Amazon price Rs 3,900' → 'Ask for changes'.", "The team gets it on Telegram, fixes it and sends it back. Every step shows under 'All updates on this product'."] },
  { id: "s-updates", who: "seller", q: "Where can I see all updates on my product?", keys: ["updates", "history", "status", "timeline", "what", "happened", "progress"],
    a: ["Open the product → 'Your approval' → 'All updates on this product' lists every step: sent, changes asked, sent again, approved, live.", "The Dashboard also shows the latest updates for all your products."], link: { label: "Open Dashboard", href: "/dashboard" } },
  { id: "s-money", who: "seller", q: "When will I get my money?", keys: ["money", "payment", "paid", "payout", "bank", "settlement", "when", "amount"],
    a: ["Dashboard → 'Money already paid' (reached your bank) and 'Money on the way'.", "Each app pays after its own waiting days (Amazon ~7 days after delivery, Flipkart ~7–10, Meesho ~7).", "Orders & money shows every order and its payout date."], link: { label: "Open Orders & money", href: "/orders" } },
  { id: "s-keep", who: "both", q: "What does 'You keep' mean?", keys: ["keep", "profit", "fees", "commission", "earn", "margin"],
    a: ["'You keep' = selling price minus the app's commission, shipping, GST on fees and your cost.", "Facebook, Instagram, WhatsApp and Google orders have no app fee — you keep price minus GST minus cost (courier extra if you ship)."] },
  { id: "s-details", who: "seller", q: "My details (GST, phone) are wrong", keys: ["details", "gst", "fssai", "phone", "number", "address", "wrong", "update", "company"],
    a: ["Your details are on the Dashboard under 'Seller details'.", "To change anything, message the team on WhatsApp — they update it in Sellers and it shows here at once."] },
  { id: "s-number", who: "both", q: "Whose phone number is used on Amazon / Flipkart?", keys: ["whose", "number", "mobile", "account", "agency", "own", "amazon", "flipkart", "register"],
    a: ["Always the seller's OWN mobile, email, GST, PAN and bank. The account belongs to the seller.", "The agency is only added as a user inside the seller's account. The agency number is never used as the seller's number."] },

  // ---------- team ----------
  { id: "t-add", who: "team", q: "How do I add a product?", keys: ["add", "new", "product", "create", "launch"],
    a: ["One-Click Launch → Add product → pick the seller.", "Fill step 1 (details + type of product), add photos, check prices on each app.", "Then step 8: send for the seller's approval; step 9: ONE CLICK publish."], link: { label: "Open One-Click Launch", href: "/launch" } },
  { id: "t-from-seller", who: "team", q: "A seller sent a product — what now?", keys: ["seller", "sent", "submitted", "badge", "from"],
    a: ["It shows in One-Click Launch with a 'From seller' badge (and on the Dashboard under Needs attention).", "Open it → complete keywords, prices, photos → send for approval."], link: { label: "Open One-Click Launch", href: "/launch" } },
  { id: "t-approval", who: "team", q: "How do I send a product for approval?", keys: ["approval", "send", "link", "code", "approve"],
    a: ["Product → step 8 'Seller approval' → Send for approval → Send on WhatsApp.", "The seller approves in their login (or on the link). From the phone link they send an 8-character code — enter it and Confirm.", "Approved on a call? Press 'Seller approved on a phone call'. Every step is saved in 'All updates so far'."] },
  { id: "t-publish", who: "team", q: "How do I publish / send live?", keys: ["publish", "one", "click", "live", "send", "everywhere", "channels"],
    a: ["Product → step 9 → ONE CLICK (works only after the seller approves and no red checks remain).", "Apps with keys post directly; Meesho, Blinkit, Zepto, Instamart and Google get an upload file.", "Live apps turn light green; upload-file apps turn yellow until you press 'Mark live'."] },
  { id: "t-hand", who: "team", q: "Automation failed — how do I do it by hand?", keys: ["hand", "manual", "failed", "error", "not", "working", "portal", "fail"],
    a: ["Product → step 9 → 'Done by hand' on that app → paste the live link → Save. It counts as live.", "For upload-file apps: download the file, upload it in the app's seller portal, then 'Mark uploaded' → 'Mark live'."] },
  { id: "t-manual", who: "team", q: "Customers are not coming — what do I do?", keys: ["customers", "coming", "sales", "slow", "no", "orders", "push", "seo", "geo", "manual", "keywords"],
    a: ["Left menu → Sell everywhere → Manual push.", "Pick the product (slowest first) and do the tasks: Google Business, WhatsApp broadcast, local groups, Amazon search terms, ads with your own keywords.", "Every Copy button shows a popup telling you exactly where to paste."], link: { label: "Open Manual push", href: "/manual" } },
  { id: "t-copy", who: "team", q: "Where do I paste what I copied?", keys: ["copy", "paste", "copied", "where", "google"],
    a: ["After every Copy, a popup opens: 'Copied ✓ — now paste it here' with the steps and an Open button for the right website.", "Press Ctrl+V (phone: long-press → Paste) in the box it names."] },
  { id: "t-orders", who: "team", q: "How do I add an order by hand?", keys: ["order", "orders", "hand", "add", "sale", "manual", "offline"],
    a: ["Orders & money → 'Add order by hand' → seller, product, app, quantity, price.", "It shows at once on the Dashboard (sales, money paid / on the way)."], link: { label: "Open Orders & money", href: "/orders" } },
  { id: "t-seller", who: "team", q: "How do I add a seller and give a login?", keys: ["seller", "add", "login", "password", "account", "new", "create"],
    a: ["Agency → Sellers → Add seller → business name, what they sell, owner, WhatsApp, social media number, email.", "Then 'Give login' → a one-time password appears → send it to the seller on WhatsApp.", "Never use the agency number as the seller's number — the app refuses it."], link: { label: "Open Sellers", href: "/sellers" } },
  { id: "t-checklist", who: "team", q: "What documents does a seller need?", keys: ["documents", "checklist", "gst", "pan", "fssai", "bank", "papers", "need"],
    a: ["Sellers → 'Checklist n/8' on each seller: GST, PAN, bank, FSSAI (food only), own mobile+email, address proof, photos, team access.", "All 8 green = ready to open Amazon/Flipkart accounts."], link: { label: "Open Sellers", href: "/sellers" } },
  { id: "t-keys", who: "team", q: "How do I connect Instagram / Facebook / Amazon?", keys: ["connect", "keys", "token", "api", "instagram", "facebook", "meta", "amazon", "flipkart", "connection"],
    a: ["Channels & stock → pick the seller → Keys (locked box) → paste that seller's keys. They are stored encrypted.", "Meta needs META_PAGE_ID, META_PAGE_TOKEN and META_IG_USER_ID for the seller's own Page and Instagram.", "Never paste keys in chat or WhatsApp."], link: { label: "Open Channels & stock", href: "/channels" } },
  { id: "t-reel", who: "team", q: "How do I make a reel and post it?", keys: ["reel", "video", "story", "instagram", "facebook", "post", "make"],
    a: ["Advertising → Reel maker → pick the product → Preview → Record video.", "Under 'Post it now': Instagram Reel / Story / Post and Facebook Reel / Story / Post.", "With Meta keys it posts directly; without, it shows 3 steps (copy caption, download, open the app) and 'Mark posted'.", "After every post the 'Move to Meta Ads' popup opens — boosting is required."], link: { label: "Open Reel maker", href: "/studio/reel" } },
  { id: "t-ads", who: "team", q: "How do I boost a post on Meta Ads?", keys: ["ads", "boost", "meta", "budget", "advertise", "promote", "campaign"],
    a: ["Advertising → Meta Ads — boost posts. Every post waits there.", "Set budget per day and days → 'Copy ad details' → Open Meta → Content → the post → Boost → paste audience → Boost.", "Come back and press 'Ad started' (or Skip with a reason)."], link: { label: "Open Meta Ads", href: "/boost" } },
  { id: "t-wa-offers", who: "team", q: "How do I send WhatsApp offers to buyers?", keys: ["whatsapp", "offer", "offers", "buyers", "broadcast", "message"],
    a: ["Alerts & offers → WhatsApp offers → first pick the Seller (top box).", "Add buyers who said yes → pick the product → Send via Cloud API, or send one by one from your WhatsApp."], link: { label: "Open Alerts & offers", href: "/alerts" } },
  { id: "t-telegram", who: "team", q: "How do Telegram alerts and the daily report work?", keys: ["telegram", "alert", "alerts", "report", "daily", "notification"],
    a: ["Alerts & offers → Telegram alerts → add the chat ID → Send test.", "The daily report goes out once a day after the hour you set; low-stock and approval alerts come at once."], link: { label: "Open Alerts & offers", href: "/alerts" } },
  { id: "t-mrp", who: "both", q: "Why does it say price is higher than MRP?", keys: ["mrp", "higher", "price", "error", "reject"],
    a: ["Marketplaces reject a selling price above MRP. Lower the price or correct the MRP printed on the pack/tag."] },
  { id: "t-stock", who: "both", q: "What is low stock?", keys: ["stock", "low", "left", "inventory", "pieces", "packs"],
    a: ["When pieces left fall to the limit set in Alerts & offers (default 20), it shows in red on the Dashboard and a Telegram alert goes out.", "Update stock in Channels & stock."] },
  { id: "b-dashboard", who: "both", q: "What do the Dashboard numbers mean?", keys: ["dashboard", "numbers", "mean", "sales", "explain"],
    a: ["Sales 30 days = what buyers paid. Money already paid = reached the bank. Money on the way = apps will pay after their waiting days.", "Needs attention = things to do now. All updates = every approval step on every product."], link: { label: "Open Dashboard", href: "/dashboard" } },
  { id: "b-password", who: "both", q: "I forgot my password", keys: ["password", "forgot", "reset", "login", "sign", "locked"],
    a: ["Sellers: ask the team — they press 'Give login' again and send a new one-time password.", "Team members: the owner resets it in Team & logins. Owner: 'Forgot password?' on the login page with the reset code."] },
];

const STOP = new Set(["how", "do", "i", "a", "the", "to", "is", "my", "can", "what", "where", "when", "it", "in", "on", "for", "of", "and", "me", "you", "this", "that", "please", "pls", "sir", "boss", "?"]);
const SYN: Record<string, string> = { pic: "photo", pics: "photo", image: "photo", images: "photo", pay: "payment", paise: "money", amount: "money", approved: "approve", reels: "reel", videos: "video", insta: "instagram", fb: "facebook", ig: "instagram", posting: "post", posted: "post", boosting: "boost", advert: "ads", ad: "ads", items: "product", products: "product", item: "product", sellers: "seller", pwd: "password", passcode: "password", doc: "documents", docs: "documents" };
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => SYN[w] ?? w);

/** Best answers for a question. The team sees every answer (so they can guide sellers); sellers see only seller answers. Empty when nothing fits. */
export function findAnswers(question: string, who: Who, limit = 3): HelpAnswer[] {
  const qw = words(question);
  if (!qw.length) return [];
  const scored = HELP.filter((h) => h.who === "both" || h.who === who || who === "team").map((h) => {
    const keys = new Set(h.keys.flatMap((k) => words(k)));
    const qtext = new Set(words(h.q));
    let score = 0;
    for (const w of qw) {
      if (keys.has(w)) score += 2;
      else if (qtext.has(w)) score += 1;
      else if (w.length > 3 && [...keys].some((k) => k.startsWith(w.slice(0, 4)))) score += 1;
    }
    return { h, score: score / Math.sqrt(qw.length + 1) };
  }).filter((x) => x.score >= 0.9).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.h);
}

export const starters = (who: Who) => HELP.filter((h) => h.who === who || h.who === "both").slice(0, who === "seller" ? 6 : 8);
