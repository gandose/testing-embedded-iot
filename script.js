// State awal lampu
let isLampOn = false;

// Ambil elemen DOM
const toggleBtn = document.getElementById('toggleBtn');
const bulbWrapper = document.getElementById('bulbWrapper');
const statusText = document.getElementById('statusText');
const logList = document.getElementById('logList');
const clearLogBtn = document.getElementById('clearLogBtn');

// Fungsi untuk menambah catatan ke kotak log
function addLog(message) {
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour12: false });
    
    const li = document.createElement('li');
    li.textContent = `[${timeString}] ${message}`;
    
    // Masukkan log terbaru di paling atas
    logList.prepend(li);
}

// Fungsi simulasi/eksekusi perintah ke perangkat embedded
function sendCommandToDevice(state) {
    const command = state ? 'ON' : 'OFF';
    
    // --- TEMPAT INTEGRASI HARDWARE NANTI ---
    // Contoh jika nanti menggunakan HTTP Request ke IP lokal ESP32:
    /*
    fetch(`http://192.168.1.100/led?state=${command}`)
        .then(response => console.log('Sukses terkirim ke ESP32'))
        .catch(error => console.error('Gagal terhubung ke perangkat:', error));
    */
    
    console.log(`Mengirim payload ke perangkat: { "lamp": "${command}" }`);
    addLog(`Perintah terkirim: Lampu ${command}`);
}

// Fungsi memperbarui tampilan UI
function updateUI() {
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

// Event listener saat tombol utama diklik
toggleBtn.addEventListener('click', () => {
    isLampOn = !isLampOn; // Ubah status (true <-> false)
    updateUI();
    sendCommandToDevice(isLampOn);
});

// Event listener untuk menghapus log
clearLogBtn.addEventListener('click', () => {
    logList.innerHTML = '<li>Log dibersihkan.</li>';
});
