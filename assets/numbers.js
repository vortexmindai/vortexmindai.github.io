// Every public number on the site lives here, once.
// Pages show them through data-n="key" (text) or read window.VMN in scripts.
window.VMN = {
  avgErr: 4.0,                 // % average error across the whole airflow, hidden angles
  errByAngle: [[3, 4.48], [7, 6.09], [11, 3.92], [15, 1.53]], // [hidden angle deg, % error]
  vortexMm: 4.5,               // mm, vortex centre error at unseen angles
  tailsTested: 10080,
  tailsHit: 3068,
  proposals: 16815,
  proposalsHit: 0,
  simHours: '1.3 to 4.6',      // one detailed simulation on a laptop
  predSeconds: 0.04,           // one VortexMind prediction of the full 3D airflow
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
    document.querySelectorAll('[data-n]').forEach(function (e) {
      var k = e.getAttribute('data-n');
      if (k in f) e.textContent = f[k];
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
