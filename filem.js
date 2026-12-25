// Gaya cutscene bersama untuk semua misi: kotak hitam atas bawah, dan sarikata kecil kuning di dalam kotak bawah.
// Cara guna dalam satu misi:
//   import {filem,sari} from './filem.js';
//   HTML misi:  filem('m3sub')                 -> dua kotak hitam dan tempat sarikata (id pilihan sendiri)
//   setiap babak: sari($('m3sub'),['Jai','Teks']) ; sari($('m3sub')) untuk kosongkan
//   kotak keluar bila #stage ada kelas 'cut' dan bekas misi tidak hidden
// Tinggi kotak ada dalam --kotak pada #stage. Benda lain dalam cutscene (contohnya Hold to Skip) letak ikut nilai itu.
const s=document.createElement('style');s.textContent=`
#stage{--kotak:14%}
.fbar{position:absolute;left:0;right:0;height:0;background:#000;transition:height .45s}.fbar.t{top:0}.fbar.b{bottom:0}.cut .fbar{height:var(--kotak)}
.fsub{position:absolute;left:0;right:0;bottom:0;height:var(--kotak);display:flex;align-items:center;justify-content:center;padding:0 9%;font-weight:700;font-size:clamp(15px,4.5vmin,24px);line-height:1.16;letter-spacing:.01em;color:#f3c93f;text-shadow:0 1px 2px #000}
.fsub p{max-width:46em;text-align:center;text-wrap:balance}.fsub b{color:#e9e2cc;margin-right:.35em}.fsub b::after{content:':'}.fsub:empty{display:none}
@media (prefers-reduced-motion:reduce){.fbar{transition:none}}`;document.head.append(s);
export const filem=id=>`<div class="fbar t"></div><div class="fbar b"></div><div class="fsub" id="${id}" aria-live="polite"></div>`;
export function sari(el,l){if(!l){el.textContent='';return}el.innerHTML='<p><b></b><span></span></p>';const p=el.firstChild;p.firstChild.textContent=l[0];p.lastChild.textContent=l[1]}
