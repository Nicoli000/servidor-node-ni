
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'techparts_supabase'
});

connection.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err.stack);
        return;
    }

    console.log('Conectado ao MySQL com sucesso!');

    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS alunos(
            id INT AUTO_INCREMENT PRIMARY KEY,
            nome VARCHAR(255) NOT NULL
        )`;

    connection.query(createTableQuery, (err) => {
        if (err) console.error('Erro ao criar tabela alunos:', err.stack);
    });

    const createClienteQuery = `
        CREATE TABLE IF NOT EXISTS cliente(
            id_cliente BIGINT AUTO_INCREMENT PRIMARY KEY,
            nome VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            cpf VARCHAR(14) NOT NULL UNIQUE,
            telefone VARCHAR(15)
        )`;

    connection.query(createClienteQuery, (err) => {
        if (err) console.error('Erro ao criar tabela cliente:', err.stack);
    });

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
        if (err) console.error('Erro ao criar tabela endereco:', err.stack);
    });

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
            console.error('Erro ao criar tabela fornecedores:', err.stack);
            return;
        }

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
                console.error('Erro ao criar tabela produtos:', err.stack);
            }
        });
    });
});

app.get('/alunos', (req, res) => {
    connection.query('SELECT * FROM alunos', (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar alunos' });
        }

        res.json(results);
    });
});

app.post('/clientes', (req, res) => {
    const { nome, email, cpf, telefone } = req.body;

    connection.query(
        'INSERT INTO cliente (nome, email, cpf, telefone) VALUES (?, ?, ?, ?)',
        [nome, email, cpf, telefone],
        (err, results) => {
            if (err) {
                console.error('ERRO AO CADASTRAR CLIENTE:', err);
                return res.status(500).json({ erro: err.message });
            }

            res.json({
                mensagem: 'Cliente cadastrado com sucesso',
                id: results.insertId
            });
        }
    );
});

app.post('/enderecos', (req, res) => {
    const { logradouro, numero, cidade, estado, cep, id_cliente } = req.body;

    connection.query(
        'INSERT INTO endereco (logradouro, numero, cidade, estado, cep, id_cliente) VALUES (?, ?, ?, ?, ?, ?)',
        [logradouro, numero, cidade, estado, cep, id_cliente],
        (err, results) => {
            if (err) {
                console.error('ERRO AO CADASTRAR ENDEREÇO:', err);
                return res.status(500).json({ erro: err.message });
            }

            res.json({ mensagem: 'Endereço cadastrado com sucesso' });
        }
    );
});

app.get('/clientes', (req, res) => {
    connection.query('SELECT * FROM cliente', (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar clientes' });
        }

        res.json(results);
    });
});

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

app.get('/fornecedores', (req, res) => {
    connection.query('SELECT * FROM fornecedores', (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar fornecedores' });
        }

        res.json(results);
    });
});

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

app.get('/produtos', (req, res) => {
    connection.query(
        `SELECT produtos.*, fornecedores.nome AS fornecedor_nome
         FROM produtos
         LEFT JOIN fornecedores
         ON produtos.fornecedor_id = fornecedores.id_fornecedor`,
        (err, results) => {
            if (err) {
                return res.status(500).json({ erro: 'Erro ao buscar produtos' });
            }

            res.json(results);
        }
    );
});

app.get('/produtos/:id', (req, res) => {
    const { id } = req.params;

    connection.query(
        `SELECT produtos.*, fornecedores.nome AS fornecedor_nome
         FROM produtos
         LEFT JOIN fornecedores
         ON produtos.fornecedor_id = fornecedores.id_fornecedor
         WHERE produtos.id = ?`,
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

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}/`);
});

