
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

// Use o cors
app.use(cors());

// Middleware para o Express entender JSON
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
    console.error('Erro ao conectar ao MySQL: ', err.stack);
    return;
  }

  console.log('Conectado ao MySQL com sucesso!');

  // Cria a tabela alunos
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS alunos(
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(255) NOT NULL
    )`;

  connection.query(createTableQuery, (err) => {
    if (err) {
      console.error('Erro ao criar tabela: ', err.stack);
      return;
    }
  });

  // Cria a tabela cliente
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

    // Cria a tabela endereco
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

  // Cria a tabela fornecedores
  const createTableFornecedores = `
    CREATE TABLE IF NOT EXISTS fornecedores(
      id_fornecedor INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      cnpj VARCHAR(18) NOT NULL,
      email VARCHAR(255) NOT NULL,
      telefone VARCHAR(20) NOT NULL,
      endereco VARCHAR(255),
      cidade VARCHAR(100),
      uf VARCHAR(2)
    )`;

  connection.query(createTableFornecedores, (err) => {
    if (err) {
      console.error('Erro ao criar tabela fornecedores: ', err.stack);
      return;
    }

    // Cria a tabela produtos
    const createTableProdutos = `
      CREATE TABLE IF NOT EXISTS produtos(
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        categoria VARCHAR(100) NOT NULL,
        marca VARCHAR(100) NOT NULL,
        modelo VARCHAR(100) NOT NULL,
        descricao TEXT,
        preco DECIMAL(10,2) NOT NULL,
        quantidade INT NOT NULL,
        fornecedor_id INT,
        FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id_fornecedor)
      )`;

    connection.query(createTableProdutos, (err) => {
      if (err) {
        console.error('Erro ao criar tabela produtos: ', err.stack);
        return;
      }
    });
  });
});

// ==============================
// ENDPOINTS DE ALUNOS
// ==============================

// Busca alunos
app.get('/alunos', (req, res) => {
  connection.query('SELECT * FROM alunos', (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar alunos' });
    }

    res.json(results);
  });
});

// ==============================
// ENDPOINTS DE CLIENTES
// ==============================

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

      res.json({
        mensagem: 'Cliente cadastrado com sucesso',
        id: results.insertId
      });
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

// ==============================
// ENDPOINTS DE FORNECEDORES
// ==============================

// Cadastra fornecedor
app.post('/fornecedores', (req, res) => {
  const { nome, cnpj, email, telefone, endereco, cidade, uf } = req.body;

  connection.query(
    'INSERT INTO fornecedores (nome, cnpj, email, telefone, endereco, cidade, uf) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [nome, cnpj, email, telefone, endereco, cidade, uf],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar fornecedor' });
      }

      res.json({
        mensagem: 'Fornecedor cadastrado com sucesso',
        id: results.insertId
      });
    }
  );
});

// Busca fornecedores
app.get('/fornecedores', (req, res) => {
  connection.query('SELECT * FROM fornecedores', (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar fornecedores' });
    }

    res.json(results);
  });
});

// Busca fornecedor por ID
app.get('/fornecedores/:id', (req, res) => {
  const { id } = req.params;

  connection.query(
    'SELECT * FROM fornecedores WHERE id_fornecedor = ?',
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao buscar fornecedor' });
      }

      if (results.length === 0) {
        return res.status(404).json({ erro: 'Fornecedor não encontrado' });
      }

      res.json(results[0]);
    }
  );
});

// Atualiza fornecedor
app.put('/fornecedores/:id', (req, res) => {
  const { id } = req.params;
  const { nome, cnpj, email, telefone, endereco, cidade, uf } = req.body;

  connection.query(
    'UPDATE fornecedores SET nome = ?, cnpj = ?, email = ?, telefone = ?, endereco = ?, cidade = ?, uf = ? WHERE id_fornecedor = ?',
    [nome, cnpj, email, telefone, endereco, cidade, uf, id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao atualizar fornecedor' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ erro: 'Fornecedor não encontrado' });
      }

      res.json({ mensagem: 'Fornecedor atualizado com sucesso' });
    }
  );
});

// Exclui fornecedor
app.delete('/fornecedores/:id', (req, res) => {
  const { id } = req.params;

  connection.query(
    'DELETE FROM fornecedores WHERE id_fornecedor = ?',
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao excluir fornecedor' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ erro: 'Fornecedor não encontrado' });
      }

      res.json({ mensagem: 'Fornecedor excluído com sucesso' });
    }
  );
});

// ==============================
// ENDPOINTS DE PRODUTOS
// ==============================

// Cadastra produto
app.post('/produtos', (req, res) => {
  const {
    nome,
    categoria,
    marca,
    modelo,
    descricao,
    preco,
    quantidade,
    fornecedor_id
  } = req.body;

  connection.query(
    'INSERT INTO produtos (nome, categoria, marca, modelo, descricao, preco, quantidade, fornecedor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [nome, categoria, marca, modelo, descricao, preco, quantidade, fornecedor_id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar produto' });
      }

      res.json({
        mensagem: 'Produto cadastrado com sucesso',
        id: results.insertId
      });
    }
  );
});

// Busca produtos
app.get('/produtos', (req, res) => {
  connection.query('SELECT * FROM produtos', (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar produtos' });
    }

    res.json(results);
  });
});

// Busca produto por ID
app.get('/produtos/:id', (req, res) => {
  const { id } = req.params;

  connection.query(
    'SELECT * FROM produtos WHERE id = ?',
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao buscar produto' });
      }

      if (results.length === 0) {
        return res.status(404).json({ erro: 'Produto não encontrado' });
      }

      res.json(results[0]);
    }
  );
});

// Atualiza produto
app.put('/produtos/:id', (req, res) => {
  const { id } = req.params;
  const {
    nome,
    categoria,
    marca,
    modelo,
    descricao,
    preco,
    quantidade,
    fornecedor_id
  } = req.body;

  connection.query(
    'UPDATE produtos SET nome = ?, categoria = ?, marca = ?, modelo = ?, descricao = ?, preco = ?, quantidade = ?, fornecedor_id = ? WHERE id = ?',
    [nome, categoria, marca, modelo, descricao, preco, quantidade, fornecedor_id, id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao atualizar produto' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ erro: 'Produto não encontrado' });
      }

      res.json({ mensagem: 'Produto atualizado com sucesso' });
    }
  );
});

// Exclui produto
app.delete('/produtos/:id', (req, res) => {
  const { id } = req.params;

  connection.query(
    'DELETE FROM produtos WHERE id = ?',
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao excluir produto' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ erro: 'Produto não encontrado' });
      }

      res.json({ mensagem: 'Produto excluído com sucesso' });
    }
  );
});

// Inicia o servidor
app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}/`);
});
