// The history layer's pins: watersheds, rivers, irrigation, drainage, plantations
// and 1800s industries. Line/area geometry is baked separately (scripts/bake-history.mjs).
//
// Every `history` text is written from the pages in its `sources`. Where sources
// disagree on a date, the text says so. `approx` marks a pin whose exact site no
// source gives.

import type { Poi, Region, Source } from "./pois";
import WATERSHEDS from "./watersheds.json";

const IOH = "https://imagesofoldhawaii.com";
const TGI = "https://www.thegardenisland.com/?p=";
const S = {
  gis: { label: "State of Hawaiʻi GIS", url: "https://planning.hawaii.gov/gis" },
  awudp: { label: "State ag. water plan (2003)", url: "https://dab.hawaii.gov/arm/files/2012/12/AWUDP-Dec2003.pdf" },
  koloaMill: { label: "Old Sugar Mill of Kōloa", url: "https://en.wikipedia.org/wiki/Old_Sugar_Mill_of_Koloa" },
  lihue: { label: "Garden Island: Līhuʻe Plantation", url: `${TGI}189924` },
  ahukini: { label: "Ahukini Landing", url: `${IOH}/ahukini-landing/` },
  german: { label: "German Town", url: `${IOH}/german-town/` },
  grove: { label: "Grove Farm Homestead", url: `${IOH}/grove-farm-homestead-kauai/` },
  wilcox: { label: "Garden Island: the Rices and Wilcoxes", url: `${TGI}158298` },
  kilauea: { label: "Kīlauea", url: `${IOH}/kilauea/` },
  titcomb: { label: "Charles Titcomb", url: `${IOH}/charles-titcomb/` },
  hui: { label: "Hui Kawaihau", url: `${IOH}/hui-kawaihau/` },
  kealia: { label: "Garden Island: Keālia Store", url: `${TGI}386628` },
  princeville: { label: "Barony de Princeville", url: `${IOH}/barony-de-princeville/` },
  kekaha: { label: "Garden Island: Kekaha Sugar", url: `${TGI}190247` },
  mana: { label: "Mānā, Kauaʻi", url: `${IOH}/mana-kaua%ca%bbi/` },
  kekahaDitch: { label: "Garden Island: Kekaha Ditch", url: `${TGI}352433` },
  waimeaRiver: { label: "Waimea River ditches", url: "https://www.waimeariver.org/the-kokee-and-kekaha-ditches" },
  hsco: { label: "Garden Island: Hawaiian Sugar Co.", url: `${TGI}339197` },
  gay: { label: "Garden Island: Francis Gay", url: `${TGI}369427` },
  mcbryde: { label: "Garden Island: McBryde Sugar", url: `${TGI}378046` },
  dreier: { label: "August Dreier", url: `${IOH}/august-dreier/` },
  camps: { label: "Garden Island: plantation camps", url: `${TGI}401058` },
  waita: { label: "Grove Farm: Waitā Reservoir", url: "https://www.grovefarm.com/sustainability/sustainable-culture/stories/brief-history-of-kauaʻis-waita-reservoir" },
  alexander: { label: "ASDSO: Alexander Dam", url: "https://damsafety.org/reference/alexander-dam-story-hydraulic-fill-construction-failure-kauai-1930" },
  menehune: { label: "Kīkīaola and Peʻekauaʻi Ditch", url: `${IOH}/kikiaola-menehune-ditch-and-pe%ca%bbekauai-ditch/` },
  kaloko: { label: "Ka Loko Reservoir", url: "https://en.wikipedia.org/wiki/Ka_Loko_Reservoir" },
  ag1800: { label: "Garden Island: 19th-century agriculture", url: `${TGI}92373` },
  whaling: { label: "Garden Island: whaling", url: `${TGI}115205` },
  sandalwood: { label: "Garden Island: Kaumualiʻi and sandalwood", url: `${TGI}314659` },
  landing: { label: "Kōloa Landing", url: `${IOH}/koloa-landing/` },
  salt: { label: "Hanapēpē Salt Ponds", url: `${IOH}/hanapepe-salt-ponds/` },
  rice: { label: "Haraguchi Rice Mill", url: `${IOH}/haraguchi-rice-mill/` },
  kipu: { label: "Kīpū Kai", url: `${IOH}/kipu-kai/` },
  trains: { label: "Garden Island: sugar trains", url: `${TGI}407370` },
  wailua: { label: "Wailua River", url: "https://en.wikipedia.org/wiki/Wailua_River" },
  trestle: { label: "Garden Island: Wailua trestle", url: `${TGI}403519` },
  kalalau: { label: "Cattle in Kalalau", url: `${IOH}/cattle-in-kalalau/` },
} satisfies Record<string, Source>;

// ── Watersheds ──────────────────────────────────────────────────────────────
// All 74 state units get a pin; the ones with a documented past get a history.
const WATERSHED_HISTORY: Record<string, [text: string, ...Source[]]> = {
  Waimea: [
    "Kauaʻi's largest watershed drains the Alakaʻi Swamp through Waimea Canyon. Hawaiians were diverting its river to lower-valley taro long before contact, through the cut-stone Kīkīaola ditch. In the 1900s Kekaha Sugar took the water in two tiers: the Kekaha Ditch (1907) from the middle canyon, and the Kōkeʻe Ditch (1923–26) from the headwaters near 3,400 ft.",
    S.menehune, S.waimeaRiver, S.awudp,
  ],
  Wailua: [
    "Līhuʻe Plantation leased 30,000 acres at Wailua in 1878. In the 1920s it and the East Kauaʻi Water Co. joined this basin to Hanalei's with tunnels, building a network of 51 miles of ditches and tunnels with 18 stream intakes and two hydropower plants.",
    S.lihue, S.awudp,
  ],
  Hanalei: [
    "The valley floor has turned over with each export crop: taro, then coffee from 1842, sugar from 1862, and rice, which held on until 1960. From 1926 a tunnel also carried upper Hanalei water out of the basin, south to Līhuʻe Plantation's cane.",
    S.princeville, S.rice, S.awudp,
  ],
  Hanapepe: [
    "The west side's sugar depended on this basin. The Hanapēpē Ditch tapped it for Hawaiian Sugar Co. in 1891, and McBryde pumped from the lower river from about 1908. Gay & Robinson and McBryde went to court over the water in 1959; the courts eventually found it belonged to the State.",
    S.awudp, S.mcbryde,
  ],
  Huleia: [
    "Grove Farm's home basin. George N. Wilcox, trained as an engineer at Yale, cut his first small ditches in 1865–68, then the Halenānahu Ditch in 1884 and the Hulēʻia Ditch in 1893.",
    S.awudp, S.wilcox,
  ],
  Wainiha: [
    "In 1903 McBryde Sugar leased water rights from Hui Wainiha, 71 Hawaiian shareholders who held about 15,000 acres of the valley, for $1,500 a year. The powerhouse finished in 1906 sent electricity 34 miles over the mountains to run irrigation pumps on the dry south side. It is still generating.",
    S.mcbryde, S.awudp,
  ],
  Lumahai: [
    "The third-largest north-shore valley, and one of the few big ones never tapped by a plantation ditch. The Robinson family ran cattle here, as they did in Hāʻena, Wainiha and Waipā.",
    S.gis, S.kalalau,
  ],
  Kapaa: [
    "The Makee Sugar Co. began here in 1877, and its Anahola, Kaneha and Kapaʻa ditches date from about 1880–1900. The Makaleha system was added in the 1920s.",
    S.hui, S.awudp,
  ],
  Anahola: [
    "Makee Sugar's northern water source. The Anahola ditches, begun around 1880–1900, carried it south to cane above Keālia. Most of the system is inactive today.",
    S.awudp, S.gis,
  ],
  Kilauea: [
    "Charles Titcomb bought the Kīlauea ahupuaʻa in 1863 and ranched it until sugar took over in 1877. The plantation dotted the slopes with reservoirs, among them Kalihiwai, Stone Dam, Puʻu Ka ʻEle, Morita, Waiakalua and Ka Loko. By 1892 Chinese farmers had 55 acres in rice along the stream.",
    S.kilauea, S.titcomb, S.awudp,
  ],
  Kalihiwai: [
    "Part of Richard Charlton's 1831 cattle lease, which ran from Hanalei to Kalihiwai. Robert Wyllie later added the land to his Princeville estate.",
    S.princeville, S.titcomb,
  ],
  Hanamaulu: [
    "Water from this side of Kilohana fed Hawaiʻi's first large irrigation ditch in 1856–57. Līhuʻe Plantation added 17,000 acres at Hanamāʻulu in 1872 and a second mill in 1877.",
    S.lihue, S.ahukini,
  ],
  Nawiliwili: [
    "Nāwiliwili Stream turned the rollers of Līhuʻe Plantation's first mill, which is why the town of Līhuʻe stands where it does.",
    S.german,
  ],
  Waikomo: [
    "Hawaiian commercial sugar started here. Waihohonu Stream and Maulili pool powered Kōloa's first mills in the 1830s, and the marsh at the head of the basin became Waitā Reservoir in 1906.",
    S.koloaMill, S.waita,
  ],
  Wahiawa: [
    "McBryde Sugar dammed Wahiawa Stream for Alexander Reservoir. The unfinished dam failed in 1930, killing six workers; it was rebuilt and completed in 1932.",
    S.alexander, S.awudp,
  ],
  Lawai: [
    "Part of the McBryde plantation. The upper valley became the first garden of what is now the National Tropical Botanical Garden in 1970.",
    { label: "National Tropical Botanical Garden", url: `${IOH}/national-tropical-botanical-garden/` },
  ],
  Nahomalu: [
    "The seaward end was the Mānā swamp, part of some 1,700 acres of wetland. It was planted in rice from the mid-1860s and almost entirely drained for sugarcane by the 1930s.",
    S.mana,
  ],
  Hoea: [
    "Kekaha's first commercial cane was planted in this district in 1878, after Valdemar Knudsen drained about 50 acres of marsh.",
    S.kekaha,
  ],
  Kalalau: [
    "Government land after the Māhele of 1848, later owned by the Robinson family, who ran cattle in the valley. The State acquired it in 1974 as a wilderness park.",
    S.kalalau,
  ],
  Waioli: [
    "Site of the Waiʻoli mission. Sheep were raised here from 1847.",
    S.ag1800,
  ],
};

// The state numbers its units clockwise from Nā Pali, so the code gives the shore.
const shore = (code: number): Region =>
  code <= 2031 ? "North" : code <= 2047 ? "East" : code <= 2054 ? "South" : "West";

const bySize = [...WATERSHEDS].sort((a, b) => b.sqmi - a.sqmi);

const watersheds: Poi[] = WATERSHEDS.map((w) => {
  const [history, ...sources] = WATERSHED_HISTORY[w.key] ?? [];
  const rank = bySize.indexOf(w) + 1;
  return {
    id: `ws-${w.code}`,
    name: `${w.name} Watershed`,
    category: "watershed",
    region: shore(w.code),
    lat: w.lat,
    lng: w.lng,
    blurb: `${w.sqmi} square miles${rank <= 10 ? `, number ${rank} in size` : ""} of Kauaʻi's ${WATERSHEDS.length} watersheds.`,
    history,
    sources: history ? sources : [S.gis],
  };
});

// ── Everything else ─────────────────────────────────────────────────────────
type Entry = Omit<Poi, "category">;
const group = (category: Poi["category"], entries: Entry[]): Poi[] =>
  entries.map((e) => ({ ...e, category }));

const rivers = group("river", [
  { id: "riv-waimea", name: "Waimea River", region: "West", lat: 22.02802, lng: -159.6503, blurb: "Runs the length of Waimea Canyon from the Alakaʻi Swamp to Waimea town.",
    history: "The river irrigated lower-valley taro through Kīkīaola, an ʻauwai George Vancouver described in 1792. From 1907 the Kekaha Ditch drew an average of 30 million gallons a day from the middle canyon to cane on the Mānā Plain.", sources: [S.menehune, S.waimeaRiver, S.awudp] },
  { id: "riv-makaweli", name: "Makaweli River", region: "West", lat: 22.02479, lng: -159.59368, blurb: "Joins the Waimea just above its mouth; fed by the Olokele and Mokuone.",
    history: "Its valley belongs to the Makaweli ahupuaʻa, 65,000 acres that Eliza Sinclair bought from Princess Victoria Kamāmalu in 1865. Her grandsons founded Gay & Robinson on it.", sources: [S.gay] },
  { id: "riv-olokele", name: "Olokele River", region: "West", lat: 22.03251, lng: -159.56003, blurb: "A deep canyon stream west of Hanapēpē Valley.",
    history: "Tapped in 1904 by the Olokele Ditch, with a capacity of 66 million gallons a day, for Hawaiian Sugar Co. at Makaweli.", sources: [S.awudp] },
  { id: "riv-hanapepe", name: "Hanapēpē River", region: "West", lat: 21.9227, lng: -159.56269, blurb: "Reaches the sea at Hanapēpē town.",
    history: "Its water built two sugar companies: Hawaiian Sugar through the 1891 Hanapēpē Ditch, and McBryde through pumps on the lower river. A dispute that began in 1959 ended with the courts ruling the water belonged to the State.", sources: [S.awudp, S.mcbryde] },
  { id: "riv-koula", name: "Kōʻula River", region: "West", lat: 22.00897, lng: -159.52733, blurb: "The main upper branch of the Hanapēpē." },
  { id: "riv-wahiawa", name: "Wahiawa Stream", region: "South", lat: 21.95888, lng: -159.52602, blurb: "Rises in the Kanaele bog and fills Alexander Reservoir." },
  { id: "riv-lawai", name: "Lāwaʻi Stream", region: "South", lat: 21.91765, lng: -159.50526, blurb: "Flows through the botanical gardens to Lāwaʻi Kai." },
  { id: "riv-waikomo", name: "Waikomo Stream", region: "South", lat: 21.89876, lng: -159.46488, blurb: "Runs through Kōloa town to Kōloa Landing.",
    history: "Its tributary Waihohonu powered the 1839–41 stone mill whose chimney still stands in Kōloa.", sources: [S.koloaMill] },
  { id: "riv-huleia", name: "Hulāʻia (Hulēʻia) Stream", region: "East", lat: 21.95058, lng: -159.41953, blurb: "Drains the land between Kilohana and Hāʻupu into Nāwiliwili Harbor.",
    history: "Grove Farm's ditches tapped this stream and its branches from 1865.", sources: [S.awudp] },
  { id: "riv-nawiliwili", name: "Nāwiliwili Stream", region: "East", lat: 21.97522, lng: -159.38465, blurb: "Runs past the old Līhuʻe mill to the harbor.",
    history: "Chosen in 1849 as the site for Līhuʻe Plantation because the stream could drive the mill rollers.", sources: [S.german] },
  { id: "riv-hanamaulu", name: "Hanamāʻulu Stream", region: "East", lat: 21.99708, lng: -159.38375, blurb: "Drains Kilohana's north side to Hanamāʻulu Bay." },
  { id: "riv-wailua", name: "Wailua River", region: "East", lat: 22.04496, lng: -159.3488, blurb: "Kauaʻi's boating river, formed where the North and South forks meet.",
    history: "The North Fork rises below Waiʻaleʻale and the South Fork drops over Wailua Falls. Cotton was tried in the valley in 1860 and failed in the damp. Sugar followed: Līhuʻe Plantation ran a cane railroad over the river just above the falls from about 1900, and bridged the mouth in 1921.", sources: [S.wailua, S.ag1800, S.trestle] },
  { id: "riv-wailua-n", name: "Wailua River, North Fork", region: "East", lat: 22.06561, lng: -159.42091, blurb: "From the foot of Waiʻaleʻale to the forks.",
    history: "Diverted east to Kapaʻa cane fields through Wailua Reservoir as part of the 1920s East Kauaʻi system.", sources: [S.awudp] },
  { id: "riv-wailua-s", name: "Wailua River, South Fork", region: "East", lat: 22.03562, lng: -159.39566, blurb: "Goes over Wailua Falls on its way to the forks." },
  { id: "riv-opaekaa", name: "ʻŌpaekaʻa Stream", region: "East", lat: 22.0707, lng: -159.39374, blurb: "Feeds ʻŌpaekaʻa Falls, then joins the lower Wailua." },
  { id: "riv-kapaa", name: "Kapaʻa Stream", region: "East", lat: 22.10696, lng: -159.34753, blurb: "Flows from the Makaleha Mountains to the sea at Keālia.",
    history: "Watered Makee Sugar's fields, and from 1922–29 was tied into the Līhuʻe Plantation network by the Kapahi Tunnel and Makaleha system.", sources: [S.awudp] },
  { id: "riv-kealia", name: "Keālia Stream", region: "East", lat: 22.12391, lng: -159.35491, blurb: "Joins Kapaʻa Stream behind Keālia." },
  { id: "riv-anahola", name: "Anahola Stream", region: "East", lat: 22.14604, lng: -159.38064, blurb: "Reaches the sea at Anahola Bay.",
    history: "Diverted for Makee Sugar by ditches begun around 1880–1900.", sources: [S.awudp] },
  { id: "riv-moloaa", name: "Moloaʻa Stream", region: "East", lat: 22.18301, lng: -159.35787, blurb: "Empties into Moloaʻa Bay." },
  { id: "riv-kilauea", name: "Kīlauea Stream", region: "North", lat: 22.20589, lng: -159.40306, blurb: "Falls about 40 feet over a ledge above its lower valley, then runs out at Kāhili.",
    history: "Chinese farmers grew rice along the lower stream from the 1890s and eventually ran a rice mill on its bank.", sources: [S.kilauea] },
  { id: "riv-kalihiwai", name: "Kalihiwai River", region: "North", lat: 22.16895, lng: -159.44695, blurb: "Reaches the sea at Kalihiwai Bay." },
  { id: "riv-hanalei", name: "Hanalei River", region: "North", lat: 22.13999, lng: -159.47053, blurb: "From Waiʻaleʻale's north side through the taro fields to Hanalei Bay.",
    history: "Godfrey Rhodes and John Bernard planted Kauaʻi's first commercial coffee on its banks in 1842. A flood damaged the crop in 1847, and drought and blight finished it in the 1850s. Between 1926 and 1928 tunnels began taking part of the upper river to Līhuʻe's cane.", sources: [S.princeville, S.awudp] },
  { id: "riv-waioli", name: "Waiʻoli Stream", region: "North", lat: 22.16488, lng: -159.4955, blurb: "Falls from Nāmolokama to Hanalei Bay." },
  { id: "riv-waipa", name: "Waipā Stream", region: "North", lat: 22.19101, lng: -159.52025, blurb: "Drains a small valley west of Hanalei." },
  { id: "riv-lumahai", name: "Lumahaʻi River", region: "North", lat: 22.16599, lng: -159.53496, blurb: "Empties at Lumahaʻi Beach, with no plantation ditch on it." },
  { id: "riv-wainiha", name: "Wainiha River", region: "North", lat: 22.12796, lng: -159.55247, blurb: "A long, straight valley from Waiʻaleʻale to Wainiha Bay.",
    history: "Harnessed in 1906 for McBryde Sugar's hydroelectric plant, the first of any size in Hawaiʻi. The water goes back to the stream below the powerhouse.", sources: [S.awudp, S.gis] },
  { id: "riv-limahuli", name: "Limahuli Stream", region: "North", lat: 22.19745, lng: -159.58285, blurb: "Runs through Limahuli Garden's stone taro terraces in Hāʻena." },
  { id: "riv-hanakapiai", name: "Hanakāpīʻai Stream", region: "North", lat: 22.17116, lng: -159.60187, blurb: "The first big stream crossing on the Kalalau Trail." },
  { id: "riv-kalalau", name: "Kalalau Stream", region: "North", lat: 22.16637, lng: -159.63822, blurb: "Drains the amphitheater valley at the trail's end." },
  { id: "riv-nualolo", name: "Nuʻalolo Stream", region: "West", lat: 22.1454, lng: -159.67188, blurb: "A Nā Pali valley stream." },
  { id: "riv-kokee", name: "Kōkeʻe Stream", region: "West", lat: 22.11202, lng: -159.65565, blurb: "A Waimea headwater, tapped by the Kōkeʻe Ditch." },
  { id: "riv-kawaikoi", name: "Kawaikōī Stream", region: "West", lat: 22.14216, lng: -159.59236, blurb: "Flows out of the Alakaʻi Swamp; the Kōkeʻe Ditch has an intake on it." },
  { id: "riv-koaie", name: "Koaiʻe Stream", region: "West", lat: 22.10728, lng: -159.57801, blurb: "Cuts a long side canyon into Waimea Canyon." },
  { id: "riv-waialae", name: "Waiʻalae Stream", region: "West", lat: 22.08308, lng: -159.58579, blurb: "Joins the Waimea in the middle canyon." },
]);

const ditches = group("ditch", [
  { id: "dit-kikiaola", name: "Kīkīaola (Menehune Ditch)", region: "West", lat: 21.97385, lng: -159.65677, blurb: "A pre-contact ʻauwai lined with cut and fitted stone, also called Peʻekauaʻi Ditch.",
    history: "Tradition says Ola, chief of Waimea, had the Menehune build it in a single night, each bringing one stone. It carried river water to the taro of lower Waimea Valley. Vancouver described it in 1792. Dressed, jointed stone like this is known from no other Hawaiian aqueduct. Road building around 1920 buried most of the wall; about 100 feet can be seen.", sources: [S.menehune] },
  { id: "dit-rice", name: "Rice's Ditch (Hanamāʻulu–Līhuʻe)", region: "East", lat: 22.02317, lng: -159.38613, approx: true, blurb: "Hawaiʻi's first large-scale irrigation ditch, 1856–57.",
    history: "Drought was killing Līhuʻe Plantation's cane. Manager William Harrison Rice, a former missionary teacher, dug ten miles of ditch to bring water down from Kilohana, at a cost of $7,000. Every big plantation ditch in the islands followed from it.", sources: [S.lihue, S.ahukini] },
  { id: "dit-hanapepe", name: "Hanapēpē Ditch", region: "West", lat: 21.94784, lng: -159.58538, approx: true, blurb: "Built 1891 for the Hawaiian Sugar Co.; capacity 42 million gallons a day.",
    history: "The west side was too dry for cane without it. The ditch delivered an average of 35 million gallons a day to Makaweli and was joined by the Olokele Ditch in 1904.", sources: [S.awudp] },
  { id: "dit-olokele", name: "Olokele Ditch", region: "West", lat: 22.03356, lng: -159.55459, blurb: "Finished 1904, much of it tunneled through solid rock; still in use.",
    history: "It reached deep into Olokele Canyon and, at 66 million gallons a day, had more capacity than the Hanapēpē Ditch before it. By 1935 the two rivers together filled eight reservoirs above the Makaweli mill.", sources: [S.awudp, S.wilcox] },
  { id: "dit-kekaha", name: "Kekaha Ditch", region: "West", lat: 21.9869, lng: -159.70715, blurb: "Waimea River water to the Kekaha–Mānā plain since 1907.",
    history: "Kekaha Sugar's wells were failing from overuse. Starting in April 1906, manager H. P. Faye put about 600 Japanese and Korean tunnelers, masons and laborers on the job, and they finished in just over 14 months. It was lengthened from 20 to 28 miles in 1923 and still supplies farms and hydropower.", sources: [S.kekahaDitch, S.waimeaRiver] },
  { id: "dit-kokee", name: "Kōkeʻe Ditch", region: "West", lat: 22.06925, lng: -159.66896, blurb: "Alakaʻi Swamp headwaters to the upland cane, 1923–26.",
    history: "Starts at Mohihi Stream near 3,400 ft and runs through 48 tunnels to Puʻu Lua Reservoir. Kekaha Sugar built it to open the high fields either side of the Kōkeʻe road. The roads cut to reach it became the park's roads.", sources: [S.awudp, S.waimeaRiver, S.kekaha] },
  { id: "dit-waimea", name: "Waimea Ditch", region: "West", lat: 21.96887, lng: -159.67984, blurb: "Waimea Sugar Mill Co.'s ditch, 1903.",
    history: "A small system, about 5 million gallons a day, that also went by the older name Kīkīaola. Most of it is inactive now.", sources: [S.awudp, S.gis] },
  { id: "dit-koloa", name: "Kōloa and Wilcox Ditches", region: "South", lat: 21.92818, lng: -159.46046, blurb: "Kōloa Plantation's water, from an 1869 “water lead” on.",
    history: "The first supply was known as Dole's water lead, in 1869. The Wilcox Ditch followed in 1885 and 1893 and the Mill Ditch in 1902. In 1915 the Waiahi–Kuʻia Aqueduct brought in water from the wet side of the island.", sources: [S.awudp] },
  { id: "dit-waita", name: "Waitā Reservoir", region: "South", lat: 21.91625, lng: -159.45082, blurb: "Kōloa's marsh, turned into a reservoir in 1906.",
    history: "Kōloa Plantation planned to drain the marsh for cane in 1840 and was digging by 1856, without success. In 1900 it gave up and proposed flooding it instead. The reservoir held about 1.5 billion gallons when finished in 1906, and over 2 billion once the dam was raised in 1909.", sources: [S.waita] },
  { id: "dit-haiku", name: "Grove Farm Ditches (Haʻikū)", region: "East", lat: 21.97398, lng: -159.45687, blurb: "Upper and Lower Haʻikū Ditches, on the line of George Wilcox's early waterworks.",
    history: "Wilcox took over Grove Farm in 1864 and began cutting ditches the next year. The Halenānahu (1884) and Hulēʻia (1893) ditches came next. The upper ditch dates from 1917 and the lower from 1928–48.", sources: [S.awudp, S.grove] },
  { id: "dit-lihue", name: "Upper and Lower Līhuʻe Ditches", region: "East", lat: 22.01915, lng: -159.41812, blurb: "The later trunk lines of Līhuʻe Plantation, around Kilohana.",
    history: "Undated in the state's own plantation-ditch inventory. The upper ditch is still active; much of the lower one is not.", sources: [S.awudp, S.gis] },
  { id: "dit-eastkauai", name: "East Kauaʻi Irrigation System", region: "East", lat: 22.06549, lng: -159.40143, blurb: "The 1920s network that tied Hanalei, Wailua and Kapaʻa together.",
    history: "Līhuʻe Plantation and the East Kauaʻi Water Co. built 51 miles of ditches and tunnels, with 18 intakes, three main reservoirs and two hydropower plants. It could move 100 to 140 million gallons a day, enough for 6,000 acres around Kapaʻa, 6,500 around Kālepa and thousands more near Līhuʻe.", sources: [S.awudp] },
  { id: "dit-hanalei-tunnel", name: "Hanalei Tunnel", region: "North", lat: 22.09121, lng: -159.47125, blurb: "Carried upper Hanalei water through the mountain to the Wailua side, 1926.",
    history: "It averaged about 28 million gallons a day. The Kaʻāpoko Tunnel added another tributary in 1928. The state now lists the ditch as inactive.", sources: [S.awudp, S.gis] },
  { id: "dit-iliiliula", name: "ʻIliʻiliʻula–North Wailua Ditch", region: "East", lat: 22.04268, lng: -159.46416, blurb: "Built 1926; still feeds hydropower above Līhuʻe.",
    sources: [S.awudp, S.gis] },
  { id: "dit-kaneha", name: "Kaneha and Anahola Ditches", region: "East", lat: 22.12871, lng: -159.33289, blurb: "Makee Sugar's northern supply, about 1880–1900.",
    history: "Among the island's oldest plantation systems. They served the fields behind Keālia, and passed to Līhuʻe Plantation when it absorbed Makee in 1933–34.", sources: [S.awudp, S.hui] },
  { id: "dit-kaloko", name: "Ka Loko Ditch and Reservoir", region: "North", lat: 22.1775, lng: -159.3775, blurb: "A Kīlauea Sugar reservoir, remembered for the dam failure of 2006.",
    history: "One of a chain of reservoirs Kīlauea Sugar built, mostly around 1880–1900, on slopes with no large river to divert. After heavy rain on March 14, 2006 the earthen dam burst, and the flood killed seven people downstream.", sources: [S.awudp, S.kaloko] },
  { id: "dit-puukaele", name: "Puʻu Ka ʻEle Ditch", region: "North", lat: 22.17799, lng: -159.40387, blurb: "Part of Kīlauea Sugar's reservoir and ditch system.", sources: [S.awudp] },
  { id: "dit-wainiha", name: "Wainiha Power Ditch", region: "North", lat: 22.17634, lng: -159.57122, blurb: "Feeds the 1906 Wainiha powerhouse.",
    history: "Not an irrigation ditch itself, but it ran the irrigation. McBryde's land was dry and its water lay underground near Hanapēpē, so the company made electricity here and sent it 34 miles to drive the pumps.", sources: [S.mcbryde, S.awudp] },
  { id: "dit-koula", name: "Kōʻula Ditch", region: "West", lat: 21.94091, lng: -159.58392, blurb: "Gay & Robinson's ditch and tunnel from the upper Hanapēpē, 1948; still active.", sources: [S.awudp, S.gis] },
  { id: "dit-alexander", name: "Alexander Reservoir", region: "South", lat: 21.95902, lng: -159.52332, blurb: "McBryde Sugar's mountain reservoir, finished 1932.",
    history: "The dam was being built by hydraulic fill, washing earth into place, when it gave way in March 1930 at a height of 95 feet. Six workers died. It was rebuilt and is still in service, with a small hydro plant below.", sources: [S.alexander, S.awudp] },
]);

const drains = group("drain", [
  { id: "drn-mana", name: "Mānā Swamp Drains", region: "West", lat: 22.02706, lng: -159.76561, blurb: "The grid of canals that keeps the Mānā Plain dry.",
    history: "About 1,700 acres here were wetland. Valdemar Knudsen cut the first ditch through to the ocean, at Waiele, and planted cane at Kekaha in 1878. H. P. Faye of Kekaha Sugar designed the larger canal system, and by the 1930s nearly the whole swamp was in cane. About 200 acres of wetland habitat remain.", sources: [S.mana, S.kekaha, { label: "DLNR: Mānā Plains", url: "https://dlnr.hawaii.gov/forestry/frs/reserves/kauai/mana-plains/" }] },
  { id: "drn-nohili", name: "Nohili Ditch and Pumps", region: "West", lat: 22.06247, lng: -159.77208, approx: true, blurb: "Northern outlet of the Mānā drains.",
    history: "Much of the plain sits too low to drain by itself. Pumps at Nohili and Kawaiʻele lift the water into outlet canals, and have to keep running: if they stop, groundwater rises into the root zone.", sources: [S.mana] },
  { id: "drn-nakeikielima", name: "Nākeikiʻelima Canal", region: "West", lat: 21.97314, lng: -159.73177, blurb: "Drain at the Kekaha end of the plain.", sources: [S.gis] },
  { id: "drn-koloa", name: "Kōloa Marsh", region: "South", lat: 21.9108, lng: -159.4557, approx: true, blurb: "Fifty years of failed drainage, now under Waitā Reservoir.",
    history: "The plantation planned to drain it in 1840 and had work under way by 1856. The ground never became good cane land, and in 1906 it was flooded as a reservoir.", sources: [S.waita] },
  { id: "drn-waikaea", name: "Waikaʻea Canal", region: "East", lat: 22.07174, lng: -159.32187, blurb: "Takes water from Kapaʻa's low ground out to sea.", sources: [S.gis] },
  { id: "drn-moikeha", name: "Mōʻīkeha Canal", region: "East", lat: 22.07969, lng: -159.31568, blurb: "Kapaʻa's northern canal, beside the site of the old Makee Landing.",
    history: "Makee Sugar built its landing here in the plantation's first years. A breakwater on the canal's north side marks the spot. We found no source for when the canal itself was dug.", sources: [S.hui] },
]);

const plantations = group("plantation", [
  { id: "plt-koloa", name: "Kōloa Plantation", region: "South", lat: 21.90972, lng: -159.46917, blurb: "1835–1996. Hawaiʻi's first commercially successful sugar plantation.",
    history: "Ladd & Co. leased 980 acres from Kamehameha III in 1835 and planted 12. By 1837 the mill had made over 4,000 pounds of sugar. The stone chimney still standing belongs to the mill of 1839–41. Workers were paid in scrip good only at the plantation store, and struck without success in 1841. Ladd & Co. folded in 1844. The plantation carried on, joined Grove Farm in 1948, and milled its last cane in 1996.", sources: [S.koloaMill, { label: "Kōloa", url: "https://en.wikipedia.org/wiki/Koloa,_Hawaii" }] },
  { id: "plt-lihue", name: "Līhuʻe Plantation", region: "East", lat: 21.9745, lng: -159.3685, approx: true, blurb: "Founded 1849 by Henry Peirce, Charles Reed Bishop and William Lee.",
    history: "It had a steam-powered mill by 1853, among the first in the islands, and dug the first large irrigation ditch in 1856–57. Paul Isenberg managed it from 1862 to 1878 and recruited German workers, whose settlement gave German Hill its name. It bought Makee Sugar in 1910 and Princeville with W. F. Sanborn in 1916.", sources: [S.lihue, S.ahukini, S.german, S.princeville] },
  { id: "plt-hanamaulu", name: "Hanamāʻulu Mill", region: "East", lat: 21.9954, lng: -159.3545, approx: true, blurb: "Līhuʻe Plantation's second mill, 1877.",
    history: "Built because hauling cane to Līhuʻe by ox cart from north of Hanamāʻulu Gulch was impractical. Albert Wilcox ran this section from 1877 to 1898. Rail replaced the ox carts from 1891.", sources: [S.lihue, S.princeville] },
  { id: "plt-grovefarm", name: "Grove Farm", region: "East", lat: 21.9672, lng: -159.3722, blurb: "George N. Wilcox's plantation from 1864, named for a cleared kukui grove.",
    history: "Judge Hermann Widemann hired Wilcox in November 1864 and sold him the farm in 1870 for $12,000. Wilcox made it pay by moving water, and ran it until his death in 1933 at 93. The homestead is preserved as a museum with its buildings and furnishings.", sources: [S.wilcox, S.grove] },
  { id: "plt-princeville", name: "Princeville Plantation", region: "North", lat: 22.2085, lng: -159.4745, approx: true, blurb: "Robert Wyllie's Hanalei estate: coffee, then sugar from 1862.",
    history: "Wyllie, foreign minister to Kamehameha IV and V, bought the Rhodes coffee plantation in the 1850s. After the king, Queen Emma and their son Prince Albert stayed in 1860, he named the estate for the prince. He pulled the failing coffee, planted cane in 1862 and ordered a mill from Glasgow. The land later went to Albert Wilcox, then in 1916 to Līhuʻe Plantation and W. F. Sanborn.", sources: [S.princeville, S.titcomb] },
  { id: "plt-kilauea", name: "Kīlauea Sugar Plantation", region: "North", lat: 22.2095, lng: -159.4075, approx: true, blurb: "1877 to about 1971; one of the smallest plantations with its own mill.",
    history: "Started when Charles Titcomb sold his ranch to John Ross and Edward Adams. He stayed to build the first mill. In 1881 it opened a three-mile cane railway, usually called the first in Hawaiʻi, with Princess Liliʻuokalani driving the first spikes. Sources give its closing as 1970 or 1971.", sources: [S.titcomb, S.kilauea] },
  { id: "plt-makee", name: "Makee Sugar Co. (Keālia)", region: "East", lat: 22.1003, lng: -159.3063, approx: true, blurb: "Founded 1877 at Kapaʻa by Capt. James Makee.",
    history: "King Kalākaua gave Makee the mill concession and sent his own Hui Kawaihau to grow cane for it. Makee died in 1878 and his son-in-law, Col. Zephaniah Spalding, took over and started the neighboring Keālia plantation. Līhuʻe Plantation gained control in 1910, bought the rest in 1933 and dismantled the mill in 1934.", sources: [S.hui, S.lihue] },
  { id: "plt-huikawaihau", name: "Hui Kawaihau", region: "East", lat: 22.0968, lng: -159.3604, approx: true, blurb: "King Kalākaua's cooperative cane growers at Kapahi, 1877–81.",
    history: "It began as Prince Leleiōhoku's choral society. After the prince died in 1877 the king turned it into a business and paid its passage to Kauaʻi. The first crop netted $17,000. Within four years the members had drifted away and the land passed to Spalding.", sources: [S.hui] },
  { id: "plt-kipu", name: "Kīpū Plantation", region: "East", lat: 21.9408, lng: -159.4211, approx: true, blurb: "William Hyde Rice's ranch and cane land, from 1881.",
    history: "Rice bought the Kīpū ahupuaʻa from Princess Ruth Keʻelikōlani and ran both cattle and cane. Queen Liliʻuokalani appointed him in 1891 as what proved to be Kauaʻi's last governor. Kīpū was still one of eleven working plantations in 1933.", sources: [S.kipu, S.camps] },
  { id: "plt-eleele", name: "ʻEleʻele Plantation", region: "South", lat: 21.905, lng: -159.5828, approx: true, blurb: "August Dreier and the McBryde family's plantation.",
    history: "Dreier, a German mechanic, bought a half interest in the lease in 1876, in partnership with Mrs. McBryde, who owned the land. He sold out for half a million dollars when it was folded into McBryde Sugar.", sources: [S.dreier, S.mcbryde] },
  { id: "plt-mcbryde", name: "McBryde Sugar Co.", region: "South", lat: 21.898, lng: -159.558, approx: true, blurb: "Formed 1899 from ʻEleʻele Plantation, the McBryde Estate and Kōloa Agricultural Co.",
    history: "It housed some 1,050 Japanese contract laborers in its first year and opened a new mill at Numila in 1901. Short of surface water, it relied on pumps and the Wainiha power plant, and in 1908 fought the “McBryde–Kōloa War” over ʻŌmaʻo Stream. Kauaʻi Coffee grows on its land today.", sources: [S.mcbryde, S.awudp] },
  { id: "plt-makaweli", name: "Hawaiian Sugar Co. (Makaweli / Olokele)", region: "West", lat: 21.9198, lng: -159.6245, approx: true, blurb: "The big west-side plantation, later Olokele Sugar.",
    history: "Set up by partners in a Scottish firm of sugar-machinery makers after the reciprocity treaty, and taken over by Alexander & Baldwin in 1889. Railroad building began in 1891, the same year as the Hanapēpē Ditch. C. Brewer renamed it Olokele in 1941, and Gay & Robinson bought it in 1994.", sources: [S.hsco, S.awudp] },
  { id: "plt-gayrobinson", name: "Gay & Robinson", region: "West", lat: 21.9335, lng: -159.6478, approx: true, blurb: "About 1880 to 2009. The last sugar plantation on Kauaʻi.",
    history: "Cousins Francis Gay and Aubrey Robinson formed the partnership around 1880 to grow cane and raise cattle on the Makaweli land their grandmother, Eliza Sinclair, bought in 1865. Their final harvest in 2009 ended 174 years of commercial sugar on the island.", sources: [S.gay, S.hsco] },
  { id: "plt-waimea", name: "Waimea Sugar Mill Co.", region: "West", lat: 21.9587, lng: -159.6759, approx: true, blurb: "The Faye family's small mill beside Waimea town.",
    history: "It built the Waimea Ditch in 1903. George Ewart Jr., an engineer, became manager in 1914. It was still among the island's eleven plantations in 1933.", sources: [S.awudp, { label: "Garden Island: George Ewart", url: `${TGI}375137` }, S.camps] },
  { id: "plt-kekaha", name: "Kekaha Sugar Co.", region: "West", lat: 21.9678, lng: -159.7107, blurb: "First cane 1878; incorporated 1898.",
    history: "Valdemar Knudsen's drained marsh grew the first crop. Around 1880 the Isenberg and Wilcox brothers built a mill, and three separate growers supplied it until they merged as Kekaha Sugar in 1898 under H. P. Faye. It survived on engineering: drains for the swamp, then the Kekaha and Kōkeʻe ditches for the dry slopes.", sources: [S.kekaha, S.mana, S.kekahaDitch] },
]);

const industries = group("industry", [
  { id: "ind-sandalwood", name: "Sandalwood Trade", region: "West", lat: 21.9517, lng: -159.6642, approx: true, blurb: "Kauaʻi's first export boom, about 1810–1830.",
    history: "King Kaumualiʻi held the monopoly here and traded ʻiliahi to New England ships bound for Canton. Commoners were ordered into the mountains to cut and haul it, and farms went untended; people starved. Georg Schäffer of the Russian-American Company won Kaumualiʻi's backing in 1816, sandalwood and a fort included, and was expelled in 1817.", sources: [S.sandalwood, S.landing] },
  { id: "ind-whaling", name: "Whaling Port, Kōloa Landing", region: "South", lat: 21.879, lng: -159.4686, blurb: "By the mid-1800s, Hawaiʻi's third whaling port after Honolulu and Lāhainā.",
    history: "Ships came for water, firewood, salt, beef and sweet potatoes. George Charman of Kōloa supplied captains with everything from goats to oranges and molasses. It was the only Kauaʻi port of entry for foreign goods, and kept busy with sugar freight until about 1912.", sources: [S.landing, S.whaling] },
  { id: "ind-waimea-provisions", name: "Waimea Provisioning", region: "West", lat: 21.9555, lng: -159.6695, approx: true, blurb: "Kauaʻi's first port of call for traders and whalers.",
    history: "Whalers were restocking here by 1826. The open roadstead was dangerous: the whaler Jefferson was lost on the reef in 1842 with 2,560 barrels of oil. Ships gradually moved to Kōloa.", sources: [S.whaling, S.landing, { label: "Economic history of Kauaʻi", url: "https://en.wikipedia.org/wiki/Economic_history_of_Kaua%CA%BBi" }] },
  { id: "ind-salt", name: "Hanapēpē Salt Pans", region: "West", lat: 21.9012, lng: -159.6085, approx: true, blurb: "Paʻakai made in clay pans since ancient times, and still made.",
    history: "Seawater from wells is evaporated in hand-shaped clay beds each summer. In the 1800s salt was a key trade good, because whaling ships needed it to preserve meat. Local families still work the pans, and the salt may be given or traded but not sold.", sources: [S.salt] },
  { id: "ind-coffee", name: "Hanalei Coffee", region: "North", lat: 22.2, lng: -159.474, approx: true, blurb: "Kauaʻi's first commercial coffee, 1842 to the late 1850s.",
    history: "Godfrey Rhodes and John Bernard planted 150 leased acres. By 1846 their plantation and Charles Titcomb's next door had over 100,000 trees. Then came a flood in 1847, workers leaving for the Gold Rush in 1848, drought in 1851, epidemics, and finally an aphid-borne blight.", sources: [S.princeville, S.ag1800] },
  { id: "ind-silk", name: "Kōloa Silk", region: "South", lat: 21.915, lng: -159.476, approx: true, blurb: "A mulberry and silkworm venture, 1836–40.",
    history: "Sherman Peck and Charles Titcomb leased land from Ladd & Co. and planted thousands of mulberry trees; one hill became known as Mauna Kilika, Silk Mountain. Drought, aphids, spiders and wind ended it. Titcomb tried again at Hanalei, where skilled Hawaiian women reeled the thread and silk was first exported in 1844.", sources: [S.titcomb, S.ag1800] },
  { id: "ind-kukui", name: "Kukui Oil Factory", region: "South", lat: 21.9045, lng: -159.463, approx: true, blurb: "A short-lived 1836 paint-oil works in Kōloa.",
    history: "D. H. Goodale pressed 50 gallons of kukui-nut oil a day to replace linseed oil. Paint makers kept buying linseed.", sources: [S.ag1800] },
  { id: "ind-rice", name: "Hanalei Rice", region: "North", lat: 22.2097, lng: -159.4767, blurb: "Chinese, then Japanese, farmers grew rice in old taro land from the 1860s to 1960.",
    history: "Falling Hawaiian population left taro patches empty just as South Carolina seed proved itself in 1860. Chinese farmers were leasing much of the valley by the 1880s. Hanalei led the islands in rice acreage. The Haraguchi family bought a mill here in 1924, rebuilt it after a 1930 fire, and closed it in 1960. The fields are back in taro.", sources: [S.rice, { label: "Haraguchi Rice Mill (NRHP)", url: "https://en.wikipedia.org/wiki/Haraguchi_Rice_Mill" }] },
  { id: "ind-mana-rice", name: "Mānā Rice", region: "West", lat: 22.045, lng: -159.768, approx: true, blurb: "Rice in the drained swamp, mid-1860s to 1922.",
    history: "Rice came before sugar on the wettest land, and gave way as deeper drainage made cane possible.", sources: [S.mana] },
  { id: "ind-ranch-hanalei", name: "Hanalei–Kalihiwai Ranch", region: "North", lat: 22.2087, lng: -159.4517, approx: true, blurb: "Cattle on the Princeville bluffs since 1831.",
    history: "British consul Richard Charlton leased the land from Governor Kaikioʻewa and brought in longhorns from California. The herd was 100 in 1840 and 1,800 by the time the Dudoit family bought it in 1845. They salted beef for whalers and shipped cattle to Honolulu.", sources: [S.princeville, S.whaling] },
  { id: "ind-ranch-wailua", name: "Wailua Ranch and Cotton", region: "East", lat: 22.0375, lng: -159.374, approx: true, blurb: "A German firm's ranch, and its failed cotton crop.",
    history: "Hoffschlaeger & Stapenhorst did well in the 1850s selling whalers salt beef, butter and live animals. Their cotton, planted in the valley in 1860, was ruined by the damp. August Dreier came to Kauaʻi in 1866 on a contract to put up a cotton mill near the falls.", sources: [S.ag1800, S.dreier] },
  { id: "ind-ranch-waiawa", name: "Knudsen Ranch, Waiawa", region: "West", lat: 21.9845, lng: -159.734, approx: true, blurb: "Valdemar Knudsen's cattle lands west of Kekaha.",
    history: "Knudsen, a Norwegian, arrived in 1854 and leased the Crown lands at Mānā and Kekaha. He ranched for decades before draining marsh for the district's first cane.", sources: [S.kekaha, S.ag1800] },
  { id: "ind-railroad", name: "Kīlauea Railway and Kāhili Landing", region: "North", lat: 22.2184, lng: -159.3851, approx: true, blurb: "Cane railway of 1881, running to a cable landing at Kāhili.",
    history: "Three miles of narrow-gauge track began Kauaʻi's plantation railroad era, which lasted until Līhuʻe Plantation went over to trucks around 1959–60. At Kāhili a cable sent 600 to 800 bags of sugar an hour out to waiting steamers.", sources: [S.kilauea, S.trains] },
]);

export const HISTORY_POIS: Poi[] = [
  ...watersheds,
  ...rivers,
  ...ditches,
  ...drains,
  ...plantations,
  ...industries,
];
