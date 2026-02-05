let config = {
    jwtToken: "",
    deviceId: "aa0d5500-eee4-11f0-a6fc-1dffa956f056",
    thingsboardHost: "https://thingsboard.cloud"
};

function openConfigModal() {
    document.getElementById('configModal').classList.add('active');
}

function closeConfigModal() {
    document.getElementById('configModal').classList.remove('active');
}

document.getElementById('configForm').addEventListener('submit', (e) => {
    e.preventDefault();

    config.thingsboardHost = document.getElementById('tbHost').value.trim();
    config.deviceId = document.getElementById('deviceId').value.trim();
    config.jwtToken = document.getElementById('jwtToken').value.trim();

    closeConfigModal();
    fetchTelemetry();
    alert('Konfigurasi berhasil diterapkan!');
});

function updateConnectionStatus(connected) {
    const el = document.getElementById('connectionStatus');
    el.textContent = connected ? '● Terhubung' : '● Terputus';
    el.className = 'connection-status ' + (connected ? 'connected' : 'disconnected');
}

function calculatePercentage(distance, maxDistance = 13) {
    if (!distance || distance === "N/A") return 0;
    const dist = parseFloat(distance);
    return Math.round(((maxDistance - dist) / maxDistance) * 100);
}

function updateLevel(id, percent) {
    const el = document.getElementById(id);
    percent = Math.max(0, Math.min(100, percent));
    el.style.height = percent + '%';
    el.textContent = percent + '%';
}

async function fetchTelemetry() {
    if (!config.jwtToken || !config.deviceId) return;

    const url = `${config.thingsboardHost}/api/plugins/telemetry/DEVICE/${config.deviceId}/values/timeseries?keys=dist_basah,dist_kering,dist_logam,jenis_sampah,status`;

    try {
        const res = await fetch(url, {
            headers: {
                "X-Authorization": config.jwtToken
            }
        });

        const data = await res.json();

        const distBasah = data.dist_basah?.[0]?.value ?? "N/A";
        const distKering = data.dist_kering?.[0]?.value ?? "N/A";
        const distLogam = data.dist_logam?.[0]?.value ?? "N/A";

        document.getElementById("distBasah").textContent = distBasah;
        document.getElementById("distKering").textContent = distKering;
        document.getElementById("distLogam").textContent = distLogam;

        updateLevel("levelBasah", calculatePercentage(distBasah));
        updateLevel("levelKering", calculatePercentage(distKering));
        updateLevel("levelLogam", calculatePercentage(distLogam));

        updateConnectionStatus(true);

    } catch (err) {
        updateConnectionStatus(false);
        console.error(err);
    }
}

setInterval(fetchTelemetry, 2000);