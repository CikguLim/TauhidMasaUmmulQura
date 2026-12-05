// js/engine/math-astro.js
const AstroMath = {
  dtr: (d) => d * Math.PI / 180,
  rtd: (r) => r * 180 / Math.PI,
  sin(d) { return Math.sin(this.dtr(d)); },
  cos(d) { return Math.cos(this.dtr(d)); },
  tan(d) { return Math.tan(this.dtr(d)); },
  arcsin(d) { return this.rtd(Math.asin(d)); },
  arccos(d) { return this.rtd(Math.acos(d)); },
  arccot(x) { return this.rtd(Math.atan(1 / x)); },
  arctan2(y, x) { return this.rtd(Math.atan2(y, x)); },
  mod(a, b) { return ((a % b) + b) % b; },
  value(str) { return +String(str).split(/[^0-9.+-]/)[0]; },
  isMin(str) { return String(str).indexOf('min') !== -1; },

  sunPosition(utcTime, lng, time) {
    const D = utcTime / 864e5 - 10957.5 + this.value(time) / 24 - lng / 360;
    const g = this.mod(357.529 + 0.98560028 * D, 360);
    const q = this.mod(280.459 + 0.98564736 * D, 360);
    const L = this.mod(q + 1.915 * this.sin(g) + 0.020 * this.sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = this.mod(this.arctan2(this.cos(e) * this.sin(L), this.cos(L)) / 15, 24);
    return {
      declination: this.arcsin(this.sin(e) * this.sin(L)),
      equation: q / 15 - RA
    };
  },

  midDay(utcTime, lng, time) {
    const eqt = this.sunPosition(utcTime, lng, time).equation;
    return this.mod(12 - eqt, 24);
  },

  angleTime(utcTime, location, angle, time, direction = 1) {
    const [lat, lng] = location;
    const decl = this.sunPosition(utcTime, lng, time).declination;
    const num = -this.sin(angle) - this.sin(lat) * this.sin(decl);
    const diff = this.arccos(num / (this.cos(lat) * this.cos(decl))) / 15;
    return this.midDay(utcTime, lng, time) + diff * direction;
  },

  asrAngle(utcTime, location, asrParam, time) {
    const [lat, lng] = location;
    const factor = asrParam === 'Hanafi' ? 2 : 1;
    const decl = this.sunPosition(utcTime, lng, time).declination;
    return -this.arccot(factor + this.tan(Math.abs(lat - decl)));
  }
};
