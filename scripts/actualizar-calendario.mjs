// Lee el calendario académico de la UTN FRLP y genera calendario.json para la app.
// Lo corre el GitHub Action "Actualizar calendario" (semanal). Sin dependencias: Node 20+.
// Si la página no se puede leer (cambió el formato, es un PDF, está caída), termina con error
// y NO toca calendario.json: la app sigue usando las fechas viejas y avisa "sin actualizar desde…".
import { readFile, writeFile } from 'node:fs/promises';

const BASE = 'https://www.frlp.utn.edu.ar/calendario-academico';
const OUT = new URL('../calendario.json', import.meta.url);

const decode = s => s
  .replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/\s+/g, ' ').trim();

export function tipoDe(desc) {
  if (/turno\s+(de\s+)?ex[aá]men|ex[aá]men(es)?\s+final|mesa(s)?\s+de\s+ex[aá]men/i.test(desc)) return 'mesa';
  if (/sin actividad|feriado|receso|asueto/i.test(desc)) return 'sin';
  if (/ciclo lectivo|cuatrimestre|actividades acad[eé]micas|finalizaci[oó]n de clases|inicio de clases|comienzo/i.test(desc)) return 'cuatri';
  return 'otro';
}

// Devuelve [{ini, fin, desc, tipo, sinClases}] a partir del HTML de la página.
export function parsear(html) {
  const out = [];
  for (const [, attrs, body] of html.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
    const fechas = [...body.matchAll(/<time[^>]*datetime="(\d{4}-\d\d-\d\d)/gi)].map(m => m[1]);
    if (!fechas.length) continue;
    const td = body.match(/<td[^>]*views-field-title[^>]*>([\s\S]*?)<\/td>/i) || [...body.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].pop();
    const desc = td ? decode(td[1]) : '';
    if (!desc) continue;
    const ini = fechas[0], fin = fechas[1] && fechas[1] >= ini ? fechas[1] : ini;
    const tipo = tipoDe(desc);
    const sinClases = /sin-actividad-si/.test(attrs) || /sin actividad|suspensi[oó]n de clases|feriado|receso|asueto/i.test(desc);
    out.push({ ini, fin, desc, tipo, sinClases });
  }
  return out;
}

async function bajar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'plan-iq-calendario (GitHub Actions)', 'Accept': 'text/html' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${url} respondió ${r.status}`);
  const ct = r.headers.get('content-type') || '';
  if (!/html/i.test(ct)) throw new Error(`${url} no devolvió una página (content-type ${ct})`);
  return r.text();
}

async function main() {
  const html = await bajar(BASE);
  const paginas = [html];
  // Si hay un ciclo lectivo más nuevo que el que se muestra por defecto, también se lee.
  const sel = html.match(/<select[^>]*calendario[^>]*>([\s\S]*?)<\/select>/i);
  if (sel) {
    const opts = [...sel[1].matchAll(/<option[^>]*value="(\d+)"([^>]*)>\s*(\d{4})\s*</gi)].map(m => ({ v: m[1], sel: /selected/.test(m[2]), y: +m[3] }));
    const actual = opts.find(o => o.sel), nueva = opts.sort((a, b) => b.y - a.y)[0];
    if (nueva && actual && nueva.y > actual.y) {
      try { paginas.push(await bajar(`${BASE}?field_calendario_anio_target_id=${nueva.v}`)); } catch (e) { console.warn('No se pudo leer el ciclo', nueva.y, e.message); }
    }
  }
  const vistos = new Set(), eventos = [];
  for (const p of paginas) for (const e of parsear(p)) {
    const k = e.ini + e.fin + e.desc;
    if (!vistos.has(k)) { vistos.add(k); eventos.push(e); }
  }
  eventos.sort((a, b) => a.ini.localeCompare(b.ini) || a.fin.localeCompare(b.fin));
  if (eventos.length < 5) throw new Error(`Solo se encontraron ${eventos.length} fechas: la página probablemente cambió de formato.`);
  let previo = null;
  try { previo = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
  const data = { fuente: BASE, actualizado: new Date().toISOString(), eventos };
  await writeFile(OUT, JSON.stringify(data, null, 1) + '\n');
  const cambio = !previo || JSON.stringify(previo.eventos) !== JSON.stringify(eventos);
  console.log(`OK: ${eventos.length} fechas${cambio ? ' (hubo cambios en las fechas)' : ' (mismas fechas)'}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
