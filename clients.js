// clients.js
// The 10 practice clients. Every person, address, company and number is made up.
// Tax year 2026. Everyone files Single and has no digital assets.
//
// HOW THE NUMBERS WERE MADE (teacher-side only, students never see this):
//   Standard deduction (Line 12) = $16,100 for a Single filer in 2026.
//   Line 15 = Line 1a minus Line 12, never below 0.
//   Line 24 (total tax) = the 2026 tax table amount for Line 15
//     (10% on the first $12,400, 12% from $12,400 to $50,400,
//      using the middle of the table row, rounded to whole dollars).
//   Box 4 = Box 3 x 6.2%.  Box 6 = Box 5 x 1.45%.  Box 5 = Box 3.
//   Box 1 = Box 3, unless the person puts money in a 401(k). Then Box 1 is smaller.
//
// To add a client, copy one block below, change the values, and recheck the math.

const CLIENTS = [
  {
    first: "Kalani K", last: "Mahoe", age: 18,
    story: "Kalani is a high school senior who works as a lifeguard. He lives at home, and his parents claim him as a dependent.",
    address: "214 Lakeview Ct", apt: "", city: "Taylors", state: "SC", zip: "29687",
    ssn: "512-XX-XXXX",
    employer: "Lakeside Aquatics Center", employerAddress: "900 Lakeview Pkwy", employerCity: "Taylors, SC 29687",
    ein: "57-1192840",
    box1: 19600, box2: 640, box3: 19600, box4: 1215.20, box5: 19600, box6: 284.20,
    box12: null,          // no 401(k)
    box17: 412,           // South Carolina tax withheld (not used on the 1040)
    dependent: true,
    line24: 353
    // Answer: Refund $287
  },
  {
    first: "Bayarmaa O", last: "Ganbold", age: 19,
    story: "Bayarmaa is a full-time college student who works part-time as a barista. Her parents claim her as a dependent.",
    address: "88 Magnolia St", apt: "3", city: "Greer", state: "SC", zip: "29650",
    ssn: "634-XX-XXXX",
    employer: "Bean There Coffee Co.", employerAddress: "410 Trade St", employerCity: "Greer, SC 29650",
    ein: "58-4410276",
    box1: 25800, box2: 1380, box3: 25800, box4: 1599.60, box5: 25800, box6: 374.10,
    box12: null, box17: 690,
    dependent: true,
    line24: 973
    // Answer: Refund $407
  },
  {
    first: "Tenzin L", last: "Dorje", age: 20,
    story: "Tenzin goes to technical college and works at an auto parts store. He lives with his parents, and they claim him as a dependent.",
    address: "31 Pine Hollow Rd", apt: "", city: "Easley", state: "SC", zip: "29640",
    ssn: "418-XX-XXXX",
    employer: "Palmetto Parts and Supply", employerAddress: "1200 Main St", employerCity: "Easley, SC 29640",
    ein: "57-6620391",
    box1: 21200, box2: 900, box3: 21200, box4: 1314.40, box5: 21200, box6: 307.40,
    box12: null, box17: 505,
    dependent: true,
    line24: 513
    // Answer: Refund $387
  },
  {
    first: "Ximena A", last: "Quispe", age: 18,
    story: "Ximena works at a movie theater while finishing high school. She lives with her family in an apartment, and her parents claim her as a dependent.",
    address: "125 W Georgia Rd", apt: "C", city: "Simpsonville", state: "SC", zip: "29681",
    ssn: "729-XX-XXXX",
    employer: "Starlight Cinemas", employerAddress: "55 Fairview Rd", employerCity: "Simpsonville, SC 29681",
    ein: "58-2207714",
    box1: 16900, box2: 420, box3: 16900, box4: 1047.80, box5: 16900, box6: 245.05,
    box12: null, box17: 310,
    dependent: true,
    line24: 81
    // Answer: Refund $339
  },
  {
    first: "Aroha M", last: "Tipene", age: 17,
    story: "Aroha is a high school junior who works weekends as a grocery store cashier. Her parents claim her as a dependent.",
    address: "19 Creekside Ln", apt: "", city: "Mauldin", state: "SC", zip: "29662",
    ssn: "385-XX-XXXX",
    employer: "Fresh Foods Market", employerAddress: "300 E Butler Rd", employerCity: "Mauldin, SC 29662",
    ein: "57-4038812",
    box1: 9850, box2: 310, box3: 9850, box4: 610.70, box5: 9850, box6: 142.83,
    box12: null, box17: 85,
    dependent: true,
    line24: 0
    // Answer: Refund $310 (wages are under $16,100, so taxable income is 0)
  },
  {
    first: "Chidubem E", last: "Nwachukwu", age: 31,
    story: "Chidubem is a line cook at a restaurant. He rents his own apartment and supports himself.",
    address: "460 Laurens Rd", apt: "12B", city: "Greenville", state: "SC", zip: "29607",
    ssn: "247-XX-XXXX",
    employer: "Blue Ridge Grill", employerAddress: "18 S Main St", employerCity: "Greenville, SC 29601",
    ein: "58-9013365",
    box1: 33700, box2: 2400, box3: 33700, box4: 2089.40, box5: 33700, box6: 488.65,
    box12: null, box17: 1120,
    dependent: false,
    line24: 1867
    // Answer: Refund $533
  },
  {
    first: "Laleh S", last: "Farahani", age: 24,
    story: "Laleh is a dental assistant. She lives on her own and supports herself.",
    address: "1033 Wade Hampton Blvd", apt: "", city: "Spartanburg", state: "SC", zip: "29301",
    ssn: "568-XX-XXXX",
    employer: "Bright Smile Family Dental", employerAddress: "240 Pine St", employerCity: "Spartanburg, SC 29302",
    ein: "57-5527140",
    box1: 38500, box2: 2150, box3: 38500, box4: 2387.00, box5: 38500, box6: 558.25,
    box12: null, box17: 1310,
    dependent: false,
    line24: 2443
    // Answer: Owes $293
  },
  {
    first: "Siosaia T", last: "Vaipulu", age: 22,
    story: "Siosaia works full time as a warehouse associate. He shares an apartment with a roommate and pays his own way.",
    address: "75 Brushy Creek Rd", apt: "204", city: "Greer", state: "SC", zip: "29651",
    ssn: "691-XX-XXXX",
    employer: "Upstate Distribution Center", employerAddress: "5000 Hwy 101 S", employerCity: "Greer, SC 29651",
    ein: "58-3374029",
    box1: 28000, box2: 1050, box3: 28000, box4: 1736.00, box5: 28000, box6: 406.00,
    box12: null, box17: 845,
    dependent: false,
    line24: 1193
    // Answer: Owes $143 (trap: Box 4 is bigger than Box 2)
  },
  {
    first: "Anaya R", last: "Raghunathan", age: 26,
    story: "Anaya is a licensed practical nurse. She rents an apartment on her own and saves for retirement in a 401(k) plan at work.",
    address: "2208 Fairview Rd", apt: "7", city: "Anderson", state: "SC", zip: "29621",
    ssn: "456-XX-XXXX",
    employer: "Lakeside Health Clinic", employerAddress: "800 N Fant St", employerCity: "Anderson, SC 29621",
    ein: "57-8145563",
    box1: 46000, box2: 3500, box3: 48300, box4: 2994.60, box5: 48300, box6: 700.35,
    box12: { code: "D", amount: 2300 },   // 401(k) contribution, why Box 1 is smaller than Box 3
    box17: 1680,
    dependent: false,
    line24: 3343
    // Answer: Refund $157 (trap: Box 1 is smaller than Box 3)
  },
  {
    first: "Yerlan B", last: "Seitkali", age: 27,
    story: "Yerlan is an HVAC service technician. He lives on his own, supports himself, and puts money into a 401(k) plan at work.",
    address: "1507 Ridgecrest Dr", apt: "", city: "Piedmont", state: "SC", zip: "29673",
    ssn: "745-XX-XXXX",
    employer: "Upstate Comfort Heating and Air", employerAddress: "22 Industrial Blvd", employerCity: "Piedmont, SC 29673",
    ein: "57-3381905",
    box1: 57400, box2: 4300, box3: 61000, box4: 3782.00, box5: 61000, box6: 884.50,
    box12: { code: "D", amount: 3600 },
    box17: 2150,
    dependent: false,
    line24: 4711
    // Answer: Owes $411 (trap: Box 1 is smaller than Box 3)
  }
];
