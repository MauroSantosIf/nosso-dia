# Nosso Dia — álbum ilustrado

Site estático de Mauro para Viviane, compatível com GitHub Pages.

## Rodar localmente

Abra `index.html` diretamente ou sirva a pasta com um servidor estático. Para testar os estados da data sem alterar a configuração publicada:

- `index.html?preview=before` simula o período anterior a 25/12/2026.
- `index.html?preview=after` simula a data liberada.

Os modos de simulação funcionam em endereços locais, IPv4 privado e `file:`. O GitHub Pages ignora esses parâmetros.

## Mídia

As associações de mídia estão em `media.js`. As 14 fotos do casal ficam em `assets/fotos/`. A contagem regressiva usa `assets/IMG_1271-new.jpg`.

| Cena | Fotos |
|---|---|
| Abertura e capítulo 01 | 34 |
| Nossa amizade | 07 no centro do coração, com miniaturas de 09, 31, 10 e 02 |
| Cupcake | Ilustração da padaria |
| Primeiro beijo | 22 |
| Nosso Natal | 31 |
| Nossos momentos felizes | 05 |
| Apostando as vidas | 18 + peças de dominó |
| Nossas brincadeiras | 16, 36, 40 e `assets/videos/brincadeiras-casal.mp4` |
| Minha melhor amiga | 25 |
| Seu coração | 24 |
| Nina | 9 fotos identificadas e confirmadas; `ninaEnabled` permite desativar |
| Nossos sonhos | 02, 10 |
| Declaração | 09 |
| Coração final | As 14 fotos selecionadas |

As fotos são lembranças e retratos, sem afirmar que foram tiradas no evento narrado. Cada foto aceita `position` para seu enquadramento. A capa, as molduras ovais, os varais e o coração final usam recortes decorativos. As galerias das brincadeiras e da Nina mantêm as imagens integrais. O vídeo tem controles e começa ao tocar no player.

Ao acertar a senha, o site começa a carregar e tocar “Te Vivo”, de Luan Santana. A faixa está em `assets/audio/te-vivo.mp3` e o caminho fica em `script.js`, na configuração `audioSrc`. A música continua durante a leitura. O botão “Te Vivo” permite pausar, retomar ou iniciar a reprodução caso o navegador exija um toque.

## Estrutura e revisão

- `script.js`: contador, senha, preview e fluxo de acesso existente.
- `media.js`: fotografias, legendas, enquadramento e habilitação da Nina.
- `assets/nina/`: nove fotografias confirmadas da Nina.
- `assets/videos/brincadeiras-casal.mp4`: vídeo do casal no capítulo “Nossas brincadeiras”; usa `preload="none"` para baixar sob demanda.
- `assets/videos/brincadeiras-casal-poster.jpg`: quadro do próprio vídeo usado como capa no player.
- `story-v3.js` monta as páginas, as galerias e o encerramento.
- `assets/album/` contém os cenários e os recortes transparentes. As ilustrações foram geradas para este álbum.
- `assets/scenes.js` monta as peças móveis. `assets/album.css` coordena os pássaros, os varais, as flores, as lanternas e o cadeado.
- `assets/book.js` controla a capa, os 12 capítulos e a carta. Use as setas, deslize para os lados ou toque em “Virar a página”. A rolagem vertical permite ler páginas compridas e ver a galeria inteira.
- `styles.css` cuida da entrada, da contagem e da senha. `story-v3.css` define a capa, os controles e a leitura em uma ou duas páginas.
- `assets/vendor/`: GSAP e ScrollTrigger 3.12.5, com os avisos de licença originais nos cabeçalhos.
- `assets/fonts/`: fontes locais e licenças OFL.

O movimento reduzido mostra o conteúdo diretamente; não há rolagem forçada nem pinning no celular. As cenas são reveladas ao entrar no campo de visão. As fotos carregam gradualmente e os vídeos ficam sem download antecipado.

## Testes de navegador

`tests/visual.cjs` usa Playwright e um servidor local temporário na porta 4175. `tests/mobile-media.cjs` cobre o comportamento mobile-first, o vídeo, as mídias, o movimento reduzido e os previews. Com Playwright instalado no ambiente de desenvolvimento, execute qualquer um com `node tests/<arquivo>.cjs`. Alternativamente, defina `PLAYWRIGHT_PATH` apontando para o pacote e `CHROME_PATH` para um Chromium existente. A validação visual usa Chromium com tamanhos de celular simulados; não substitui teste em iPhone ou Android físico. Não há dependência de Node na hospedagem.

O teste cobre 320, 375, 390, 430, 930 e 1440 px, retorno ao contador sem recarregar, senha errada/correta por Enter, carregamento das 23 fotos, vídeo das brincadeiras, capítulos, encerramento, replay, movimento reduzido, preview na LAN e preview ignorado no domínio publicado simulado. Capturas e resultados ficam em `test-results/` para revisão local. Os testes não publicam o site.

`node tests/album-motion.cjs` testa a sequência das animações e captura o álbum em 390 × 844 e 1440 × 1000. A opção `--record` salva em `test-results/album.webm` uma gravação local sem áudio, incluindo a digitação da data. Mantenha o arquivo privado. A reprodução da música é verificada diretamente no navegador.

## Prévia no celular pela rede local

Execute `node preview-server.cjs` na pasta do projeto e mantenha o terminal aberto. No celular conectado à mesma rede Wi-Fi, abra `http://<IPv4-do-computador>:4173` (o IPv4 aparece no comando `ipconfig`). Para encerrar a prévia, pressione `Ctrl+C` no terminal.

## Limitações

A senha é simbólica: em um site estático, o código publicado pode ser inspecionado. Ela não protege mídias ou informações pessoais.
