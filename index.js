// ==================== DATA STORAGE ==================== 

let selectedTrain = null;
let bookingData = {
    passengers: []
};

// Data dummy tiket (ganti dengan API PHP nantinya)
const dummyTickets = [
    {
        id: 1,
        train_name: 'Argo Bromo Anggrek',
        train_code: 'A2001',
        departure_station: 'CGK',
        departure_time: '18:00',
        arrival_station: 'BND',
        arrival_time: '21:30',
        duration: '3h 30m',
        date: new Date().toISOString().split('T')[0],
        class: 'ekonomi',
        seats_available: 24,
        price: 150000,
        status: 'pending'
    },
    {
        id: 2,
        train_name: 'Padang Ekspres',
        train_code: 'P2002',
        departure_station: 'CGK',
        departure_time: '08:00',
        arrival_station: 'BND',
        arrival_time: '10:45',
        duration: '2h 45m',
        date: new Date().toISOString().split('T')[0],
        class: 'bisnis',
        seats_available: 12,
        price: 250000,
        status: 'confirmed'
    }
];

const riwayatTickets = [
    {
        id: 'TK001',
        train_name: 'Argo Bromo Anggrek',
        train_code: 'A2001',
        departure: 'Jakarta - Bandung',
        date: '2024-01-15',
        time: '18:00',
        passenger: 'John Doe',
        price: 150000,
        status: 'completed'
    },
    {
        id: 'TK002',
        train_name: 'Padang Ekspres',
        train_code: 'P2002',
        departure: 'Jakarta - Bandung',
        date: '2024-01-20',
        time: '08:00',
        passenger: 'Jane Smith',
        price: 250000,
        status: 'confirmed'
    },
    {
        id: 'TK003',
        train_name: 'Mutiara Timur',
        train_code: 'M2003',
        departure: 'Jakarta - Surabaya',
        date: '2024-02-10',
        time: '10:30',
        passenger: 'Bob Johnson',
        price: 350000,
        status: 'pending'
    }
];

// ==================== DOM ELEMENTS ==================== 

const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const closeSidebar = document.getElementById('closeSidebar');
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const formPencarian = document.getElementById('formPencarian');
const btnMinus = document.getElementById('btnMinus');
const btnPlus = document.getElementById('btnPlus');
const jumlahPenumpang = document.getElementById('jumlah-penumpang');
const hasilPencarian = document.getElementById('hasilPencarian');
const hasilInfo = document.getElementById('hasil-info');
const formPemesanan = document.getElementById('formPemesanan');
const bookingSummary = document.getElementById('bookingSummary');
const passengerForms = document.getElementById('passengerForms');
const riwayatTiket = document.getElementById('riwayatTiket');
const filterStatus = document.getElementById('filterStatus');
const detailModal = document.getElementById('detailModal');
const closeModal = document.querySelector('.close');
const modalBody = document.getElementById('modalBody');
const logoutBtn = document.getElementById('logoutBtn');

// ==================== EVENT LISTENERS ==================== 

// Mobile Menu Toggle
menuToggle.addEventListener('click', () => {
    sidebar.classList.add('active');
});

closeSidebar.addEventListener('click', () => {
    sidebar.classList.remove('active');
});

// Navigation
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class dari semua items
        navItems.forEach(nav => nav.classList.remove('active'));
        
        // Add active class ke item yang diklik
        item.classList.add('active');
        
        // Hide all sections
        sections.forEach(section => section.classList.remove('active'));
        
        // Show selected section
        const sectionId = item.getAttribute('data-section') + '-section';
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
        }
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
    });
});

// Form Pencarian
formPencarian.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const stasiun_asal = document.getElementById('stasiun-asal').value;
    const stasiun_tujuan = document.getElementById('stasiun-tujuan').value;
    const tanggal = document.getElementById('tanggal-keberangkatan').value;
    const kelas = document.querySelector('input[name="kelas_penumpang"]:checked').value;
    
    // Validasi
    if (!stasiun_asal || !stasiun_tujuan) {
        alert('Harap pilih stasiun keberangkatan dan tujuan');
        return;
    }
    
    if (stasiun_asal === stasiun_tujuan) {
        alert('Stasiun asal dan tujuan tidak boleh sama');
        return;
    }
    
    // Filter data (dalam praktik, kirim ke PHP)
    const results = dummyTickets.filter(train => 
        train.departure_station === stasiun_asal &&
        train.arrival_station === stasiun_tujuan &&
        train.class === kelas
    );
    
    displaySearchResults(results, stasiun_asal, stasiun_tujuan, tanggal);
    
    // Navigate ke hasil pencarian
    navItems.forEach(nav => nav.classList.remove('active'));
    navItems.forEach(nav => {
        if (nav.getAttribute('data-section') === 'hasil-pencarian') {
            nav.classList.add('active');
        }
    });
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById('hasil-pencarian-section').classList.add('active');
    
    window.scrollTo(0, 0);
});

// Jumlah Penumpang
btnMinus.addEventListener('click', () => {
    let current = parseInt(jumlahPenumpang.value);
    if (current > 1) {
        jumlahPenumpang.value = current - 1;
    }
});

btnPlus.addEventListener('click', () => {
    let current = parseInt(jumlahPenumpang.value);
    if (current < 6) {
        jumlahPenumpang.value = current + 1;
    }
});

// Form Pemesanan
formPemesanan.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(formPemesanan);
    const data = {
        train_id: selectedTrain?.id,
        passengers: []
    };
    
    // Collect passenger data
    const passengerInputs = passengerForms.querySelectorAll('.passenger-form');
    passengerInputs.forEach(form => {
        const nama = form.querySelector('input[name="nama_penumpang"]').value;
        const identitas = form.querySelector('input[name="nomor_identitas"]').value;
        const email = form.querySelector('input[name="email"]').value;
        const telpon = form.querySelector('input[name="nomor_telpon"]').value;
        
        data.passengers.push({
            nama_penumpang: nama,
            nomor_identitas: identitas,
            email: email,
            nomor_telpon: telpon
        });
    });
    
    // TODO: Kirim data ke PHP
    console.log('Data pemesanan:', data);
    
    // Simulasi submit ke PHP
    submitBooking(data);
});

// Filter Riwayat
filterStatus.addEventListener('change', () => {
    const status = filterStatus.value;
    displayRiwayatTiket(status);
});

// Close Modal
closeModal.addEventListener('click', () => {
    detailModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === detailModal) {
        detailModal.style.display = 'none';
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    if (confirm('Anda yakin ingin keluar?')) {
        // TODO: Redirect ke halaman login
        alert('Anda telah keluar dari sistem');
    }
});

// ==================== FUNCTIONS ==================== 

function displaySearchResults(results, from, to, date) {
    if (results.length === 0) {
        hasilInfo.textContent = `Tidak ada kereta ditemukan dari ${from} ke ${to} pada tanggal ${date}`;
        hasilPencarian.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <p>Tidak ada kereta yang sesuai dengan kriteria pencarian Anda</p>
            </div>
        `;
        return;
    }
    
    hasilInfo.textContent = `Ditemukan ${results.length} kereta dari ${from} ke ${to} pada tanggal ${date}`;
    
    hasilPencarian.innerHTML = results.map(train => `
        <div class="train-card">
            <div class="train-header">
                <div class="train-info">
                    <h3>${train.train_name}</h3>
                    <p>Kode: ${train.train_code} | Kelas: ${capitalizeFirst(train.class)}</p>
                </div>
            </div>
            
            <div class="train-route">
                <div class="station">
                    <div class="station-time">${train.departure_time}</div>
                    <div class="station-name">${getStationName(train.departure_station)}</div>
                </div>
                <div class="route-line"></div>
                <div class="station">
                    <div class="station-time">${train.arrival_time}</div>
                    <div class="station-name">${getStationName(train.arrival_station)}</div>
                </div>
            </div>
            
            <div class="train-details">
                <div class="detail-item">
                    <div class="detail-label">Durasi</div>
                    <div class="detail-value">${train.duration}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Kursi Tersedia</div>
                    <div class="detail-value">${train.seats_available}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Harga per Penumpang</div>
                    <div class="detail-value">Rp ${formatCurrency(train.price)}</div>
                </div>
            </div>
            
            <div class="train-footer">
                <div class="price-section">
                    <div class="price-label">Total Harga</div>
                    <div class="price">Rp ${formatCurrency(train.price * parseInt(jumlahPenumpang.value))}</div>
                </div>
                <button class="btn-primary btn-pesan" onclick="selectTrain(${train.id}, '${train.train_name}', ${train.price})">
                    <i class="fas fa-check"></i> Pesan Sekarang
                </button>
            </div>
        </div>
    `).join('');
}

function selectTrain(trainId, trainName, price) {
    const train = dummyTickets.find(t => t.id === trainId);
    selectedTrain = train;
    
    const jumlah = parseInt(jumlahPenumpang.value);
    
    // Update booking summary
    bookingSummary.innerHTML = `
        <div class="summary-item">
            <strong>${trainName}</strong>
            Kode: ${train.train_code}
        </div>
        <div class="summary-item">
            <strong>${getStationName(train.departure_station)} → ${getStationName(train.arrival_station)}</strong>
            ${train.departure_time} - ${train.arrival_time}
        </div>
        <div class="summary-item">
            <strong>Jumlah Penumpang:</strong>
            ${jumlah} orang
        </div>
        <div class="summary-item">
            <strong>Total Harga:</strong>
            Rp ${formatCurrency(price * jumlah)}
        </div>
    `;
    
    // Create passenger forms
    let passengerHTML = '';
    for (let i = 1; i <= jumlah; i++) {
        passengerHTML += `
            <div class="passenger-form">
                <h4 style="margin-bottom: 16px; color: #0066cc;">Penumpang ${i}</h4>
                <div class="form-group">
                    <label>Nama Lengkap</label>
                    <input type="text" name="nama_penumpang" placeholder="Masukkan nama lengkap" required>
                </div>
                <div class="form-group">
                    <label>Nomor Identitas (KTP/SIM)</label>
                    <input type="text" name="nomor_identitas" placeholder="Masukkan nomor identitas" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" name="email" placeholder="Masukkan email" required>
                </div>
                <div class="form-group">
                    <label>Nomor Telepon</label>
                    <input type="tel" name="nomor_telpon" placeholder="Masukkan nomor telepon" required>
                </div>
            </div>
        `;
    }
    passengerForms.innerHTML = passengerHTML;
    
    // Navigate ke pemesanan
    navItems.forEach(nav => nav.classList.remove('active'));
    navItems.forEach(nav => {
        if (nav.getAttribute('data-section') === 'pemesanan') {
            nav.classList.add('active');
        }
    });
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById('pemesanan-section').classList.add('active');
    
    window.scrollTo(0, 0);
}

function submitBooking(data) {
    // TODO: Ganti dengan AJAX ke PHP endpoint
    console.log('Mengirim data ke PHP:', data);
    
    // Simulasi response
    setTimeout(() => {
        alert('Pemesanan berhasil! Nomor referensi: BK' + Date.now());
        formPemesanan.reset();
        selectedTrain = null;
    }, 1000);
}

function displayRiwayatTiket(statusFilter = '') {
    let filteredTickets = riwayatTickets;
    
    if (statusFilter) {
        filteredTickets = riwayatTickets.filter(ticket => ticket.status === statusFilter);
    }
    
    if (filteredTickets.length === 0) {
        riwayatTiket.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-ticket-alt"></i>
                <p>Tidak ada tiket ditemukan</p>
            </div>
        `;
        return;
    }
    
    riwayatTiket.innerHTML = filteredTickets.map(ticket => `
        <div class="tiket-card">
            <div class="tiket-info">
                <div class="tiket-header">
                    <span class="tiket-number">${ticket.id}</span>
                    <span class="tiket-status status-${ticket.status}">${capitalizeFirst(ticket.status)}</span>
                </div>
                <div class="tiket-details">
                    <div class="tiket-detail">
                        <span class="tiket-detail-label">Kereta</span>
                        <span class="tiket-detail-value">${ticket.train_name}</span>
                    </div>
                    <div class="tiket-detail">
                        <span class="tiket-detail-label">Rute</span>
                        <span class="tiket-detail-value">${ticket.departure}</span>
                    </div>
                    <div class="tiket-detail">
                        <span class="tiket-detail-label">Tanggal & Jam</span>
                        <span class="tiket-detail-value">${formatDate(ticket.date)} ${ticket.time}</span>
                    </div>
                    <div class="tiket-detail">
                        <span class="tiket-detail-label">Penumpang</span>
                        <span class="tiket-detail-value">${ticket.passenger}</span>
                    </div>
                    <div class="tiket-detail">
                        <span class="tiket-detail-label">Harga</span>
                        <span class="tiket-detail-value" style="color: #22c55e;">Rp ${formatCurrency(ticket.price)}</span>
                    </div>
                </div>
            </div>
            <div class="tiket-actions">
                <button class="btn-detail" onclick="showTicketDetail('${ticket.id}')">
                    <i class="fas fa-eye"></i> Detail
                </button>
                ${ticket.status !== 'completed' ? `
                    <button class="btn-cancel" onclick="cancelTicket('${ticket.id}')">
                        <i class="fas fa-times"></i> Batalkan
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function showTicketDetail(ticketId) {
    const ticket = riwayatTickets.find(t => t.id === ticketId);
    if (!ticket) return;
    
    modalBody.innerHTML = `
        <h2>Detail Tiket</h2>
        <div style="margin-top: 20px; line-height: 1.8;">
            <p><strong>Nomor Tiket:</strong> ${ticket.id}</p>
            <p><strong>Kereta:</strong> ${ticket.train_name} (${ticket.train_code})</p>
            <p><strong>Rute:</strong> ${ticket.departure}</p>
            <p><strong>Tanggal & Jam:</strong> ${formatDate(ticket.date)} ${ticket.time}</p>
            <p><strong>Penumpang:</strong> ${ticket.passenger}</p>
            <p><strong>Harga:</strong> Rp ${formatCurrency(ticket.price)}</p>
            <p><strong>Status:</strong> <span style="padding: 4px 8px; background: #e5e7eb; border-radius: 4px;">${capitalizeFirst(ticket.status)}</span></p>
        </div>
    `;
    detailModal.style.display = 'block';
}

function cancelTicket(ticketId) {
    if (confirm('Anda yakin ingin membatalkan tiket ini?')) {
        alert('Tiket telah dibatalkan. Uang akan dikembalikan dalam 3-5 hari kerja.');
        // TODO: Kirim request pembatalan ke PHP
    }
}

// ==================== UTILITY FUNCTIONS ==================== 

function getStationName(code) {
    const stations = {
        'CGK': 'Jakarta',
        'BND': 'Bandung',
        'SBY': 'Surabaya',
        'YIA': 'Yogyakarta',
        'MED': 'Medan',
        'PLG': 'Palembang'
    };
    return stations[code] || code;
}

function formatCurrency(amount) {
    return amount.toLocaleString('id-ID');
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// ==================== INITIALIZATION ====================

// Display riwayat tiket saat halaman dimuat
displayRiwayatTiket();

// Set minimum date untuk input
const today = new Date().toISOString().split('T')[0];
document.getElementById('tanggal-keberangkatan').min = today;

console.log('RailBook app initialized successfully!');
