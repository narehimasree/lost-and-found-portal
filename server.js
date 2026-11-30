const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Generates a real 100% valid BMP image file (no XML/SVG characters that break on copy-paste)
function createColorImage(filename, r1, g1, b1, r2, g2, b2) {
  const width = 400;
  const height = 240;
  const rowSize = width * 3;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;
  const buf = Buffer.alloc(fileSize);

  buf.write('BM', 0);
  buf.writeUInt32LE(fileSize, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(pixelArraySize, 34);

  let offset = 54;
  for (let y = 0; y < height; y++) {
    const t = y / height;
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    for (let x = 0; x < width; x++) {
      buf[offset++] = b;
      buf[offset++] = g;
      buf[offset++] = r;
    }
  }
  fs.writeFileSync(path.join(uploadDir, filename), buf);
  return '/uploads/' + filename;
}

const imgAirpods = createColorImage('sample-airpods.bmp', 147, 197, 253, 219, 234, 254);
const imgBottle  = createColorImage('sample-bottle.bmp', 134, 239, 172, 220, 252, 231);
const imgLaptop  = createColorImage('sample-laptop.bmp', 240, 171, 252, 250, 232, 255);
const imgDefault = createColorImage('sample-default.bmp', 203, 213, 225, 241, 245, 249);

let users = [
  { name: 'Admin User', email: 'admin@campus.edu', password: '123' }
];

let items = [
  {
    id: 1,
    type: 'lost',
    title: 'AirPods Pro (2nd Gen)',
    category: 'Electronics',
    location: 'Main Library, 2nd Floor',
    date: '2026-11-28',
    description: 'White MagSafe case with a small blue silicone keychain.',
    contact: 'alex@campus.edu',
    postedBy: 'alex@campus.edu',
    image: imgAirpods,
    status: 'Open',
    claims: []
  },
  {
    id: 2,
    type: 'found',
    title: 'Hydro Flask Water Bottle',
    category: 'Accessories',
    location: 'Student Union Cafeteria',
    date: '2026-11-29',
    description: '32oz matte black bottle covered in national park stickers.',
    contact: 'security@campus.edu',
    postedBy: 'admin@campus.edu',
    image: imgBottle,
    status: 'Open',
    claims: []
  },
  {
    id: 3,
    type: 'found',
    title: 'Silver MacBook Air 13-inch',
    category: 'Electronics',
    location: 'Science Block, Lab 104',
    date: '2026-11-29',
    description: 'Found left on the back desk after afternoon lecture.',
    contact: 'admin@campus.edu',
    postedBy: 'admin@campus.edu',
    image: imgLaptop,
    status: 'Open',
    claims: []
  }
];

app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const newUser = { name, email, password };
  users.push(newUser);
  res.status(201).json({ name: newUser.name, email: newUser.email });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ name: user.name, email: user.email });
});

app.get('/api/items', (req, res) => {
  const { search, type, category } = req.query;
  let filtered = [...items];

  if (type && type !== 'all') filtered = filtered.filter(i => i.type === type);
  if (category && category !== 'All') filtered = filtered.filter(i => i.category === category);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q) ||
      i.location.toLowerCase().includes(q)
    );
  }
  res.json(filtered.reverse());
});

app.post('/api/items', upload.single('image'), (req, res) => {
  const { type, title, category, location, date, description, contact, postedBy } = req.body;
  const imageUrl = req.file ? '/uploads/' + req.file.filename : imgDefault;

  const newItem = {
    id: Date.now(),
    type,
    title,
    category,
    location,
    date,
    description,
    contact,
    postedBy: postedBy || contact,
    image: imageUrl,
    status: 'Open',
    claims: []
  };

  items.push(newItem);
  res.status(201).json(newItem);
});

app.post('/api/items/:id/claim', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const { claimantName, claimantContact, proof } = req.body;
  item.claims.push({
    claimId: Date.now(),
    claimantName,
    claimantContact,
    proof,
    claimStatus: 'Pending'
  });
  item.status = 'Claim Pending';
  res.status(201).json(item);
});

app.patch('/api/items/:id/claim/:claimId', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const claim = item.claims.find(c => c.claimId === parseInt(req.params.claimId));
  if (!claim) return res.status(404).json({ error: 'Claim not found' });

  const { decision } = req.body;
  claim.claimStatus = decision;
  if (decision === 'Approved') {
    item.status = 'Resolved';
  } else {
    const hasPending = item.claims.some(c => c.claimStatus === 'Pending');
    item.status = hasPending ? 'Claim Pending' : 'Open';
  }
  res.json(item);
});

app.listen(PORT, () => {
  console.log('Server running at http://localhost:' + PORT);
});
