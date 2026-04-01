const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const porta = 3000;

app.use(cors());

const pastaPortfolio = path.join(__dirname, '..', 'fotos', 'portfolio');
// Caminho onde o arquivo fotos.json vai ser salvo (na raiz do site, junto com o index.html)
const arquivoJson = path.join(__dirname, '..', 'fotos.json');

app.use('/portfolio', express.static(pastaPortfolio));

// Função que lê a pasta e salva a lista num arquivo fotos.json
function atualizarJsonFotos() {
    fs.readdir(pastaPortfolio, (err, arquivos) => {
        if (err) return console.error("Erro ao ler pasta do portfólio:", err);
        
        // Filtra só as imagens e tira a caradosite.png
        const imagens = arquivos.filter(arq => arq.match(/\.(jpeg|jpg|png|gif)$/i) && arq !== 'caradosite.png');
        
        // Escreve o arquivo fotos.json
        fs.writeFileSync(arquivoJson, JSON.stringify(imagens));
        console.log('🔄 Arquivo fotos.json atualizado com sucesso!');
    });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, pastaPortfolio);
    },
    filename: function (req, file, cb) {
        const extensao = path.extname(file.originalname);
        cb(null, Date.now().toString() + extensao);
    }
});

const upload = multer({ storage: storage });

app.post('/api/upload', upload.single('fotoObra'), (req, res) => {
    if (!req.file) return res.status(400).json({ erro: 'Nenhuma foto enviada.' });
    
    atualizarJsonFotos(); // Atualiza o JSON toda vez que sobe foto
    
    res.json({ mensagem: 'Upload realizado com sucesso!', caminhoImagem: `/portfolio/${req.file.filename}` });
});

app.get('/api/imagens', (req, res) => {
    fs.readdir(pastaPortfolio, (err, arquivos) => {
        if (err) return res.status(500).json({ erro: 'Não foi possível ler a pasta.' });
        res.json(arquivos);
    });
});

app.delete('/api/imagens/:nomeArquivo', (req, res) => {
    const nomeArquivo = req.params.nomeArquivo;
    const caminhoArquivo = path.join(pastaPortfolio, nomeArquivo);

    fs.unlink(caminhoArquivo, (err) => {
        if (err) return res.status(500).json({ erro: 'Erro ao deletar.' });
        
        atualizarJsonFotos(); // Atualiza o JSON toda vez que apaga foto
        res.json({ mensagem: 'Imagem deletada com sucesso!' });
    });
});

app.listen(porta, () => {
    console.log(`🚀 Servidor da Hermes rodando na porta http://localhost:${porta}`);
    atualizarJsonFotos(); // Gera o JSON logo que o servidor liga
});
