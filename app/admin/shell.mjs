import {esc} from './cms.mjs';
// Filom's Comducom toolbar/sidebar contract: independent sections, common
// list/edit/publish screens and module IDs. Node-compatible rendition; no React
// runtime, unrelated Filom data, or credentials are copied into this project.
export const modules=[
 {id:'overview',ad:'Pano',icon:'◫',group:'Yönetim'},
 {id:'pages',ad:'Sayfalar',icon:'▤',group:'İçerik'},
 {id:'blog',ad:'Blog',icon:'✎',group:'İçerik'},
 {id:'common',ad:'Menüler ve alt bilgi',icon:'≡',group:'Görünüm'},
 {id:'media',ad:'Medya',icon:'▧',group:'Görünüm'},
 {id:'catalog',ad:'Paketler ve fiyatlar',icon:'₺',group:'Stüdyo'},
 {id:'equipment',ad:'Ekipman ve hizmetler',icon:'◉',group:'Stüdyo'},
 {id:'bookings',ad:'Rezervasyonlar',icon:'▦',group:'Stüdyo'},
 {id:'payments',ad:'Ödeme ayarları',icon:'▰',group:'Stüdyo'},
 {id:'publish',ad:'Yayın ve revizyonlar',icon:'↗',group:'Sistem'}
];
export function adminHTML({records=[],total=0}={}){
 const nav=[...new Set(modules.map(m=>m.group))].map(g=>'<div class="nav-group"><span>'+esc(g)+'</span>'+modules.filter(m=>m.group===g).map(m=>'<button class="nav-item" type="button" data-screen="'+esc(m.id)+'"><i aria-hidden="true">'+esc(m.icon)+'</i>'+esc(m.ad)+'</button>').join('')+'</div>').join('');
 const rows=records.map(r=>'<tr><td>'+esc(r.reference)+'</td><td>'+esc(r.date)+' '+esc(r.time)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.notes)+'</td><td>'+esc(r.quote?.packageName||'')+' '+esc((r.quote?.addons||[]).map(a=>a.name).join(', '))+'</td><td>Onay bekliyor</td></tr>').join('');
 return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Stüdyo Kartal Yönetim</title><link rel="stylesheet" href="/admin/admin.css"><script defer src="/admin/admin.js"></script></head><body><header class="toolbar"><button id="menu-toggle" type="button" aria-label="Yönetim menüsü" aria-expanded="false">☰</button><a class="brand" href="/admin">STÜDYO<span>KARTAL</span></a><a class="visit" href="/" target="_blank" rel="noopener">Siteyi görüntüle ↗</a><div class="toolbar-end"><span id="draft-badge">Yükleniyor</span><button id="top-publish" type="button" class="toolbar-action">Yayın merkezi ↗</button><span class="admin-user">Yönetim</span></div></header><aside class="sidebar" id="sidebar"><div class="workspace"><div class="workspace-symbol">S</div><div><strong>Stüdyo Kartal</strong><small>Site yönetimi</small></div></div><nav aria-label="Yönetim ekranları">'+nav+'</nav></aside><main class="content" id="content"><header class="heading"><div><p class="eyebrow">Yönetim paneli</p><h1>Stüdyo yönetimi</h1></div></header><p>Panel verileri yükleniyor…</p><noscript><h2>Son çekim talepleri ('+esc(total)+')</h2><div class="table-wrap"><table><thead><tr><th>Referans</th><th>Tarih</th><th>Ad soyad</th><th>Not</th><th>Paket ve ek hizmetler</th><th>Durum</th></tr></thead><tbody>'+rows+'</tbody></table></div><p>İçerik düzenlemek için JavaScript gerekli.</p></noscript></main><div id="toast" role="status" aria-live="polite"></div></body></html>';
}
