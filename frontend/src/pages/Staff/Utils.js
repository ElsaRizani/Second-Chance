// 1. Funksioni për kërkim
export function matches(term, ...values) {
  const t = term.trim().toLowerCase();
  return !t || values.some((v) => String(v ?? "").toLowerCase().includes(t));
}

export const euro = (n) => `${Number(n).toFixed(2)} €`;

//universal filtering tables 
export function filterData(items, search, tab, tabValue, filterField) {
  const searched = items.filter(item => matches(search, ...Object.values(item)));
  
  if (tab === "ALL" || !filterField) return searched;
  return searched.filter(item => item[filterField] === tabValue);
}

export function generateUserTabs(users) {
  return [
    { key: "ALL", label: "Të gjithë", count: users.length },
    { key: "CITIZENS", label: "Qytetarët", count: users.filter(u => u.role === "CITIZEN").length },
    { key: "STAFF", label: "Stafi", count: users.filter(u => u.role === "STAFF" || u.role === "ADMIN").length },
  ];
}