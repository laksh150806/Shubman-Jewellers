export const SOURCES = {
  gold: 'https://groww.in/gold-rates/gold-rate-today-in-hyderabad',
  silver: 'https://groww.in/silver-rates/silver-rates-in-hyderabad'
};
const clean = s => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
function sourceDate(iso, now) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) throw Error('Missing source date');
  const time = Date.parse(iso + 'T00:00:00+05:30');
  if (!Number.isFinite(time) || new Date(time + 19800000).toISOString().slice(0, 10) !== iso || time > now || now - time - 86400000 > 7 * 86400000) throw Error('Invalid or outdated source date');
  return iso;
}
function pageData(html) {
  if (!/<h1[^>]*>[^<]*Hyderabad/i.test(html)) throw Error('Source city changed');
  const match = html.match(/<script\b[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw Error('Missing source data');
  return JSON.parse(match[1]).props?.pageProps;
}
function checkTable(html, headers, expected) {
  const table = html.match(/<table\b[^>]*>([\s\S]*?)<\/table>/);
  if (!table) throw Error('Missing rate table');
  const rows = [...table[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c => clean(c[1])));
  if (rows.shift()?.join('|').toLowerCase() !== headers) throw Error('Rate columns changed');
  let one = false, larger = false;
  for (const row of rows) {
    const weight = row[0]?.match(/^(\d+) (Gram|Kg)(?:\(1 Tola\))?$/i);
    if (!weight || row.length !== expected.length + 1) throw Error('Unknown rate unit');
    const grams = Number(weight[1]) * (weight[2].toLowerCase() === 'kg' ? 1000 : 1);
    if (grams === 1) one = true;
    if (grams > 1) larger = true;
    expected.forEach((rate, i) => {
      const amount = row[i + 1].match(/^₹\s*([\d,]+(?:\.\d{1,2})?)(?:\s|$)/);
      if (!amount || Math.abs(Number(amount[1].replaceAll(',', '')) - rate * grams) > Math.max(1, grams * .01)) throw Error('Rate unit mismatch');
    });
  }
  if (!one || !larger) throw Error('Missing one gram or weight cross-check');
}
export function parseRates(gold, silver, now = Date.now()) {
  const goldData = pageData(gold)?.goldRateData?.physicalGoldRate?.hyderabad;
  const silverData = pageData(silver);
  if (goldData?.priceLocation !== 'Hyderabad' || goldData?.searchId !== 'gold-rate-today-in-hyderabad' || silverData?.currentLocation?.city !== 'Hyderabad' || silverData?.currentLocation?.slug !== 'hyderabad') throw Error('Source city changed');
  const sourceDates = {gold: sourceDate(goldData.date, now), silver: sourceDate(silverData.snapshotDate, now)};
  const gold24 = goldData.price?.TWENTY_FOUR, gold22 = goldData.price?.TWENTY_TWO, gold18 = goldData.price?.EIGHTEEN, silverRate = silverData.currentLocation.todayPrice;
  if (![[gold24,3000,110000],[gold22,3000,100000],[gold18,2000,90000],[silverRate,20,10000]].every(([value,min,max]) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max) || gold18 >= gold22 || gold22 >= gold24) throw Error('Rate out of range or purity ordering changed');
  checkTable(gold, 'gram|24k|22k|18k', [gold24,gold22,gold18]);
  checkTable(silver, 'gram|silver', [silverRate]);
  return {city:'Hyderabad',currency:'INR',unit:'gram',rates:{gold22,gold18,silver:silverRate},sourceDates,source:{name:'Groww',...SOURCES},checkedAt:new Date(now).toISOString()};
}
