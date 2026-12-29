// Walk Armenia — Unique Restaurant Engine (Makes EVERY restaurant, café & bar in Yerevan 100% unique in 3D architecture, lighting, decor, signage, artwork & menu!)
(() => {
  "use strict";

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function makeRng(seed) {
    let s = seed || 1;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // 12 Rich Real-Yerevan Restaurant Archetypes — every real named restaurant maps to its authentic vibe + unique seeded touches!
  const THEMES = {
    armenian_tavern: {
      badge: "AUTHENTIC ARMENIAN TAVERN", hy: "Հայկական Պանդոկ",
      walls: [0xc9967a, 0xd4a688, 0xb87e64, 0xdcc0a3],
      floors: [0x6e472d, 0x5c3822, 0x7d5336],
      accents: [0x8f2222, 0xa83822, 0x7a2b1f],
      lightHex: 0xffb366, amb: 0.52,
      signBg: "#261410", signFg: "#f5c278",
      centerpiece: "tonir_mangal", tableProp: "karas_candle",
      welcome: "Warm apricot-wood khorovats, tonir lavash & traditional Armenian hospitality!",
      menu: [
        ["Apricot-Wood Khorovats", "Ծիրանի փայտի խորոված", "Tsirani payti khorovats", 4800, 65, "eat", "act_khorovats.jpg"],
        ["Hand-Rolled Grape-Leaf Tolma", "Թփով տոլմա", "Tpov tolma", 3400, 48, "eat"],
        ["Sevan Grilled Ishkhan Trout", "Սևանի իշխան", "Sevani ishkhan", 5600, 62, "eat"],
        ["Tonir Lavash, Herbs & Lori Cheese", "Թոնրի լավաշ և պանիր", "Tonri lavash ev panir", 1600, 28, "eat"],
        ["House Pomegranate Wine", "Նռան գինի", "Nran gini", 2200, 12, null, null, 0.22]
      ]
    },
    pizzeria_trattoria: {
      badge: "WOOD-FIRED ITALIAN TRATTORIA", hy: "Իտալական Պիցցերիա",
      walls: [0xe6c8a2, 0xdec099, 0xd89f78, 0xeed9bd],
      floors: [0x8f745c, 0x755d4a, 0xa68c72],
      accents: [0x9e2a22, 0x2e6638, 0xc44b2b],
      lightHex: 0xffcc88, amb: 0.58,
      signBg: "#2b1610", signFg: "#ffd18c",
      centerpiece: "pizza_oven", tableProp: "wine_carafe",
      welcome: "Wood-fired stone-oven pizza, fresh mozzarella & Italian olive oil!",
      menu: [
        ["Wood-Fired Margherita di Bufala", "Պիցցա Մարգարիտա", "Pitsa Margarita", 3600, 55, "eat"],
        ["Truffle Burrata & Mushroom Pizza", "Տրյուֆելով պիցցա", "Tryufelov pitsa", 4900, 64, "eat"],
        ["Handmade Tagliatelle Ragù", "Տալյատելե ռագու", "Talyatele ragu", 4200, 56, "eat"],
        ["Classic Espresso Tiramisu", "Տիրամիսու", "Tiramisu", 2400, 32, "eat"],
        ["Tuscan Chianti Classico", "Կիանտի կարմիր գինի", "Kianti karmir gini", 2900, 10, null, null, 0.24]
      ]
    },
    asian_izakaya: {
      badge: "JAPANESE IZAKAYA & SUSHI BAR", hy: "Ճապոնական Իզակայա",
      walls: [0x2a2426, 0x332826, 0x24292e, 0x3d2624],
      floors: [0x3b2a20, 0x29211d, 0x473326],
      accents: [0xc4242b, 0xd9483b, 0xb88635],
      lightHex: 0xff9b66, amb: 0.44,
      signBg: "#170e10", signFg: "#ff7a6b",
      centerpiece: "izakaya_lanterns", tableProp: "soy_vase",
      welcome: "Glowing crimson lanterns, hand-rolled sushi & steaming tonkotsu ramen!",
      menu: [
        ["Chef's Salmon & Tuna Nigiri Set", "Սուշի նիգիրի սեթ", "Sushi nigiri set", 5400, 54, "eat"],
        ["Rich 12-Hour Tonkotsu Ramen", "Տոնկոցու ռամեն", "Tonkotsu ramen", 4100, 62, "eat"],
        ["Crispy Dragon Tempura Roll", "Դրագոն ռոլ", "Dragon rol", 4600, 50, "eat"],
        ["Pan-Seared Chicken Gyoza", "Գյոզա", "Gyoza", 2600, 34, "eat"],
        ["Warm Junmai Sake Carafe", "Տաք սակե", "Tak sake", 2800, 10, null, null, 0.26]
      ]
    },
    wine_bistro: {
      badge: "ARMENIAN WINE HOUSE & BISTRO", hy: "Գինու Տուն և Բիստրո",
      walls: [0x593438, 0x6b3e3a, 0x4a2f35, 0x734b42],
      floors: [0x422a1e, 0x36231a, 0x523626],
      accents: [0x8c1d30, 0xc79248, 0x5c1928],
      lightHex: 0xffb878, amb: 0.45,
      signBg: "#1c0e12", signFg: "#f4c07a",
      centerpiece: "wine_cellar", tableProp: "wine_carafe",
      welcome: "6,100 years of Armenian winemaking — reserve Areni bottles & artisanal tapas!",
      menu: [
        ["Vayots Dzor Reserve Areni Noir", "Արենի Ռեզերվ գինի", "Areni Rezerv gini", 3200, 12, null, null, 0.24],
        ["Armenian Artisanal Cheese & Fig Board", "Պանրի և թզի ափսե", "Panri ev tzi apse", 4400, 46, "eat"],
        ["Slow-Braised Duck Confit & Apricot", "Բադի կոնֆի ծիրանով", "Badi konfi tsiranov", 6200, 64, "eat"],
        ["Voskehat Crisp Mountain White", "Ոսկեհատ սպիտակ գինի", "Voskehat spitak gini", 2800, 10, null, null, 0.20],
        ["Roasted Eggplant & Walnut Tapas", "Սմբուկով նախուտեստ", "Smbukov nakhutest", 2600, 34, "eat"]
      ]
    },
    georgian_hearth: {
      badge: "CAUCASUS & GEORGIAN HEARTH", hy: "Կովկասյան Խոհանոց",
      walls: [0xd6ae7c, 0xc7996b, 0xba885e, 0xe0be94],
      floors: [0x5e3d28, 0x4d311f, 0x6e4931],
      accents: [0x8c2329, 0x2e5945, 0xb8762c],
      lightHex: 0xffc478, amb: 0.54,
      signBg: "#24160e", signFg: "#f7c777",
      centerpiece: "tonir_mangal", tableProp: "karas_candle",
      welcome: "Piping-hot Adjarian khachapuri, juicy khinkali & Caucasus hospitality!",
      menu: [
        ["Adjarian Boat Khachapuri & Egg", "Աջարական խաչապուրի", "Ajarakan khachapuri", 3200, 58, "eat"],
        ["Juicy Spiced Beef Khinkali (6 pcs)", "Խինկալի", "Khinkali", 2900, 52, "eat"],
        ["Garlic Cream Chkmeruli Chicken", "Չկմերուլի հավ", "Chkmeruli hav", 4500, 60, "eat"],
        ["Walnut Pkhali & Shotis Puri", "Փխալի և տաք հաց", "Pkhali ev tak hats", 2400, 34, "eat"],
        ["Kakheti Dry Saperavi Wine", "Սապերավի գինի", "Saperavi gini", 2600, 10, null, null, 0.24]
      ]
    },
    steakhouse_grill: {
      badge: "SMOKEHOUSE & PRIME STEAK GRILL", hy: "Սթեյքհաուս և Գրիլ",
      walls: [0x382824, 0x2c2426, 0x452d26, 0x25262b],
      floors: [0x33241c, 0x261d19, 0x3f2d23],
      accents: [0xd94826, 0xe59c3c, 0x9e241b],
      lightHex: 0xffa65c, amb: 0.44,
      signBg: "#141010", signFg: "#ff9a4a",
      centerpiece: "steak_neon", tableProp: "brass_lantern",
      welcome: "Open-flame dry-aged steaks, hickory-smoked ribs & bold Yerevan energy!",
      menu: [
        ["Dry-Aged Prime Ribeye Steak", "Ռիբայ սթեյք", "Ribay steyk", 8900, 75, "eat"],
        ["12-Hour Smoked Beef Short Ribs", "Ապխտած կողիկներ", "Apkhtats koghikner", 6800, 68, "eat"],
        ["Double Wagyu Smash Burger", "Վագյու բուրգեր", "Vagyu burger", 4400, 56, "eat"],
        ["Charred Corn & Chimichurri Fries", "Խորոված եգիպտացորեն", "Khorovats egiptatsoren", 2100, 28, "eat"],
        ["Ararat 10-Year Akhtamar Cognac", "Արարատ կոնյակ 10տ", "Ararat konyak", 3800, 12, null, null, 0.32]
      ]
    },
    craft_brewery: {
      badge: "YEREVAN CRAFT BREWERY & PUB", hy: "Գարեջրատուն և Փաբ",
      walls: [0x523928, 0x443227, 0x3b352c, 0x5c3e2c],
      floors: [0x472e1e, 0x382518, 0x523826],
      accents: [0xc97b28, 0x2a543c, 0x8f341e],
      lightHex: 0xffbd6b, amb: 0.48,
      signBg: "#1b140d", signFg: "#f2b857",
      centerpiece: "copper_brewery", tableProp: "brass_lantern",
      welcome: "Freshly brewed Armenian craft ales straight from gleaming copper tanks!",
      menu: [
        ["Yerevan Apricot Unfiltered IPA", "Ծիրանի արհեստական գարեջուր", "Tsirani garejur", 1600, 8, null, null, 0.18],
        ["Crispy Bavarian Roasted Knuckle", "Խրթխրթան խոզի բուդ", "Khrtkhrtan khozi bud", 6400, 70, "eat"],
        ["Smoked Armenian Basturma Platter", "Բաստուրմա և սուջուխ", "Basturma ev sujukh", 3900, 44, "eat"],
        ["Golden Weissbier Draft (0.5L)", "Ցորենի գարեջուր", "Tsoreni garejur", 1400, 6, null, null, 0.16],
        ["Beer-Battered Garlic Pretzels", "Տաք պրետցել", "Tak pretsel", 1800, 28, "eat"]
      ]
    },
    latin_cantina: {
      badge: "LATIN GRILL & CANTINA", hy: "Լատինական Գրիլ Բար",
      walls: [0xd98a5b, 0xc9784f, 0xe0a267, 0xbf6b4a],
      floors: [0x784c32, 0x663e28, 0x85583c],
      accents: [0x1c8a8a, 0xd43131, 0xe8b52c],
      lightHex: 0xffc875, amb: 0.56,
      signBg: "#24130d", signFg: "#5ce0d8",
      centerpiece: "cantina_fiesta", tableProp: "flower_vase",
      welcome: "Sizzling street tacos, fresh lime guacamole & vibrant cantina spirit!",
      menu: [
        ["Chargrilled Carne Asada Tacos", "Կարնե ասադա տակո", "Karne asada tako", 3600, 52, "eat"],
        ["Sizzling Chicken & Pepper Fajitas", "Ֆախիտաս", "Fakhitas", 4400, 58, "eat"],
        ["Tableside Avocado Guacamole", "Գուակամոլե", "Guakamole", 2400, 30, "eat"],
        ["Cinnamon Churros & Dark Chocolate", "Չուրոս շոկոլադով", "Churos shokoladov", 2100, 32, "eat"],
        ["Smoky Mezcal Lime Margarita", "Մարգարիտա", "Margarita", 3100, 10, null, null, 0.28]
      ]
    },
    fine_dining: {
      badge: "CONTEMPORARY FINE DINING", hy: "Բարձրակարգ Ռեստորան",
      walls: [0x25272e, 0x2e2a29, 0x1e2629, 0x352c2b],
      floors: [0x242226, 0x302924, 0x1f2224],
      accents: [0xd9af5b, 0xc2984e, 0x997a42],
      lightHex: 0xffe4b8, amb: 0.46,
      signBg: "#111216", signFg: "#e8c474",
      centerpiece: "crystal_chandelier", tableProp: "flower_vase",
      welcome: "Refined modern Armenian gastronomy under warm golden chandelier light.",
      menu: [
        ["Sevan Whitefish Crudo & Pomegranate", "Սևանի սիգի կրուդո", "Sevani sigi krudo", 5800, 48, "eat"],
        ["Saffron Highland Lamb Rack", "Գառան միս զաֆրանով", "Garan mis zafranov", 8400, 72, "eat"],
        ["Wild Armenian Mushroom Risotto", "Սնկով ռիզոտո", "Snkov rizoto", 5200, 56, "eat"],
        ["Caramelized Apricot Mille-Feuille", "Ծիրանի միլֆեյ", "Tsirani milfey", 3200, 36, "eat"],
        ["Armenian Vintage Brut Champagne", "Հայկական շամպայն", "Haykakan shampayn", 3900, 10, null, null, 0.22]
      ]
    },
    middle_eastern: {
      badge: "LEVANTINE & EASTERN MEZZE HOUSE", hy: "Արևելյան Խոհանոց",
      walls: [0xdec299, 0xd4b285, 0xc9a075, 0xe3cca6],
      floors: [0x7a5738, 0x69482e, 0x876342],
      accents: [0x246b73, 0xb85228, 0xc99636],
      lightHex: 0xffc67a, amb: 0.55,
      signBg: "#21160d", signFg: "#f5c469",
      centerpiece: "brass_lanterns", tableProp: "karas_candle",
      welcome: "Crispy Aleppo lahmajo, fragrant za'atar, spiced kebabs & cardamom coffee!",
      menu: [
        ["Crispy Aleppo Spiced Lahmajo (3 pcs)", "Հալեպի լահմաջո", "Halepi lahmajo", 1900, 44, "eat"],
        ["Charcoal Lamb Lula Kebab & Sumac", "Գառան լյուլյա քյաբաբ", "Garan lyulya kyabab", 3800, 58, "eat"],
        ["Mezze Trio: Hummus, Mutabal & Falafel", "Մեզե ափսե", "Meze apse", 2900, 46, "eat"],
        ["Warm Pistachio Syrup Baklava", "Փախլավա պիստակով", "Pakhlava pistakov", 1800, 30, "eat"],
        ["Cardamom Copper-Pot Coffee", "Հիլով սուրճ", "Hilov surch", 1100, 14, "coffee"]
      ]
    },
    artisan_bakery_cafe: {
      badge: "ARTISAN BISTRO & PATISSERIE", hy: "Արհեստագործական Բիստրո",
      walls: [0xe8e4d8, 0xe0e3da, 0xeee6d8, 0xdce2db],
      floors: [0x9c7856, 0x8a6949, 0xa88663],
      accents: [0x3a6351, 0xb87a4b, 0x4f6d5c],
      lightHex: 0xffe8c4, amb: 0.62,
      signBg: "#1e2b24", signFg: "#f2d6a7",
      centerpiece: "botanical_bistro", tableProp: "flower_vase",
      welcome: "Sunlit botanical terrace vibes, freshly baked pastries & specialty coffee!",
      menu: [
        ["Sand-Brewed Armenian Surj", "Ավազի վրա սուրճ", "Avazi vra surch", 1100, 16, "coffee", "act_coffee.mp4"],
        ["Warm Layered Armenian Gata", "Տաք հայկական գաթա", "Tak haykakan gata", 1200, 28, "eat"],
        ["Avocado Poached-Egg Brioche", "Ավոկադոյով բրիոշ", "Avokadoyov briosh", 3100, 46, "eat"],
        ["Honey Cake (Medovik) Slice", "Մեղրով տորթ", "Meghrov tort", 1900, 32, "eat"],
        ["Fresh Pomegranate Espresso Tonic", "Նռան էսպրեսո տոնիկ", "Nran espreso tonik", 1700, 18]
      ]
    },
    modern_yerevan_lounge: {
      badge: "MODERN YEREVAN KITCHEN & LOUNGE", hy: "Ժամանակակից Երևանյան Ռեստորան",
      walls: [0xd9c2b0, 0x3b444f, 0x4f5d52, 0xc7a38f, 0x523d4c],
      floors: [0x5c4232, 0x453429, 0x6b503b],
      accents: [0xd98a4a, 0x4d9e8c, 0xc95252, 0xd4af53],
      lightHex: 0xffd299, amb: 0.52,
      signBg: "#18161a", signFg: "#f5c582",
      centerpiece: "modern_gallery", tableProp: "brass_lantern",
      welcome: "Signature contemporary Yerevan kitchen with warm pink-city atmosphere!",
      menu: [
        ["Grilled Beef Medallions & Apricot Glaze", "Տավարի մեդալիոն", "Tavari medalion", 5900, 64, "eat"],
        ["Crispy Eggplant & Goat Cheese Salad", "Խրթխրթան սմբուկով աղցան", "Smukov aghtsan", 3100, 42, "eat"],
        ["Truffle Cream Chicken Pasta", "Հավով և սնկով պաստա", "Havov pasta", 3900, 52, "eat"],
        ["Warm Lava Cake & Apricot Sorbet", "Շոկոլադե ֆոնդան", "Shokolade fondan", 2500, 34, "eat"],
        ["Yerevan Sunset Spritz", "Երևան սփրից", "Yerevan sprits", 2700, 12, null, null, 0.20]
      ]
    }
  };

  function classifyPlace(place) {
    const raw = (place && (place.name || (place.M && place.M.en)) || "Yerevan Kitchen").toLowerCase();
    const kind = place ? place.kind : "r";
    const seed = hashStr((place && place.name ? place.name : "yvn") + "|" + Math.round((place && place.x) || 0) + "|" + Math.round((place && place.z) || 0));

    let themeKey = null;
    if (/pizza|trattoria|roma|mozzarella|pasta|ital|dante|santino|toscana|pomodoro|syrovarnya|bacio|napoli|milano/.test(raw)) themeKey = "pizzeria_trattoria";
    else if (/sushi|wasabi|ramen|izakaya|tokyo|dragon|wok|bao|thai|asian|yang|noodle|sakura|kyoto|pho/.test(raw)) themeKey = "asian_izakaya";
    else if (/wine|vino|ginov|voskevaz|tapastan|provence|gallia|bistro|vine|merlot|cabernet|tasting/.test(raw)) themeKey = "wine_bistro";
    else if (/khinkali|khachapuri|tbilisi|genacvale|suluguni|georg|chaikhona|mimino|lali|batumi|chacha/.test(raw)) themeKey = "georgian_hearth";
    else if (/steak|burger|grill|bbq|smoke|angus|aires|frank|hard rock|ribs|meat|butcher|black star/.test(raw)) themeKey = "steakhouse_grill";
    else if (/beer|brew|pub|paulaner|dargett|ale|tap|irish|kilikia|czech|lager/.test(raw)) themeKey = "craft_brewery";
    else if (/taco|amigo|mexic|cantina|tequila|burrito|el paso|latino|fiesta|salsa/.test(raw)) themeKey = "latin_cantina";
    else if (/anteb|aleppo|beirut|falafel|shawarma|taboule|cedar|mezze|leban|syrian|orient|hummus|kebab|lahmajo/.test(raw)) themeKey = "middle_eastern";
    else if (/lavash|dolmama|vostan|sherep|karas|tavern|pandok|abovyan|salon|nairi|yerevan|armen|dari|ararat|gata|tonir|khorovats|erebuni|sas|hayk/.test(raw)) themeKey = "armenian_tavern";
    else if (/mov|collective|roomz|celavi|mamoor|jivan|koozh|season|charles|grand|royal|gourmet|lounge|terrace|sky/.test(raw)) themeKey = "fine_dining";
    else if (kind === "c" || /cafe|café|coffee|jazzve|crumb|brioche|bakery|patisserie|bean|espresso|tea|sweet|creamy/.test(raw)) themeKey = "artisan_bakery_cafe";
    else if (kind === "b") themeKey = (seed % 2 === 0) ? "wine_bistro" : "craft_brewery";
    else {
      // Deterministic rich distribution across archetypes so EVERY unlabeled or unique local restaurant feels fresh!
      const pool = ["armenian_tavern", "modern_yerevan_lounge", "wine_bistro", "fine_dining", "pizzeria_trattoria", "middle_eastern", "georgian_hearth", "steakhouse_grill"];
      themeKey = pool[seed % pool.length];
    }

    const theme = THEMES[themeKey];
    const rng = makeRng(seed);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const wallHex = pick(theme.walls);
    const floorHex = pick(theme.floors);
    const accentHex = pick(theme.accents);
    const estYear = 1994 + (seed % 31);
    const rating = (4.5 + ((seed % 5) * 0.1)).toFixed(1);

    return { themeKey, theme, seed, rng, wallHex, floorHex, accentHex, estYear, rating };
  }

  function bootRestaurants() {
    const G = window.__game;
    const E = G && G._ext;
    if (!G || !E || !E.THREE) { setTimeout(bootRestaurants, 80); return; }

    const T = E.THREE;
    const UI = E.ui;
    const { hemi } = E;

    const animEmbers = [];

    // Each cell in the dining sheet is a different plate. Leave unrelated
    // orders and conversation choices unchanged.
    const plates = [/khorovats/i, /tolma/i, /ishkhan|trout/i, /tonir lavash/i,
      /margherita/i, /tagliatelle/i, /tiramisu/i, /cheese & fig/i,
      /nigiri/i, /tonkotsu/i, /burger/i, /ribeye/i, /surj|pot coffee/i,
      /chianti|areni noir|saperavi|pomegranate wine/i, /armenian gata/i, /sunset spritz/i];
    const plateId = name => plates.findIndex(re => re.test(name));
    const platePosition = id => (id % 4 * 100/3) + "% " + (Math.floor(id/4)*100/3) + "%";
    const preview = document.createElement("figure");
    preview.id = "dishPreview";
    const caption = document.createElement("figcaption");
    const photo = document.createElement("div");
    preview.append(photo, caption);
    let ordered = -1;
    window.__menuPhotos = (wrap, options) => {
      preview.remove();
      const selected = ordered;
      ordered = -1;
      for (let i = 0; i < options.length; i++) {
        const id = plateId(options[i].en);
        if (id < 0 || !options[i].right) continue;
        const img = document.createElement("i");
        img.className = "platePhoto";
        img.style.backgroundPosition = platePosition(id);
        img.setAttribute("aria-hidden", "true");
        const button = wrap.children[i];
        button.querySelector("span")?.before(img);
        const show = () => {
          if (caption.textContent === options[i].en) return;
          photo.style.backgroundPosition = platePosition(id);
          caption.textContent = options[i].en;
        };
        if (!preview.parentElement || id === selected) show();
        if (!preview.parentElement) document.getElementById("talk").prepend(preview);
        button.addEventListener("pointermove", show);
        button.addEventListener("focus", show);
      }
    };

    const meals = new Map();
    let atlas;
    function makeMeal(id) {
      if (meals.has(id)) return meals.get(id);
      if (!atlas) {
        atlas = T.TexLoader.load("real/dining.png");
        atlas.colorSpace = T.SRGB;
        atlas.anisotropy = 4;
      }
      const dish = new T.Group();
      const china = new T.StdMat({ color: 0xf4ebd8, roughness: 0.21 });
      const rim = new T.Mesh(new T.Cyl(0.135, 0.092, 0.014, 48), china);
      rim.position.y = 0.008;
      dish.add(rim);
      const edge = new T.Mesh(new T.Cyl(0.134, 0.134, 0.002, 48),
        new T.StdMat({ color: 0x395762, roughness: 0.32 }));
      edge.position.y = 0.014;
      dish.add(edge);
      // Taper a textured food surface down to the plate edge. Use projected
      // UVs so the portions keep their proportions from a seated viewpoint.
      const mound = new T.Sph(1, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const { position: pos, uv } = mound.attributes;
      const height = id === 4 ? 0.011 : id === 10 ? 0.078 : 0.035;
      for (let j = 0; j < pos.count; j++) {
        const x = pos.getX(j), y = pos.getY(j), z = pos.getZ(j);
        uv.setXY(j, (id%4 + 0.5 + 0.46*x)/4, (3-Math.floor(id/4) + 0.5 - 0.46*z)/4);
        const ridge = Math.sin(x*17+z*9) * Math.cos(z*14-x*3);
        pos.setXYZ(j, x*0.119, y*height*(1+0.16*ridge), z*0.119);
      }
      mound.computeVertexNormals();
      const food = new T.Mesh(mound, new T.StdMat({ map: atlas, roughness: 0.57 }));
      food.position.y = 0.015;
      food.castShadow = food.receiveShadow = true;
      dish.add(food);
      meals.set(id, dish);
      return dish;
    }
    window.__serveMeal = item => {
      ordered = plateId(item[0]);
      const seat = G.INT.sit;
      const dish = seat?.t?.dish?.[seat.i];
      if (!dish || item[7] || item[5] === "hookah") return;
      const id = ordered;
      const plated = id >= 0 && id !== 12 && id !== 13 && id !== 15;
      if (dish.userData.meal) dish.remove(dish.userData.meal);
      dish.userData.meal = null;
      for (const obj of dish.children) obj.visible = !plated;
      if (plated) {
        const meal = makeMeal(id).clone();
        dish.add(meal);
        dish.userData.meal = meal;
      }
    };

    function makeMarqueeTex(name, badge, hy, est, rating, bg, fg, accentHex) {
      const cv = document.createElement("canvas");
      cv.width = 768; cv.height = 192;
      const g = cv.getContext("2d");
      g.fillStyle = bg; g.fillRect(0, 0, 768, 192);
      const ac = "#" + accentHex.toString(16).padStart(6, "0");
      g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, 748, 172);
      g.strokeStyle = ac; g.lineWidth = 2; g.strokeRect(20, 20, 728, 152);

      // Subtle glowing top pill
      g.fillStyle = ac; g.font = "700 18px system-ui, sans-serif"; g.textAlign = "center";
      g.fillText(`${badge}  ·  EST. ${est}  ·  ★ ${rating}`, 384, 52);

      // Bold Restaurant Name
      g.fillStyle = fg;
      const title = (name || "Yerevan Kitchen").toUpperCase();
      const fSize = title.length > 22 ? 36 : title.length > 14 ? 46 : 54;
      g.font = `700 ${fSize}px Georgia, serif`;
      g.fillText(title, 384, 114);

      // Armenian subtitle
      g.fillStyle = "#f2e2ce"; g.font = "22px system-ui, sans-serif";
      g.fillText(hy, 384, 156);

      const tex = new T.CanvasTex(cv);
      tex.colorSpace = T.SRGB;
      tex.anisotropy = 16;
      return tex;
    }

    // Procedurally painted unique framed Armenian gallery art (different painting in EVERY restaurant!)
    function makeArtTex(seed, accentHex) {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 320;
      const g = cv.getContext("2d");
      const mode = seed % 4;
      const ac = "#" + accentHex.toString(16).padStart(6, "0");
      const gr = g.createLinearGradient(0, 0, 0, 320);
      if (mode === 0) {
        // Golden Hour Mount Ararat painting
        gr.addColorStop(0, "#3a4f7a"); gr.addColorStop(0.5, "#e89c6b"); gr.addColorStop(1, "#5c3d2e");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
        g.fillStyle = "#5b556e";
        g.beginPath(); g.moveTo(0, 230); g.lineTo(95, 110); g.lineTo(155, 165); g.lineTo(205, 130); g.lineTo(256, 230); g.closePath(); g.fill();
        g.fillStyle = "#fff6ee";
        g.beginPath(); g.moveTo(95, 110); g.lineTo(122, 140); g.lineTo(72, 145); g.closePath(); g.fill();
      } else if (mode === 1) {
        // Martiros Saryan vibrant Armenian modernist landscape!
        gr.addColorStop(0, "#f5be4f"); gr.addColorStop(0.55, "#d95b38"); gr.addColorStop(1, "#2a4d5c");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
        g.fillStyle = ac; g.beginPath(); g.arc(178, 88, 34, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#2b6e52"; g.beginPath(); g.moveTo(0, 250); g.quadraticCurveTo(128, 175, 256, 235); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
      } else if (mode === 2) {
        // Pomegranates & Wine Still Life
        g.fillStyle = "#1f1517"; g.fillRect(0, 0, 256, 320);
        g.fillStyle = "#5c3322"; g.fillRect(0, 225, 256, 95);
        for (const [cx, cy, r] of [[96, 205, 40], [160, 212, 34], [128, 178, 30]]) {
          g.fillStyle = "#a81e2b"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#f28c6b"; g.beginPath(); g.arc(cx - r * 0.3, cy - r * 0.3, r * 0.25, 0, Math.PI * 2); g.fill();
        }
      } else {
        // Traditional Armenian Woven Geometric Carpet Motif
        g.fillStyle = ac; g.fillRect(0, 0, 256, 320);
        g.strokeStyle = "#f7d494"; g.lineWidth = 8; g.strokeRect(16, 16, 224, 288);
        g.fillStyle = "#22181c";
        g.beginPath(); g.moveTo(128, 52); g.lineTo(206, 160); g.lineTo(128, 268); g.lineTo(50, 160); g.closePath(); g.fill();
        g.fillStyle = "#f2b85c";
        g.beginPath(); g.moveTo(128, 102); g.lineTo(170, 160); g.lineTo(128, 218); g.lineTo(86, 160); g.closePath(); g.fill();
      }
      const tex = new T.CanvasTex(cv);
      tex.colorSpace = T.SRGB;
      return tex;
    }

    function disposeGroup(grp) {
      if (!grp) return;
      grp.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) {
            if (m === window.__restBrickMat) continue;
            if (m.map && m.map.isCanvasTexture) m.map.dispose();
            m.dispose();
          }
        }
      });
    }

    // ---- 1. HOOK INTO ENTERING ANY INTERIOR (RESTAURANT / CAFÉ / BAR) ----
    window.__onEnterInterior = function (place, room) {
      if (!place || !room || !room.g) return;
      if (!["r", "c", "b", "f"].includes(place.kind)) return;

      const info = classifyPlace(place);
      const { theme, seed, wallHex, floorHex, accentHex, estYear, rating } = info;
      const name = place.name || (place.M && place.M.en) || "Yerevan Restaurant";

      // Cleanly remove previous restaurant's unique decor layer
      if (room._uniqueGrp) {
        room.g.remove(room._uniqueGrp);
        disposeGroup(room._uniqueGrp);
        room._uniqueGrp = null;
      }
      animEmbers.length = 0;

      // Re-tint room base architecture (walls, floor, ceiling & existing lights) per restaurant!
      const wallCol = new T.Color(wallHex);
      const floorCol = new T.Color(floorHex);
      const accentCol = new T.Color(accentHex);

      room.g.traverse((o) => {
        if (!o.isMesh || !o.material || o === room.win) return;
        const m = o.material;
        if (!m.color || m.toneMapped === false) return;
        // Identify floor / ceiling / walls / wainscot by mesh height & position
        if (o.position.y <= 0.05 && o.geometry && o.geometry.type === "PlaneGeometry") {
          m.color.copy(floorCol).lerp(new T.Color(0xffffff), 0.35);
        } else if (o.position.y >= room.H - 0.15 && o.geometry && o.geometry.type === "PlaneGeometry") {
          m.color.copy(wallCol).lerp(new T.Color(0xfff7ec), 0.55);
        } else if (Math.abs(o.position.x) >= room.hx - 0.15 || Math.abs(o.position.z) >= room.hz - 0.15) {
          if (o.position.y < 1.1) m.color.copy(accentCol).lerp(new T.Color(0x2a1d18), 0.45);
          else m.color.copy(wallCol).lerp(new T.Color(0xffffff), 0.25);
        }
      });

      // Tint room lights & hemi ambient to match this restaurant's unique atmosphere!
      if (room.lights) {
        for (const lt of room.lights) lt.color.setHex(theme.lightHex);
      }
      if (hemi) {
        hemi.intensity = theme.amb;
        hemi.color.setHex(theme.lightHex);
      }

      // Build brand-new unique 3D interior layer for THIS exact restaurant!
      const ug = new T.Group();
      const hx = room.hx, hz = room.hz, H = room.H;
      const goldMat = new T.StdMat({ color: 0xdfb254, roughness: 0.24, metalness: 0.85 });
      const woodMat = new T.StdMat({ color: floorHex, roughness: 0.52 });
      const accentMat = new T.StdMat({ color: accentHex, roughness: 0.65 });
      const darkMat = new T.StdMat({ color: 0x1e1a1b, roughness: 0.35, metalness: 0.45 });
      if (!window.__restBrickMat) {
        const ld = T.TexLoader;
        if (ld) {
          const bm = ld.load("real_4k/tuff_pink_c.jpg"); bm.colorSpace = T.SRGB; bm.wrapS = bm.wrapT = 1000; bm.repeat.set(2, 2); bm.anisotropy = 8;
          const bn = ld.load("real_4k/tuff_pink_n.jpg"); bn.wrapS = bn.wrapT = 1000; bn.repeat.set(2, 2); bn.anisotropy = 8;
          window.__restBrickMat = new T.StdMat({ color: 0xd49078, map: bm, normalMap: bn, normalScale: new T.Vec2(0.9, 0.9), roughness: 0.84 });
        } else {
          window.__restBrickMat = new T.StdMat({ color: 0x994a36, roughness: 0.88 });
        }
      }
      const brickMat = window.__restBrickMat;

      // A. Bespoke Glowing Restaurant Name Marquee Sign on Back Wall!
      const sign = new T.Mesh(
        new T.Plane(4.2, 1.05),
        new T.BasicMat({ map: makeMarqueeTex(name, theme.badge, theme.hy, estYear, rating, theme.signBg, theme.signFg, accentHex) })
      );
      sign.position.set(0, H - 0.62, -hz + 0.08);
      ug.add(sign);

      // B. Unique Framed Armenian Gallery Artworks on Left & Right Walls!
      const art1 = new T.Mesh(new T.Plane(1.35, 1.7), new T.BasicMat({ map: makeArtTex(seed, accentHex) }));
      art1.position.set(-hx + 0.08, 1.9, 1.4); art1.rotation.y = Math.PI / 2;
      const art2 = new T.Mesh(new T.Plane(1.35, 1.7), new T.BasicMat({ map: makeArtTex(seed + 1, accentHex) }));
      art2.position.set(hx - 0.08, 1.9, -1.5); art2.rotation.y = -Math.PI / 2;
      ug.add(art1, art2);

      // C. Unique 3D Signature Architectural Centerpiece per Culinary Archetype!
      const cp = theme.centerpiece;
      if (cp === "tonir_mangal") {
        // Real Brick Armenian Mangal / Tonir Hearth with flickering charcoal embers + terracotta karas jars!
        const hearth = new T.Mesh(new T.Box(2.4, 1.05, 0.85), brickMat);
        hearth.position.set(2.6, 0.525, -hz + 0.55); ug.add(hearth);
        const coals = new T.Mesh(new T.Plane(2.0, 0.62).rotateX(-Math.PI / 2), new T.BasicMat({ color: 0xff5a1f }));
        coals.position.set(2.6, 1.07, -hz + 0.55); ug.add(coals);
        animEmbers.push(coals);
        const hood = new T.Mesh(new T.Cyl(0.35, 1.35, 1.0, 4).rotateY(Math.PI / 4), darkMat);
        hood.position.set(2.6, 2.55, -hz + 0.55); ug.add(hood);
        for (const [kx, kz, sc] of [[hx - 0.85, -hz + 1.25, 0.92], [hx - 1.5, -hz + 0.95, 0.72]]) {
          const jar = new T.Mesh(new T.Sph(0.34 * sc, 12, 10), brickMat);
          jar.scale.set(1, 1.45, 1); jar.position.set(kx, 0.48 * sc, kz); ug.add(jar);
        }
      } else if (cp === "pizza_oven") {
        // Classic Domed Tuscan Wood-Fired Brick Pizza Oven with arched stone mouth & glowing flame!
        const base = new T.Mesh(new T.Box(2.2, 1.0, 1.35), brickMat);
        base.position.set(2.6, 0.5, -hz + 0.72); ug.add(base);
        const dome = new T.Mesh(new T.Sph(0.95, 16, 12), brickMat);
        dome.position.set(2.6, 1.25, -hz + 0.72); ug.add(dome);
        const mouthFrame = new T.Mesh(new T.Box(0.92, 0.64, 0.14), darkMat);
        mouthFrame.position.set(2.6, 1.24, -hz + 1.62); ug.add(mouthFrame);
        const fireMouth = new T.Mesh(new T.Plane(0.72, 0.48), new T.BasicMat({ color: 0xff7722 }));
        fireMouth.position.set(2.6, 1.22, -hz + 1.70); ug.add(fireMouth);
        animEmbers.push(fireMouth);
      } else if (cp === "izakaya_lanterns") {
        // Symmetrical Glowing Crimson Paper Izakaya Lanterns (clear of marquee!) + Multi-Cluster Sakura Tree!
        const torii = new T.Mesh(new T.Box(hx * 1.5, 0.14, 0.14), new T.StdMat({ color: 0xb82222, roughness: 0.4 }));
        torii.position.set(0, H - 0.14, -hz + 0.45); ug.add(torii);
        const lanMat = new T.BasicMat({ color: 0xff6247 });
        for (const lx of [-4.5, -2.55, 2.55, 4.5]) {
          const lan = new T.Mesh(new T.Cyl(0.16, 0.16, 0.42, 12), lanMat);
          lan.position.set(lx, H - 0.72, -1.2); ug.add(lan);
          const cap = new T.Mesh(new T.Cyl(0.18, 0.18, 0.05, 12), darkMat);
          cap.position.set(lx, H - 0.49, -1.2); ug.add(cap);
        }
        // Sculpted multi-puff cherry blossom bonsai tree in corner
        const trunk = new T.Mesh(new T.Cyl(0.07, 0.13, 1.9, 8), darkMat);
        trunk.position.set(hx - 1.05, 0.95, -hz + 1.05); ug.add(trunk);
        const blossomMat = new T.StdMat({ color: 0xffb3c9, roughness: 0.78 });
        for (const [bx, by, bz, br] of [[0, 2.05, 0, 0.48], [-0.38, 1.88, 0.2, 0.36], [0.36, 1.92, -0.15, 0.38], [0.05, 2.38, 0.15, 0.34], [-0.22, 2.22, -0.22, 0.32]]) {
          const puff = new T.Mesh(new T.Sph(br, 10, 8), blossomMat);
          puff.position.set(hx - 1.05 + bx, by, -hz + 1.05 + bz); ug.add(puff);
        }
      } else if (cp === "wine_cellar") {
        // Backlit Illuminated Armenian Wine Rack (24 ruby & emerald bottles!) + Oak Wine Barrels!
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 8; col++) {
            const btl = new T.Mesh(
              new T.Cyl(0.045, 0.05, 0.30, 8),
              new T.StdMat({ color: (col + row) % 2 ? 0x8a1426 : 0x1d5c36, roughness: 0.12, metalness: 0.2, emissive: 0x26050a })
            );
            btl.position.set(1.2 + col * 0.36, 1.35 + row * 0.38, -hz + 0.18);
            ug.add(btl);
          }
        }
        for (const bx of [hx - 0.9, -hx + 0.9]) {
          const barrel = new T.Mesh(new T.Cyl(0.42, 0.40, 0.96, 12), woodMat);
          barrel.position.set(bx, 0.48, -hz + 1.0); ug.add(barrel);
        }
      } else if (cp === "copper_brewery") {
        // 3 Gleaming Polished Copper Craft Brewing Tanks!
        const copperMat = new T.StdMat({ color: 0xd97b38, roughness: 0.18, metalness: 0.9 });
        for (let i = 0; i < 3; i++) {
          const tank = new T.Mesh(new T.Cyl(0.46, 0.46, 2.2, 16), copperMat);
          tank.position.set(hx - 1.1 - i * 1.15, 1.25, -hz + 0.85); ug.add(tank);
          const cap = new T.Mesh(new T.Sph(0.46, 12, 8), copperMat);
          cap.position.set(hx - 1.1 - i * 1.15, 2.35, -hz + 0.85); ug.add(cap);
        }
      } else if (cp === "crystal_chandelier") {
        // Grand Multi-Tier Gold & Crystal Fine-Dining Chandelier + Fluted Gold Columns!
        const ring1 = new T.Mesh(new T.Cyl(0.95, 0.95, 0.08, 24, 1, true), goldMat);
        ring1.position.set(0, H - 0.65, 0.4); ug.add(ring1);
        const ring2 = new T.Mesh(new T.Cyl(0.55, 0.55, 0.08, 20, 1, true), goldMat);
        ring2.position.set(0, H - 0.95, 0.4); ug.add(ring2);
        const crysMat = new T.BasicMat({ color: 0xfff3d4 });
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const cr = new T.Mesh(new T.Cyl(0.025, 0.015, 0.24, 6), crysMat);
          cr.position.set(Math.cos(a) * 0.9, H - 0.78, 0.4 + Math.sin(a) * 0.9); ug.add(cr);
        }
        for (const sx of [-hx + 0.22, hx - 0.22]) {
          const col = new T.Mesh(new T.Cyl(0.14, 0.16, H, 12), goldMat);
          col.position.set(sx, H / 2, 0); ug.add(col);
        }
      } else if (cp === "steak_neon") {
        // Industrial Black Ceiling Beams + Glowing Amber Flame Neon Strip!
        for (const bz of [-2.5, 0.5, 3.2]) {
          const beam = new T.Mesh(new T.Box(hx * 2, 0.14, 0.16), darkMat);
          beam.position.set(0, H - 0.12, bz); ug.add(beam);
        }
        const neon = new T.Mesh(new T.Box(3.4, 0.06, 0.06), new T.BasicMat({ color: 0xff6e30 }));
        neon.position.set(2.6, 2.25, -hz + 0.1); ug.add(neon);
      } else if (cp === "cantina_fiesta") {
        // Festive Colorful Papel-Picado Garland Across the Ceiling!
        const flagCols = [0xe84a36, 0x26b5b0, 0xf5c438, 0xd63c7c, 0x45b85c];
        for (let i = 0; i < 11; i++) {
          const fx = -5.0 + i * 1.0;
          const flag = new T.Mesh(new T.Plane(0.45, 0.36), new T.BasicMat({ color: flagCols[i % flagCols.length], side: T.DoubleSide }));
          flag.position.set(fx, H - 0.45 - Math.sin((i / 10) * Math.PI) * 0.35, 0.4);
          ug.add(flag);
        }
      } else if (cp === "brass_lanterns") {
        // Warm Glowing Levantine Brass Pendant Globes!
        const glbMat = new T.BasicMat({ color: 0xffd27a });
        for (const [lx, lz] of [[-3.5, 0.4], [0, 0.4], [3.5, 0.4], [0, -2.6]]) {
          const gMesh = new T.Mesh(new T.Sph(0.19, 10, 8), glbMat);
          gMesh.position.set(lx, H - 0.72, lz); ug.add(gMesh);
          const cord = new T.Mesh(new T.Cyl(0.015, 0.015, 0.65, 6), goldMat);
          cord.position.set(lx, H - 0.35, lz); ug.add(cord);
        }
      } else {
        // Botanical Bistro / Modern Yerevan Lounge: Indoor Olive Trees + Designer Globe Pendants!
        const leafMat = new T.StdMat({ color: 0x35693d, roughness: 0.8 });
        for (const [px, pz] of [[-hx + 0.9, -hz + 1.1], [hx - 0.9, -hz + 1.1]]) {
          const pot = new T.Mesh(new T.Cyl(0.32, 0.24, 0.55, 10), accentMat);
          pot.position.set(px, 0.275, pz); ug.add(pot);
          const tr = new T.Mesh(new T.Cyl(0.06, 0.08, 1.3, 6), woodMat);
          tr.position.set(px, 1.15, pz); ug.add(tr);
          const crown = new T.Mesh(new T.Sph(0.55, 10, 8), leafMat);
          crown.position.set(px, 1.95, pz); ug.add(crown);
        }
        const neonBar = new T.Mesh(new T.Box(4.0, 0.05, 0.05), new T.BasicMat({ color: theme.lightHex }));
        neonBar.position.set(0, H - 0.16, 0.4); ug.add(neonBar);
      }

      // D. Unique Table Runner & Centerpieces on EVERY Dining Table!
      const tableCoords = [[-4.2, -1.3], [0, -1.3], [4.2, -1.3], [-4.2, 2.3], [0, 2.3], [4.2, 2.3]];
      const candleGlow = new T.BasicMat({ color: 0xffe6a3 });
      for (const [tx, tz] of tableCoords) {
        if (Math.abs(tx) > hx - 0.8 || Math.abs(tz) > hz - 0.8) continue;
        // Accent cloth table runner
        const runner = new T.Mesh(new T.Box(0.32, 0.015, 0.86), accentMat);
        runner.position.set(tx, 0.785, tz); ug.add(runner);
        if (theme.tableProp === "wine_carafe") {
          const btl = new T.Mesh(new T.Cyl(0.035, 0.045, 0.28, 8), new T.StdMat({ color: 0x5c0e1c, roughness: 0.15 }));
          btl.position.set(tx, 0.93, tz); ug.add(btl);
        } else if (theme.tableProp === "flower_vase") {
          const vase = new T.Mesh(new T.Cyl(0.04, 0.06, 0.18, 8), goldMat);
          vase.position.set(tx, 0.88, tz); ug.add(vase);
          const fl = new T.Mesh(new T.Sph(0.09, 8, 6), new T.StdMat({ color: accentHex, roughness: 0.6 }));
          fl.position.set(tx, 1.02, tz); ug.add(fl);
        } else {
          const candle = new T.Mesh(new T.Cyl(0.03, 0.035, 0.16, 8), candleGlow);
          candle.position.set(tx, 0.87, tz); ug.add(candle);
        }
      }

      room.g.add(ug);
      room._uniqueGrp = ug;

      // Personal welcome banner for THIS specific Yerevan restaurant!
      UI.de(`🍽️ ${name} (★ ${rating})`, `${theme.hy} · Est. ${estYear}`, theme.welcome + " Sit at any table or walk to the counter and press [E] to see their exclusive menu!");
    };

    // ---- 2. 100% UNIQUE PER-RESTAURANT MENU WITH HOUSE SIGNATURE DISH ----
    window.__uniqueMenu = function (place, M) {
      if (!place || !["r", "c", "b"].includes(place.kind)) return M.items;
      const info = classifyPlace(place);
      const { theme, seed } = info;
      const shortName = (place.name || "Yerevan").split(" - ")[0].trim();
      const base = theme.menu.map(item => {
        // Deterministic subtle local pricing variation (±100–300 dram) per restaurant
        const delta = ((seed % 5) - 2) * 100;
        const copy = item.slice();
        copy[3] = Math.max(500, copy[3] + delta);
        return copy;
      });
      // Prepend a 100% unique Signature House Dish named after THIS exact restaurant!
      const housePrice = 4200 + (seed % 7) * 400;
      const houseSpecial = [
        `★ ${shortName} Chef's Signature`,
        `${shortName} · Շեֆի հատուկ`,
        `${shortName} Shefi Hatuk`,
        housePrice, 78, "eat"
      ];
      return [houseSpecial, ...base];
    };

    // Subtle ember flicker animation inside open-fire restaurants
    window.__restaurantTick = function (clock) {
      if (G.INT && G.INT.on && animEmbers.length) {
        for (const em of animEmbers) {
          em.material.color.setHSL(0.05 + 0.015 * Math.sin(clock * 7.2), 0.96, 0.54 + 0.08 * Math.sin(clock * 10.5));
        }
      }
    };

    window.__restaurants = { classifyPlace, THEMES };
  }

  bootRestaurants();
})();
