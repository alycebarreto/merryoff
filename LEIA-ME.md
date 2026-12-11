# Merry OFF Christmas 2026

Abra **Merry-OFF-Christmas-2026.html** com Chrome ou Edge. O HTML inclui o jogo completo e funciona offline. Clique em **Entrar na central**, crie a senha da organização e sorteie as missões. Use os códigos individuais e **Trocar perfil** quando o grupo estiver jogando no mesmo computador. Abra sempre a mesma cópia do arquivo no mesmo perfil do navegador para retomar os dados.

Os nove retratos do elenco ficam na pasta `portraits/`, com o código de cada participante como nome do arquivo. O HTML offline já traz os retratos incorporados. Eles aparecem na entrada, nas identidades e nas bolas da árvore depois das revelações.

## Jogar em celulares na mesma rede

Com o Node.js 22 instalado, abra **JOGAR-EM-REDE.cmd** e mantenha a janela aberta. Entre pelo endereço do PC e passe o endereço de rede que aparece no terminal, junto do código individual de cada pessoa. Todos devem estar no mesmo Wi-Fi. O modo em rede cria uma festa separada do arquivo offline e guarda os dados em `dados/festival.json`. Para jogar só pelo computador com servidor, execute `node server.mjs` na pasta e acesse http://127.0.0.1:8788.

Na organização, registre as lembranças e as frases, copie os convites e libere recados e previsões. Cada participante envia a identidade secreta e a pista da bola antes da apresentação.

No telão, abra **Modo apresentação**, clique em **Tela cheia** e use as setas esquerda e direita. A organização revela as respostas, marca missões cumpridas e pode registrar acertos em voz alta. O placar soma 100 pontos por missão cumprida, 30 por descobrir o agente ou a bola e 20 por acertar a mentira ou a autoria da frase.

O **Quem Mandou Isso?** traz 27 frases do OFF. Depois de começar a apresentação, escolha um slide com esse nome, espere os palpites e clique em **Revelar resposta** para mostrar a autoria. Em seguida, marque quem acertou em voz alta e clique em **Guardar acertos**. Os palpites corretos do app já contam no placar. A organização também pode adicionar frases em **Organização** durante a preparação.

No **OFF Awards**, o grupo pode votar em 28 categorias durante a preparação. No modo apresentação, abra o slide da categoria e clique em **Revelar resposta** para mostrar o resultado.

Quem entra com convite começa em **Antes do dia 22**. Clique em **Iniciar questionário** para passar pela bola, votação, identidade, correio e previsão, nessa ordem. O correio pede um recado para cada uma das outras pessoas, e o último passo pede uma previsão para 2027. **Minha missão** abre dia 22 à meia-noite em Fortaleza, após a organização sortear as missões.

Em **Organização**, confira os envios e libere cada recado ou todos de uma vez. Cada pessoa vê apenas os recados liberados para ela. O botão **Voltar à preparação** reabre os formulários durante a apresentação e preserva os resultados já anunciados. Depois do telão, clique em **Encerrar e abrir revisão** para liberar os resultados para os convidados.

## Docker e código

Com o Docker Desktop aberto, execute `docker compose up -d --build` nesta pasta e acesse http://127.0.0.1:8788. O Compose usa um volume próprio para os dados. Se alterar o código do jogo, rode `node build.mjs` para recompor o HTML.

## Hospedar na Vercel

Vincule esta pasta ao projeto da Vercel, conecte uma instância Upstash Redis e adicione `MERRY_OFF_SETUP_PIN` ao ambiente de produção. O valor é a senha que a organização digita na primeira ativação. A integração precisa fornecer `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` (ou `KV_REST_API_URL` e `KV_REST_API_TOKEN`).

Execute `vercel deploy --prod` na pasta. O build gera o site em `dist/` e a rota `/api` guarda a partida no Redis. A versão publicada começa com uma partida própria. Abra o endereço da Vercel, ative a organização e distribua os códigos individuais aos participantes.
