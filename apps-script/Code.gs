/**
 * Google Apps Script backend for the WhatsApp ordering PWA.
 *
 * Sheet tabs required (create them in the Google Sheet):
 *   Products: id | name | category | price | description | image_url | in_stock
 *   Orders:   (headers are created automatically on first order)
 *
 * Deploy: Extensions → Apps Script → paste this → Deploy → New deployment
 *         → Type: Web app → Execute as: Me → Who has access: Anyone → Deploy
 * Copy the web-app URL into CONFIG.SHEET_API_URL in index.html.
 */

const ORDER_HEADERS = ['Order ID','Date','Name','Phone','Type','Address','Items',
                       'Subtotal','Delivery','Total','Note','Status','Payment'];

// GET → returns in-stock products as JSON
function doGet(e) {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Products');
  const [head, ...rows] = sheet.getDataRange().getValues();
  const keys = head.map(h => String(h).trim().toLowerCase());
  const products = rows
    .filter(r => r[0] !== '')
    .map(r => Object.fromEntries(keys.map((k, i) => [k, r[i]])));
  return json(products);
}

// POST → appends an order row
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const o = JSON.parse(e.postData.contents);

    // basic spam guard
    if (!/^[6-9]\d{9}$/.test(String(o.phone))) return json({ ok: false, error: 'bad phone' });

    const ss = SpreadsheetApp.getActive();
    let sheet = ss.getSheetByName('Orders');
    if (!sheet) sheet = ss.insertSheet('Orders');
    if (sheet.getLastRow() === 0) sheet.appendRow(ORDER_HEADERS);

    sheet.appendRow([
      o.orderId, new Date(), o.name, "'" + o.phone, o.orderType, o.address, o.itemsText,
      o.subtotal, o.delivery, o.total, o.note || '', 'Pending', 'Unpaid'
    ]);
    return json({ ok: true, orderId: o.orderId });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
                       .setMimeType(ContentService.MimeType.JSON);
}

// Optional: run once from the editor to create a sample Products tab
function setupSampleProducts() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName('Products') || ss.insertSheet('Products');
  sh.clear();
  sh.getRange(1, 1, 6, 7).setValues([
    ['id','name','category','price','description','image_url','in_stock'],
    [1,'Paneer Tikka','Starters',220,'Smoky cottage cheese cubes','',true],
    [2,'Dal Makhani','Main Course',210,'Slow-cooked black lentils','',true],
    [3,'Veg Biryani','Main Course',230,'Basmati rice, vegetables, raita','',true],
    [4,'Butter Naan','Breads',45,'Tandoor-baked, buttered','',true],
    [5,'Gulab Jamun (2 pc)','Desserts',80,'Warm, in sugar syrup','',false]
  ]);
}
