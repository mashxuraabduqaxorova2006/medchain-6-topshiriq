// app.js — MedChain DApp Logic (Ethers.js v5)

// =============================================
// CONTRACT ABI
// =============================================
const CONTRACT_ABI = [
  // Patient registration
  { inputs:[{name:"_name",type:"string"},{name:"_birthYear",type:"uint256"},{name:"_bloodType",type:"string"}], name:"registerPatient", outputs:[], stateMutability:"nonpayable", type:"function" },
  // Admin registers doctor
  { inputs:[{name:"_doctor",type:"address"},{name:"_name",type:"string"}], name:"registerDoctor", outputs:[], stateMutability:"nonpayable", type:"function" },
  // Access control
  { inputs:[{name:"_doctor",type:"address"}], name:"grantAccess",  outputs:[], stateMutability:"nonpayable", type:"function" },
  { inputs:[{name:"_doctor",type:"address"}], name:"revokeAccess", outputs:[], stateMutability:"nonpayable", type:"function" },
  // Add record
  { inputs:[{name:"_patient",type:"address"},{name:"_diagnosis",type:"string"},{name:"_treatment",type:"string"},{name:"_prescription",type:"string"}], name:"addMedicalRecord", outputs:[], stateMutability:"nonpayable", type:"function" },
  // Read records
  { inputs:[{name:"_patient",type:"address"}], name:"getMedicalRecords", outputs:[{components:[{name:"id",type:"uint256"},{name:"diagnosis",type:"string"},{name:"treatment",type:"string"},{name:"prescription",type:"string"},{name:"addedBy",type:"address"},{name:"timestamp",type:"uint256"}], name:"", type:"tuple[]"}], stateMutability:"nonpayable", type:"function" },
  { inputs:[{name:"_patient",type:"address"}], name:"getPatientInfo", outputs:[{components:[{name:"exists",type:"bool"},{name:"name",type:"string"},{name:"birthYear",type:"uint256"},{name:"bloodType",type:"string"},{name:"patientAddress",type:"address"},{name:"recordCount",type:"uint256"}], name:"", type:"tuple"}], stateMutability:"view", type:"function" },
  // Drug
  { inputs:[{name:"_name",type:"string"},{name:"_manufacturer",type:"string"},{name:"_expiryDate",type:"uint256"}], name:"registerDrug", outputs:[{name:"",type:"bytes32"}], stateMutability:"nonpayable", type:"function" },
  { inputs:[{name:"_drugHash",type:"bytes32"}], name:"verifyDrug", outputs:[{name:"",type:"bool"}], stateMutability:"nonpayable", type:"function" },
  { inputs:[{name:"_drugHash",type:"bytes32"}], name:"getDrugInfo", outputs:[{components:[{name:"name",type:"string"},{name:"manufacturer",type:"string"},{name:"expiryDate",type:"uint256"},{name:"isAuthentic",type:"bool"},{name:"exists",type:"bool"}], name:"", type:"tuple"}], stateMutability:"view", type:"function" },
  { inputs:[{name:"_name",type:"string"},{name:"_manufacturer",type:"string"},{name:"_expiryDate",type:"uint256"}], name:"computeDrugHash", outputs:[{name:"",type:"bytes32"}], stateMutability:"pure", type:"function" },
  // Views
  { inputs:[{name:"",type:"address"}], name:"patients", outputs:[{name:"exists",type:"bool"},{name:"name",type:"string"},{name:"birthYear",type:"uint256"},{name:"bloodType",type:"string"},{name:"patientAddress",type:"address"},{name:"recordCount",type:"uint256"}], stateMutability:"view", type:"function" },
  { inputs:[{name:"",type:"address"}], name:"registeredDoctors", outputs:[{name:"",type:"bool"}], stateMutability:"view", type:"function" },
  { inputs:[{name:"",type:"address"},{name:"",type:"address"}], name:"accessPermissions", outputs:[{name:"",type:"bool"}], stateMutability:"view", type:"function" },
  // Events
  { anonymous:false, inputs:[{indexed:true,name:"patient",type:"address"},{indexed:false,name:"name",type:"string"},{indexed:false,name:"timestamp",type:"uint256"}], name:"PatientRegistered", type:"event" },
  { anonymous:false, inputs:[{indexed:true,name:"patient",type:"address"},{indexed:true,name:"doctor",type:"address"},{indexed:false,name:"timestamp",type:"uint256"}], name:"AccessGranted", type:"event" },
  { anonymous:false, inputs:[{indexed:true,name:"patient",type:"address"},{indexed:true,name:"doctor",type:"address"},{indexed:false,name:"timestamp",type:"uint256"}], name:"AccessRevoked", type:"event" },
  { anonymous:false, inputs:[{indexed:true,name:"patient",type:"address"},{indexed:true,name:"doctor",type:"address"},{indexed:false,name:"recordId",type:"uint256"},{indexed:false,name:"diagnosis",type:"string"},{indexed:false,name:"timestamp",type:"uint256"}], name:"RecordAdded", type:"event" },
  { anonymous:false, inputs:[{indexed:true,name:"patient",type:"address"},{indexed:true,name:"accessor",type:"address"},{indexed:false,name:"timestamp",type:"uint256"}], name:"RecordAccessed", type:"event" },
  { anonymous:false, inputs:[{indexed:true,name:"drugHash",type:"bytes32"},{indexed:false,name:"name",type:"string"},{indexed:false,name:"manufacturer",type:"string"},{indexed:false,name:"timestamp",type:"uint256"}], name:"DrugRegistered", type:"event" },
  { anonymous:false, inputs:[{indexed:true,name:"drugHash",type:"bytes32"},{indexed:true,name:"verifier",type:"address"},{indexed:false,name:"isAuthentic",type:"bool"},{indexed:false,name:"timestamp",type:"uint256"}], name:"DrugVerified", type:"event" }
];

// =============================================
// STATE
// =============================================
let provider, signer, contract, userAddress;
let contractAddress = localStorage.getItem('medchain_contract') || '';

// =============================================
// INIT
// =============================================
window.addEventListener('DOMContentLoaded', () => {
    if (contractAddress) {
        document.getElementById('contractAddressInput').value = contractAddress;
    }
    updateStats();
});

// =============================================
// WALLET
// =============================================
document.getElementById('connectBtn').addEventListener('click', connectWallet);

async function connectWallet() {
    if (typeof window.ethereum === 'undefined') {
        return toast('MetaMask o\'rnating!', 'error');
    }
    try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        userAddress = await signer.getAddress();

        document.getElementById('sidebarAddr').textContent = shortAddr(userAddress);
        const btn = document.getElementById('connectBtn');
        btn.textContent = '✅ Ulandi';
        btn.classList.add('connected');

        if (contractAddress) initContract();
        toast('Hamyon muvaffaqiyatli ulandi!', 'success');
    } catch(e) {
        toast('Ulanishda xatolik: ' + e.message, 'error');
    }
}

function initContract() {
    if (!signer || !contractAddress) return;
    contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
}

function setContractAddress() {
    const val = document.getElementById('contractAddressInput').value.trim();
    if (!val || !val.startsWith('0x')) return toast('Noto\'g\'ri manzil!', 'error');
    contractAddress = val;
    localStorage.setItem('medchain_contract', val);
    initContract();
    toast('Kontrakt manzili saqlandi!', 'success');
}

// =============================================
// NAVIGATION
// =============================================
function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + id).classList.add('active');
    event.currentTarget.classList.add('active');
}

// =============================================
// PATIENT REGISTRATION
// =============================================
async function registerPatient() {
    if (!checkContract()) return;
    const name  = document.getElementById('patientName').value.trim();
    const birth = document.getElementById('patientBirth').value;
    const blood = document.getElementById('patientBlood').value;
    if (!name || !birth || !blood) return toast('Barcha maydonlarni to\'ldiring!', 'error');

    try {
        toast('Tranzaksiya yuborilmoqda...', 'info');
        const tx = await contract.registerPatient(name, parseInt(birth), blood);
        await tx.wait();
        toast('Elektron karta muvaffaqiyatli yaratildi! ✅', 'success');
        loadPatientInfo(userAddress, 'pi');
    } catch(e) { handleError(e); }
}

async function loadPatientInfo(addr, prefix) {
    if (!checkContract()) return;
    try {
        const p = await contract.getPatientInfo(addr);
        document.getElementById(prefix+'-name').textContent  = p.name;
        document.getElementById(prefix+'-birth').textContent = p.birthYear.toString();
        document.getElementById(prefix+'-blood').textContent = p.bloodType;
        document.getElementById(prefix+'-rcount').textContent = p.recordCount.toString();
        document.getElementById('patientInfoCard').style.display = 'block';
        document.getElementById('registerPatientCard').style.display = 'none';
    } catch(e) { /* not registered yet */ }
}

// =============================================
// MY RECORDS
// =============================================
async function loadMyRecords() {
    if (!checkContract()) return;
    try {
        toast('Yozuvlar yuklanmoqda...', 'info');
        const records = await contract.getMedicalRecords(userAddress);
        renderRecords(records, 'myRecordsList');
        toast(`${records.length} ta yozuv topildi`, 'success');
    } catch(e) { handleError(e); }
}

function renderRecords(records, containerId) {
    const el = document.getElementById(containerId);
    if (!records || records.length === 0) {
        el.innerHTML = '<p style="color:var(--muted)">Tibbiy yozuvlar topilmadi.</p>';
        return;
    }
    el.innerHTML = records.map(r => `
        <div class="record-item">
            <div class="rec-header">
                <div class="rec-title">🏥 ${r.diagnosis}</div>
                <div class="rec-date">${new Date(r.timestamp.toNumber() * 1000).toLocaleString('uz')}</div>
            </div>
            <div class="rec-doctor">👨‍⚕️ Shifokor: ${shortAddr(r.addedBy)}</div>
            <div class="rec-body">
                <div class="rec-field"><div class="fl">DAVOLANISH</div><div class="fv">${r.treatment}</div></div>
                <div class="rec-field"><div class="fl">DORI BUYRUQNOMASI</div><div class="fv">${r.prescription}</div></div>
            </div>
        </div>`).join('');
}

// =============================================
// ACCESS CONTROL
// =============================================
async function grantAccess() {
    if (!checkContract()) return;
    const addr = document.getElementById('grantDoctorAddr').value.trim();
    if (!addr) return toast('Shifokor manzilini kiriting!', 'error');
    try {
        toast('Ruxsat berilmoqda...', 'info');
        const tx = await contract.grantAccess(addr);
        await tx.wait();
        toast('Ruxsat muvaffaqiyatli berildi! ✅', 'success');
        addAccessRow(addr, true);
    } catch(e) { handleError(e); }
}

async function revokeAccess() {
    if (!checkContract()) return;
    const addr = document.getElementById('grantDoctorAddr').value.trim();
    if (!addr) return toast('Shifokor manzilini kiriting!', 'error');
    try {
        toast('Ruxsat olinmoqda...', 'info');
        const tx = await contract.revokeAccess(addr);
        await tx.wait();
        toast('Ruxsat muvaffaqiyatli olib tashlandi! 🚫', 'success');
        addAccessRow(addr, false);
    } catch(e) { handleError(e); }
}

function addAccessRow(addr, granted) {
    const list = document.getElementById('accessList');
    const existing = document.getElementById('ar-' + addr);
    const html = `
        <div class="access-row" id="ar-${addr}">
            <div>
                <div class="dr-name">Shifokor</div>
                <div class="dr-addr">${addr}</div>
            </div>
            <span class="badge ${granted ? 'badge-green' : 'badge-red'}">${granted ? '✅ Ruxsat Berilgan' : '🚫 Bloklangan'}</span>
        </div>`;
    if (existing) existing.outerHTML = html;
    else list.innerHTML = html + list.innerHTML;
}

// =============================================
// DOCTOR PANEL
// =============================================
async function viewPatient() {
    if (!checkContract()) return;
    const addr = document.getElementById('viewPatientAddr').value.trim();
    if (!addr) return toast('Bemor manzilini kiriting!', 'error');
    try {
        const p = await contract.getPatientInfo(addr);
        document.getElementById('vp-name').textContent  = p.name;
        document.getElementById('vp-blood').textContent = p.bloodType;
        document.getElementById('vp-count').textContent = p.recordCount.toString();
        document.getElementById('viewedPatientCard').style.display = 'block';
        document.getElementById('addRecordPatient').value = addr;
        loadDoctorRecords(addr);
        toast('Bemor ma\'lumotlari topildi!', 'success');
    } catch(e) { handleError(e); }
}

async function loadDoctorRecords(addr) {
    if (!checkContract()) return;
    try {
        const records = await contract.getMedicalRecords(addr);
        renderRecords(records, 'doctorRecordsList');
    } catch(e) { handleError(e); }
}

async function addRecord() {
    if (!checkContract()) return;
    const patient      = document.getElementById('addRecordPatient').value.trim();
    const diagnosis    = document.getElementById('addDiagnosis').value.trim();
    const treatment    = document.getElementById('addTreatment').value.trim();
    const prescription = document.getElementById('addPrescription').value.trim();
    if (!patient || !diagnosis) return toast('Bemor manzili va tashxis kiritilishi shart!', 'error');
    try {
        toast('Blockchain\'ga saqlanmoqda...', 'info');
        const tx = await contract.addMedicalRecord(patient, diagnosis, treatment || '—', prescription || '—');
        await tx.wait();
        toast('Tibbiy yozuv blockchain\'ga saqlandi! ✅', 'success');
        loadDoctorRecords(patient);
    } catch(e) { handleError(e); }
}

// =============================================
// DRUG VERIFICATION
// =============================================
async function verifyDrug() {
    if (!checkContract()) return;
    const hash = document.getElementById('drugHashInput').value.trim();
    if (!hash) return toast('Dori hash kodini kiriting!', 'error');
    try {
        const result = document.getElementById('drugResult');
        const isAuth = await contract.callStatic.verifyDrug(hash);
        if (isAuth) {
            const info = await contract.getDrugInfo(hash);
            result.className = 'drug-result authentic';
            document.getElementById('drugResultIcon').textContent  = '✅';
            document.getElementById('drugResultTitle').textContent = 'Dori Haqiqiy!';
            document.getElementById('drugResultDetail').innerHTML  =
                `<b>${info.name}</b> — ${info.manufacturer}<br>Man'lilik: ${new Date(info.expiryDate.toNumber()*1000).toLocaleDateString()}`;
        } else {
            result.className = 'drug-result fake';
            document.getElementById('drugResultIcon').textContent  = '❌';
            document.getElementById('drugResultTitle').textContent = 'SOXTA DORI!';
            document.getElementById('drugResultDetail').textContent = 'Bu dori blockchain ro\'yxatida yo\'q yoki haqiqiy emas!';
        }
        // Also send on-chain tx for audit
        const tx = await contract.verifyDrug(hash);
        await tx.wait();
        toast(isAuth ? 'Dori haqiqiy ✅' : 'Soxta dori aniqlandi ❌', isAuth ? 'success' : 'error');
    } catch(e) { handleError(e); }
}

async function registerDrug() {
    if (!checkContract()) return;
    const name   = document.getElementById('drugName').value.trim();
    const manuf  = document.getElementById('drugManuf').value.trim();
    const expiry = document.getElementById('drugExpiry').value.trim();
    if (!name || !manuf || !expiry) return toast('Barcha maydonlarni to\'ldiring!', 'error');
    try {
        toast('Dori ro\'yxatga olinmoqda...', 'info');
        const tx   = await contract.registerDrug(name, manuf, parseInt(expiry));
        const receipt = await tx.wait();
        const hashOut = document.getElementById('drugHashOutput');
        hashOut.style.display = 'block';
        // Compute hash client side for display
        const hashVal = await contract.computeDrugHash(name, manuf, parseInt(expiry));
        document.getElementById('drugHashValue').textContent = hashVal;
        toast('Dori muvaffaqiyatli ro\'yxatdan o\'tdi!', 'success');
    } catch(e) { handleError(e); }
}

// =============================================
// AUDIT LOG
// =============================================
async function loadAuditLog() {
    if (!checkContract()) return;
    toast('Audit logi yuklanmoqda...', 'info');
    const logs = [];
    try {
        const filtPR = contract.filters.PatientRegistered();
        const filtAG = contract.filters.AccessGranted();
        const filtAR = contract.filters.AccessRevoked();
        const filtRA = contract.filters.RecordAdded();
        const filtRC = contract.filters.RecordAccessed();
        const filtDV = contract.filters.DrugVerified();

        const block = await provider.getBlockNumber();
        const from  = Math.max(0, block - 10000);

        const evts = await Promise.all([
            contract.queryFilter(filtPR, from),
            contract.queryFilter(filtAG, from),
            contract.queryFilter(filtAR, from),
            contract.queryFilter(filtRA, from),
            contract.queryFilter(filtRC, from),
            contract.queryFilter(filtDV, from)
        ]);

        const all = evts.flat().sort((a,b) => b.blockNumber - a.blockNumber);

        const types = {
            PatientRegistered: { tag: 'grant',  label: '🪪 Bemor Ro\'yxati' },
            AccessGranted:     { tag: 'grant',  label: '🔑 Ruxsat Berildi' },
            AccessRevoked:     { tag: 'revoke', label: '🚫 Ruxsat Olindi' },
            RecordAdded:       { tag: 'record', label: '📋 Yozuv Qo\'shildi' },
            RecordAccessed:    { tag: 'access', label: '👁 Ma\'lumot Ko\'rildi' },
            DrugVerified:      { tag: 'drug',   label: '💊 Dori Tekshirildi' }
        };

        const list = document.getElementById('auditLogList');
        if (all.length === 0) {
            list.innerHTML = '<p style="color:var(--muted)">Hali eventlar yo\'q.</p>';
            return;
        }
        list.innerHTML = all.map(e => {
            const t = types[e.event] || { tag: 'access', label: e.event };
            const actor = e.args.patient || e.args.verifier || e.args.accessor || '—';
            const time  = new Date().toLocaleTimeString('uz');
            return `<div class="log-entry">
                <span class="log-time">#${e.blockNumber}</span>
                <span class="log-action"><span class="log-tag tag-${t.tag}">${t.label}</span></span>
                <span class="log-actor">${shortAddr(actor)}</span>
            </div>`;
        }).join('');
        toast(`${all.length} ta event topildi`, 'success');
    } catch(e) { handleError(e); }
}

// =============================================
// STATS (Demo)
// =============================================
function updateStats() {
    document.getElementById('stat-patients').textContent = '—';
    document.getElementById('stat-records').textContent  = '—';
    document.getElementById('stat-doctors').textContent  = '—';
    document.getElementById('stat-drugs').textContent    = '—';
}

// =============================================
// HELPERS
// =============================================
function checkContract() {
    if (!contract) { toast('Avval hamyonni ulab, kontrakt manzilini kiriting!', 'error'); return false; }
    return true;
}

function shortAddr(a) { return a ? `${a.slice(0,6)}...${a.slice(-4)}` : '—'; }

function handleError(e) {
    console.error(e);
    const msg = e?.data?.message || e?.reason || e?.message || 'Noma\'lum xatolik';
    toast('Xatolik: ' + msg, 'error');
}

let toastTimer;
function toast(msg, type = 'info') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = `toast ${type} show`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 4000);
}
