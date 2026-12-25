// Built by @frenkiofficial — https://github.com/frenkiofficial
const C_state = { events: JSON.parse(JSON.stringify(CATERING_DATA.events)), filter: "All", query: "", selectedId: "C-101", sampleIdx: 0, note: "" };
const C_money = n => "$" + n.toFixed(2);
const C_total = e => e.guests * e.perGuest + e.addons;
const C_balance = e => C_total(e) - e.deposit;
const C_STAGES = ["Inquiry", "Confirmed", "Preparing", "Delivered"];
function C_visible() {
  return C_state.events.filter(e => (C_state.filter === "All" || e.status === C_state.filter) &&
    (e.client + " " + e.id + " " + e.event + " " + e.venue).toLowerCase().includes(C_state.query.toLowerCase()));
}
function C_render() {
  const all = C_state.events;
  const upcoming = all.filter(e => e.status !== "Delivered");
  document.getElementById("statEvents").textContent = upcoming.length + " of " + all.length;
  document.getElementById("statGuests").textContent = upcoming.reduce((s, e) => s + e.guests, 0);
  document.getElementById("statRevenue").textContent = C_money(upcoming.reduce((s, e) => s + C_total(e), 0));
  document.getElementById("statBalance").textContent = C_money(upcoming.reduce((s, e) => s + C_balance(e), 0));
  const filters = ["All"].concat(C_STAGES);
  document.getElementById("filters").innerHTML = filters.map(f =>
    `<button class="${f === C_state.filter ? "active" : ""}" onclick="C_setFilter('${f}')">${f}</button>`).join("");
  const vis = C_visible();
  document.getElementById("listMeta").textContent = `Showing ${vis.length} of ${all.length} events`;
  document.getElementById("list").innerHTML = vis.length ? vis.map(e => `
    <div class="row ${e.id === C_state.selectedId ? "active" : ""}" onclick="C_select('${e.id}')">
      <div><b><span class="ticket">${e.id}</span>${e.client} — ${e.event}</b><small>${e.dateLabel} · ${e.venue}</small></div>
      <div class="right"><span class="badge ${e.status === "Delivered" ? "done" : e.status === "Inquiry" ? "urgent" : ""}">${e.status}</span>
      <span class="badge">${e.guests} guests</span><span class="badge">${C_money(C_total(e))}</span></div>
    </div>`).join("") : `<p class="meta">No events match that search.</p>`;
  const e = all.find(x => x.id === C_state.selectedId) || vis[0] || all[0];
  if (e) {
    const idx = C_STAGES.indexOf(e.status);
    const next = C_STAGES[idx + 1];
    document.getElementById("detailTitle").textContent = e.id + " — " + e.client;
    document.getElementById("detail").innerHTML = `
      <dl><dt>Event</dt><dd>${e.event} · ${e.dateLabel}</dd><dt>Venue</dt><dd>${e.venue}</dd>
      <dt>Package</dt><dd>${e.packageName} — ${e.guests} guests × ${C_money(e.perGuest)} = ${C_money(e.guests * e.perGuest)}</dd>
      <dt>Add-ons</dt><dd>${e.addonLabel} — ${C_money(e.addons)}</dd>
      <dt>Total</dt><dd>${C_money(C_total(e))} (${C_money(C_total(e) / e.guests)} per guest all-in)</dd>
      <dt>Deposit</dt><dd>${C_money(e.deposit)} paid · balance ${C_money(C_balance(e))}</dd>
      <dt>Menu</dt><dd>${e.menu}</dd>
      <dt>Prep plan</dt><dd>${e.guests} mains · ${e.guests * 2} drinks · ${Math.ceil(e.guests * 0.8)} desserts</dd></dl>
      <div class="steps">${C_STAGES.map((s, i) => `<span class="step ${i <= idx ? "on" : ""}">${s}</span>`).join("")}</div>
      <div class="actions">
        <button class="primary" ${next ? "" : "disabled"} onclick="C_advance()">${next ? "Move to " + next : "Completed"}</button>
        <button onclick="C_addGuests()">Add 10 guests</button>
        <button onclick="C_addSample()">Add sample event</button>
      </div>`;
  }
  document.getElementById("note").textContent = C_state.note;
}
function C_setFilter(f) { C_state.filter = f; C_render(); }
function C_select(id) { C_state.selectedId = id; C_state.note = ""; C_render(); }
function C_selected() { return C_state.events.find(e => e.id === C_state.selectedId); }
function C_advance() {
  const e = C_selected(); if (!e) return;
  const idx = C_STAGES.indexOf(e.status);
  if (idx >= C_STAGES.length - 1) return;
  e.status = C_STAGES[idx + 1];
  C_state.note = `${e.id} (${e.client}) moved to "${e.status}" — total ${C_money(C_total(e))}, balance ${C_money(C_balance(e))}.`;
  C_render();
}
function C_addGuests() {
  const e = C_selected(); if (!e) return;
  e.guests += 10;
  C_state.note = `Guest count for ${e.id} (${e.client}) is now ${e.guests} — new total ${C_money(C_total(e))}, balance ${C_money(C_balance(e))}.`;
  C_render();
}
function C_addSample() {
  const s = CATERING_DATA.sampleEvents[C_state.sampleIdx++ % CATERING_DATA.sampleEvents.length];
  if (C_state.events.some(e => e.id === s.id)) { C_state.note = "Sample events already added — reset the demo to add them again."; C_render(); return; }
  C_state.events.push(JSON.parse(JSON.stringify(s)));
  C_state.selectedId = s.id;
  C_state.note = `New inquiry ${s.id} from ${s.client} — ${s.event}, ${s.guests} guests, estimated ${C_money(C_total(s))}.`;
  C_render();
}
document.getElementById("search").addEventListener("input", e => { C_state.query = e.target.value; C_render(); });
document.getElementById("resetBtn").addEventListener("click", () => {
  C_state.events = JSON.parse(JSON.stringify(CATERING_DATA.events));
  C_state.filter = "All"; C_state.query = ""; document.getElementById("search").value = "";
  C_state.selectedId = "C-101"; C_state.sampleIdx = 0; C_state.note = "Demo reset to the original event list."; C_render();
});
C_render();
