// index.js
const express = require('express');
const path = require('path');
const session = require('express-session');
const mainRoutes = require('./routes/mainRoutes');

const app = express();
const port = 3000;

// Configuração da sessão
app.use(session({
    secret: 'seu_segredo_super_secreto', // Troque por uma chave segura
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Para desenvolvimento. Em produção, use true com HTTPS
}));

// Middlewares para processar dados de formulário e JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Servir arquivos estáticos da pasta 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Middleware para verificar autenticação
const checkAuth = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login.html');
    }
};

// Rotas da aplicação
app.use('/', mainRoutes);

// Rota principal protegida
app.get('/', checkAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


app.listen(port, () => {
    console.log(`Servidor rodando na porta: ${port}`);
});