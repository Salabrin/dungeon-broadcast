// The same 20-unit drawings are used at every scale, including in the SVG map.
const paths:Record<string,string>={
  'start room':'M10 3H17V17H10M2 10H13M8 5L13 10L8 15',
  'gate hall':'M3 17V9A7 7 0 0 1 17 9V17M7 6V16M13 6V16M3 10H17',
  'store room':'M3 5H17V17H3ZM3 5L7 2H13L17 5M3 10H17M9 9H11V12H9Z',
  'sealed room':'M4 9H16V17H4ZM6 9V6A4 4 0 0 1 14 6V9M10 12V14',
  shaft:'M3 2V18M17 2V18M10 3V17M7 6L10 3L13 6M7 14L10 17L13 14',
  'plain room':'M13 17H17V3H3V17H7V11',
  closet:'M4 2H16V18H4ZM10 2V18M7 9V11M13 9V11',
  'bunk room':'M2 3V18M18 3V18M2 8H18M2 15H18M3 5H7V8M3 12H7V15',
  crawlspace:'M2 5H18M2 15H18M4 10H16M13 7L16 10L13 13',
  workshop:'M3 15L11 7M6 18L14 10M3 15L6 18M8 4L11 2L18 9L15 12Z',
  kitchen:'M4 9H16V13Q16 17 12 17H8Q4 17 4 13ZM2 10H4M16 10H18M3 6H17M8 6V3H12V6',
  pantry:'M3 5H17V17H3ZM5 5V2H15V5M3 9H17M3 14H17',
  cells:'M3 3H17V17H3ZM7 3V17M13 3V17M3 10H17',
  'guard post':'M10 2L17 5V10Q17 14 10 18Q3 14 3 10V5ZM10 5V14',
  'dining hall':'M3 3V9H9V3M6 3V17M16 17V3Q12 6 12 11H16',
  'great hall':'M2 7L10 2L18 7ZM5 10V15M10 10V15M15 10V15M2 18H18',
  cistern:'M10 2Q4 10 4 12A6 6 0 0 0 16 12Q16 10 10 2ZM7 12Q7 15 10 15'
};
export function art(name:string){
  return `<path d="${paths[name]??paths['plain room']}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}
export function icon(name:string){
  return `<svg class="roomIcon" aria-hidden="true" viewBox="0 0 20 20">${art(name)}</svg>`;
}
