// Key points as colour-coded cards
const TERMS=/(\b(?:Admin|Member|Contributor|Viewer|ReadData|ReadAll|Build|Reshare|Promoted|Certified|Master data|Import|DirectQuery|Direct Lake|Dual|Lakehouse|Warehouse|Eventhouse|Shortcut|Mirroring|Dataflow Gen2|Eventstream|Notebook|OneLake|Microsoft Purview|RangeStart|RangeEnd|Bronze|Silver|Gold|OPTIMIZE|VACUUM|V-Order|SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|EVALUATE|SELECTEDMEASURE|USERPRINCIPALNAME|USERELATIONSHIP|CALCULATE|SUMMARIZECOLUMNS|DIVIDE|SUMX|COALESCE|TRY_CAST|ROW_NUMBER|LEAST|GREATEST)\b(?:\(\))?|\.(?:pbip|pbit|pbids|pbix)\b|\b\w+\(\))/g;
const mark=t=>esc(t).replace(TERMS,'<mark>$1</mark>');
const ICONS=['💡','🎯','🔑','⚡'];
function keys(s){
 return`<h4 class="kh">Key points</h4><ul class="keys">${s.notes.flatMap(n=>n.split(/(?<=\.)\s+(?=[A-Z][\w -]{1,24}: )/)).map((n,i)=>{
  const m=n.match(/^([^:.]{2,34}):\s+(.*)$/);
  return`<li class="k${i%4}"><span aria-hidden="true">${ICONS[i%4]}</span><div>${m?`<b>${esc(m[1])}</b><p>${mark(m[2][0].toUpperCase()+m[2].slice(1))}</p>`:`<p>${mark(n)}</p>`}</div></li>`}).join('')}</ul>
 <div class="tip"><span aria-hidden="true">🧠</span><div><small>REMEMBER THIS</small><p>${esc(s.card[0])}</p><strong>${esc(s.card[1])}</strong></div></div>`;
}
