/**
 * Compact high-quality base64 crop leaf assets for easy pipeline testing in iframes.
 */
export const MOCK_LEAF_IMAGES = [
  {
    name: "Tomato Leaf (Suspected Blight)",
    crop: "Tomato",
    // Clean compact green leaf base64 SVG representation with yellow/brown necrosis spots
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%236e8e6b'/><path d='M100,20 C140,50 150,130 100,180 C50,130 60,50 100,20 Z' fill='%232e5c2c'/><circle cx='85' cy='70' r='10' fill='%23b1a98c'/><circle cx='120' cy='100' r='12' fill='%23938965'/><circle cx='90' cy='120' r='8' fill='%235e563d'/><path d='M100,20 L100,180' stroke='%23192d18' stroke-width='2'/><path d='M100,50 Q130,60 140,70' stroke='%23192d18' stroke-width='1.5' fill='none'/><path d='M100,90 Q70,100 60,110' stroke='%23192d18' stroke-width='1.5' fill='none'/><text x='10' y='180' fill='%23ffffff' font-family='sans-serif' font-size='10' font-weight='bold'>Tomato Blight Sample</text></svg>"
  },
  {
    name: "Maize / Corn Leaf (Suspected Rust)",
    crop: "Maize / Corn",
    // Maize corn leaf with orange powdery rust spots
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23d2ceb6'/><path d='M100,10 Q120,80 100,190 Q80,80 100,10 Z' fill='%234a8f47'/><circle cx='105' cy='50' r='6' fill='%23b45309'/><circle cx='95' cy='90' r='5' fill='%23d97706'/><circle cx='103' cy='120' r='4' fill='%23b45309'/><path d='M100,10 L100,190' stroke='%23274925' stroke-width='1.5'/><text x='10' y='180' fill='%23192d18' font-family='sans-serif' font-size='10' font-weight='bold'>Corn Rust Sample</text></svg>"
  },
  {
    name: "Potato Leaf (Suspected Healthy)",
    crop: "Potato",
    // Healthy potato leaf
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23e4f3e3'/><path d='M100,30 C150,60 140,140 100,170 C60,140 50,60 100,30 Z' fill='%23387336'/><path d='M100,30 L100,170' stroke='%23192d18' stroke-width='2'/><path d='M100,60 Q125,70 135,80' stroke='%23192d18' stroke-width='1' fill='none'/><path d='M100,100 Q75,110 65,120' stroke='%23192d18' stroke-width='1' fill='none'/><text x='10' y='180' fill='%232e5c2c' font-family='sans-serif' font-size='10' font-weight='bold'>Healthy Potato Sample</text></svg>"
  }
];
