import fs from 'node:fs';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480">
<defs><radialGradient id="g" cx="50%" cy="42%" r="60%">
<stop offset="0%" stop-color="#14234a"/><stop offset="100%" stop-color="#0b1530"/>
</radialGradient></defs>
<rect width="480" height="480" fill="url(#g)"/>
<circle cx="240" cy="200" r="70" fill="#1c2b55"/>
<path d="M140 400 Q240 260 340 400 Z" fill="#1c2b55"/>
<text x="240" y="440" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#5a6684">image coming soon</text>
</svg>`;
fs.writeFileSync('img/monsters/_placeholder.svg', svg);
console.log('placeholder written');
