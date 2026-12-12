// Amer Karim Numerical Integration - the trapezium rule, the midpoint rule and Simpson's rule on a
// polynomial typed the way a student writes it, each against the exact integral of the same function,
// so the error can be seen and halved (no DOM)
(function (root) {
  'use strict';

  function parsePoly(input) {
    if (typeof input !== 'string') throw new Error('اكتب الدالة كنص');
    var s = input.replace(/\s+/g, '').replace(/\u2212/g, '-');
    if (s === '') throw new Error('اكتب الدالة الأول');
    if (s.indexOf('/') !== -1) throw new Error('القسمة مش مدعومة، دي أداة كثيرة حدود');
    if (/[^0-9x^+\-.]/.test(s)) throw new Error('فيه رمز مش مفهوم في الدالة');
    var terms = s.match(/[+-]?[^+-]+/g);
    var powers = {};
    var top = 0;
    terms.forEach(function (term) {
      var sign = 1;
      var t = term;
      if (t.charAt(0) === '+') t = t.slice(1);
      else if (t.charAt(0) === '-') { sign = -1; t = t.slice(1); }
      var m = /^(\d*\.?\d*)(x?)(?:\^(\d+))?$/.exec(t);
      if (!m) throw new Error('الحد "' + term + '" مش مكتوب صح');
      var hasX = m[2] === 'x';
      if (!hasX && m[3] !== undefined) throw new Error('الأس لازم يكون على x');
      var coef = m[1] === '' ? 1 : Number(m[1]);
      if (!isFinite(coef)) throw new Error('معامل الحد "' + term + '" مش رقم');
      var power = hasX ? (m[3] === undefined ? 1 : Number(m[3])) : 0;
      powers[power] = (powers[power] || 0) + sign * coef;
      if (power > top) top = power;
    });
    var out = [];
    for (var i = 0; i <= top; i++) out.push(powers[i] || 0);
    return out;
  }

  function evaluate(coeffs, x) {
    var total = 0;
    for (var i = coeffs.length - 1; i >= 0; i--) total = total * x + coeffs[i];
    return total;
  }

  function checkInterval(a, b) {
    var from = Number(a), to = Number(b);
    if (!isFinite(from) || !isFinite(to)) throw new Error('طرفي الفترة لازم يكونوا أرقام');
    if (from === to) throw new Error('لازم فترة مش صفرية');
    return { from: from, to: to };
  }

  function checkStrips(n) {
    var k = Number(n);
    if (!isFinite(k) || Math.floor(k) !== k) throw new Error('عدد الشرائح لازم يكون رقم صحيح');
    if (k < 1) throw new Error('عدد الشرائح لازم يكون واحد على الأقل');
    return k;
  }

  function exactIntegral(coeffs, a, b) {
    var f = checkInterval(a, b);
    var total = 0;
    for (var i = 0; i < coeffs.length; i++) {
      var power = i + 1;
      total += coeffs[i] * (Math.pow(f.to, power) - Math.pow(f.from, power)) / power;
    }
    return total;
  }

  function trapezium(coeffs, a, b, n) {
    var f = checkInterval(a, b);
    var k = checkStrips(n);
    var h = (f.to - f.from) / k;
    var sum = (evaluate(coeffs, f.from) + evaluate(coeffs, f.to)) / 2;
    for (var i = 1; i < k; i++) sum += evaluate(coeffs, f.from + i * h);
    return { value: sum * h, h: h };
  }

  function midpoint(coeffs, a, b, n) {
    var f = checkInterval(a, b);
    var k = checkStrips(n);
    var h = (f.to - f.from) / k;
    var sum = 0;
    for (var i = 0; i < k; i++) sum += evaluate(coeffs, f.from + (i + 0.5) * h);
    return { value: sum * h, h: h };
  }

  function simpson(coeffs, a, b, n) {
    var f = checkInterval(a, b);
    var k = checkStrips(n);
    if (k % 2 !== 0) throw new Error('قاعدة سمبسون محتاجة عدد شرائح زوجي');
    if (k < 2) throw new Error('قاعدة سمبسون محتاجة شريحتين على الأقل');
    var h = (f.to - f.from) / k;
    var sum = evaluate(coeffs, f.from) + evaluate(coeffs, f.to);
    for (var i = 1; i < k; i++) sum += (i % 2 === 0 ? 2 : 4) * evaluate(coeffs, f.from + i * h);
    return { value: sum * h / 3, h: h };
  }

  function compare(coeffs, a, b, n) {
    var exact = exactIntegral(coeffs, a, b);
    var t = trapezium(coeffs, a, b, n);
    var m = midpoint(coeffs, a, b, n);
    var out = {
      exact: exact,
      trapezium: t.value,
      midpoint: m.value,
      h: t.h,
      trapeziumError: t.value - exact,
      midpointError: m.value - exact
    };
    if (Number(n) % 2 === 0 && Number(n) >= 2) {
      var s = simpson(coeffs, a, b, n);
      out.simpson = s.value;
      out.simpsonError = s.value - exact;
    }
    return out;
  }

  function refine(coeffs, a, b, n) {
    var k = checkStrips(n);
    var coarse = compare(coeffs, a, b, k);
    var fine = compare(coeffs, a, b, 2 * k);
    return {
      coarse: coarse,
      fine: fine,
      trapeziumRatio: coarse.trapeziumError === 0 ? null : fine.trapeziumError / coarse.trapeziumError,
      simpsonRatio: (coarse.simpsonError === undefined || coarse.simpsonError === 0) ? null : fine.simpsonError / coarse.simpsonError
    };
  }

  var api = {
    parsePoly: parsePoly,
    evaluate: evaluate,
    exactIntegral: exactIntegral,
    trapezium: trapezium,
    midpoint: midpoint,
    simpson: simpson,
    compare: compare,
    refine: refine
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NumericalIntegration = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);