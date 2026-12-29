/* Sky tonight: planets, Moon, Sun and the ISS for any place. Pure JS, no libraries, no AI, no tracking.
   Planet positions: Paul Schlyter's low-precision orbital elements (about 1 degree). ISS: api.wheretheiss.at.
   Only localStorage key used: kc.sky.place (last chosen place, stays on this device). */
(function (root) {
  'use strict';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  function rev(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sind(x) { return Math.sin(x * RAD); }
  function cosd(x) { return Math.cos(x * RAD); }
  function atan2d(y, x) { return Math.atan2(y, x) * DEG; }

  /* ---------- astronomy ---------- */
  function julianDay(ms) { return ms / 86400000 + 2440587.5; }
  function jdToMs(jd) { return (jd - 2440587.5) * 86400000; }

  var ELEM = {
    sun:     { N: [0, 0], i: [0, 0], w: [282.9404, 4.70935e-5], a: [1, 0], e: [0.016709, -1.151e-9], M: [356.0470, 0.9856002585] },
    moon:    { N: [125.1228, -0.0529538083], i: [5.1454, 0], w: [318.0634, 0.1643573223], a: [60.2666, 0], e: [0.0549, 0], M: [115.3654, 13.0649929509] },
    venus:   { N: [76.6799, 2.46590e-5], i: [3.3946, 2.75e-8], w: [54.8910, 1.38374e-5], a: [0.723330, 0], e: [0.006773, -1.302e-9], M: [48.0052, 1.6021302244] },
    mars:    { N: [49.5574, 2.11081e-5], i: [1.8497, -1.78e-8], w: [286.5016, 2.92961e-5], a: [1.523688, 0], e: [0.093405, 2.516e-9], M: [18.6021, 0.5240207766] },
    jupiter: { N: [100.4542, 2.76854e-5], i: [1.3030, -1.557e-7], w: [273.8777, 1.64505e-5], a: [5.20256, 0], e: [0.048498, 4.469e-9], M: [19.8950, 0.0830853001] },
    saturn:  { N: [113.6634, 2.38980e-5], i: [2.4886, -1.081e-7], w: [339.3939, 2.97661e-5], a: [9.55475, 0], e: [0.055546, -9.499e-9], M: [316.9670, 0.0334442282] }
  };
  function el(name, d) {
    var t = ELEM[name], o = {};
    for (var k in t) o[k] = t[k][0] + t[k][1] * d;
    return o;
  }
  function orbit(o) {
    var M = rev(o.M), e = o.e;
    var E = M + e * DEG * sind(M) * (1 + e * cosd(M));
    for (var i = 0; i < 12; i++) {
      var E1 = E - (E - e * DEG * sind(E) - M) / (1 - e * cosd(E));
      var done = Math.abs(E1 - E) < 1e-7; E = E1; if (done) break;
    }
    var xv = o.a * (cosd(E) - e), yv = o.a * Math.sqrt(1 - e * e) * sind(E);
    return { v: atan2d(yv, xv), r: Math.sqrt(xv * xv + yv * yv) };
  }
  function eclVec(o, ob, lonAdd, latAdd) { // ecliptic xyz from orbit, with optional perturbation
    var vw = ob.v + o.w, ci = cosd(o.i), sN = sind(o.N), cN = cosd(o.N);
    var x = ob.r * (cN * cosd(vw) - sN * sind(vw) * ci);
    var y = ob.r * (sN * cosd(vw) + cN * sind(vw) * ci);
    var z = ob.r * sind(vw) * sind(o.i);
    if (lonAdd || latAdd) {
      var lon = atan2d(y, x) + (lonAdd || 0), lat = atan2d(z, Math.sqrt(x * x + y * y)) + (latAdd || 0);
      x = ob.r * cosd(lat) * cosd(lon); y = ob.r * cosd(lat) * sind(lon); z = ob.r * sind(lat);
    }
    return [x, y, z];
  }
  function eclToEq(v, d) {
    var ecl = 23.4393 - 3.563e-7 * d;
    var xe = v[0], ye = v[1] * cosd(ecl) - v[2] * sind(ecl), ze = v[1] * sind(ecl) + v[2] * cosd(ecl);
    return { ra: rev(atan2d(ye, xe)), dec: atan2d(ze, Math.sqrt(xe * xe + ye * ye)) };
  }
  function sunData(d) {
    var o = el('sun', d), ob = orbit(o), lon = rev(ob.v + o.w);
    return { lon: lon, r: ob.r, vec: [ob.r * cosd(lon), ob.r * sind(lon), 0] };
  }
  function moonData(d) {
    var o = el('moon', d), s = el('sun', d), ob = orbit(o);
    var Ms = s.M, Mm = o.M, Ls = rev(Ms + s.w), Lm = rev(Mm + o.w + o.N), D = rev(Lm - Ls), F = rev(Lm - o.N);
    var dl = -1.274 * sind(Mm - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms) - 0.059 * sind(2 * Mm - 2 * D) -
      0.057 * sind(Mm - 2 * D + Ms) + 0.053 * sind(Mm + 2 * D) + 0.046 * sind(2 * D - Ms) + 0.041 * sind(Mm - Ms) -
      0.035 * sind(D) - 0.031 * sind(Mm + Ms) - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(Mm - 4 * D);
    var dlat = -0.173 * sind(F - 2 * D) - 0.055 * sind(Mm + F - 2 * D) - 0.046 * sind(Mm - F - 2 * D) +
      0.033 * sind(F + 2 * D) + 0.017 * sind(2 * Mm + F);
    ob.r += -0.58 * cosd(Mm - 2 * D) - 0.46 * cosd(2 * D);
    var v = eclVec(o, ob, dl, dlat);
    return { vec: v, r: ob.r };
  }
  var PERT = {
    jupiter: function (Mj, Ms) {
      return [-0.332 * sind(2 * Mj - 5 * Ms - 67.6) - 0.056 * sind(2 * Mj - 2 * Ms + 21) + 0.042 * sind(3 * Mj - 5 * Ms + 21) -
        0.036 * sind(Mj - 2 * Ms) + 0.022 * cosd(Mj - Ms) + 0.023 * sind(2 * Mj - 3 * Ms + 52) - 0.016 * sind(Mj - 5 * Ms - 69), 0];
    },
    saturn: function (Mj, Ms) {
      return [0.812 * sind(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosd(2 * Mj - 4 * Ms - 2) + 0.119 * sind(Mj - 2 * Ms - 3) +
        0.046 * sind(2 * Mj - 6 * Ms - 69) + 0.014 * sind(Mj - 3 * Ms + 32),
        -0.020 * cosd(2 * Mj - 4 * Ms - 2) + 0.018 * sind(2 * Mj - 6 * Ms - 49)];
    }
  };
  /* Equatorial position (degrees) and extras of a body at Julian day jd. */
  function bodyEq(name, jd) {
    var d = jd - 2451543.5, sun = sunData(d), res;
    if (name === 'sun') {
      var q = eclToEq(sun.vec, d);
      return { ra: q.ra, dec: q.dec, lon: sun.lon, dist: sun.r, elong: 0, mag: -26.7 };
    }
    if (name === 'moon') {
      var m = moonData(d), qm = eclToEq(m.vec, d), lonM = rev(atan2d(m.vec[1], m.vec[0]));
      return { ra: qm.ra, dec: qm.dec, lon: lonM, distER: m.r, elong: elongOf(m.vec, sun.vec), mag: -12 };
    }
    var o = el(name, d), ob = orbit(o), pr = [0, 0];
    if (PERT[name]) pr = PERT[name](el('jupiter', d).M, el('saturn', d).M);
    var h = eclVec(o, ob, pr[0], pr[1]);
    var g = [h[0] + sun.vec[0], h[1] + sun.vec[1], h[2]];
    var s = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]), r = ob.r, R = sun.r;
    var fv = Math.acos(Math.max(-1, Math.min(1, (r * r + s * s - R * R) / (2 * r * s)))) * DEG;
    var lr = 5 * Math.log(r * s) / Math.LN10, mag;
    if (name === 'venus') mag = -4.34 + lr + 0.013 * fv + 4.2e-7 * fv * fv * fv;
    else if (name === 'mars') mag = -1.51 + lr + 0.016 * fv;
    else if (name === 'jupiter') mag = -9.25 + lr + 0.014 * fv;
    else {
      var gl = atan2d(g[1], g[0]), gb = atan2d(g[2], Math.sqrt(g[0] * g[0] + g[1] * g[1]));
      var sB = sind(gb) * cosd(28.06) - cosd(gb) * sind(28.06) * sind(gl - 169.51);
      mag = -9.0 + lr + 0.044 * fv - 2.6 * Math.abs(sB) + 1.2 * sB * sB;
    }
    var qe = eclToEq(g, d);
    res = { ra: qe.ra, dec: qe.dec, lon: rev(atan2d(g[1], g[0])), dist: s, helio: r, elong: elongOf(g, sun.vec), phase: fv, mag: mag };
    res.evening = rev(res.lon - sun.lon) < 180;
    return res;
  }
  function elongOf(a, b) {
    var la = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), lb = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
    return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb)))) * DEG;
  }
  /* Altitude and azimuth (degrees, azimuth from north through east) for an observer. */
  function altAz(ra, dec, jd, lat, lon) {
    var gmst = rev(280.46061837 + 360.98564736629 * (jd - 2451545.0));
    var H = rev(gmst + lon - ra);
    var sinAlt = sind(dec) * sind(lat) + cosd(dec) * cosd(lat) * cosd(H);
    var alt = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * DEG;
    var az = rev(atan2d(sind(H), cosd(H) * sind(lat) - Math.tan(dec * RAD) * cosd(lat)) + 180);
    return { alt: alt, az: az, ha: H };
  }
  function bodyAltAz(name, jd, lat, lon) {
    var e = bodyEq(name, jd), p = altAz(e.ra, e.dec, jd, lat, lon);
    if (name === 'moon') p.alt -= Math.asin(1 / e.distER) * DEG * cosd(p.alt); // parallax
    p.eq = e;
    return p;
  }
  function threshold(name) { return name === 'sun' || name === 'moon' ? -0.833 : -0.5667; }
  function findEvents(name, jd0, jd1, lat, lon, thr) {
    if (thr === undefined) thr = threshold(name);
    var step = 10 / 1440, out = [], t = jd0, a0 = bodyAltAz(name, t, lat, lon).alt - thr;
    while (t < jd1) {
      var t1 = Math.min(t + step, jd1), a1 = bodyAltAz(name, t1, lat, lon).alt - thr;
      if ((a0 < 0) !== (a1 < 0)) {
        var lo = t, hi = t1, rising = a0 < 0;
        for (var k = 0; k < 22; k++) {
          var mid = (lo + hi) / 2, am = bodyAltAz(name, mid, lat, lon).alt - thr;
          if ((am >= 0) === rising) hi = mid; else lo = mid;
        }
        out.push({ jd: (lo + hi) / 2, type: rising ? 'rise' : 'set' });
      }
      t = t1; a0 = a1;
    }
    return out;
  }
  /* The dark part of the night around jdNow: from sunset to sunrise. */
  function nightWindow(jdNow, lat, lon) {
    var ev = findEvents('sun', jdNow - 1.1, jdNow + 1.6, lat, lon);
    var upNow = bodyAltAz('sun', jdNow, lat, lon).alt > threshold('sun');
    var start = null, end = null, i;
    if (upNow) {
      for (i = 0; i < ev.length; i++) if (ev[i].jd > jdNow && ev[i].type === 'set') { start = ev[i].jd; break; }
      if (start !== null) for (i = 0; i < ev.length; i++) if (ev[i].jd > start && ev[i].type === 'rise') { end = ev[i].jd; break; }
      if (start === null) return { mode: 'polarDay', start: jdNow - 0.25, end: jdNow + 0.25 };
    } else {
      for (i = 0; i < ev.length; i++) if (ev[i].jd <= jdNow && ev[i].type === 'set') start = ev[i].jd;
      for (i = 0; i < ev.length; i++) if (ev[i].jd > jdNow && ev[i].type === 'rise') { end = ev[i].jd; break; }
      if (end === null) return { mode: 'polarNight', start: jdNow - 0.25, end: jdNow + 0.25 };
      if (start === null) start = jdNow - 0.3;
    }
    if (end === null) end = start + 0.5;
    return { mode: 'normal', start: start, end: end };
  }
  /* How well can a planet be seen tonight (above horizon while the Sun is below -6 degrees)? */
  function tonight(name, win, lat, lon) {
    var step = 10 / 1440, best = null, n = 0, first = null, last = null, anyUp = false, t;
    for (t = win.start; t <= win.end + 1e-9; t += step) {
      var sa = bodyAltAz('sun', t, lat, lon).alt, p = bodyAltAz(name, t, lat, lon);
      if (p.alt > 0) anyUp = true;
      if (sa < -6 && p.alt > 0) {
        n++; if (first === null) first = t; last = t;
        if (!best || p.alt > best.alt) best = { jd: t, alt: p.alt, az: p.az };
      }
    }
    var verdict = 'no';
    if (best) verdict = best.alt >= 15 ? 'yes' : (best.alt >= 5 ? 'low' : 'verylow');
    return { verdict: verdict, best: best, first: first, last: last, anyUp: anyUp, samples: n };
  }
  var PTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  var PTSL = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  function compassIdx(az) { return Math.floor(((az + 22.5) % 360) / 45); }
  function compass(az) { return PTS[compassIdx(az)]; }
  function compassLong(az) { return PTSL[compassIdx(az)]; }
  function moonPhase(jd) {
    var m = bodyEq('moon', jd), s = bodyEq('sun', jd);
    var D = rev(m.lon - s.lon), illum = (1 - cosd(m.elong)) / 2, name, icon;
    if (D < 7.5 || D >= 352.5) { name = 'New Moon'; icon = '🌑'; }
    else if (D < 82.5) { name = 'Waxing crescent'; icon = '🌒'; }
    else if (D < 97.5) { name = 'First quarter'; icon = '🌓'; }
    else if (D < 172.5) { name = 'Waxing gibbous'; icon = '🌔'; }
    else if (D < 187.5) { name = 'Full Moon'; icon = '🌕'; }
    else if (D < 262.5) { name = 'Waning gibbous'; icon = '🌖'; }
    else if (D < 277.5) { name = 'Last quarter'; icon = '🌗'; }
    else { name = 'Waning crescent'; icon = '🌘'; }
    return { angle: D, illum: illum, name: name, icon: icon };
  }
  function greatCircleKm(lat1, lon1, lat2, lon2) {
    var a = sind((lat2 - lat1) / 2), b = sind((lon2 - lon1) / 2);
    var h = a * a + cosd(lat1) * cosd(lat2) * b * b;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function brightnessNote(mag) {
    var m = (Math.round(mag * 10) / 10).toFixed(1).replace('-', '\u2212');
    var t = mag < -3 ? 'dazzling, brighter than anything in the night sky except the Moon' :
      mag < -1.5 ? 'brighter than any star' : mag < 0.5 ? 'as bright as the brightest stars' :
      mag < 1.6 ? 'about as bright as a bright star' : 'fairly faint, so you need a dark, clear sky';
    return 'Magnitude ' + m + ': ' + t + '. (Smaller numbers mean brighter.)';
  }

  /* ---------- places ---------- */
  var COUNTRY_DATA = [
'Afghanistan;Kabul;34.53;69.17;Asia/Kabul','Algeria;Algiers;36.75;3.06;Africa/Algiers','Angola;Luanda;-8.84;13.23;Africa/Luanda',
'Antarctica;McMurdo Station;-77.85;166.67;Antarctica/McMurdo','Argentina;Buenos Aires;-34.60;-58.38;America/Argentina/Buenos_Aires',
'Armenia;Yerevan;40.18;44.51;Asia/Yerevan','Australia;Canberra;-35.28;149.13;Australia/Sydney','Austria;Vienna;48.21;16.37;Europe/Vienna',
'Azerbaijan;Baku;40.41;49.87;Asia/Baku','Bahamas;Nassau;25.05;-77.35;America/Nassau','Bangladesh;Dhaka;23.81;90.41;Asia/Dhaka',
'Belarus;Minsk;53.90;27.57;Europe/Minsk','Belgium;Brussels;50.85;4.35;Europe/Brussels','Bhutan;Thimphu;27.47;89.64;Asia/Thimphu',
'Bolivia;La Paz;-16.50;-68.15;America/La_Paz','Botswana;Gaborone;-24.65;25.91;Africa/Gaborone','Brazil;Brasília;-15.79;-47.88;America/Sao_Paulo',
'Bulgaria;Sofia;42.70;23.32;Europe/Sofia','Cambodia;Phnom Penh;11.56;104.93;Asia/Phnom_Penh','Cameroon;Yaoundé;3.85;11.50;Africa/Douala',
'Canada;Ottawa;45.42;-75.70;America/Toronto','Chile;Santiago;-33.45;-70.67;America/Santiago','China;Beijing;39.90;116.41;Asia/Shanghai',
'Colombia;Bogotá;4.71;-74.07;America/Bogota','Costa Rica;San José;9.93;-84.08;America/Costa_Rica','Croatia;Zagreb;45.81;15.98;Europe/Zagreb',
'Cuba;Havana;23.11;-82.37;America/Havana','Cyprus;Nicosia;35.19;33.38;Asia/Nicosia','Czech Republic;Prague;50.08;14.44;Europe/Prague',
'DR Congo;Kinshasa;-4.44;15.27;Africa/Kinshasa','Denmark;Copenhagen;55.68;12.57;Europe/Copenhagen','Dominican Republic;Santo Domingo;18.49;-69.93;America/Santo_Domingo',
'Ecuador;Quito;-0.18;-78.47;America/Guayaquil','Egypt;Cairo;30.04;31.24;Africa/Cairo','El Salvador;San Salvador;13.69;-89.22;America/El_Salvador',
'Estonia;Tallinn;59.44;24.75;Europe/Tallinn','Ethiopia;Addis Ababa;9.03;38.74;Africa/Addis_Ababa','Fiji;Suva;-18.14;178.44;Pacific/Fiji',
'Finland;Helsinki;60.17;24.94;Europe/Helsinki','France;Paris;48.86;2.35;Europe/Paris','Georgia;Tbilisi;41.72;44.79;Asia/Tbilisi',
'Germany;Berlin;52.52;13.40;Europe/Berlin','Ghana;Accra;5.60;-0.19;Africa/Accra','Greece;Athens;37.98;23.73;Europe/Athens',
'Greenland;Nuuk;64.18;-51.72;America/Godthab','Guatemala;Guatemala City;14.63;-90.51;America/Guatemala','Haiti;Port-au-Prince;18.59;-72.31;America/Port-au-Prince',
'Honduras;Tegucigalpa;14.07;-87.19;America/Tegucigalpa','Hungary;Budapest;47.50;19.04;Europe/Budapest','Iceland;Reykjavik;64.15;-21.94;Atlantic/Reykjavik',
'India;New Delhi;28.61;77.21;Asia/Kolkata','Indonesia;Jakarta;-6.21;106.85;Asia/Jakarta','Iran;Tehran;35.69;51.39;Asia/Tehran',
'Iraq;Baghdad;33.31;44.37;Asia/Baghdad','Ireland;Dublin;53.35;-6.26;Europe/Dublin','Israel;Jerusalem;31.77;35.21;Asia/Jerusalem',
'Italy;Rome;41.90;12.50;Europe/Rome','Ivory Coast;Abidjan;5.36;-4.01;Africa/Abidjan','Jamaica;Kingston;17.97;-76.79;America/Jamaica',
'Japan;Tokyo;35.68;139.69;Asia/Tokyo','Jordan;Amman;31.95;35.93;Asia/Amman','Kazakhstan;Astana;51.17;71.43;Asia/Almaty',
'Kenya;Nairobi;-1.29;36.82;Africa/Nairobi','Kuwait;Kuwait City;29.38;47.99;Asia/Kuwait','Laos;Vientiane;17.98;102.63;Asia/Vientiane',
'Latvia;Riga;56.95;24.11;Europe/Riga','Lebanon;Beirut;33.89;35.50;Asia/Beirut','Libya;Tripoli;32.89;13.19;Africa/Tripoli',
'Lithuania;Vilnius;54.69;25.28;Europe/Vilnius','Madagascar;Antananarivo;-18.88;47.51;Indian/Antananarivo','Malaysia;Kuala Lumpur;3.14;101.69;Asia/Kuala_Lumpur',
'Maldives;Malé;4.18;73.51;Indian/Maldives','Malta;Valletta;35.90;14.51;Europe/Malta','Mauritius;Port Louis;-20.16;57.50;Indian/Mauritius',
'Mexico;Mexico City;19.43;-99.13;America/Mexico_City','Mongolia;Ulaanbaatar;47.89;106.91;Asia/Ulaanbaatar','Morocco;Rabat;34.02;-6.84;Africa/Casablanca',
'Mozambique;Maputo;-25.97;32.57;Africa/Maputo','Myanmar;Naypyidaw;19.76;96.08;Asia/Yangon','Namibia;Windhoek;-22.56;17.08;Africa/Windhoek',
'Nepal;Kathmandu;27.72;85.32;Asia/Kathmandu','Netherlands;Amsterdam;52.37;4.90;Europe/Amsterdam','New Zealand;Wellington;-41.29;174.78;Pacific/Auckland',
'Nicaragua;Managua;12.13;-86.25;America/Managua','Nigeria;Abuja;9.06;7.49;Africa/Lagos','North Korea;Pyongyang;39.04;125.76;Asia/Pyongyang',
'Norway;Oslo;59.91;10.75;Europe/Oslo','Oman;Muscat;23.59;58.41;Asia/Muscat','Pakistan;Islamabad;33.68;73.05;Asia/Karachi',
'Panama;Panama City;8.98;-79.52;America/Panama','Papua New Guinea;Port Moresby;-9.44;147.18;Pacific/Port_Moresby','Paraguay;Asunción;-25.26;-57.58;America/Asuncion',
'Peru;Lima;-12.05;-77.04;America/Lima','Philippines;Manila;14.60;120.98;Asia/Manila','Poland;Warsaw;52.23;21.01;Europe/Warsaw',
'Portugal;Lisbon;38.72;-9.14;Europe/Lisbon','Qatar;Doha;25.29;51.53;Asia/Qatar','Romania;Bucharest;44.43;26.10;Europe/Bucharest',
'Russia;Moscow;55.76;37.62;Europe/Moscow','Rwanda;Kigali;-1.94;30.06;Africa/Kigali','Samoa;Apia;-13.83;-171.76;Pacific/Apia',
'Saudi Arabia;Riyadh;24.71;46.68;Asia/Riyadh','Senegal;Dakar;14.72;-17.47;Africa/Dakar','Serbia;Belgrade;44.79;20.45;Europe/Belgrade',
'Singapore;Singapore;1.35;103.82;Asia/Singapore','Slovakia;Bratislava;48.15;17.11;Europe/Bratislava','Slovenia;Ljubljana;46.06;14.51;Europe/Ljubljana',
'Somalia;Mogadishu;2.05;45.32;Africa/Mogadishu','South Africa;Pretoria;-25.75;28.19;Africa/Johannesburg','South Korea;Seoul;37.57;126.98;Asia/Seoul',
'Spain;Madrid;40.42;-3.70;Europe/Madrid','Sri Lanka;Colombo;6.93;79.86;Asia/Colombo','Sudan;Khartoum;15.50;32.56;Africa/Khartoum',
'Sweden;Stockholm;59.33;18.07;Europe/Stockholm','Switzerland;Bern;46.95;7.45;Europe/Zurich','Taiwan;Taipei;25.03;121.57;Asia/Taipei',
'Tanzania;Dodoma;-6.16;35.75;Africa/Dar_es_Salaam','Thailand;Bangkok;13.76;100.50;Asia/Bangkok','Trinidad and Tobago;Port of Spain;10.66;-61.51;America/Port_of_Spain',
'Tunisia;Tunis;36.81;10.18;Africa/Tunis','Turkey;Ankara;39.93;32.86;Europe/Istanbul','Uganda;Kampala;0.35;32.58;Africa/Kampala',
'Ukraine;Kyiv;50.45;30.52;Europe/Kiev','United Arab Emirates;Abu Dhabi;24.45;54.38;Asia/Dubai','United Kingdom;London;51.51;-0.13;Europe/London',
'United States;Washington, D.C.;38.91;-77.04;America/New_York','Uruguay;Montevideo;-34.90;-56.19;America/Montevideo','Uzbekistan;Tashkent;41.30;69.24;Asia/Tashkent',
'Venezuela;Caracas;10.48;-66.90;America/Caracas','Vietnam;Hanoi;21.03;105.85;Asia/Ho_Chi_Minh','Zambia;Lusaka;-15.39;28.32;Africa/Lusaka',
'Zimbabwe;Harare;-17.83;31.05;Africa/Harare'];
  var CITY_DATA = [
'United States;New York;40.71;-74.01;America/New_York','United States;Los Angeles;34.05;-118.24;America/Los_Angeles','United States;Chicago;41.88;-87.63;America/Chicago',
'United States;Houston;29.76;-95.37;America/Chicago','United States;Phoenix;33.45;-112.07;America/Phoenix','United States;Philadelphia;39.95;-75.17;America/New_York',
'United States;San Antonio;29.42;-98.49;America/Chicago','United States;San Diego;32.72;-117.16;America/Los_Angeles','United States;Dallas;32.78;-96.80;America/Chicago',
'United States;San Jose;37.34;-121.89;America/Los_Angeles','United States;San Francisco;37.77;-122.42;America/Los_Angeles','United States;Austin;30.27;-97.74;America/Chicago',
'United States;Seattle;47.61;-122.33;America/Los_Angeles','United States;Denver;39.74;-104.99;America/Denver','United States;Boston;42.36;-71.06;America/New_York',
'United States;Atlanta;33.75;-84.39;America/New_York','United States;Miami;25.76;-80.19;America/New_York','United States;Orlando;28.54;-81.38;America/New_York',
'United States;Minneapolis;44.98;-93.27;America/Chicago','United States;Las Vegas;36.17;-115.14;America/Los_Angeles','United States;Portland;45.52;-122.68;America/Los_Angeles',
'United States;Detroit;42.33;-83.05;America/Detroit','United States;Salt Lake City;40.76;-111.89;America/Denver','United States;Nashville;36.16;-86.78;America/Chicago',
'United States;New Orleans;29.95;-90.07;America/Chicago','United States;Kansas City;39.10;-94.58;America/Chicago','United States;Charlotte;35.23;-80.84;America/New_York',
'United States;Anchorage;61.22;-149.90;America/Anchorage','United States;Fairbanks;64.84;-147.72;America/Anchorage','United States;Honolulu;21.31;-157.86;Pacific/Honolulu',
'India;Mumbai;19.08;72.88;Asia/Kolkata','India;Bengaluru;12.97;77.59;Asia/Kolkata','India;Hyderabad;17.38;78.49;Asia/Kolkata','India;Chennai;13.08;80.27;Asia/Kolkata',
'India;Kolkata;22.57;88.36;Asia/Kolkata','India;Pune;18.52;73.86;Asia/Kolkata','India;Ahmedabad;23.02;72.57;Asia/Kolkata','India;Jaipur;26.91;75.79;Asia/Kolkata',
'India;Lucknow;26.85;80.95;Asia/Kolkata','India;Patna;25.59;85.14;Asia/Kolkata','India;Bhopal;23.26;77.41;Asia/Kolkata','India;Chandigarh;30.73;76.78;Asia/Kolkata',
'India;Kochi;9.93;76.27;Asia/Kolkata','India;Guwahati;26.14;91.74;Asia/Kolkata','India;Varanasi;25.32;82.97;Asia/Kolkata','India;Thiruvananthapuram;8.52;76.94;Asia/Kolkata',
'India;Surat;21.17;72.83;Asia/Kolkata','India;Indore;22.72;75.86;Asia/Kolkata','India;Ranchi;23.34;85.31;Asia/Kolkata','India;Bhubaneswar;20.30;85.82;Asia/Kolkata',
'India;Srinagar;34.08;74.80;Asia/Kolkata',
'United Kingdom;Manchester;53.48;-2.24;Europe/London','United Kingdom;Birmingham;52.49;-1.89;Europe/London','United Kingdom;Edinburgh;55.95;-3.19;Europe/London',
'United Kingdom;Glasgow;55.86;-4.25;Europe/London','United Kingdom;Cardiff;51.48;-3.18;Europe/London','United Kingdom;Belfast;54.60;-5.93;Europe/London',
'United Kingdom;Liverpool;53.41;-2.98;Europe/London','United Kingdom;Leeds;53.80;-1.55;Europe/London','United Kingdom;Bristol;51.45;-2.59;Europe/London',
'United Kingdom;Newcastle;54.98;-1.62;Europe/London',
'Canada;Toronto;43.65;-79.38;America/Toronto','Canada;Vancouver;49.28;-123.12;America/Vancouver','Canada;Montreal;45.50;-73.57;America/Toronto',
'Canada;Calgary;51.05;-114.07;America/Edmonton','Canada;Edmonton;53.55;-113.49;America/Edmonton','Canada;Winnipeg;49.90;-97.14;America/Winnipeg',
'Canada;Halifax;44.65;-63.57;America/Halifax',"Canada;St. John's;47.56;-52.71;America/St_Johns",'Canada;Regina;50.45;-104.62;America/Regina',
'Canada;Yellowknife;62.45;-114.37;America/Yellowknife','Canada;Iqaluit;63.75;-68.52;America/Iqaluit',
'Australia;Sydney;-33.87;151.21;Australia/Sydney','Australia;Melbourne;-37.81;144.96;Australia/Melbourne','Australia;Brisbane;-27.47;153.03;Australia/Brisbane',
'Australia;Perth;-31.95;115.86;Australia/Perth','Australia;Adelaide;-34.93;138.60;Australia/Adelaide','Australia;Hobart;-42.88;147.33;Australia/Hobart',
'Australia;Darwin;-12.46;130.84;Australia/Darwin','Australia;Gold Coast;-28.02;153.40;Australia/Brisbane',
'New Zealand;Auckland;-36.85;174.76;Pacific/Auckland','New Zealand;Christchurch;-43.53;172.64;Pacific/Auckland',
'China;Shanghai;31.23;121.47;Asia/Shanghai','China;Guangzhou;23.13;113.26;Asia/Shanghai','China;Shenzhen;22.54;114.06;Asia/Shanghai',
'China;Chengdu;30.57;104.07;Asia/Shanghai','China;Hong Kong;22.32;114.17;Asia/Hong_Kong',
'Brazil;São Paulo;-23.55;-46.63;America/Sao_Paulo','Brazil;Rio de Janeiro;-22.91;-43.17;America/Sao_Paulo','Brazil;Salvador;-12.97;-38.50;America/Bahia',
'Brazil;Manaus;-3.12;-60.02;America/Manaus','Brazil;Fortaleza;-3.73;-38.52;America/Fortaleza',
'Russia;St Petersburg;59.93;30.34;Europe/Moscow','Russia;Yekaterinburg;56.84;60.60;Asia/Yekaterinburg','Russia;Novosibirsk;55.03;82.92;Asia/Novosibirsk',
'Russia;Vladivostok;43.12;131.89;Asia/Vladivostok',
'Japan;Osaka;34.69;135.50;Asia/Tokyo','Japan;Kyoto;35.01;135.77;Asia/Tokyo','Japan;Sapporo;43.06;141.35;Asia/Tokyo',
'Germany;Munich;48.14;11.58;Europe/Berlin','Germany;Hamburg;53.55;9.99;Europe/Berlin','Germany;Frankfurt;50.11;8.68;Europe/Berlin',
'France;Marseille;43.30;5.37;Europe/Paris','France;Lyon;45.76;4.84;Europe/Paris','Spain;Barcelona;41.39;2.17;Europe/Madrid','Spain;Seville;37.39;-5.98;Europe/Madrid',
'Italy;Milan;45.46;9.19;Europe/Rome','Italy;Naples;40.85;14.27;Europe/Rome',
'Mexico;Guadalajara;20.66;-103.35;America/Mexico_City','Mexico;Monterrey;25.69;-100.32;America/Monterrey','Mexico;Cancún;21.16;-86.85;America/Cancun',
'Mexico;Tijuana;32.51;-117.04;America/Tijuana','Argentina;Córdoba;-31.42;-64.18;America/Argentina/Cordoba','Argentina;Ushuaia;-54.80;-68.30;America/Argentina/Ushuaia',
'Chile;Punta Arenas;-53.16;-70.91;America/Punta_Arenas','Peru;Cusco;-13.53;-71.97;America/Lima','Colombia;Medellín;6.24;-75.58;America/Bogota',
'South Africa;Cape Town;-33.92;18.42;Africa/Johannesburg','South Africa;Johannesburg;-26.20;28.05;Africa/Johannesburg','South Africa;Durban;-29.86;31.02;Africa/Johannesburg',
'Nigeria;Lagos;6.52;3.38;Africa/Lagos','Egypt;Alexandria;31.20;29.92;Africa/Cairo','Kenya;Mombasa;-4.04;39.67;Africa/Nairobi',
'Turkey;Istanbul;41.01;28.98;Europe/Istanbul','United Arab Emirates;Dubai;25.20;55.27;Asia/Dubai','Saudi Arabia;Jeddah;21.49;39.19;Asia/Riyadh',
'Israel;Tel Aviv;32.09;34.78;Asia/Jerusalem','Pakistan;Karachi;24.86;67.01;Asia/Karachi','Pakistan;Lahore;31.55;74.34;Asia/Karachi',
'Bangladesh;Chittagong;22.36;91.78;Asia/Dhaka','Indonesia;Surabaya;-7.25;112.75;Asia/Jakarta','Indonesia;Bali (Denpasar);-8.65;115.22;Asia/Makassar',
'Philippines;Cebu;10.32;123.89;Asia/Manila','Vietnam;Ho Chi Minh City;10.82;106.63;Asia/Ho_Chi_Minh','Thailand;Chiang Mai;18.79;98.99;Asia/Bangkok',
'Norway;Tromsø;69.65;18.96;Europe/Oslo','Norway;Longyearbyen (Svalbard);78.22;15.65;Arctic/Longyearbyen','Sweden;Gothenburg;57.71;11.97;Europe/Stockholm',
'Sweden;Kiruna;67.86;20.23;Europe/Stockholm','Finland;Rovaniemi;66.50;25.73;Europe/Helsinki','Ireland;Cork;51.90;-8.47;Europe/Dublin',
'Netherlands;Rotterdam;51.92;4.48;Europe/Amsterdam','Poland;Kraków;50.06;19.94;Europe/Warsaw','Switzerland;Zurich;47.38;8.54;Europe/Zurich',
'Portugal;Porto;41.15;-8.61;Europe/Lisbon','Greece;Thessaloniki;40.64;22.94;Europe/Athens','Kazakhstan;Almaty;43.24;76.89;Asia/Almaty'];
  function parseRow(s) { var p = s.split(';'); return { country: p[0], name: p[1], lat: +p[2], lon: +p[3], tz: p[4] }; }
  var COUNTRIES = COUNTRY_DATA.map(parseRow), CITIES = CITY_DATA.map(parseRow);
  function citiesOf(country) {
    var c = null, i, list = [];
    for (i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].country === country) c = COUNTRIES[i];
    if (!c) return [];
    list.push(c);
    for (i = 0; i < CITIES.length; i++) if (CITIES[i].country === country && CITIES[i].name !== c.name) list.push(CITIES[i]);
    return list;
  }

  /* ---------- local time helpers ---------- */
  var fmtCache = {};
  function fmt(tz, key, opts) {
    var k = tz + '|' + key;
    if (!fmtCache[k]) { try { fmtCache[k] = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz }, opts)); } catch (e) { fmtCache[k] = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, opts)); } }
    return fmtCache[k];
  }
  function fmtTime(jd, tz) { return fmt(tz, 't', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(jdToMs(jd))).replace(/\s/g, ' ').toLowerCase(); }
  function fmtTime24(jd, tz) { return fmt(tz, 't24', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(jdToMs(jd))); }
  function dayKey(jd, tz) {
    var p = fmt(tz, 'd', { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(jdToMs(jd))), o = {};
    p.forEach(function (x) { o[x.type] = x.value; });
    return Date.UTC(+o.year, +o.month - 1, +o.day) / 86400000;
  }
  function relDay(jd, nowJd, tz) {
    var n = Math.round(dayKey(jd, tz) - dayKey(nowJd, tz));
    return n === 0 ? '' : n === 1 ? ' (tomorrow)' : n === -1 ? ' (yesterday)' : n > 1 ? ' (in ' + n + ' days)' : '';
  }
  function fmtDate(jd, tz) { return fmt(tz, 'long', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(jdToMs(jd))); }

  var api = {
    julianDay: julianDay, bodyEq: bodyEq, altAz: altAz, bodyAltAz: bodyAltAz, findEvents: findEvents, nightWindow: nightWindow,
    tonight: tonight, compass: compass, compassLong: compassLong, moonPhase: moonPhase, greatCircleKm: greatCircleKm,
    brightnessNote: brightnessNote, COUNTRIES: COUNTRIES, CITIES: CITIES, citiesOf: citiesOf, fmtTime: fmtTime, dayKey: dayKey, relDay: relDay, rev: rev
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ---------- page ---------- */
  var PLANETS = [
    { id: 'venus', name: 'Venus', color: '#f6e7a1', emoji: '♀', find: function (e) { return 'The brightest "star" in the sky and it never twinkles. It stays close to the Sun, so look low in the ' + (e.evening ? 'west just after sunset (an "evening star")' : 'east just before sunrise (a "morning star")') + '.'; } },
    { id: 'mars', name: 'Mars', color: '#ff7a4d', emoji: '♂', find: function () { return 'A steady orange-red dot. It looks brighter when Mars is close to Earth and dimmer when it is far away.'; } },
    { id: 'jupiter', name: 'Jupiter', color: '#ffd9a0', emoji: '♃', find: function () { return 'Very bright, creamy white and steady. Often the brightest dot in the sky after the Moon and Venus. Binoculars can show its four biggest moons as tiny dots in a line.'; } },
    { id: 'saturn', name: 'Saturn', color: '#e6c76b', emoji: '♄', find: function () { return 'A steady, yellowish dot that is not as bright as Jupiter. You need a small telescope to see its rings.'; } }
  ];
  function $(id) { return document.getElementById(id); }
  var st = { place: null, nowJd: 0, viewJd: 0, follow: true, calc: null, geo: false };

  function saveSel(o) { try { localStorage.setItem('kc.sky.place', JSON.stringify(o)); } catch (e) { /* ignore */ } }
  function loadSel() { try { return JSON.parse(localStorage.getItem('kc.sky.place')); } catch (e) { return null; } }
  function browserTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } }
  function fl(v, n) { return (Math.round(v * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n); }
  function latlonText(lat, lon) { return fl(Math.abs(lat), 2) + '°' + (lat >= 0 ? 'N' : 'S') + ', ' + fl(Math.abs(lon), 2) + '°' + (lon >= 0 ? 'E' : 'W'); }
  function when(jd, jdNow, tz) { return fmtTime(jd, tz) + relDay(jd, jdNow, tz); }

  function fillCountries(sel) {
    var h = '<option value="">Choose a country…</option>';
    COUNTRIES.forEach(function (c) { h += '<option value="' + c.country + '">' + c.country + '</option>'; });
    $('country').innerHTML = h;
    if (sel) $('country').value = sel;
  }
  function fillCities(country, idx) {
    var list = citiesOf(country), h = '';
    list.forEach(function (c, i) { h += '<option value="' + i + '">' + c.name + (i === 0 ? ' (capital / main city)' : '') + '</option>'; });
    $('city').innerHTML = h; $('city').disabled = !list.length;
    $('city').value = String(idx || 0);
  }
  function setPlaceFromSelect(save) {
    var country = $('country').value, list = citiesOf(country);
    if (!list.length) return;
    var idx = +$('city').value || 0, c = list[idx] || list[0];
    st.place = { name: c.name + ', ' + c.country, lat: c.lat, lon: c.lon, tz: c.tz };
    st.geo = false;
    if (save) saveSel({ country: country, city: idx });
    recompute();
  }

  var VERD = {
    yes: ['Yes, easy to see tonight', '#2f9e44'], low: ['Low in the sky tonight', '#f08c00'],
    verylow: ['Hard to see: very low tonight', '#f08c00'], no: ['Not visible tonight', '#868e96']
  };
  function recompute() {
    var p = st.place, jd = st.nowJd, tz = p.tz, c = { win: nightWindow(jd, p.lat, p.lon) }, win = c.win;
    c.events = {};
    ['sun', 'moon', 'venus', 'mars', 'jupiter', 'saturn'].forEach(function (n) {
      var ev = findEvents(n, jd, jd + 1.1, p.lat, p.lon), r = null, s = null;
      for (var i = 0; i < ev.length; i++) { if (ev[i].type === 'rise' && r === null) r = ev[i].jd; if (ev[i].type === 'set' && s === null) s = ev[i].jd; }
      c.events[n] = { rise: r, set: s, upNow: bodyAltAz(n, jd, p.lat, p.lon).alt > threshold(n) };
    });
    // darkness: sun below -6
    c.dark = null;
    var mid = (win.start + win.end) / 2;
    if (win.mode === 'normal' && bodyAltAz('sun', mid, p.lat, p.lon).alt < -6) {
      var ev6 = findEvents('sun', win.start - 0.02, win.end + 0.02, p.lat, p.lon, -6), ds = win.start, de = win.end, i;
      for (i = 0; i < ev6.length; i++) if (ev6[i].type === 'set' && ev6[i].jd >= win.start - 0.02) { ds = ev6[i].jd; break; }
      for (i = ev6.length - 1; i >= 0; i--) if (ev6[i].type === 'rise') { de = ev6[i].jd; break; }
      c.dark = { from: ds, to: de };
    }
    c.pl = {};
    PLANETS.forEach(function (pl) {
      var t = win.mode === 'normal' || win.mode === 'polarNight' ? tonight(pl.id, win, p.lat, p.lon) : { verdict: 'no', best: null, anyUp: false };
      if (win.mode === 'polarNight') { /* sun never rises: darkness all the time */ }
      c.pl[pl.id] = { t: t, eq: bodyEq(pl.id, jd) };
    });
    c.moon = moonPhase(jd);
    st.calc = c;
    // slider
    var n = Math.max(1, Math.round((win.end - win.start) / (10 / 1440)));
    var sl = $('tslider'); sl.max = String(n); st.sliderN = n;
    if (st.follow) st.viewJd = jd;
    renderStatic(); renderView(); syncSlider();
  }
  function syncSlider() {
    var w = st.calc.win, n = st.sliderN, v = Math.round((st.viewJd - w.start) / (w.end - w.start) * n);
    $('tslider').value = String(Math.max(0, Math.min(n, v)));
  }
  function sunMoonHtml() {
    var c = st.calc, p = st.place, jd = st.nowJd, tz = p.tz, e = c.events, h = '';
    function line(label, ev, noneUp, noneDown) {
      var t;
      if (ev.rise === null && ev.set === null) t = ev.upNow ? noneUp : noneDown;
      else {
        var a = ev.rise !== null ? 'rises ' + when(ev.rise, jd, tz) : '', b = ev.set !== null ? 'sets ' + when(ev.set, jd, tz) : '';
        t = (ev.rise !== null && ev.set !== null && ev.rise < ev.set) ? a + ', ' + b : (b && a ? b + ', ' + a : a || b);
      }
      return '<li><strong>' + label + ':</strong> ' + t + '</li>';
    }
    h += line('☀️ Sun', e.sun, 'stays above the horizon all day (polar summer)', 'stays below the horizon all day (polar winter)');
    h += line(c.moon.icon + ' Moon', e.moon, 'stays up for the next 24 hours', 'stays down for the next 24 hours');
    var w = c.win;
    if (w.mode === 'polarDay') h += '<li><strong>Darkness:</strong> the Sun does not set here right now, so the sky never gets dark. Planets are lost in the daylight.</li>';
    else if (w.mode === 'polarNight') h += '<li><strong>Darkness:</strong> the Sun does not rise here right now, so it is dark all day. Great for stargazing, but very cold!</li>';
    else if (c.dark) h += '<li><strong>Properly dark sky</strong> (Sun more than 6° below the horizon): ' + when(c.dark.from, jd, tz) + ' to ' + when(c.dark.to, jd, tz) + '</li>';
    else h += '<li><strong>Darkness:</strong> the sky only gets twilight dark tonight at this place (summer nights far from the equator). Planets are hard to see against a bright sky.</li>';
    h += '<li><strong>Moon tonight:</strong> ' + c.moon.icon + ' ' + c.moon.name + ', about ' + Math.round(c.moon.illum * 100) + '% lit. ' +
      (c.moon.illum > 0.7 ? 'A bright Moon makes faint stars harder to see, but planets still shine through.' : 'A dim Moon means a darker sky for stargazing.') + '</li>';
    return h;
  }
  function renderStatic() {
    var p = st.place, jd = st.nowJd, c = st.calc;
    $('placeinfo').textContent = p.name + ' (' + latlonText(p.lat, p.lon) + '). Local time now: ' + fmtDate(jd, p.tz) + ', ' + fmtTime(jd, p.tz) + ' (' + p.tz.replace(/_/g, ' ') + ').';
    $('sunmoon').innerHTML = sunMoonHtml();
    var h = '';
    PLANETS.forEach(function (pl) {
      var d = c.pl[pl.id], ev = c.events[pl.id], t = d.t, eq = d.eq, v = VERD[t.verdict], tz = p.tz;
      var vtxt = v[0];
      if (c.win.mode === 'polarDay') vtxt = 'Lost in the daylight (the Sun does not set here)';
      else if (!c.dark && c.win.mode === 'normal') vtxt = t.verdict === 'no' ? 'Not visible tonight' : v[0];
      var why = '';
      if (t.verdict === 'no' && c.win.mode !== 'polarDay') {
        if (eq.elong < 12) why = 'It is too close to the Sun in the sky right now (' + Math.round(eq.elong) + '° away), so it is lost in the glare.';
        else if (!t.anyUp) why = 'It stays below the horizon all night.';
        else why = 'It is only up in daylight or twilight, not in the dark.';
      }
      var best = t.best ? '<li><strong>Best time tonight:</strong> about ' + when(t.best.jd, jd, tz) + ', in the ' + compassLong(t.best.az) + ' (' + compass(t.best.az) + '), ' + Math.round(t.best.alt) + '° above the horizon.</li>' : '';
      h += '<article class="card pl" aria-labelledby="h-' + pl.id + '"><h3 id="h-' + pl.id + '"><span class="dot" style="background:' + pl.color + '"></span>' + pl.name + '</h3>' +
        '<p class="verd" style="color:' + v[1] + '">' + vtxt + '</p>' + (why ? '<p class="muted">' + why + '</p>' : '') +
        '<ul class="facts">' +
        '<li><strong>Right now:</strong> <span data-now="' + pl.id + '"></span></li>' +
        '<li><strong>At the time on the slider:</strong> <span data-at="' + pl.id + '"></span></li>' +
        '<li><strong>Rises:</strong> ' + (ev.rise !== null ? when(ev.rise, jd, tz) : (ev.upNow ? 'already up (stays up for 24 hours)' : 'not in the next 24 hours')) + '</li>' +
        '<li><strong>Sets:</strong> ' + (ev.set !== null ? when(ev.set, jd, tz) : (ev.upNow ? 'not in the next 24 hours' : 'stays down')) + '</li>' +
        best +
        '<li><strong>Brightness:</strong> ' + brightnessNote(eq.mag) + '</li>' +
        '<li><strong>How to find it:</strong> ' + pl.find(eq) + '</li></ul></article>';
    });
    $('planets').innerHTML = h;
  }
  var SKYBODIES = [
    { id: 'sun', name: 'Sun', color: '#ffd43b', r: 7 }, { id: 'moon', name: 'Moon', color: '#f1f3f5', r: 6 },
    { id: 'venus', name: 'Venus', color: '#f6e7a1', r: 4 }, { id: 'mars', name: 'Mars', color: '#ff7a4d', r: 4 },
    { id: 'jupiter', name: 'Jupiter', color: '#ffd9a0', r: 4.5 }, { id: 'saturn', name: 'Saturn', color: '#e6c76b', r: 4 }
  ];
  function skyColor(sunAlt) {
    return sunAlt > 0 ? '#4c8dd6' : sunAlt > -6 ? '#5a6fb8' : sunAlt > -12 ? '#2b3b78' : sunAlt > -18 ? '#161f4a' : '#0b1030';
  }
  function posText(pp) {
    if (pp.alt > 0) return compassLong(pp.az) + ' (' + compass(pp.az) + '), ' + Math.round(pp.alt) + '° above the horizon';
    return 'below the horizon (' + Math.round(-pp.alt) + '° under it)';
  }
  function renderView() {
    var p = st.place, jd = st.viewJd, tz = p.tz, cx = 150, cy = 150, R = 128, below = [], svg = '', i;
    var sunAlt = bodyAltAz('sun', jd, p.lat, p.lon).alt;
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + skyColor(sunAlt) + '" stroke="#e9ecff" stroke-width="3"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * 2 / 3) + '" fill="none" stroke="#ffffff33"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R / 3) + '" fill="none" stroke="#ffffff33"/>';
    svg += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#ffffff33"/><line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '" stroke="#ffffff33"/>';
    svg += '<text x="' + cx + '" y="14" text-anchor="middle" class="cd">N</text><text x="' + cx + '" y="296" text-anchor="middle" class="cd">S</text><text x="6" y="' + (cy + 5) + '" class="cd">E</text><text x="294" y="' + (cy + 5) + '" text-anchor="end" class="cd">W</text>';
    svg += '<text x="' + (cx + 4) + '" y="' + (cy - 4) + '" class="sm2">top of sky</text>';
    var shown = [];
    SKYBODIES.forEach(function (b) {
      var pp = bodyAltAz(b.id, jd, p.lat, p.lon);
      var txt = b.name + ': ' + posText(pp);
      if (pp.alt <= 0) { below.push(b.name); }
      else {
        var rr = R * (90 - pp.alt) / 90, x = cx - rr * sind(pp.az), y = cy - rr * cosd(pp.az);
        var lx = x + (x > cx + 40 ? -b.r - 3 : b.r + 3), anchor = x > cx + 40 ? 'end' : 'start';
        svg += '<circle cx="' + fl(x, 1) + '" cy="' + fl(y, 1) + '" r="' + b.r + '" fill="' + b.color + '" stroke="#fff" stroke-width="1"/>';
        svg += '<text x="' + fl(lx, 1) + '" y="' + fl(y + 4, 1) + '" text-anchor="' + anchor + '" class="lb">' + b.name + '</text>';
        shown.push(txt);
      }
      var el1 = document.querySelector('[data-at="' + b.id + '"]'); if (el1) el1.textContent = posText(pp);
      var el2 = document.querySelector('[data-now="' + b.id + '"]');
      if (el2) { var pn = bodyAltAz(b.id, st.nowJd, p.lat, p.lon); el2.textContent = posText(pn); }
    });
    $('dome').innerHTML = svg;
    $('dome').setAttribute('aria-label', 'Sky dome for ' + p.name + ' at ' + fmtTime(jd, tz) + '. ' + (shown.length ? 'Above the horizon: ' + shown.join('; ') + '.' : 'Nothing listed is above the horizon.'));
    $('belowtxt').textContent = below.length ? 'Below the horizon at this time: ' + below.join(', ') + '.' : 'Everything listed is above the horizon at this time.';
    var isNow = Math.abs(jd - st.nowJd) < 1.5 / 1440;
    $('tlabel').textContent = (isNow ? 'Now: ' : '') + fmtTime(jd, tz) + relDay(jd, st.nowJd, tz) + (isNow ? '' : '  (Sun ' + (sunAlt > 0 ? 'up' : 'down') + ')');
    $('twil').textContent = sunAlt > 0 ? 'The Sun is up: planets are hidden by daylight.' : sunAlt > -6 ? 'Twilight: only the brightest planets can be seen.' : 'The sky is dark enough to see planets and stars.';
  }

  /* ---------- ISS ---------- */
  var ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544', iss = { trail: [], last: null, timer: null, busy: false };
  var LAND = [
    [[-168,66],[-162,70],[-156,71.5],[-141,69.5],[-128,70],[-115,68],[-95,68],[-85,69],[-82,66],[-90,64],[-94,60],[-93,57],[-85,55],[-80,52],[-79,58],[-77,62],[-70,61],[-65,60],[-62,57],[-56,52],[-60,47],[-66,45],[-70,43],[-70,41.5],[-74,40.5],[-76,37],[-76,35],[-81,31],[-80,26],[-82,26],[-83,29],[-85,30],[-89,30],[-94,29.5],[-97,27],[-97.5,22],[-96,19],[-94,18],[-91,19],[-90,21],[-87,21.5],[-88,16],[-84,15.5],[-83,10],[-80,9],[-77.5,8.5],[-80,7.5],[-84,9],[-86,11],[-88,13],[-92,14.5],[-96,15.7],[-101,17.5],[-105,20],[-106,23],[-109,25.5],[-112,29],[-114.5,31],[-113,27],[-110,23],[-112,26],[-115,29],[-117,32.5],[-120,34.5],[-122.5,37.5],[-124,40.5],[-124,46],[-123,48.5],[-127,51],[-130,54],[-134,58],[-139,59.5],[-146,60.5],[-152,59],[-157,57],[-162,55],[-158,58.5],[-162,60],[-165,62],[-166,64]],
    [[-77.5,8.5],[-72,12],[-67,10.5],[-62,10.5],[-58,6.5],[-52,5],[-50,0],[-45,-1.5],[-39,-4],[-35,-6],[-35,-9],[-39,-14],[-39,-18],[-41,-22],[-45,-24],[-48,-26],[-49,-29],[-53,-33.5],[-57,-35],[-57,-38],[-62,-39],[-65,-41],[-64,-45],[-67,-47],[-68,-51],[-69,-52.5],[-71,-54],[-74,-52],[-75,-47],[-73,-42],[-73.5,-37],[-71.5,-30],[-70.5,-20],[-75,-15],[-79,-8],[-81,-5],[-80,-1.5],[-79,1.5],[-77.5,4]],
    [[-9,37],[-9,43],[-2,43.5],[-1.5,46],[-4.5,48.5],[2,51],[8,54],[8,57],[10.5,57.5],[10,54.5],[14,54],[19,54.5],[21,57],[24,59.5],[30,60],[32,63],[33,66],[41,67],[44,68],[54,68],[60,69],[68,69],[73,72],[80,73],[87,75],[100,77],[105,77],[113,74],[128,72],[140,72],[152,71],[160,70],[170,70],[180,68],[180,65],[178,64.5],[172,61],[164,60],[163,57],[156,51],[155,57],[160,61],[155,59],[143,59],[138,55],[141,52.5],[140,48],[135,43],[130,42.5],[129,40],[127,39],[129,35.5],[126.5,34.5],[126,37.5],[125,39.5],[121.5,39],[122,37],[119,37],[121,34],[122,31],[121.5,29],[120,26],[117,23.5],[113,22],[109.5,21.5],[108,18],[106,19],[109,15],[109,11.5],[105,8.5],[105,10],[101,13],[100,10],[103,5],[104,1.5],[101,3],[98,8],[98,12],[94,16],[94,18.5],[91.5,22.5],[88,21.5],[87,20],[84.5,19],[80.5,15.5],[80,10.5],[77.5,8],[76,10],[73,17],[72.5,21],[70,21],[67,24.5],[62,25],[57,25.5],[56.5,27],[52,27.5],[50,30],[48,30],[50,26],[51.5,24],[54,24],[56,26],[56.5,24.5],[59.5,22.5],[58,20],[55,17],[52,16],[48,14],[43.5,12.7],[42.5,16],[39,21.5],[35,28],[34.5,31.5],[35,33],[36,36],[32,36.2],[30,36.5],[27,37],[26.5,39.5],[26,40],[23,40],[24,38],[22,36.5],[21,38],[19.5,40.5],[19,42],[13.5,45.5],[12.5,44],[16,41.5],[18.5,40],[16,38],[15.7,40],[12,42],[10,44],[8,44],[3.5,43.2],[3,42],[0.5,40],[-0.5,38.5],[-2,36.8],[-5,36.2]],
    [[5,58],[5,62],[11,65],[15,69],[21,70],[28,71],[31,70],[30,67],[28,65.5],[25,65.5],[22,65],[21,63],[18,62],[19,60],[17,57],[13,55.5],[11,58.5],[8,58]],
    [[-5.5,35.8],[-2,35],[3,36.8],[10,37.2],[11,33.5],[15,32.3],[20,30.5],[20,32.5],[25,31.8],[32,31.2],[34,28],[32.5,29.5],[34,27],[36,22],[38.5,18],[43,12.5],[44,10.5],[51,12],[51,10.5],[48,5],[42,-1],[40,-4],[39,-7],[40.5,-11],[40.5,-15],[35,-20],[35.5,-24],[32.5,-26],[32.5,-28.5],[30,-31],[27,-33.5],[22,-34],[18.5,-34.5],[17,-30],[14.5,-23],[12,-17],[13.5,-12],[12,-6],[9,-1],[9.5,3.5],[8,4.5],[4.5,6],[-1,5],[-4,5],[-8,4.5],[-11.5,7],[-13.5,9.5],[-16.5,12.5],[-17.5,14.7],[-16.5,19],[-17,21],[-16,24],[-13,27.5],[-10,29.5],[-9.5,32],[-6.5,34]],
    [[113.5,-22],[114,-26],[115,-34],[118,-35],[123,-34],[129,-31.5],[135,-34.8],[138,-35],[140,-38],[146,-39],[150,-37.5],[153,-32],[153.5,-27],[150,-22.5],[146,-19],[145.5,-15],[143.5,-14],[142.5,-10.7],[141.5,-13],[141,-17],[139,-17.5],[136,-15],[137,-12],[132,-11.5],[130,-12.5],[129,-15],[125,-14.5],[122,-17.5],[117,-20.5]],
    [[-73,78],[-60,82],[-30,83.5],[-20,81],[-18,76],[-22,70],[-32,68],[-40,65],[-43,60],[-48,61],[-52,65],[-54,70],[-58,75],[-66,76]],
    [[-180,-90],[180,-90],[180,-72],[160,-70],[140,-66],[110,-66],[90,-67],[60,-67],[45,-68],[20,-70],[0,-70],[-20,-72],[-45,-76],[-60,-74],[-62,-66],[-70,-70],[-90,-73],[-120,-74],[-150,-77],[-180,-78]],
    [[-5,50],[1.5,51],[0,53],[-2,56],[-2,57.5],[-4,58.6],[-6,57.5],[-5,55],[-3,54],[-5,52]],
    [[-10,52],[-6,52],[-6,55],[-8,55],[-10,54]],
    [[130,31],[132,34],[135,34],[140,35.5],[141,38],[142,40],[142,43.5],[145,43],[141,45.5],[140,42],[139.5,38],[136,36.5],[132,35.5],[130,33.5]],
    [[95,5.5],[98,4],[104,-1],[106,-3],[105.5,-6],[101,-3],[97,2]],
    [[109,1.5],[111,2],[117,7],[119,5],[117.5,1],[116,-4],[110,-3],[109,-0.5]],
    [[105.5,-6.5],[108,-6.5],[114,-7.5],[114.5,-8.5],[106,-7.5]],
    [[44,-25],[47,-25],[50,-15.5],[49.5,-12],[47,-15],[44,-20]],
    [[173,-35],[175.5,-37],[178,-37.5],[176,-41],[174.5,-39.5]],
    [[172.5,-40.5],[174,-41.5],[171,-44.5],[169,-46.5],[166.5,-46],[171,-42]],
    [[-80,73],[-68,70.5],[-62,67],[-66,62],[-74,64],[-72,68]],
    [[-85,22],[-80,23],[-74,20],[-78,20],[-82,22.5]],
    [[-24,65.5],[-18,66.3],[-14,65],[-18,63.5],[-22,63.8]]
  ];
  function mapBase() {
    var h = '<rect width="360" height="180" fill="#bcd6f5"/>', i, j;
    for (i = -150; i <= 150; i += 30) h += '<line x1="' + (i + 180) + '" y1="0" x2="' + (i + 180) + '" y2="180" stroke="#ffffff99" stroke-width="0.5"/>';
    for (i = -60; i <= 60; i += 30) h += '<line x1="0" y1="' + (90 - i) + '" x2="360" y2="' + (90 - i) + '" stroke="' + (i === 0 ? '#ffffffdd' : '#ffffff99') + '" stroke-width="0.5"/>';
    LAND.forEach(function (poly) {
      var pts = poly.map(function (q) { return (q[0] + 180) + ',' + (90 - q[1]); }).join(' ');
      h += '<polygon points="' + pts + '" fill="#a5d6a7" stroke="#6aa86d" stroke-width="0.4"/>';
    });
    $('mapbase').innerHTML = h;
  }
  function renderMap() {
    var p = st.place, h = '', segs = [], cur = [], i, t = iss.trail;
    for (i = 0; i < t.length; i++) {
      if (cur.length && Math.abs(t[i].lon - cur[cur.length - 1].lon) > 180) { segs.push(cur); cur = []; }
      cur.push(t[i]);
    }
    if (cur.length) segs.push(cur);
    segs.forEach(function (s) {
      if (s.length > 1) h += '<polyline points="' + s.map(function (q) { return fl(q.lon + 180, 2) + ',' + fl(90 - q.lat, 2); }).join(' ') + '" fill="none" stroke="#e03131" stroke-width="1.2" stroke-dasharray="2 1.5"/>';
    });
    if (p) {
      var px = p.lon + 180, py = 90 - p.lat;
      h += '<circle cx="' + fl(px, 2) + '" cy="' + fl(py, 2) + '" r="3.2" fill="#364fc7" stroke="#fff" stroke-width="0.8"/><text x="' + fl(px + 4.5, 2) + '" y="' + fl(py + 1.5, 2) + '" class="mp">You</text>';
    }
    if (iss.last) {
      var x = iss.last.lon + 180, y = 90 - iss.last.lat;
      h += '<circle cx="' + fl(x, 2) + '" cy="' + fl(y, 2) + '" r="5" fill="#e0313155"/><circle cx="' + fl(x, 2) + '" cy="' + fl(y, 2) + '" r="2.6" fill="#e03131" stroke="#fff" stroke-width="0.8"/><text x="' + fl(Math.min(x + 4.5, 330), 2) + '" y="' + fl(y - 4, 2) + '" class="mp">ISS</text>';
    }
    $('mapdyn').innerHTML = h;
  }
  function renderIss() {
    renderMap();
    var o = iss.last, p = st.place;
    if (!o) return;
    var km = p ? greatCircleKm(p.lat, p.lon, o.lat, o.lon) : null;
    var vis = { daylight: 'in sunlight, but it is daytime below it', visible: 'in sunlight above a dark sky, the best time to see it', eclipsed: 'in the Earth\u2019s shadow, so you cannot see it right now' }[o.visibility] || '';
    $('issstats').innerHTML = '<li><strong>Latitude / longitude:</strong> ' + latlonText(o.lat, o.lon) + '</li>' +
      '<li><strong>Height:</strong> ' + Math.round(o.alt).toLocaleString() + ' km (' + Math.round(o.alt * 0.621371).toLocaleString() + ' miles) above the ground</li>' +
      '<li><strong>Speed:</strong> ' + Math.round(o.vel).toLocaleString() + ' km/h (' + Math.round(o.vel * 0.621371).toLocaleString() + ' mph)</li>' +
      (vis ? '<li><strong>Sunlight:</strong> ' + vis + '</li>' : '') +
      (km !== null ? '<li><strong>Distance from ' + p.name.split(',')[0] + ':</strong> ' + Math.round(km).toLocaleString() + ' km (' + Math.round(km * 0.621371).toLocaleString() + ' miles) along the ground</li>' : '');
    var ov = $('issover');
    if (km !== null && km < 2000) { ov.textContent = '🛰️ Yes! The ISS is within about 2,000 km of ' + p.name.split(',')[0] + ' right now. If it is dark where you are, look for a fast, steady, bright "star" moving across the sky.'; ov.className = 'good'; }
    else if (km !== null) { ov.textContent = 'No, the ISS is not overhead right now. It is ' + Math.round(km).toLocaleString() + ' km away. It circles the Earth every 90 minutes or so, so check again soon.'; ov.className = ''; }
    $('issupd').textContent = 'Last update: ' + new Date().toLocaleTimeString() + ' (your device time). Updates every 5 seconds while this tab is open.';
  }
  function issFail(msg) { var e = $('isserr'); e.textContent = msg; e.hidden = !msg; }
  function issFetch() {
    if (iss.busy || document.visibilityState === 'hidden') return;
    iss.busy = true;
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    fetch(ISS_URL, ctl ? { signal: ctl.signal, cache: 'no-store' } : { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status); return r.json();
    }).then(function (j) {
      if (typeof j.latitude !== 'number' || typeof j.longitude !== 'number') throw new Error('bad data');
      iss.last = { lat: j.latitude, lon: j.longitude, alt: j.altitude, vel: j.velocity, visibility: j.visibility };
      iss.trail.push({ lat: j.latitude, lon: j.longitude }); if (iss.trail.length > 400) iss.trail.shift();
      issFail(''); renderIss();
    }).catch(function () {
      issFail('Could not reach the live ISS feed right now (the free service may be busy, or you may be offline). We will keep trying every few seconds.');
    }).then(function () { clearTimeout(to); iss.busy = false; });
  }
  function issSeedTrail() { // past ~50 minutes, one request, optional
    var now = Math.floor(Date.now() / 1000), ts = [], i;
    for (i = 10; i >= 1; i--) ts.push(now - i * 300);
    fetch('https://api.wheretheiss.at/v1/satellites/25544/positions?timestamps=' + ts.join(',') + '&units=kilometers').then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
      if (!Array.isArray(a)) return;
      var pre = a.filter(function (x) { return typeof x.latitude === 'number'; }).map(function (x) { return { lat: x.latitude, lon: x.longitude }; });
      iss.trail = pre.concat(iss.trail); renderMap();
    }).catch(function () { /* trail just starts from now */ });
  }
  function issStart() {
    issFetch(); issSeedTrail();
    iss.timer = setInterval(issFetch, 5000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') issFetch(); });
  }

  /* ---------- init ---------- */
  function init() {
    var sel = loadSel(), country = 'United States', idx = 0;
    if (sel && sel.country && citiesOf(sel.country).length) { country = sel.country; idx = +sel.city || 0; }
    fillCountries(country); fillCities(country, idx);
    $('country').addEventListener('change', function () { fillCities($('country').value, 0); setPlaceFromSelect(true); st.follow = true; });
    $('city').addEventListener('change', function () { st.follow = true; setPlaceFromSelect(true); });
    $('tslider').addEventListener('input', function () {
      var w = st.calc.win, n = st.sliderN, v = +this.value;
      st.viewJd = w.start + (w.end - w.start) * v / n; st.follow = false; renderView();
    });
    $('tnow').addEventListener('click', function () { st.follow = true; st.viewJd = st.nowJd; syncSlider(); renderView(); });
    $('geo').addEventListener('click', function () {
      var msg = $('geomsg');
      if (!navigator.geolocation) { msg.textContent = 'Your browser cannot share a location. Please choose a country and city instead.'; return; }
      msg.textContent = 'Asking your browser for permission…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var lat = Math.round(pos.coords.latitude * 100) / 100, lon = Math.round(pos.coords.longitude * 100) / 100;
        st.place = { name: 'Your location', lat: lat, lon: lon, tz: browserTz() }; st.geo = true; st.follow = true;
        saveSel({ geo: { lat: lat, lon: lon } });
        msg.textContent = 'Using your location. It stays on this device and is not sent anywhere.';
        recompute(); renderIss();
      }, function () { msg.textContent = 'Could not get your location (permission denied or unavailable). Please choose a country and city instead.'; }, { timeout: 10000, maximumAge: 600000 });
    });
    st.nowJd = julianDay(Date.now());
    if (sel && sel.geo && typeof sel.geo.lat === 'number' && typeof sel.geo.lon === 'number') {
      st.place = { name: 'Your location', lat: sel.geo.lat, lon: sel.geo.lon, tz: browserTz() }; st.geo = true; recompute();
    } else setPlaceFromSelect(false);
    mapBase(); renderMap(); issStart();
    setInterval(function () { st.nowJd = julianDay(Date.now()); recompute(); }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : this);
