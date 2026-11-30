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

// Current Logged-in User State
let currentUser = JSON.parse(localStorage.getItem('findit_user')) || null;

function updateAuthUI() {
  if (currentUser) {
    userGreeting.textContent = `👤 ${currentUser.name}`;
    userGreeting.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    openAuthBtn.classList.add('hidden');
    document.getElementById('postContact').value = currentUser.email;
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
  const payload = {
    name: document.getElementById('authName').value,
    email: document.getElementById('authEmail').value,
    password: document.getElementById('authPassword').value
  };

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
    document.getElementById(`view-${target}`).classList.add('active');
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

async function fetchItems() {
  const params = new URLSearchParams({
    search: searchInput.value,
    type: typeFilter.value,
    category: categoryFilter.value
  });

  const res = await fetch(`/api/items?${params}`);
  const items = await res.json();
  renderItems(items);
  renderClaims(items);
}

function renderItems(items) {
  if (items.length === 0) {
    itemsGrid.innerHTML = `<div class="glass-panel" style="padding:24px; grid-column:1/-1; text-align:center;">No matching items found.</div>`;
    return;
  }

  itemsGrid.innerHTML = items.map(item => {
    const imgSrc = item.image.includes('sample-') ? getSampleArt(item.title) : item.image;
    return `
      <article class="item-card">
        <img src="${imgSrc}" alt="${item.title}" class="item-img" />
        <div class="item-body">
          <div class="pill-row">
            <span class="pill ${item.type}">${item.type}</span>
            <span class="pill status">${item.status}</span>
          </div>
          <h3 class="item-title">${item.title}</h3>
          <div class="item-meta">📍 ${item.location} • 📅 ${item.date}</div>
          <p class="item-desc">${item.description}</p>
          <button
            class="btn-primary"
            onclick="openClaimModal(${item.id}, '${item.title.replace(/'/g, "\\'")}')"
            ${item.status === 'Resolved' ? 'disabled' : ''}>
            ${item.status === 'Resolved' ? 'Item Resolved' : 'Claim / Contact'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderClaims(items) {
  let pendingCount = 0;
  const allClaims = [];

  items.forEach(item => {
    item.claims.forEach(claim => {
      if (claim.claimStatus === 'Pending') pendingCount++;
      allClaims.push({ item, claim });
    });
  });

  claimBadge.textContent = pendingCount;

  if (allClaims.length === 0) {
    claimsList.innerHTML = `<p style="color:var(--text-secondary);">No claim requests submitted yet.</p>`;
    return;
  }

  claimsList.innerHTML = allClaims.map(({ item, claim }) => `
    <div class="claim-card">
      <div>
        <strong>${item.title}</strong> (${item.type.toUpperCase()})
        <div class="item-meta">Claimant: ${claim.claimantName} (${claim.claimantContact})</div>
        <p style="font-size:13px; margin-top:4px;">Proof: "${claim.proof}"</p>
      </div>
      <div>
        ${claim.claimStatus === 'Pending' ? `
          <button class="btn-approve" onclick="handleClaimDecision(${item.id}, ${claim.claimId}, 'Approved')">Approve</button>
          <button class="btn-reject" onclick="handleClaimDecision(${item.id}, ${claim.claimId}, 'Rejected')">Reject</button>
        ` : `<span class="pill status">${claim.claimStatus}</span>`}
      </div>
    </div>
  `).join('');
}

searchInput.addEventListener('input', fetchItems);
typeFilter.addEventListener('change', fetchItems);
categoryFilter.addEventListener('change', fetchItems);

imageInput.addEventListener('change', () => {
  const file = imageInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = e => {
      imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" />`;
      imagePreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }
});

postForm.addEventListener('submit', async e => {
  e.preventDefault();
  const formData = new FormData(postForm);
  if (currentUser) formData.append('postedBy', currentUser.email);

  await fetch('/api/items', {
    method: 'POST',
    body: formData
  });

  postForm.reset();
  imagePreview.classList.add('hidden');

  document.querySelector('[data-view="browse"]').click();
  fetchItems();
});

window.openClaimModal = (id, title) => {
  document.getElementById('claimItemId').value = id;
  document.getElementById('modalItemTitle').textContent = `Item: ${title}`;
  if (currentUser) {
    document.getElementById('claimantName').value = currentUser.name;
    document.getElementById('claimantContact').value = currentUser.email;
  }
  claimModal.classList.remove('hidden');
};

closeModal.addEventListener('click', () => claimModal.classList.add('hidden'));

claimForm.addEventListener('submit', async e => {
  e.preventDefault();
  const id = document.getElementById('claimItemId').value;
  const payload = {
    claimantName: document.getElementById('claimantName').value,
    claimantContact: document.getElementById('claimantContact').value,
    proof: document.getElementById('claimProof').value
  };

  await fetch(`/api/items/${id}/claim`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  claimForm.reset();
  claimModal.classList.add('hidden');

  fetchItems();
});

window.handleClaimDecision = async (itemId, claimId, decision) => {
  await fetch(`/api/items/${itemId}/claim/${claimId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision })
  });
  fetchItems();
};

// Initialize
updateAuthUI();
fetchItems();
