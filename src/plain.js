import { me, islands } from './data.js';
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const links = l => l ? `<p class="links">${l.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</p>` : '';
export const story = s => `<p class="role">${esc(s.role)}</p><p>${esc(s.problem)}</p>
${s.stat ? `<p class="stat"><b>${esc(s.stat[0])}</b> ${esc(s.stat[1])}</p>` : ''}
<ul>${s.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
${s.code ? `<pre>${esc(s.code)}</pre>` : ''}${s.stack ? `<p class="stack">${esc(s.stack)}</p>` : ''}${links(s.links)}`;
const by = id => islands.find(i => i.id === id);
export const plain = () => `<header><h1>${me.name}</h1><p>${esc(me.line)}</p>${links(me.links)}</header>
${[...new Set([by('work'), ...islands.slice(1)])].filter(Boolean).map(i => `<section><h2>${esc(i.title)}</h2>${i.stories.map(s => `<article><h3>${esc(s.name)}</h3>${story(s)}</article>`).join('')}</section>`).join('')}
<section><h2>Skills</h2><dl>${me.skills.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></section>
<section><h2>Education</h2><p>${esc(me.edu)}</p></section>`;
