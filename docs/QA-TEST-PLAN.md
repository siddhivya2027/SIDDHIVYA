# SIDDHIVYA — live QA test plan (do this on the real site)

The automatic checks (`npm run qa`) cover the logic. This plan covers what only a real browser, real accounts and real apps can prove.
Tick each row. Write the date and who tested. If anything fails, take a screenshot and note the row ID.

Use two browsers (or one normal + one private window): **Browser A = team**, **Browser B = seller**.

| Who | Name | Date |
|---|---|---|
| Tester 1 | Developer (EntraBuild) | |
| Tester 2 | EntraBuild sign-off | |
| Client check | Agency owner (SIDDHIVYA) | |

---

## 1. Logins and safety

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| L1 | Open `/login` after the first owner exists | Normal sign-in only; "Create the owner account" never shows again | |
| L2 | Sign in with a wrong password, then with an email that doesn't exist | Same message both times: "Email or password is not right." | |
| L3 | Team & logins → Add team member (manager) | Temporary password shown once, with Copy | |
| L4 | Sign in as that manager (Browser B) | Forced to set a new password before anything else | |
| L5 | Sellers → Add seller → Give login → sign in as the seller (Browser B) | Seller lands on "Dashboard" and sees only Dashboard, "My products" and "Orders & money" | |
| L6 | As the seller, type `/team`, `/sellers`, `/channels`, `/manual` in the address bar | Sent back to the Dashboard every time | |
| L7 | Team & logins → Switch off the seller's login, then refresh Browser B | Seller is signed out at once | |
| L8 | Account menu → Sign out, then press Back | Login page, no data visible | |
| L9 | /login → Forgot password? (no reset code set) → I am the owner | "Owner reset is switched off" | |
| L10 | Add OWNER_RESET_CODE in Vercel, redeploy, reset the owner password, sign in, then remove the code | New password works; old one doesn't | |
| L11 | Seller login → Send a new product → name, price, MRP, stock, 3 photos → Send | Appears in "My products"; team sees it with "From seller" badge + Telegram message | |
| L12 | On /login type a password, press the eye icon, press it again | Password shows, then hides again (also on Create owner and Reset fields) | |

## 1b. Dashboard (real numbers)

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| D1 | Sign in as owner on an empty database | Dashboard opens first; all 4 money boxes show ₹0; "No orders yet" | |
| D2 | Orders & money → Add order by hand (₹500, Direct sale) → back to Dashboard | Sales 30 days = ₹500, Orders = 1, "Money already paid" = ₹500, a bar appears today | |
| D3 | Add a hand order on Amazon | It shows under "Money on the way" until Amazon's payout day | |
| D4 | Send a product for approval (don't approve) | "Needs attention" shows "Waiting for <seller> to approve" | |
| D5 | Set stock to 5 on a live product (low-stock limit 20) | Red "Low stock" line in Needs attention | |
| D6 | Change the seller dropdown to one seller | Every number changes to that seller only | |
| D7 | Sign in as a seller | Sees only own shop numbers; "Please check and approve" for own pending products; no other seller's name anywhere | |
| D8 | Seller with checklist under 8/8 (owner view) | "seller checklist n/8 — documents missing" line, opens Sellers | |

## 2. Sellers, products and approval

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| P1 | One-Click Launch with no sellers → New product | Taken to Sellers page | |
| P2 | Add a product: name, 3 photos, price, MRP, stock, town "Vijayawada, Guntur", local names "kaju barfi, కాజు కట్లి" | Listings written for 10 channels; profit per app shown | |
| P3 | Set price above MRP | Red blocker: price higher than MRP | |
| P4 | Seller without FSSAI | Blocker on food channels | |
| P5 | Send approval link on WhatsApp → open on a phone → Approve | Receipt code shown; product turns "Approved" in Browser A within 30 s | |
| P6 | Seller login → open product → Ask for changes with a note | Team sees "Changes asked" + note; Telegram message if bot is set | |
| P7 | Seller login → Approve | Approved with code; ONE CLICK becomes available to the team | |

| P8 | New product → Type of product "Clothing, sarees & footwear" (e.g. silk saree, 5.5 m) | No FSSAI or best-before asked; "Made of / material" instead of Ingredients; Amazon profit uses the fashion fee | |
| P9 | Same saree with Blinkit switched on | Warning: quick-delivery apps mostly take daily-need items | |
| P10 | Sellers → Add seller → What they sell "Silk sarees" | Hint "Not food — no FSSAI needed"; checklist FSSAI shows "Not needed" | |

## 1c. Updates from 1 Dec evening

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| U1 | Seller login → Dashboard | "Seller details" box: business, owner, WhatsApp, social media number, GST, FSSAI (food only); missing items in orange | |
| U2 | Owner → Dashboard → pick one seller | Same Seller details box, with Edit link to Sellers | |
| U3 | Sellers → edit a seller → put the agency number as Social media number → Save | Refused: "That is the agency number" | |
| U4 | Send a product for approval → seller asks changes with a note → team changes Amazon price → send again → seller approves | "All updates so far" shows all 4 steps, the note, and "Amazon price Rs A → Rs B" | |
| U5 | Mark Amazon live (or Done by hand) | Amazon row turns light green; product row in One-Click Launch turns light green; chip shows ✓ Amazon | |
| U6 | Seller product page: Facebook / Instagram / WhatsApp / Google rows | Pieces and "You keep" now show (with "no app fee") instead of "—" | |
| U7 | Manual push → any Copy | Popup "Copied ✓ — now paste it here" with the exact place, steps and an Open button | |
| U8 | Alerts & offers → WhatsApp offers → pick Seller → add buyer → Send | No more "Which seller is this for?" | |
| U9 | Reel maker → pick product → Record → Instagram Reel (no Meta keys) | Step-by-step popup (copy caption, download, open Instagram) → Mark posted → "Move to Meta Ads" popup that cannot be closed | |
| U10 | Press "Move to Meta Ads" | Meta Ads — boost posts page with that post highlighted → budget/days → Ad started (or Skip with reason) | |
| U11 | Reel maker with real Meta keys → Facebook Story | Posts directly; then Meta Ads popup | |
| U12 | Round "S" button bottom-right inside the app → ask "where is the button to push manually" / seller: "when will I get money" | Correct answer with an Open button | |

| U13 | Website → send an enquiry → open Website leads | Page opens (no "This page couldn't load"); the enquiry shows with name, phone and what they need | |
| U14 | Bell (top bar, every page) | Red number = not seen. "Not seen" / "All" tabs. Click one → opens the page and it becomes "seen". "Mark all as seen" clears the number | |
| U15 | Seller login → bell | Only their own products and orders — no leads, no other sellers | |
| U16 | Reel maker → product not yet approved → any post button | Blocked: "The seller has not approved this product yet" | |
| U17 | Step-by-step post → Mark posted without a link | Refused — the Instagram/Facebook post link is needed. With link: status shows "Live — marked by hand" | |

| U18 | Approved product with no app keys → ONE CLICK | Nothing downloads. A popup lists: live / upload file ready / not connected. Each upload-file row in step 9 has Download file (+ Photos) | |

## 2b. Seller onboarding checklist

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| K1 | Sellers → click "Checklist x/8" on a seller | Pop-up lists all 8 items with ✓ / ○ and why each is needed | |
| K2 | Type the agency number (+91 90636 16726) as the seller's WhatsApp on Channels & stock | Red warning "This is the agency's number"; checklist item stays not done | |
| K3 | Fill GSTIN, PAN, bank, FSSAI, address proof, own-contact tick, team-access tick, add a product with 3 photos | Badge turns green 8/8 | |
| K4 | Seller without GSTIN → add GST Enrolment ID | GST item done with note "Meesho (own state) only" | |
| K5 | Checklist → Send on WhatsApp | WhatsApp opens with only the missing items listed | |
| K6 | Website → menu "What you need" | Scrolls to the 8-item checklist; "Printable checklist" opens /seller-checklist; Print works | |
| K7 | Website FAQ | Two new answers: whose number is used; starting without GST | |

## 3. Publishing (needs each seller's real keys)

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| C1 | Channels & stock → seller's keys → Facebook → paste Page ID + token → Save & lock | "2 keys saved", Facebook "On"; values never shown again | |
| C2 | ONE CLICK on an approved product | Facebook post appears on the Page; link opens it | |
| C3 | Instagram (needs IG business ID too) | Post appears on Instagram | |
| C4 | Amazon (SP-API keys) | Listing created/updated; price and stock correct in Seller Central | |
| C5 | Flipkart (after first listing in Seller Hub) | Price and stock updated | |
| C6 | Meesho / Blinkit / Zepto / Instamart | Upload sheet downloads with FSSAI, GSTIN, price; mark "uploaded" after upload | |
| C7 | Remove a key → publish again | "Needs connection" with the exact missing key name — nothing breaks | |

## 4. Manual backup (when automation fails or buyers don't come)

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| M1 | Product → 9 · ONE CLICK → "Done by hand" on any channel → add link + note | Channel shows Live + "By hand"; product counts as live | |
| M2 | Product → 7 · Manual words → type your own ad keywords | Badge "Using your words"; Copy gives your list | |
| M3 | Type a very long Amazon search-terms line | Byte counter stays ≤ 250; extra words dropped | |
| M4 | "Back to automatic" | Automatic words return | |
| M5 | Orders & money → Add order by hand (WhatsApp, 2 packs) | Order listed with "By hand"; paid same day; stock left goes down by 2 | |
| M6 | Add order by hand for Amazon | Fees filled automatically; money date about 7 days later | |
| M7 | Delete the hand order | Gone; stock back up | |
| M8 | Manual push page | Products sorted slowest first; "Customers not coming" for live 3+ days with < 3 orders/week | |
| M9 | Tick 3 steps with notes; open in another browser | Same ticks and notes there ("Done by … · time") | |
| M10 | Copy each message (WhatsApp, Google Business, groups, shops) | Product name, town, price and where-to-buy are filled — no blanks | |

## 5. Orders, money, reports

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| R1 | Orders → Fetch Amazon orders now (Amazon connected) | "N orders checked"; real orders appear | |
| R2 | Import a Flipkart settlement CSV | Rows added; skipped rows counted | |
| R3 | Seller login → Orders | Only that seller's orders (including hand orders) | |
| R4 | Vercel → Settings → Cron Jobs → Run `/api/cron/daily` | Telegram report to agency group and each seller with a chat ID | |
| R5 | Next morning 8:00 am IST | Report arrives without anyone pressing anything | |

## 6. Look and feel

| ID | Steps | Expected | ✔ |
|---|---|---|---|
| U1 | Open on an Android phone (Chrome) | Readable, buttons reachable, no sideways scrolling | |
| U2 | Light/dark toggle | Opens in light; toggle works | |
| U3 | Slow network (phone data) | Pages still load; saving shows "will retry" if offline | |

---

**Pass rule:** all rows in sections 1, 2 and 4 must pass before handover. Section 3 rows pass per channel as each seller's accounts are connected.
