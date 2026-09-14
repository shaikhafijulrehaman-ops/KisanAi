const fs = require('fs');
const path = require('path');

const assets = [
  {
    name: 'hero_field.jpg',
    url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&q=80'
  },
  {
    name: 'crop_leaf_before.jpg',
    url: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a4a?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'crop_leaf_after.jpg',
    url: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'farmer_field.jpg',
    url: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80'
  }
];

async function download() {
  const assetsDir = path.join(__dirname, 'assets');
  for (const item of assets) {
    const filePath = path.join(assetsDir, item.name);
    try {
      console.log(`Downloading ${item.name}...`);
      const res = await fetch(item.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
      console.log(`Saved ${item.name} (${(arrayBuffer.byteLength / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.error(`Failed to download ${item.name}:`, err.message);
    }
  }
}

download();
