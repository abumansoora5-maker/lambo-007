const endpoint = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;

function apiUrl(action, params = {}) {
  if (!endpoint) throw new Error('Google Sheets API is not configured. Set NEXT_PUBLIC_GOOGLE_SCRIPT_URL.');
  const url = new URL(endpoint);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.toString();
}

async function request(url, options) {
  let response;
  try { response = await fetch(url, options); }
  catch { throw new Error('Could not reach the Google Sheets service. Check your connection and try again.'); }
  if (!response.ok) throw new Error(`Google Sheets request failed (${response.status}).`);
  let data;
  try { data = await response.json(); } catch { throw new Error('The Google Sheets service returned an unreadable response.'); }
  if (data?.error) throw new Error(data.error.message || data.error || 'The Google Sheets service reported an error.');
  return data;
}

const value = (row, ...keys) => {
  for (const key of keys) if (row?.[key] !== undefined && row[key] !== null) return row[key];
  return '';
};

function rowsFrom(data, keys) {
  if (Array.isArray(data)) return data;
  for (const key of keys) if (Array.isArray(data?.[key])) return data[key];
  throw new Error('The Google Sheets service returned an unexpected data format.');
}

export function normalizeProduct(row) {
  return {
    id: String(value(row,'Item ID','itemId','itemID','id')).trim(),
    name: String(value(row,'Item Name','itemName','name')).trim(),
    category: String(value(row,'Category','category')).trim(),
    description: String(value(row,'Description','description','desc')).trim(),
    price: Number(value(row,'Price','price')),
    offerPrice: Number(value(row,'Offer Price','offerPrice','offer','sellingPrice')),
    stock: Math.max(0, Number(value(row,'Stock','stock')) || 0),
    imageUrl: String(value(row,'Image URL','imageUrl','image','img')).trim(),
    status: String(value(row,'Status','status')).trim()
  };
}

export async function getItems() {
  const data = await request(apiUrl('getItems'), { cache: 'no-store' });
  return rowsFrom(data,['items','data','products']).map(normalizeProduct).filter(p => p.id && p.status.toLowerCase() === 'active');
}
export async function getItem(itemId) {
  const data = await request(apiUrl('getItem',{itemId}), { cache:'no-store' });
  const row = data?.item || data?.data || data?.product || data;
  if (!row || Array.isArray(row)) throw new Error('Product was not found.');
  const product = normalizeProduct(row);
  if (!product.id || product.status.toLowerCase() !== 'active') throw new Error('Product was not found.');
  return product;
}
export async function getOrders() {
  const data = await request(apiUrl('getOrders'), { cache:'no-store' });
  return rowsFrom(data,['orders','data']);
}
export async function createOrder(order) {
  if (!endpoint) throw new Error('Google Sheets API is not configured. Set NEXT_PUBLIC_GOOGLE_SCRIPT_URL.');
  return request(endpoint, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({action:'createOrder',...order}) });
}

export function acceptedOrder(data) {
  const success = data?.success === true || data?.status === 'success' || data?.ok === true;
  if (!success) throw new Error(data?.message || 'The order was not confirmed by Google Sheets. Please contact the store before retrying.');
  return String(data.orderId || data['Order ID'] || data.id || '');
}
