// Lista ostatnich zamówień (bez danych osobowych klientów): numer, data, kwota, waluta, produkty, status wysyłki.
const DOMAIN = 'wmqk7f-cr.myshopify.com', VER = '2026-10';
const r = await fetch(`https://${DOMAIN}/admin/oauth/access_token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'client_credentials', client_id: process.env.SHOPIFY_CLIENT_ID, client_secret: process.env.SHOPIFY_CLIENT_SECRET }) });
const t = (await r.json()).access_token;
const q = `{ orders(first: 20, sortKey: CREATED_AT, reverse: true) { nodes { name createdAt test cancelledAt displayFinancialStatus displayFulfillmentStatus presentmentCurrencyCode
  totalPriceSet { shopMoney { amount } presentmentMoney { amount } } lineItems(first: 10) { nodes { title quantity } } } } }`;
const j = await (await fetch(`https://${DOMAIN}/admin/api/${VER}/graphql.json`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': t }, body: JSON.stringify({ query: q }) })).json();
if (j.errors) { console.log(JSON.stringify(j.errors)); process.exit(1); }
for (const o of j.data.orders.nodes) console.log([o.name, o.createdAt, o.totalPriceSet.presentmentMoney.amount + ' ' + o.presentmentCurrencyCode, '(' + o.totalPriceSet.shopMoney.amount + ' PLN)', o.displayFinancialStatus, o.displayFulfillmentStatus, o.test ? 'TEST' : '', o.cancelledAt ? 'ANULOWANE' : '', o.lineItems.nodes.map((l) => l.quantity + 'x ' + l.title).join(', ')].join(' | '));
if (!j.data.orders.nodes.length) console.log('Brak zamówień.');
