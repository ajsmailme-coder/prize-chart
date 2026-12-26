  /* ---------- questions by school year (Adam, 24 Dec 2026: "all players' ages are relevant to the education") ----------
     What each child is asked follows the national curriculum in England for their age: Year 1 for the five-year-olds (Effie,
     Marni), Year 2 for the sevens (Harry, Josie, Alfie) and Year 5 with a little Year 6 for the tens (Emily, Olivia);
     Harlie (11) gets mostly Year 6 maths.
     Checked against the Department for Education's programmes of study for maths and English (gov.uk, read 24 Dec 2026).
     Every question is short enough to read in its box: nothing is read out unless the child taps 🔊. */
  function ageOf(p){ var id = p && (p.id || p.kid); return (id && AGES[id]) || (p && p.kid === 'effie' ? 5 : 7); }
  function yearOf(p){ var a = ageOf(p); return a <= 6 ? 1 : a <= 8 ? 2 : 5; }
  function cpick(a){ return a[rint(0, a.length - 1)]; }
  function cshuf(a){ return a.slice().sort(function(){ return Math.random() - 0.5; }); }
  function cnum(n){ var s = String(n), i = s.indexOf('.'), w = i < 0 ? s : s.slice(0, i), f = i < 0 ? '' : s.slice(i); return w.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + f; }
  function cdec(x){ return String(Math.round(x * 1000) / 1000); }
  function cgbp(pence){ if (pence < 100) return pence + 'p'; var s = (pence / 100).toFixed(2); return '£' + cnum(s.replace(/\.00$/, '')); }
  function can(w){ return (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; }
  function cgcd(a, b){ return b ? cgcd(b, a % b) : a; }
  /* a question with its three answers: the right one and two that look possible */
  function cq(show, say, num, wrong, more){
    var seen = {}, w = [], i, q, v;
    seen[String(num)] = 1;
    for (i = 0; i < wrong.length && w.length < 2; i++){ v = wrong[i]; if (v == null || v === '' || seen[String(v)] || (typeof v === 'number' && (isNaN(v) || v < 0))) continue; seen[String(v)] = 1; w.push(v); }
    for (i = 1; w.length < 2 && i < 12; i++){ v = typeof num === 'number' ? num + i : null; if (v != null && !seen[String(v)]){ seen[String(v)] = 1; w.push(v); } }
    q = { show: show, say: say || show, num: num, opts: cshuf([num].concat(w)), cur: true };
    if (more) for (i in more) q[i] = more[i];
    return q;
  }
  function croman(n){ var R = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = '', i; for (i = 0; i < R.length; i++) while (n >= R[i][0]){ s += R[i][1]; n -= R[i][0]; } return s; }
  function cfactors(n){ var f = [], i; for (i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; }
  var C_PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], C_ODDCOMP = [9, 15, 21, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99];

  /* ================= YEAR 5 MATHS (ages 9–10) ================= */
  function y5NegFall(){ var t = rint(1, 9), f = rint(t + 1, t + 11), a = f - t;
      return cq(t + '°C falls by ' + f + '°. Now?', 'It is ' + t + ' degrees. The temperature falls by ' + f + ' degrees. What is the temperature now?', '−' + a + '°C', [a + '°C', '−' + (f + t) + '°C', '−' + (a + 2) + '°C']); }
  function y5Multiple(){ var m = cpick([6, 7, 8, 9, 11, 12]), r = m * rint(4, 12), no = [r + 1, r - 1, r + 2, r - 2, r + m - 1, r + 3].filter(function(x){ return x % m !== 0; });
      return cq('Which is a multiple of ' + m + '?', 'Which of these is a multiple of ' + m + '?', r, cshuf(no)); }
  function y5Square(){ var n = rint(3, 12); return cq(n + '²', 'What is ' + n + ' squared?', n * n, [n * 2, n * (n - 1), n * (n + 1), n * n + 10]); }
  function y5Cube(){ var n = cpick([2, 3, 4, 5, 10]); return cq(n + '³', 'What is ' + n + ' cubed?', n * n * n, [n * 3, n * n, n * n * (n + 1)]); }
  function y5Times10(){ var k = rint(11, 999), p = cpick([10, 100, 1000]); if (k % 100 === 0) k += 7;
      return cq(cdec(k / 100) + ' × ' + cnum(p), 'What is ' + cdec(k / 100) + ' multiplied by ' + cnum(p) + '?', cnum(cdec(k * p / 100)), [cnum(cdec(k * p / 10)), cnum(cdec(k * p / 1000)), cnum(cdec(k * p / 100 + p))]); }
  function y5Tables(){ var a = rint(6, 12), b = rint(6, 12); return cq(a + ' × ' + b, 'What is ' + a + ' times ' + b + '?', a * b, [a * b + a, a * b - b, a * b + 10, a * (b - 1) + 1]); }
  function y5Long(){ var a = rint(13, 98), b = rint(3, 9); return cq(a + ' × ' + b, 'What is ' + a + ' times ' + b + '?', a * b, [a * b + b, a * b - 10, a * b + 10, a * b - b]); }
  function y5Tens(){ var a = rint(2, 9) * 10, b = rint(2, 9) * 10; return cq(a + ' × ' + b, 'What is ' + a + ' times ' + b + '?', cnum(a * b), [cnum(a * b / 10), cnum(a * b * 10), cnum(a * b + 100)]); }
  function y5Divide(){ var b = rint(3, 9), q = rint(12, 98); return cq(cnum(b * q) + ' ÷ ' + b, 'What is ' + (b * q) + ' divided by ' + b + '?', q, [q + 1, q - 1, q + 10, q - 10]); }
  function y5FracAdd(){ var d = cpick([5, 7, 11, 13]), a = rint(1, d - 2), b = rint(1, d - 1 - a);
      return cq(a + '/' + d + ' + ' + b + '/' + d, 'What is ' + a + ' over ' + d + ' add ' + b + ' over ' + d + '?', (a + b) + '/' + d, [(a + b) + '/' + (d * 2), (a + b + 1) + '/' + d, (a * b + 1) + '/' + d]); }
  var Y5M = [
    /* place value to 1,000,000 */
    function(){ var d = cshuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), n = +d.join(''), i = rint(0, 4), v = d[i] * Math.pow(10, 5 - i);
      return cq('Value of the ' + d[i] + ' in ' + cnum(n) + '?', 'What is the value of the digit ' + d[i] + ' in ' + cnum(n) + '?', cnum(v), [cnum(v * 10), cnum(v / 10), cnum(v * 100)]); },
    /* rounding to the nearest 10, 100, 1,000 or 10,000 */
    function(){ var b = cpick([10, 100, 1000, 10000]), n, lo, hi, a; do { n = rint(11000, 98999); } while (n % b === b / 2 || n % b === 0); lo = Math.floor(n / b) * b; hi = lo + b; a = n - lo < hi - n ? lo : hi;
      return cq('Round ' + cnum(n) + ' to the nearest ' + cnum(b), 'Round ' + cnum(n) + ' to the nearest ' + cnum(b) + '.', cnum(a), [cnum(a === lo ? hi : lo), cnum(Math.round(n / (b * 10)) * b * 10), cnum(Math.round(n / (b / 10)) * (b / 10)), cnum(a + (a === lo ? -b : 2 * b)), cnum(a + 2 * b)]); },
    /* negative numbers in context */
    y5NegFall,
    function(){ var a = rint(2, 9), b = rint(2, 12);
      return cq('From −' + a + '°C up to ' + b + '°C: how many degrees?', 'The temperature goes from minus ' + a + ' degrees up to ' + b + ' degrees. How many degrees has it risen?', a + b, [Math.abs(b - a) || a + b + 2, a + b - 1, a + b + 10]); },
    /* Roman numerals to 1,000 and years */
    function(){ var n = cpick([14, 19, 24, 40, 44, 49, 60, 75, 90, 99, 140, 260, 400, 450, 600, 800, 900, 1000, 1066, 1666, 1999, 2012, 2026]), r = croman(n);
      return rint(0, 2) ? cq('What number is ' + r + '?', 'What number is this Roman numeral: ' + r.split('').join(' ') + '?', n < 1001 ? n : String(n), n < 1001 ? [n + 10, n > 20 ? n - 20 : n + 2, n + 100] : [String(n + 100), String(n - 10), String(n + 5)])
        : cq(n + ' in Roman numerals?', 'How do you write ' + n + ' in Roman numerals?', r, [croman(n + (n >= 100 ? 100 : 10)), croman(n > 12 ? n - (n > 100 ? 50 : 10) : n + 5), croman(n + 1)]); },
    /* adding and subtracting large numbers in your head */
    function(){ var a = rint(105, 895) * 100, b = rint(12, 98) * 100;
      return rint(0, 1) ? cq(cnum(a) + ' + ' + cnum(b), 'What is ' + cnum(a) + ' add ' + cnum(b) + '?', cnum(a + b), [cnum(a + b + 1000), cnum(a + b - 1000), cnum(a + b + 100)])
        : cq(cnum(a) + ' − ' + cnum(b), 'What is ' + cnum(a) + ' take away ' + cnum(b) + '?', cnum(a - b), [cnum(a - b + 1000), cnum(a - b - 1000), cnum(a - b - 100)]); },
    /* factors, multiples and common factors */
    function(){ var n = cpick([24, 30, 36, 40, 48, 56, 60, 72, 84, 96, 120]), f = cfactors(n).filter(function(x){ return x > 2 && x < n / 2; }), no = [5, 7, 9, 11, 13, 14, 16, 17, 18, 25].filter(function(x){ return n % x !== 0; });
      return cq('Which is a factor of ' + n + '?', 'Which of these is a factor of ' + n + '?', cpick(f), cshuf(no)); },
    y5Multiple,
    function(){ var P = cpick([[12, 18], [16, 24], [20, 30], [18, 27], [24, 36], [15, 25], [14, 21], [28, 42], [30, 45]]), com = cfactors(P[0]).filter(function(x){ return x > 1 && P[1] % x === 0; }), no = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter(function(x){ return !(P[0] % x === 0 && P[1] % x === 0); });
      return cq('A common factor of ' + P[0] + ' and ' + P[1] + '?', 'Which number is a factor of both ' + P[0] + ' and ' + P[1] + '?', com[com.length - 1], cshuf(no)); },
    /* prime numbers */
    function(){ return rint(0, 2) ? cq('Which is a prime number?', 'Which of these is a prime number?', cpick(C_PRIMES), cshuf(C_ODDCOMP))
      : cq('Which is NOT a prime number?', 'Which of these is not a prime number?', cpick(C_ODDCOMP), cshuf(C_PRIMES)); },
    /* square and cube numbers */
    y5Square,
    y5Cube,
    function(){ var s = cpick([16, 25, 36, 49, 64, 81, 100, 121, 144]); return cq('Which is a square number?', 'Which of these is a square number?', s, cshuf([s + 2, s - 3, s + 6, s - 6, s + 10])); },
    /* multiplying and dividing by 10, 100 and 1,000, decimals too */
    y5Times10,
    function(){ var n = rint(12, 9999), p = cpick([10, 100, 1000]);
      return cq(cnum(n) + ' ÷ ' + cnum(p), 'What is ' + cnum(n) + ' divided by ' + cnum(p) + '?', cdec(n / p), [cdec(n / p * 10), cdec(n / p / 10), cdec(n / p * 100)]); },
    /* multiplication: tables to 12 × 12, two digits by one, multiples of ten */
    y5Tables,
    y5Long,
    y5Tens,
    /* division, with and without remainders */
    y5Divide,
    function(){ var b = rint(3, 9), q = rint(4, 12), r = rint(1, b - 1), n = b * q + r; return cq(n + ' ÷ ' + b + ': what is the remainder?', 'What is the remainder when ' + n + ' is divided by ' + b + '?', r, [r + 1, r > 1 ? r - 1 : r + 2, q]); },
    /* fractions: equivalent, mixed numbers, adding, fractions of amounts, comparing */
    function(){ var F = cpick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8]]), k = rint(2, 6);
      return cq(F[0] + '/' + F[1] + ' = ?/' + (F[1] * k), F[0] + ' over ' + F[1] + ' is the same as how many over ' + (F[1] * k) + '?', F[0] * k, [F[0] * k + 1, F[0] + k, F[0] * k - 1, F[1] * k - F[1] + F[0]]); },
    function(){ var d = cpick([2, 3, 4, 5, 8]), w = rint(1, 4), r, n; do { r = rint(1, d - 1); } while (cgcd(r, d) !== 1); n = w * d + r;
      return rint(0, 1) ? cq(n + '/' + d + ' as a mixed number?', 'What is ' + n + ' over ' + d + ' as a mixed number?', w + ' ' + r + '/' + d, [(w + 1) + ' ' + r + '/' + d, r + ' ' + w + '/' + d, w + ' ' + (r + 1 < d ? r + 1 : r - 1 || d + 1) + '/' + d])
        : cq(w + ' ' + r + '/' + d + ' as an improper fraction?', 'What is ' + w + ' and ' + r + ' over ' + d + ' as an improper fraction?', n + '/' + d, [(w + r) + '/' + d, (w * d) + '/' + d, (n + 1) + '/' + d]); },
    y5FracAdd,
    function(){ var T = cpick([['1/2 + 1/4', '3/4', ['2/6', '2/4']], ['1/3 + 1/6', '1/2', ['2/9', '2/6']], ['3/8 + 1/4', '5/8', ['4/12', '4/8']], ['1/5 + 3/10', '1/2', ['4/15', '4/10']], ['2/3 + 1/6', '5/6', ['3/9', '3/6']], ['1/2 + 3/8', '7/8', ['4/10', '4/8']],
        ['3/4 − 1/8', '5/8', ['2/4', '2/8']], ['5/6 − 1/3', '1/2', ['4/3', '4/6']], ['7/10 − 1/5', '1/2', ['6/5', '6/10']], ['7/8 − 1/2', '3/8', ['6/6', '6/8']], ['1/2 + 1/6', '2/3', ['2/8', '2/6']], ['3/4 − 1/2', '1/4', ['2/2', '2/4']]]);
      return cq(T[0], 'What is ' + T[0].replace(/\//g, ' over ').replace('+', 'add').replace('−', 'take away') + '?', T[1], T[2]); },
    function(){ var b = cpick([3, 4, 5, 6, 8, 10]), a = rint(1, b - 1), n = b * rint(2, 12);
      return cq(a + '/' + b + ' of ' + n, 'What is ' + a + ' over ' + b + ' of ' + n + '?', n / b * a, [n / b, n / b * a + n / b, n - a, n / b * a + 1]); },
    function(){ var T = cpick([['2/3', '5/9', 0], ['3/4', '5/8', 0], ['1/2', '5/12', 0], ['3/5', '7/10', 1], ['5/6', '2/3', 0], ['3/8', '1/4', 0], ['7/12', '2/3', 1], ['4/5', '7/10', 0], ['1/3', '4/9', 1], ['5/8', '1/2', 0]]);
      return cq('Which is bigger: ' + T[0] + ' or ' + T[1] + '?', 'Which fraction is bigger, ' + T[0].replace('/', ' over ') + ' or ' + T[1].replace('/', ' over ') + '?', T[T[2]], [T[1 - T[2]], 'They are equal']); },
    /* decimals: as fractions, rounding, ordering, adding */
    function(){ var T = cpick([['0.7', '7/10', ['7/100', '1/7']], ['0.25', '1/4', ['1/25', '2/5']], ['0.5', '1/2', ['1/5', '5/100']], ['0.75', '3/4', ['7/5', '3/5']], ['0.2', '1/5', ['1/2', '2/100']], ['0.03', '3/100', ['3/10', '1/3']], ['0.4', '2/5', ['1/4', '4/100']], ['0.8', '4/5', ['1/8', '8/100']], ['0.01', '1/100', ['1/10', '1/1000']], ['0.6', '3/5', ['1/6', '6/100']], ['0.009', '9/1000', ['9/100', '9/10']], ['0.31', '31/100', ['31/10', '3/10']]]);
      return rint(0, 1) ? cq(T[0] + ' as a fraction?', 'What is ' + T[0] + ' as a fraction?', T[1], T[2]) : cq(T[1] + ' as a decimal?', 'What is ' + T[1].replace('/', ' over ') + ' as a decimal?', T[0], [cdec(+T[0] * 10), cdec(+T[0] / 10), cdec(+T[0] + 0.1)]); },
    function(){ var k; do { k = rint(111, 989); } while (k % 10 === 5 || k % 10 === 0); var a = Math.round(k / 10) / 10;
      return cq('Round ' + cdec(k / 100) + ' to 1 decimal place', 'Round ' + cdec(k / 100) + ' to one decimal place.', cdec(a), [cdec(a + (a * 10 > k / 10 ? -0.1 : 0.1)), String(Math.round(k / 100)), cdec(a + 1)]); },
    function(){ var k; do { k = rint(111, 989); } while (k % 100 === 50 || k % 100 === 0); var a = Math.round(k / 100);
      return cq('Round ' + cdec(k / 100) + ' to the nearest whole number', 'Round ' + cdec(k / 100) + ' to the nearest whole number.', a, [a + (a * 100 > k ? -1 : 1), cdec(Math.round(k / 10) / 10), a + 2]); },
    function(){ var a = rint(1, 8), b = rint(1, 9), c; do { c = rint(1, 9); } while (c === b); var L = ['0.' + b + '0' + c, '0.' + b + c, '0.0' + b + c].map(String), big = rint(0, 1), s = L.slice().sort(function(x, y){ return +x - +y; }); void a;
      return cq(big ? 'Which is the largest?' : 'Which is the smallest?', big ? 'Which of these decimals is the largest?' : 'Which of these decimals is the smallest?', big ? s[2] : s[0], [s[1], big ? s[0] : s[2]]); },
    function(){ var a = rint(11, 95), b = rint(1, 9) * 10, sub = rint(0, 1) && a > b; if (a % 10 === 0) a += 3;
      return sub ? cq(cdec(a / 100) + ' − ' + cdec(b / 100), 'What is ' + cdec(a / 100) + ' take away ' + cdec(b / 100) + '?', cdec((a - b) / 100), [cdec((a - b / 10) / 100), cdec((a - b) / 100 + 0.1), cdec((a - b) / 10)])
        : cq(cdec(a / 100) + ' + ' + cdec(b / 100), 'What is ' + cdec(a / 100) + ' add ' + cdec(b / 100) + '?', cdec((a + b) / 100), [cdec((a + b / 10) / 100), cdec((a + b) / 100 + 0.1), cdec((a + b) / 10)]); },
    function(){ var d = cshuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), i = rint(1, 3), nm = ['', 'tenths', 'hundredths', 'thousandths'];
      return cq('In ' + d[0] + '.' + d[1] + d[2] + d[3] + ', the ' + d[i] + ' is worth…', 'In ' + d[0] + ' point ' + d[1] + ' ' + d[2] + ' ' + d[3] + ', what is the digit ' + d[i] + ' worth?', d[i] + ' ' + nm[i], [d[i] + ' ' + nm[i === 1 ? 2 : 1], d[i] + ' ' + nm[i === 3 ? 2 : 3]]); },
    /* percentages: what they mean, equivalents, simple amounts */
    function(){ var T = cpick([['1/2', '50%'], ['1/4', '25%'], ['3/4', '75%'], ['1/5', '20%'], ['2/5', '40%'], ['3/5', '60%'], ['4/5', '80%'], ['1/10', '10%'], ['3/10', '30%'], ['7/10', '70%'], ['1/100', '1%'], ['1/25', '4%'], ['1/20', '5%'], ['0.5', '50%'], ['0.25', '25%'], ['0.4', '40%'], ['0.07', '7%'], ['0.9', '90%'], ['0.35', '35%']]), all = ['50%', '25%', '75%', '20%', '40%', '60%', '80%', '10%', '30%', '70%', '1%', '4%', '5%', '7%', '90%', '35%', '15%', '2%'];
      return cq(T[0] + ' as a percentage?', 'What is ' + T[0].replace('/', ' over ') + ' as a percentage?', T[1], cshuf(all)); },
    function(){ var T = cpick([[50, 2], [25, 4], [10, 10], [20, 5], [75, 4], [1, 100]]), n = T[1] * rint(2, 30), a = T[0] === 75 ? n / 4 * 3 : n / T[1];
      return cq(T[0] + '% of ' + cnum(n), 'What is ' + T[0] + ' per cent of ' + n + '?', a, [Math.round(T[0] === 10 ? n / 5 : n / 10), a + T[1], Math.round(T[0] === 50 ? n / 4 : n / 2), a + 1]); },
    /* measures: metric conversions, time, rough imperial sizes */
    function(){ var T = cpick([['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['kg', 'g', 1000], ['litres', 'ml', 1000]]), k = rint(11, 95); if (k % 10 === 0) k += 5;
      return rint(0, 1) ? cq(cdec(k / 10) + ' ' + T[0] + ' = ? ' + T[1], 'How many ' + T[1] + ' are there in ' + cdec(k / 10) + ' ' + T[0] + '?', cnum(cdec(k / 10 * T[2])), [cnum(cdec(k / 10 * T[2] / 10)), cnum(cdec(k / 10 * T[2] * 10)), cnum(cdec(k * T[2]))])
        : cq(cnum(cdec(k / 10 * T[2])) + ' ' + T[1] + ' = ? ' + T[0], 'How many ' + T[0] + ' is ' + cnum(cdec(k / 10 * T[2])) + ' ' + T[1] + '?', cdec(k / 10), [cdec(k), cdec(k / 100), cdec(k / 10 + 1)]); },
    function(){ var T = cpick([['minutes in 1½ hours', 90], ['minutes in 2½ hours', 150], ['minutes in 3 hours', 180], ['seconds in 4 minutes', 240], ['seconds in 2½ minutes', 150], ['days in 6 weeks', 42], ['days in 9 weeks', 63], ['months in 4 years', 48], ['hours in 2 days', 48], ['hours in 3 days', 72], ['weeks in 2 years', 104], ['minutes in ¾ of an hour', 45]]);
      return cq('How many ' + T[0] + '?', 'How many ' + T[0].replace('½', ' and a half').replace('¾', 'three quarters') + '?', T[1], [T[1] + 10, T[1] - 10, T[1] + 30, T[1] * 2]); },
    function(){ var T = cpick([['1 inch is about…', '2.5 cm', ['10 cm', '25 cm']], ['1 kg is about…', '2 pounds', ['10 pounds', '½ a pound']], ['1 litre is about…', '2 pints', ['10 pints', '½ a pint']], ['1 foot is about…', '30 cm', ['3 cm', '1 m']], ['A pint is about…', '½ a litre', ['2 litres', '5 litres']]]);
      return cq(T[0], T[0].replace('…', ' what?'), T[1], T[2]); },
    /* perimeter and area of rectangles */
    function(){ var l = rint(5, 15), w = rint(2, l - 1), k = rint(0, 2);
      return k === 0 ? cq('▭ ' + l + ' cm by ' + w + ' cm. Area in cm²?', 'A rectangle is ' + l + ' centimetres long and ' + w + ' centimetres wide. What is its area?', l * w, [2 * (l + w), l + w, l * w + l])
        : k === 1 ? cq('▭ ' + l + ' cm by ' + w + ' cm. Perimeter in cm?', 'A rectangle is ' + l + ' centimetres long and ' + w + ' centimetres wide. What is its perimeter?', 2 * (l + w), [l * w, l + w, 2 * (l + w) + 2])
        : cq('▭ Area ' + (l * w) + ' cm², length ' + l + ' cm. Width?', 'A rectangle has an area of ' + (l * w) + ' square centimetres. It is ' + l + ' centimetres long. How wide is it?', w, [w + 1, w + 2, l]); },
    function(){ var s = rint(4, 12); return rint(0, 1) ? cq('◻ Square, sides ' + s + ' m. Area in m²?', 'A square has sides of ' + s + ' metres. What is its area?', s * s, [s * 4, s * 2, s * s + s]) : cq('◻ Square, sides ' + s + ' m. Perimeter in m?', 'A square has sides of ' + s + ' metres. What is its perimeter?', s * 4, [s * s, s * 2, s * 4 + 4]); },
    /* angles */
    function(){ var a; do { a = rint(25, 155); } while (a === 90); return cq('Straight line: ' + a + '° + ?', 'Two angles sit on a straight line. One is ' + a + ' degrees. What is the other?', (180 - a) + '°', [(360 - a) + '°', (a < 90 ? 90 - a : a - 90) + '°', (190 - a) + '°']); },
    function(){ var a = rint(11, 29) * 10, b = rint(3, Math.floor((350 - a) / 10)) * 10; return cq('Round a point: ' + a + '° + ' + b + '° + ?', 'Three angles meet at a point. Two of them are ' + a + ' and ' + b + ' degrees. What is the third?', (360 - a - b) + '°', [Math.abs(180 - a - b) + '°', (370 - a - b) + '°', (a + b) + '°']); },
    function(){ var a; do { a = rint(12, 340); } while (a === 90 || a === 180); return cq('An angle of ' + a + '° is…', 'What kind of angle is ' + a + ' degrees?', a < 90 ? 'acute' : a < 180 ? 'obtuse' : 'reflex', ['acute', 'obtuse', 'reflex']); },
    function(){ var T = cpick([['A right angle = ?', 90], ['Half a turn = ?', 180], ['A full turn = ?', 360], ['Three right angles = ?', 270], ['Angles on a straight line add up to…', 180], ['Angles round a point add up to…', 360], ['The four angles of a rectangle add up to…', 360]]);
      return cq(T[0], T[0].replace(' = ?', ' is how many degrees?').replace('…', ' how many degrees?'), T[1] + '°', cshuf(['90°', '180°', '270°', '360°', '100°'])); },
    /* 3-D shapes and polygons */
    function(){ var T = cpick([['faces', 'cube', 6], ['edges', 'cube', 12], ['vertices', 'cube', 8], ['faces', 'cuboid', 6], ['edges', 'cuboid', 12], ['faces', 'triangular prism', 5], ['vertices', 'triangular prism', 6], ['edges', 'triangular prism', 9], ['faces', 'square-based pyramid', 5], ['vertices', 'square-based pyramid', 5], ['edges', 'square-based pyramid', 8], ['equal sides', 'regular hexagon', 6], ['equal sides', 'regular octagon', 8], ['equal sides', 'regular pentagon', 5]]);
      return cq('How many ' + T[0] + ' on ' + can(T[1]) + '?', 'How many ' + T[0] + ' does ' + can(T[1]) + ' have?', T[2], cshuf([4, 5, 6, 8, 9, 10, 12])); },
    /* timetables and the 24-hour clock */
    function(){ var h = rint(7, 20), m = cpick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]), d = cpick([25, 35, 40, 45, 50, 55, 65, 75, 80, 95]), t = h * 60 + m + d, f = function(x){ return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }, wrongDec = (Math.floor(t / 60) * 100 + t % 60) - (h * 100 + m);
      return cq('🚆 Leaves ' + f(h * 60 + m) + ', arrives ' + f(t) + '. How many minutes?', 'A train leaves at ' + f(h * 60 + m) + ' and arrives at ' + f(t) + '. How many minutes is the journey?', d, [wrongDec, d + 10, d - 10, d + 60]); },
    function(){ var h = rint(13, 23), m = cpick(['00', '15', '30', '45', '05', '50']);
      return cq(h + ':' + m + ' on a 12-hour clock?', 'What is ' + h + ' ' + m + ' on a twelve-hour clock?', (h - 12) + ':' + m + ' pm', [(h - 10) + ':' + m + ' pm', (h - 12) + ':' + m + ' am', (h - 11) + ':' + m + ' pm']); },
    /* money and measures problems, scaling */
    function(){ var p = cpick([125, 250, 375, 420, 85, 750, 199, 345, 60]), n = rint(3, 6), t = p * n;
      return cq(n + ' × ' + cgbp(p), n + ' things cost ' + cgbp(p) + ' each. How much altogether?', cgbp(t), [cgbp(t + 100), cgbp(t - 50), cgbp(t + p), cgbp(p * (n - 1) + 10)]); },
    function(){ var p = cpick([425, 350, 275, 180, 499, 615]), n = rint(2, 3), pay = p * n < 1000 ? 1000 : 2000, c = pay - p * n;
      return cq(n + ' at ' + cgbp(p) + '. Change from ' + cgbp(pay) + '?', 'You buy ' + n + ' things at ' + cgbp(p) + ' each and pay with ' + cgbp(pay) + '. How much change?', cgbp(c), [cgbp(p * n), cgbp(c + 100), cgbp(c - 10 > 0 ? c - 10 : c + 20), cgbp(pay - p)]); },
    function(){ var per = cpick([50, 75, 120, 150, 200]), a = cpick([2, 4]), b = cpick([6, 8, 10, 3]); if (a === b) b = 6;
      return cq('🍰 For ' + a + ' people: ' + (per * a) + ' g flour. For ' + b + '?', 'A recipe for ' + a + ' people uses ' + (per * a) + ' grams of flour. How many grams for ' + b + ' people?', cnum(per * b), [cnum(per * a + b * 10), cnum(per * b + per), cnum(per * a * 2 === per * b ? per * b * 2 : per * a * 2)]); },
    function(){ var sp = cpick([40, 50, 60, 80]), T = cpick([[1.5, '1½ hours', 'one and a half hours'], [2.5, '2½ hours', 'two and a half hours'], [3, '3 hours', 'three hours'], [0.5, 'half an hour', 'half an hour'], [4, '4 hours', 'four hours']]);
      return cq('🚗 ' + sp + ' km every hour. How far in ' + T[1] + '?', 'A car travels ' + sp + ' kilometres every hour. How far does it go in ' + T[2] + '?', (sp * T[0]) + ' km', [(sp * T[0] + sp) + ' km', (sp * T[0] - 10) + ' km', (sp + T[0] * 10) + ' km']); }
  ];
  /* A little Year 6 for when they're flying (the Wizard's harder ones, late castle rooms). */
  var Y6M = [
    function(){ var a = rint(2, 9), b = rint(2, 9), c = rint(2, 9); return cq(a + ' + ' + b + ' × ' + c, 'What is ' + a + ' add ' + b + ' times ' + c + '? Remember which part to do first.', a + b * c, [(a + b) * c, a * b + c, a + b + c]); },
    function(){ var a = rint(2, 9), b = rint(2, 9), c = rint(2, 6); return cq('(' + a + ' + ' + b + ') × ' + c, 'What is ' + a + ' add ' + b + ', all times ' + c + '?', (a + b) * c, [a + b * c, a * c + b, (a + b) * c + c]); },
    function(){ var n = rint(3, 12), m = rint(2, 6), c = rint(1, 9); return cq(m + 'n + ' + c + ' = ' + (m * n + c) + '. n = ?', m + ' n add ' + c + ' equals ' + (m * n + c) + '. What is n?', n, [n + 1, n - 1, m * n]); },
    function(){ var n = rint(3, 12), d = rint(2, 9); return cq('n ÷ ' + d + ' = ' + n + '. n = ?', 'n divided by ' + d + ' equals ' + n + '. What is n?', n * d, [n + d, n * d + d, n * d - d]); },
    function(){ var T = cpick([[15, 360, 54], [30, 250, 75], [5, 80, 4], [35, 200, 70], [15, 60, 9], [40, 150, 60], [5, 240, 12], [60, 45, 27], [15, 120, 18], [45, 200, 90]]); return cq(T[0] + '% of ' + T[1], 'What is ' + T[0] + ' per cent of ' + T[1] + '?', T[2], [T[2] + 10, Math.round(T[1] / T[0]), T[2] * 2, T[2] + 5]); },
    function(){ var m = rint(4, 12), L = [m - 3, m - 1, m + 1, m + 3]; if (rint(0, 1)) L = [m - 2, m, m, m + 2]; return cq('Mean of ' + cshuf(L).join(', ') + '?', 'What is the mean of ' + L.join(', ') + '?', m, [m + 1, m - 1, m * 4, L[3]]); },
    function(){ var a = rint(1, 3), b = rint(a + 1, 5), k = rint(2, 8), t = (a + b) * k; return cq('Share ' + t + ' in the ratio ' + a + ':' + b + '. Bigger share?', 'Share ' + t + ' sweets in the ratio ' + a + ' to ' + b + '. How many are in the bigger share?', b * k, [a * k, t / 2 === b * k ? t : Math.round(t / 2), b * k + k]); },
    function(){ var b = rint(2, 9) * 2, hgt = rint(3, 12); return cq('△ Base ' + b + ' cm, height ' + hgt + ' cm. Area in cm²?', 'A triangle has a base of ' + b + ' centimetres and a height of ' + hgt + ' centimetres. What is its area?', b * hgt / 2, [b * hgt, b + hgt, b * hgt / 2 + b]); },
    function(){ var a = rint(2, 6), b = rint(2, 5), c = rint(2, 5); return cq('Cuboid ' + a + ' × ' + b + ' × ' + c + ' cm. Volume in cm³?', 'A cuboid is ' + a + ' by ' + b + ' by ' + c + ' centimetres. What is its volume?', a * b * c, [a * b + c, 2 * (a * b + b * c + a * c), a * b * c + a * b]); },
    function(){ var r = rint(3, 25); return rint(0, 1) ? cq('○ Radius ' + r + ' cm. Diameter?', 'A circle has a radius of ' + r + ' centimetres. What is its diameter?', (r * 2) + ' cm', [r + ' cm', (r * 3) + ' cm', (r * 2 + 2) + ' cm']) : cq('○ Diameter ' + (r * 2) + ' cm. Radius?', 'A circle has a diameter of ' + (r * 2) + ' centimetres. What is its radius?', r + ' cm', [(r * 2) + ' cm', (r * 4) + ' cm', (r + 2) + ' cm']); },
    function(){ var T = cpick([['12/18', '2/3', ['3/4', '6/8']], ['9/12', '3/4', ['2/3', '4/5']], ['10/25', '2/5', ['1/5', '5/10']], ['8/20', '2/5', ['4/5', '1/4']], ['15/20', '3/4', ['5/6', '2/3']], ['6/9', '2/3', ['3/4', '1/3']], ['14/21', '2/3', ['7/10', '3/7']]]); return cq('Simplify ' + T[0], 'What is ' + T[0].replace('/', ' over ') + ' in its simplest form?', T[1], T[2]); },
    function(){ var m = cpick([5, 10, 20, 50]); return cq(m + ' miles is about ? km', 'Five miles is about eight kilometres. About how many kilometres is ' + m + ' miles?', (m / 5 * 8) + ' km', [(m / 8 * 5 > 3 ? Math.round(m / 8 * 5) : m + 1) + ' km', (m * 2) + ' km', (m + 8) + ' km']); }
  ];

  /* ================= YEAR 5 AND 6 ENGLISH ================= */
  /* the statutory spelling list for years 5 and 6, each with two spellings children really write */
  var Y5_SPELL = [['accommodate', 'accomodate', 'acommodate'], ['achieve', 'acheive', 'achive'], ['aggressive', 'agressive', 'aggresive'], ['amateur', 'amatuer', 'amature'], ['ancient', 'anchient', 'antient'], ['apparent', 'aparent', 'apparant'], ['appreciate', 'apreciate', 'appresiate'],
    ['available', 'availible', 'avaliable'], ['awkward', 'akward', 'awkwerd'], ['bargain', 'bargin', 'bargen'], ['category', 'catagory', 'categery'], ['cemetery', 'cemetary', 'cematery'], ['committee', 'commitee', 'comittee'], ['communicate', 'comunicate', 'communnicate'],
    ['competition', 'compitition', 'competision'], ['conscience', 'concience', 'consience'], ['conscious', 'concious', 'consious'], ['convenience', 'conveniance', 'convienence'], ['criticise', 'critisise', 'critacise'], ['curiosity', 'curiousity', 'curiosety'], ['definite', 'definate', 'defenite'],
    ['desperate', 'desparate', 'despirate'], ['determined', 'determind', 'deturmined'], ['dictionary', 'dictionery', 'dicshunary'], ['disastrous', 'disasterous', 'dissastrous'], ['embarrass', 'embarass', 'embaress'], ['environment', 'enviroment', 'environmant'], ['especially', 'espescially', 'especialy'],
    ['exaggerate', 'exagerate', 'exaggarate'], ['excellent', 'excelent', 'excellant'], ['existence', 'existance', 'exsistence'], ['explanation', 'explaination', 'explenation'], ['familiar', 'familier', 'fammiliar'], ['foreign', 'foriegn', 'forein'], ['forty', 'fourty', 'fortey'], ['frequently', 'frequantly', 'freequently'],
    ['government', 'goverment', 'govenment'], ['guarantee', 'garantee', 'guarentee'], ['harass', 'harrass', 'haras'], ['identity', 'identaty', 'idenity'], ['immediately', 'immediatly', 'imediately'], ['individual', 'individuel', 'indavidual'], ['interrupt', 'interupt', 'interrup'], ['language', 'langauge', 'languge'],
    ['leisure', 'liesure', 'leasure'], ['lightning', 'lightnin', 'litening'], ['marvellous', 'marvellus', 'marvalous'], ['mischievous', 'mischievious', 'mischevous'], ['muscle', 'mussle', 'muscel'], ['necessary', 'neccessary', 'necesary'], ['neighbour', 'nieghbour', 'neigbour'], ['nuisance', 'nuisence', 'newsance'],
    ['occupy', 'ocupy', 'occuppy'], ['occur', 'ocurr', 'occurr'], ['opportunity', 'oppertunity', 'oportunity'], ['parliament', 'parliment', 'parlament'], ['persuade', 'pursuade', 'perswade'], ['physical', 'phisical', 'physicle'], ['prejudice', 'predjudice', 'prejudise'], ['privilege', 'privelege', 'priviledge'],
    ['profession', 'proffession', 'profesion'], ['programme', 'programe', 'proggramme'], ['pronunciation', 'pronounciation', 'pronunceation'], ['queue', 'que', 'queu'], ['recognise', 'reconise', 'reckognise'], ['recommend', 'reccomend', 'recomend'], ['relevant', 'relevent', 'relavant'], ['restaurant', 'restaraunt', 'resturant'],
    ['rhyme', 'ryhme', 'rhime'], ['rhythm', 'rythm', 'rhythem'], ['sacrifice', 'sacrafice', 'sacrifise'], ['secretary', 'secratary', 'secretery'], ['shoulder', 'sholder', 'shouldar'], ['signature', 'signiture', 'signatuer'], ['sincerely', 'sincerly', 'sinserely'], ['soldier', 'soilder', 'soldger'],
    ['stomach', 'stomache', 'stumach'], ['sufficient', 'sufficent', 'suficient'], ['suggest', 'sugest', 'sudgest'], ['symbol', 'simbol', 'symbal'], ['system', 'sistem', 'systom'], ['temperature', 'temprature', 'tempreture'], ['thorough', 'thurough', 'thorogh'], ['twelfth', 'twelth', 'twelveth'],
    ['variety', 'vareity', 'variaty'], ['vegetable', 'vegtable', 'vegetible'], ['vehicle', 'vehical', 'vehicel'], ['yacht', 'yaught', 'yatch'],
    /* word endings taught in years 5 and 6 */
    ['delicious', 'delitious', 'delishous'], ['ambitious', 'ambicious', 'ambishous'], ['precious', 'pretious', 'preshous'], ['cautious', 'caucious', 'caushous'], ['official', 'offitial', 'offishal'], ['essential', 'essencial', 'essenshal'], ['possible', 'possable', 'posible'], ['comfortable', 'comfortible', 'comftable'],
    ['terrible', 'terrable', 'terible'], ['reasonable', 'reasonible', 'reasonabel'], ['independent', 'independant', 'indipendent'], ['important', 'importent', 'importunt'], ['receive', 'recieve', 'receve'], ['ceiling', 'cieling', 'sealing'], ['although', 'althow', 'allthough'], ['thought', 'thort', 'thougt']];
  /* words that sound alike (the pairs named in the curriculum), each in a sentence */
  var Y5_HOMO = [['We walked down the ___ of the church.', 'aisle', 'isle', 'ile'], ['The storm will ___ our plans.', 'affect', 'effect', 'afect'], ['We were not ___ to go in.', 'allowed', 'aloud', 'alowed'], ['Camels live in the ___.', 'desert', 'dessert', 'dezert'], ['I ___ my swimming test.', 'passed', 'past', 'pased'],
    ['The bus was ___ at the lights.', 'stationary', 'stationery', 'stationry'], ['___ coat is this?', 'Whose', 'Who’s', 'Whos'], ['She gave me some good ___.', 'advice', 'advise', 'advize'], ['I must ___ the piano.', 'practise', 'practice', 'practiss'], ['My favourite ___ is cornflakes.', 'cereal', 'serial', 'cerial'],
    ['He ___ the answer.', 'guessed', 'guest', 'gessed'], ['A ___ of cows crossed the road.', 'herd', 'heard', 'hurd'], ['She ___ the team onto the pitch.', 'led', 'lead', 'leed'], ['Please don’t ___ my sweets!', 'steal', 'steel', 'steall'], ['After the long walk he felt ___.', 'weary', 'wary', 'weery'],
    ['I felt a cold ___ from the window.', 'draught', 'draft', 'drauft'], ['The shop made a big ___.', 'profit', 'prophet', 'proffit'], ['We need to ___ the plan.', 'alter', 'altar', 'altur'], ['She held the horse by its ___.', 'bridle', 'bridal', 'bridel'], ['The climbers began their ___ of the mountain.', 'ascent', 'assent', 'asent'],
    ['He paid me a lovely ___.', 'compliment', 'complement', 'complimant'], ['What a clever ___ for opening tins!', 'device', 'devise', 'divice'], ['The show will ___ as planned.', 'proceed', 'precede', 'proseed'], ['We ___ a strange noise.', 'heard', 'herd', 'heared'], ['They walked ___ the park.', 'past', 'passed', 'parst'],
    ['Chocolate cake for ___!', 'dessert', 'desert', 'desurt'], ['I read the story ___ to the class.', 'aloud', 'allowed', 'alowd'], ['Be ___ of the dog. It bites!', 'wary', 'weary', 'warey'], ['___ coming to the party?', 'Who’s', 'Whose', 'Whos'], ['The medicine had no ___.', 'effect', 'affect', 'efect']];
  /* each word with its class: d determiner, a adjective, n noun, v verb, r adverb, p pronoun, x preposition */
  var Y5_SENT = ['The/d old/a dog/n barked/v loudly/r', 'She/p quickly/r opened/v the/d heavy/a door/n', 'A/d tiny/a mouse/n ran/v under/x the/d table/n', 'They/p often/r play/v football/n after/x school/n', 'The/d brave/a knight/n fought/v the/d dragon/n fiercely/r',
    'We/p swam/v in/x the/d cold/a sea/n yesterday/r', 'He/p carefully/r carried/v the/d hot/a soup/n', 'My/d sister/n happily/r sang/v a/d silly/a song/n', 'The/d noisy/a children/n ran/v outside/r', 'I/p never/r eat/v cold/a porridge/n'];
  var Y5_CLASS = { a: 'adjective', n: 'noun', v: 'verb', r: 'adverb', p: 'pronoun', x: 'preposition' };
  var Y5W = [
    function(){ var w = cpick(Y5_SPELL); return cq('Which one is spelt right?', 'Which one spells ' + w[0] + '?', w[0], [w[1], w[2]], { word: true }); },
    function(){ var w = cpick(Y5_SPELL); return cq('Which one is spelt right?', 'Which one spells ' + w[0] + '?', w[0], [w[1], w[2]], { word: true }); },
    function(){ var T = cpick(Y5_HOMO); return cq(T[0], 'Which word fits? ' + T[0].replace('___', 'blank'), T[1], [T[2], T[3]]); },
    function(){ var T = cpick(Y5_HOMO); return cq(T[0], 'Which word fits? ' + T[0].replace('___', 'blank'), T[1], [T[2], T[3]]); },
    function(){ return cq('Which word is a modal verb?', 'Which of these words is a modal verb?', cpick(['might', 'could', 'should', 'would', 'must', 'will', 'can', 'may', 'shall']), cshuf(['quickly', 'jumped', 'happy', 'because', 'running', 'never', 'often', 'went', 'under'])); },
    function(){ return cq('Which word is a relative pronoun?', 'Which of these words is a relative pronoun?', cpick(['who', 'which', 'whose', 'whom']), cshuf(['because', 'and', 'very', 'under', 'quickly', 'but', 'the', 'if'])); },
    function(){ return cq('Which word shows something MIGHT happen?', 'Which word shows that something might happen?', cpick(['perhaps', 'possibly', 'maybe', 'probably']), cshuf(['quickly', 'yesterday', 'loudly', 'outside', 'gently', 'always'])); },
    function(){ return cq('Which can show parenthesis (extra information)?', 'Which punctuation marks can show parenthesis, a bit of extra information?', cpick(['brackets', 'dashes', 'a pair of commas']), cshuf(['full stops', 'question marks', 'apostrophes', 'exclamation marks'])); },
    function(){ var T = cpick([['simple', 'simplify', ['simplise', 'simplate']], ['pollen', 'pollinate', ['pollenise', 'pollenify']], ['apology', 'apologise', ['apologate', 'apologify']], ['class', 'classify', ['classise', 'classate']], ['active', 'activate', ['activise', 'activify']], ['real', 'realise', ['realate', 'realify']],
        ['beauty', 'beautify', ['beautise', 'beautate']], ['critic', 'criticise', ['criticate', 'criticify']], ['solid', 'solidify', ['solidise', 'solidate']], ['advert', 'advertise', ['advertify', 'advertate']], ['medicine', 'medicate', ['medicise', 'medicify']], ['pure', 'purify', ['purise', 'purate']]]);
      return cq('Turn “' + T[0] + '” into a verb', 'Which is the verb made from ' + T[0] + '?', T[1], T[2]); },
    function(){ var T = cpick([['behave badly', 'misbehave', ['disbehave', 'unbehave']], ['appear again', 'reappear', ['disappear', 'overappear']], ['not agree', 'disagree', ['unagree', 'misagree']], ['melt the ice off', 'defrost', ['unfrost', 'disfrost']], ['understand wrongly', 'misunderstand', ['disunderstand', 'ununderstand']],
        ['cook for too long', 'overcook', ['miscook', 'discook']], ['build again', 'rebuild', ['overbuild', 'unbuild']], ['not trust', 'distrust', ['untrust', 'detrust']], ['sleep too long', 'oversleep', ['resleep', 'missleep']], ['spell wrongly', 'misspell', ['disspell', 'unspell']]]);
      return cq('Which word means “' + T[0] + '”?', 'Which word means to ' + T[0] + '?', T[1], T[2]); },
    function(){ var W = cpick(Y5_SENT).split(' ').map(function(x){ return x.split('/'); }), text = W.map(function(x){ return x[0]; }).join(' ') + '.', once = Object.keys(Y5_CLASS).filter(function(c){ return W.filter(function(x){ return x[1] === c; }).length === 1; }), k = cpick(once),
        right = W.filter(function(x){ return x[1] === k; })[0][0], wr = W.filter(function(x){ return x[1] !== k && x[1] !== 'd'; }).map(function(x){ return x[0]; });
      return cq('“' + text + '” Which word is the ' + Y5_CLASS[k] + '?', 'In the sentence: ' + text + ' Which word is the ' + Y5_CLASS[k] + '?', right, cshuf(wr)); },
    function(){ var T = cpick([['enormous', 'huge', ['tiny', 'narrow']], ['ancient', 'very old', ['modern', 'shiny']], ['furious', 'angry', ['calm', 'sleepy']], ['reluctant', 'unwilling', ['eager', 'delighted']], ['courageous', 'brave', ['timid', 'careless']], ['weary', 'tired', ['lively', 'hungry']], ['vanish', 'disappear', ['arrive', 'shine']],
        ['swift', 'fast', ['slow', 'heavy']], ['fragile', 'easily broken', ['very strong', 'very heavy']], ['assist', 'help', ['hinder', 'ignore']], ['peculiar', 'strange', ['ordinary', 'famous']], ['purchase', 'buy', ['sell', 'borrow']]]);
      return cq('“' + T[0] + '” means…', 'What does ' + T[0] + ' mean?', T[1], T[2]); },
    function(){ var T = cpick([['ancient', 'modern', ['old', 'huge']], ['expand', 'shrink', ['grow', 'explode']], ['generous', 'mean', ['kind', 'rich']], ['victory', 'defeat', ['win', 'prize']], ['arrive', 'depart', ['reach', 'enter']], ['permit', 'forbid', ['allow', 'ticket']], ['maximum', 'minimum', ['most', 'middle']],
        ['accept', 'refuse', ['take', 'agree']], ['temporary', 'permanent', ['short', 'quick']], ['cautious', 'reckless', ['careful', 'nervous']]]);
      return cq('The opposite of “' + T[0] + '”?', 'Which word is the opposite of ' + T[0] + '?', T[1], T[2]); },
    function(){ var T = cpick([['the ___ toys (two girls)', 'girls’', ['girl’s', 'girls']], ['the ___ bone (one dog)', 'dog’s', ['dogs’', 'dogs']], ['the ___ coats (the children)', 'children’s', ['childrens’', 'childrens']], ['The dog wagged ___ tail.', 'its', ['it’s', 'its’']], ['___ raining again.', 'It’s', ['Its', 'Its’']], ['the ___ nests (three birds)', 'birds’', ['bird’s', 'birds']], ['the ___ hat (one man)', 'man’s', ['mans’', 'mans']]]);
      return cq(T[0], 'Which one is right? ' + T[0].replace('___', 'blank'), T[1], T[2]); },
    function(){ var T = cpick([['She ___ finished her homework.', 'has', ['have', 'is']], ['They ___ been to London twice.', 'have', ['has', 'is']], ['I ___ never seen a whale.', 'have', ['has', 'am']], ['We ___ done it!', 'have', ['has', 'did']], ['If I ___ you, I would say sorry.', 'were', ['was', 'am']], ['Neither of them ___ ready.', 'is', ['are', 'am']]]);
      return cq(T[0], 'Which word fits? ' + T[0].replace('___', 'blank'), T[1], T[2]); },
    function(){ var T = cpick([['knight', 'k', ['n', 't']], ['island', 's', ['l', 'd']], ['doubt', 'b', ['d', 't']], ['lamb', 'b', ['l', 'm']], ['solemn', 'n', ['l', 'm']], ['wrist', 'w', ['r', 's']], ['gnome', 'g', ['n', 'm']], ['castle', 't', ['s', 'l']], ['answer', 'w', ['n', 's']],
        ['honest', 'h', ['n', 's']], ['autumn', 'n', ['t', 'm']], ['scissors', 'c', ['s', 'r']], ['thumb', 'b', ['t', 'm']], ['knee', 'k', ['n', 'e']], ['write', 'w', ['r', 't']], ['comb', 'b', ['c', 'm']]]);
      return cq('Which letter is silent in “' + T[0] + '”?', 'Which letter is silent in the word ' + T[0] + '?', T[1], T[2]); },
    function(){ var T = cpick([['ask for', 'request', ['beg', 'grab']], ['find out', 'discover', ['dig up', 'spot']], ['go in', 'enter', ['pop in', 'nip in']], ['get', 'receive', ['grab', 'nab']], ['help', 'assist', ['muck in', 'pitch in']], ['sorry', 'I apologise', ['oops', 'my bad']]]);
      return cq('Most formal way to say “' + T[0] + '”?', 'Which is the most formal way to say ' + T[0] + '?', T[1], T[2]); }
  ];

  /* ================= YEAR 2 (ages 6–7) – the extra topics beside the tables and sums they already get ================= */
  var Y2M = [
    function(){ var even = rint(0, 1), r = rint(11, 49) * 2 + (even ? 0 : 1), w = [r + 1, r - 1, r + 3, r - 3]; return cq(even ? 'Which number is even?' : 'Which number is odd?', even ? 'Which of these numbers is even?' : 'Which of these numbers is odd?', r, cshuf(w)); },
    function(){ var a = rint(11, 98), b; do { b = rint(11, 98); } while (b === a && rint(0, 4)); return cq(a + ' ◯ ' + b + '   Which sign?', 'Which sign goes between ' + a + ' and ' + b + '?', a < b ? '<' : a > b ? '>' : '=', ['<', '>', '=']); },
    function(){ var T = cpick([[3, 1, '⅓'], [4, 1, '¼'], [4, 3, '¾'], [2, 1, '½'], [4, 2, '2/4']]), n = T[0] * rint(1, 6); return cq(T[2] + ' of ' + n, 'What is ' + ({ '⅓': 'one third', '¼': 'one quarter', '¾': 'three quarters', '½': 'one half', '2/4': 'two quarters' })[T[2]] + ' of ' + n + '?', n / T[0] * T[1], [n / T[0] * T[1] + 1, n / T[0] * T[1] + 2, n - 1], { pic: n <= 12 ? rep('🍪', n) : '' }); },
    function(){ return cq('2/4 is the same as…', 'Two quarters is the same as which fraction?', '½', ['¼', '¾', '⅓']); },
    function(){ var T = cpick([['Minutes in an hour?', 60, [30, 100, 24]], ['Hours in a day?', 24, [12, 60, 7]], ['Quarter past: how many minutes past?', 15, [25, 45, 4]], ['Half past: how many minutes past?', 30, [15, 50, 2]], ['Quarter to: how many minutes to go?', 15, [45, 25, 4]], ['Days in a week?', 7, [5, 10, 12]], ['Months in a year?', 12, [10, 7, 24]], ['Minutes in half an hour?', 30, [15, 60, 20]]]);
      return cq(T[0], T[0], T[1], T[2]); },
    function(){ var h = rint(1, 11), m = cpick([5, 10, 20, 25, 35, 40, 50, 55]), d = cpick([5, 10, 15, 20]), t = m + d; if (t >= 60){ m = 10; t = m + d; } return cq(h + ':' + ('0' + m).slice(-2) + ' ➡ ' + d + ' minutes later?', 'It is ' + h + ' ' + m + '. What time will it be ' + d + ' minutes later?', h + ':' + ('0' + t).slice(-2), [h + ':' + ('0' + (t + 5 < 60 ? t + 5 : t - 5)).slice(-2), (h + 1) + ':' + ('0' + m).slice(-2), h + ':' + ('0' + Math.abs(m - d)).slice(-2)]); },
    function(){ var c = cshuf([50, 20, 10, 5, 2, 1]).slice(0, 3), t = c[0] + c[1] + c[2]; return cq(c.map(function(x){ return x + 'p'; }).join(' + '), 'How much money is ' + c.join(' pence, ') + ' pence altogether?', t + 'p', [(t + 5) + 'p', (t + 10) + 'p', (t - 1) + 'p', (t + 2) + 'p']); },
    function(){ var have = rint(4, 9) * 10 + cpick([0, 5]), sp = rint(1, 3) * 10 + cpick([0, 5]); return cq('You have ' + have + 'p. Spend ' + sp + 'p. Left?', 'You have ' + have + ' pence and spend ' + sp + ' pence. How much is left?', (have - sp) + 'p', [(have - sp + 10) + 'p', (have + sp) + 'p', (have - sp - 5) + 'p', (have - sp + 5) + 'p']); },
    function(){ return cq('£1 = ? pence', 'How many pence are in one pound?', 100, [10, 50, 1000]); },
    function(){ var t = rint(2, 9), o = rint(1, 9); return rint(0, 1) ? cq(t + '' + o + ' = ' + (t * 10) + ' + ?', (t * 10 + o) + ' is ' + (t * 10) + ' add what?', o, [o + 1, t, o + 10]) : cq(t + ' tens and ' + o + ' ones = ?', 'Which number has ' + t + ' tens and ' + o + ' ones?', t * 10 + o, [o * 10 + t, t + o, t * 10 + o + 10]); },
    function(){ var T = cpick([['faces', 'cube', 6], ['corners', 'cube', 8], ['edges', 'cube', 12], ['sides', 'pentagon', 5], ['sides', 'hexagon', 6], ['sides', 'octagon', 8], ['corners', 'triangle', 3], ['sides', 'rectangle', 4], ['faces', 'cuboid', 6], ['corners', 'square-based pyramid', 5]]);
      return cq('How many ' + T[0] + ' on ' + can(T[1]) + '?', 'How many ' + T[0] + ' does ' + can(T[1]) + ' have?', T[2], cshuf([3, 4, 5, 6, 7, 8, 10, 12])); },
    function(){ var a = rint(3, 9), b = rint(3, 9), c = rint(2, 9); return cq(a + ' + ' + b + ' + ' + c, 'What is ' + a + ' add ' + b + ' add ' + c + '?', a + b + c, [a + b + c + 1, a + b + c - 1, a + b + c + 10, a + b]); },
    function(){ var b = rint(3, 12), t = cpick([20, 20, 50, 100]), a = t === 100 ? rint(1, 9) * 10 : t === 50 ? rint(1, 4) * 10 + cpick([0, 5]) : b; return rint(0, 1) ? cq('? + ' + a + ' = ' + t, 'What add ' + a + ' makes ' + t + '?', t - a, [t - a + 1, t - a - 1, t - a + 10, t + a]) : cq(t + ' − ? = ' + a, t + ' take away what leaves ' + a + '?', t - a, [t - a + 1, t - a + 10, t + a, t - a - 1]); },
    function(){ var s = cpick([3, 3, 2, 5]), a = s * rint(1, 8); return cq(a + ', ' + (a + s) + ', ' + (a + 2 * s) + ', ?', 'Count in ' + s + 's. ' + a + ', ' + (a + s) + ', ' + (a + 2 * s) + '. What comes next?', a + 3 * s, [a + 3 * s + 1, a + 3 * s - 1, a + 2 * s + 1, a + 4 * s]); },
    function(){ var a = rint(3, 58), back = rint(0, 1); return back ? cq((a + 30) + ', ' + (a + 20) + ', ' + (a + 10) + ', ?', 'Count back in tens. ' + (a + 30) + ', ' + (a + 20) + ', ' + (a + 10) + '. What comes next?', a, [a + 1, a - 1 > 0 ? a - 1 : a + 2, a + 5]) : cq(a + ', ' + (a + 10) + ', ' + (a + 20) + ', ?', 'Count in tens. ' + a + ', ' + (a + 10) + ', ' + (a + 20) + '. What comes next?', a + 30, [a + 21, a + 40, a + 25]); },
    function(){ var T = cpick([['🥛 milk in a jug', 'litres', ['metres', 'kilograms']], ['📏 how long a table is', 'centimetres', ['litres', 'grams']], ['🍎 how heavy an apple is', 'grams', ['metres', 'litres']], ['🌡 how hot it is', 'degrees', ['metres', 'kilograms']], ['🏊 how long a pool is', 'metres', ['grams', 'litres']], ['🧍 how heavy you are', 'kilograms', ['litres', 'centimetres']]]);
      return cq('We measure ' + T[0] + ' in…', 'What do we use to measure ' + T[0].replace(/^\S+ /, '') + '?', T[1], T[2]); },
    function(){ var k = cpick([2, 5, 10]), n = rint(2, 6), e = cpick(['🍎', '⭐', '🐟', '🌸']); return cq(e + ' = ' + k + '.   ' + rep(e, n) + ' = ?', 'In this picture chart each picture stands for ' + k + '. How many do ' + n + ' pictures stand for?', n * k, [n * k + k, n, n * k - k, n + k]); },
    function(){ var a = rint(2, 9), b = cpick([2, 5, 10]); return cq(a + ' × ' + b + ' = ' + b + ' × ?', a + ' times ' + b + ' is the same as ' + b + ' times what?', a, [b, a + 1, a * b]); }
  ];
  /* year 2 spellings: the common exception words, with spellings children really write */
  var Y2_SPELL = [['because', 'becuase', 'becos'], ['people', 'peeple', 'pepole'], ['beautiful', 'beutiful', 'beautifull'], ['children', 'childrun', 'chilldren'], ['clothes', 'cloths', 'clowthes'], ['could', 'coud', 'cud'], ['should', 'shoud', 'shud'], ['would', 'woud', 'wud'], ['every', 'evry', 'evrey'], ['water', 'warter', 'wota'],
    ['again', 'agen', 'agian'], ['money', 'munny', 'mony'], ['Christmas', 'Cristmas', 'Chrismas'], ['parents', 'pairents', 'parrents'], ['pretty', 'pritty', 'prety'], ['climb', 'clime', 'climm'], ['behind', 'behined', 'bihind'], ['improve', 'improove', 'impruve'], ['sugar', 'shuger', 'suger'], ['half', 'harf', 'haff'],
    ['busy', 'bizzy', 'buzy'], ['friend', 'freind', 'frend'], ['school', 'skool', 'scool'], ['house', 'howse', 'hous'], ['once', 'wunce', 'onse'], ['many', 'meny', 'manny'], ['only', 'onely', 'onley'], ['after', 'arfter', 'aftur'], ['everybody', 'evrybody', 'everybodey'], ['floor', 'flor', 'flore']];
  var Y2W = [
    function(){ var w = cpick(Y2_SPELL); return cq('Which one is spelt right?', 'Which one spells ' + w[0] + '?', w[0], [w[1], w[2]], { word: true }); },
    function(){ var w = cpick(Y2_SPELL); return cq('Which one is spelt right?', 'Which one spells ' + w[0] + '?', w[0], [w[1], w[2]], { word: true }); },
    function(){ var T = cpick([['can not', 'can’t', ['cant', 'ca’nt']], ['did not', 'didn’t', ['did’nt', 'didnt']], ['I am', 'I’m', ['Im', 'I’am']], ['it is', 'it’s', ['its’', 'i’ts']], ['we will', 'we’ll', ['well', 'we’l']], ['could not', 'couldn’t', ['could’nt', 'couldnt']], ['do not', 'don’t', ['dont', 'do’nt']], ['he is', 'he’s', ['hes', 'he’is']], ['I will', 'I’ll', ['Ill', 'I’l']], ['has not', 'hasn’t', ['has’nt', 'hasnt']]]);
      return cq('“' + T[0] + '” made short?', 'How do you write ' + T[0] + ' as one short word?', T[1], T[2]); },
    function(){ var T = cpick([['I can ___ a boat.', 'see', ['sea', 'se']], ['The ___ is hot today.', 'sun', ['son', 'sunn']], ['We went ___ the park.', 'to', ['too', 'two']], ['I have ___ cats.', 'two', ['too', 'to']], ['___ dog is very big.', 'Their', ['There', 'They’re']], ['I can ___ the bell.', 'hear', ['here', 'heer']], ['A big brown ___ lives in the woods.', 'bear', ['bare', 'beer']],
        ['Put it over ___.', 'there', ['their', 'they’re']], ['The wind ___ my hat off.', 'blew', ['blue', 'blewe']], ['Stars come out at ___.', 'night', ['knight', 'nite']], ['Our team ___ the game!', 'won', ['one', 'wun']], ['Come ___, please.', 'here', ['hear', 'heer']], ['The ___ is too cold to swim in.', 'sea', ['see', 'se']], ['It is ___ hot for a coat.', 'too', ['to', 'two']], ['Please be ___ in the library.', 'quiet', ['quite', 'quit']]]);
      return cq(T[0], 'Which word fits? ' + T[0].replace('___', 'blank'), T[1], T[2]); },
    function(){ var T = cpick([['verb (a doing word)', ['jump', 'run', 'sing', 'eat', 'swim', 'climb'], ['happy', 'table', 'green', 'dog', 'slowly', 'tall']], ['noun (a naming word)', ['table', 'dog', 'school', 'apple', 'teacher', 'river'], ['jump', 'happy', 'quickly', 'sing', 'tall', 'run']], ['adjective (a describing word)', ['happy', 'tall', 'green', 'tiny', 'noisy', 'soft'], ['jump', 'table', 'quickly', 'dog', 'sing', 'slowly']], ['adverb (how it is done)', ['quickly', 'slowly', 'loudly', 'gently', 'happily', 'carefully'], ['jump', 'table', 'green', 'dog', 'tall', 'sing']]]);
      return cq('Which word is ' + (/^a[dv]/.test(T[0]) ? 'an ' : 'a ') + T[0] + '?', 'Which of these words is ' + (/^a[dv]/.test(T[0]) ? 'an ' : 'a ') + T[0].replace(/ \(.*/, '') + '?', cpick(T[1]), cshuf(T[2])); },
    function(){ var T = cpick([['happy + ness', 'happiness', ['happyness', 'hapiness']], ['care + ful', 'careful', ['carefull', 'carful']], ['quick + ly', 'quickly', ['quickley', 'quikly']], ['enjoy + ment', 'enjoyment', ['enjoymant', 'enjoiment']], ['hope + less', 'hopeless', ['hopless', 'hopeles']], ['sad + ness', 'sadness', ['saddness', 'sadnes']], ['play + ful', 'playful', ['playfull', 'plaful']], ['slow + ly', 'slowly', ['slowley', 'slowy']], ['kind + ness', 'kindness', ['kindnes', 'kinddness']], ['bad + ly', 'badly', ['baddly', 'badley']]]);
      return cq(T[0] + ' = ?', 'What do you get when you join ' + T[0].replace(' + ', ' and ') + '?', T[1], T[2]); },
    function(){ var T = cpick([['Yesterday I ___ to the park.', 'went', ['go', 'goed']], ['Last week she ___ a cake.', 'made', ['maked', 'make']], ['Yesterday we ___ a film.', 'saw', ['seed', 'see']], ['Last night he ___ his tea.', 'ate', ['eated', 'eat']], ['Yesterday they ___ home.', 'ran', ['runned', 'run']], ['Last year I ___ seven.', 'was', ['were', 'is']], ['This morning she ___ me a letter.', 'gave', ['gived', 'give']], ['Yesterday the bell ___.', 'rang', ['ringed', 'ring']]]);
      return cq(T[0], 'Which word fits? ' + T[0].replace('___', 'blank'), T[1], T[2]); },
    function(){ var T = cpick([['big', 'bigger', 'biggest', ['bigest', 'most big']], ['small', 'smaller', 'smallest', ['smalest', 'most small']], ['happy', 'happier', 'happiest', ['happyest', 'happiestest']], ['tall', 'taller', 'tallest', ['talest', 'most tall']], ['funny', 'funnier', 'funniest', ['funnyest', 'funiest']], ['hot', 'hotter', 'hottest', ['hotest', 'most hot']]]);
      return cq(T[0] + ', ' + T[1] + ', ?', T[0] + ', ' + T[1] + '. What comes next?', T[2], T[3]); },
    function(){ var T = cpick([['A question ends with…', '?', ['.', ',']], ['Which word needs a capital letter?', 'london', ['table', 'happy']], ['Which word needs a capital letter?', 'monday', ['today', 'week']], ['Which word needs a capital letter?', 'harry', ['boy', 'friend']], ['“What a lovely day” ends with…', '!', ['?', ',']], ['In a list we put ___ between the things.', 'commas', ['full stops', 'question marks']]]);
      return cq(T[0], T[0].replace('___', 'blank'), T[1], T[2]); }
  ];

  /* ================= YEAR 1 (ages 5–6) – pictures and numbers, hardly any reading ================= */
  var C_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var Y1M = [
    function(){ var h = rint(1, 12), half = rint(0, 1), ch = String.fromCodePoint((half ? 0x1F55C : 0x1F550) + h - 1), f = function(x){ return half ? 'half past ' + x : x + ' o’clock'; }, o1 = h % 12 + 1, o2 = (h + 4) % 12 + 1;
      return cq('What time is it?', 'What time does the clock show?', f(h), [f(o1), f(o2)], { pic: ch }); },
    function(){ var i = rint(0, 6), after = rint(0, 1); return cq(after ? 'The day after ' + C_DAYS[i] + '?' : 'The day before ' + C_DAYS[i] + '?', after ? 'Which day comes after ' + C_DAYS[i] + '?' : 'Which day comes before ' + C_DAYS[i] + '?', C_DAYS[(i + (after ? 1 : 6)) % 7], [C_DAYS[(i + (after ? 2 : 5)) % 7], C_DAYS[(i + 3) % 7], C_DAYS[(i + (after ? 6 : 1)) % 7]], { pic: '📅' }); },
    function(){ var c = cshuf([1, 2, 5, 10, 20]).slice(0, 3), big = Math.max(c[0], c[1], c[2]); return cq('Which coin is worth the most?', 'Which coin is worth the most?', big + 'p', c.filter(function(x){ return x !== big; }).map(function(x){ return x + 'p'; }), { pic: '🪙🪙🪙' }); },
    function(){ var a = cpick([1, 2, 5, 10]), b = cpick([1, 2, 5]); return cq(a + 'p + ' + b + 'p', 'How much is ' + a + ' pence add ' + b + ' pence?', (a + b) + 'p', [(a + b + 1) + 'p', (a + b + 2) + 'p', (a + b > 1 ? a + b - 1 : 5) + 'p'], { pic: '🪙 ➕ 🪙' }); },
    function(){ var n = rint(1, 9) * 10 + 9, before = rint(0, 1); return before ? cq('What comes before ' + (n + 1) + '?', 'Which number comes just before ' + (n + 1) + '?', n, [n + 2, n - 9, n - 1]) : cq('What comes after ' + n + '?', 'Which number comes just after ' + n + '?', n + 1, [n + 10, n - 1, n + 2]); },
    function(){ var a = rint(11, 19); return cq(a + ' + ? = 20', a + ' and what make twenty?', 20 - a, [20 - a + 1, 20 - a - 1 || 3, 20 - a + 2], { pic: rep('🔵', 10) + ' ' + rep('🔵', a - 10) + rep('⚪', 20 - a) }); },
    function(){ var n = rint(1, 6) * 2, e = cpick(EMO); return cq('Half of ' + n, 'What is half of ' + n + '?', n / 2, [n / 2 + 1, n, n / 2 + 2], { pic: rep(e, n / 2) + ' ｜ ' + rep(e, n / 2) }); },
    function(){ var n = rint(1, 4) * 4, e = cpick(EMO); return cq('A quarter of ' + n, 'What is a quarter of ' + n + '?', n / 4, [n / 2, n / 4 + 1, n], { pic: [0, 1, 2, 3].map(function(){ return rep(e, n / 4); }).join(' ｜ ') }); },
    function(){ var T = cpick([['🔵', 'circle', ['square', 'triangle']], ['🟥', 'square', ['circle', 'triangle']], ['🔺', 'triangle', ['circle', 'square']], ['⚽', 'sphere', ['cube', 'pyramid']], ['🧊', 'cube', ['sphere', 'pyramid']], ['🎲', 'cube', ['sphere', 'cylinder']], ['🥫', 'cylinder', ['cube', 'sphere']], ['📦', 'cuboid', ['sphere', 'pyramid']]]);
      return cq('What shape is it?', 'What shape is this?', T[1], T[2], { pic: T[0] }); },
    function(){ var W = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], n = rint(1, 20); return cq('Which number is “' + W[n - 1] + '”?', 'Which number is ' + W[n - 1] + '?', n, [n + 1, n > 1 ? n - 1 : 3, n > 10 ? n - 10 : n + 10]); },
    function(){ var L = cshuf([rint(1, 9), rint(10, 19), rint(20, 30)]), small = rint(0, 1), s = L.slice().sort(function(a, b){ return a - b; }); return cq(small ? 'Which is the smallest?' : 'Which is the biggest?', small ? 'Which number is the smallest?' : 'Which number is the biggest?', small ? s[0] : s[2], [s[1], small ? s[2] : s[0]]); },
    function(){ var a = rint(6, 15), b = rint(2, 5); return rint(0, 1) ? cq(a + ' + ' + b, 'What is ' + a + ' add ' + b + '?', a + b, [a + b + 1, a + b - 1, a + b + 2]) : cq(a + ' − ' + b, 'What is ' + a + ' take away ' + b + '?', a - b, [a - b + 1, a - b - 1, a - b + 2]); },
    function(){ var n = rint(2, 5), e = cpick(['🧦', '👟', '🧤']); return cq('How many? Count in 2s', 'Count in twos. How many are there altogether?', n * 2, [n * 2 + 1, n * 2 + 2, n], { pic: rep(e + e + ' ', n) }); }
  ];
  var Y1_PICS = [['🐟', 'fish', ['fis', 'fich']], ['🚢', 'ship', ['shep', 'chip']], ['🐑', 'sheep', ['ship', 'shep']], ['🌧️', 'rain', ['ran', 'rane']], ['🌙', 'moon', ['mon', 'mune']], ['👑', 'king', ['kin', 'kig']], ['🐝', 'bee', ['be', 'bea']], ['🚂', 'train', ['tran', 'trane']], ['🐄', 'cow', ['cou', 'kow']], ['🥾', 'boot', ['bot', 'bute']],
    ['🐸', 'frog', ['fog', 'frg']], ['🦆', 'duck', ['duk', 'dack']], ['🌳', 'tree', ['tre', 'trea']], ['⭐', 'star', ['sta', 'stor']], ['🔔', 'bell', ['bel', 'ball']], ['🧦', 'sock', ['sok', 'sack']], ['🐐', 'goat', ['got', 'gote']], ['🌽', 'corn', ['con', 'corne']], ['🪙', 'coin', ['con', 'coyn']], ['☁️', 'cloud', ['clud', 'clowd']]];
  var Y1W = [
    function(){ var T = cpick(Y1_PICS); return cq('Which word?', 'Which word says ' + T[1] + '?', T[1], T[2], { pic: T[0] }); },
    function(){ var T = cpick(Y1_PICS); return cq('Which word?', 'Which word says ' + T[1] + '?', T[1], T[2], { pic: T[0] }); },
    function(){ var T = cpick([['🐶', 'dog', 'dogs', ['doges', 'dog']], ['🐱', 'cat', 'cats', ['cates', 'cat']], ['🦊', 'fox', 'foxes', ['foxs', 'fox']], ['🚌', 'bus', 'buses', ['buss', 'bus']], ['⭐', 'star', 'stars', ['stares', 'star']], ['📦', 'box', 'boxes', ['boxs', 'box']], ['🐸', 'frog', 'frogs', ['froges', 'frog']], ['🍑', 'peach', 'peaches', ['peachs', 'peach']]]);
      return cq('One ' + T[1] + ', two…', 'One ' + T[1] + '. Two what?', T[2], T[3], { pic: T[0] + '  ➡  ' + T[0] + T[0] }); },
    function(){ var A = 'abcdefghijklmnopqrstuvwxy', i = rint(0, A.length - 2); return cq(A[i] + ', ' + A[i + 1] + ', ?', 'Which letter comes next in the alphabet? ' + A[i] + ', ' + A[i + 1] + '…', 'abcdefghijklmnopqrstuvwxyz'[i + 2], ['abcdefghijklmnopqrstuvwxyz'[(i + 4) % 26], 'abcdefghijklmnopqrstuvwxyz'[(i + 25) % 26]], { pic: '🔤' }); },
    function(){ var L = cpick('ABDEGHMNQRT'.split('')); return cq('Which is the capital letter?', 'Which one is a capital letter?', L, [L.toLowerCase(), String(rint(2, 9))], { pic: '🔠' }); },
    function(){ var T = cpick([['🐱', 'cat', '🎩', 'hat', ['dog', 'cup']], ['🐝', 'bee', '🌳', 'tree', ['bug', 'bed']], ['⭐', 'star', '🚗', 'car', ['sun', 'sock']], ['🐸', 'frog', '🪵', 'log', ['fish', 'leg']], ['🌙', 'moon', '🥄', 'spoon', ['man', 'sun']], ['🐑', 'sheep', '😴', 'sleep', ['ship', 'shop']], ['👑', 'king', '💍', 'ring', ['can', 'rug']], ['🐐', 'goat', '⛵', 'boat', ['got', 'bat']]]);
      return cq('Rhymes with ' + T[1] + '?', 'Which word rhymes with ' + T[1] + '?', T[3], T[4], { pic: T[0] + ' 🎵 ?' }); },
    function(){ var T = cpick([['happy', 'unhappy', ['nohappy', 'happyun']], ['kind', 'unkind', ['nokind', 'kindun']], ['lock', 'unlock', ['nolock', 'lockun']], ['tidy', 'untidy', ['notidy', 'tidyun']], ['well', 'unwell', ['nowell', 'wellun']]]); return cq('Not ' + T[0] + ' = ?', 'Which word means not ' + T[0] + '?', T[1], T[2], { pic: '🙂 ➡ 🙁' }); }
  ];

  /* ---------- handing them out ---------- */
  /* maths for this child; hard = a step further (the Wizard's harder ones, the last rooms of the castle) */
  function currMaths(p, hard){ var Y = yearOf(p); return Y >= 5 ? cpick((ageOf(p) >= 11 ? rint(0, 2) > 0 : hard && rint(0, 2) === 0) ? Y6M : Y5M)() : Y === 2 ? cpick(Y2M)() : cpick(Y1M)(); }
  function currWords(p){ var Y = yearOf(p); return cpick(Y >= 5 ? Y5W : Y === 2 ? Y2W : Y1W)(); }
  /* Year 5 sums by kind, for the four lands' houses */
  function currZone(kind){
    var a, b, k = rint(0, 3);
    if (kind === 'sub'){
      if (k === 0){ a = rint(2100, 9899); b = rint(1100, a - 600); return cq(cnum(a) + ' − ' + cnum(b), 'What is ' + cnum(a) + ' take away ' + cnum(b) + '?', cnum(a - b), [cnum(a - b + 100), cnum(a - b - 10), cnum(a - b + 1000), cnum(a - b + 10)]); }
      if (k === 1){ a = rint(105, 895) * 100; b = rint(12, 98) * 100; return cq(cnum(a) + ' − ' + cnum(b), 'What is ' + cnum(a) + ' take away ' + cnum(b) + '?', cnum(a - b), [cnum(a - b + 1000), cnum(a - b - 1000), cnum(a - b - 100)]); }
      if (k === 2) return y5NegFall();
      a = rint(21, 95); b = rint(11, a - 5); return cq(cdec(a / 10) + ' − ' + cdec(b / 10), 'What is ' + cdec(a / 10) + ' take away ' + cdec(b / 10) + '?', cdec((a - b) / 10), [cdec((a - b) / 10 + 1), cdec((a - b) / 10 + 0.1), cdec((a - b) / 100)]);
    }
    if (kind === 'mult') return cpick([y5Square, y5Cube, y5Times10, y5Tables, y5Tables, y5Long, y5Long, y5Tens, y5Divide, y5Multiple])();
    if (k === 0){ a = rint(1200, 8800); b = rint(1100, 9000); return cq(cnum(a) + ' + ' + cnum(b), 'What is ' + cnum(a) + ' add ' + cnum(b) + '?', cnum(a + b), [cnum(a + b + 100), cnum(a + b - 10), cnum(a + b + 1000), cnum(a + b - 100)]); }
    if (k === 1) return y5FracAdd();
    if (k === 2){ a = rint(105, 895) * 100; b = rint(12, 98) * 100; return cq(cnum(a) + ' + ' + cnum(b), 'What is ' + cnum(a) + ' add ' + cnum(b) + '?', cnum(a + b), [cnum(a + b + 1000), cnum(a + b - 1000), cnum(a + b + 100)]); }
    a = rint(12, 95); b = rint(12, 95); return cq(cdec(a / 10) + ' + ' + cdec(b / 10), 'What is ' + cdec(a / 10) + ' add ' + cdec(b / 10) + '?', cdec((a + b) / 10), [cdec((a + b) / 10 + 1), cdec((a + b) / 10 - 0.1), cdec((a + b) / 100)]);
  }
  /* questions for the answer snowmen at a ring: Year 5 work with short answers that fit on a snowman */
  function currRing(n){
    var out = [], q, tries = 0;
    while (out.length < n && tries++ < 400){
      q = cpick(Y5M)();
      if (q.opts.some(function(v){ return String(v).length > 6; }) || q.show.length > 44) continue;
      if (out.length && out[out.length - 1].show === q.show) continue;
      q.id = 'y5-' + out.length + '-' + q.show; q.fix = q.show.replace(/\?$/, '') + ' → ' + q.num;
      out.push(q);
    }
    return out;
  }
