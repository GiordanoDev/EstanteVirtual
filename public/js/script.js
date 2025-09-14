// public/js/script.js
document.addEventListener('DOMContentLoaded', () => {
    const exemplaresGrid = document.getElementById('exemplares-grid');
    const searchBar = document.getElementById('search-bar');
    const noResultsMessage = document.getElementById('no-results-message');
    const userNameSpan = document.getElementById('user-name');
    const btnAddExemplar = document.getElementById('btn-add-exemplar');

    // Modals
    const detailsModal = document.getElementById('details-modal');
    const formModal = document.getElementById('form-modal');
    const exemplarForm = document.getElementById('exemplar-form');
    const formModalTitle = document.getElementById('form-modal-title');

    let allExemplares = [];
    let currentUser = null;
    
    // Função para buscar dados do usuário logado
    const fetchUserData = async () => {
        try {
            const response = await fetch('/api/user');
            if (!response.ok) throw new Error('Não autorizado');
            currentUser = await response.json();
            
            userNameSpan.textContent = `Olá, ${currentUser.nome}`;
            if (currentUser.tipo === 'administrador') {
                document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
            }
        } catch (error) {
            window.location.href = '/login.html';
        }
    };
    
    // Função para renderizar os exemplares na tela
    const renderExemplares = (exemplares) => {
        exemplaresGrid.innerHTML = '';
        if (exemplares.length === 0) {
            noResultsMessage.style.display = 'block';
        } else {
            noResultsMessage.style.display = 'none';
        }
        
        exemplares.forEach(exemplar => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.id = exemplar.id;

            let adminButtons = '';
            if (currentUser && currentUser.tipo === 'administrador') {
                 adminButtons = `
                    <div class="card-actions">
                        <button class="action-btn edit-btn" data-id="${exemplar.id}">✏️</button>
                        <button class="action-btn delete-btn" data-id="${exemplar.id}">🗑️</button>
                    </div>
                `;
            }

            card.innerHTML = `
                <img src="${exemplar.capa_url}" alt="Capa de ${exemplar.titulo}">
                <div class="card-body">
                    <h3 class="card-title">${exemplar.titulo}</h3>
                </div>
                ${adminButtons}
            `;
            exemplaresGrid.appendChild(card);
        });
    };

    // Função para buscar todos os exemplares da API
    const fetchExemplares = async () => {
        try {
            const response = await fetch('/api/exemplares');
            allExemplares = await response.json();
            renderExemplares(allExemplares);
        } catch (error) {
            console.error('Erro ao buscar exemplares:', error);
        }
    };

    // Pesquisa em tempo real
    searchBar.addEventListener('keyup', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        if (searchTerm === '') {
            renderExemplares(allExemplares); // Se o campo estiver limpo, mostra todos
            return;
        }
        const filteredExemplares = allExemplares.filter(ex => 
            ex.titulo.toLowerCase().includes(searchTerm)
        );
        renderExemplares(filteredExemplares);
    });

    // Abrir o modal com os detalhes do livro
    const openDetailsModal = (exemplar) => {
        document.getElementById('modal-capa').src = exemplar.capa_url;
        document.getElementById('modal-titulo').textContent = exemplar.titulo;
        document.getElementById('modal-autor').textContent = exemplar.autor;
        document.getElementById('modal-editora').textContent = exemplar.editora;
        document.getElementById('modal-ano').textContent = exemplar.ano_publicacao;
        document.getElementById('modal-genero').textContent = exemplar.genero;
        document.getElementById('modal-sinopse').textContent = exemplar.sinopse;
        detailsModal.style.display = 'block';
    };
    
    // Abrir o modal de formulário (adicionar/editar)
    const openFormModal = (exemplar = null) => {
        exemplarForm.reset();
        if(exemplar) {
            // Editando
            formModalTitle.textContent = "Editar Exemplar";
            document.getElementById('exemplar-id').value = exemplar.id;
            document.getElementById('titulo').value = exemplar.titulo;
            document.getElementById('autor').value = exemplar.autor;
            document.getElementById('editora').value = exemplar.editora;
            document.getElementById('ano_publicacao').value = exemplar.ano_publicacao;
            document.getElementById('genero').value = exemplar.genero;
            document.getElementById('capa_url').value = exemplar.capa_url;
            document.getElementById('sinopse').value = exemplar.sinopse;
        } else {
            // Adicionando
            formModalTitle.textContent = "Cadastrar Novo Exemplar";
            document.getElementById('exemplar-id').value = '';
        }
        formModal.style.display = 'block';
    }
    
    // Event listener para abrir modais
    exemplaresGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.card');
        if (!card) return;

        const exemplarId = card.dataset.id;
        const exemplar = allExemplares.find(ex => ex.id == exemplarId);

        if (e.target.classList.contains('edit-btn')) {
            openFormModal(exemplar);
        } else if (e.target.classList.contains('delete-btn')) {
            // Confirmação de exclusão [cite: 67]
            if (confirm(`Tem certeza de que deseja excluir "${exemplar.titulo}"?`)) {
                deleteExemplar(exemplarId);
            }
        } else {
            openDetailsModal(exemplar);
        }
    });
    
    // Fechar modais
    document.querySelectorAll('.modal .close-btn').forEach(btn => {
        btn.onclick = () => {
            detailsModal.style.display = 'none';
            formModal.style.display = 'none';
        }
    });
    window.onclick = (event) => {
        if (event.target == detailsModal) detailsModal.style.display = 'none';
        if (event.target == formModal) formModal.style.display = 'none';
    };
    
    // Lógica do formulário de Adicionar/Editar
    btnAddExemplar.addEventListener('click', () => openFormModal());

    exemplarForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('exemplar-id').value;
        const exemplarData = {
            titulo: document.getElementById('titulo').value,
            autor: document.getElementById('autor').value,
            editora: document.getElementById('editora').value,
            ano_publicacao: document.getElementById('ano_publicacao').value,
            genero: document.getElementById('genero').value,
            capa_url: document.getElementById('capa_url').value,
            sinopse: document.getElementById('sinopse').value,
        };

        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/exemplares/${id}` : '/api/exemplares';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(exemplarData)
            });
            if(!response.ok) throw new Error('Falha ao salvar exemplar');
            
            formModal.style.display = 'none';
            fetchExemplares(); // Atualiza a lista
            
        } catch(error) {
            console.error('Erro ao salvar:', error);
            alert('Não foi possível salvar o exemplar.');
        }
    });
    
    // Função para deletar exemplar
    const deleteExemplar = async (id) => {
         try {
            const response = await fetch(`/api/exemplares/${id}`, { method: 'DELETE' });
            if(!response.ok) throw new Error('Falha ao deletar');
            fetchExemplares(); // Atualiza a lista
        } catch(error) {
            console.error('Erro ao deletar:', error);
            alert('Não foi possível deletar o exemplar.');
        }
    }

    // Inicialização
    const init = async () => {
        await fetchUserData();
        if(currentUser) {
            await fetchExemplares();
        }
    };

    init();
});