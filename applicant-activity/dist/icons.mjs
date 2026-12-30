// Small stroke icons for functional controls. The accessible label belongs to the control.
const paths = {
  back: '<path d="m14.5 5-7 7 7 7"/>',
  down: '<path d="m7 10 5 5 5-5"/>',
  more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.6"/><path d="m16 16 4.5 4.5"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  save: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3 19v-1.2a5.7 5.7 0 0 1 11.4 0V19M15.2 5.5a3 3 0 0 1 0 5.9M17 14a4.6 4.6 0 0 1 4 4.5V19"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9.2v.2"/>',
  money: '<rect x="5.5" y="4" width="15.5" height="12" rx="1.6"/><path d="M2 8v10.2A1.8 1.8 0 0 0 3.8 20H17"/><circle cx="13.3" cy="10" r="2.5"/>',
  building: '<path d="M3.5 20.5h17v-10h-7v-8L4 6.5v14m9.5-10v10M7.5 9h2m-2 3.6h2m-2 3.6h2"/>',
  document: '<rect x="4.5" y="3" width="15" height="18" rx="1.8"/><path d="M8 7.5h8M8 11h6m-6 3.5h4"/>',
  check: '<path d="m4.5 12 5 5 10-10"/>',
  external: '<path d="M13.5 4H20v6.5M20 4l-9 9m-1-8H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  filter: '<path d="M3 7h10m4 0h4M3 17h3m4 0h11"/><circle cx="15" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'
};

export function icon(name) {
  return '<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}
