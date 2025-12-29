// Petra News - Site JS (cards + filtro + modal) com suporte ao painel Admin
const STORAGE_KEY = "petraNewsData_v1";

const defaultNewsData = [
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

function loadNews(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) return defaultNewsData;
  try{
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultNewsData;
  }catch{
    return defaultNewsData;
  }
}

let newsData = loadNews();

const els = {
  cards: document.getElementById("cards"),
  sortSelect: document.getElementById("sortSelect"),
  searchInput: document.getElementById("searchInput"),
  modal: document.getElementById("newsModal"),
  modalImage: document.getElementById("modalImage"),
  modalTitle: document.getElementById("modalTitle"),
  modalCategory: document.getElementById("modalCategory"),
  modalDate: document.getElementById("modalDate"),
  modalDescription: document.getElementById("modalDescription"),
  year: document.getElementById("year"),
};

if (els.year) els.year.textContent = new Date().getFullYear();

function formatDate(iso){
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("pt-BR", { day:"2-digit", month:"short", year:"numeric" });
}

function normalize(str){
  return (str || "").toString().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function getFilteredAndSorted(){
  const q = normalize(els.searchInput?.value.trim() || "");
  const sort = els.sortSelect?.value || "destaques";
  let items = [...newsData];

  if(q){
    items = items.filter(n => {
      const hay = normalize([n.category, n.title, n.excerpt, n.content].join(" "));
      return hay.includes(q);
    });
  }

  if(sort === "destaques"){
    items.sort((a,b) => (b.featured - a.featured) || (new Date(b.date) - new Date(a.date)));
  } else if(sort === "recentes"){
    items.sort((a,b) => new Date(b.date) - new Date(a.date));
  } else if(sort === "antigas"){
    items.sort((a,b) => new Date(a.date) - new Date(b.date));
  } else if(sort === "esporte"){
    items = items.filter(n => n.tag === "esporte");
    items.sort((a,b) => (b.featured - a.featured) || (new Date(b.date) - new Date(a.date)));
  } else if(sort === "novela"){
    items = items.filter(n => n.tag === "novela");
    items.sort((a,b) => (b.featured - a.featured) || (new Date(b.date) - new Date(a.date)));
  } else if(sort === "musica"){
    items = items.filter(n => n.tag === "musica");
    items.sort((a,b) => (b.featured - a.featured) || (new Date(b.date) - new Date(a.date)));
  }

  return items;
}

function renderCards(){
  if(!els.cards) return;
  const items = getFilteredAndSorted();

  if(!items.length){
    els.cards.innerHTML = `
      <div style="grid-column: 1 / -1; padding:18px; border:1px solid rgba(35,42,51,.9); border-radius:18px; background:rgba(255,255,255,.03);">
        <strong>Nenhuma notícia encontrada.</strong>
        <p style="margin:6px 0 0; color: var(--muted)">Tente buscar outro termo ou alterar o filtro.</p>
      </div>
    `;
    return;
  }

  els.cards.innerHTML = items.map(n => `
    <article class="card" tabindex="0" role="button" aria-label="Abrir notícia: ${n.title}" data-id="${n.id}">
      <img class="card__img" src="${n.image}" alt="Imagem da notícia: ${n.title}">
      <div class="card__body">
        <div class="card__meta">
          <span class="chip">${n.category}</span>
          <span class="date">${formatDate(n.date)}</span>
        </div>
        <h3 class="card__title">${n.title}</h3>
        <p class="card__desc">${n.excerpt}</p>
      </div>
    </article>
  `).join("");
}

function openModal(id){
  const n = newsData.find(x => x.id === id);
  if(!n || !els.modal) return;

  els.modalImage.src = n.image;
  els.modalImage.alt = `Imagem da notícia: ${n.title}`;
  els.modalTitle.textContent = n.title;
  els.modalCategory.textContent = n.category;
  els.modalDate.textContent = formatDate(n.date);
  els.modalDescription.textContent = n.content + "\n\nFonte: " + (n.source || "Petra News");

  els.modal.classList.add("is-open");
  els.modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal(){
  if(!els.modal) return;
  els.modal.classList.remove("is-open");
  els.modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

els.sortSelect?.addEventListener("change", renderCards);
els.searchInput?.addEventListener("input", renderCards);

els.cards?.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if(card) openModal(card.dataset.id);
});

els.cards?.addEventListener("keydown", (e) => {
  if(e.key === "Enter" || e.key === " "){
    const card = e.target.closest(".card");
    if(card){ e.preventDefault(); openModal(card.dataset.id); }
  }
});

document.getElementById("newsModal")?.addEventListener("click", (e) => {
  if(e.target.dataset.close === "true") closeModal();
});

document.addEventListener("keydown", (e) => {
  if(e.key === "Escape" && els.modal?.classList.contains("is-open")) closeModal();
});

// Atualiza automaticamente se você editar no Admin em outra aba
window.addEventListener("storage", (e) => {
  if(e.key === STORAGE_KEY){
    newsData = loadNews();
    renderCards();
  }
});

renderCards();
