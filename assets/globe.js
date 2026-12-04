/* Realistic rotating Earth for the hero + all your tools orbiting around it.
   Canvas 2D only, no downloads, no images. Replace assets/globe.js with this file. */
(() => {
  const hero = document.querySelector('.hero'), stage = hero && hero.querySelector('.stage');
  if (!stage) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tools that orbit the Earth (edit links / colours here) ---------- */
  const TOOLS = [
    { n: 'Cut out', s: 'Transparent PNG', u: 'background-remover.html', c: ['#c026d3', '#6d28d9'], pop: 1, i: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>' },
    { n: 'PDF Toolkit', s: 'Merge & split', u: 'pdf-tools.html', c: ['#fb7185', '#e11d48'], pop: 1, i: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>' },
    { n: 'Compress', s: 'Smaller photos', u: 'image-compressor.html', c: ['#2dd4bf', '#0f766e'], pop: 1, i: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>' },
    { n: 'Video to Audio', s: 'MP3 or WAV', u: 'video-to-audio.html', c: ['#fbbf24', '#ea580c'], pop: 1, i: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>' },
    { n: 'Image Converter', u: 'image-converter.html', c: ['#38bdf8', '#2563eb'], i: '<path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3"/>' },
    { n: 'Image Resizer', u: 'image-resizer.html', c: ['#a3e635', '#16a34a'], i: '<path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2"/>' },
    { n: 'Image to PDF', u: 'image-to-pdf.html', c: ['#f472b6', '#be185d'], i: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>' },
    { n: 'QR Code', u: 'qr-code-generator.html', c: ['#818cf8', '#4338ca'], i: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>' },
    { n: 'Password Generator', u: 'password-generator.html', c: ['#34d399', '#047857'], i: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' },
    { n: 'Word Counter', u: 'word-counter.html', c: ['#fb923c', '#c2410c'], i: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>' },
    { n: 'Calculator', u: 'calculator.html', c: ['#94a3b8', '#475569'], i: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>' }
  ];

  /* ---------- Earth settings ---------- */
  const TILT = 23.4 * Math.PI / 180;      // axial tilt
  const SPIN = 0.11;                      // rotation speed (rad/s) - lower = slower
  const SUN = (() => { const v = [-.6, .4, .69], l = Math.hypot(...v); return v.map(a => a / l); })();

  /* ---------- Land / water outlines (lon, lat pairs) ---------- */
  const LAND = [[-168,65.6,-166,68.3,-162,70,-156.5,71.3,-150,70.5,-141,69.7,-135,69,-128,70,-120,69.5,-115,68,-108,68,-100,68,-96,70,-94,68,-90,68.5,-86,67.5,-85,66,-89,64,-94,62,-94.5,59,-92.5,57,-88,56,-82.5,55,-82,52.5,-80,51.5,-79,54.5,-77,56,-78,58.5,-77.5,62,-73,62.3,-69,61,-65,60,-64.5,60.3,-62,57.5,-60,55.5,-57,52.5,-56,51.5,-59,50.3,-63,50.2,-66.5,50.1,-68.8,48.8,-66,49.1,-64.4,48.6,-65,47.6,-64,46.5,-61,45.5,-64,43.5,-66,43.7,-66,45,-67,44.7,-70,43.5,-70.5,41.8,-74,40.5,-75.5,38.5,-76,37,-75.7,35.2,-78,33.8,-81,31.5,-80.2,27,-80.1,25.5,-81.3,25.2,-82.7,27.5,-83,29.5,-85,29.7,-89,30.2,-89.3,29,-92,29.5,-94.5,29.5,-97.2,27.5,-97.5,25,-97.8,22,-96.2,19.2,-94.5,18.2,-91.5,18.7,-90.5,21,-87,21.5,-87.5,18.5,-88.2,16,-84,15.7,-83.3,14.5,-83.5,11,-82,9,-79.5,9.5,-77.5,8.5,-77.4,8,-78.5,7.4,-80,7.3,-81.5,8.2,-83.5,8.5,-85.7,10,-87.5,13,-91,14,-94,16,-96.5,15.7,-101,17.3,-105.5,20,-105.5,22.5,-109,25.5,-112.5,29.5,-114.7,31.5,-114.8,30,-112.5,27.5,-110,24,-109.5,23,-112.2,24.8,-114.5,27.8,-116.2,30.5,-117.2,32.6,-118.5,34,-120.6,34.6,-121.9,36.5,-123,38,-124.2,40.3,-124.1,43,-124,46.2,-124.7,48.3,-123,48.2,-125,50,-128,51.5,-130,54,-133,56,-136,58.2,-140,59.7,-144,60,-148,60.5,-151.5,59.2,-154,58,-158,56.5,-162,55,-164.5,54.7,-161,58,-162.5,59.8,-165,61.5,-165,63,-161,64.5,-166,65.5],[-77.4,8.7,-76,9.3,-75.5,10.8,-74,11.2,-72,12,-71.5,11,-71.7,12.3,-70,12.3,-68,10.5,-64,10.6,-62,10.7,-61.5,10,-60,8.5,-57.5,6.2,-55,5.8,-52,4.8,-50.5,1.8,-50,0,-48,-1,-44.5,-2.5,-40,-2.8,-37,-4.8,-35,-6,-34.8,-8,-36,-10.5,-38.5,-13,-39.2,-17,-40.3,-20.3,-41.8,-23,-44.5,-23.2,-47,-24.8,-48.5,-26.5,-48.7,-28.5,-50.5,-31,-52.5,-33,-54.5,-34.5,-56,-34.8,-58.3,-34.2,-57,-36.2,-57.5,-38,-62,-39,-62.2,-40.7,-64.8,-42,-65,-45,-67.5,-46.5,-66,-48,-68.5,-50,-69,-52,-68.3,-53.5,-68.5,-54.8,-71,-54.2,-74,-52,-75.5,-48.5,-74,-44,-73.7,-40,-73.5,-37,-71.7,-33,-71.5,-30,-70.8,-26,-70.2,-21,-70.3,-18.4,-76,-14,-77.5,-11,-79.5,-7.5,-81.3,-5.5,-80,-3.2,-80.5,-1,-80,1,-78.8,1.8,-77.4,4,-77.5,6.5],[-5.6,36,-9,37,-9.5,38.7,-8.9,41,-9.3,43,-8,43.7,-2,43.4,-1.3,44.5,-1.2,46,-2.5,47.3,-4.5,48,-4.7,48.6,-1.6,48.7,-1.2,49.6,0.2,49.5,1.6,50.9,3.5,51.4,4.5,52.5,5.5,53.3,8.5,53.7,8.6,54.9,8,56.5,10.5,57.7,10.3,56,9.8,54.8,11,54.2,14,54,18,54.8,19.5,54.4,21,55.2,21.1,57,23.5,57,24.5,58.3,23.5,59.3,28,59.5,30,60,28.5,60.6,25,60.2,22.5,60,21.4,61.5,21.5,63,25,65,25.4,65.5,22,65.8,18,63,17.3,61,17,60.3,18.8,59.7,16.8,57.5,16.5,56.2,14.3,55.6,12.8,55.7,12,57.5,11,59,8.5,58.2,6,58.2,5.5,59.5,5,61,5.5,62.5,8,63.5,10.5,64.5,12.5,66,14.5,67.8,17,69,19.5,70,24,71,28,71,31,70.2,33,69.4,41,67.3,40,66.3,35,66.2,34.8,64.4,37.6,63.8,40,64.5,44,66,44,68.5,46.5,67.8,53,68.5,59,68.5,60,69.8,68,68.5,66.5,69.5,67,71,69,73,72,73,74.5,72.8,80,72.5,80.5,73.7,87,74.5,98,76.2,104,77.7,108,76.5,113,74,118,73.5,124,73.7,128,72,131,71,138,72.3,142,72.7,150,71.5,160,69.7,170,70,180,68.9,180,65,177,62.5,173,61.5,170,60,164,59.8,160,61.8,155,59.3,150,59.5,143,59.3,138,56,135,54.8,140.5,53.5,141,52,140.5,50,138,46.5,135,43.5,132,43,131,42.5,129.7,41,128,39.5,127.5,38.5,129.4,36,129.2,35.1,126.4,34.5,126.5,36,126,37,125.2,38,125,39.5,121.5,39,121.5,40.8,119.5,39.5,118,39,117.7,38.5,119,37.2,122.5,37,121,36.5,119.3,35,121,32,121.9,30.9,122,29.8,120.5,28,119,25.5,116.5,22.8,114.3,22.3,111,21.5,110.2,20.3,108.5,21.8,106.8,20.5,105.8,19,107,16.5,108.8,15,109.3,12,107.5,10.5,105,8.7,104.8,10.3,103,11,102.5,12.2,100.8,13.4,100,13.4,99.9,12.5,99.2,10,100.3,8.3,100.4,7,101.5,6.8,103.4,4.5,103.5,2.5,104.2,1.4,103.5,1.3,102,2.2,101,3.2,100.3,5.5,98.3,8,98.5,10,98.7,12,97.7,16.5,94.5,16,94.3,18.5,92.5,20.5,91.8,22.3,90.5,22.2,89,21.8,87,21.4,86.7,20,84.5,18.3,82.3,16.5,80.2,15.5,80.2,13,79.8,11,78.9,9.2,77.5,8.1,76.4,9.5,75,12.5,74.6,14.5,73.4,17,72.8,19.5,72.8,21,70.5,20.8,69,22.3,70,23,68.5,23.5,67,24.7,66.5,25.4,62,25.2,58,25.6,57.5,27,56.3,27.1,54.5,26.6,51.5,27.9,50,30,48.8,30.2,48,29.5,48.4,28,49.5,27,50.2,26.2,50.8,25,51.5,25.9,51.4,24.5,54,24.2,56,26,56.5,24.6,58.5,23.7,59.8,22.3,58.5,20.4,57.8,19,55,17.2,52.2,15.7,49,14.3,45,12.8,43.4,12.7,42.8,14.5,42.7,16.5,41,19.5,39,22,37,25,35,28,34.9,29.5,32.6,30,34.3,31.3,35,33,35.9,34.6,36,36,34,36.5,31,36.9,29,36.5,27.5,37,26.5,38.5,26.5,39.5,26.2,40.4,24,40.9,23.5,40.3,22.8,40.5,22.6,39.5,24,38.2,23.5,38,23,36.5,21.7,36.8,21.2,38,20.3,39.4,19.4,40.4,19.5,41.8,18.5,42.5,16.5,43.5,15,44.5,13.7,45.5,12.3,45.3,12.4,44.2,14,42.5,16,41.9,18.5,40.2,17,39,16.5,38.4,15.7,38,16.2,39.5,15.6,40.3,14,40.8,12.5,41.5,11,42.5,10.3,43.8,8.8,44.4,7.5,43.8,6,43.1,4.5,43.4,3.2,43.2,3.2,42,0.8,41,-0.3,39.5,0,38.7,-0.8,37.6,-2,36.8,-4.5,36.7],[-180,68.9,-175,67.5,-170,66.2,-172,64.6,-175,64.8,-180,65],[32.3,31.2,30,31.2,29,30.9,25,31.7,23,32.6,20,32.2,19,30.3,15.3,32.3,12,32.8,10.3,33.8,11,35.2,10.5,36.8,9.8,37.3,8.5,36.9,5,36.8,2,36.6,-1.5,35.3,-2.5,35.2,-5.3,35.9,-6.3,35,-8.5,33.2,-9.8,31,-9.7,29,-11.5,27.8,-13.2,27.7,-15,26,-16.5,23.5,-17,21,-16.3,19.3,-16.8,16,-17.5,14.7,-16.7,13.5,-15.5,11.8,-13.8,9.5,-12,7.5,-10,6,-7.5,4.4,-4,5.2,-2,4.7,1,5.8,3,6.4,5,5.5,6,4.3,8.5,4.5,9.5,3.5,9.8,2,9.3,0,9,-1,11,-3.7,12.3,-6,13.2,-8.8,13.5,-12,12.5,-15,11.8,-17.5,11.8,-19,13,-23,14.5,-27,16.5,-29,17.5,-32.5,18.5,-34.2,20,-34.8,22,-34,25.5,-34,27,-33.5,30,-31,31,-29.5,32.5,-26,32.8,-25,35.5,-24.2,35.3,-22,34.8,-19.8,36.5,-18.5,40,-16,40.7,-14.5,40.5,-11,39.3,-8,39,-6,38.8,-5,39.8,-3,41,-1.8,42,-0.8,44,1.5,47.5,5,49,8,51,10.5,51.2,11.8,48,11.2,44,10.5,43,11.6,43.3,12.5,42.5,13.5,41,14.5,39.5,15.5,38.5,18,37.2,21,35.8,23.5,35,25,34,27,32.7,29.6],[113.5,-22,114,-26,115,-30,115,-33.5,118,-35,123,-34,126,-32.5,131,-31.5,134,-32.5,135.5,-34.8,137.8,-33,138.5,-35.5,140,-37.8,144,-38.3,146,-39,147.5,-38,150,-37,151,-34,153,-31,153.5,-28,153,-25,150.7,-22.5,148.5,-20.3,146,-18.5,145.3,-15,143.5,-14,142.5,-10.7,141.5,-13,141.7,-16,139.5,-17.5,137,-16,135.5,-14.7,136.7,-12.2,133,-11.8,131,-12.2,129.5,-15,126,-14,123.5,-17,122,-18,121,-19.5,117,-20.7,114.5,-21.8],[144.7,-40.8,148.3,-40.9,148,-43.2,146.2,-43.6,145.2,-42.2],[-73,78,-68,80.5,-60,82,-45,82.8,-30,83.5,-20,82.2,-18,80,-20,77,-19,74.5,-22,72,-24,70,-27,68.5,-34,66.5,-40,65,-42,62.5,-44,60.2,-48,60.7,-51,63,-53,66,-54,68.5,-55.5,70.5,-60,72,-66,75.5],[-80,73.5,-72,71.5,-68,70,-62,67,-65,64.5,-68,62.5,-72,63,-76,65,-73.5,68,-78,69.5,-85,70,-90,72.5,-85,73.8],[-118,71,-113,72.5,-105,73,-101,71,-105,69,-112,69,-117,70],[-125,71.5,-120,74.3,-116,73.5,-118,71.8],[-90,76.5,-78,76.5,-68,80,-62,82.2,-75,83,-90,82,-92,80,-85,78.5],[-92,74.8,-82,74.5,-80,75.8,-90,76.4],[-59.3,47.6,-56,51.5,-55.5,49.5,-53,47.5,-53.5,46.7,-57,47.5],[-84.9,21.9,-82,23.1,-79,22.5,-77,21.5,-74.2,20.2,-77.5,19.8,-79.5,21.5,-82,22.2],[-74.4,18.5,-72,19.8,-69.5,19.2,-68.4,18.5,-70,18.2,-71.5,17.8,-73.5,18.2],[-78.3,18.4,-76.3,18.2,-77,17.8],[-24,65.5,-22,66.4,-16,66.5,-13.5,65,-18,63.4,-22.5,63.8],[-10,52,-6,52.2,-6,54,-8,55.3,-10,54],[-5.7,50,1.4,51.2,1.7,52.7,0,53.6,-1.5,55.3,-2,56.5,-1.8,57.6,-3.5,58.6,-5,58.6,-6,57,-5.5,55.5,-3,54.8,-3,53.3,-4.5,52.8,-5.2,51.7,-3.5,51.2],[130.9,34,132,35.5,135.5,35.7,136.7,37.3,139,38,140,40,141.5,41.4,142,39.5,141,37,140.5,35.5,139.8,35,138,34.6,136.9,34.5,135.2,33.5,133,34.2,131.5,34],[140,41.5,141.5,43,141.7,45.4,145.4,43.3,143.2,42,141,42],[129.7,33,131.5,33.8,132,32.5,131,31,130.2,31.3,129.8,32.7],[132.5,33.5,134.5,34.2,134.3,33.3,133,32.8],[142,46,143,49,143,53,142,54.2,141.8,51,142,47.5],[121,25.2,122,24.5,121,22,120.1,23.2],[108.7,19.5,111,20,110,18.3],[79.8,9.5,81.8,7.5,81,6,80,6.2,79.7,8],[95.3,5.6,98,4,100.5,2,103.5,-0.5,106,-3,105.8,-5.8,104.5,-5.7,102,-4,100.5,-1.5,98.5,1.5,96.5,3.5],[105.2,-6.8,108.5,-6.8,111,-6.5,114.5,-7.8,114.5,-8.7,110,-8.2,106.5,-7.5],[109,1.8,111,1.7,113.5,3.2,115.5,5,117.5,7,119,5.2,118,2,117.5,0.5,116.5,-2.5,115.5,-3.8,113,-3.2,110.5,-3,109.5,-1,109,0.5],[119.3,-5.5,119.5,-3,118.8,-2.8,119.8,0,120.8,1,124.8,1.7,125,1,123,0.5,121.5,0.8,120.5,-1,121.8,-1.8,122.5,-3.5,123,-4.5,122,-5,121,-3,120.5,-5.5],[131,-0.8,134,-0.9,135.5,-3.3,138,-1.7,141,-2.6,145,-4.5,147.5,-6,147.5,-8,150.5,-10.5,147,-10.2,143.5,-8.5,141,-9.2,139,-8.2,138,-8.4,137.5,-5.5,135,-4.2,133,-4,132.5,-2.8,131,-1.5],[120.5,18.5,122.2,18.5,122,16,124,13,121.5,13.5,120.7,14.5,119.8,16.5],[122,7,123.5,8.5,125.5,9.8,126.5,7,125.5,5.8,124,6.8,122.5,6.5],[172.7,-34.5,174.5,-36.5,176,-37.5,178.5,-37.7,177,-39.5,175.2,-41.5,174.8,-39.8,173.8,-39.2,174.8,-37.3,173.8,-35.7],[172.7,-40.5,174,-41.5,172.6,-43.5,171,-44.5,169,-46.6,166.5,-46,168,-44,170.5,-42.5,171.5,-41.5],[11,79,17,80.2,26,80.4,22,78.5,16,76.7,12,78],[52,71.5,55,73.2,58,75.5,68,77,62,75,57,72.5,55,70.8],[32.3,35,34.5,35.6,33.5,34.6],[23.5,35.3,26,35.2,24.5,35],[12.5,38,15.6,38.2,15.2,37,12.8,37.6],[8.2,41,9.7,41,9.5,39,8.5,39],[8.6,42.5,9.5,43,9.5,41.5],[-180,-78,-165,-77.6,-150,-76.5,-130,-74.5,-110,-73.5,-100,-72,-90,-73.5,-75,-72,-68,-68,-62,-65,-62,-67,-65,-70,-60,-72,-58,-75,-45,-77,-30,-78,-20,-74,-10,-71,10,-70,30,-69.5,45,-67.5,65,-68,70,-70,75,-69,90,-66,110,-66,125,-67,140,-66.5,150,-69,160,-70.5,170,-72,180,-77.5,180,-90,-180,-90]], WATER = [[28,41.3,29,41.2,31.5,41.1,35,42,36.8,41.3,41,41.5,41.7,42.5,40,43.5,37.5,44.7,38,46,35,45.3,34.8,46.1,33,46,31,46.6,30,45.3,28.7,44,28,42.5],[47,45,49,46.5,53,46.5,53.5,44,51.5,42,52.8,40.5,53.9,37.3,51,36.7,49,37.5,49,40,47.5,42.5,47.3,43.5],[58.5,46.5,61,46.5,61.5,44.5,59.5,44,58.2,45],[-92,46.8,-89,48.3,-85,48.7,-84.5,47,-87.5,46.5],[-87.8,42.5,-87,45.7,-85.5,46,-86.3,43.5],[-84.5,45.8,-82,46,-80,44.8,-82,43.2,-83.5,44,-83.5,45.5],[31.7,-0.3,34,-0.2,34.5,-2.5,32.5,-2.7,31.7,-1.5],[103.8,51.7,105.8,52.6,109.5,55.7,109.8,55.2,107,51.5,105,51.3]];

  /* ---------- helpers ---------- */
  const W = 1024, H = 512, NT = W * H, RAD = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const blob = (lon, lat, c) => Math.exp(-(((lon - c[0]) / c[2]) ** 2 + ((lat - c[1]) / c[3]) ** 2));

  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const vnoise = (x, y, per, s) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % per) + per) % per, x1 = (x0 + 1) % per, a = hash(x0, yi, s), b = hash(x1, yi, s), c = hash(x0, yi + 1, s), d = hash(x1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (u, v, base, oct, s, ay) => {
    let a = .5, f = base, t = 0, n = 0; ay = ay || .5;
    for (let o = 0; o < oct; o++) { t += a * vnoise(u * f, v * f * ay, f, s + o); n += a; a *= .5; f *= 2; }
    return t / n;
  };

  /* scanline polygon fill (no canvas needed) */
  const raster = (polys, val, buf) => polys.forEach(p => {
    const n = p.length / 2, X = new Float32Array(n), Y = new Float32Array(n); let y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { X[i] = (p[2 * i] + 180) / 360 * W; Y[i] = (90 - p[2 * i + 1]) / 180 * H; if (Y[i] < y0) y0 = Y[i]; if (Y[i] > y1) y1 = Y[i]; }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) {
      const cy = y + .5, xs = [];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = Y[i], b = Y[j]; if ((a <= cy && b > cy) || (b <= cy && a > cy)) xs.push(X[i] + (cy - a) / (b - a) * (X[j] - X[i])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) buf.fill(val, y * W + Math.max(0, Math.round(xs[k])), y * W + Math.min(W, Math.round(xs[k + 1])));
    }
  });
  /* box blur x2 per pass: wraps around left/right, clamps top/bottom */
  const blur = (src, r, passes) => {
    let a = Float32Array.from(src), b = new Float32Array(NT); const k = 1 / (2 * r + 1);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < H; y++) { const o = y * W; let s = 0; for (let j = -r; j <= r; j++) s += a[o + ((j + W) % W)]; for (let x = 0; x < W; x++) { b[o + x] = s * k; s += a[o + ((x + r + 1) % W)] - a[o + ((x - r + W) % W)]; } }
      for (let x = 0; x < W; x++) { let s = 0; for (let j = -r; j <= r; j++) s += b[clamp(j, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s * k; s += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x]; } }
    }
    return a;
  };

  /* ---------- build the Earth texture once (colours, clouds, city lights) ---------- */
  const DESERT = [[8, 24, 30, 8], [47, 24, 13, 8], [100, 43, 16, 5], [134, -25, 14, 8], [22, -23, 9, 5], [-69, -26, 4, 7], [-68, -45, 5, 6], [71, 27, 6, 3], [-112, 34, 8, 5], [68, 35, 6, 4], [-103, 28, 6, 4], [57, 40, 8, 4]];
  const WET = [[-62, -4, 14, 8], [22, 0, 10, 6], [110, 2, 12, 6], [136, -3, 8, 3], [-76, 6, 5, 5], [76, 10, 3, 5], [-84, 10, 4, 3], [101, 16, 6, 6], [-50, -22, 6, 6], [-90, 30, 8, 3], [118, 30, 8, 4], [140, 38, 4, 4]];
  const PEAKS = [[86, 32, 16, 4, .5], [-70, -18, 3, 20, .5], [-110, 45, 5, 14, .4], [10, 46.5, 6, 2, .35], [43, 42, 5, 1.5, .3], [60, 58, 2, 9, .2], [78, 42, 10, 2.2, .35], [38, 9, 4, 4, .3], [-4, 32, 6, 2, .25], [-80, 38, 3, 7, .2], [10, 62, 4, 6, .2], [34, -8, 3, 6, .2], [52, 32, 5, 4, .25], [148, -30, 2, 12, .15], [68, 35, 6, 3, .35], [-120, 40, 3, 8, .2]];
  const CITY = [[10, 48, 18, 8, .9], [78, 22, 10, 8, .8], [114, 32, 9, 9, 1], [137, 36, 5, 4, 1], [-80, 39, 10, 7, 1], [-120, 35, 4, 4, .8], [-45, -22, 6, 5, .8], [31, 29, 2, 5, .9], [5, 8, 5, 3, .5], [110, -7, 5, 2, .8], [-100, 20, 5, 3, .6], [45, 30, 8, 5, .6], [38, 56, 6, 4, .8], [71, 31, 4, 4, .8], [127, 37, 2, 2, .9], [-58, -34, 4, 3, .7], [28, -26, 3, 3, .6], [100, 14, 3, 5, .6], [121, 14, 2, 3, .6], [151, -33, 2, 2, .7], [-75, 5, 3, 4, .5], [3, 7, 4, 2, .5], [37, 0, 3, 3, .4]];
  const OCD = [5, 28, 80], OCM = [10, 58, 136], OCS = [30, 138, 188], ICE = [234, 242, 250];
  const TROP = [30, 98, 44], SAV = [132, 140, 70], TEMP = [74, 126, 54], BOR = [44, 80, 56], TUN = [146, 142, 120], DES = [212, 180, 124], DES2 = [178, 136, 94], ROCK = [124, 108, 92], SNOW = [246, 248, 252];

  let T, CL, LT, ready = false;
  const T_ = { T: new Uint8ClampedArray(NT * 4), CL: new Uint8Array(NT), LT: new Uint8Array(NT) };
  const build = done => {
    const m = new Uint8Array(NT); raster(LAND, 1, m); raster(WATER, 0, m);
    const landM = blur(m, 2, 2), shelf = blur(m, 9, 2), hl = new Float32Array(NT);
    T = T_.T; CL = T_.CL; LT = T_.LT;
    const row = y => {
      const v = (y + .5) / H, lat = 90 - v * 180, al = Math.abs(lat), cosL = Math.cos(lat * RAD);
      for (let x = 0; x < W; x++) {
        const i = y * W + x, u = (x + .5) / W, lon = u * 360 - 180, ls = landM[i], land = sstep(.38, .62, ls);
        let col, oc = 0, ice = 0;
        if (land < 1) {                      // ocean
          const on = fbm(u, v, 24, 2, 17);
          let c = mixc(OCD, OCM, clamp(.18 + .6 * cosL + (on - .5) * .55, 0, 1));
          c = mixc(c, OCS, sstep(.04, .34, shelf[i]) * .9);
          ice = sstep(71, 79, al + (on - .5) * 14);
          col = mixc(c, ICE, ice);
        }
        if (land > 0) {                      // land
          const hr = fbm(u, v, 6, 6, 11), mo = fbm(u, v, 3, 3, 31);
          let pk = 0, ar = 0, wet = 0;
          for (const b of PEAKS) pk += blob(lon, lat, b) * b[4];
          for (const b of DESERT) ar = Math.max(ar, blob(lon, lat, b));
          for (const b of WET) wet = Math.max(wet, blob(lon, lat, b));
          const h = Math.max(0, hr - .42) * 1.5 + pk * .55;
          let dry = Math.exp(-(((al - 26) / 10) ** 2)) * .6 + (.5 - mo) * .95 + ar * .85 - wet * 1.1;
          dry = clamp(dry, 0, 1.2);
          const wT = 1 - sstep(10, 30, al), wM = sstep(18, 35, al) * (1 - sstep(45, 58, al)), wB = sstep(45, 58, al) * (1 - sstep(62, 72, al)), wU = sstep(62, 72, al), ws = wT + wM + wB + wU || 1;
          const tc = mixc(TROP, SAV, sstep(.15, .6, dry));
          let lc = [(tc[0] * wT + TEMP[0] * wM + BOR[0] * wB + TUN[0] * wU) / ws, (tc[1] * wT + TEMP[1] * wM + BOR[1] * wB + TUN[1] * wU) / ws, (tc[2] * wT + TEMP[2] * wM + BOR[2] * wB + TUN[2] * wU) / ws];
          lc = mixc(lc, mixc(DES, DES2, clamp((hr - .35) * 2.2, 0, 1)), sstep(.5, .95, dry));
          lc = mixc(lc, ROCK, sstep(.16, .34, h) * .75);
          lc = mixc(lc, SNOW, sstep(.3, .5, h) * (.45 + .55 * sstep(5, 45, al)));
          const gl = blob(lon, lat, [-40, 73, 26, 12]), ic = Math.max(sstep(63, 69, -lat), sstep(74, 80, lat) * .85, sstep(.28, .5, gl));
          lc = mixc(lc, SNOW, ic);
          const j = .88 + .26 * hr; lc = [lc[0] * j, lc[1] * j, lc[2] * j];
          col = land >= 1 ? lc : mixc(col, lc, land);
          hl[i] = land * h * (1 - ic);
          // night lights
          let pop = 0; for (const b of CITY) pop += blob(lon, lat, b) * b[4];
          const sp = sstep(.52, .74, fbm(u, v, 64, 2, 41));
          LT[i] = land > .5 ? 255 * clamp(pop * .95 * sp + (al < 58 ? .05 * sp : 0), 0, 1) * (1 - ic) : 0;
        }
        const o = i * 4; T[o] = col[0]; T[o + 1] = col[1]; T[o + 2] = col[2]; T[o + 3] = 255 * (1 - land) * (1 - ice);
        // clouds
        const cn = fbm(u, v, 4, 6, 21, .36);
        const bo = .12 * Math.exp(-((lat / 10) ** 2)) + .14 * Math.exp(-(((al - 56) / 14) ** 2)) - .1 * Math.exp(-(((al - 26) / 9) ** 2));
        CL[i] = 255 * sstep(.53 - bo, .75 - bo, cn);
      }
    };
    let y = 0;
    (function step() {
      const end = Math.min(H, y + 24); for (; y < end; y++) row(y);
      if (y < H) return setTimeout(step, 0);
      // relief shading from height map
      for (let yy = 1; yy < H - 1; yy++) for (let xx = 0; xx < W; xx++) {
        const i = yy * W + xx; if (!hl[i] && !hl[i - 1]) continue;
        const gx = hl[yy * W + (xx + W - 1) % W] - hl[yy * W + (xx + 1) % W], gy = hl[i - W] - hl[i + W];
        const sh = clamp(1 + (gx + gy * .8) * 9, .8, 1.22), o = i * 4, k = T[o + 3] < 128 ? 1 : 0;
        if (k) { T[o] *= sh; T[o + 1] *= sh; T[o + 2] *= sh; }
      }
      done();
    })();
  };

  /* ---------- DOM: canvases + orbiting tools ---------- */
  const css = document.createElement('style');
  css.textContent = '.stage.gl .scene .float{display:none}.stage.gl .halo{opacity:.55}' +
    '.og-cv{position:absolute;pointer-events:none}' +
    '.og-i{position:absolute;left:0;top:0;display:flex;align-items:center;gap:11px;padding:11px 15px 11px 11px;border-radius:17px;background:rgba(12,10,32,.72);border:1px solid rgba(255,255,255,.22);box-shadow:0 18px 30px -16px rgba(0,0,0,.75);color:#fff;font-weight:800;font-size:13.5px;line-height:1.2;white-space:nowrap;text-decoration:none;will-change:transform,opacity;transition:background .2s}' +
    '.og-i small{display:block;font-weight:600;color:#cfc9ee;font-size:11.5px}' +
    '.og-i:hover{background:rgba(30,26,70,.9)}.og-i:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '.og-c{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:inset 0 1px 1px rgba(255,255,255,.45),0 8px 16px -8px var(--c2);color:#fff}' +
    '.og-c svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.og-i.mini{padding:0;background:none;border:0;box-shadow:none;gap:0}.og-i.mini>span:last-child{display:none}' +
    '.og-i.mini .og-c{box-shadow:inset 0 1px 1px rgba(255,255,255,.45),0 10px 20px -8px var(--c2),0 0 0 2px rgba(255,255,255,.18)}' +
    '.og-i.mini::after{content:attr(data-n);position:absolute;top:100%;left:50%;margin-top:7px;transform:translateX(-50%);padding:4px 10px;border-radius:8px;background:rgba(12,10,32,.92);color:#fff;font-size:12px;font-weight:700;opacity:0;pointer-events:none;transition:opacity .15s;white-space:nowrap}' +
    '.og-i.mini:hover::after,.og-i.mini:focus-visible::after{opacity:1}' +
    '.og-i.bk{pointer-events:none}.og-s{--s:44px}.og-s .og-c{width:34px;height:34px;border-radius:11px}.og-s .og-c svg{width:18px;height:18px}' +
    '@media(prefers-reduced-motion:reduce){.og-i{transition:none}}';
  document.head.appendChild(css);

  const mk = (cls, z) => { const c = document.createElement('canvas'); c.className = 'og-cv ' + cls; c.setAttribute('aria-hidden', 'true'); c.style.zIndex = z; stage.appendChild(c); return c; };
  const cBack = mk('og-back', 1), cGlobe = mk('og-globe', 3), cFront = mk('og-front', 4);
  const gctx = cGlobe.getContext('2d'); if (!gctx) return;
  const items = TOOLS.map(t => {
    const a = document.createElement('a'); a.className = 'og-i' + (t.pop ? '' : ' mini'); a.href = t.u; a.dataset.n = t.n; a.setAttribute('aria-label', t.n);
    a.style.setProperty('--c1', t.c[0]); a.style.setProperty('--c2', t.c[1]);
    a.innerHTML = '<span class="og-c"><svg viewBox="0 0 24 24" aria-hidden="true">' + t.i + '</svg></span><span>' + t.n + (t.s ? '<small>' + t.s + '</small>' : '') + '</span>';
    a.style.zIndex = 2; stage.appendChild(a);
    return { el: a, pop: !!t.pop, ring: 0, k: 0, th: 0, w: 0, h: 0 };
  });
  const popups = items.filter(i => i.pop), chips = items.filter(i => !i.pop);
  popups.forEach((it, k) => { it.ring = 0; it.k = k; });
  chips.forEach((it, k) => { it.ring = 1; it.k = k; });

  /* ---------- layout + per-pixel lighting (computed once per size) ---------- */
  let cx = 0, cy = 0, Rg = 100, NG = 0, rings = [], P = null, hold = 0, holdV = 0;
  const fitA = (a, ratio, roll, hw, hh, ex, ey) => {            // biggest ellipse that still fits the stage
    const c = Math.cos(roll), s = Math.sin(roll);
    for (; a > 40; a -= 3) { const b = a * ratio, xx = Math.sqrt((a * c) ** 2 + (b * s) ** 2), yy = Math.sqrt((a * s) ** 2 + (b * c) ** 2); if (xx + hw <= ex && yy + hh <= ey) break; }
    return a;
  };
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const narrow = w < 430, d = Math.min(devicePixelRatio || 1, 2);
    items.forEach(it => { it.el.classList.toggle('mini', !it.pop || narrow); it.el.classList.toggle('og-s', narrow); });
    items.forEach(it => { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; });
    const sc = narrow ? .95 : .95, ex = w / 2 - 4, ey = h / 2 - 4;
    const pw = Math.max(...popups.map(i => i.w)) / 2 * 1.08 * sc, ph = Math.max(...popups.map(i => i.h)) / 2 * 1.08 * sc, cw = chips[0].w / 2 * 1.1 * sc, ch = chips[0].h / 2 * 1.1 * sc;
    cx = w / 2; cy = h / 2; Rg = Math.min(h * .31, w * .3);
    const rp = [.42, -.4], rc = [.34, .36];
    let aP = fitA(Rg * 1.9, .4, -.42, pw, ph, ex, ey), aC = fitA(Rg * 1.78, .3, .38, cw, ch, ex, ey);
    const need = Math.min(aP, aC) / 1.32; if (need < Rg) Rg = need;
    aP = Math.max(aP, Rg * 1.34); aC = Math.max(aC, Rg * 1.3);
    rings = [{ a: aP, b: aP * .4, roll: -.42, w: -.115, sc }, { a: aC, b: aC * .3, roll: .38, w: -.16, sc }];
    // globe canvas
    const Dpx = Math.round(2 * Rg * d); NG = Math.min(Dpx, 460);
    cGlobe.width = NG; cGlobe.height = NG; cGlobe.style.width = cGlobe.style.height = 2 * Rg + 'px'; cGlobe.style.left = cx - Rg + 'px'; cGlobe.style.top = cy - Rg + 'px';
    // static back (glow + back orbit arcs) and front arcs
    [cBack, cFront].forEach(c => { c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.left = c.style.top = '0'; c.style.width = w + 'px'; c.style.height = h + 'px'; });
    const bx = cBack.getContext('2d'), fx = cFront.getContext('2d');
    [bx, fx].forEach(g => { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.2)'; });
    const gr = bx.createRadialGradient(cx, cy, Rg * .96, cx, cy, Rg * 1.3);
    gr.addColorStop(0, 'rgba(120,180,255,.5)'); gr.addColorStop(.3, 'rgba(80,140,255,.2)'); gr.addColorStop(1, 'rgba(60,100,255,0)');
    bx.fillStyle = gr; bx.beginPath(); bx.arc(cx, cy, Rg * 1.3, 0, TAU); bx.fill();
    rings.forEach(r => { bx.beginPath(); bx.ellipse(cx, cy, r.a, r.b, r.roll, Math.PI, TAU); bx.stroke(); fx.beginPath(); fx.ellipse(cx, cy, r.a, r.b, r.roll, 0, Math.PI); fx.stroke(); });
    // per-pixel constants for the globe (light, haze, glint)
    const R = NG / 2, n = NG * NG, st = Math.sin(TILT), ct = Math.cos(TILT);
    const hv = (() => { const v = [SUN[0], SUN[1], SUN[2] + 1], l = Math.hypot(...v); return v.map(a => a / l); })();
    P = { bU: new Float32Array(n), row: new Int32Array(n), br: new Float32Array(n), tw: new Float32Array(n), nf: new Float32Array(n), sp: new Float32Array(n), rim: new Float32Array(n), al: new Uint8Array(n), img: gctx.createImageData(NG, NG) };
    for (let py = 0; py < NG; py++) for (let px = 0; px < NG; px++) {
      const p = py * NG + px, x = (px + .5 - R) / R, y = (R - py - .5) / R, r2 = x * x + y * y;
      if (r2 >= 1) continue;
      const z = Math.sqrt(1 - r2), yy = ct * y + st * z, zz = -st * y + ct * z;
      P.bU[p] = Math.atan2(x, zz) / TAU + .5;
      P.row[p] = Math.min(H - 1, ((.5 - Math.asin(yy) / Math.PI) * H) | 0) * W;
      const df = x * SUN[0] + y * SUN[1] + z * SUN[2], day = sstep(-.1, .3, df);
      P.br[p] = .05 + day * (.55 + .6 * Math.max(df, 0));
      P.nf[p] = 1 - sstep(-.02, .22, df);
      P.tw[p] = Math.exp(-(((df - .03) / .1) ** 2)) * .6;
      const nh = Math.max(0, x * hv[0] + y * hv[1] + z * hv[2]);
      P.sp[p] = (Math.pow(nh, 70) * .9 + Math.pow(nh, 9) * .12) * day;
      P.rim[p] = Math.pow(1 - z, 3) * (.16 + .84 * sstep(-.35, .5, df));
      P.al[p] = 255 * clamp((1 - Math.sqrt(r2)) * R, 0, 1);
    }
  };

  /* ---------- drawing ---------- */
  let lon = 70 * RAD, cloud = 0;           // start facing Asia
  const drawGlobe = () => {
    if (!P || !ready) return;
    const d = P.img.data, u0 = lon / TAU, uc = (lon + cloud) / TAU, n = NG * NG;
    for (let p = 0; p < n; p++) {
      const a = P.al[p], o = p * 4; if (!a) { d[o + 3] = 0; continue; }
      let u = P.bU[p] + u0; u -= Math.floor(u); const ti = P.row[p] + ((u * W) | 0);
      let v = P.bU[p] + uc; v -= Math.floor(v); const ci = P.row[p] + ((v * W) | 0), t4 = ti * 4;
      let r = T[t4], g = T[t4 + 1], b = T[t4 + 2];
      const oc = T[t4 + 3] * .003922, cl = CL[ci] * .0036078;
      r += (247 - r) * cl; g += (249 - g) * cl; b += (252 - b) * cl;
      const br = P.br[p], ln = LT[ti] * .003922 * (1 - cl) * P.nf[p], sp = P.sp[p] * oc * (1 - cl) * 255, tw = P.tw[p], rm = P.rim[p];
      d[o] = r * br + ln * 255 + tw * 62 + sp + rm * 60;
      d[o + 1] = g * br + ln * 190 + tw * 26 + sp * .97 + rm * 125;
      d[o + 2] = b * br + ln * 105 + tw * 4 + sp * .9 + rm * 235;
      d[o + 3] = a;
    }
    gctx.putImageData(P.img, 0, 0);
  };
  const place = (t) => {
    const hw = holdV; items.forEach(it => {
      const r = rings[it.ring], cnt = it.ring ? chips.length : popups.length, th = it.k / cnt * TAU + (it.ring ? .5 : 0) + r.w * t;
      const c = Math.cos(th), s = Math.sin(th), lx = r.a * c, ly = r.b * s, cr = Math.cos(r.roll), sr = Math.sin(r.roll);
      const x = cx + lx * cr - ly * sr, y = cy + lx * sr + ly * cr, front = s > 0, k = (s + 1) / 2, sc = (.78 + .3 * k) * r.sc;
      it.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%) scale(' + sc.toFixed(3) + ')';
      it.el.style.opacity = (.5 + .5 * k).toFixed(2); it.el.style.zIndex = front ? 5 : 2; it.el.classList.toggle('bk', !front);
    });
  };

  /* ---------- run ---------- */
  let visible = true, last = performance.now(), clock = 0, raf = 0;
  const loop = now => {
    raf = 0; const dt = Math.min((now - last) / 1000, .05); last = now;
    holdV += (hold - holdV) * Math.min(1, dt * 6);
    const k = 1 - holdV; clock += dt * k; lon -= dt * SPIN * k; cloud -= dt * .018 * k;
    drawGlobe(); place(clock);
    if (!calm && visible && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  build(() => {
    ready = true; fit();
    stage.classList.add('gl');
    drawGlobe(); place(0);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fit(); drawGlobe(); place(clock); }, 120); });
    stage.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('.og-i')) hold = 1; });
    stage.addEventListener('pointerout', e => { if (e.target.closest && e.target.closest('.og-i')) hold = 0; });
    if (!calm) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(hero);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
      kick();
    }
  });
})();
