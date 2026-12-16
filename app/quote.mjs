// Server-side estimator. Accepts only catalog IDs and integer quantities.
export function calculateQuote(catalog, {packageId, duration, addons, catalogVersion}) {
  const selected = catalog.packages.find(p => p.id === (packageId ?? 'creator'));
  if (!selected) throw new Error('Geçerli bir stüdyo paketi seçin.');
  if (catalogVersion != null && catalogVersion !== catalog.version) throw new Error('Fiyat listesi güncellendi. Lütfen sayfayı yenileyip tekrar deneyin.');
  if (!Number.isInteger(duration) || duration < 1 || duration > 8) throw new Error('Geçersiz çekim süresi.');
  const requests = addons ?? [];
  if (!Array.isArray(requests) || requests.length > catalog.addons.length) throw new Error('Geçersiz ek ekipman seçimi.');
  const seen=new Set();
  const lines=requests.map(r=>{
    if (!r || typeof r!=='object' || Array.isArray(r) || typeof r.id!=='string' || seen.has(r.id)) throw new Error('Geçersiz veya tekrar eden ekipman seçimi.');
    seen.add(r.id);
    const a=catalog.addons.find(x=>x.id===r.id);
    if (!a || selected.includedAddonIds.includes(a.id)) throw new Error('Seçtiğiniz ek ekipman pakete uygun değil.');
    const max=a.maxByPackage?.[selected.id] ?? a.max;
    if(!Number.isInteger(r.quantity)||r.quantity<1||r.quantity>max)throw new Error('Ek ekipman adedi paket kapasitesine uygun değil.');
    return {id:a.id,name:a.name,quantity:r.quantity,unit:a.unit,unitPrice:a.price,subtotal:a.price*r.quantity*(a.unit==='hour'?duration:1)};
  });
  const base=selected.hourlyRate*duration, extras=lines.reduce((total,l)=>total+l.subtotal,0);
  return {packageId:selected.id,packageName:selected.name,duration,base,extras,total:base+extras,addons:lines,demo:catalog.demo,currency:catalog.currency,catalogVersion:catalog.version};
}
