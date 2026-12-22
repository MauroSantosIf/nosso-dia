# Projeto Nosso Dia — versão 3

Site estático de Mauro para Viviane, compatível com GitHub Pages.

## Rodar localmente

Abra `index.html` diretamente ou sirva a pasta com um servidor estático. Para testar os estados da data sem alterar a configuração publicada:

- `index.html?preview=before` simula o período anterior a 25/12/2026.
- `index.html?preview=after` simula a data liberada.

Os modos de simulação só funcionam em `localhost`, `127.0.0.1`, `::1` ou `file:`. Em GitHub Pages são automaticamente ignorados.

## Mídia

As associações de mídia estão em `media.js`. Os 14 WebP do ZIP estão em `assets/fotos/`; a capa aprovada continua usando `assets/IMG_1271-new.jpg`.

| Cena | Fotos |
|---|---|
| Abertura e capítulo 01 | 34 |
| Nossa amizade | 07 |
| Cupcake | Ilustração SVG, sem repetição de foto |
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

As fotos são lembranças e retratos, sem afirmar que foram tiradas no evento narrado. Cada foto aceita `position` para seu enquadramento. As cenas mostram a proporção integral; apenas o mosaico final usa miniaturas quadradas. Para os capítulos 06 e 11, `video` e `poster` aceitam caminhos relativos reais. Vídeos têm controles e não iniciam automaticamente.

O player de “Te Vivo” está preparado em `script.js`, mas permanece oculto porque não há um arquivo de áudio autorizado no projeto. Para ativá-lo, configure `audioSrc` com um arquivo obtido/licenciado pelo proprietário.

A reprodução é solicitada na interação de desbloqueio, com entrada de volume gradual. Se o navegador recusar, o botão permite tentar novamente. Nenhum áudio foi baixado.

## Estrutura e revisão

- `script.js`: contador, senha, preview e fluxo de acesso existente.
- `media.js`: fotografias, legendas, enquadramento e habilitação da Nina.
- `assets/nina/`: nove fotografias confirmadas da Nina.
- `assets/videos/brincadeiras-casal.mp4`: vídeo do casal no capítulo “Nossas brincadeiras”; usa `preload="none"` para baixar sob demanda.
- `assets/videos/brincadeiras-casal-poster.jpg`: quadro do próprio vídeo usado como capa no player.
- `story-v3.js`: composições, animações e encerramento.
- `assets/book.js` controla a capa, os 12 capítulos e a carta. Use as setas, deslize para os lados ou toque em “Virar a página”. A rolagem vertical permite ler páginas compridas e ver a galeria inteira.
- `story-v3.css`: complementos visuais à identidade existente.
- `assets/vendor/`: GSAP e ScrollTrigger 3.12.5, com os avisos de licença originais nos cabeçalhos.
- `assets/fonts/`: fontes locais e licenças OFL.

O movimento reduzido mostra o conteúdo diretamente; não há rolagem forçada nem pinning no celular. As cenas são reveladas ao entrar no campo de visão. As fotos carregam gradualmente e os vídeos ficam sem download antecipado.

## Testes de navegador

`tests/visual.cjs` usa Playwright e um servidor local temporário na porta 4175. `tests/mobile-media.cjs` cobre o comportamento mobile-first, o vídeo, as mídias, o movimento reduzido e os previews. Com Playwright instalado no ambiente de desenvolvimento, execute qualquer um com `node tests/<arquivo>.cjs`. Alternativamente, defina `PLAYWRIGHT_PATH` apontando para o pacote e `CHROME_PATH` para um Chromium existente. A validação visual usa Chromium com tamanhos de celular simulados; não substitui teste em iPhone ou Android físico. Não há dependência de Node na hospedagem.

O teste cobre 320, 375, 390, 430, 930 e 1440 px, retorno ao contador sem recarregar, senha errada/correta por Enter, carregamento das 23 fotos, vídeo das brincadeiras, capítulos, encerramento, replay, movimento reduzido, preview na LAN e preview ignorado no domínio publicado simulado. Capturas e resultados ficam em `test-results/` para revisão local. Os testes não publicam o site.

`?preview=before` e `?preview=after` funcionam em `localhost` e em IPv4 privado da rede local; o domínio publicado ignora esses parâmetros.

## Prévia no celular pela rede local

Execute `node preview-server.cjs` na pasta do projeto e mantenha o terminal aberto. No celular conectado à mesma rede Wi-Fi, abra `http://<IPv4-do-computador>:4173` (o IPv4 aparece no comando `ipconfig`). Para encerrar a prévia, pressione `Ctrl+C` no terminal.

## Limitações

A senha é simbólica: em um site estático, o código publicado pode ser inspecionado. Ela não protege mídias ou informações pessoais.
