// --- CONFIG ---
const STORAGE_KEY = "family_journal_db_v2";
const ADMIN_PASS = "061005";

// DOM Elements
const views = {
    student: document.getElementById('viewStudent'),
    login: document.getElementById('viewLogin'),
    dashboard: document.getElementById('viewDashboard')
};

// --- NAVIGATION ---
const switchView = (target) => {
    Object.values(views).forEach(v => v.classList.add('hidden'));
    views[target].classList.remove('hidden');
    window.scrollTo(0,0);
};

// Nav buttons
document.getElementById('btnNavAdmin').onclick = () => switchView('login');
document.getElementById('btnBackStudent').onclick = () => switchView('student');

// FIX LOGOUT: Langsung keluar ke form utama
document.getElementById('btnLogout').onclick = () => {
    document.getElementById('passInput').value = ""; // Bersihkan password
    switchView('student'); 
};

// --- SUBMIT LOGIC ---
const form = document.getElementById('formJurnal');
form.onsubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    
    const newEntry = {
        name: formData.get('name'),
        role: formData.get('role'),
        morning: formData.get('morning'),
        afternoon: formData.get('afternoon'),
        evening: formData.get('evening'),
        funThing: formData.get('funThing'), // Field baru
        date: new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }),
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    data.unshift(newEntry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    alert("❤️ Ceritamu sudah tersimpan di arsip keluarga!");
    form.reset(); // Otomatis bersih dan harus tulis lagi
};

// --- ADMIN LOGIC ---
document.getElementById('btnLogin').onclick = () => {
    if(document.getElementById('passInput').value === ADMIN_PASS) {
        switchView('dashboard');
        renderDashboard();
    } else {
        alert("Kode akses salah!");
    }
};

function renderDashboard() {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const container = document.getElementById('dataContainer');

    if(data.length === 0) {
        container.innerHTML = `<p class="col-span-full text-center py-20 text-blue-300 font-bold uppercase tracking-widest">Belum ada cerita hari ini.</p>`;
        return;
    }

    container.innerHTML = data.map(item => `
        <div class="bg-white p-6 rounded-[2rem] border-b-8 border-blue-600 shadow-xl shadow-blue-100 animate-pop">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="font-black text-blue-900 leading-none">${item.name}</h3>
                    <p class="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">${item.role} • ${item.date}</p>
                </div>
                <span class="text-[18px]">✨</span>
            </div>
            
            <div class="space-y-3 text-xs text-slate-600">
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-50">
                    <p><b>Pagi:</b> ${item.morning}</p>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-50">
                    <p><b>Siang:</b> ${item.afternoon}</p>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-50">
                    <p><b>Malam:</b> ${item.evening}</p>
                </div>
                <div class="bg-blue-600 p-4 rounded-xl text-white shadow-lg">
                    <p class="text-[10px] font-black mb-1 text-blue-200 uppercase tracking-widest">Seru Hari Ini:</p>
                    <p class="font-medium italic">"${item.funThing}"</p>
                </div>
            </div>
            <p class="mt-4 text-[8px] text-right font-bold text-slate-300 italic uppercase">Catatan: ${item.time}</p>
        </div>
    `).join('');
}