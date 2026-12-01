const API_URL = 'https://tarefas-beckend.vercel.app/api/tarefas';

const form = document.getElementById('form');
const titulo = document.getElementById('titulo');
const descricao = document.getElementById('descricao');
const lista = document.getElementById('lista');
const msg = document.getElementById('msg');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelar = document.getElementById('btnCancelar');

let editandoId = null;

async function api(url, opcoes) {
  const r = await fetch(url, opcoes);
  if (!r.ok) throw new Error('Erro na requisição');
  return r.status === 204 ? null : r.json();
}

async function carregar() {
  try {
    render(await api(API_URL));
  } catch {
    msg.textContent = 'Erro ao carregar tarefas.';
  }
}

function botao(texto, classe, onClick) {
  const b = document.createElement('button');
  b.textContent = texto;
  if (classe) b.className = classe;
  b.onclick = onClick;
  return b;
}

function render(tarefas) {
  lista.innerHTML = '';
  msg.textContent = tarefas.length ? '' : 'Nenhuma tarefa cadastrada.';

  tarefas.forEach((t) => {
    const li = document.createElement('li');
    if (t.concluida) li.classList.add('concluida');

    const info = document.createElement('div');
    const h = document.createElement('strong');
    h.textContent = t.titulo;
    const p = document.createElement('p');
    p.textContent = t.descricao || '';
    info.append(h, p);

    const acoes = document.createElement('div');
    acoes.className = 'acoes';
    acoes.append(
      botao(t.concluida ? 'Reabrir' : 'Concluir', 'sec', () =>
        atualizar(t.id, { concluida: !t.concluida })
      ),
      botao('Editar', '', () => iniciarEdicao(t)),
      botao('Excluir', 'del', () => excluir(t.id))
    );

    li.append(info, acoes);
    lista.append(li);
  });
}

async function atualizar(id, dados) {
  try {
    await api(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    carregar();
  } catch {
    msg.textContent = 'Erro ao atualizar.';
  }
}

async function excluir(id) {
  if (!confirm('Excluir esta tarefa?')) return;
  try {
    await api(`${API_URL}/${id}`, { method: 'DELETE' });
    carregar();
  } catch {
    msg.textContent = 'Erro ao excluir.';
  }
}

function iniciarEdicao(t) {
  editandoId = t.id;
  titulo.value = t.titulo;
  descricao.value = t.descricao || '';
  btnSalvar.textContent = 'Salvar alterações';
  btnCancelar.hidden = false;
  titulo.focus();
}

function limparForm() {
  editandoId = null;
  form.reset();
  btnSalvar.textContent = 'Adicionar';
  btnCancelar.hidden = true;
}

btnCancelar.onclick = limparForm;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const dados = {
    titulo: titulo.value.trim(),
    descricao: descricao.value.trim(),
  };

  try {
    if (editandoId) {
      await api(`${API_URL}/${editandoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });
    } else {
      await api(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });
    }
    limparForm();
    carregar();
  } catch {
    msg.textContent = 'Erro ao salvar a tarefa.';
  }
});

carregar();
