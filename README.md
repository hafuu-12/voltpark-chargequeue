# Smart Parking Lot

Web version of the OOP console project (`cpp/main.cpp`). Plus the DSA ChargeQueue system (charging stations page).

## Run
`npm install`, `npm test`, `npm run dev` (Node 20+; `dev` downloads `serve` on first use).

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. On vercel.com choose Add New > Project and import it.
3. Set Framework Preset to "Other" and click Deploy. `vercel.json` supplies the build settings.

## Architecture
Vercel does not run the C++ console program as a website, so the logic is ported to JavaScript and runs in the browser. There is no server or database: data is saved per browser (localStorage).

## Viva notes
- Inheritance: `Car`, `Bike`, `Truck`, `EVCar` extend `Vehicle`.
- Polymorphism: `bill()` calls the overridden `calculateFee()`.
- Encapsulation: private `#ticketId` and `#totalRevenue`.
- Composition: `ParkingLot` has `Ticket`s, a `Report` and a `Service`.
- Friend function: JavaScript has none; a static method of `Report` reads the private total instead.
- Data structure: fixed-size parallel arrays (30 slots).
- Algorithm: linear search for a free slot and for a vehicle, O(n).

## Changes from the C++ version
- New files: `index.html`, `style.css`, `js/`, `test/`, `scripts/`, config files. `cpp/main.cpp` is unchanged.
- Input validation; duplicate plates rejected; plates are upper-cased; owner names may contain spaces.
- Exit billing now uses `calculateFee()` instead of an if/else chain (same rates).
- Report also includes revenue. Data survives a page refresh. `records.txt` is a download.

## DSA viva notes (charging stations)
- Linked list (`records`): active vehicles; search, insert at end, update, delete. O(n).
- Queue: waiting vehicles, first in first out. O(1) push and pop.
- Stack: bills, latest first. O(1) push.
- Binary search tree: maintenance by date; inorder traversal gives earliest first. Insert is O(h), O(n) worst case.
- Graph: adjacency matrix with Dijkstra's algorithm, O(V^2).
- Arrays: three charging points per station.

## Changes from the DSA C++ version
- `std::queue` and `std::stack` are replaced by hand-written linked versions in `js/ds.js`.
- Menu and `cin` input became the Charging page. Maintenance tasks may be several words.
- Data is saved per browser. The tree is saved in preorder so its shape is kept.
- The parking page's flat Rs 500 charging service and station billing (Rs 50/kWh) stay separate; Reports adds their revenue.
