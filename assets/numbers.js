// Every public number on the site lives here, once.
// Pages show them through data-n="key" (text) or read window.VMN in scripts.
// Brand: the one place to rename the product in the nav, footer and tab titles.
// The logo is logo.svg (swap the file). Body copy: search-and-replace the name.
window.VMB = { name: 'VortexMind', logo: 'logo.svg' };
window.VMN = {
  avgErr: 1.8,                 // % average error across the whole airflow, hidden angles
  errByAngle: [[2.5, 3.07], [6.5, 1.50], [10.5, 1.51], [14.5, 1.01]], // [hidden angle deg, % error]
  vortexMm: 4.7,               // mm, vortex centre error at unseen angles
  tailsTested: 10080,
  tailsHit: 3144,
  proposals: 16776,
  proposalsHit: 0,
  simHours: '1.3 to 4.6',      // one detailed simulation on a laptop
  predSeconds: 0.02,           // one VortexMind prediction of the full 3D airflow
  mach: 0.2,
  reynolds: '1 million',
  angleMin: 0, angleMax: 16,
  tailMin: 5, tailMax: 16,
  tailReach: 1.3               // m from the nose
};
(function () {
  var n = window.VMN, f = {
    avgErr: n.avgErr.toFixed(1) + '%',
    vortexMm: n.vortexMm + ' mm',
    tailsTested: n.tailsTested.toLocaleString('en-US'),
    tailsHit: n.tailsHit.toLocaleString('en-US'),
    proposals: n.proposals.toLocaleString('en-US'),
    proposalsHit: String(n.proposalsHit),
    simHours: n.simHours + ' h',
    predSeconds: n.predSeconds + ' s',
    mach: 'Mach ' + n.mach,
    range: n.angleMin + '° to ' + n.angleMax + '°',
    tailRange: n.tailMin + '° to ' + n.tailMax + '°'
  };
  window.VMF = f;
  function fill() {
    var B = window.VMB;
    document.querySelectorAll('[data-brand]').forEach(function (e) { e.textContent = B.name; });
    if (B.name !== 'VortexMind') document.title = document.title.replace(/VortexMind/g, B.name);
    document.querySelectorAll('[data-n]').forEach(function (e) {
      var k = e.getAttribute('data-n');
      if (k in f) e.textContent = f[k];
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
