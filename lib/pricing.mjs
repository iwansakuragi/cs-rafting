export const rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
export const MAXPAX = 100;
export function calc(c, pax) {
  const bill = Math.max(pax, c.minPax || 1), boats = Math.ceil(bill / c.cap), units = Math.ceil(bill / c.transCap);
  const rows = [
    [`Pemandu (${boats} perahu)`, boats * c.guide], ["Sewa perahu", boats * c.boat],
    ["Pompa perahu", boats * c.pump], ["Porter perahu", boats * c.porter],
    [`Makan (${bill} pax)`, bill * c.meal], ["Kelapa + snack", bill * c.snack],
    [`Transport lokal (${units} unit)`, units * c.trans]
  ];
  const hpp = rows.reduce((a, r) => a + r[1], 0), st = c.round || 1;
  const pp = Math.ceil((hpp * (1 + c.margin / 100)) / bill / st) * st, tot = pp * bill;
  return { pax, bill, boats, rows, hpp, pp, tot, prf: tot - hpp, mg: ((tot - hpp) / tot) * 100 };
}
export function makeCalc(d) {
  if (d.table) return (p) => ({ pax: p, ...d.table[Math.min(p, MAXPAX)] });
  return (p) => calc(d, p);
}
