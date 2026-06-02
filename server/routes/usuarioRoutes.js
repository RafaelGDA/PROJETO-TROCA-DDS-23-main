// importação do módulo express
const express = require("express");
const router = express.Router();

// Importar o controller do usuario
const usuarioController = require("../controllers/usuarioController.js")

// Importar o multer
const upload = require("../config/multer.js")

// Importar o middleware de autenticação
const { verificarAutenticacao, somenteAdmin} = require("../middlewares/authMiddleware.js")

// Declaração das rotas do usuário
// ROTAS PÚBLICAS
// Envia os dados de login
router.post("/login", usuarioController.login)

// Rota de saida
router.get("/logout", usuarioController.logout)

// Rota de cadatro de usuario
// O multer, salva a imagem primeiro, através do upload.sigle, depois chama o controller
router.post('/cadastrar', upload.single('foto'), usuarioController.cadastrar)

// ROTAS PRIVADAS

// Daqui pra baixo, só executa se tiver acesso para tal
router.use(verificarAutenticacao)
router.use(somenteAdmin)

// CRUD
// READ - LISTAR USUARIOS
// Obtém a lista de usuários
router.get("/", usuarioController.listar);

// CREATE - CRIAR USUARIO
//Retornar a página de cadastro
router.get("/cadastro", usuarioController.renderizarCadastro);

// DELETE - DELETA UM USUÁRIO
router.post("/deletar/:id", usuarioController.deletar)
 
module.exports = router