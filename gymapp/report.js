/* Lokal rapport – inga nätverksanrop och inga ändringar av träningsdata. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GymReport = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const day = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  function addDays(d, n) { const result = day(d); result.setDate(result.getDate() + n); return result; }
  function key(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function period(now, type) {
    const today = day(now);
    // Senaste avslutade fredag: natt till lördag kl 00.00, lokal tid.
    const ago = (today.getDay() + 1) % 7;
    const end = type === 'manual' ? today : addDays(today, -ago - 1);
    return {start:addDays(end,-6), end};
  }
  function create(data, now, type, health) {
    const range = period(now, type);
    const days = Array.from({length:7}, (_,i) => addDays(range.start, i));
    const iso = new Set(days.map(key));
    const balanceKeys = days.map(d => d.toDateString() + '_');
    const logs = (Array.isArray(data.wLog) ? data.wLog : []).filter(x => x && typeof x.d === 'string' && iso.has(x.d));
    const loggedDays = new Set(logs.map(x => x.d)).size;
    const balances = (Array.isArray(data.balDays) ? data.balDays : []).filter(x => typeof x === 'string' && balanceKeys.some(k => x.startsWith(k)));
    const balDays = new Set(balances.map(x => balanceKeys.find(k => x.startsWith(k)))).size;
    const coach = [];
    if (!logs.length && !balances.length) coach.push('Ingen aktivitet finns registrerad under perioden. Det betyder inte säkert att du inte tränat. Om du vill, börja lugnt med ett pass som känns möjligt.');
    else {
      coach.push(`Viktloggen innehåller poster på ${loggedDays} dagar och balans har markerats på ${balDays} dagar. Viktposter är inte ett säkert mått på antal genomförda pass.`);
      if (balDays === 0) coach.push('Om balans ingår i din plan kan du överväga en kort rutin med stöd som passar dig.');
      else coach.push('Fortsätt med balansövningar i en omfattning som passar dagsformen och använd stöd vid behov.');
      coach.push('Prioritera teknik och återhämtning. Öka inte belastning automatiskt; välj själv vad som känns rimligt.');
    }
    const site = [health.storageOK ? 'Datakontrollen tillåter skrivning på denna enhet.' : 'Datakontrollen tillåter inte skrivning. Följ appens datavarning och spara rådata om möjligt.',
      health.swControlled ? 'Den här sidan styrs av en service worker.' : 'Den här sidan styrs inte just nu av en service worker; offlinefunktion är inte verifierad.',
      'Rapporten testar inte säkerhet, server, riktiga enheter eller framtida offlinefunktion.'];
    const siteAdvice = [];
    if (!health.storageOK) siteAdvice.push('Undersök datavarningen innan du ändrar eller återställer data.');
    if (!health.swControlled) siteAdvice.push('Kontrollera installation och offline på en riktig enhet efter att appen laddats om.');
    siteAdvice.push('Testa viktiga flöden på mobil och gör en separat säkerhetskopia regelbundet.');
    return {kind:type, from:key(range.start), to:key(range.end), generatedAt:now.toISOString(), loggedDays, weightEntries:logs.length, balanceDays:balDays, balanceMarks:balances.length, schedules:Array.isArray(data.mySched) ? data.mySched.length : 0, coach, site, siteAdvice};
  }
  return {period, create};
});
