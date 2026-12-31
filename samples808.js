// Sounds made for single tracks in the 808 library. Written by tools/samples808.mjs from tracks808/smp/*.json; don't edit by hand.
(() => { const L = window.CadenceSoundLib;
for (const [id, set, x] of [

]) { L.SETS[set] = [x.notes, {}]; L.I[id] = { n: x.n, f: 'x808', d: 'Made for a track in the 808 library', s: set, g: x.g ?? .8, r: x.r ?? .06, v: x.v ?? 0 }; }
Object.assign(L.DR, {

});
})();
