create database if not exists Estante_Virtual
default character set utf8mb4
default collate utf8mb4_unicode_ci;

use Estante_Virtual;

create table if not exists usuarios (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    usuario VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('usuario', 'administrador') NOT NULL DEFAULT 'usuario'
)default charset = utf8mb4;

create table if not exists exemplares (
	id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    autor VARCHAR(150) NOT NULL,
    editora VARCHAR(100) NOT NULL,
    ano_publicacao YEAR NOT NULL,
    genero VARCHAR(100) NOT NULL,
    sinopse TEXT NOT NULL,
    capa_url VARCHAR(255) NOT NULL
)default charset = utf8mb4;

select * from usuarios;

select * from exemplares;