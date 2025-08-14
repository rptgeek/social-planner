import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Baby, Car, Sun, Umbrella, Waves, Wand2, Info, Sparkles, Filter, DollarSign, Utensils } from "lucide-react";

// --- Trip constants ---
const TRIP_START = new Date("2026-03-21");
const TRIP_END = new Date("2026-04-01");

// Family context
const FAMILY = {
  adults: 4, // you + spouse + daughter + son-in-law
  kids: [2, 5],
  stroller: true,
  vehicle: true,
};

// --- Dining picks (curated) ---
const DINING = [
  {
    area: "Anaheim (Disneyland Resort)",
    items: [
      {
        name: "Plaza Inn — Minnie & Friends Character Breakfast",
        notes: "Sit‑down buffet; great kick‑off day; advance reservation recommended.",
        links: [
          { label: "Character Dining", href: "https://disneyland.disney.go.com/dining/characters/" },
          { label: "Plaza Inn", href: "https://disneyland.disney.go.com/dining/disneyland/plaza-inn/" },
        ],
        tips: "Pick earliest seating then head to rides; share lunch later to save time/budget.",
      },
      {
        name: "Mobile Order Quick‑Service",
        notes: "Order ahead in the app; pick up at a window. Great for toddlers & minimizing lines.",
        links: [
          { label: "How it works", href: "https://disneyland.disney.go.com/guest-services/mobile-food-orders/" },
          { label: "App", href: "https://disneyland.disney.go.com/guest-services/download-disneyland-mobile-app/" },
        ],
        tips: "Place lunch orders mid‑morning and adjust pickup if naps shift.",
      },
    ],
  },
  {
    area: "La Jolla",
    items: [
      { name: "Puesto La Jolla", notes: "Casual tacos; high‑chairs; good for early dinners.", links: [{ label: "Hours", href: "https://www.eatpuesto.com/location/la-jolla/" }], tips: "Patio if weather is nice." },
      { name: "The Cottage (Breakfast)", notes: "Beloved brunch; go early or expect a short wait.", links: [{ label: "Menu", href: "https://thecottagerestaurants.com/del-mar-the-cottage-restaurants-la-jolla" }] },
      { name: "Burger Lounge", notes: "Reliable burgers & kids menu; fast counter service.", links: [{ label: "Location", href: "https://www.burgerlounge.com/locations/la-jolla" }] },
    ],
  },
  {
    area: "Coronado / Embarcadero",
    items: [
      { name: "Clayton’s Coffee Shop", notes: "Classic diner, open early; kid‑friendly comfort food.", links: [{ label: "Hours", href: "https://www.claytonscoffeeshop.com/location/claytons-coffee-shop/" }, { label: "Menu", href: "https://www.claytonscoffeeshop.com/menu/claytons-coffee-shop/" }] },
      { name: "Seaport Village Options", notes: "Cluster of casual spots — pair with Midway/Embarcadero.", links: [{ label: "Directory", href: "https://www.seaportvillage.com/directory" }] },
    ],
  },
];

// Catalog of activities with metadata
const CATALOG = [
  // Road trip & Anaheim
  { id: "drive-layton-stg", name: "Drive: Layton → St. George, UT", area: "Transit", duration: "half-day", tags: ["drive", "flex"], goodFor: ["all"], notes: "~324 miles via I‑15; plan snack + stretch stops." },
  { id: "drive-stg-anaheim", name: "Drive: St. George → Anaheim, CA", area: "Transit", duration: "half-day", tags: ["drive", "flex"], goodFor: ["all"], notes: "~381 miles via I‑15; arrive mid‑afternoon for condo check‑in." },
  { id: "disneyland", name: "Disneyland Park", area: "Anaheim", duration: "full-day", tags: ["toddler-friendly", "stroller-friendly", "rider-switch", "outdoor", "high-energy"], goodFor: ["2+", "5+"], notes: "Reserve dated tickets & Lightning Lane; arrive for rope drop; mid‑day break if naps needed.", links: { reservations: "https://disneyland.disney.go.com/", lightning: "https://disneyland.disney.go.com/lightning-lane-passes/", riderSwitch: "https://disneyland.disney.go.com/guest-services/rider-switch/", map: "https://disneyland.disney.go.com/maps/" } },
  { id: "dca", name: "Disney California Adventure", area: "Anaheim", duration: "full-day", tags: ["toddler-friendly", "stroller-friendly", "rider-switch", "outdoor", "shows"], goodFor: ["2+", "5+"], notes: "Focus on Pixar Pier + Cars Land; schedule Lightning Lanes to minimize waits.", links: { lightning: "https://disneyland.disney.go.com/lightning-lane-passes/" } },
  { id: "downtown-disney", name: "Downtown Disney + Hotel Pool Rest", area: "Anaheim", duration: "half-day", tags: ["low-walking", "flex", "food", "shopping"], goodFor: ["all"], notes: "Great arrival/recovery option; mobile order meals; easy stroller time.", links: { site: "https://disneyland.disney.go.com/destinations/downtown-disney-district/" } },
  { id: "drive-sd", name: "Drive Anaheim → San Diego (condo)", area: "Transit", duration: "half-day", tags: ["drive", "flex"], goodFor: ["all"], notes: "~97 miles / ~1.5–2 hr via I‑5. San Diego condo check‑in at 4 pm." },

  // San Diego core
  { id: "sd-zoo", name: "San Diego Zoo", area: "San Diego / Balboa Park", duration: "full-day", tags: ["toddler-friendly", "stroller-friendly", "shade", "bus-tour", "animals"], goodFor: ["all"], notes: "Start with Guided Bus Tour; use Skyfari if kids up for it; lots of shaded paths.", links: { site: "https://sandiegozoowildlifealliance.org/" } },
  { id: "safari-park", name: "San Diego Zoo Safari Park (Escondido)", area: "Escondido", duration: "full-day", tags: ["animals", "safaris", "outdoor"], goodFor: ["all"], notes: "More walking and sun than the Zoo; consider Wildlife Safari add‑on (ages 3+).", links: { tickets: "https://zoo.sandiegozoo.org/tickets", safari: "https://sdzsafaripark.org/safaris/wildlife-safari" } },
  { id: "seaworld", name: "SeaWorld San Diego (optional)", area: "Mission Bay", duration: "full-day", tags: ["animals", "shows", "rides"], goodFor: ["all"], notes: "Cashless park; check showtimes and reserve animal encounters in advance.", links: { site: "https://seaworld.com/san-diego/" } },
  { id: "balboa-explorer", name: "Balboa Park Museums (Explorer Pass)", area: "Balboa Park", duration: "half-day", tags: ["indoors", "low-walking", "nap-gap", "flex"], goodFor: ["all"], notes: "Pick 1–3 museums with AC & bathrooms close; e.g., Fleet Science Center, Natural History.", links: { pass: "https://explorer.balboapark.org/" } },
  { id: "new-childrens-museum", name: "New Children’s Museum (Downtown)", area: "Downtown SD", duration: "half-day", tags: ["indoors", "toddler-friendly", "creative"], goodFor: ["all"], notes: "Hands‑on art & play. Great rain or chill‑out block.", links: { visit: "https://thinkplaycreate.org/visit/" } },
  { id: "birch", name: "Birch Aquarium (La Jolla)", area: "La Jolla", duration: "half-day", tags: ["toddler-friendly", "indoors", "touch-pools", "ocean-views"], goodFor: ["all"], notes: "Opens 9am most days; touch pools + seadragons; easy stroller access.", links: { site: "https://aquarium.ucsd.edu/plan-your-visit" } },
  { id: "la-jolla-cove", name: "La Jolla Cove + Seals", area: "La Jolla", duration: "half-day", tags: ["outdoor", "scenic", "flex"], goodFor: ["all"], notes: "Short coastal strolls; watch seals/sea lions from walkway; bring windbreakers." },
  { id: "trolley-tour", name: "Old Town Trolley Hop‑On/Hop‑Off", area: "Downtown/Coronado", duration: "half-day", tags: ["bus-tour", "low-walking", "scenic"], goodFor: ["all"], notes: "Narrated city overview with 11 stops; easy on/off with kids.", links: { site: "https://www.trolleytours.com/san-diego/hop-on-hop-off" } },
  { id: "uss-midway", name: "USS Midway Museum", area: "Downtown SD", duration: "half-day", tags: ["history", "indoors+outdoors", "audio-tour"], goodFor: ["5+"], notes: "Open ~10–5; strollers allowed on most decks; quiet nooks for kid breaks.", links: { site: "https://www.midway.org/visit/know-before-you-go" } },
  { id: "seaport", name: "Seaport Village + Embarcadero Stroll", area: "Downtown SD", duration: "half-day", tags: ["outdoor", "food", "low-walking", "sunset"], goodFor: ["all"], notes: "Pair with USS Midway; playgrounds + grassy areas nearby." },
  { id: "waterfront-park", name: "Waterfront Park Splash Pads", area: "Downtown SD", duration: "half-day", tags: ["toddler-friendly", "outdoor", "splash"], goodFor: ["all"], notes: "Interactive fountains (most days); bring towels/swim diapers.", links: { park: "https://www.sdparks.org/content/sdparks/en/park-pages/Waterfront.html" } },
  { id: "coronado", name: "Coronado Beach + Hotel del Coronado", area: "Coronado", duration: "half-day", tags: ["beach", "outdoor", "sunset"], goodFor: ["all"], notes: "Wide flat sand ideal for kids; parking fills on weekends—arrive early or late." },
  { id: "belmont", name: "Belmont Park (Mission Beach)", area: "Mission Beach", duration: "half-day", tags: ["rides", "arcade", "beach"], goodFor: ["all"], notes: "Historic beachfront amusement park; flexible ride wristbands.", links: { site: "https://www.belmontpark.com/" } },
  { id: "torrey-pines", name: "Torrey Pines State Natural Reserve", area: "La Jolla/Del Mar", duration: "half-day", tags: ["scenic", "short-hikes"], goodFor: ["all"], notes: "Short bluff trails with ocean views; choose easy loops with kids.", links: { site: "https://www.parks.ca.gov/torreypines" } },
  { id: "condo-day", name: "Beach/Condo Flex Day", area: "Your Beach Condo", duration: "flex-day", tags: ["rest", "laundry", "groceries", "sunset"], goodFor: ["all"], notes: "Buffer day for naps, groceries, laundry, and sandcastle time." },
];

// Suggested plan matching your boundaries
const DEFAULT_PLAN = [
  { date: "2026-03-21", items: ["drive-layton-stg"], label: "Drive to St. George", note: "Leave Layton AM; arrive afternoon" },
  { date: "2026-03-22", items: ["drive-stg-anaheim", "downtown-disney"], label: "Arrive Anaheim (Condo)", note: "Condo near Disneyland" },
  { date: "2026-03-23", items: ["disneyland"], label: "Disneyland (Mon)", note: "Nap 1–3 pm; Rope drop" },
  { date: "2026-03-24", items: ["dca"], label: "California Adventure (Tue)", note: "Nap 1–3 pm" },
  { date: "2026-03-25", items: ["downtown-disney", "drive-sd"], label: "Downtown Disney AM → San Diego PM", note: "SD condo check‑in 4 pm" },
  { date: "2026-03-26", items: ["sd-zoo"], label: "San Diego Zoo", note: "Bus tour first; shaded paths" },
  { date: "2026-03-27", items: ["trolley-tour", "seaport"], label: "City Overview + Embarcadero", note: "Hop‑on/off with kids" },
  { date: "2026-03-28", items: ["birch", "la-jolla-cove"], label: "Birch Aquarium + La Jolla Cove", note: "Late start" },
  { date: "2026-03-29", items: ["safari-park"], label: "Safari Park (Escondido)", note: "More walking; bring hats" },
  { date: "2026-03-30", items: ["seaworld"], label: "SeaWorld or Beach Flex", note: "Check shows; naps break" },
  { date: "2026-03-31", items: ["condo-day", "coronado"], label: "Beach Day + Coronado Sunset", note: "Laundry + sandcastles" },
  { date: "2026-04-01", items: ["departure"], label: "Depart", note: "Pack snacks" },
];

function fmt(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function between(start, end) {
  const out = [];
  const d = new Date(start);
  while (d <= end) {
    out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

const DayCard = ({ day, plan, setPlan, catalog, filters }) => {
  const id = day.toISOString().slice(0, 10);
  const entry = plan.find((p) => p.date === id) || { date: id, items: [], label: "", note: "" };

  const removeItem = (itemId) => {
    setPlan((prev) => prev.map((p) => p.date === id ? { ...p, items: p.items.filter((i) => i !== itemId) } : p));
  };

  const addItem = (itemId) => {
    if (!entry.items.includes(itemId)) {
      setPlan((prev) => prev.map((p) => p.date === id ? { ...p, items: [...p.items, itemId] } : p));
    }
  };

  const setLabel = (value) => {
    setPlan((prev) => prev.map((p) => p.date === id ? { ...p, label: value } : p));
  };
  const setNote = (value) => {
    setPlan((prev) => prev.map((p) => p.date === id ? { ...p, note: value } : p));
  };

  const available = catalog.filter((c) => {
    if (filters.tag && !c.tags.includes(filters.tag)) return false;
    if (filters.area && c.area !== filters.area) return false;
    return true;
  });

  return (
    <div className="bg-white/90 rounded-2xl shadow p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          <div className="font-semibold">{fmt(id)}</div>
        </div>
        <input
          value={entry.label || ""}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label this day"
          className="text-sm border rounded-lg px-2 py-1 w-48"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <div className="text-sm font-medium mb-2">Planned</div>
          {entry.items.length === 0 && (
            <div className="text-sm text-gray-500">No items yet. Add from the list →</div>
          )}
          <div className="flex flex-col gap-2">
            {entry.items.map((iid) => {
              const item = catalog.find((c) => c.id === iid);
              if (!item) return null;
              return (
                <motion.div key={iid} layout className="border rounded-xl p-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.area} • {item.duration.replace("-", " ")}</div>
                    <div className="text-xs text-gray-600 mt-1">{item.notes}</div>
                    {item.links && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {Object.entries(item.links).map(([k, v]) => (
                          <a key={k} href={v} target="_blank" className="text-xs underline text-blue-700 hover:text-blue-900">
                            {k}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={() => removeItem(iid)} className="text-sm px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200">Remove</button>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="text-sm font-medium mb-2 flex items-center gap-2"><Filter className="w-4 h-4"/>Add from catalog</div>
          <div className="flex flex-col gap-2 max-h-72 overflow-auto pr-1">
            {available.map((item) => (
              <div key={item.id} className="border rounded-xl p-3 flex items-start justify-between gap-3 bg-white">
                <div>
                  <div className="font-medium">{item.name}</div>
                  <div className="text-xs text-gray-500">{item.area} • {item.duration.replace("-", " ")}</div>
                  <div className="text-xs text-gray-600 mt-1 line-clamp-2">{item.notes}</div>
                </div>
                <button onClick={() => addItem(item.id)} className="text-sm px-2 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200">Add</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs text-gray-600 mb-1">Day notes / nap window</div>
        <input
          value={entry.note || ""}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g., Nap 1:00–3:00 pm, rain backup: Fleet Science Center"
          className="w-full border rounded-lg p-2 text-sm"
        />
      </div>
    </div>
  );
};

const BudgetPlanner = ({ plan }) => {
  // Counts based on plan
  const disneyDays = plan.reduce((n, p) => n + p.items.filter((i) => i === "disneyland" || i === "dca").length, 0);
  const legoDays = plan.reduce((n, p) => n + p.items.filter((i) => i === "legoland").length, 0);
  const zooDays = plan.reduce((n, p) => n + p.items.filter((i) => i === "sd-zoo").length, 0);
  const seaworldDays = plan.reduce((n, p) => n + p.items.filter((i) => i === "seaworld").length, 0);

  const [inputs, setInputs] = useState({
    // Tickets — current public ballparks as of Aug 2025; edit when you purchase
    disneyAdult: 169, disneyChild: 159, // Disneyland 1‑day 1‑park varies by date
    legoAdult: 119, legoChild: 109,     // LEGOLAND front‑gate starts at $119; online often less
    zooAdult: 76, zooChild: 66,         // San Diego Zoo Any Day 1‑Day Pass
    seaworldAdult: 90, seaworldChild: 90, // SeaWorld promo‑dependent
    // Parking & transport
    disneyParkingPerDay: 35, otherParkingPerDay: 20,
    // Miles: Layton→St. George (324) + St. George→Anaheim (381) + Anaheim→San Diego (97) + local ~200
    milesTotal: 1002, mpg: 22, gasPerGallon: 4.3, // blended UT/CA avg
    // Food
    quickServicePerAdult: 22, quickServicePerChild: 12, tableServicePerAdult: 38, tableServicePerChild: 18,
    quickMealsPerDay: 1, tableMealsPerTrip: 3, groceries: 220, snacksMisc: 140,
    souvenirs: 250,
  });

  const party = { adults: FAMILY.adults, kids: FAMILY.kids.length };
  const set = (k, v) => setInputs((x) => ({ ...x, [k]: v }));

  const tix =
    disneyDays * (party.adults * inputs.disneyAdult + party.kids * inputs.disneyChild) +
    legoDays * (party.adults * inputs.legoAdult + party.kids * inputs.legoChild) +
    zooDays * (party.adults * inputs.zooAdult + party.kids * inputs.zooChild) +
    seaworldDays * (party.adults * inputs.seaworldAdult + party.kids * inputs.seaworldChild);

  const parkingDays = disneyDays + legoDays + zooDays + seaworldDays;
  const parking = disneyDays * inputs.disneyParkingPerDay + (parkingDays - disneyDays) * inputs.otherParkingPerDay;

  const fuel = (inputs.milesTotal / inputs.mpg) * inputs.gasPerGallon;

  const foodQuick = (party.adults * inputs.quickServicePerAdult + party.kids * inputs.quickServicePerChild) * inputs.quickMealsPerDay * plan.length;
  const foodTable = (party.adults * inputs.tableServicePerAdult + party.kids * inputs.tableServicePerChild) * inputs.tableMealsPerTrip;
  const food = foodQuick + foodTable + inputs.groceries + inputs.snacksMisc;

  const grand = Math.round(tix + parking + fuel + food + inputs.souvenirs);

  return (
    <div className="bg-white/90 rounded-2xl shadow p-4">
      <div className="flex items-center gap-2 mb-2">
        <DollarSign className="w-4 h-4"/>
        <div className="font-semibold">Budget planner (editable estimates)</div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-3">
          <div className="text-sm font-medium">Tickets (enter current prices)</div>
          {[
            ["Disney adult", "disneyAdult"], ["Disney child (3-9)", "disneyChild"],
            ["LEGOLAND adult", "legoAdult"], ["LEGOLAND child", "legoChild"],
            ["Zoo adult", "zooAdult"], ["Zoo child", "zooChild"],
            ["SeaWorld adult", "seaworldAdult"], ["SeaWorld child", "seaworldChild"],
          ].map(([label, key]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span>{label}</span>
              <input type="number" className="w-24 border rounded-lg px-2 py-1"
                     value={inputs[key]} onChange={(e) => set(key, Number(e.target.value))} />
            </label>
          ))}
        </div>
        <div className="space-y-3">
          <div className="text-sm font-medium">Transport & parking</div>
          {[
            ["Disney parking / day", "disneyParkingPerDay"],
            ["Other parking / day", "otherParkingPerDay"],
            ["Total trip miles", "milesTotal"],
            ["Vehicle mpg", "mpg"],
            ["Gas $/gal", "gasPerGallon"],
          ].map(([label, key]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span>{label}</span>
              <input type="number" className="w-24 border rounded-lg px-2 py-1"
                     value={inputs[key]} onChange={(e) => set(key, Number(e.target.value))} />
            </label>
          ))}
          <div className="text-xs text-gray-600">Miles prefilled assumes Layton→St. George→Anaheim→San Diego plus local exploring—tweak for accuracy.</div>
        </div>
        <div className="space-y-3">
          <div className="text-sm font-medium">Food & extras</div>
          {[
            ["Quick‑service $/adult", "quickServicePerAdult"],
            ["Quick‑service $/child", "quickServicePerChild"],
            ["Quick‑meals per day", "quickMealsPerDay"],
            ["Table‑service $/adult", "tableServicePerAdult"],
            ["Table‑service $/child", "tableServicePerChild"],
            ["# table‑service meals (trip)", "tableMealsPerTrip"],
            ["Groceries (trip)", "groceries"],
            ["Snacks & misc (trip)", "snacksMisc"],
            ["Souvenirs (trip)", "souvenirs"],
          ].map(([label, key]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span>{label}</span>
              <input type="number" className="w-28 border rounded-lg px-2 py-1"
                     value={inputs[key]} onChange={(e) => set(key, Number(e.target.value))} />
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4">
        <div className="p-3 rounded-xl bg-indigo-50 border">
          <div className="text-xs text-gray-600">Ticket total</div>
          <div className="text-xl font-semibold">${Math.round(tix).toLocaleString()}</div>
        </div>
        <div className="p-3 rounded-xl bg-sky-50 border">
          <div className="text-xs text-gray-600">Parking</div>
          <div className="text-xl font-semibold">${Math.round(parking).toLocaleString()}</div>
        </div>
        <div className="p-3 rounded-xl bg-emerald-50 border">
          <div className="text-xs text-gray-600">Fuel</div>
          <div className="text-xl font-semibold">${Math.round(fuel).toLocaleString()}</div>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 border">
          <div className="text-xs text-gray-600">Food + extras</div>
          <div className="text-xl font-semibold">${Math.round(food + inputs.souvenirs).toLocaleString()}</div>
        </div>
      </div>

      <div className="mt-4 p-4 rounded-2xl bg-gray-900 text-white flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-200">Estimated trip total</div>
          <div className="text-2xl font-bold">${grand.toLocaleString()}</div>
        </div>
        <div className="text-xs max-w-md text-gray-300">
          Pricing fluctuates by date and promos. Confirm current ticket prices on official sites before purchase and adjust the inputs here.
        </div>
      </div>
    </div>
  );
};

const DiningPanel = () => (
  <div className="bg-white/90 rounded-2xl shadow p-4">
    <div className="flex items-center gap-2 mb-2">
      <Utensils className="w-4 h-4"/>
      <div className="font-semibold">Dining picks (kid‑friendly)</div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {DINING.map((group) => (
        <div key={group.area} className="border rounded-2xl p-4">
          <div className="font-medium mb-2">{group.area}</div>
          <div className="flex flex-col gap-3">
            {group.items.map((d) => (
              <div key={d.name} className="bg-white rounded-xl p-3 border">
                <div className="font-medium">{d.name}</div>
                <div className="text-xs text-gray-600 mt-0.5">{d.notes}</div>
                {d.tips && <div className="text-xs text-gray-700 mt-1">Tip: {d.tips}</div>}
                <div className="flex flex-wrap gap-2 mt-2">
                  {d.links?.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" className="text-xs underline text-blue-700 hover:text-blue-900">{l.label}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function App() {
  const days = useMemo(() => between(TRIP_START, TRIP_END), []);
  const [plan, setPlan] = useState(DEFAULT_PLAN);
  const [filters, setFilters] = useState({ tag: "", area: "" });

  const tagOptions = Array.from(new Set(CATALOG.flatMap((c) => c.tags))).sort();
  const areaOptions = Array.from(new Set(CATALOG.map((c) => c.area)));

  const reset = () => setPlan(DEFAULT_PLAN);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-sky-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
              <Sparkles className="w-6 h-6"/> SoCal Family Trip Planner
            </h1>
            <p className="text-gray-600">Mar 21 – Apr 1, 2026 • Layton→St. George→Anaheim→San Diego • Party of 6 (4 adults, kids 2 & 5)</p>
            <div className="flex flex-wrap gap-2 text-xs mt-2 text-gray-700">
              <span className="inline-flex items-center gap-1"><Baby className="w-3 h-3"/>Toddler‑friendly</span>
              <span className="inline-flex items-center gap-1"><Car className="w-3 h-3"/>Have vehicle</span>
              <span className="inline-flex items-center gap-1"><Sun className="w-3 h-3"/>Mild spring weather</span>
              <span className="inline-flex items-center gap-1"><Umbrella className="w-3 h-3"/>Rain‑safe backups</span>
              <span className="inline-flex items-center gap-1"><Waves className="w-3 h-3"/>Beach condo base</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={reset} className="px-3 py-2 rounded-xl bg-white shadow hover:bg-gray-50">Reset plan</button>
            <a href="#budget" className="px-3 py-2 rounded-xl bg-indigo-600 text-white shadow hover:bg-indigo-700 flex items-center gap-2"><DollarSign className="w-4 h-4"/>Budget</a>
            <a href="#dining" className="px-3 py-2 rounded-xl bg-emerald-600 text-white shadow hover:bg-emerald-700 flex items-center gap-2"><Utensils className="w-4 h-4"/>Dining</a>
            <a href="#tips" className="px-3 py-2 rounded-xl bg-sky-600 text-white shadow hover:bg-sky-700">Key tips</a>
          </div>
        </header>

        {/* Filters */}
        <section className="bg-white/90 rounded-2xl shadow p-4">
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4"/>
            <div className="font-medium">Quick filters</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            <div>
              <div className="text-xs text-gray-600 mb-1">Tag</div>
              <select value={filters.tag} onChange={(e) => setFilters((f) => ({ ...f, tag: e.target.value }))} className="w-full border rounded-lg p-2">
                <option value="">All</option>
                {tagOptions.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <div className="text-xs text-gray-600 mb-1">Area</div>
              <select value={filters.area} onChange={(e) => setFilters((f) => ({ ...f, area: e.target.value }))} className="w-full border rounded-lg p-2">
                <option value="">All</option>
                {areaOptions.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <a href="#catalog" className="text-sm underline">Jump to full catalog</a>
            </div>
          </div>
        </section>

        {/* Planner grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {days.map((d) => (
            <DayCard key={d.toISOString()} day={d} plan={plan} setPlan={setPlan} catalog={CATALOG} filters={filters} />
          ))}
        </section>

        {/* Budget */}
        <section id="budget">
          <BudgetPlanner plan={plan} />
        </section>

        {/* Dining */}
        <section id="dining">
          <DiningPanel />
        </section>

        {/* Catalog */}
        <section id="catalog" className="bg-white/90 rounded-2xl shadow p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wand2 className="w-4 h-4"/>
            <div className="font-semibold">Activity catalog</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {CATALOG.map((c) => (
              <div key={c.id} className="border rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{c.name}</div>
                  <span className="text-xs text-gray-500">{c.area}</span>
                </div>
                <div className="text-xs text-gray-600">{c.notes}</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {c.tags.map((t) => (
                    <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 border">{t}</span>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-2">
                  <button onClick={() => {
                    const first = plan.find((p) => !p.items.includes(c.id));
                    if (first) {
                      const updated = plan.map((p) => p.date === first.date ? { ...p, items: [...p.items, c.id] } : p);
                      setPlan(updated);
                    }
                  }} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-sm hover:bg-indigo-700">Add to earliest day</button>
                  <div className="flex gap-2">
                    {c.links && Object.entries(c.links).map(([k, v]) => (
                      <a key={k} href={v} target="_blank" className="text-xs underline text-blue-700 hover:text-blue-900">{k}</a>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tips & Logistics */}
        <section id="tips" className="bg-white/90 rounded-2xl shadow p-4">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4"/>
            <div className="font-semibold">Key tips & logistics</div>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
            <li>Disneyland: book dated tickets + park reservations and consider Lightning Lane passes for shorter waits. Use Rider Switch for adult swaps on height‑restricted rides.</li>
            <li>Rope drop strategy: arrive 30–45 min before park open; do 2–3 headliners before lines swell; break mid‑day for naps/pool.</li>
            <li>Drive Anaheim → San Diego: ~97 miles (~1.5–2 hr) via I‑5. Time your drive outside rush hours; car seats ready for kids.</li>
            <li>Weather (late March): mild—highs mid‑60s to low‑70s most days; mornings/evenings cool. Pack layers + light rain shells just in case.</li>
            <li>Rain backups: Balboa Park museums (Explorer Pass), Birch Aquarium, New Children’s Museum.</li>
            <li>Beach days: wind can pick up; bring kites, sand toys, and a small pop‑up shade.</li>
          </ul>
        </section>

        <footer className="text-xs text-gray-500 text-center py-6">
          Built for your family trip. Tweak days, nap windows, budget inputs, and open official links for current hours & tickets.
        </footer>
      </div>
    </div>
  );
}
