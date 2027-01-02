// HSE PIBG: Mode Pemantauan (Mesyuarat Agung) - Setiausaha & Bendahari
(function () {
  let mod = "setiausaha", i = 0, th = "";
  const css = document.createElement("style");
  css.textContent = "#pm{position:fixed;inset:0;z-index:20;background:var(--bg);overflow:auto;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 30px;font-size:19px}" +
    "#pm .isi{max-width:960px;margin:auto}#pm h2{font-size:1.5rem}#pm .d3{display:flex;gap:8px;margin-bottom:10px}#pm button[aria-pressed=true]{background:var(--ac);color:#fff}#pm svg text{font-size:12px}#pm textarea{min-height:240px}" +
    "@media print{main{display:none!important}#pm{position:static;overflow:visible;font-size:13px}#pm .np{display:none!important}#pm .kad{break-inside:avoid}}";
  document.head.appendChild(css);

  const tahunRek = r => r.tarikh.slice(0, 4);
  const tanda = r => (kel(r) ? -1 : 1) * +r.sen;
  const kad = (t, h) => `<div class="kad"><h2>${t}</h2>${h}</div>`;
  const usulKey = () => "pm_usul_" + th;
  const usul = () => { try { return localStorage.getItem(usulKey()) || ""; } catch (e) { return ""; } };

  function failSenarai(ruang, kat) {
    const a = F.filter(f => f.ruang === ruang && kf(f) === kat && String(f.dicipta_pada).slice(0, 4) >= th);
    return a.map(f => `<div class="r"><div>${esc(f.tajuk)}<br><small>${esc(String(f.dicipta_pada).slice(0, 10))}</small></div><button class="np" style="width:auto" data-fd="${f.id}">Buka</button></div>`).join("") || "<p class=mut>Belum ada fail.</p>";
  }

  function kira() {
    const a = D.filter(r => !r.batal), dt = a.filter(r => tahunRek(r) === th);
    const awal = a.filter(r => tahunRek(r) < th || (tahunRek(r) === th && r.jenis === "pertama")).reduce((t, r) => t + tanda(r), 0);
    const masuk = dt.filter(r => r.jenis === "masuk"), keluar = dt.filter(kel);
    const kum = x => x.reduce((o, r) => (o[r.kategori] = (o[r.kategori] || 0) + +r.sen, o), {});
    const bulan = BLN.map((_, n) => { const p = dt.filter(r => r.jenis !== "pertama" && +r.tarikh.slice(5, 7) === n + 1); return [jum(p.filter(r => !kel(r))), jum(p.filter(kel))]; });
    return { awal, m: jum(masuk), k: jum(keluar), akhir: awal + jum(masuk) - jum(keluar), kumM: kum(masuk), kumK: kum(keluar), keluar, bulan };
  }
  const baris = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<div class="r"><span>${esc(n)}</span><b>${rm(v)}</b></div>`).join("") || "<p class=mut>Tiada rekod.</p>";

  // Setiap fungsi ialah satu paparan. Nama pembayar, nama anak dan no. telefon tidak dipaparkan.
  const SLAID = {
    setiausaha: [
      () => kad("Ahli Jawatankuasa", ajkSusun().map(a => `<div class="r" style="justify-content:flex-start;align-items:center">${a.gambar ? `<a><img data-p="${esc(a.gambar)}" alt="" width="64" height="64" style="border-radius:50%;object-fit:cover"></a>` : ""}<div><b>${esc(a.nama)}</b><br><small>${esc(a.jawatan)}</small></div></div>`).join("") || "<p class=mut>Belum ada AJK.</p>"),
      () => kad("Minit mesyuarat", failSenarai("setiausaha", "Minit mesyuarat")),
      () => kad("Laporan aktiviti " + th, failSenarai("setiausaha", "Laporan aktiviti/mesyuarat")),
      () => kad("Usul ahli dan keputusan", `<textarea class="np" id="pmu" placeholder="Taip usul dan keputusan di sini">${esc(usul())}</textarea><small class="np">Disimpan pada peranti ini sahaja.</small><p id="pmt" style="white-space:pre-wrap">${esc(usul())}</p>`)
    ],
    bendahari: [
      () => { const x = kira(); return kad("Ringkasan kewangan " + th, [["Baki awal", x.awal], ["Jumlah masuk", x.m], ["Jumlah keluar", x.k], ["Baki akhir", x.akhir]].map(a => `<div class="r"><span>${a[0]}</span><b style="font-size:1.4rem">${rm(a[1])}</b></div>`).join("")); },
      () => { const x = kira(); return kad("Duit masuk ikut kategori", baris(x.kumM)) + kad("Perbelanjaan ikut kategori", donut(x.kumK)); },
      () => kad("Aliran bulanan", '<small><span class="in">■ Masuk</span> <span class="out">■ Keluar</span></small>' + bar(kira().bulan)),
      () => kad("Senarai perbelanjaan", kira().keluar.map(r => `<div class="r"><div>${esc(r.butiran)}<br><small>${esc(r.tarikh)}, ${esc(r.kategori)}${r.rujukan ? ", " + esc(r.rujukan) : ""}</small></div><b>${rm(+r.sen)}</b></div>`).join("") || "<p class=mut>Tiada perbelanjaan.</p>"),
      () => kad("Laporan kewangan", failSenarai("bendahari", "Laporan kewangan"))
    ]
  };

  function lukis(semua) {
    const el = $("pm"), S = SLAID[mod], ys = [...new Set(D.map(tahunRek))].sort();
    const btn = (a, t, on) => `<button data-pm="${a}"${on ? " aria-pressed=true" : ""}>${t}</button>`;
    el.innerHTML = `<div class="isi"><div class="np"><div class="d3">${btn("setiausaha", "SETIAUSAHA", mod === "setiausaha")}${btn("bendahari", "BENDAHARI", mod === "bendahari")}</div>
<div class="d3"><select id="pmth" aria-label="Tahun">${ys.map(y => `<option${y === th ? " selected" : ""}>${y}</option>`).join("") || `<option>${th}</option>`}</select>${btn("skrin", "Skrin penuh")}${btn("cetak", "PDF")}${btn("tutup", "Tutup")}</div></div>
<h2>Mesyuarat Agung PIBG SMK Selinsing ${semua ? "- " + (mod === "bendahari" ? "Penyata Bendahari " : "Laporan Setiausaha ") + th : ""}</h2>
${semua ? S.map(f => f()).join("") : S[i]()}
<div class="d3 np">${btn("sebelum", "‹ Sebelum")}<span style="align-self:center;white-space:nowrap">${i + 1}/${S.length}</span>${btn("seterusnya", "Seterusnya ›")}</div></div>`;
    muatGambar();
  }

  async function buka() {
    await muat();
    const ys = [...new Set(D.map(tahunRek))].sort(), lepas = String(new Date().getFullYear() - 1);
    th = ys.includes(lepas) ? lepas : ys[ys.length - 1] || String(new Date().getFullYear());
    const d = document.createElement("div"); d.id = "pm"; document.body.appendChild(d);
    mod = P.peranan === "bendahari" ? "bendahari" : "setiausaha"; i = 0; lukis();
  }

  const b = document.createElement("button");
  b.textContent = "Mode Pemantauan (Mesyuarat Agung)"; b.className = "u"; b.style.cssText = "--w:var(--sp);margin:0 0 12px";
  b.onclick = buka; $("isi").before(b);

  document.addEventListener("click", e => {
    const a = e.target.dataset && e.target.dataset.pm; if (!a) return;
    if (a === "tutup") { if (document.fullscreenElement) document.exitFullscreen(); $("pm").remove(); return; }
    if (a === "skrin") { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); return; }
    if (a === "cetak") { lukis(true); setTimeout(() => { window.print(); lukis(); }, 800); return; }
    const n = SLAID[mod].length;
    if (a === "sebelum") i = (i + n - 1) % n; else if (a === "seterusnya") i = (i + 1) % n; else { mod = a; i = 0; }
    lukis();
  });
  document.addEventListener("input", e => {
    if (e.target.id !== "pmu") return;
    try { localStorage.setItem(usulKey(), e.target.value); } catch (x) {}
    $("pmt").textContent = e.target.value;
  });
  document.addEventListener("change", e => { if (e.target.id === "pmth") { th = e.target.value; lukis(); } });
})();
