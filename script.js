const itemsGrid = document.getElementById('itemsGrid');
const searchInput = document.getElementById('searchInput');
const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');
const postForm = document.getElementById('postForm');
const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const claimsList = document.getElementById('claimsList');
const claimBadge = document.getElementById('claim-badge');

// Auth elements
const authModal = document.getElementById('authModal');
const openAuthBtn = document.getElementById('openAuthBtn');
const closeAuthModal = document.getElementById('closeAuthModal');
const logoutBtn = document.getElementById('logoutBtn');
const userGreeting = document.getElementById('userGreeting');
const authForm = document.getElementById('authForm');
const nameFieldGroup = document.getElementById('nameFieldGroup');
const authError = document.getElementById('authError');

// Claim Modal elements
const claimModal = document.getElementById('claimModal');
const closeModal = document.getElementById('closeModal');
const claimForm = document.getElementById('claimForm');

// Sample data for live GitHub Pages preview when Node.js backend is offline
const DEFAULT_DEMO_ITEMS = [
  {
    id: 1,
    type: 'lost',
    title: 'AirPods Pro (2nd Gen)',
    category: 'Electronics',
    location: 'Main Library, 2nd Floor',
    date: '2026-11-28',
    description: 'White MagSafe charging case with a small scratch near the hinge. Lost near the quiet study desks.',
    contact: 'alex@campus.edu',
    image: 'sample-airpods',
    status: 'Open',
    claims: []
  },
  {
    id: 2,
    type: 'found',
    title: 'Hydro Flask 32oz Bottle',
    category: 'Accessories',
    location: 'Science Block Cafeteria',
    date: '2026-11-29',
    description: 'Matte black insulated water bottle with a blue wave sticker on the front. Left on a corner table.',
    contact: 'samira@campus.edu',
    image: 'sample-bottle',
    status: 'Claim Pending',
    claims: [
      {
        id: 101,
        claimantName: 'Jordan Lee',
        claimantContact: 'jordan@campus.edu',
        proof: 'Has a dent on the bottom rim and my initials J.L. under the lid.',
        claimStatus: 'Pending'
      }
    ]
  },
  {
    id: 3,
    type: 'lost',
    title: 'Silver MacBook Air M2',
    category: 'Electronics',
    location: 'Auditorium Hall B',
    date: '2026-11-30',
    description: '13-inch Silver MacBook Air inside a grey felt sleeve. Left after the morning seminar.',
    contact: 'priya@campus.edu',
    image: 'sample-macbook',
    status: 'Open',
    claims: []
  }
];

let demoItems = JSON.parse(localStorage.getItem('findit_demo_items')) || DEFAULT_DEMO_ITEMS;
function saveDemoItems() {
  localStorage.setItem('findit_demo_items', JSON.stringify(demoItems));
}

// Current Logged-in User State
let currentUser = JSON.parse(localStorage.getItem('findit_user')) || null;

function updateAuthUI() {
  if (currentUser) {
    userGreeting.textContent = '👤 ' + currentUser.name;
    userGreeting.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    openAuthBtn.classList.add('hidden');
    const postContact = document.getElementById('postContact');
    if (postContact) postContact.value = currentUser.email;
  } else {
    userGreeting.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    openAuthBtn.classList.remove('hidden');
  }
}

document.querySelectorAll('input[name="authMode"]').forEach(radio => {
  radio.addEventListener('change', e => {
    const isReg = e.target.value === 'register';
    nameFieldGroup.classList.toggle('hidden', !isReg);
    document.getElementById('authSubmitBtn').textContent = isReg ? 'Create Account' : 'Sign In';
    authError.textContent = '';
  });
});

openAuthBtn.addEventListener('click', () => authModal.classList.remove('hidden'));
closeAuthModal.addEventListener('click', () => authModal.classList.add('hidden'));

logoutBtn.addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem('findit_user');
  updateAuthUI();
});

authForm.addEventListener('submit', async e => {
  e.preventDefault();
  const mode = document.querySelector('input[name="authMode"]:checked').value;
  const endpoint = mode === 'register' ? '/api/register' : '/api/login';
  const emailVal = document.getElementById('authEmail').value;
  const payload = {
    name: document.getElementById('authName').value || emailVal.split('@')[0],
    email: emailVal,
    password: document.getElementById('authPassword').value
  };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      authError.textContent = data.error || 'Authentication failed';
      return;
    }
    currentUser = data;
  } catch {
    currentUser = { name: payload.name, email: payload.email };
  }

  localStorage.setItem('findit_user', JSON.stringify(currentUser));
  authForm.reset();
  authModal.classList.add('hidden');
  updateAuthUI();
});

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.view;
    if ((target === 'post' || target === 'claims') && !currentUser) {
      authError.textContent = 'Please sign in first to post or manage claims.';
      authModal.classList.remove('hidden');
      return;
    }

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('view-' + target).classList.add('active');
    if (target === 'claims') fetchItems();
  });
});

// Draws crisp product illustrations on HTML5 Canvas
function getSampleArt(title) {
  const c = document.createElement('canvas');
  c.width = 500;
  c.height = 300;
  const ctx = c.getContext('2d');
  const t = title.toLowerCase();

  if (t.includes('airpods')) {
    const g = ctx.createLinearGradient(0, 0, 500, 300);
    g.addColorStop(0, '#dbeafe'); g.addColorStop(1, '#93c5fd');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 500, 300);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(195, 70, 110, 130, 28); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(195, 115); ctx.lineTo(305, 115); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(250, 140, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e3a8a'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('AirPods Pro (2nd Gen)', 250, 240);
  } else if (t.includes('bottle') || t.includes('flask')) {
    const g = ctx.createLinearGradient(0, 0, 500, 300);
    g.addColorStop(0, '#dcfce7'); g.addColorStop(1, '#86efac');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 500, 300);
    ctx.fillStyle = '#334155'; ctx.fillRect(226, 52, 48, 22);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(210, 74, 80, 140, 16); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(250, 145, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14532d'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Hydro Flask 32oz', 250, 248);
  } else if (t.includes('macbook') || t.includes('laptop')) {
    const g = ctx.createLinearGradient(0, 0, 500, 300);
    g.addColorStop(0, '#fae8ff'); g.addColorStop(1, '#e879f9');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 500, 300);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.roundRect(160, 65, 180, 115, 10); ctx.fill();
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(170, 75, 160, 95);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(140, 180, 220, 12);
    ctx.fillStyle = '#581c87'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Silver MacBook Air', 250, 235);
  } else {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, 500, 300);
    ctx.fillStyle = '#64748b'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, 250, 155);
  }
  return c.toDataURL('image/png');
}

function filterDemoItems() {
  const q = searchInput.value.trim().toLowerCase();
  const type = typeFilter.value.trim().toLowerCase();
  const cat = categoryFilter.value.trim().toLowerCase();

  return demoItems.filter(item => {
    const matchesSearch = !q ||
      item.title.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    const matchesType = !type || type.startsWith('all') || item.type.toLowerCase().includes(type) || type.includes(item.type.toLowerCase());
    const matchesCat = !cat || cat.startsWith('all') || item.category.toLowerCase() === cat;
    return matchesSearch && matchesType && matchesCat;
  });
}


async function fetchItems() {
  const params = new URLSearchParams({
    search: searchInput.value,
    type: typeFilter.value,
    category: categoryFilter.value
  });

  try {
    const res = await fetch('/api/items?' + params.toString());
    if (!res.ok) throw new Error('Static host');
    const items = await res.json();
    renderItems(items);
    renderClaims(items);
  } catch {
    const filtered = filterDemoItems();
    renderItems(filtered);
    renderClaims(demoItems);
  }
}

function renderItems(items) {
  itemsGrid.innerHTML = '';
  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'glass-panel';
    empty.style.cssText = 'padding:24px; grid-column:1/-1; text-align:center;';
    empty.textContent = 'No matching items found.';
    itemsGrid.appendChild(empty);
    return;
  }

  items.forEach(item => {
    const imgSrc = (!item.image || item.image.includes('sample-')) ? getSampleArt(item.title) : item.image;

    const card = document.createElement('article');
    card.className = 'item-card';
const img = document.createElement('img');
img.src = imgSrc;
img.alt = item.title;
img.className = 'item-img';
const body = document.createElement('div');
body.className = 'item-body';
const pillRow = document.createElement('div');
pillRow.className = 'pill-row';
const typePill = document.createElement('span');
typePill.className = 'pill ' + item.type;
typePill.textContent = item.type;
const statusPill = document.createElement('span');
statusPill.className = 'pill status';
statusPill.textContent = item.status;
pillRow.append(typePill, statusPill);
const titleEl = document.createElement('h3');
titleEl.className = 'item-title';
titleEl.textContent = item.title;
const metaEl = document.createElement('div');
metaEl.className = 'item-meta';
metaEl.textContent = '📍 ' + item.location + ' • 📅 ' + item.date;
const descEl = document.createElement('p');
descEl.className = 'item-desc';
descEl.textContent = item.description;
const btn = document.createElement('button');
btn.className = 'btn-primary';
btn.disabled = item.status === 'Resolved';
btn.textContent = item.status === 'Resolved' ? 'Item Resolved' : 'Claim / Contact';
btn.addEventListener('click', () => openClaimModal(item.id, item.title));
body.append(pillRow, titleEl, metaEl, descEl, btn);
card.append(img, body);
itemsGrid.appendChild(card);
});
}
function renderClaims(items) {
let pendingCount = 0;
const allClaims = [];
items.forEach(item => {
(item.claims || []).forEach(claim => {
if (claim.claimStatus === 'Pending') pendingCount++;
allClaims.push({ item, claim });
});
});
if (claimBadge) claimBadge.textContent = pendingCount;
if (!claimsList) return;
claimsList.innerHTML = '';
if (allClaims.length === 0) {
const empty = document.createElement('div');
empty.className = 'glass-panel';
empty.style.cssText = 'padding:24px; text-align:center;';
empty.textContent = 'No claims submitted yet.';
claimsList.appendChild(empty);
return;
}
allClaims.forEach(({ item, claim }) => {
const box = document.createElement('div');
box.className = 'glass-panel';
box.style.cssText = 'padding:18px; margin-bottom:14px;';
const header = document.createElement('div');
header.style.cssText = 'display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;';
const titleStrong = document.createElement('strong');
titleStrong.textContent = item.title;
const statusPill = document.createElement('span');
statusPill.className = 'pill status';
statusPill.textContent = claim.claimStatus;
header.append(titleStrong, statusPill);
const p1 = document.createElement('p');
p1.style.margin = '4px 0';
p1.textContent = 'Claimant: ' + claim.claimantName + ' (' + claim.claimantContact + ')';
const p2 = document.createElement('p');
p2.style.margin = '4px 0 12px';
p2.textContent = 'Proof: ' + claim.proof;
box.append(header, p1, p2);
if (claim.claimStatus === 'Pending') {
const approveBtn = document.createElement('button');
approveBtn.className = 'btn-primary';
approveBtn.textContent = 'Approve & Mark Resolved';
approveBtn.addEventListener('click', () => approveDemoClaim(item.id, claim.id));
box.appendChild(approveBtn);
}
claimsList.appendChild(box);
});
}
function approveDemoClaim(itemId, claimId) {
const item = demoItems.find(i => i.id === itemId);
if (item) {
item.status = 'Resolved';
const claim = item.claims.find(c => c.id === claimId);
if (claim) claim.claimStatus = 'Approved';
saveDemoItems();
fetchItems();
}
}
function openClaimModal(itemId, itemTitle) {
if (!claimModal) return;
const idInput = document.getElementById('claimItemId');
const titleEl = document.getElementById('claimItemTitle');
if (idInput) idInput.value = itemId;
if (titleEl) titleEl.textContent = itemTitle;
claimModal.classList.remove('hidden');
}
if (closeModal) {
closeModal.addEventListener('click', () => claimModal.classList.add('hidden'));
}
if (claimForm) {
claimForm.addEventListener('submit', async e => {
e.preventDefault();
const itemId = Number(document.getElementById('claimItemId')?.value);
const payload = {
claimantName: document.getElementById('claimantName')?.value || currentUser?.name || 'Guest User',
claimantContact: document.getElementById('claimantContact')?.value || currentUser?.email || 'user@campus.edu',
proof: document.getElementById('claimProof')?.value || 'Ownership details provided'
};
try {
const res = await fetch('/api/items/' + itemId + '/claim', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
if (!res.ok) throw new Error('Static host');
} catch {
const item = demoItems.find(i => i.id === itemId);
if (item) {
item.status = 'Claim Pending';
item.claims.push({ id: Date.now(), ...payload, claimStatus: 'Pending' });
saveDemoItems();
}
}
claimForm.reset();
claimModal.classList.add('hidden');
fetchItems();
});
}
if (imageInput && imagePreview) {
imageInput.addEventListener('change', () => {
const file = imageInput.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = () => {
imagePreview.src = reader.result;
imagePreview.classList.remove('hidden');
};
reader.readAsDataURL(file);
});
}
if (postForm) {
postForm.addEventListener('submit', async e => {
e.preventDefault();
const formData = new FormData(postForm);
try {
const res = await fetch('/api/items', { method: 'POST', body: formData });
if (!res.ok) throw new Error('Static host');
} catch {
const newItem = {
id: Date.now(),
type: formData.get('type') || 'lost',
title: formData.get('title') || 'New Item',
category: formData.get('category') || 'Other',
location: formData.get('location') || 'Campus',
date: formData.get('date') || new Date().toISOString().split('T')[0],
description: formData.get('description') || '',
contact: formData.get('contact') || currentUser?.email || '',
image: (imagePreview && !imagePreview.classList.contains('hidden') && imagePreview.src) ? imagePreview.src : 'sample-other',
status: 'Open',
claims: []
};
demoItems.unshift(newItem);
saveDemoItems();
}
postForm.reset();
if (imagePreview) imagePreview.classList.add('hidden');
document.querySelector('.tab-btn[data-view="browse"]')?.click();
fetchItems();
});
}
searchInput.addEventListener('input', fetchItems);
typeFilter.addEventListener('change', fetchItems);
categoryFilter.addEventListener('change', fetchItems);
updateAuthUI();
fetchItems();