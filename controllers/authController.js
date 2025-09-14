// controllers/authController.js
const bcrypt = require('bcrypt');
const pool = require('../config/db');

// Função para verificar se já existe um administrador
const adminExists = async () => {
    const [rows] = await pool.query("SELECT COUNT(*) as count FROM usuarios WHERE tipo = 'administrador'");
    return rows[0].count > 0;
};

// Cadastro de usuário
exports.register = async (req, res) => {
    const { nome, email, usuario, senha, tipo } = req.body;

    // Validação de campos vazios [cite: 35]
    if (!nome || !email || !usuario || !senha || !tipo) {
        return res.status(400).send('Todos os campos são obrigatórios.');
    }

    // Regra de negócio: Apenas um administrador [cite: 33]
    if (tipo === 'administrador') {
        const hasAdmin = await adminExists();
        if (hasAdmin) {
            return res.status(403).send('Já existe um administrador no sistema.');
        }
    }

    try {
        // Criptografar a senha [cite: 37]
        const hashedPassword = await bcrypt.hash(senha, 10);
        
        const sql = 'INSERT INTO usuarios (nome, email, usuario, senha, tipo) VALUES (?, ?, ?, ?, ?)';
        await pool.query(sql, [nome, email, usuario, hashedPassword, tipo]);

        // Redirecionar para a página de login após o cadastro [cite: 38]
        res.redirect('/login.html');
    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao cadastrar usuário. O e-mail ou usuário pode já estar em uso.');
    }
};

// Login de usuário
exports.login = async (req, res) => {
    const { emailOuUsuario, senha } = req.body;

    if (!emailOuUsuario || !senha) {
        return res.status(400).send('E-mail/usuário e senha são obrigatórios.');
    }

    try {
        const sql = 'SELECT * FROM usuarios WHERE email = ? OR usuario = ?';
        const [users] = await pool.query(sql, [emailOuUsuario, emailOuUsuario]);

        if (users.length === 0) {
            return res.status(401).send('Usuário ou senha inválidos.');
        }

        const user = users[0];
        const match = await bcrypt.compare(senha, user.senha); // Compara a senha com o hash [cite: 41]

        if (match) {
            // Cria a sessão do usuário [cite: 42]
            req.session.user = {
                id: user.id,
                nome: user.nome,
                tipo: user.tipo
            };
            res.redirect('/');
        } else {
            // Mensagem de erro em caso de falha [cite: 43]
            res.status(401).send('Usuário ou senha inválidos.');
        }
    } catch (error) {
        console.error(error);
        res.status(500).send('Erro no servidor.');
    }
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).send('Não foi possível fazer logout.');
        }
        res.redirect('/login.html');
    });
};

// Rota para verificar o status do admin (para o front-end)
exports.checkAdmin = async (req, res) => {
    try {
        const hasAdmin = await adminExists();
        res.json({ adminExists: hasAdmin });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao verificar administrador.' });
    }
};

// Rota para obter dados do usuário logado
exports.getUserData = (req, res) => {
    if (req.session.user) {
        res.json(req.session.user);
    } else {
        res.status(401).json({ error: 'Não autorizado' });
    }
};