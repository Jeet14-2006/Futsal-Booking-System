
// Default futsal venues
const defaultFutsals = [
    ["Goal Zone Futsal", "Baneshwor", 1500],
    ["Kick Off Futsal", "Koteshwor", 1200],
    ["Champions Futsal", "Lalitpur", 1800],
    ["Arena Futsal", "Bhaktapur", 1400],
    ["United Futsal", "Chabahil", 1300],
    ["Victory Futsal", "Kalanki", 1500],
    ["Super Goal Futsal", "Boudha", 1200],
    ["Elite Futsal", "Maitidevi", 1600],
    ["Star Futsal", "Thimi", 1400],
    ["Power Play Futsal", "Satdobato", 1700],
    ["Dream Futsal", "Pepsicola", 1300],
    ["Royal Futsal", "Jawalakhel", 1800]
].map((f, i) => ({
    id: i + 1, name: f[0], location: f[1], price: f[2]
}));

function load(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
}

let futsals = load("futsals", defaultFutsals);
let bookings = load("bookings", []);

const times = [
    "6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM",
    "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM",
    "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
    "6:00 PM", "7:00 PM", "8:00 PM"
];

const $ = id => document.getElementById(id);

function save() {
    localStorage.setItem("futsals", JSON.stringify(futsals));
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

function displayFutsals() {
    let search = $("search").value.toLowerCase();

    $("futsalList").innerHTML = futsals
        .filter(f => (f.name + f.location).toLowerCase().includes(search))
        .map(f => `
            <div class="card">
                <h3>${f.name}</h3>
                <p>Location: ${f.location}</p>
                <p>Price: Rs. ${f.price}</p>
                <button onclick="selectFutsal(${f.id})">Book Now</button>
            </div>
        `).join("");
}

function updateDropdown() {
    $("futsalSelect").innerHTML =
        '<option value="">Select Futsal</option>' +
        futsals.map(f =>
            `<option value="${f.id}">${f.name}</option>`
        ).join("");
}

function selectFutsal(id) {
    $("futsalSelect").value = id;
    updateTimes();
    $("booking").scrollIntoView({ behavior: "smooth" });
}

function updateTimes() {
    let id = Number($("futsalSelect").value);
    let date = $("bookingDate").value;

    $("bookingTime").innerHTML =
        '<option value="">Select Time</option>' +
        times.map(t => {
            let booked = bookings.some(b =>
                b.futsalId === id &&
                b.date === date &&
                b.time === t &&
                b.status !== "Cancelled"
            );

            return `<option value="${t}" ${booked ? "disabled" : ""}>
                ${t} ${booked ? "- Booked" : "- Available"}
            </option>`;
        }).join("");
}

$("futsalSelect").addEventListener("change", updateTimes);
$("bookingDate").addEventListener("change", updateTimes);

$("bookingDate").min = new Date().toLocaleDateString("en-CA");

$("bookingForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let id = Number($("futsalSelect").value);
    let futsal = futsals.find(f => f.id === id);
    let name = $("customerName").value.trim();
    let phone = $("customerPhone").value.trim();
    let date = $("bookingDate").value;
    let time = $("bookingTime").value;

    if (!futsal || !/^\d{7,15}$/.test(phone)) {
        alert("Please enter valid booking details.");
        return;
    }

    if (!time || bookings.some(b =>
        b.futsalId === id && b.date === date &&
        b.time === time && b.status !== "Cancelled"
    )) {
        alert("This time slot is unavailable. Please choose another.");
        updateTimes();
        return;
    }

    bookings.push({
        id: Date.now(),
        name, phone,
        futsalId: id,
        futsalName: futsal.name,
        date, time,
        amount: futsal.price,
        status: "Confirmed"
    });

    save();
    this.reset();
    $("bookingDate").min = new Date().toLocaleDateString("en-CA");
    updateTimes();
    displayMyBookings();
    updateAdmin();
    alert("Booking confirmed successfully!");
});

function displayMyBookings() {
    $("bookingList").innerHTML = bookings.length
        ? bookings.map(b => `
            <div class="booking-card">
                <h3>${b.futsalName}</h3>
                <p>Name: ${b.name}</p>
                <p>Date: ${b.date} | Time: ${b.time}</p>
                <p>Status: ${b.status}</p>
                ${b.status !== "Cancelled"
                    ? `<button class="danger" onclick="cancelBooking(${b.id})">Cancel Booking</button>`
                    : ""}
            </div>
        `).join("")
        : "<p>No bookings yet.</p>";
}

function cancelBooking(id) {
    if (!confirm("Cancel this booking?")) return;

    let booking = bookings.find(b => b.id === id);
    if (booking) booking.status = "Cancelled";

    save();
    displayMyBookings();
    updateAdmin();
    updateTimes();
}

// Admin login
function showLogin() {
    $("loginModal").style.display = "flex";
}

function closeLogin() {
    $("loginModal").style.display = "none";
}

function login() {
    if ($("adminUser").value === "admin" &&
        $("adminPass").value === "admin123") {
        closeLogin();
        $("adminPanel").style.display = "block";
        $("venues").style.display = "none";
        $("booking").style.display = "none";
        $("myBookings").style.display = "none";
        $("home").style.display = "none";
        updateAdmin();
        $("adminPanel").scrollIntoView();
    } else {
        $("loginMessage").textContent = "Incorrect username or password!";
    }
}

function logout() {
    $("adminPanel").style.display = "none";
    $("venues").style.display = "block";
    $("booking").style.display = "block";
    $("myBookings").style.display = "block";
    $("home").style.display = "block";
}

// Add and edit futsals
$("futsalForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let id = Number($("editFutsalId").value);
    let data = {
        name: $("newFutsalName").value.trim(),
        location: $("newFutsalLocation").value.trim(),
        price: Number($("newFutsalPrice").value)
    };

    if (id) {
        let f = futsals.find(f => f.id === id);
        Object.assign(f, data);
        bookings.forEach(b => {
            if (b.futsalId === id) b.futsalName = data.name;
        });
    } else {
        futsals.push({ id: Date.now(), ...data });
    }

    this.reset();
    $("editFutsalId").value = "";
    save();
    displayFutsals();
    updateDropdown();
    updateAdmin();
});

function editFutsal(id) {
    let f = futsals.find(f => f.id === id);
    if (!f) return;

    $("editFutsalId").value = f.id;
    $("newFutsalName").value = f.name;
    $("newFutsalLocation").value = f.location;
    $("newFutsalPrice").value = f.price;
    $("futsalForm").scrollIntoView();
}

function deleteFutsal(id) {
    let active = bookings.some(b =>
        b.futsalId === id && b.status !== "Cancelled"
    );

    if (active) {
        alert("Cancel active bookings before deleting this futsal.");
        return;
    }

    if (!confirm("Delete this futsal?")) return;

    futsals = futsals.filter(f => f.id !== id);
    save();
    displayFutsals();
    updateDropdown();
    updateAdmin();
}

// Admin booking cancellation
function adminCancel(id) {
    cancelBooking(id);
}

// Admin dashboard
function updateAdmin() {
    $("totalFutsals").textContent = futsals.length;
    $("totalBookings").textContent = bookings.filter(b =>
        b.status !== "Cancelled"
    ).length;

    $("totalCustomers").textContent =
        new Set(bookings.map(b => b.phone)).size;

    $("totalRevenue").textContent = bookings
        .filter(b => b.status === "Confirmed")
        .reduce((sum, b) => sum + Number(b.amount), 0);

    $("futsalTable").innerHTML = `
        <table>
            <tr><th>Name</th><th>Location</th><th>Price</th><th>Actions</th></tr>
            ${futsals.map(f => `
                <tr>
                    <td>${f.name}</td>
                    <td>${f.location}</td>
                    <td>Rs. ${f.price}</td>
                    <td>
                        <button onclick="editFutsal(${f.id})">Edit</button>
                        <button class="danger" onclick="deleteFutsal(${f.id})">Delete</button>
                    </td>
                </tr>
            `).join("")}
        </table>`;

    $("adminBookings").innerHTML = `
        <table>
            <tr><th>Customer</th><th>Futsal</th><th>Date</th><th>Time</th><th>Status</th><th>Action</th></tr>
            ${bookings.map(b => `
                <tr>
                    <td>${b.name}</td>
                    <td>${b.futsalName}</td>
                    <td>${b.date}</td>
                    <td>${b.time}</td>
                    <td>${b.status}</td>
                    <td>${b.status !== "Cancelled"
                        ? `<button class="danger" onclick="adminCancel(${b.id})">Cancel</button>`
                        : "-"}</td>
                </tr>
            `).join("")}
        </table>`;

    let customers = {};
    bookings.forEach(b => {
        if (!customers[b.phone]) customers[b.phone] = b.name;
    });

    $("customerTable").innerHTML = `
        <table>
            <tr><th>Customer Name</th><th>Phone Number</th></tr>
            ${Object.entries(customers).map(([phone, name]) => `
                <tr><td>${name}</td><td>${phone}</td></tr>
            `).join("")}
        </table>`;

    if (!bookings.length) {
        $("adminBookings").innerHTML = "<p>No bookings available.</p>";
    }

    if (!Object.keys(customers).length) {
        $("customerTable").innerHTML = "<p>No customers available.</p>";
    }
}

// Start website
displayFutsals();
updateDropdown();
displayMyBookings();
updateTimes();
updateAdmin();
