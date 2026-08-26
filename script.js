console.log("RuralCare started");

// ==========================================
// RURAL ROAD NETWORK
// ==========================================

const graph = {
    A: [
        { node: "B", weight: 5 },
        { node: "C", weight: 6 }
    ],

    B: [
        { node: "A", weight: 5 },
        { node: "D", weight: 3 },
        { node: "H1", weight: 4 }
    ],

    C: [
        { node: "A", weight: 6 },
        { node: "D", weight: 4 }
    ],

    D: [
        { node: "B", weight: 3 },
        { node: "C", weight: 4 },
        { node: "H2", weight: 5 }
    ],

    H1: [
        { node: "B", weight: 4 }
    ],

    H2: [
        { node: "D", weight: 5 }
    ]
};


// ==========================================
// DIJKSTRA ALGORITHM
// ==========================================

function dijkstra(graph, start, destination) {

    const distances = {};
    const previous = {};
    const unvisited = new Set();

    // Set initial distances
    for (const node in graph) {
        distances[node] = Infinity;
        previous[node] = null;
        unvisited.add(node);
    }

    distances[start] = 0;

    while (unvisited.size > 0) {

        // Find node with smallest distance
        let current = null;
        let smallestDistance = Infinity;

        for (const node of unvisited) {

            if (distances[node] < smallestDistance) {
                smallestDistance = distances[node];
                current = node;
            }
        }

        // No reachable nodes remaining
        if (current === null) {
            break;
        }

        // Destination reached
        if (current === destination) {
            break;
        }

        unvisited.delete(current);

        // Check neighbours
        for (const edge of graph[current]) {

            if (!unvisited.has(edge.node)) {
                continue;
            }

            const newDistance =
                distances[current] + edge.weight;

            if (newDistance < distances[edge.node]) {

                distances[edge.node] = newDistance;
                previous[edge.node] = current;
            }
        }
    }

    // Build shortest path
    const path = [];

    let current = destination;

    while (current !== null) {

        path.unshift(current);
        current = previous[current];
    }

    return {
        path: path,
        distance: distances[destination]
    };
}


// ==========================================
// TEST DIJKSTRA
// ==========================================

const result = dijkstra(graph, "A", "H1");

console.log("Shortest Path:", result.path);
console.log("Travel Time:", result.distance);
// ==========================================
// HOSPITAL DATA
// ==========================================

const hospitals = [
    {
        id: "H1",
        name: "Rural Hospital 1",
        doctors: ["General", "Cardiac"],
        medicine: true,
        beds: 3
    },

    {
        id: "H2",
        name: "Rural Hospital 2",
        doctors: ["General"],
        medicine: true,
        beds: 5
    }
];


// ==========================================
// AMBULANCE DATA
// ==========================================

const ambulances = [
    {
        id: "A1",
        location: "A",
        available: true
    },

    {
        id: "A2",
        location: "C",
        available: true
    },

    {
        id: "A3",
        location: "B",
        available: false
    }
];


// ==========================================
// FIND SUITABLE HOSPITAL
// ==========================================

function findHospital(emergencyType) {

    for (const hospital of hospitals) {

        if (
            hospital.doctors.includes(emergencyType) &&
            hospital.beds > 0 &&
            hospital.medicine === true
        ) {
            return hospital;
        }
    }

    return null;
}


// ==========================================
// FIND BEST AMBULANCE
// ==========================================

function findBestAmbulance(patientLocation, hospital) {

    let bestAmbulance = null;
    let bestTime = Infinity;

    for (const ambulance of ambulances) {

        if (!ambulance.available) {
            continue;
        }

        const route = dijkstra(
            graph,
            ambulance.location,
            patientLocation
        );

        if (route.distance < bestTime) {

            bestTime = route.distance;

            bestAmbulance = ambulance;
        }
    }

    return {
        ambulance: bestAmbulance,
        time: bestTime
    };
}


// ==========================================
// DISPATCH EMERGENCY
// ==========================================

function dispatchEmergency() {
        const emergencyRequest = {

        location:
            document.getElementById("location").value,

        type:
            document.getElementById("emergency").value,

        priority:
            Number(
                document.getElementById("priority").value
            )
    };

    emergencyQueue.enqueue(emergencyRequest);

    console.log(
        "Emergency added to queue:",
        emergencyRequest
    );

    console.log(
        "Current queue:",
        emergencyQueue.items
    );
        const nextEmergency = emergencyQueue.dequeue();

    console.log(
        "Processing emergency:",
        nextEmergency
    );

    const location =
        document.getElementById("location").value;

    const emergency =
        document.getElementById("emergency").value;

    const priority =
        document.getElementById("priority").value;


    // Find hospital
    const hospital = findHospital(emergency);


    if (!hospital) {

        document.getElementById("result").innerHTML = `
            <p>❌ No suitable hospital available.</p>
        `;

        return;
    }


    // Find ambulance
    const ambulanceResult =
        findBestAmbulance(location, hospital);


    if (!ambulanceResult.ambulance) {

        document.getElementById("result").innerHTML = `
            <p>❌ No ambulance currently available.</p>
        `;

        return;
    }


    const ambulance =
        ambulanceResult.ambulance;


    // Find route from ambulance to patient
    const ambulanceToPatient =
        dijkstra(
            graph,
            ambulance.location,
            location
        );


    // Find route from patient to hospital
    const patientToHospital =
        dijkstra(
            graph,
            location,
            hospital.id
        );


    const totalTime =
        ambulanceToPatient.distance +
        patientToHospital.distance;


    // Mark ambulance busy
    ambulance.available = false;


    // Reduce hospital bed
    hospital.beds--;


    // Show result
    document.getElementById("result").innerHTML = `

        <h3>🚨 Emergency Dispatched</h3>

        <p>
            <strong>Emergency:</strong>
            ${emergency}
        </p>

        <p>
            <strong>Priority:</strong>
            ${priority}
        </p>

        <p>
            <strong>🚑 Ambulance:</strong>
            ${ambulance.id}
        </p>

        <p>
            <strong>🏥 Hospital:</strong>
            ${hospital.name}
        </p>

        <p>
            <strong>👨‍⚕️ Doctor:</strong>
            ${emergency}
        </p>

        <p>
            <strong>🛣️ Route to Patient:</strong>
            ${ambulanceToPatient.path.join(" → ")}
        </p>

        <p>
            <strong>🛣️ Route to Hospital:</strong>
            ${patientToHospital.path.join(" → ")}
        </p>

        <p>
            <strong>⏱️ Total Travel Time:</strong>
            ${totalTime} minutes
        </p>

        <p>
            <strong>🟢 Status:</strong>
            Ambulance Dispatched
        </p>
    `;
}


// ==========================================
// CONNECT BUTTON
// ==========================================

document
    .getElementById("dispatchBtn")
    .addEventListener(
        "click",
        dispatchEmergency
    );
    // ==========================================
// PRIORITY QUEUE
// ==========================================

class PriorityQueue {

    constructor() {
        this.items = [];
    }

    enqueue(emergency) {

        this.items.push(emergency);

        // Smaller number = higher priority
        this.items.sort(
            (a, b) => a.priority - b.priority
        );
    }

    dequeue() {

        if (this.items.length === 0) {
            return null;
        }

        return this.items.shift();
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }
}


// Create emergency queue
const emergencyQueue = new PriorityQueue();


// ==========================================
// TEST PRIORITY QUEUE
// ==========================================

emergencyQueue.enqueue({
    location: "A",
    type: "Normal",
    priority: 3
});

emergencyQueue.enqueue({
    location: "B",
    type: "Critical",
    priority: 1
});

emergencyQueue.enqueue({
    location: "C",
    type: "Urgent",
    priority: 2
});

console.log("Emergency Queue:", emergencyQueue.items);

console.log(
    "Next Emergency:",
    emergencyQueue.dequeue()
);
// ==========================================
// DYNAMIC ROAD BLOCKAGE
// ==========================================

let roadBlocked = false;


// Save original graph
const originalGraph = JSON.parse(
    JSON.stringify(graph)
);


// Remove a road from both directions
function removeRoad(graphObject, node1, node2) {

    graphObject[node1] =
        graphObject[node1].filter(
            edge => edge.node !== node2
        );

    graphObject[node2] =
        graphObject[node2].filter(
            edge => edge.node !== node1
        );
}


// Block B-D road
function blockRoad() {

    if (roadBlocked) {
        return;
    }

    removeRoad(graph, "B", "D");

    roadBlocked = true;

    document.getElementById("roadStatus").innerHTML =
        "🔴 <strong>B → D road is BLOCKED.</strong> RuralCare will automatically calculate an alternative route.";

    document.getElementById("blockRoadBtn").innerText =
        "🔴 Road Blocked";

    console.log("ROAD BLOCKED: B-D");

}


// Restore roads
function restoreRoads() {

    Object.keys(graph).forEach(node => {
        graph[node] = originalGraph[node].map(
            edge => ({ ...edge })
        );
    });

    roadBlocked = false;

    document.getElementById("roadStatus").innerHTML =
        "🟢 <strong>All roads restored.</strong> Network is operational.";

    document.getElementById("blockRoadBtn").innerText =
        "🚧 Simulate Road Blockage";

    console.log("ALL ROADS RESTORED");

}


// Connect buttons
document
    .getElementById("blockRoadBtn")
    .addEventListener(
        "click",
        blockRoad
    );

document
    .getElementById("resetRoadBtn")
    .addEventListener(
        "click",
        restoreRoads
    );