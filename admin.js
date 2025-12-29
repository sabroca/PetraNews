// Admin • Petra News
const ADMIN_PASSWORD = "petra123";
const STORAGE_KEY = "petraNewsData_v1";
const STORAGE_AUTH = "petraNewsAdminAuth_v1";

const defaultData = [
  {
    id: "fut-001",
    category: "Futebol",
    tag: "esporte",
    featured: true,
    date: "2025-01-05",
    title: "Clássico eletrizante termina em empate e vira assunto do dia",
    excerpt: "Um duelo cheio de emoção, gols e reviravoltas movimentou a rodada e agitou as redes sociais.",
    content: "Em um clássico que entregou tudo o que o torcedor esperava, as equipes fizeram um jogo aberto, com chances para os dois lados. O primeiro tempo teve marcação alta e transições rápidas, enquanto na etapa final o ritmo aumentou com substituições ofensivas. O empate refletiu a intensidade do confronto, mas também deixou a tabela ainda mais disputada. Agora, os clubes se preparam para a próxima rodada com foco em ajustes defensivos e eficiência nas finalizações.",
    source: "Petra News",
    image: "assets/thumb-futebol.svg"
  },
  {
    id: "vol-001",
    category: "Vôlei",
    tag: "esporte",
    featured: true,
    date: "2024-12-22",
    title: "Seleção vence no tie-break e garante vaga em final emocionante",
    excerpt: "A partida foi decidida nos detalhes e confirmou a grande fase do time na temporada.",
    content: "O jogo começou equilibrado, com sets alternando domínio e muita variação tática. A equipe conseguiu equilibrar o saque e melhorar a cobertura, o que foi fundamental no tie-break. Com a vaga garantida, a comissão técnica destacou o entrosamento e a força mental do grupo. A final promete casa cheia e duelo de estilos: um time mais agressivo no ataque contra outro com defesa sólida e contra-ataque veloz.",
    source: "Petra News",
    image: "assets/thumb-volei.svg"
  },
  {
    id: "nov-001",
    category: "Novela",
    tag: "novela",
    featured: true,
    date: "2024-11-15",
    title: "Reviravolta surpreende e muda o rumo do casal principal",
    excerpt: "Um segredo revelado no capítulo de ontem fez o público reagir com memes e teorias.",
    content: "O capítulo trouxe uma sequência intensa de cenas e revelou um segredo guardado há anos. A revelação não só afetou o casal principal como também reposicionou alianças e antagonismos. Nas redes, os fãs apontaram pistas de capítulos anteriores e levantaram teorias sobre o próximo grande conflito. A produção ainda confirmou participações especiais que devem ampliar a trama nas próximas semanas.",
    source: "Petra News",
    image: "assets/thumb-novela.svg"
  },
  {
    id: "mus-001",
    category: "Música",
    tag: "musica",
    featured: false,
    date: "2024-10-08",
    title: "Novo álbum mistura pop e ritmos brasileiros e conquista críticas",
    excerpt: "O lançamento equilibra hits dançantes e faixas íntimas, com produção moderna e refrões fortes.",
    content: "O novo álbum chega com uma proposta clara: unir sonoridades do pop contemporâneo a elementos de ritmos brasileiros. A produção aposta em graves marcantes e arranjos orgânicos, enquanto as letras variam entre temas pessoais e celebração. Críticos elogiaram a coesão do projeto e a escolha de singles, apontando potencial de sucesso global. A turnê deve ser anunciada em breve, com datas em capitais do país.",
    source: "Petra News",
    image: "assets/thumb-musica.svg"
  }
];

const $ = (id) => document.getElementById(id);

const loginCard = $("loginCard");
const panel = $("panel");
const loginBtn = $("loginBtn");
const loginHint = $("loginHint");
const passwordInput = $("adminPassword");

const newsList = $("newsList");
const listSearch = $("listSearch");

const form = $("newsForm");
const saveHint = $("saveHint");
const deleteBtn = $("deleteBtn");
const newBtn = $("newBtn");

const resetBtn = $("resetBtn");
const exportBtn = $("exportBtn");
const importFile = $("importFile");

const previewCard = $("previewCard");

let data = loadData();
let activeId = null;

function makeTag(category){
  const c = (category || "").toLowerCase();
  if(c.includes("fut") || c.includes("vôlei") || c.includes("volei")) return "esporte";
  if(c.includes("nov")) return "novela";
  return "musica";
}
function uuid(){
  return "n-" + Math.random().toString(16).slice(2) + "-" + Date.now().toString(16);
}
function formatDate(iso){
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("pt-BR", { day:"2-digit", month:"short", year:"numeric" });
}
function normalize(str){
  return (str || "").toString().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function loadData(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) return defaultData;
  try { return JSON.parse(raw); } catch { return defaultData; }
}
function saveData(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function setAuth(val){
  localStorage.setItem(STORAGE_AUTH, val ? "1" : "0");
}
function isAuthed(){
  return localStorage.getItem(STORAGE_AUTH) === "1";
}

function showPanel(){
  loginCard.hidden = true;
  panel.hidden = false;
  renderList();
  if(data.length) selectItem(data[0].id);
}
function showLogin(){
  loginCard.hidden = false;
  panel.hidden = true;
}

function renderList(){
  const q = normalize(listSearch.value.trim());
  const items = [...data].sort((a,b) => (b.featured - a.featured) || (new Date(b.date) - new Date(a.date)));
  const filtered = q ? items.filter(n => normalize(n.title + " " + n.category).includes(q)) : items;

  newsList.innerHTML = filtered.map(n => `
    <div class="news-item ${n.id === activeId ? "is-active" : ""}" data-id="${n.id}">
      <div class="news-item__top">
        <div class="news-item__meta">
          <span class="badge">${n.category}</span>
          ${n.featured ? '<span class="badge badge--muted">Destaque</span>' : ""}
        </div>
        <span class="date">${formatDate(n.date)}</span>
      </div>
      <div class="news-item__title">${n.title}</div>
    </div>
  `).join("") || `<p class="muted">Nenhuma notícia encontrada.</p>`;
}

function fillForm(n){
  $("category").value = n.category || "Futebol";
  $("date").value = n.date || new Date().toISOString().slice(0,10);
  $("title").value = n.title || "";
  $("excerpt").value = n.excerpt || "";
  $("content").value = n.content || "";
  $("image").value = n.image || "";
  $("source").value = n.source || "";
  $("featured").checked = !!n.featured;

  deleteBtn.style.display = activeId ? "inline-flex" : "none";
  renderPreview();
}

function renderPreview(){
  const category = $("category").value;
  const date = $("date").value;
  const title = $("title").value || "Título da notícia";
  const excerpt = $("excerpt").value || "Descrição breve...";
  const image = $("image").value || "assets/thumb-futebol.svg";

  previewCard.innerHTML = `
    <img class="card__img" src="${image}" alt="">
    <div class="card__body">
      <div class="card__meta">
        <span class="chip">${category}</span>
        <span class="date">${date ? formatDate(date) : ""}</span>
      </div>
      <h3 class="card__title">${title}</h3>
      <p class="card__desc">${excerpt}</p>
    </div>
  `;
}

function selectItem(id){
  activeId = id;
  const n = data.find(x => x.id === id);
  if(!n) return;
  fillForm(n);
  renderList();
  saveHint.textContent = "";
  saveHint.className = "form__hint";
}

loginBtn.addEventListener("click", () => {
  const pass = passwordInput.value;
  if(pass === ADMIN_PASSWORD){
    setAuth(true);
    showPanel();
  }else{
    loginHint.className = "form__hint err";
    loginHint.textContent = "Senha incorreta.";
  }
});
passwordInput.addEventListener("keydown", (e) => {
  if(e.key === "Enter") loginBtn.click();
});

listSearch.addEventListener("input", renderList);
newsList.addEventListener("click", (e) => {
  const item = e.target.closest(".news-item");
  if(item) selectItem(item.dataset.id);
});

newBtn.addEventListener("click", () => {
  activeId = null;
  const empty = {
    id: uuid(),
    category: "Futebol",
    tag: "esporte",
    featured: false,
    date: new Date().toISOString().slice(0,10),
    title: "",
    excerpt: "",
    content: "",
    source: "",
    image: "assets/thumb-futebol.svg"
  };
  fillForm(empty);
  renderList();
});

["category","date","title","excerpt","content","image","source","featured"].forEach(id => {
  const el = $(id);
  el.addEventListener("input", renderPreview);
  el.addEventListener("change", renderPreview);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const item = {
    id: activeId || uuid(),
    category: $("category").value,
    tag: makeTag($("category").value),
    featured: $("featured").checked,
    date: $("date").value,
    title: $("title").value.trim(),
    excerpt: $("excerpt").value.trim(),
    content: $("content").value.trim(),
    image: $("image").value.trim() || "assets/thumb-futebol.svg",
    source: $("source").value.trim() || "Petra News"
  };

  if(!item.title || !item.excerpt || !item.content){
    saveHint.className = "form__hint err";
    saveHint.textContent = "Preencha título, descrição e conteúdo completo.";
    return;
  }

  if(activeId){
    data = data.map(n => n.id === activeId ? item : n);
  }else{
    data.unshift(item);
    activeId = item.id;
  }

  saveData();
  renderList();
  selectItem(activeId);

  saveHint.className = "form__hint ok";
  saveHint.textContent = "Salvo com sucesso!";
});

deleteBtn.addEventListener("click", () => {
  if(!activeId) return;
  const n = data.find(x => x.id === activeId);
  if(!confirm(`Excluir a notícia: "${n?.title}"?`)) return;

  data = data.filter(x => x.id !== activeId);
  saveData();
  activeId = null;
  renderList();

  if(data.length) selectItem(data[0].id);
  else newBtn.click();

  saveHint.className = "form__hint ok";
  saveHint.textContent = "Notícia excluída.";
});

resetBtn.addEventListener("click", () => {
  if(!confirm("Restaurar as notícias padrão? Isso apaga as alterações salvas neste navegador.")) return;
  data = defaultData;
  saveData();
  activeId = null;
  renderList();
  if(data.length) selectItem(data[0].id);
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "petra-news-export.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

importFile.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if(!file) return;
  try{
    const text = await file.text();
    const imported = JSON.parse(text);
    if(!Array.isArray(imported)) throw new Error("Formato inválido");
    data = imported.map(n => ({
      ...n,
      id: n.id || uuid(),
      tag: n.tag || makeTag(n.category || ""),
      image: n.image || "assets/thumb-futebol.svg",
      source: n.source || "Petra News"
    }));
    saveData();
    renderList();
    if(data.length) selectItem(data[0].id);
    alert("Importado com sucesso!");
  }catch(err){
    alert("Erro ao importar: " + err.message);
  }finally{
    importFile.value = "";
  }
});

if(isAuthed()) showPanel();
else showLogin();
