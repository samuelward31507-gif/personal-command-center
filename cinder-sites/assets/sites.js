// Cinder Sites: the four example websites. All four businesses are made up.
// Each site is drawn once at design size (1280 desktop, 390 phone) and scaled into its frame.
(function () {
  var d = document;

  /* ---------- icons ---------- */
  var I = {
    call: '<path d="M6 3.5h3l1.5 4-2 1.2a8 8 0 0 0 3.8 3.8l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A13 13 0 0 1 4.5 5.1 1.5 1.5 0 0 1 6 3.5z"/>',
    order: '<path d="M4 6.5h12l-1.2 9.5H5.2zM7.5 6.5a2.5 2.5 0 0 1 5 0"/>',
    book: '<rect x="3.5" y="4.5" width="13" height="12" rx="2"/><path d="M3.5 8.5h13M7 3v3M13 3v3"/>',
    dir: '<path d="M10 17.5s5.5-5 5.5-9a5.5 5.5 0 0 0-11 0c0 4 5.5 9 5.5 9z"/><circle cx="10" cy="8.5" r="1.8"/>',
    clock: '<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5V10l2.5 1.5"/>',
    menu: '<path d="M4 6h12M4 10h12M4 14h12"/>',
    star: '<path d="m10 3.5 1.9 4 4.4.5-3.3 3 .9 4.3L10 13.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z"/>',
    arrow: '<path d="M5 10h10M11 6l4 4-4 4"/>',
    ig: '<rect x="4" y="4" width="12" height="12" rx="3.5"/><circle cx="10" cy="10" r="2.8"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 20 20" aria-hidden="true">' + I[k] + "</svg>"; }

  /* ---------- drawn imagery (no photos) ---------- */
  var ART = {
    lumbre: function () {
      // top-down: three tacos on a plate, lime, two salsas
      function taco(x, y, r, fill) {
        return '<g transform="translate(' + x + " " + y + ") rotate(" + r + ')">' +
          '<path d="M-70 0a70 70 0 0 1 140 0z" fill="#e8c27c"/><path d="M-62 0a62 62 0 0 1 124 0z" fill="#d9a85c"/>' +
          '<path d="M-56 -2a56 50 0 0 1 112 0z" fill="' + fill + '"/>' +
          '<circle cx="-30" cy="-16" r="6" fill="#3f7a4f"/><circle cx="-8" cy="-30" r="5" fill="#3f7a4f"/><circle cx="18" cy="-18" r="6" fill="#3f7a4f"/><circle cx="34" cy="-8" r="4" fill="#3f7a4f"/>' +
          '<rect x="-18" y="-14" width="9" height="9" rx="2" fill="#f6efe2"/><rect x="6" y="-34" width="8" height="8" rx="2" fill="#f6efe2"/><rect x="24" y="-26" width="8" height="8" rx="2" fill="#f0b13a"/></g>';
      }
      return '<svg viewBox="0 0 560 520" preserveAspectRatio="xMidYMid slice"><rect width="560" height="520" fill="#c63d22"/>' +
        '<g fill="#b33519"><circle cx="40" cy="60" r="90"/><circle cx="560" cy="470" r="130"/></g>' +
        '<circle cx="280" cy="270" r="200" fill="#f4ead7"/><circle cx="280" cy="270" r="182" fill="none" stroke="#e5d6bb" stroke-width="3"/>' +
        taco(230, 230, -18, "#a8431f") + taco(330, 300, 12, "#7b3a1d") + taco(240, 360, -4, "#b85a2a") +
        '<g transform="translate(430 150)"><circle r="44" fill="#f4ead7"/><circle r="34" fill="#8e1f12"/><circle cx="-8" cy="-6" r="4" fill="#e45a33"/><circle cx="10" cy="6" r="3" fill="#e45a33"/></g>' +
        '<g transform="translate(110 420)"><circle r="40" fill="#f4ead7"/><circle r="30" fill="#5f8b3c"/><circle cx="6" cy="-6" r="4" fill="#8fbf5a"/></g>' +
        '<g transform="translate(455 395)"><path d="M0 0 L48 0 A48 48 0 0 1 0 48 Z" fill="#7fae3e" transform="rotate(200)"/><path d="M0 0 L40 0 A40 40 0 0 1 0 40 Z" fill="#c9e08a" transform="rotate(200)"/></g>' +
        "</svg>";
    },
    chispa: function () {
      return '<svg viewBox="0 0 560 520" preserveAspectRatio="xMidYMid slice"><rect width="560" height="520" fill="#ff5a36"/>' +
        '<rect y="380" width="560" height="140" fill="#1a1a1a"/><path d="M0 446h560" stroke="#ffcf2e" stroke-width="6" stroke-dasharray="34 26"/>' +
        '<g fill="#fff8e7" opacity=".9"><circle cx="90" cy="90" r="6"/><circle cx="470" cy="70" r="5"/><circle cx="400" cy="140" r="4"/><circle cx="150" cy="170" r="4"/></g>' +
        '<g transform="translate(60 150)">' +
        '<rect x="0" y="40" width="380" height="190" rx="22" fill="#ffcf2e"/><path d="M380 90h50l34 52v88H380z" fill="#ffcf2e"/><path d="M392 100h34l26 40h-60z" fill="#1a1a1a"/>' +
        '<rect x="34" y="70" width="230" height="96" rx="8" fill="#1a1a1a"/>' +
        '<path d="M24 52h250l-16 26H40z" fill="#fff8e7"/><g fill="#ff5a36"><path d="M40 78h26l4-26H48z"/><path d="M92 78h26l2-26H96z"/><path d="M144 78h26l0-26h-24z"/><path d="M196 78h26l-2-26h-24z"/><path d="M248 78h10l16-26h-22z"/></g>' +
        '<rect x="56" y="110" width="40" height="56" rx="4" fill="#ff5a36"/><rect x="108" y="96" width="60" height="70" rx="4" fill="#fff8e7"/><rect x="180" y="120" width="70" height="46" rx="4" fill="#2e7d5b"/>' +
        '<text x="40" y="196" font-family="Archivo Black, sans-serif" font-size="34" fill="#1a1a1a">CHISPA</text>' +
        '<circle cx="96" cy="236" r="34" fill="#1a1a1a"/><circle cx="96" cy="236" r="13" fill="#d8d2c4"/><circle cx="400" cy="236" r="34" fill="#1a1a1a"/><circle cx="400" cy="236" r="13" fill="#d8d2c4"/>' +
        "</g></svg>";
    },
    hearth: function () {
      return '<svg viewBox="0 0 560 520" preserveAspectRatio="xMidYMid slice"><rect width="560" height="520" fill="#e9dcc6"/>' +
        '<rect x="0" y="330" width="560" height="190" fill="#8a5a3b"/><path d="M0 330h560" stroke="#6e452c" stroke-width="6"/>' +
        '<g transform="translate(200 300)"><ellipse rx="150" ry="98" fill="#9a5a2e"/><ellipse rx="138" ry="86" fill="#b4703a"/>' +
        '<path d="M-90 -30c40 -20 80 -20 120 4M-70 10c50 -22 100 -18 140 8M-40 46c30 -14 70 -12 100 4" stroke="#e7c48d" stroke-width="10" fill="none" stroke-linecap="round"/></g>' +
        '<g transform="translate(420 250) rotate(-24)"><rect x="-30" y="-150" width="60" height="300" rx="30" fill="#c98a4b"/><g stroke="#f0d3a0" stroke-width="7" stroke-linecap="round"><path d="M-12 -110l22 -16M-12 -50l22 -16M-12 10l22 -16M-12 70l22 -16"/></g></g>' +
        '<g transform="translate(110 430)"><path d="M-70 10c10-50 130-50 140 0c-30 18-110 18-140 0z" fill="#d79a52"/><path d="M-40 -10c20-26 60-26 80 0" stroke="#a7652d" stroke-width="5" fill="none"/></g>' +
        '<g transform="translate(410 440)"><circle r="46" fill="#f4ead8"/><circle r="34" fill="#6b4630"/><circle r="22" fill="#c08a5a"/></g>' +
        '<g fill="#fff" opacity=".55"><circle cx="300" cy="120" r="3"/><circle cx="330" cy="96" r="2"/><circle cx="270" cy="90" r="2.5"/></g>' +
        "</svg>";
    },
    lineup: function () {
      return '<svg viewBox="0 0 560 520" preserveAspectRatio="xMidYMid slice"><rect width="560" height="520" fill="#1a1f2a"/>' +
        '<g transform="translate(90 70)"><rect width="56" height="300" rx="28" fill="#f2eee6"/><clipPath id="lpc"><rect width="56" height="300" rx="28"/></clipPath><g clip-path="url(#lpc)" fill="#8a2f2f"><path d="M-20 0l120 -70v40l-120 70z"/><path d="M-20 80l120 -70v40l-120 70z"/><path d="M-20 160l120 -70v40l-120 70z"/><path d="M-20 240l120 -70v40l-120 70z"/><path d="M-20 320l120 -70v40l-120 70z"/></g><rect x="-6" y="-18" width="68" height="22" rx="6" fill="#c8a35a"/><rect x="-6" y="296" width="68" height="22" rx="6" fill="#c8a35a"/></g>' +
        '<g transform="translate(330 250)"><circle cx="0" cy="-40" r="92" fill="#2a3140"/><path d="M-92 -40a92 92 0 0 1 184 0c0 -30-30 -70-92 -70s-92 40-92 70z" fill="#0c0f15"/>' +
        '<g stroke="#3a4253" stroke-width="3"><path d="M-88 -16h176M-86 2h172M-80 20h160"/></g><path d="M-60 60c20 70 100 70 120 0l30 170H-90z" fill="#2a3140"/><path d="M-150 230c20-80 80-110 150-110s130 30 150 110z" fill="#c8a35a"/></g>' +
        '<g transform="translate(470 110) rotate(35)" fill="none" stroke="#c8a35a" stroke-width="7"><circle cx="-14" cy="40" r="13"/><circle cx="14" cy="40" r="13"/><path d="M-8 28 6 -40M8 28-6-40"/></g>' +
        "</svg>";
    }
  };

  // small square "photo" tiles, drawn
  var TILE = {
    lumbre: [
      '<rect width="200" height="200" fill="#2d5a48"/><circle cx="100" cy="110" r="64" fill="#f4ead7"/><circle cx="100" cy="110" r="46" fill="#a8431f"/><g fill="#3f7a4f"><circle cx="84" cy="100" r="6"/><circle cx="112" cy="94" r="5"/><circle cx="108" cy="124" r="6"/></g>',
      '<rect width="200" height="200" fill="#f0a830"/><rect x="70" y="40" width="60" height="130" rx="10" fill="#f4ead7"/><rect x="76" y="70" width="48" height="94" rx="6" fill="#c63d22"/><circle cx="100" cy="56" r="10" fill="#7fae3e"/>',
      '<rect width="200" height="200" fill="#22190f"/><path d="M40 150a60 60 0 0 1 120 0z" fill="#e8c27c"/><path d="M52 150a48 44 0 0 1 96 0z" fill="#7b3a1d"/><circle cx="160" cy="50" r="18" fill="#c63d22"/>',
      '<rect width="200" height="200" fill="#e5d6bb"/><g fill="#c63d22"><circle cx="60" cy="70" r="26"/><circle cx="140" cy="70" r="26"/></g><g fill="#2d5a48"><circle cx="60" cy="140" r="26"/><circle cx="140" cy="140" r="26"/></g>'
    ],
    chispa: [
      '<rect width="200" height="200" fill="#1a1a1a"/><path d="M30 140a70 70 0 0 1 140 0z" fill="#ffcf2e"/><path d="M42 140a58 52 0 0 1 116 0z" fill="#ff5a36"/><g fill="#2e7d5b"><circle cx="80" cy="112" r="7"/><circle cx="118" cy="104" r="6"/></g>',
      '<rect width="200" height="200" fill="#ffcf2e"/><g fill="#1a1a1a"><rect x="40" y="70" width="14" height="90" rx="4" transform="rotate(-12 47 115)"/><rect x="70" y="60" width="14" height="100" rx="4"/><rect x="100" y="66" width="14" height="94" rx="4" transform="rotate(10 107 113)"/><rect x="128" y="72" width="14" height="88" rx="4" transform="rotate(18 135 116)"/></g><rect x="30" y="140" width="140" height="40" rx="8" fill="#ff5a36"/>',
      '<rect width="200" height="200" fill="#ff5a36"/><rect x="50" y="50" width="100" height="100" rx="50" fill="#fff8e7"/><circle cx="100" cy="100" r="34" fill="#e7ddc9"/>',
      '<rect width="200" height="200" fill="#2e7d5b"/><rect x="30" y="30" width="140" height="140" rx="16" fill="#1a1a1a"/><text x="100" y="112" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="30" fill="#ffcf2e">TACO</text><text x="100" y="140" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="16" fill="#ff5a36">TUESDAY</text>'
    ],
    hearth: [
      '<rect width="200" height="200" fill="#b4703a"/><path d="M30 130c20-70 120-70 140 0c-40 22-100 22-140 0z" fill="#e7b16d"/><path d="M60 108c20-30 60-30 80 0" stroke="#9a5a2e" stroke-width="6" fill="none"/>',
      '<rect width="200" height="200" fill="#e9dcc6"/><circle cx="100" cy="100" r="60" fill="#c98a4b"/><circle cx="100" cy="100" r="40" fill="#e7b16d"/><circle cx="100" cy="100" r="16" fill="#8a5a3b"/>',
      '<rect width="200" height="200" fill="#7f8f6c"/><rect x="62" y="56" width="76" height="96" rx="8" fill="#f7f1e7"/><path d="M62 70h76" stroke="#d8c8ac" stroke-width="5"/><circle cx="100" cy="110" r="18" fill="#6b4630"/>',
      '<rect width="200" height="200" fill="#e7d3b4"/><g transform="translate(100 100) rotate(-30)"><rect x="-22" y="-80" width="44" height="160" rx="22" fill="#c98a4b"/></g><g transform="translate(130 110) rotate(-30)"><rect x="-16" y="-60" width="32" height="120" rx="16" fill="#9a5a2e"/></g>'
    ],
    lineup: [
      '<rect width="200" height="200" fill="#2a3140"/><circle cx="100" cy="90" r="46" fill="#0c0f15"/><path d="M40 200c10-50 40-70 60-70s50 20 60 70z" fill="#c8a35a"/>',
      '<rect width="200" height="200" fill="#c8a35a"/><g fill="none" stroke="#11151d" stroke-width="8"><circle cx="80" cy="140" r="18"/><circle cx="120" cy="140" r="18"/><path d="M88 124 120 40M112 124 80 40"/></g>',
      '<rect width="200" height="200" fill="#f2eee6"/><rect x="40" y="40" width="120" height="120" rx="60" fill="#11151d"/><g stroke="#f2eee6" stroke-width="4"><path d="M56 90h88M60 104h80M66 118h68"/></g>',
      '<rect width="200" height="200" fill="#8a2f2f"/><rect x="30" y="110" width="140" height="30" rx="6" fill="#11151d"/><rect x="60" y="50" width="80" height="64" rx="10" fill="#11151d"/><rect x="92" y="140" width="16" height="40" fill="#c8a35a"/>'
    ]
  };

  /* ---------- the four businesses ---------- */
  var S = {
    lumbre: {
      name: "Lumbre", full: "Lumbre Taquería", kind: "Taco restaurant", url: "lumbretacos.com",
      logo: '<span class="ms-lg"><i></i>LUMBRE</span>',
      nav: ["Menu", "Order", "Catering", "Visit"], cta: "Order pickup",
      kick: "Taquería · Northside", h: "Tacos al pastor, off the trompo.",
      sub: "Corn tortillas pressed all day. Order ahead for pickup, or sit down with us.",
      status: "Open now · until 10 PM",
      acts: [["call", "Call"], ["order", "Order"], ["dir", "Directions"]],
      info: [["clock", "Hours", "Tue–Sun, 11 AM–10 PM"], ["dir", "Visit", "2214 Alder St"], ["call", "Call", "(303) 555-0172"]],
      lt: "Menu", tabs: ["Tacos", "Platos", "Bebidas"],
      rows: [["Al pastor", "Pork, pineapple, onion, cilantro", "Most ordered"], ["Carne asada", "Grilled steak, salsa roja"], ["Pollo asado", "Charred chicken, avocado salsa"], ["Hongos", "Mushrooms, epazote, queso fresco", "Veg"], ["Birria", "Braised beef, consomé for dipping", "Weekends"], ["Pescado", "Beer-battered fish, cabbage, chipotle crema"]],
      feat: "order"
    },
    chispa: {
      name: "Chispa", full: "Chispa", kind: "Food truck", url: "chispatruck.com",
      logo: '<span class="ms-lg">CHISPA<i>!</i></span>',
      nav: ["Today", "Menu", "Schedule", "Book the truck"], cta: "Order ahead",
      kick: "Korean–Mexican food truck", h: "Korean–Mexican, on four wheels.",
      sub: "Bulgogi tacos, kimchi quesadillas and sesame fries. Here's where we are today.",
      status: "Today: Larimer & 21st · 11–3",
      acts: [["dir", "Today's spot"], ["order", "Order"], ["call", "Call"]],
      info: [["dir", "Today", "Larimer & 21st"], ["clock", "Serving", "11 AM–3 PM"], ["ig", "Updates", "@chispatruck"]],
      lt: "Menu", tabs: ["Tacos", "Burritos", "Sides"],
      rows: [["Bulgogi tacos", "Soy-garlic beef, kimchi slaw, sesame", "Most ordered"], ["Spicy pork tacos", "Gochujang pork, pickled onion"], ["Kimchi quesadilla", "Kimchi, cheddar, scallion", "Veg"], ["Gochujang chicken burrito", "Rice, beans, crispy chicken"], ["Sesame fries", "Furikake, gochu mayo"], ["Horchata", "Cinnamon rice milk, cold"]],
      feat: "truck"
    },
    hearth: {
      name: "Hearth & Crumb", full: "Hearth & Crumb", kind: "Bakery and café", url: "hearthandcrumb.com",
      logo: '<span class="ms-lg">Hearth <em>&amp;</em> Crumb</span>',
      nav: ["Bakery", "Café", "Catering", "Visit"], cta: "Order catering",
      kick: "Bakery & café", h: "Bread worth getting up for.",
      sub: "Sourdough, croissants and cardamom buns, out of the oven from 6 every morning.",
      status: "Open now · until 2 PM",
      acts: [["order", "Order"], ["call", "Call"], ["dir", "Directions"]],
      info: [["clock", "Hours", "Wed–Sun, 6:30 AM–2 PM"], ["dir", "Visit", "88 Linden Ave"], ["call", "Call", "(720) 555-0139"]],
      lt: "Today's bake", tabs: ["Bread", "Pastry", "Coffee"],
      rows: [["Country sourdough", "Three-day ferment, dark crust", "Out at 7"], ["Butter croissant", "Laminated by hand", "Goes by 10"], ["Cardamom bun", "Swedish-style knot, pearl sugar"], ["Seeded rye", "Sunflower, flax, caraway"], ["Morning bun", "Orange zest, cinnamon sugar"], ["Oat latte", "Double shot, house oat milk"]],
      feat: "catering"
    },
    lineup: {
      name: "Line Up", full: "Line Up Barber Co.", kind: "Barbershop", url: "lineupbarber.co",
      logo: '<span class="ms-lg">Line Up<small>Barber Co.</small></span>',
      nav: ["Services", "Barbers", "Book", "Visit"], cta: "Book a chair",
      kick: "Barber Co. · Est. on 9th St", h: "Sharp fades. No waiting around.",
      sub: "Book your chair in under a minute. Walk-ins when there's room.",
      status: "Open today · 9 AM–7 PM",
      acts: [["book", "Book"], ["call", "Call"], ["dir", "Directions"]],
      info: [["clock", "Hours", "Mon–Sat, 9 AM–7 PM"], ["dir", "Visit", "410 9th St"], ["call", "Call", "(303) 555-0188"]],
      lt: "Services", tabs: ["Cuts", "Beard", "Kids"],
      rows: [["Skin fade", "45 min", "Most booked"], ["Classic cut", "40 min"], ["Cut and beard", "60 min"], ["Beard trim and line up", "20 min"], ["Hot towel shave", "40 min"], ["Kids cut, 12 and under", "30 min"]],
      feat: "booking"
    }
  };

  /* ---------- the one feature each business needs ---------- */
  function feature(k) {
    var s = S[k];
    if (s.feat === "order") return '<div class="ms-feat ms-order" data-s="feat"><div class="ms-ft"><span class="ms-k">Order pickup</span><h3>Ready in about 20 minutes.</h3><p>Pick your tacos, choose a time, pay when you get here.</p></div>' +
      '<div class="ms-op"><div class="ms-or"><b>3 × Al pastor</b><span>Extra salsa verde</span></div><div class="ms-or"><b>2 × Hongos</b><span>No onion</span></div><div class="ms-or"><b>Horchata</b><span>Large</span></div>' +
      '<div class="ms-pick"><span>Pickup</span><i>6:30</i><i class="on">6:45</i><i>7:00</i></div><span class="ms-btn p">Place order</span></div></div>';
    if (s.feat === "truck") {
      var wk = [["Mon", "Off the road"], ["Tue", "Union Station · 11–2"], ["Wed", "Larimer & 21st · 11–3", 1], ["Thu", "Tech Park · 11–2"], ["Fri", "Brewery row · 5–9"], ["Sat", "Farmers market · 9–1"], ["Sun", "Private events"]];
      return '<div class="ms-feat ms-truck" data-s="feat"><div class="ms-map"><svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#f1ead7"/><g stroke="#fff" fill="none"><path d="M-10 170C90 150 170 190 250 160S380 120 420 130" stroke-width="16"/><path d="M130 -10 160 250" stroke-width="12"/><path d="M300 -10 280 250" stroke-width="10"/><path d="M-10 60 410 80" stroke-width="9"/></g><rect x="180" y="96" width="80" height="44" rx="5" fill="#e4dcc6"/><rect x="20" y="90" width="90" height="50" rx="5" fill="#dfe6cf"/></svg>' +
        '<span class="ms-pin">' + ic("dir") + '</span><span class="ms-here"><b>Here today</b>Larimer & 21st · until 3 PM</span></div>' +
        '<div class="ms-wk"><span class="ms-k">This week</span>' + wk.map(function (r) { return '<div class="ms-wr' + (r[2] ? " on" : "") + '"><b>' + r[0] + "</b><span>" + r[1] + "</span>" + (r[2] ? "<em>Today</em>" : "") + "</div>"; }).join("") + "</div></div>";
    }
    if (s.feat === "catering") return '<div class="ms-feat ms-cater" data-s="feat"><div class="ms-ft"><span class="ms-k">Catering &amp; cakes</span><h3>Pastry boxes for the office, cakes for the party.</h3><p>Tell us the date and how many. We confirm within a day. Two days\' notice, please.</p></div>' +
      '<div class="ms-form"><div class="ms-fl"><span>Date</span><b>Sat, Dec 19</b></div><div class="ms-fl"><span>How many people</span><b>20–30</b></div><div class="ms-fl"><span>What you need</span><b><i class="on">Pastry box</i><i>Bread</i><i>Cake</i></b></div><div class="ms-fl"><span>Pickup or delivery</span><b><i class="on">Pickup</i><i>Delivery</i></b></div><span class="ms-btn p">Send request</span></div></div>';
    // booking
    return '<div class="ms-feat ms-book" data-s="feat"><div class="ms-ft"><span class="ms-k">Book a chair</span><h3>Pick a barber, pick a time.</h3><p>Reminder by text the day before. Running late? Reply and we\'ll hold it.</p></div>' +
      '<div class="ms-bk"><div class="ms-brb"><span class="on"><i>D</i>Dre</span><span><i>M</i>Marco</span><span><i>T</i>Tee</span></div>' +
      '<div class="ms-days"><span>Wed<b>16</b></span><span class="on">Thu<b>17</b></span><span>Fri<b>18</b></span><span>Sat<b>19</b></span></div>' +
      '<div class="ms-slots"><i class="x">9:00</i><i>10:15</i><i class="x">11:30</i><i>1:00</i><i>3:45</i><i class="on">5:30</i></div><span class="ms-btn p">Book Thu, 5:30 PM</span></div></div>';
  }

  function siteHTML(k, mode) {
    var s = S[k];
    var tabs = '<span class="ms-tabs">' + s.tabs.map(function (t, i) { return "<i" + (i ? "" : ' class="on"') + ">" + t + "</i>"; }).join("") + "</span>";
    var rows = s.rows.map(function (r) { return '<div class="ms-row"><span><b>' + r[0] + "</b><em>" + r[1] + "</em></span>" + (r[2] ? '<span class="ms-tag">' + r[2] + "</span>" : "") + "</div>"; }).join("");
    var acts = s.acts.map(function (a, i) { return '<span class="ms-act' + (i === 0 ? " p" : "") + '" data-a="' + a[0] + '">' + ic(a[0]) + a[1] + "</span>"; }).join("");
    var tiles = TILE[k].map(function (t) { return '<span class="ms-tile"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">' + t + "</svg></span>"; }).join("");
    var info = s.info.map(function (r) { return '<div class="ms-inf">' + ic(r[0]) + "<span><em>" + r[1] + "</em><b>" + r[2] + "</b></span></div>"; }).join("");
    return '<div class="ms ms-' + mode + " b-" + k + '">' +
      '<div class="ms-nav">' + s.logo + '<span class="ms-links">' + s.nav.map(function (n) { return "<i>" + n + "</i>"; }).join("") + "</span>" +
      '<span class="ms-btn p ms-cta">' + s.cta + '</span><span class="ms-burg">' + ic("menu") + "</span></div>" +
      '<div class="ms-body"><div class="ms-hero" data-s="hero"><div class="ms-ht"><span class="ms-k">' + s.kick + '</span><h2 class="ms-h" data-s="h">' + s.h + '</h2><p class="ms-sub">' + s.sub + "</p>" +
      '<span class="ms-open" data-s="open"><i></i>' + s.status + '</span><div class="ms-acts" data-s="acts">' + acts + "</div></div>" +
      '<div class="ms-art" data-s="art">' + ART[k]() + "</div></div>" +
      '<div class="ms-info">' + info + "</div>" +
      '<div class="ms-menu" data-s="menu"><div class="ms-mh"><h3>' + s.lt + "</h3>" + tabs + '</div><div class="ms-rows">' + rows + "</div></div>" +
      feature(k) +
      '<div class="ms-photos" data-s="photos">' + tiles + "</div>" +
      '<div class="ms-foot">' + s.logo + "<span>" + s.info[1][2] + " · " + s.info[2][2] + "</span><span class=\"ms-k\">Example site · made-up business</span></div>" +
      "</div></div>";
  }

  /* ---------- frames ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var frames = [];

  function build(el) {
    var k = el.getAttribute("data-site"), phone = el.classList.contains("cs-phone"), s = S[k];
    var W = phone ? 390 : 1280;
    var inner = '<div class="cs-scr"><div class="cs-sc" style="width:' + W + 'px">' + siteHTML(k, phone ? "m" : "d") + "</div></div>";
    if (phone) el.innerHTML = '<div class="cs-bz"><span class="cs-isl"></span>' + inner + "</div>";
    else el.innerHTML = '<div class="cs-chr"><span class="cs-dots"><i></i><i></i><i></i></span><span class="cs-url"><svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>' + s.url + '</span><span class="cs-ex">Example</span></div>' + inner;
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "Example website for " + s.full + ", a made-up " + s.kind.toLowerCase() + ", shown on a " + (phone ? "phone" : "laptop"));
    var f = { el: el, scr: el.querySelector(".cs-scr"), sc: el.querySelector(".cs-sc"), ms: el.querySelector(".ms-body"), nav: el.querySelector(".ms-nav"), W: W, at: el.getAttribute("data-at"), scroll: el.hasAttribute("data-scroll") };
    frames.push(f);
    return f;
  }

  function fit(f) {
    var w = f.scr.clientWidth, h = f.scr.clientHeight;
    if (!w) return;
    var k = w / f.W;
    f.sc.style.transform = "scale(" + k + ")";
    var view = h / k - f.nav.offsetHeight, full = f.ms.offsetHeight;
    var start = 0;
    if (f.at) { var t = f.ms.querySelector('[data-s="' + f.at + '"]'); if (t) start = Math.max(0, Math.min(t.offsetTop - f.nav.offsetHeight - 16, full - view)); }
    f.ms.style.setProperty("--y0", -start + "px");
    if (f.scroll && !reduce) {
      var dist = Math.max(0, Math.min(full - view, (full - view) * 0.72));
      f.ms.style.setProperty("--y1", -(start + dist) + "px");
      f.el.classList.add("cs-auto");
    }
  }

  d.querySelectorAll(".cs-desk,.cs-phone").forEach(build);
  window.CinderSites = { frames: frames, fit: fit, build: build, data: S };

  function fitAll() { frames.forEach(fit); }
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var f = frames.filter(function (x) { return x.scr === e.target; })[0]; if (f) fit(f); }); });
    frames.forEach(function (f) { ro.observe(f.scr); });
  } else { window.addEventListener("resize", fitAll); }
  fitAll();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitAll);

  // Run the slow scroll only while a frame is on screen
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("cs-run", e.isIntersecting); }); }, { threshold: 0.15 });
    frames.forEach(function (f) { if (f.scroll) io.observe(f.el); });
  } else frames.forEach(function (f) { f.el.classList.add("cs-run"); });
})();
