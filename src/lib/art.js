const svg=p=>`<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${p}</svg>`;
const coat='<path d="M10 64c1-17 9-22 17-24l5 9 5-9c8 2 16 7 17 24z"/><circle cx="32" cy="29" r="11"/>';
export const ART={
 red:svg(coat+'<path d="M11 23q21-7 42 0-21 6-42 0M21 20l3-13q8 4 16 0l3 13z"/>'),
 blue:svg(coat+'<path d="M18 22C16 8 46 5 48 18q-14-3-30 4"/><path d="M22 27h8v5h-8zM34 27h8v5h-8zM30 28h4v2h-4z" fill="#111"/>'),
 civ:svg(coat+'<path d="M17 22h30v-3h-5C41 6 23 6 22 19h-5z"/><path d="M14 46l18 4 18-4v16l-18 3-18-3z" fill="#eee6cf"/><path d="M19 51l9 2M19 56l9 2M36 53l9-2M36 58l9-2" stroke="#444"/>'),
 kill:svg('<path d="M32 4C6 4 7 36 20 40v10h24V40C57 36 58 4 32 4"/><g fill="#1C1C1C"><circle cx="23" cy="25" r="6"/><circle cx="41" cy="25" r="6"/><path d="M32 30l-4 8h8zM27 43h2v7h-2zM35 43h2v7h-2z"/></g><path d="M4 50h56v12H4z" fill="#C0392B"/><text x="32" y="59" font-size="8" text-anchor="middle" fill="#fff">ELIMINADO</text>')
};
export const NAMES={red:'Rojo',blue:'Azul',civ:'Civil',kill:'Asesino'};
