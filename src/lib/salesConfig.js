export const countyIds = {
  "ΕΒΡΟΣ": [454, 451, 134],
  "ΡΟΔΟΠΗΣ": [452, 451, 134],
  "ΞΑΝΘΗΣ": [452, 451, 134],
  "ΚΑΒΑΛΑΣ": [467, 451, 453, 575, 162],
  "ΔΡΑΜΑΣ": [477, 451, 134],
  "ΣΕΡΡΩΝ": [453, 451, 470, 134],
  "ΚΙΛΚΙΣ": [470],
  "ΠΕΛΛΑΣ": [447, 403, 163],
  "ΘΕΣ/ΝΙΚΗΣ": [264, 401, 402, 403, 438, 439, 445, 446, 464, 466, 469, 470, 476, 480, 565, 566, 575, 156, 159, 162, 164, 165],
  "ΗΜΑΘΙΑΣ": [441, 401, 159],
  "ΧΑΛΚΙΔΙΚΗΣ": [403, 438, 439, 443, 445, 466, 469, 565, 162, 164, 165],
  "ΠΙΕΡΙΑΣ": [404, 412, 264, 159],
  "ΚΟΖΑΝΗΣ": [574, 567, 464, 163],
  "ΚΑΣΤΟΡΙΑΣ": [567, 264, 163],
  "ΦΛΩΡΙΝΑΣ": [567, 464, 163],
  "ΓΡΕΒΕΝΩΝ": [447, 264],
  "ΛΑΡΙΣΗΣ": [408, 412, 414, 167],
  "ΜΑΓΝΗΣΙΑΣ": [411, 431, 414, 167],
  "ΤΡΙΚΑΛΩΝ": [564, 414, 103],
  "ΚΑΡΔΙΤΣΑΣ": [412, 414, 103],
};

// Default seller codes: id → counties (seeded from the map config above)
export const DEFAULT_SELLERS = (() => {
  const map = {};
  Object.entries(countyIds).forEach(([county, ids]) => {
    ids.forEach((id) => {
      if (!map[id]) map[id] = [];
      if (!map[id].includes(county)) map[id].push(county);
    });
  });
  return map;
})();

export function invertSellers(sellers) {
  const out = {};
  Object.entries(sellers).forEach(([id, counties]) => {
    (counties || []).forEach((county) => {
      if (!out[county]) out[county] = [];
      out[county].push(Number(id));
    });
  });
  return out;
}

export const TRAD = [103, 134, 156, 159, 162, 163, 164, 165, 167];
export const FRAG = [264, 401, 402, 403, 404, 408, 411, 412, 414, 431, 438, 439, 441, 445, 446, 447, 451, 452, 453, 454, 464, 466, 467, 469, 470, 476, 477, 480, 565, 566, 567, 574, 575];

export const ALL_IDS = [...new Set([...TRAD, ...FRAG])].sort((a, b) => a - b);

export const hexLayout = [
  { n: "ΦΛΩΡΙΝΑΣ", col: 0, row: 0, r: "mac" },
  { n: "ΚΙΛΚΙΣ", col: 1, row: 0, r: "mac" },
  { n: "ΣΕΡΡΩΝ", col: 2, row: 0, r: "mac" },
  { n: "ΔΡΑΜΑΣ", col: 3, row: 0, r: "mac" },
  { n: "ΞΑΝΘΗΣ", col: 4, row: 0, r: "thrace" },
  { n: "ΡΟΔΟΠΗΣ", col: 5, row: 0, r: "thrace" },
  { n: "ΕΒΡΟΣ", col: 6, row: 0, r: "thrace" },
  { n: "ΚΑΣΤΟΡΙΑΣ", col: 0, row: 1, r: "mac" },
  { n: "ΠΕΛΛΑΣ", col: 1, row: 1, r: "mac" },
  { n: "ΗΜΑΘΙΑΣ", col: 2, row: 1, r: "mac" },
  { n: "ΚΑΒΑΛΑΣ", col: 3, row: 1, r: "mac" },
  { n: "ΚΟΖΑΝΗΣ", col: 0, row: 2, r: "mac" },
  { n: "ΠΙΕΡΙΑΣ", col: 1, row: 2, r: "mac" },
  { n: "ΘΕΣ/ΝΙΚΗΣ", col: 2, row: 2, r: "mac" },
  { n: "ΧΑΛΚΙΔΙΚΗΣ", col: 3, row: 2, r: "mac" },
  { n: "ΓΡΕΒΕΝΩΝ", col: 0, row: 3, r: "mac" },
  { n: "ΤΡΙΚΑΛΩΝ", col: 1, row: 3, r: "thess" },
  { n: "ΛΑΡΙΣΗΣ", col: 2, row: 3, r: "thess" },
  { n: "ΚΑΡΔΙΤΣΑΣ", col: 1, row: 4, r: "thess" },
  { n: "ΜΑΓΝΗΣΙΑΣ", col: 2, row: 4, r: "thess" },
];

export function getTarget(id) {
  return id < 200 ? 16 : 22;
}

export function isComplete(id, visits) {
  return visits >= getTarget(id);
}

export function getCoverage(name, data, ids = countyIds[name] || []) {
  let covered = 0;
  ids.forEach(id => {
    if ((data[id] || 0) >= getTarget(id)) covered++;
  });
  return {
    covered,
    total: ids.length,
    pct: ids.length ? Math.round((covered / ids.length) * 100) : 0,
  };
}