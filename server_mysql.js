const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');


const app = express();
const port = 3000;

// Use o cors
app.use(cors());

// Middleware para o Express entender JSON no corpo da requisição (req.body)
app.use(express.json());


// 1. Configura a conexão com o MySQL
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'techparts_supabase'
});

// Conecta ao banco de dados
connection.connect((err) => {
    if (err) {
      console.error('Erro ao conectar ao MySQL: ', err.stack );
      return;
    }
    console.log('Conectado ao MySQL com sucesso!');

    // Cria a tabela 'alunos' caso ela não exista
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS alunos(
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(255) NOT NULL
      )`;

    connection.query(createTableQuery, (err) => {
      if (err) {
        console.error('Erro ao criar tabela: ', err.stack );
        return;
      }
    });

    // Cria a tabela 'cliente'
    const createClienteQuery = `
      CREATE TABLE IF NOT EXISTS cliente(
        id_cliente BIGINT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        cpf VARCHAR(14) NOT NULL UNIQUE,
        telefone VARCHAR(15)
      )`;

    connection.query(createClienteQuery, (err) => {
      if (err) {
        console.error('Erro ao criar tabela cliente: ', err.stack);
        return;
      }

      // Cria a tabela 'endereco'
      const createEnderecoQuery = `
        CREATE TABLE IF NOT EXISTS endereco(
          id_endereco BIGINT AUTO_INCREMENT PRIMARY KEY,
          logradouro VARCHAR(255) NOT NULL,
          numero VARCHAR(20) NOT NULL,
          cidade VARCHAR(100) NOT NULL,
          estado VARCHAR(2) NOT NULL,
          cep VARCHAR(9) NOT NULL,
          id_cliente BIGINT NOT NULL,
          FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
        )`;

      connection.query(createEnderecoQuery, (err) => {
        if (err) {
          console.error('Erro ao criar tabela endereco: ', err.stack);
          return;
        }
      });
    });
});


// Busca alunos
app.get('/alunos', (req, res) => {
  connection.query('SELECT * FROM alunos', (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar alunos'});
    }
    res.json(results);
  });
});


// Cadastra cliente
app.post('/clientes', (req, res) => {
  const { nome, email, cpf, telefone } = req.body;

  connection.query(
    'INSERT INTO cliente (nome, email, cpf, telefone) VALUES (?, ?, ?, ?)',
    [nome, email, cpf, telefone],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar cliente' });
      }

      res.json({ mensagem: 'Cliente cadastrado com sucesso', id: results.insertId });
    }
  );
});


// Cadastra endereço
app.post('/enderecos', (req, res) => {
  const { logradouro, numero, cidade, estado, cep, id_cliente } = req.body;

  connection.query(
    'INSERT INTO endereco (logradouro, numero, cidade, estado, cep, id_cliente) VALUES (?, ?, ?, ?, ?, ?)',
    [logradouro, numero, cidade, estado, cep, id_cliente],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar endereço' });
      }

      res.json({ mensagem: 'Endereço cadastrado com sucesso' });
    }
  );
});


// Busca clientes
app.get('/clientes', (req, res) => {
  connection.query('SELECT * FROM cliente', (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar clientes' });
    }

    res.json(results);
  });
});


// Busca endereços de um cliente
app.get('/enderecos/:id_cliente', (req, res) => {
  const { id_cliente } = req.params;

  connection.query(
    'SELECT * FROM endereco WHERE id_cliente = ?',
    [id_cliente],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao buscar endereços' });
      }

      res.json(results);
    }
  );
});


// Inicia o servidor
app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}/`);
});