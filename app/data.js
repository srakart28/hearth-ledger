// Hearth Ledger — the Alvarez household's own figures for November 2026.
// Every number on the site comes from this one file, so the dashboard,
// budgets, goals, bills and reports can never disagree with each other.

const HEARTH_DATA = {
  household: {
    name: "The Alvarez Household",
    members: ["Maya Alvarez", "Jordan Alvarez", "Leo (11)", "Nina (8)"],
    month: "November 2026",
    currency: "USD",
    // The day this snapshot of the month is taken from. "Days left",
    // overdue bills and the spending pace all count from here, so the
    // whole site agrees on what "today" means.
    today: "2026-11-26",
    daysInMonth: 30,
  },

  // Money that came in this month. Salaries land on fixed days.
  income: [
    { id: "inc-1", date: "2026-11-03", source: "Maya Alvarez — salary (school office)", amount: 3900.0 },
    { id: "inc-2", date: "2026-11-05", source: "Jordan Alvarez — salary (bus depot)", amount: 2950.0 },
  ],

  // Money that went out, newest last. Amounts are negative by convention
  // in the raw list; the store turns them into positive "spent" figures.
  transactions: [
    { id: "tx-01", date: "2026-11-01", payee: "City Rentals — November rent", category: "Housing", amount: -1850.0, note: "Paid on the 1st, as always" },
    { id: "tx-02", date: "2026-11-02", payee: "Whole Foods Market", category: "Groceries", amount: -186.4, note: "Weekly shop" },
    { id: "tx-03", date: "2026-11-03", payee: "Metro card top-up", category: "Transport", amount: -60.0, note: "Maya + Jordan" },
    { id: "tx-04", date: "2026-11-04", payee: "Corner Bakery — lunch", category: "Dining", amount: -24.5, note: "" },
    { id: "tx-05", date: "2026-11-06", payee: "Trader Joe's", category: "Groceries", amount: -142.75, note: "Weekly shop" },
    { id: "tx-06", date: "2026-11-07", payee: "Riverside Cinema — movie night", category: "Fun", amount: -38.0, note: "Two adults, two kids" },
    { id: "tx-07", date: "2026-11-08", payee: "City Power — electricity", category: "Utilities", amount: -132.1, note: "October usage" },
    { id: "tx-08", date: "2026-11-09", payee: "Paper & Pens — school supplies", category: "Kids", amount: -86.2, note: "Leo's maths set, Nina's paints" },
    { id: "tx-09", date: "2026-11-10", payee: "Shell — fuel", category: "Transport", amount: -52.3, note: "Family car" },
    { id: "tx-10", date: "2026-11-11", payee: "Siam Garden — takeaway", category: "Dining", amount: -41.8, note: "Friday treat" },
    { id: "tx-11", date: "2026-11-12", payee: "Green Cross Pharmacy", category: "Health", amount: -28.9, note: "Nina's cough syrup" },
    { id: "tx-12", date: "2026-11-14", payee: "Saturday farmers market", category: "Groceries", amount: -96.45, note: "Vegetables, eggs, bread" },
    { id: "tx-13", date: "2026-11-15", payee: "NorthNet — internet", category: "Utilities", amount: -79.0, note: "Monthly plan" },
    { id: "tx-14", date: "2026-11-16", payee: "Stride Sports — Leo's shoes", category: "Clothing", amount: -64.99, note: "Outgrew the old pair" },
    { id: "tx-15", date: "2026-11-17", payee: "FitLife Gym — membership", category: "Health", amount: -45.0, note: "Maya + Jordan" },
    { id: "tx-16", date: "2026-11-18", payee: "FixIt Hardware — tap washer", category: "Home", amount: -58.6, note: "Kitchen tap repair" },
    { id: "tx-17", date: "2026-11-20", payee: "Costco — bulk shop", category: "Groceries", amount: -214.3, note: "Rice, oil, nappies for the pantry" },
    { id: "tx-18", date: "2026-11-21", payee: "Tony's Pizza — Friday pizza", category: "Dining", amount: -33.75, note: "" },
    { id: "tx-19", date: "2026-11-22", payee: "City Transit — kids' bus passes", category: "Transport", amount: -44.0, note: "Leo + Nina, December" },
    { id: "tx-20", date: "2026-11-23", payee: "Dog-Eared Books", category: "Fun", amount: -27.5, note: "Two paperbacks for Maya" },
    { id: "tx-21", date: "2026-11-24", payee: "City Water — water bill", category: "Utilities", amount: -64.2, note: "October usage" },
    { id: "tx-22", date: "2026-11-25", payee: "WarmWear — winter coats", category: "Clothing", amount: -112.4, note: "Coats for Leo and Nina" },
    { id: "tx-23", date: "2026-11-26", payee: "Whole Foods Market", category: "Groceries", amount: -88.15, note: "Top-up shop" },
    { id: "tx-24", date: "2026-11-05", payee: "Bluebird Bakery — bread & milk", category: "Groceries", amount: -18.6, note: "Midweek basics" },
    { id: "tx-25", date: "2026-11-06", payee: "Bean There Café — coffee with Sam", category: "Dining", amount: -12.4, note: "" },
    { id: "tx-26", date: "2026-11-10", payee: "Paws & Claws — cat food & litter", category: "Home", amount: -32.15, note: "For Biscuit the cat" },
    { id: "tx-27", date: "2026-11-13", payee: "Little Kickers — Leo's football club", category: "Kids", amount: -45.0, note: "Term fees" },
    { id: "tx-28", date: "2026-11-13", payee: "Sushi Go — Maya's lunch", category: "Dining", amount: -16.25, note: "" },
    { id: "tx-29", date: "2026-11-14", payee: "Metro card top-up", category: "Transport", amount: -60.0, note: "Second top-up, both cards" },
    { id: "tx-30", date: "2026-11-16", payee: "Green Cross Pharmacy — vitamins", category: "Health", amount: -19.8, note: "Winter vitamins for everyone" },
    { id: "tx-31", date: "2026-11-19", payee: "Shell — fuel", category: "Transport", amount: -48.9, note: "Family car" },
    { id: "tx-32", date: "2026-11-19", payee: "Mop & Bucket Co — cleaning supplies", category: "Home", amount: -23.4, note: "Big clean before the in-laws visit" },
    { id: "tx-33", date: "2026-11-21", payee: "Riverside Park — boat hire", category: "Fun", amount: -30.0, note: "Saturday rowing with the kids" },
    { id: "tx-34", date: "2026-11-22", payee: "Whole Foods Market", category: "Groceries", amount: -64.8, note: "Weekly shop" },
    { id: "tx-35", date: "2026-11-23", payee: "FixIt Hardware — LED bulbs", category: "Home", amount: -17.85, note: "Hall and kitchen bulbs" },
    { id: "tx-36", date: "2026-11-25", payee: "City Power — meter top-up", category: "Utilities", amount: -38.5, note: "Prepay meter, cold snap coming" },
    { id: "tx-37", date: "2026-11-26", payee: "Corner Bakery — class treats", category: "Kids", amount: -21.3, note: "Nina's class bake sale" },
    { id: "tx-38", date: "2026-11-26", payee: "BookPeople — Jordan's novel", category: "Fun", amount: -18.99, note: "Hardback, his birthday pick" },
  ],

  // What October looked like in the same ten categories, so Reports can
  // put the two months side by side. These ten figures add up to
  // October's total in the history below — they are the same money,
  // sliced the other way.
  octoberByCategory: {
    Housing: 1850.0,
    Groceries: 968.45,
    Dining: 214.3,
    Transport: 388.2,
    Utilities: 356.75,
    Kids: 402.6,
    Health: 121.45,
    Fun: 268.9,
    Home: 233.65,
    Clothing: 175.8,
  },

  // Already known about December, shown on the dashboard so the end of
  // November is planned against what is coming, not in a vacuum.
  lookahead: [
    { date: "2026-12-01", label: "December rent", detail: "City Rentals, as always on the 1st", amount: 1850.0, income: false },
    { date: "2026-12-03", label: "Maya's salary lands", detail: "School office payroll", amount: 3900.0, income: true },
    { date: "2026-12-05", label: "Jordan's salary lands", detail: "Bus depot payroll", amount: 2950.0, income: true },
    { date: "2026-12-24", label: "Car insurance renews", detail: "SafeDrive, same monthly price", amount: 148.0, income: false },
  ],

  // Monthly spending limits the household set together on 1 November.
  budgets: [
    { category: "Housing", limit: 1850.0, note: "Rent, fixed" },
    { category: "Groceries", limit: 900.0, note: "Four weekly shops + top-ups" },
    { category: "Dining", limit: 320.0, note: "Lunches out + one takeaway a week" },
    { category: "Transport", limit: 380.0, note: "Fuel, metro, bus passes" },
    { category: "Utilities", limit: 420.0, note: "Power, water, internet" },
    { category: "Kids", limit: 350.0, note: "School, clubs, pocket money" },
    { category: "Health", limit: 200.0, note: "Pharmacy + gym" },
    { category: "Fun", limit: 200.0, note: "Films, books, days out" },
    { category: "Home", limit: 250.0, note: "Repairs and small fixes" },
    { category: "Clothing", limit: 180.0, note: "Growing kids, mostly" },
  ],

  // Things the family is saving towards, with what is already in the pot
  // and the amount the family puts in on payday each month — the goals
  // page turns that into a "you get there in …" date for each pot.
  goals: [
    { id: "goal-1", name: "Emergency fund", saved: 5240.0, target: 8000.0, monthly: 250.0, note: "Three months of rent, for peace of mind." },
    { id: "goal-2", name: "Summer holiday by the sea", saved: 1150.0, target: 2400.0, monthly: 120.0, note: "A week at the coast in July, train there and back." },
    { id: "goal-3", name: "New washing machine", saved: 620.0, target: 900.0, monthly: 70.0, note: "The old one leaks. Replace before it floods the kitchen." },
    { id: "goal-4", name: "College top-up for Leo & Nina", saved: 3100.0, target: 5000.0, monthly: 150.0, note: "A little every month, since they were small." },
  ],

  // Regular bills: paid ones are ticked off, the rest are still to pay.
  bills: [
    { id: "bill-1", name: "November rent", payee: "City Rentals", amount: 1850.0, due: "2026-11-01", paid: true, recurring: "Monthly" },
    { id: "bill-2", name: "Electricity — October usage", payee: "City Power", amount: 132.1, due: "2026-11-08", paid: true, recurring: "Monthly" },
    { id: "bill-3", name: "Internet plan", payee: "NorthNet", amount: 79.0, due: "2026-11-15", paid: true, recurring: "Monthly" },
    { id: "bill-4", name: "Gym membership", payee: "FitLife Gym", amount: 45.0, due: "2026-11-17", paid: true, recurring: "Monthly" },
    { id: "bill-5", name: "Water — October usage", payee: "City Water", amount: 64.2, due: "2026-11-18", paid: false, recurring: "Monthly" },
    { id: "bill-6", name: "Mobile phones (2 lines)", payee: "NorthNet Mobile", amount: 96.0, due: "2026-11-20", paid: false, recurring: "Monthly" },
    { id: "bill-7", name: "Car insurance", payee: "SafeDrive Insurance", amount: 148.0, due: "2026-11-24", paid: false, recurring: "Monthly" },
    { id: "bill-8", name: "Streaming — films & kids", payee: "StreamBox", amount: 18.0, due: "2026-11-27", paid: false, recurring: "Monthly" },
  ],

  // How the last three months compare, for the Reports page.
  history: [
    { month: "September 2026", income: 6850.0, spent: 5120.45, saved: 1729.55 },
    { month: "October 2026", income: 6850.0, spent: 4980.1, saved: 1869.9 },
    { month: "November 2026", income: 6850.0, spent: null, saved: null, note: "In progress — spent and saved fill in from the transactions above." },
  ],

  categories: ["Groceries", "Dining", "Transport", "Housing", "Utilities", "Kids", "Health", "Fun", "Home", "Clothing"],
};
