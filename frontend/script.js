const form = document.querySelector("#lookup-form");
const ipInput = document.querySelector("#ip");
const lookupButton = form.querySelector('button[type="submit"]');
const useMyIpButton = document.querySelector("#use-my-ip");
const result = document.querySelector("#result");
const mapElement = document.querySelector("#map");

let map;
let marker;

function showLocationOnMap(latitude, longitude) {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !window.L) {
        return;
    }

    const coordinates = [latitude, longitude];
    mapElement.hidden = false;

    if (!map) {
        map = L.map(mapElement).setView(coordinates, 8);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        marker = L.marker(coordinates).addTo(map);
    } else {
        map.invalidateSize();
        map.setView(coordinates, 8);
        marker.setLatLng(coordinates);
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const ip = ipInput.value.trim();
    mapElement.hidden = true;
    result.textContent = "Looking up…";
    lookupButton.disabled = true;
    useMyIpButton.disabled = true;

    try {
        const response = await fetch(`/api/geo?ip=${encodeURIComponent(ip)}`);
        const data = await response.json();

        if (response.ok) {
            const place = [data.city, data.country].filter(Boolean).join(", ");

            result.textContent = place
                ? `Approximate location: ${place}`
                : "No city or country details available.";

            showLocationOnMap(data.latitude, data.longitude);
        } else {
            result.textContent = data.error ?? "Lookup failed.";
        }
    } catch {
        result.textContent = "Could not complete the lookup. Try again.";
    } finally {
        lookupButton.disabled = false;
        useMyIpButton.disabled = false;
    }
});

useMyIpButton.addEventListener("click", async () => {
    mapElement.hidden = true;
    result.textContent = "Finding your public IP…";
    lookupButton.disabled = true;
    useMyIpButton.disabled = true;

    try {
        const response = await fetch("https://api64.ipify.org?format=json");

        if (!response.ok) {
            throw new Error("Public IP lookup failed");
        }

        const data = await response.json();
        ipInput.value = data.ip;
        result.textContent = "Public IP filled in. Click Look up to see its approximate location.";
    } catch {
        result.textContent = "Couldn’t detect your public IP. You can enter it manually.";
    } finally {
        lookupButton.disabled = false;
        useMyIpButton.disabled = false;
    }
});