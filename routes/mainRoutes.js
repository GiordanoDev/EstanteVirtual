// routes/mainRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const exemplarController = require('../controllers/exemplarController');

// Middleware de verificação de autenticação para rotas da API
const apiCheckAuth = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.status(401).json({ error: 'Não autorizado' });
    }
};

// Rotas de Autenticação
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.get('/api/check-admin', authController.checkAdmin);
router.get('/api/user', apiCheckAuth, authController.getUserData);


// Rotas de Exemplares (CRUD)
router.get('/api/exemplares', apiCheckAuth, exemplarController.getAll);
router.post('/api/exemplares', apiCheckAuth, exemplarController.create);
router.put('/api/exemplares/:id', apiCheckAuth, exemplarController.update);
router.delete('/api/exemplares/:id', apiCheckAuth, exemplarController.delete);


module.exports = router;