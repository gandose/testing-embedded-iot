// ==========================================
// 1. KONFIGURASI MQTT (Sesuai Firmware ESP32)
// ==========================================
const MQTT_BROKER = 'wss://broker.hivemq.com:8884/mqtt'; // Port 8000 untuk WebSocket lokal (HTTP/File)
const MQTT_TOPIC = 'lampu-esp32-unik-anda/led/cmd';
const CLIENT_ID = 'WebDashboard_' + Math.random().toString(16).substring(2, 8);

// State awal
let isLampOn = false;
let isConnected = false;

// Ambil elemen DOM
const toggleBtn = document.getElementById('toggleBtn');
const bulbWrapper = document.getElementById('bulbWrapper');
const statusText = document.getElementById('statusText');
const connectionStatus = document.getElementById('connectionStatus');
const logList = document.getElementById('logList');
const clearLogBtn = document.getElementById('clearLogBtn');

// ==========================================
// 2. FUNGSI LOG & TAMPILAN UI
// ==========================================
function addLog(message) {
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour12: false });
    
    const li = document.createElement('li');
    li.textContent = `[${timeString}] ${message}`;
    logList.prepend(li);
}

function updateConnectionUI(connected) {
    isConnected = connected;
    if (connected) {
        connectionStatus.textContent = 'MQTT Connected';
        connectionStatus.className = 'badge connected';
        toggleBtn.disabled = false;
        updateLampUI();
    } else {
        connectionStatus.textContent = 'Disconnected';
        connectionStatus.className = 'badge disconnected';
        toggleBtn.disabled = true;
        toggleBtn.textContent = 'Terputus dari Broker...';
    }
}

function updateLampUI() {
    if (isLampOn) {
        bulbWrapper.classList.add('active');
        statusText.textContent = 'LAMPU MENYALA';
        statusText.style.color = '#facc15';
        
        toggleBtn.textContent = 'Matikan Lampu';
        toggleBtn.classList.remove('btn-off');
        toggleBtn.classList.add('btn-on');
    } else {
        bulbWrapper.classList.remove('active');
        statusText.textContent = 'LAMPU MATI';
        statusText.style.color = '#f8fafc';
        
        toggleBtn.textContent = 'Nyalakan Lampu';
        toggleBtn.classList.remove('btn-on');
        toggleBtn.classList.add('btn-off');
    }
}

// ==========================================
// 3. INISIALISASI KONEKSI MQTT
// ==========================================
addLog(`Menghubungkan ke ${MQTT_BROKER}...`);

const client = mqtt.connect(MQTT_BROKER, {
    clientId: CLIENT_ID,
    clean: true,
    connectTimeout: 4000,
    reconnectPeriod: 3000, // Otomatis reconnect tiap 3 detik jika putus
});

// Event: Berhasil terhubung ke broker
client.on('connect', () => {
    updateConnectionUI(true);
    addLog(`Terhubung ke HiveMQ (ID: ${CLIENT_ID})`);
    
    // Opsional: Ikut subscribe ke topik yang sama agar dashboard sinkron 
    // jika ada perangkat/aplikasi lain yang mengirim perintah ke ESP32
    client.subscribe(MQTT_TOPIC, (err) => {
        if (!err) {
            addLog(`Subscribed ke topik: ${MQTT_TOPIC}`);
        }
    });
});

// Event: Menerima pesan masuk (Sinkronisasi state)
client.on('message', (topic, message) => {
    const payload = message.toString().trim().toUpperCase();
    
    if (topic === MQTT_TOPIC) {
        if (payload === 'ON' || payload === '1') {
            isLampOn = true;
            updateLampUI();
        } else if (payload === 'OFF' || payload === '0') {
            isLampOn = false;
            updateLampUI();
        }
    }
});

// Event: Koneksi terputus atau error
client.on('close', () => {
    if (isConnected) {
        updateConnectionUI(false);
        addLog('Koneksi MQTT terputus. Mencoba menghubungkan ulang...');
    }
});

client.on('error', (err) => {
    console.error('MQTT Error:', err);
    addLog(`Error koneksi: ${err.message}`);
});

// ==========================================
// 4. EVENT LISTENER TOMBOL
// ==========================================
toggleBtn.addEventListener('click', () => {
    if (!isConnected) return;

    // Tentukan perintah berikutnya
    const nextState = !isLampOn;
    const payload = nextState ? 'ON' : 'OFF';

    // Publish pesan ke broker HiveMQ
    client.publish(MQTT_TOPIC, payload, { qos: 0, retain: false }, (err) => {
        if (!err) {
            isLampOn = nextState;
            updateLampUI();
            addLog(`Publish [${MQTT_TOPIC}]: ${payload}`);
        } else {
            addLog(`Gagal mengirim perintah: ${err.message}`);
        }
    });
});

clearLogBtn.addEventListener('click', () => {
    logList.innerHTML = '<li>Log dibersihkan.</li>';
});
