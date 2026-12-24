// Short company addresses and common alternative names resolve to one canonical release key.
const aliases: Record<string, string> = { alphabet: "google", googl: "google", goog: "google", msft: "microsoft", amzn: "amazon", aws: "amazon", nvda: "nvidia", orcl: "oracle", "meta-platforms": "meta", facebook: "meta", avgo: "broadcom", crm: "salesforce" };
export function resolveCompanyKey(segment: string): string | null {
  let value: string;
  try { value = decodeURIComponent(segment).trim().toLowerCase(); } catch { return null; }
  const slug = value.replace(/^entity:company:/, "");
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  return `entity:company:${aliases[slug] ?? slug}`;
}
export const companyHref = (entityKey: string) => `/companies/${entityKey.split(":").at(-1)}`;
