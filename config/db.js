const mysql = require('mysql2');

const conexaoBanco = mysql.createPool({
    host: 'localhost',
    user: 'root', // seu usuário
    password: '', // sua senha
    database: 'Estante_Virtual' // nome do seu banco
}).promise();

module.exports = conexaoBanco;