// Decorative pixel skyline. Coordinates use a 400 by 176 canvas.
(() => {
  const context = document.querySelector("canvas").getContext("2d");
  let seed = 74,
    randomInt = (n) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const ink = "#24194d",
    deep = "#45318a",
    vio = "#7453ef",
    lit = "#9977ff",
    pale = "#c6b6ff",
    white = "#fffdf3",
    mint = "#64edbc",
    leaf = "#239781",
    night = "#26325b",
    gold = "#ffbf69";
  function fillRect(x, y, w, h, c) {
    context.fillStyle = c;
    context.fillRect(x, y, w, h);
  }
  function box(x, y, w, h, c, s = ink) {
    fillRect(x, y, w, h, s);
    fillRect(x + 1, y + 1, w - 2, h - 2, c);
  }
  function dot(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      let w = Math.round(Math.sqrt(r * r - i * i));
      fillRect(x - w, y + i, 2 * w + 1, 1, c);
    }
  }
  function star(x, y, k, c) {
    fillRect(x - k, y, k * 2 + 1, 1, c);
    fillRect(x, y - k, 1, k * 2 + 1, c);
    if (k > 2) fillRect(x - 1, y - 1, 3, 3, c);
  }
  function cloud(x, y, n) {
    for (let i = 0; i < n; i++)
      dot(x + randomInt(n * 3), y - randomInt(3), 2 + randomInt(5), "#ffffffb0");
    fillRect(x - 5, y + 1, n * 3 + 11, 8, "#f2efff");
  }

  // Clouds and distant buildings
  for (let [x, y, n] of [
    [26, 39, 8],
    [152, 20, 9],
    [318, 24, 13],
    [207, 51, 8],
    [374, 58, 7],
    [92, 117, 9],
    [12, 99, 9],
  ])
    cloud(x, y, n);
  for (let x = 0; x < 400; ) {
    let w = 7 + randomInt(14),
      h = 7 + randomInt(13) + Math.floor(30 * Math.pow(Math.abs(x - 111) / 290, 2));
    let y = 160 - h,
      c = x < 160 ? "#e4defc" : "#dad2ff";
    fillRect(x, y, w, h, c);
    fillRect(x + 2, y - 2, w - 5, 2, c);
    if (randomInt(2)) fillRect(x + 3, y - 7, 1, 7, c);
    for (let j = y + 3; j < 159; j += 5)
      for (let i = x + 2; i < x + w - 2; i += 4)
        fillRect(i, j, 2, 3, randomInt(3) ? "#eeeaff" : "#cfc3ff");
    x += w + 1;
  }
  for (let x = 0; x < 405; x += 3) {
    let y = 159 - randomInt(4);
    dot(x, y, randomInt(5) + 3, "#b3a3ef");
    dot(x, y + 3, 4, "#9985df");
  }
  fillRect(0, 161, 400, 15, "#ccc1ff");
  fillRect(0, 161, 400, 1, deep);
  fillRect(0, 163, 400, 1, white);
  fillRect(0, 171, 400, 1, deep);
  fillRect(0, 172, 400, 4, "#9782db");
  for (let i = 0; i < 60; i++)
    fillRect(
      randomInt(400),
      164 + randomInt(7),
      randomInt(10),
      1,
      randomInt(2) ? "#aa97ef" : "#ede8ff",
    );
  for (let i = 0; i < 400; i += 23) fillRect(i, 172, 1, 4, deep);
  function tree(x, y, r) {
    box(x - 2, y, 5, 163 - y, "#99647c");
    for (let i = 0; i < 16; i++) {
      let a = x + randomInt(r * 2) - r,
        d = y + randomInt(r * 2) - r;
      dot(a, d, r, ink);
      dot(a, d, r - 1, leaf);
      dot(a - 1, d - 2, r - 3, "#44cca2");
      for (let j = 0; j < 8; j++)
        fillRect(a + randomInt(r) - r + 1, d - randomInt(r) + 2, 2, 1, mint);
    }
  }
  tree(374, 121, 14);
  tree(214, 126, 10);
  tree(397, 130, 11);
  fillRect(219, 164, 143, 3, "#8975cc");

  // Shop walls, roof and sign
  box(229, 47, 113, 118, deep);
  box(229, 49, 103, 115, lit);
  fillRect(231, 52, 97, 109, pale);
  fillRect(233, 55, 94, 105, lit);
  for (let i = 0; i < 110; i++)
    fillRect(234 + randomInt(89), 56 + randomInt(102), 4, 1, randomInt(2) ? vio : pale);
  box(225, 43, 121, 8, vio);
  fillRect(226, 44, 107, 2, white);
  fillRect(226, 46, 107, 2, lit);
  fillRect(230, 51, 111, 3, deep);
  box(228, 39, 115, 5, lit);
  fillRect(229, 40, 102, 1, white);
  box(299, 31, 28, 9, pale);
  for (let i = 302; i < 324; i += 3) fillRect(i, 33, 1, 5, deep);
  fillRect(240, 29, 2, 10, ink);
  fillRect(236, 29, 10, 1, ink);
  fillRect(243, 26, 1, 9, ink);
  box(250, 53, 63, 24, deep);
  box(249, 52, 62, 23, ink);
  box(251, 54, 58, 19, deep, lit);
  let fonts = [
    "10000 10000 10000 10000 10000 10000 11111",
    "11110 10001 10001 11110 10000 10000 10000",
    "10001 10001 10001 10101 10101 10101 01010",
  ];
  fonts.forEach((f, i) =>
    f.split(" ").forEach((row, j) =>
      [...row].forEach((p, k) => {
        if (+p) fillRect(261 + i * 14 + k * 2, 57 + j * 2, 2, 2, mint);
      }),
    ),
  );
  star(256, 63, 2, white);
  star(303, 63, 2, white);
  box(236, 94, 52, 60, deep);
  box(238, 96, 48, 55, night);
  box(292, 94, 32, 70, deep);
  box(294, 97, 28, 66, vio);

  // Windows and warm lighting
  function glass(x, y, w, h) {
    box(x, y, w, h, gold);
    fillRect(x + 1, y + 1, w - 2, 9, "#e48462");
    fillRect(x + 1, y + 10, w - 2, 5, "#ffa35e");
    for (let i = 0; i < 17; i++) fillRect(x + w - 3 - i, y + 7 + i, 2, 3, "#ffda8e");
  }
  glass(239, 101, 46, 47);
  glass(296, 102, 24, 45);
  for (let x of [249, 273, 308]) {
    fillRect(x, 101, 1, 10, ink);
    fillRect(x - 2, 110, 5, 2, ink);
    fillRect(x - 4, 112, 9, 2, deep);
    dot(x, 115, 2, "#fff6a4");
  }
  fillRect(240, 140, 44, 7, "#b36960");
  fillRect(240, 138, 44, 3, ink);
  for (let i = 0; i < 6; i++) {
    let x = 241 + i * 3,
      h = 4 + randomInt(6);
    fillRect(x, 138 - h, 3, h, [deep, vio, white, leaf][randomInt(4)]);
  }
  for (let i = 0; i < 20; i++) dot(273 + randomInt(8), 129 + randomInt(6), 2, leaf);
  box(272, 133, 9, 6, "#ff9275");
  for (let x of [260, 262]) fillRect(x, 101, 2, 47, ink);
  box(234, 149, 56, 5, pale);
  fillRect(235, 150, 54, 1, white);
  box(298, 120, 20, 10, night);
  context.fillStyle = mint;
  context.font = "bold 7px monospace";
  context.fillText("OPEN", 300, 127);
  box(297, 149, 22, 10, lit);
  box(295, 136, 4, 4, white);
  box(290, 162, 36, 4, pale);
  for (let i = 0; i < 13; i++) {
    let x = 227 - Math.floor(i / 2);
    fillRect(x, 79 + i, 341 - x, 1, ink);
    fillRect(x + 2, 80 + i, 336 - x, 1, deep);
    for (let j = 0; j < 12; j++) {
      let a = 229 + j * 8 + Math.round((i * (j - 6)) / 12),
        d = 229 + (j + 1) * 8 + Math.round((i * (j - 5)) / 12);
      fillRect(a, 80 + i, d - a, 1, j % 2 ? (i < 3 ? pale : white) : i < 3 ? vio : lit);
    }
  }
  for (let j = 0; j < 12; j++) {
    let x = 222 + j * 9;
    fillRect(x, 93, 10, 5, ink);
    fillRect(x + 1, 98, 8, 2, ink);
    fillRect(x + 2, 100, 6, 1, ink);
    fillRect(x + 1, 93, 8, 4, j % 2 ? pale : vio);
    fillRect(x + 2, 97, 6, 2, j % 2 ? pale : vio);
  }
  fillRect(330, 93, 12, 8, ink);
  fillRect(331, 94, 10, 5, deep);

  // Sidewalk details
  function plant(x, y, h) {
    for (let i = 0; i < h; i++) {
      let a = x + randomInt(10) - 5,
        d = y - randomInt(h);
      dot(a, d, 3, ink);
      dot(a, d, 2, leaf);
      fillRect(a - 1, d - 2, 2, 2, mint);
    }
    box(x - 6, y, 13, 10, "#ec825f");
    box(x - 7, y, 15, 4, gold);
    fillRect(x - 4, y + 4, 2, 4, gold);
  }
  plant(233, 156, 17);
  plant(333, 156, 27);
  plant(348, 157, 12);
  box(250, 144, 18, 22, ink);
  box(248, 143, 17, 24, gold);
  box(250, 145, 13, 18, night);
  star(256, 151, 3, mint);
  fillRect(252, 157, 9, 1, white);
  fillRect(254, 159, 5, 1, white);
  for (let [x, y, k] of [
    [201, 74, 4],
    [221, 29, 3],
    [352, 62, 4],
    [362, 49, 2],
    [257, 22, 2],
    [364, 92, 2],
    [191, 89, 2],
    [38, 21, 2],
  ])
    star(x, y, k, vio);
  for (let [x, y] of [
    [200, 33],
    [207, 28],
    [374, 75],
  ]) {
    fillRect(x, y, 2, 1, deep);
    fillRect(x + 2, y + 1, 2, 1, deep);
    fillRect(x + 4, y, 2, 1, deep);
  }
})();
