/** Parse CSV text into rows of cells, with quoted cells that may hold commas, quotes and line breaks. */
function parseRows(text) {
  const rows = [[]];
  let cell = '';
  let quoted = false;
  const endCell = () => { rows[rows.length - 1].push(cell.trim()); cell = ''; };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false;
    } else if (char === '"' && !cell.trim()) { quoted = true; cell = ''; }
    else if (char === ',') endCell();
    else if (char === '\n') { endCell(); rows.push([]); }
    else if (char !== '\r') cell += char;
  }
  endCell();
  if (quoted) throw new Error('A quote (") in the file is never closed.');
  return rows.filter((row) => row.some(Boolean));
}

/** Read the candidates file. Throws an Error that says what to correct. */
export function parseCandidates(text) {
  const [header = [], ...rows] = parseRows(text.replace(/^\uFEFF/, ''));
  const names = header.map((h) => h.toLowerCase());
  for (const name of ['name', 'position']) {
    if (!names.includes(name)) throw new Error(`The first row must have a "${name}" column.`);
  }
  if (!rows.length) throw new Error('The file has no candidates below the first row.');
  return rows.map((row, i) => {
    if (row.length > names.length) {
      throw new Error(`Row ${i + 2} has too many columns. Put quotes around text that contains a comma.`);
    }
    const candidate = Object.fromEntries(names.map((name, n) => [name, row[n] || '']));
    if (!candidate.name || !candidate.position) throw new Error(`Row ${i + 2} needs a name and a position.`);
    return candidate;
  });
}
