// controllers/exemplarController.js
const pool = require('../config/db');

// Listar todos os exemplares (Read) [cite: 65]
exports.getAll = async (req, res) => {
    try {
        const [exemplares] = await pool.query('SELECT * FROM exemplares ORDER BY titulo ASC');
        res.json(exemplares);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar exemplares.' });
    }
};

// Cadastrar novo exemplar (Create) [cite: 63]
exports.create = async (req, res) => {
    // Apenas administradores podem cadastrar
    if (req.session.user.tipo !== 'administrador') {
        return res.status(403).json({ error: 'Acesso negado.' });
    }
    const { titulo, autor, editora, ano_publicacao, genero, sinopse, capa_url } = req.body;
    try {
        const sql = 'INSERT INTO exemplares (titulo, autor, editora, ano_publicacao, genero, sinopse, capa_url) VALUES (?, ?, ?, ?, ?, ?, ?)';
        await pool.query(sql, [titulo, autor, editora, ano_publicacao, genero, sinopse, capa_url]);
        res.status(201).json({ message: 'Exemplar cadastrado com sucesso!' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao cadastrar exemplar.' });
    }
};

// Editar um exemplar (Update) [cite: 66]
exports.update = async (req, res) => {
    if (req.session.user.tipo !== 'administrador') {
        return res.status(403).json({ error: 'Acesso negado.' });
    }
    const { id } = req.params;
    const { titulo, autor, editora, ano_publicacao, genero, sinopse, capa_url } = req.body;
    try {
        const sql = 'UPDATE exemplares SET titulo = ?, autor = ?, editora = ?, ano_publicacao = ?, genero = ?, sinopse = ?, capa_url = ? WHERE id = ?';
        await pool.query(sql, [titulo, autor, editora, ano_publicacao, genero, sinopse, capa_url, id]);
        res.json({ message: 'Exemplar atualizado com sucesso!' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar exemplar.' });
    }
};

// Excluir um exemplar (Delete) [cite: 67]
exports.delete = async (req, res) => {
    if (req.session.user.tipo !== 'administrador') {
        return res.status(403).json({ error: 'Acesso negado.' });
    }
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM exemplares WHERE id = ?', [id]);
        res.json({ message: 'Exemplar excluído com sucesso!' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao excluir exemplar.' });
    }
};