# WhatsApp Ordering PWA – Sample

A simple ordering app: customers browse the menu, add items to a cart, and place the order on WhatsApp. They pay through GPay or UPI. There's no payment gateway.

## Files
| File | Purpose |
|---|---|
| `index.html` | The whole app: menu, cart, checkout, WhatsApp order, UPI payment. **Edit CONFIG at the top.** |
| `manifest.json` | Makes it installable ("Add to Home screen") |
| `sw.js` | Service worker: offline caching of the app |
| `icons/` | App icons |
| `apps-script/Code.gs` | Google Sheet backend (products and orders) |

## 1. Run locally
A service worker only works on `localhost` or HTTPS, so open the app through a local server rather than by double-clicking the file:

```bash
cd order-pwa
python -m http.server 8000      # or: npx serve
```
Open http://localhost:8000. It runs with a **demo menu** out of the box.

To test on your phone, deploy it for free on Netlify Drop (drag the folder to app.netlify.com/drop), open the link in Chrome, and choose "Add to Home screen".

## 2. Edit CONFIG (top of index.html)
```js
BUSINESS_NAME:   "Spice Corner",
WHATSAPP_NUMBER: "919999999999",   // 91 + 10-digit number
UPI_ID:          "spicecorner@okaxis",
SHEET_API_URL:   "",               // paste Apps Script URL here
DELIVERY_CHARGE: 30, FREE_DELIVERY_ABOVE: 500, MIN_ORDER: 150
```

## 3. Connect a Google Sheet
1. Create a Google Sheet, then go to **Extensions → Apps Script**. Paste in `apps-script/Code.gs` and save.
2. Run `setupSampleProducts` once. Approve the permissions when asked. This creates the **Products** tab.
3. Go to **Deploy → New deployment → Web app**. Set *Execute as: Me* and *Who has access: Anyone*, then click Deploy.
4. Copy the web-app URL into `SHEET_API_URL`.

Now:
- When the owner edits the **Products** tab, the app shows the new prices and stock the next time it's opened.
- Every order is added as a row in the **Orders** tab with Status = Pending and Payment = Unpaid. The owner updates these by hand after the GPay payment arrives.

> Each time you change Code.gs, publish it again through **Deploy → Manage deployments → Edit → New version**. Otherwise the URL keeps serving the old code.

## Order flow
Customer picks items → enters name, phone and address → taps **Place Order on WhatsApp**
→ the order is saved in the Sheet → WhatsApp opens with the full order and Order ID addressed to the business number
→ the customer presses Send → the business confirms → the customer pays with the UPI QR or the "Pay with GPay" button → the owner marks the order Paid in the Sheet.

## Notes
- The UPI pay button (`upi://`) only works on mobile phones with a UPI app installed.
- The QR image comes from the free api.qrserver.com service. Set `SHOW_UPI_QR: false` to turn it off, or replace it with the shop's own static QR image.
- Product images go in the `image_url` column as direct image links. If an item has no image, the app shows a coloured initial.
- The Apps Script URL is public. It rejects invalid phone numbers but has no other spam protection.
