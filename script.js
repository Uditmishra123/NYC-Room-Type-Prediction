const API_URL = "https://nyc-room-type-prediction-70z5.onrender.com/"; // change after deploying
const NEIGHBOURHOODS = ["Allerton", "Arden Heights", "Arrochar", "Arverne", "Astoria", "Bath Beach", "Battery Park City", "Bay Ridge", "Bay Terrace", "Bay Terrace, Staten Island", "Baychester", "Bayside", "Bayswater", "Bedford-Stuyvesant", "Belle Harbor", "Bellerose", "Belmont", "Bensonhurst", "Bergen Beach", "Boerum Hill", "Borough Park", "Breezy Point", "Briarwood", "Brighton Beach", "Bronxdale", "Brooklyn Heights", "Brownsville", "Bull's Head", "Bushwick", "Cambria Heights", "Canarsie", "Carroll Gardens", "Castle Hill", "Castleton Corners", "Chelsea", "Chinatown", "City Island", "Civic Center", "Claremont Village", "Clason Point", "Clifton", "Clinton Hill", "Co-op City", "Cobble Hill", "College Point", "Columbia St", "Concord", "Concourse", "Concourse Village", "Coney Island", "Corona", "Crown Heights", "Cypress Hills", "DUMBO", "Ditmars Steinway", "Dongan Hills", "Douglaston", "Downtown Brooklyn", "Dyker Heights", "East Elmhurst", "East Flatbush", "East Harlem", "East Morrisania", "East New York", "East Village", "Eastchester", "Edenwald", "Edgemere", "Elmhurst", "Eltingville", "Emerson Hill", "Far Rockaway", "Fieldston", "Financial District", "Flatbush", "Flatiron District", "Flatlands", "Flushing", "Fordham", "Forest Hills", "Fort Greene", "Fort Hamilton", "Fresh Meadows", "Glendale", "Gowanus", "Gramercy", "Graniteville", "Grant City", "Gravesend", "Great Kills", "Greenpoint", "Greenwich Village", "Grymes Hill", "Harlem", "Hell's Kitchen", "Highbridge", "Hollis", "Holliswood", "Howard Beach", "Howland Hook", "Huguenot", "Hunts Point", "Inwood", "Jackson Heights", "Jamaica", "Jamaica Estates", "Jamaica Hills", "Kensington", "Kew Gardens", "Kew Gardens Hills", "Kingsbridge", "Kips Bay", "Laurelton", "Lighthouse Hill", "Little Italy", "Little Neck", "Long Island City", "Longwood", "Lower East Side", "Manhattan Beach", "Marble Hill", "Mariners Harbor", "Maspeth", "Melrose", "Middle Village", "Midland Beach", "Midtown", "Midwood", "Mill Basin", "Morningside Heights", "Morris Heights", "Morris Park", "Morrisania", "Mott Haven", "Mount Eden", "Mount Hope", "Murray Hill", "Navy Yard", "Neponsit", "New Brighton", "New Dorp", "New Dorp Beach", "New Springville", "NoHo", "Nolita", "North Riverdale", "Norwood", "Oakwood", "Olinville", "Ozone Park", "Park Slope", "Parkchester", "Pelham Bay", "Pelham Gardens", "Port Morris", "Port Richmond", "Prince's Bay", "Prospect Heights", "Prospect-Lefferts Gardens", "Queens Village", "Randall Manor", "Red Hook", "Rego Park", "Richmond Hill", "Ridgewood", "Riverdale", "Rockaway Beach", "Roosevelt Island", "Rosebank", "Rosedale", "Rossville", "Schuylerville", "Sea Gate", "Sheepshead Bay", "Shore Acres", "Silver Lake", "SoHo", "Soundview", "South Beach", "South Ozone Park", "South Slope", "Springfield Gardens", "Spuyten Duyvil", "St. Albans", "St. George", "Stapleton", "Stuyvesant Town", "Sunnyside", "Sunset Park", "Theater District", "Throgs Neck", "Todt Hill", "Tompkinsville", "Tottenville", "Tremont", "Tribeca", "Two Bridges", "Unionport", "University Heights", "Upper East Side", "Upper West Side", "Van Nest", "Vinegar Hill", "Wakefield", "Washington Heights", "West Brighton", "West Farms", "West Village", "Westchester Square", "Westerleigh", "Whitestone", "Williamsbridge", "Williamsburg", "Willowbrook", "Windsor Terrace", "Woodhaven", "Woodlawn", "Woodside"];
const CLASSES = ["Entire home/apt", "Private room", "Shared room"]; // same order as model.classes_
const SPOTS = {
  "Manhattan": [40.758, -73.985, "Midtown"],
  "Brooklyn": [40.714, -73.956, "Williamsburg"],
  "Queens": [40.764, -73.923, "Astoria"],
  "Bronx": [40.850, -73.884, "Fordham"],
  "Staten Island": [40.627, -74.077, "St. George"]
};

const $ = id => document.getElementById(id);
const form = $("form"), f = form.elements, canvas = $("map"), ctx = canvas.getContext("2d");
const BOX = { west: -74.27, east: -73.69, south: 40.49, north: 40.92 };
const toX = lon => (lon - BOX.west) / (BOX.east - BOX.west) * canvas.width;
const toY = lat => (BOX.north - lat) / (BOX.north - BOX.south) * canvas.height;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

Object.keys(SPOTS).forEach(g => $("group").add(new Option(g)));
$("windows").innerHTML = "<i></i>".repeat(48);

function fillHoods() {
  $("hoods").replaceChildren(...NEIGHBOURHOODS.map(n => new Option(n)));
}
function choose(group) {
  const [lat, lon, hood] = SPOTS[group];
  $("group").value = group;
  $("hood").value = hood;
  f.latitude.value = lat;
  f.longitude.value = lon;
}
function labels() {
  $("priceOut").value = "$" + f.price.value;
  $("availOut").value = f.availability_365.value;
}

// Animated radar map
function draw(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#1d2254";
  for (let i = 0; i <= 600; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 520);
    ctx.moveTo(0, i); ctx.lineTo(600, i);
    ctx.stroke();
  }
  ctx.font = "600 17px Figtree, sans-serif";
  for (const [name, [lat, lon]] of Object.entries(SPOTS)) {
    ctx.fillStyle = name === $("group").value ? "#ffb547" : "#4be3c1";
    ctx.beginPath(); ctx.arc(toX(lon), toY(lat), 7, 0, 7); ctx.fill();
    ctx.fillText(name, toX(lon) + 12, toY(lat) + 5);
  }
  const x = toX(+f.longitude.value), y = toY(+f.latitude.value);
  const pulse = calm ? 0.3 : (t / 1400) % 1;
  ctx.strokeStyle = `rgba(255,181,71,${1 - pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 8 + pulse * 40, 0, 7); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  requestAnimationFrame(draw);
}

canvas.addEventListener("click", e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * canvas.width / r.width;
  const y = (e.clientY - r.top) * canvas.height / r.height;
  const hit = Object.keys(SPOTS).find(g => Math.hypot(toX(SPOTS[g][1]) - x, toY(SPOTS[g][0]) - y) < 18);
  if (hit) return choose(hit);
  f.longitude.value = (BOX.west + x / canvas.width * (BOX.east - BOX.west)).toFixed(4);
  f.latitude.value = (BOX.north - y / canvas.height * (BOX.north - BOX.south)).toFixed(4);
});
$("group").addEventListener("change", e => choose(e.target.value));
form.addEventListener("input", labels);

function show(data) {
  const best = Math.max(...data.probability[0]);
  $("verdict").textContent = `${data.prediction}, ${(best * 100).toFixed(1)}% probability`;
  $("bars").innerHTML = CLASSES.map((c, i) =>
    `<div class="row ${c === data.prediction ? "best" : ""}"><span>${c}</span><div class="track"><div class="fill"></div></div><span>${(data.probability[0][i] * 100).toFixed(1)}%</span></div>`
  ).join("");
  // Light up windows in proportion to the confidence
  const lit = Math.round(best * 48);
  [...$("windows").children].forEach((w, i) =>
    setTimeout(() => w.classList.toggle("on", i < lit), calm ? 0 : i * 25));
  requestAnimationFrame(() => requestAnimationFrame(() =>
    document.querySelectorAll(".fill").forEach((el, i) => el.style.width = data.probability[0][i] * 100 + "%")));
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!NEIGHBOURHOODS.includes($("hood").value)) {
    $("verdict").textContent = "Pick a neighbourhood from the list";
    return;
  }
  const body = Object.fromEntries(new FormData(form));
  for (const k in body) if (!k.startsWith("neighbourhood")) body[k] = Number(body[k]);
  $("go").disabled = true;
  $("verdict").textContent = "Scanning the block…";
  $("bars").innerHTML = "";
  [...$("windows").children].forEach(w => w.classList.remove("on"));
  $("windows").classList.add("loading");
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`The API returned ${res.status}. Check your inputs.`);
    show(await res.json());
  } catch (err) {
    $("verdict").textContent = err instanceof TypeError
      ? "Can't reach the API. Start it with: uvicorn main:app --reload"
      : err.message;
  } finally {
    $("go").disabled = false;
    $("windows").classList.remove("loading");
  }
});

fillHoods();
choose("Brooklyn");
labels();
requestAnimationFrame(draw);
