// A player's look: [character, mood]. Shared by the server (to check the numbers) and the phone.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AvatarOpts = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const MAX = [24, 14];
  const fix = a => MAX.map((m, i) => { const n = Array.isArray(a) ? Math.round(Number(a[i])) : 0; return Number.isFinite(n) && n >= 0 ? n % m : 0; });
  const random = () => [Math.floor(Math.random() * MAX[0]), 0];
  return { MAX, fix, random };
});
