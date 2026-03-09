// 1. IMPORT FIREBASE (MENGGUNAKAN MODUL ONLINE)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// 2. CONFIG FIREBASE (DIAMBIL DARI GAMBAR KAMU)
const firebaseConfig = {
  apiKey: "AIzaSyDBrB3VIOQblDiXG7nNELUpOUenF-4jM40",
  authDomain: "jurnal-keluarga-alif.firebaseapp.com",
  projectId: "jurnal-keluarga-alif",
  storageBucket: "jurnal-keluarga-alif.firebasestorage.app",
  messagingSenderId: "860674433830",
  appId: "1:860674433830:web:c555723d5b73a227f557e7",
  measurementId: "G-PTPDGQMSCH"
};

// 3. INISIALISASI
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const colRef = collection(db, "jurnal_keluarga");

// --- NAVIGATION LOGIC ---
const views = {
    student: document.getElementById('viewStudent'),
    login: document.getElementById('viewLogin'),
    dashboard: document.getElementById('viewDashboard')
};

const switchView = (target) => {
    Object.values(views).forEach(v => v.classList.add('hidden'));
    views[target].classList.remove('hidden');
    window.scrollTo(0,0);
};

document.getElementById('btnNavAdmin').onclick = () => switchView('login');
document.getElementById('btnBackStudent').onclick = () => switchView('student');
document.getElementById('btnLogout').onclick = () => switchView('student');

// --- KIRIM DATA KE CLOUD (FIREBASE) ---
const form = document.getElementById('formJurnal');
form.onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    
    try {
        await addDoc(colRef, {
            name: formData.get('name'),
            role: formData.get('role'),
            morning: formData.get('morning'),
            afternoon: formData.get('afternoon'),
            evening: formData.get('evening'),
            funThing: formData.get('funThing'),
            date: new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }),
            time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            serverTimestamp: new Date() // Untuk pengurutan data
        });

        alert("❤️ Berhasil! Ceritamu sudah tersimpan di awan.");
        form.reset();
    } catch (err) {
        alert("Waduh, gagal simpan: " + err.message);
    }
};

// --- LOGIN ADMIN ---
document.getElementById('btnLogin').onclick = () => {
    const pass = document.getElementById('passInput').value;
    if(pass === "061005") {
        switchView('dashboard');
        listenToUpdates(); // Mulai ambil data real-time
    } else {
        alert("Kode akses salah!");
    }
};

// --- AMBIL DATA REAL-TIME (SINKRON SEMUA HP) ---
function listenToUpdates() {
    const q = query(colRef, orderBy("serverTimestamp", "desc"));
    
    onSnapshot(q, (snapshot) => {
        const container = document.getElementById('dataContainer');
        const stats = document.getElementById('statsCount');
        
        let logs = [];
        snapshot.docs.forEach(doc => logs.push(doc.data()));
        
        stats.innerText = `${logs.length} LAPORAN TERSIMPAN`;

        if(logs.length === 0) {
            container.innerHTML = `<p class="col-span-full text-center py-20 text-blue-300 font-bold uppercase tracking-widest">Belum ada cerita hari ini.</p>`;
            return;
        }

        container.innerHTML = logs.map(item => `
            <div class="bg-white p-6 rounded-[2rem] border-b-8 border-blue-600 shadow-xl shadow-blue-100 animate-pop mb-4">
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
    });
}