// Makes exam-clients.js (24 exam pairs + 1 retest pair) and roster.js.
// Run from the repo folder:  node tools/make-exam-data.mjs "<roster csv path>"
// Everything is made up. The random choices use a fixed seed, so running it again
// gives the same profiles. Check the result with: node --test tests/
import { readFileSync, writeFileSync } from "node:fs";

// ---------- Fixed-seed random numbers ----------
let seed = 20261213;
function rand() {               // mulberry32
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const round2 = (n) => Math.round(n * 100) / 100;

// ---------- 2026 numbers (same as clients.js) ----------
const STANDARD_DEDUCTION = 16100;
function taxFor(t) {
  if (t <= 0) return 0;
  const mid = Math.floor(t / 50) * 50 + 25;
  const tax = mid <= 12400 ? mid * 0.10 : 1240 + (mid - 12400) * 0.12;
  return Math.round(tax);
}

// ---------- People: 50 made-up names (first, middle initial, last) ----------
const PEOPLE = [
  ["Amara", "J", "Okonkwo"], ["Mateo", "R", "Villanueva"], ["Sione", "T", "Fifita"], ["Priya", "N", "Venkatesan"],
  ["Elias", "M", "Lindqvist"], ["Zainab", "A", "Haddad"], ["Kofi", "B", "Mensah"], ["Mei", "L", "Takahashi"],
  ["Dmitri", "V", "Sokolov"], ["Leilani", "K", "Kahananui"], ["Tomas", "E", "Navarro"], ["Ayasha", "W", "Begay"],
  ["Rafael", "D", "Medeiros"], ["Nkechi", "O", "Eze"], ["Hamid", "S", "Rahimi"], ["Ingrid", "H", "Solberg"],
  ["Thanh", "Q", "Nguyen"], ["Imani", "C", "Whitfield"], ["Bogdan", "P", "Kowalczyk"], ["Esperanza", "G", "Delgado"],
  ["Rangi", "T", "Parata"], ["Soo", "J", "Park"], ["Nadia", "F", "Benali"], ["Aleksander", "K", "Nowak"],
  ["Malia", "S", "Tuilagi"], ["Oluwaseun", "A", "Adeyemi"], ["Camila", "R", "Ortega"], ["Arjun", "P", "Bhattacharya"],
  ["Freya", "M", "Halvorsen"], ["Kwame", "D", "Asante"], ["Yuna", "H", "Matsumoto"], ["Santiago", "L", "Herrera"],
  ["Farida", "N", "Karimi"], ["Callum", "J", "MacLeod"], ["Ifeoma", "E", "Chukwu"], ["Kai", "N", "Nakoa"],
  ["Lucia", "B", "Ferreira"], ["Omar", "Y", "Saleh"], ["Hana", "K", "Novakova"], ["Diego", "A", "Castillo"],
  ["Ayumi", "R", "Fujita"], ["Bilal", "H", "Qureshi"], ["Saoirse", "M", "Byrne"], ["Tariq", "J", "Mansour"],
  ["Nalani", "P", "Keawe"], ["Viktor", "S", "Petrov"], ["Adaeze", "I", "Obi"], ["Joaquin", "T", "Montoya"],
  ["Sakura", "E", "Inoue"], ["Emre", "C", "Yilmaz"]
];

// ---------- Where they live (Upstate SC) ----------
const TOWNS = [
  ["Greer", "29650"], ["Greer", "29651"], ["Taylors", "29687"], ["Greenville", "29607"], ["Greenville", "29609"],
  ["Greenville", "29615"], ["Simpsonville", "29681"], ["Mauldin", "29662"], ["Easley", "29640"], ["Spartanburg", "29301"],
  ["Spartanburg", "29303"], ["Anderson", "29621"], ["Piedmont", "29673"], ["Travelers Rest", "29690"], ["Fountain Inn", "29644"],
  ["Duncan", "29334"], ["Lyman", "29365"], ["Boiling Springs", "29316"], ["Powdersville", "29611"], ["Pickens", "29671"]
];
const STREETS = [
  "Oak Grove Rd", "Hampton Ridge Dr", "Poinsett Hwy", "Pelham Rd", "Woodruff Rd", "Old Spartanburg Rd", "Buncombe Rd",
  "Locust Hill Rd", "Holly Springs Dr", "Chestnut Ln", "Riverbend Way", "Saddle Creek Ct", "Cedar Lane Rd", "Willow Bend Dr",
  "Mountain View Rd", "Harrison Bridge Rd", "Hunts Bridge Rd", "Sycamore St", "Dogwood Trl", "Laurel Ridge Ct",
  "Augusta St", "Main St", "Stone Ave", "Rutherford Rd", "Edwards Rd", "Batesville Rd", "Highland Ave", "Brookwood Dr",
  "Fairforest Way", "Reidville Rd", "Cherrydale Ln", "Wade Hampton Blvd", "Bethel Rd", "Summit Dr", "Ashmore Bridge Rd",
  "Blackstock Rd", "Rocky Creek Rd", "Gap Creek Rd", "Possum Kingdom Rd", "Tanglewood Dr", "Parkins Mill Rd",
  "Hood Rd", "Garlington Rd", "Jonesville Rd", "Canebrake Dr", "Silver Hill Rd", "Abner Creek Rd", "Lowndes Hill Rd",
  "Shiloh Church Rd", "Clear Spring Rd"
];
const APTS = ["2", "4B", "11", "105", "C", "7", "212", "3A", "18", "B", "9", "301", "6", "14C", "D", "22", "1A", "8", "117", "5",
  "A", "16", "203", "12", "4"];

// ---------- Jobs ----------
// Dependents: under 19, or full-time students under 24 (the story says "student").
const DEP_JOBS = [
  [18, "graduated from high school in May and works full time at a tire shop before starting trade school", "Upstate Tire and Auto", "1450 Wade Hampton Blvd", "Greenville, SC 29609"],
  [20, "is a full-time student at Greenville Technical College who also works nights stocking shelves", "Piedmont Home Supply", "2700 Laurens Rd", "Greenville, SC 29607"],
  [19, "is a full-time student at USC Upstate who works as a pharmacy technician", "Carolina Family Pharmacy", "915 E Main St", "Spartanburg, SC 29302"],
  [21, "is a full-time student at Clemson University who works at a car dealership on weekends and every summer", "Foothills Auto Group", "3300 Clemson Blvd", "Anderson, SC 29621"],
  [18, "finished high school last spring and works full time as a bank teller while saving for college", "Palmetto Community Bank", "110 W Poinsett St", "Greer, SC 29650"],
  [22, "is a full-time nursing student who works as a patient care tech", "Upstate Regional Medical Center", "200 Patewood Dr", "Greenville, SC 29615"],
  [20, "is a full-time student at Spartanburg Community College who works as a welder's helper", "Tri-County Steel Fabricators", "45 Industrial Park Rd", "Duncan, SC 29334"],
  [18, "is in the last year of high school and works full-time hours at a distribution warehouse", "Blue Ridge Logistics", "1800 Hwy 290", "Duncan, SC 29334"],
  [19, "is a full-time student at Tri-County Technical College who works at a hardware store", "Easley Hardware and Garden", "600 S Pendleton St", "Easley, SC 29640"],
  [23, "is a full-time graduate student who works as a research lab assistant", "Upstate BioLabs", "500 Innovation Dr", "Greenville, SC 29607"],
  [18, "graduated from high school this year and works full time at a landscaping company", "Green Valley Landscaping", "88 Old Buncombe Rd", "Travelers Rest, SC 29690"],
  [21, "is a full-time student at Furman University who works as an office assistant at a law firm", "Hartwell and Pruitt Law", "25 E Court St", "Greenville, SC 29601"],
  [20, "is a full-time student at North Greenville University who works as a restaurant shift lead", "Stone Oven Pizza Co.", "1200 Woodruff Rd", "Greenville, SC 29607"],
  [18, "finished high school in December and works full time at a print shop", "Southern Print and Sign", "330 S Main St", "Mauldin, SC 29662"],
  [22, "is a full-time student at Clemson University who works as a resident assistant and campus tutor", "Lakeview Tutoring Services", "101 Calhoun St", "Clemson, SC 29631"],
  [19, "is a full-time student at Anderson University who works as a gym front desk associate", "Peak Fitness Club", "3800 N Main St", "Anderson, SC 29621"],
  [18, "is a high school senior who works long hours at a family-owned bakery", "Sweet Magnolia Bakery", "212 Trade St", "Greer, SC 29651"],
  [21, "is a full-time student at Wofford College who works as a sports camp coordinator", "Upstate Youth Sports", "75 Pine St", "Spartanburg, SC 29302"],
  [20, "is a full-time student at Greenville Technical College who works as an auto body apprentice", "Precision Collision Repair", "910 Poinsett Hwy", "Greenville, SC 29609"],
  [18, "graduated from high school last spring and works full time as a veterinary assistant", "Paws and Claws Animal Hospital", "455 Hwy 14", "Simpsonville, SC 29681"],
  [23, "is a full-time student finishing a teaching degree who works as a substitute aide at a daycare", "Little Sprouts Learning Center", "120 Fairview Rd", "Simpsonville, SC 29681"],
  [19, "is a full-time student at Spartanburg Methodist College who works at a sporting goods store", "Trailhead Outdoor Supply", "1600 John B White Sr Blvd", "Spartanburg, SC 29301"],
  [18, "is a high school senior who works full-time hours at a grocery store deli", "Hometown Market", "900 S Main St", "Fountain Inn, SC 29644"],
  [22, "is a full-time engineering student at Clemson University who works as a paid co-op intern", "Upstate Precision Parts", "60 Tech Park Dr", "Piedmont, SC 29673"],
  [20, "is a full-time student at Greenville Technical College who works as a dental office receptionist", "Riverside Family Dental", "410 Haywood Rd", "Greenville, SC 29607"]
];
const INDEP_JOBS = [
  [29, "is an electrician's apprentice. They rent a house with a friend and pay their own bills", "Volt Electric Services", "77 Commerce Ct", "Greer, SC 29650"],
  [34, "is a school bus mechanic. They own a small home and support themself", "Upstate Fleet Services", "1400 Old Spartanburg Rd", "Greer, SC 29650"],
  [26, "is a medical office receptionist. They rent their own apartment and support themself", "Carolina Family Medicine", "300 Grove Rd", "Greenville, SC 29605"],
  [41, "is a delivery driver. They live on their own and pay their own way", "Swift Route Delivery", "2200 Hwy 101 S", "Greer, SC 29651"],
  [24, "is a hotel front desk supervisor. They rent their own place and support themself", "Downtown Greenville Inn", "40 W Broad St", "Greenville, SC 29601"],
  [37, "is a commercial painter. They live on their own and support themself", "ProCoat Painting", "18 Industrial Dr", "Easley, SC 29640"],
  [30, "is a pharmacy technician. They rent an apartment on their own and pay their own bills", "Riverbend Pharmacy", "1120 E Main St", "Spartanburg, SC 29307"],
  [27, "is a line cook at a steakhouse. They share a rental house and pay their own way", "Smokehouse Grill", "655 Haywood Rd", "Greenville, SC 29607"],
  [45, "is a school cafeteria manager. They own their home and support themself", "Palmetto School Dining Services", "220 E Main St", "Easley, SC 29640"],
  [32, "is a carpenter for a home builder. They live on their own and support themself", "Hilltop Homes", "500 S Main St", "Simpsonville, SC 29681"],
  [25, "is a bank loan assistant. They rent their own apartment and support themself", "Piedmont Savings Bank", "101 N Main St", "Anderson, SC 29621"],
  [38, "is a warehouse forklift operator. They live on their own and pay their own way", "Southern Distribution Co.", "3000 Hwy 29", "Lyman, SC 29365"],
  [28, "is a veterinary technician. They rent a duplex and support themself", "Mountain View Animal Clinic", "760 Hwy 25", "Travelers Rest, SC 29690"],
  [33, "is a hair stylist at a salon. They live on their own and pay their own bills", "Bella Hair Studio", "120 E Butler Rd", "Mauldin, SC 29662"],
  [24, "is a call center team lead. They rent their own apartment and support themself", "Carolina Connect Call Center", "4000 Pelham Rd", "Greer, SC 29650"],
  [42, "is a maintenance technician at a plant. They own their home and support themself", "Upstate Textile Mills", "9 Mill St", "Lyman, SC 29365"],
  [29, "is a preschool teacher. They rent a house on their own and support themself", "Sunrise Early Learning", "80 Hudson Rd", "Greer, SC 29650"],
  [36, "is a truck dispatcher. They live on their own and pay their own way", "Foothills Freight", "1500 Hwy 9", "Boiling Springs, SC 29316"],
  [26, "is a dental hygienist's assistant. They rent their own place and support themself", "Lakeside Dental Care", "310 Pelham Rd", "Greenville, SC 29615"],
  [31, "is a sous chef. They share an apartment with a roommate and pay their own way", "Main Street Bistro", "125 S Main St", "Greenville, SC 29601"],
  [39, "is a city parks maintenance worker. They own their home and support themself", "City of Spartanburg Parks", "145 W Broad St", "Spartanburg, SC 29306"],
  [27, "is an insurance customer service rep. They rent their own apartment and support themself", "Upstate Mutual Insurance", "600 Halton Rd", "Greenville, SC 29607"],
  [35, "is a plumber's helper. They live on their own and pay their own bills", "Clearflow Plumbing", "250 Hwy 153", "Piedmont, SC 29673"],
  [24, "is a retail store assistant manager. They rent their own place and support themself", "Haywood Mall Outfitters", "700 Haywood Rd", "Greenville, SC 29607"],
  [30, "is a lab technician at a water plant. They live on their own and support themself", "Greer Water Works", "301 McCall St", "Greer, SC 29650"]
];

// ---------- Build one return ----------
const PRACTICE_SSN = new Set([512, 634, 418, 729, 385, 247, 568, 691, 456, 745]);
const usedSsn = new Set(PRACTICE_SSN);
const usedEin = new Set();
let personIdx = 0, depIdx = 0, indIdx = 0, aptIdx = 0;

function newSsn() {
  let n;
  do { n = between(101, 899); } while (usedSsn.has(n) || n === 666);
  usedSsn.add(n);
  return n + "-XX-XXXX";
}
function newEin() {
  let e;
  do { e = between(56, 59) + "-" + String(between(1000000, 9999999)); } while (usedEin.has(e));
  usedEin.add(e);
  return e;
}

// kind: "refund" or "owe"
function makeReturn(dependent, kind, withApt) {
  const [first, mi, last] = PEOPLE[personIdx];
  const town = TOWNS[personIdx % TOWNS.length];
  const street = STREETS[personIdx];
  personIdx++;
  const job = dependent ? DEP_JOBS[depIdx++] : INDEP_JOBS[indIdx++];
  const [age, what, employer, employerAddress, employerCity] = job;

  for (let tries = 0; tries < 1000; tries++) {
    // Refunds come from smaller paychecks so Box 2 can stay below Box 4 (Social Security tax)
    const wages = kind === "refund" ? between(260, 290) * 100 : between(300, 400) * 100;
    const line24 = taxFor(wages - STANDARD_DEDUCTION);
    const diff = between(150, 350);
    const box2 = kind === "refund" ? line24 + diff : line24 - diff;
    const box4 = round2(wages * 0.062);
    if (!(box4 > box2)) continue;

    const parents = dependent
      ? " They live with their parents, and their parents claim them as a dependent."
      : "";
    return {
      first: first + " " + mi, last, age,
      story: first + " " + what + "." + parents,
      address: between(10, 2999) + " " + street, apt: withApt ? APTS[aptIdx++] : "",
      city: town[0], state: "SC", zip: town[1],
      ssn: newSsn(),
      employer, employerAddress, employerCity,
      ein: newEin(),
      box1: wages, box2, box3: wages, box4, box5: wages, box6: round2(wages * 0.0145),
      box12: null,
      box17: Math.round(wages * between(28, 36) / 1000),
      dependent,
      line24
    };
  }
  throw new Error("couldn't make a return for " + first + " " + last);
}

// A pair: one dependent and one not, one refund and one owe. Coin flips pick the order.
function makePair() {
  const depFirst = rand() < 0.5;
  const refundFirst = rand() < 0.5;
  return [
    makeReturn(depFirst, refundFirst ? "refund" : "owe", false),
    makeReturn(!depFirst, refundFirst ? "owe" : "refund", true)
  ];
}

const EXAM = Array.from({ length: 24 }, makePair);
const RETEST = makePair();

function answerNote(c) {
  return c.box2 > c.line24 ? "Refund $" + (c.box2 - c.line24) : "Owes $" + (c.line24 - c.box2);
}
function block(c) {
  return "    // " + answerNote(c) + "\n    " + JSON.stringify(c).replace(/,"/g, ', "').replace(/":/g, '": ');
}
function pairText(p, label) {
  return "  // " + label + "\n  [\n" + p.map(block).join(",\n") + "\n  ]";
}

const header = `// exam-clients.js
// Exam day profiles. MADE BY tools/make-exam-data.mjs: change that script and run it again
// instead of editing this file. Every person, address, company and number is made up.
// Tax year 2026, Single, no digital assets, no 401(k) (Box 1 = Box 3).
// Each pair: return 1 has no apartment, return 2 has one; one dependent and one not;
// one refund and one amount owed. Version N (1 to 24) is EXAM_CLIENTS[N - 1].
`;
const out = header +
  "\nconst EXAM_CLIENTS = [\n" + EXAM.map((p, i) => pairText(p, "Version " + (i + 1))).join(",\n") + "\n];\n" +
  "\n// The retest: the same two returns for everyone\nconst RETEST_CLIENTS =\n" +
  pairText(RETEST, "Retest").replace(/^  \/\/ Retest\n/, "") + ";\n";
writeFileSync(new URL("../exam-clients.js", import.meta.url), out);

// ---------- Roster ----------
const csvPath = process.argv[2];
if (!csvPath) throw new Error("Pass the roster CSV path");
const rows = readFileSync(csvPath, "utf8").trim().split(/\r?\n/).slice(1);
const roster = {};
rows.forEach((line) => {
  const [period, email, version] = line.split(",").map((s) => s.trim());
  roster[email.toLowerCase()] = { period, version: Number(version) };
});
roster["pitcrew@greermiddlecollege.org"] = { period: "Test", version: 1 };
const rosterOut = `// roster.js
// Who gets which exam version. MADE BY tools/make-exam-data.mjs from the class roster CSV.
// period: the class. version: 1 to 24, the pair in EXAM_CLIENTS (exam-clients.js).
// pitcrew@ is the teacher's test account.

const ROSTER = {
${Object.entries(roster).map(([e, r]) => '  "' + e + '": { period: "' + r.period + '", version: ' + r.version + " }").join(",\n")}
};
`;
writeFileSync(new URL("../roster.js", import.meta.url), rosterOut);
console.log("Wrote exam-clients.js (" + (EXAM.length * 2 + 2) + " returns) and roster.js (" + Object.keys(roster).length + " accounts)");
