// importação do model
const usuarioModel = require("../models/usuarioModel.js")

// importar pacotes
// para criptrograffia
const bcrypt = require('bcrypt')
// para lidar com cookies
const jwt = require('jsonwebtoken')

module.exports = {
    //FUNÇÕES DE LOGIN
    login: async (req,res) =>{
        try{
            // Pega as infomações das caixinhas da view, de acordo com o name delas
            const { email, senha } = req.body
            
            // Executa a função de busca no model
            const usuario = await usuarioModel.buscarPorEmail(email)
            // Se não existir, mensagem de erro
            if (!usuario) return res.status(404).render('erro', { mensagem: "Credenciais inválidas"})

            // compara a senha que o usuário digitou, com a senha do usuario retornado no banco
            const senhaValida = await bcrypt.compare(senha, usuario.senha)
            // Se senhas não coincidirem, mensagem de erro
            if (!senhaValida) return res.status(404).render('erro', { mensagem: "Credenciais inválidas"})

            // Gera o token de acesso, contendo o perfil 
            const token = jwt.sign(
                {id: usuario.id, perfil: usuario.perfil, nome: usuario.nome},
                process.env.JWT_SECRET,
                {expiresIn: '2h'}       
            )

            // Guardar o token nos cookies do navegador
            res.cookie('token', token, { httpOnly: true })

            // Redirecionamento de acordo com o perfil
            if(usuario.perfil === "administrador") return res.redirect("/usuarios")
            if(usuario.perfil === "ofertante") return res.redirect("/produtos/meus-produtos")
            if(usuario.perfil === "interessado") return res.redirect("/produtos/vitrine")
        }
        catch(erro){
            res.status(500).render('erro', { mensagem: "Erro interno no servidor"})
        }
    },

    logout: (req,res) =>{
        //Limpa o token dos cookies
        res.clearCookie('token')
        // Volta pra tela de login
        res.redirect("/login")
    },

    // CRUD
    // CRIAR USUÁRIOS
    renderizarCadastro: (req, res) => {
        res.render('usuarios/cadastrar')
    },

    cadastrar: async (req, res) => {
        try{
        // Objeto com as informações preenchidas nos inputs
        const { nome, email, senha, telefone, perfil } = req.body

        // Não deixa o usuario cadastrar um adm
        if(perfil == 'administrador'){
            return res.status(403).render('erro', {mensagem: "Você não possui acesso"})
        }

        // Multer salva a imagem na pasta, e a variavel guarda o nome dela caso o usuario tenha anexado uma imagem
        const fotoDaPessoa = req.file ? `uploads/usuarios/${req.file.filename}` : null

        // Criptrografa a senha do usario
        const senhaHash = await bcrypt.hash(senha, 10)

        // Chama o model passando as informações já corrigidas
        await usuarioModel.criarUsuario(nome, email, senhaHash, telefone, fotoDaPessoa, perfil)

        // Variavel pra guardar onde tem de redirecionar o usuario
        let redirecionadoPara = '/login'
        // Verificar se já tem alguem logado, analisando se há algum token salvo
        if(req.cookies && req.cookies.token){
            try{
                // Lê o token, e se o usuario atual for um adm, redireciona para tela geral dos adm
                const decodificado = jwt.verify(req.cookies.token, process.env.JWT_SECRET)

                if(decodificado.perfil === 'administrador'){
                    redirecionadoPara = '/usuarios'
                }
            }
            catch(erro){
                // Segue o jogo indo pra login mesmo
            }
        }
        // Ao fim, redirecioa o usuario pra onde ele tem que ir, /login ou /usuarios
        res.redirect(redirecionadoPara)
        }
        catch(erro){
            console.error(erro)
            res.status(500).render('erro', {mensagem: "Erro ao cadastrar usuario"})
        }
    },
    // READ - LISTAR USUARIOS
    listar: async(req, res) => {
        try{
            // Se deu certo, mostrar a pagina de usuario
            const usuarios = await usuarioModel.listarUsuarios()
            // Renderiza a tela de usuarios, passando o objeto com lista completa
            res.render('usuarios/listar2', { usuarios})
        }
        catch(erro){
            // se deu erro, mostra a tela de erro padrão pra pessoa
            res.status(500).render('erro', {mensagem: "Erro ao listar usuarios"})
        }
    },

    // DELETE - DELETAR UM USUÁRIO COM BASE NO ID
    deletar : async(req, res) => {
        try{
            //  Pega o id do usuário, vindo d url da requisição
            const idVindoDaUrl = req.params.id

            //  Chama a função model, passando id coletado
            await usuarioModel.deletarUsuario(idVindoDaUrl)

            // Redirecionar o usuário
            res.redirect("/usuarios")
        }
        catch(erro){
            // se deu erro, mostra a tela de erro padrão pra pessoa
            res.status(500).render('erro', {mensagem: "Erro ao deletar usuário"})
        }
    }
}