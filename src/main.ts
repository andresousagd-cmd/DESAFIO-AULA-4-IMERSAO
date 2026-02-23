interface Course{
  title:string;
  tag:string;
  duration:string;
  level:string;
  description?:string;
}

const searchInput = document.getElementById('searchInput') as HTMLInputElement | null;
const levelFilter = document.getElementById('levelFilter') as HTMLSelectElement | null;
const coursesList = document.getElementById('coursesList') as HTMLElement | null;
const menuToggle = document.getElementById('menuToggle') as HTMLButtonElement | null;
const siteNav = document.getElementById('siteNav') as HTMLElement | null;

let courses: Course[] = [];

async function loadCourses(){
  try{
    const res = await fetch('cursos.json', {cache: 'no-store'});
    if(!res.ok) throw new Error('Fetch failed');
    courses = await res.json();
    renderCourses(courses);
  }catch(e){
    if(coursesList) coursesList.innerHTML = '<p>Não foi possível carregar os cursos.</p>';
    console.error(e);
  }
}

function matchesFilter(c:Course, q:string, level:string){
  const ql = q.trim().toLowerCase();
  const inQuery = ql === '' || c.title.toLowerCase().includes(ql) || c.tag.toLowerCase().includes(ql) || (c.description||'').toLowerCase().includes(ql);
  const inLevel = level === '' || c.level === level;
  return inQuery && inLevel;
}

function renderCourses(list:Course[]){
  if(!coursesList) return;
  if(list.length === 0){
    coursesList.innerHTML = '<p>Sem resultados.</p>';
    return;
  }
  coursesList.innerHTML = '';
  const frag = document.createDocumentFragment();
  list.forEach(c => {
    const art = document.createElement('article');
    art.className = 'course-card';
    art.innerHTML = `
      <h4>${escapeHtml(c.title)}</h4>
      <div class="meta">${escapeHtml(c.tag)} • ${escapeHtml(c.duration)} • ${escapeHtml(c.level)}</div>
      <p>${escapeHtml(c.description || '')}</p>
    `;
    frag.appendChild(art);
  });
  coursesList.appendChild(frag);
}

function escapeHtml(s:string){
  return s.replace(/[&<>"']/g, (m)=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' } as any)[m]);
}

function applyFilters(){
  const q = searchInput?.value || '';
  const level = levelFilter?.value || '';
  const filtered = courses.filter(c => matchesFilter(c,q,level));
  renderCourses(filtered);
}

if(searchInput) searchInput.addEventListener('input', ()=> applyFilters());
if(levelFilter) levelFilter.addEventListener('change', ()=> applyFilters());

// Accessible hamburger
if(menuToggle && siteNav){
  function setOpen(open:boolean){
    menuToggle.setAttribute('aria-expanded', String(open));
    siteNav.classList.toggle('open', open);
    siteNav.setAttribute('aria-hidden', String(!open));
  }

  menuToggle.addEventListener('click', ()=>{
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    setOpen(!open);
  });

  // keyboard support
  menuToggle.addEventListener('keydown', (ev)=>{
    if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); menuToggle?.click(); }
    if(ev.key === 'Escape') setOpen(false);
  });

  document.addEventListener('keydown', (ev)=>{
    if(ev.key === 'Escape') setOpen(false);
  });
}

// Inicializar
loadCourses();
