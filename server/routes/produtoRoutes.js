// Importação do modulo express
const express = require("express")
const router = express.Router();

// Rota de produtos genericos
router.get("/meus-produtos", (req, res) => { res.status(404).render('erro', { mensagem: "Essa pagina ainda não existe"})})

// Rota de saida
router.get("/vitrine", (req, res) => {res.status(404).render('erro', { mensagem: "Essa pagina ainda não existe"})})

module.exports = router