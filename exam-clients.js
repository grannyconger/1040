// exam-clients.js
// Exam day profiles. MADE BY tools/make-exam-data.mjs: change that script and run it again
// instead of editing this file. Every person, address, company and number is made up.
// Tax year 2026, Single, no digital assets, no 401(k) (Box 1 = Box 3).
// Each pair: return 1 has no apartment, return 2 has one; one dependent and one not;
// one refund and one amount owed. Version N (1 to 24) is EXAM_CLIENTS[N - 1].

const EXAM_CLIENTS = [
  // Version 1
  [
    // Refund $167
    {"first": "Amara J", "last": "Okonkwo", "age": 29, "story": "Amara is an electrician's apprentice. They rent a house with a friend and pay their own bills.", "address": "956 Oak Grove Rd", "apt": "", "city": "Greer", "state": "SC", "zip": "29650", "ssn": "635-XX-XXXX", "employer": "Volt Electric Services", "employerAddress": "77 Commerce Ct", "employerCity": "Greer, SC 29650", "ein": "56-3445357", "box1": 28000, "box2": 1360, "box3": 28000, "box4": 1736, "box5": 28000, "box6": 406, "box12": null, "box17": 952, "dependent": false, "line24": 1193},
    // Owes $299
    {"first": "Mateo R", "last": "Villanueva", "age": 18, "story": "Mateo graduated from high school in May and works full time at a tire shop before starting trade school. They live with their parents, and their parents claim them as a dependent.", "address": "1535 Hampton Ridge Dr", "apt": "2", "city": "Greer", "state": "SC", "zip": "29651", "ssn": "620-XX-XXXX", "employer": "Upstate Tire and Auto", "employerAddress": "1450 Wade Hampton Blvd", "employerCity": "Greenville, SC 29609", "ein": "56-6028847", "box1": 31500, "box2": 1304, "box3": 31500, "box4": 1953, "box5": 31500, "box6": 456.75, "box12": null, "box17": 1103, "dependent": true, "line24": 1603}
  ],
  // Version 2
  [
    // Refund $347
    {"first": "Sione T", "last": "Fifita", "age": 34, "story": "Sione is a school bus mechanic. They own a small home and support themself.", "address": "2374 Poinsett Hwy", "apt": "", "city": "Taylors", "state": "SC", "zip": "29687", "ssn": "138-XX-XXXX", "employer": "Upstate Fleet Services", "employerAddress": "1400 Old Spartanburg Rd", "employerCity": "Greer, SC 29650", "ein": "58-8470290", "box1": 26000, "box2": 1340, "box3": 26000, "box4": 1612, "box5": 26000, "box6": 377, "box12": null, "box17": 832, "dependent": false, "line24": 993},
    // Owes $284
    {"first": "Priya N", "last": "Venkatesan", "age": 20, "story": "Priya is a full-time student at Greenville Technical College who also works nights stocking shelves. They live with their parents, and their parents claim them as a dependent.", "address": "1209 Pelham Rd", "apt": "4B", "city": "Greenville", "state": "SC", "zip": "29607", "ssn": "517-XX-XXXX", "employer": "Piedmont Home Supply", "employerAddress": "2700 Laurens Rd", "employerCity": "Greenville, SC 29607", "ein": "57-1306769", "box1": 37300, "box2": 2015, "box3": 37300, "box4": 2312.6, "box5": 37300, "box6": 540.85, "box12": null, "box17": 1119, "dependent": true, "line24": 2299}
  ],
  // Version 3
  [
    // Owes $199
    {"first": "Elias M", "last": "Lindqvist", "age": 26, "story": "Elias is a medical office receptionist. They rent their own apartment and support themself.", "address": "545 Woodruff Rd", "apt": "", "city": "Greenville", "state": "SC", "zip": "29609", "ssn": "170-XX-XXXX", "employer": "Carolina Family Medicine", "employerAddress": "300 Grove Rd", "employerCity": "Greenville, SC 29605", "ein": "57-9631400", "box1": 31300, "box2": 1380, "box3": 31300, "box4": 1940.6, "box5": 31300, "box6": 453.85, "box12": null, "box17": 908, "dependent": false, "line24": 1579},
    // Refund $316
    {"first": "Zainab A", "last": "Haddad", "age": 19, "story": "Zainab is a full-time student at USC Upstate who works as a pharmacy technician. They live with their parents, and their parents claim them as a dependent.", "address": "2596 Old Spartanburg Rd", "apt": "11", "city": "Greenville", "state": "SC", "zip": "29615", "ssn": "421-XX-XXXX", "employer": "Carolina Family Pharmacy", "employerAddress": "915 E Main St", "employerCity": "Spartanburg, SC 29302", "ein": "56-8906413", "box1": 27400, "box2": 1449, "box3": 27400, "box4": 1698.8, "box5": 27400, "box6": 397.3, "box12": null, "box17": 932, "dependent": true, "line24": 1133}
  ],
  // Version 4
  [
    // Owes $307
    {"first": "Kofi B", "last": "Mensah", "age": 41, "story": "Kofi is a delivery driver. They live on their own and pay their own way.", "address": "723 Buncombe Rd", "apt": "", "city": "Simpsonville", "state": "SC", "zip": "29681", "ssn": "575-XX-XXXX", "employer": "Swift Route Delivery", "employerAddress": "2200 Hwy 101 S", "employerCity": "Greer, SC 29651", "ein": "59-8967208", "box1": 30600, "box2": 1188, "box3": 30600, "box4": 1897.2, "box5": 30600, "box6": 443.7, "box12": null, "box17": 1040, "dependent": false, "line24": 1495},
    // Refund $167
    {"first": "Mei L", "last": "Takahashi", "age": 21, "story": "Mei is a full-time student at Clemson University who works at a car dealership on weekends and every summer. They live with their parents, and their parents claim them as a dependent.", "address": "1221 Locust Hill Rd", "apt": "105", "city": "Mauldin", "state": "SC", "zip": "29662", "ssn": "506-XX-XXXX", "employer": "Foothills Auto Group", "employerAddress": "3300 Clemson Blvd", "employerCity": "Anderson, SC 29621", "ein": "58-8655710", "box1": 26000, "box2": 1160, "box3": 26000, "box4": 1612, "box5": 26000, "box6": 377, "box12": null, "box17": 754, "dependent": true, "line24": 993}
  ],
  // Version 5
  [
    // Refund $170
    {"first": "Dmitri V", "last": "Sokolov", "age": 18, "story": "Dmitri finished high school last spring and works full time as a bank teller while saving for college. They live with their parents, and their parents claim them as a dependent.", "address": "2866 Holly Springs Dr", "apt": "", "city": "Easley", "state": "SC", "zip": "29640", "ssn": "321-XX-XXXX", "employer": "Palmetto Community Bank", "employerAddress": "110 W Poinsett St", "employerCity": "Greer, SC 29650", "ein": "59-7495340", "box1": 26800, "box2": 1243, "box3": 26800, "box4": 1661.6, "box5": 26800, "box6": 388.6, "box12": null, "box17": 938, "dependent": true, "line24": 1073},
    // Owes $247
    {"first": "Leilani K", "last": "Kahananui", "age": 24, "story": "Leilani is a hotel front desk supervisor. They rent their own place and support themself.", "address": "515 Chestnut Ln", "apt": "C", "city": "Spartanburg", "state": "SC", "zip": "29301", "ssn": "692-XX-XXXX", "employer": "Downtown Greenville Inn", "employerAddress": "40 W Broad St", "employerCity": "Greenville, SC 29601", "ein": "57-3657444", "box1": 36300, "box2": 1932, "box3": 36300, "box4": 2250.6, "box5": 36300, "box6": 526.35, "box12": null, "box17": 1234, "dependent": false, "line24": 2179}
  ],
  // Version 6
  [
    // Owes $300
    {"first": "Tomas E", "last": "Navarro", "age": 22, "story": "Tomas is a full-time nursing student who works as a patient care tech. They live with their parents, and their parents claim them as a dependent.", "address": "959 Riverbend Way", "apt": "", "city": "Spartanburg", "state": "SC", "zip": "29303", "ssn": "792-XX-XXXX", "employer": "Upstate Regional Medical Center", "employerAddress": "200 Patewood Dr", "employerCity": "Greenville, SC 29615", "ein": "56-2208387", "box1": 37000, "box2": 1963, "box3": 37000, "box4": 2294, "box5": 37000, "box6": 536.5, "box12": null, "box17": 1073, "dependent": true, "line24": 2263},
    // Refund $247
    {"first": "Ayasha W", "last": "Begay", "age": 37, "story": "Ayasha is a commercial painter. They live on their own and support themself.", "address": "169 Saddle Creek Ct", "apt": "7", "city": "Anderson", "state": "SC", "zip": "29621", "ssn": "746-XX-XXXX", "employer": "ProCoat Painting", "employerAddress": "18 Industrial Dr", "employerCity": "Easley, SC 29640", "ein": "57-9716110", "box1": 28000, "box2": 1440, "box3": 28000, "box4": 1736, "box5": 28000, "box6": 406, "box12": null, "box17": 924, "dependent": false, "line24": 1193}
  ],
  // Version 7
  [
    // Owes $262
    {"first": "Rafael D", "last": "Medeiros", "age": 20, "story": "Rafael is a full-time student at Spartanburg Community College who works as a welder's helper. They live with their parents, and their parents claim them as a dependent.", "address": "2275 Cedar Lane Rd", "apt": "", "city": "Piedmont", "state": "SC", "zip": "29673", "ssn": "766-XX-XXXX", "employer": "Tri-County Steel Fabricators", "employerAddress": "45 Industrial Park Rd", "employerCity": "Duncan, SC 29334", "ein": "56-5367276", "box1": 34700, "box2": 1725, "box3": 34700, "box4": 2151.4, "box5": 34700, "box6": 503.15, "box12": null, "box17": 1249, "dependent": true, "line24": 1987},
    // Refund $274
    {"first": "Nkechi O", "last": "Eze", "age": 30, "story": "Nkechi is a pharmacy technician. They rent an apartment on their own and pay their own bills.", "address": "1871 Willow Bend Dr", "apt": "212", "city": "Travelers Rest", "state": "SC", "zip": "29690", "ssn": "273-XX-XXXX", "employer": "Riverbend Pharmacy", "employerAddress": "1120 E Main St", "employerCity": "Spartanburg, SC 29307", "ein": "59-2614565", "box1": 26700, "box2": 1337, "box3": 26700, "box4": 1655.4, "box5": 26700, "box6": 387.15, "box12": null, "box17": 801, "dependent": false, "line24": 1063}
  ],
  // Version 8
  [
    // Owes $186
    {"first": "Hamid S", "last": "Rahimi", "age": 27, "story": "Hamid is a line cook at a steakhouse. They share a rental house and pay their own way.", "address": "1980 Mountain View Rd", "apt": "", "city": "Fountain Inn", "state": "SC", "zip": "29644", "ssn": "647-XX-XXXX", "employer": "Smokehouse Grill", "employerAddress": "655 Haywood Rd", "employerCity": "Greenville, SC 29607", "ein": "57-2694053", "box1": 30500, "box2": 1297, "box3": 30500, "box4": 1891, "box5": 30500, "box6": 442.25, "box12": null, "box17": 976, "dependent": false, "line24": 1483},
    // Refund $320
    {"first": "Ingrid H", "last": "Solberg", "age": 18, "story": "Ingrid is in the last year of high school and works full-time hours at a distribution warehouse. They live with their parents, and their parents claim them as a dependent.", "address": "871 Harrison Bridge Rd", "apt": "3A", "city": "Duncan", "state": "SC", "zip": "29334", "ssn": "266-XX-XXXX", "employer": "Blue Ridge Logistics", "employerAddress": "1800 Hwy 290", "employerCity": "Duncan, SC 29334", "ein": "58-2582109", "box1": 26300, "box2": 1343, "box3": 26300, "box4": 1630.6, "box5": 26300, "box6": 381.35, "box12": null, "box17": 736, "dependent": true, "line24": 1023}
  ],
  // Version 9
  [
    // Refund $336
    {"first": "Thanh Q", "last": "Nguyen", "age": 19, "story": "Thanh is a full-time student at Tri-County Technical College who works at a hardware store. They live with their parents, and their parents claim them as a dependent.", "address": "877 Hunts Bridge Rd", "apt": "", "city": "Lyman", "state": "SC", "zip": "29365", "ssn": "774-XX-XXXX", "employer": "Easley Hardware and Garden", "employerAddress": "600 S Pendleton St", "employerCity": "Easley, SC 29640", "ein": "58-1118917", "box1": 27200, "box2": 1449, "box3": 27200, "box4": 1686.4, "box5": 27200, "box6": 394.4, "box12": null, "box17": 789, "dependent": true, "line24": 1113},
    // Owes $197
    {"first": "Imani C", "last": "Whitfield", "age": 45, "story": "Imani is a school cafeteria manager. They own their home and support themself.", "address": "2227 Sycamore St", "apt": "18", "city": "Boiling Springs", "state": "SC", "zip": "29316", "ssn": "870-XX-XXXX", "employer": "Palmetto School Dining Services", "employerAddress": "220 E Main St", "employerCity": "Easley, SC 29640", "ein": "56-1471429", "box1": 32500, "box2": 1526, "box3": 32500, "box4": 2015, "box5": 32500, "box6": 471.25, "box12": null, "box17": 1040, "dependent": false, "line24": 1723}
  ],
  // Version 10
  [
    // Refund $188
    {"first": "Bogdan P", "last": "Kowalczyk", "age": 23, "story": "Bogdan is a full-time graduate student who works as a research lab assistant. They live with their parents, and their parents claim them as a dependent.", "address": "757 Dogwood Trl", "apt": "", "city": "Powdersville", "state": "SC", "zip": "29611", "ssn": "889-XX-XXXX", "employer": "Upstate BioLabs", "employerAddress": "500 Innovation Dr", "employerCity": "Greenville, SC 29607", "ein": "57-9563673", "box1": 26200, "box2": 1201, "box3": 26200, "box4": 1624.4, "box5": 26200, "box6": 379.9, "box12": null, "box17": 838, "dependent": true, "line24": 1013},
    // Owes $237
    {"first": "Esperanza G", "last": "Delgado", "age": 32, "story": "Esperanza is a carpenter for a home builder. They live on their own and support themself.", "address": "1635 Laurel Ridge Ct", "apt": "B", "city": "Pickens", "state": "SC", "zip": "29671", "ssn": "518-XX-XXXX", "employer": "Hilltop Homes", "employerAddress": "500 S Main St", "employerCity": "Simpsonville, SC 29681", "ein": "56-3474778", "box1": 32500, "box2": 1486, "box3": 32500, "box4": 2015, "box5": 32500, "box6": 471.25, "box12": null, "box17": 1008, "dependent": false, "line24": 1723}
  ],
  // Version 11
  [
    // Refund $172
    {"first": "Rangi T", "last": "Parata", "age": 25, "story": "Rangi is a bank loan assistant. They rent their own apartment and support themself.", "address": "1856 Augusta St", "apt": "", "city": "Greer", "state": "SC", "zip": "29650", "ssn": "614-XX-XXXX", "employer": "Piedmont Savings Bank", "employerAddress": "101 N Main St", "employerCity": "Anderson, SC 29621", "ein": "56-7625656", "box1": 28100, "box2": 1375, "box3": 28100, "box4": 1742.2, "box5": 28100, "box6": 407.45, "box12": null, "box17": 955, "dependent": false, "line24": 1203},
    // Owes $277
    {"first": "Soo J", "last": "Park", "age": 18, "story": "Soo graduated from high school this year and works full time at a landscaping company. They live with their parents, and their parents claim them as a dependent.", "address": "2719 Main St", "apt": "9", "city": "Greer", "state": "SC", "zip": "29651", "ssn": "887-XX-XXXX", "employer": "Green Valley Landscaping", "employerAddress": "88 Old Buncombe Rd", "employerCity": "Travelers Rest, SC 29690", "ein": "57-8601946", "box1": 39100, "box2": 2238, "box3": 39100, "box4": 2424.2, "box5": 39100, "box6": 566.95, "box12": null, "box17": 1173, "dependent": true, "line24": 2515}
  ],
  // Version 12
  [
    // Refund $151
    {"first": "Nadia F", "last": "Benali", "age": 38, "story": "Nadia is a warehouse forklift operator. They live on their own and pay their own way.", "address": "914 Stone Ave", "apt": "", "city": "Taylors", "state": "SC", "zip": "29687", "ssn": "820-XX-XXXX", "employer": "Southern Distribution Co.", "employerAddress": "3000 Hwy 29", "employerCity": "Lyman, SC 29365", "ein": "56-5649570", "box1": 28000, "box2": 1344, "box3": 28000, "box4": 1736, "box5": 28000, "box6": 406, "box12": null, "box17": 896, "dependent": false, "line24": 1193},
    // Owes $275
    {"first": "Aleksander K", "last": "Nowak", "age": 21, "story": "Aleksander is a full-time student at Furman University who works as an office assistant at a law firm. They live with their parents, and their parents claim them as a dependent.", "address": "2436 Rutherford Rd", "apt": "301", "city": "Greenville", "state": "SC", "zip": "29607", "ssn": "291-XX-XXXX", "employer": "Hartwell and Pruitt Law", "employerAddress": "25 E Court St", "employerCity": "Greenville, SC 29601", "ein": "59-4528023", "box1": 31400, "box2": 1316, "box3": 31400, "box4": 1946.8, "box5": 31400, "box6": 455.3, "box12": null, "box17": 1005, "dependent": true, "line24": 1591}
  ],
  // Version 13
  [
    // Owes $288
    {"first": "Malia S", "last": "Tuilagi", "age": 20, "story": "Malia is a full-time student at North Greenville University who works as a restaurant shift lead. They live with their parents, and their parents claim them as a dependent.", "address": "796 Edwards Rd", "apt": "", "city": "Greenville", "state": "SC", "zip": "29609", "ssn": "299-XX-XXXX", "employer": "Stone Oven Pizza Co.", "employerAddress": "1200 Woodruff Rd", "employerCity": "Greenville, SC 29607", "ein": "56-9521383", "box1": 32100, "box2": 1387, "box3": 32100, "box4": 1990.2, "box5": 32100, "box6": 465.45, "box12": null, "box17": 899, "dependent": true, "line24": 1675},
    // Refund $174
    {"first": "Oluwaseun A", "last": "Adeyemi", "age": 28, "story": "Oluwaseun is a veterinary technician. They rent a duplex and support themself.", "address": "883 Batesville Rd", "apt": "6", "city": "Greenville", "state": "SC", "zip": "29615", "ssn": "504-XX-XXXX", "employer": "Mountain View Animal Clinic", "employerAddress": "760 Hwy 25", "employerCity": "Travelers Rest, SC 29690", "ein": "58-6148924", "box1": 26200, "box2": 1187, "box3": 26200, "box4": 1624.4, "box5": 26200, "box6": 379.9, "box12": null, "box17": 943, "dependent": false, "line24": 1013}
  ],
  // Version 14
  [
    // Refund $241
    {"first": "Camila R", "last": "Ortega", "age": 33, "story": "Camila is a hair stylist at a salon. They live on their own and pay their own bills.", "address": "2405 Highland Ave", "apt": "", "city": "Simpsonville", "state": "SC", "zip": "29681", "ssn": "223-XX-XXXX", "employer": "Bella Hair Studio", "employerAddress": "120 E Butler Rd", "employerCity": "Mauldin, SC 29662", "ein": "59-8429259", "box1": 27100, "box2": 1344, "box3": 27100, "box4": 1680.2, "box5": 27100, "box6": 392.95, "box12": null, "box17": 894, "dependent": false, "line24": 1103},
    // Owes $268
    {"first": "Arjun P", "last": "Bhattacharya", "age": 18, "story": "Arjun finished high school in December and works full time at a print shop. They live with their parents, and their parents claim them as a dependent.", "address": "1019 Brookwood Dr", "apt": "14C", "city": "Mauldin", "state": "SC", "zip": "29662", "ssn": "675-XX-XXXX", "employer": "Southern Print and Sign", "employerAddress": "330 S Main St", "employerCity": "Mauldin, SC 29662", "ein": "57-1944070", "box1": 33300, "box2": 1551, "box3": 33300, "box4": 2064.6, "box5": 33300, "box6": 482.85, "box12": null, "box17": 1032, "dependent": true, "line24": 1819}
  ],
  // Version 15
  [
    // Refund $246
    {"first": "Freya M", "last": "Halvorsen", "age": 24, "story": "Freya is a call center team lead. They rent their own apartment and support themself.", "address": "1391 Fairforest Way", "apt": "", "city": "Easley", "state": "SC", "zip": "29640", "ssn": "113-XX-XXXX", "employer": "Carolina Connect Call Center", "employerAddress": "4000 Pelham Rd", "employerCity": "Greer, SC 29650", "ein": "59-1231926", "box1": 28700, "box2": 1513, "box3": 28700, "box4": 1779.4, "box5": 28700, "box6": 416.15, "box12": null, "box17": 890, "dependent": false, "line24": 1267},
    // Owes $177
    {"first": "Kwame D", "last": "Asante", "age": 22, "story": "Kwame is a full-time student at Clemson University who works as a resident assistant and campus tutor. They live with their parents, and their parents claim them as a dependent.", "address": "2061 Reidville Rd", "apt": "D", "city": "Spartanburg", "state": "SC", "zip": "29301", "ssn": "581-XX-XXXX", "employer": "Lakeview Tutoring Services", "employerAddress": "101 Calhoun St", "employerCity": "Clemson, SC 29631", "ein": "59-3868246", "box1": 39900, "box2": 2434, "box3": 39900, "box4": 2473.8, "box5": 39900, "box6": 578.55, "box12": null, "box17": 1117, "dependent": true, "line24": 2611}
  ],
  // Version 16
  [
    // Refund $312
    {"first": "Yuna H", "last": "Matsumoto", "age": 19, "story": "Yuna is a full-time student at Anderson University who works as a gym front desk associate. They live with their parents, and their parents claim them as a dependent.", "address": "1568 Cherrydale Ln", "apt": "", "city": "Spartanburg", "state": "SC", "zip": "29303", "ssn": "388-XX-XXXX", "employer": "Peak Fitness Club", "employerAddress": "3800 N Main St", "employerCity": "Anderson, SC 29621", "ein": "56-3695074", "box1": 26300, "box2": 1335, "box3": 26300, "box4": 1630.6, "box5": 26300, "box6": 381.35, "box12": null, "box17": 736, "dependent": true, "line24": 1023},
    // Owes $191
    {"first": "Santiago L", "last": "Herrera", "age": 42, "story": "Santiago is a maintenance technician at a plant. They own their home and support themself.", "address": "1483 Wade Hampton Blvd", "apt": "22", "city": "Anderson", "state": "SC", "zip": "29621", "ssn": "730-XX-XXXX", "employer": "Upstate Textile Mills", "employerAddress": "9 Mill St", "employerCity": "Lyman, SC 29365", "ein": "59-7168494", "box1": 30000, "box2": 1232, "box3": 30000, "box4": 1860, "box5": 30000, "box6": 435, "box12": null, "box17": 930, "dependent": false, "line24": 1423}
  ],
  // Version 17
  [
    // Refund $179
    {"first": "Farida N", "last": "Karimi", "age": 29, "story": "Farida is a preschool teacher. They rent a house on their own and support themself.", "address": "44 Bethel Rd", "apt": "", "city": "Piedmont", "state": "SC", "zip": "29673", "ssn": "181-XX-XXXX", "employer": "Sunrise Early Learning", "employerAddress": "80 Hudson Rd", "employerCity": "Greer, SC 29650", "ein": "58-4196264", "box1": 28200, "box2": 1392, "box3": 28200, "box4": 1748.4, "box5": 28200, "box6": 408.9, "box12": null, "box17": 902, "dependent": false, "line24": 1213},
    // Owes $205
    {"first": "Callum J", "last": "MacLeod", "age": 18, "story": "Callum is a high school senior who works long hours at a family-owned bakery. They live with their parents, and their parents claim them as a dependent.", "address": "213 Summit Dr", "apt": "1A", "city": "Travelers Rest", "state": "SC", "zip": "29690", "ssn": "596-XX-XXXX", "employer": "Sweet Magnolia Bakery", "employerAddress": "212 Trade St", "employerCity": "Greer, SC 29651", "ein": "58-8710851", "box1": 30500, "box2": 1278, "box3": 30500, "box4": 1891, "box5": 30500, "box6": 442.25, "box12": null, "box17": 946, "dependent": true, "line24": 1483}
  ],
  // Version 18
  [
    // Refund $264
    {"first": "Ifeoma E", "last": "Chukwu", "age": 21, "story": "Ifeoma is a full-time student at Wofford College who works as a sports camp coordinator. They live with their parents, and their parents claim them as a dependent.", "address": "465 Ashmore Bridge Rd", "apt": "", "city": "Fountain Inn", "state": "SC", "zip": "29644", "ssn": "249-XX-XXXX", "employer": "Upstate Youth Sports", "employerAddress": "75 Pine St", "employerCity": "Spartanburg, SC 29302", "ein": "57-5777346", "box1": 28300, "box2": 1487, "box3": 28300, "box4": 1754.6, "box5": 28300, "box6": 410.35, "box12": null, "box17": 877, "dependent": true, "line24": 1223},
    // Owes $167
    {"first": "Kai N", "last": "Nakoa", "age": 36, "story": "Kai is a truck dispatcher. They live on their own and pay their own way.", "address": "644 Blackstock Rd", "apt": "8", "city": "Duncan", "state": "SC", "zip": "29334", "ssn": "197-XX-XXXX", "employer": "Foothills Freight", "employerAddress": "1500 Hwy 9", "employerCity": "Boiling Springs, SC 29316", "ein": "57-7966197", "box1": 33500, "box2": 1676, "box3": 33500, "box4": 2077, "box5": 33500, "box6": 485.75, "box12": null, "box17": 972, "dependent": false, "line24": 1843}
  ],
  // Version 19
  [
    // Refund $208
    {"first": "Lucia B", "last": "Ferreira", "age": 20, "story": "Lucia is a full-time student at Greenville Technical College who works as an auto body apprentice. They live with their parents, and their parents claim them as a dependent.", "address": "2555 Rocky Creek Rd", "apt": "", "city": "Lyman", "state": "SC", "zip": "29365", "ssn": "809-XX-XXXX", "employer": "Precision Collision Repair", "employerAddress": "910 Poinsett Hwy", "employerCity": "Greenville, SC 29609", "ein": "57-8138853", "box1": 28500, "box2": 1451, "box3": 28500, "box4": 1767, "box5": 28500, "box6": 413.25, "box12": null, "box17": 827, "dependent": true, "line24": 1243},
    // Owes $316
    {"first": "Omar Y", "last": "Saleh", "age": 26, "story": "Omar is a dental hygienist's assistant. They rent their own place and support themself.", "address": "1777 Gap Creek Rd", "apt": "117", "city": "Boiling Springs", "state": "SC", "zip": "29316", "ssn": "631-XX-XXXX", "employer": "Lakeside Dental Care", "employerAddress": "310 Pelham Rd", "employerCity": "Greenville, SC 29615", "ein": "57-3257613", "box1": 34900, "box2": 1695, "box3": 34900, "box4": 2163.8, "box5": 34900, "box6": 506.05, "box12": null, "box17": 1152, "dependent": false, "line24": 2011}
  ],
  // Version 20
  [
    // Refund $262
    {"first": "Hana K", "last": "Novakova", "age": 31, "story": "Hana is a sous chef. They share an apartment with a roommate and pay their own way.", "address": "1945 Possum Kingdom Rd", "apt": "", "city": "Powdersville", "state": "SC", "zip": "29611", "ssn": "726-XX-XXXX", "employer": "Main Street Bistro", "employerAddress": "125 S Main St", "employerCity": "Greenville, SC 29601", "ein": "58-1971802", "box1": 26200, "box2": 1275, "box3": 26200, "box4": 1624.4, "box5": 26200, "box6": 379.9, "box12": null, "box17": 734, "dependent": false, "line24": 1013},
    // Owes $326
    {"first": "Diego A", "last": "Castillo", "age": 18, "story": "Diego graduated from high school last spring and works full time as a veterinary assistant. They live with their parents, and their parents claim them as a dependent.", "address": "1820 Tanglewood Dr", "apt": "5", "city": "Pickens", "state": "SC", "zip": "29671", "ssn": "424-XX-XXXX", "employer": "Paws and Claws Animal Hospital", "employerAddress": "455 Hwy 14", "employerCity": "Simpsonville, SC 29681", "ein": "56-6835465", "box1": 36100, "box2": 1829, "box3": 36100, "box4": 2238.2, "box5": 36100, "box6": 523.45, "box12": null, "box17": 1083, "dependent": true, "line24": 2155}
  ],
  // Version 21
  [
    // Owes $262
    {"first": "Ayumi R", "last": "Fujita", "age": 39, "story": "Ayumi is a city parks maintenance worker. They own their home and support themself.", "address": "2427 Parkins Mill Rd", "apt": "", "city": "Greer", "state": "SC", "zip": "29650", "ssn": "232-XX-XXXX", "employer": "City of Spartanburg Parks", "employerAddress": "145 W Broad St", "employerCity": "Spartanburg, SC 29306", "ein": "57-8599105", "box1": 30100, "box2": 1173, "box3": 30100, "box4": 1866.2, "box5": 30100, "box6": 436.45, "box12": null, "box17": 933, "dependent": false, "line24": 1435},
    // Refund $244
    {"first": "Bilal H", "last": "Qureshi", "age": 23, "story": "Bilal is a full-time student finishing a teaching degree who works as a substitute aide at a daycare. They live with their parents, and their parents claim them as a dependent.", "address": "2742 Hood Rd", "apt": "A", "city": "Greer", "state": "SC", "zip": "29651", "ssn": "732-XX-XXXX", "employer": "Little Sprouts Learning Center", "employerAddress": "120 Fairview Rd", "employerCity": "Simpsonville, SC 29681", "ein": "59-3246611", "box1": 26300, "box2": 1267, "box3": 26300, "box4": 1630.6, "box5": 26300, "box6": 381.35, "box12": null, "box17": 868, "dependent": true, "line24": 1023}
  ],
  // Version 22
  [
    // Owes $192
    {"first": "Saoirse M", "last": "Byrne", "age": 27, "story": "Saoirse is an insurance customer service rep. They rent their own apartment and support themself.", "address": "395 Garlington Rd", "apt": "", "city": "Taylors", "state": "SC", "zip": "29687", "ssn": "553-XX-XXXX", "employer": "Upstate Mutual Insurance", "employerAddress": "600 Halton Rd", "employerCity": "Greenville, SC 29607", "ein": "59-1337391", "box1": 35600, "box2": 1903, "box3": 35600, "box4": 2207.2, "box5": 35600, "box6": 516.2, "box12": null, "box17": 1139, "dependent": false, "line24": 2095},
    // Refund $204
    {"first": "Tariq J", "last": "Mansour", "age": 19, "story": "Tariq is a full-time student at Spartanburg Methodist College who works at a sporting goods store. They live with their parents, and their parents claim them as a dependent.", "address": "2802 Jonesville Rd", "apt": "16", "city": "Greenville", "state": "SC", "zip": "29607", "ssn": "488-XX-XXXX", "employer": "Trailhead Outdoor Supply", "employerAddress": "1600 John B White Sr Blvd", "employerCity": "Spartanburg, SC 29301", "ein": "57-7092245", "box1": 27000, "box2": 1297, "box3": 27000, "box4": 1674, "box5": 27000, "box6": 391.5, "box12": null, "box17": 891, "dependent": true, "line24": 1093}
  ],
  // Version 23
  [
    // Refund $222
    {"first": "Nalani P", "last": "Keawe", "age": 18, "story": "Nalani is a high school senior who works full-time hours at a grocery store deli. They live with their parents, and their parents claim them as a dependent.", "address": "436 Canebrake Dr", "apt": "", "city": "Greenville", "state": "SC", "zip": "29609", "ssn": "173-XX-XXXX", "employer": "Hometown Market", "employerAddress": "900 S Main St", "employerCity": "Fountain Inn, SC 29644", "ein": "58-7869529", "box1": 26500, "box2": 1265, "box3": 26500, "box4": 1643, "box5": 26500, "box6": 384.25, "box12": null, "box17": 742, "dependent": true, "line24": 1043},
    // Owes $309
    {"first": "Viktor S", "last": "Petrov", "age": 35, "story": "Viktor is a plumber's helper. They live on their own and pay their own bills.", "address": "2336 Silver Hill Rd", "apt": "203", "city": "Greenville", "state": "SC", "zip": "29615", "ssn": "790-XX-XXXX", "employer": "Clearflow Plumbing", "employerAddress": "250 Hwy 153", "employerCity": "Piedmont, SC 29673", "ein": "56-1984136", "box1": 30400, "box2": 1162, "box3": 30400, "box4": 1884.8, "box5": 30400, "box6": 440.8, "box12": null, "box17": 1034, "dependent": false, "line24": 1471}
  ],
  // Version 24
  [
    // Owes $258
    {"first": "Adaeze I", "last": "Obi", "age": 22, "story": "Adaeze is a full-time engineering student at Clemson University who works as a paid co-op intern. They live with their parents, and their parents claim them as a dependent.", "address": "2549 Abner Creek Rd", "apt": "", "city": "Simpsonville", "state": "SC", "zip": "29681", "ssn": "816-XX-XXXX", "employer": "Upstate Precision Parts", "employerAddress": "60 Tech Park Dr", "employerCity": "Piedmont, SC 29673", "ein": "56-7550033", "box1": 32900, "box2": 1513, "box3": 32900, "box4": 2039.8, "box5": 32900, "box6": 477.05, "box12": null, "box17": 1020, "dependent": true, "line24": 1771},
    // Refund $240
    {"first": "Joaquin T", "last": "Montoya", "age": 24, "story": "Joaquin is a retail store assistant manager. They rent their own place and support themself.", "address": "1630 Lowndes Hill Rd", "apt": "12", "city": "Mauldin", "state": "SC", "zip": "29662", "ssn": "529-XX-XXXX", "employer": "Haywood Mall Outfitters", "employerAddress": "700 Haywood Rd", "employerCity": "Greenville, SC 29607", "ein": "56-5477678", "box1": 26000, "box2": 1233, "box3": 26000, "box4": 1612, "box5": 26000, "box6": 377, "box12": null, "box17": 884, "dependent": false, "line24": 993}
  ]
];

// The retest: the same two returns for everyone
const RETEST_CLIENTS =
  [
    // Refund $168
    {"first": "Sakura E", "last": "Inoue", "age": 20, "story": "Sakura is a full-time student at Greenville Technical College who works as a dental office receptionist. They live with their parents, and their parents claim them as a dependent.", "address": "27 Shiloh Church Rd", "apt": "", "city": "Easley", "state": "SC", "zip": "29640", "ssn": "134-XX-XXXX", "employer": "Riverside Family Dental", "employerAddress": "410 Haywood Rd", "employerCity": "Greenville, SC 29607", "ein": "58-2350885", "box1": 28400, "box2": 1401, "box3": 28400, "box4": 1760.8, "box5": 28400, "box6": 411.8, "box12": null, "box17": 852, "dependent": true, "line24": 1233},
    // Owes $281
    {"first": "Emre C", "last": "Yilmaz", "age": 30, "story": "Emre is a lab technician at a water plant. They live on their own and support themself.", "address": "2064 Clear Spring Rd", "apt": "4", "city": "Spartanburg", "state": "SC", "zip": "29301", "ssn": "896-XX-XXXX", "employer": "Greer Water Works", "employerAddress": "301 McCall St", "employerCity": "Greer, SC 29650", "ein": "56-4771497", "box1": 37200, "box2": 2006, "box3": 37200, "box4": 2306.4, "box5": 37200, "box6": 539.4, "box12": null, "box17": 1153, "dependent": false, "line24": 2287}
  ];
