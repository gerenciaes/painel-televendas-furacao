# Painel de Vendas — Furacão ES

Painel público de consulta, sem tela de login. A Gerência ES prepara e publica a base consolidada.

## Endereços
- Painel: https://gerenciaes.github.io/painel-televendas-furacao/
- Importador da Gerência: https://gerenciaes.github.io/painel-televendas-furacao/importador.html

## Atualizar a base (somente pela Gerência)
1. Abra o Importador da Gerência no endereço acima.
2. Informe o mês/período e selecione a planilha Excel ou CSV consolidada.
3. A planilha deve conter uma linha por vendedor e, obrigatoriamente, as colunas **Vendedor** (código), **Meta** e **Realizado**. São aceitos também campos opcionais: Dias Úteis, Dias Trabalhados, Carteira/Clientes Ativos, Positivados, Contatos Ativos, Contatos Inativos, Reativados e Nome.
4. Clique em **Gerar arquivo data.json**. O navegador baixará o arquivo.
5. No GitHub, abra o repositório, selecione `data.json`, clique no lápis (Edit) ou use Add file → Upload files, substitua pelo arquivo recém-gerado e confirme em **Commit changes**.
6. Aguarde a publicação do GitHub Pages e atualize o painel.

Códigos de vendedores reconhecidos: 1183, 2613, 2638, 2721, 2987 e 2999.

## Segurança e privacidade
- O painel e o arquivo `data.json` são públicos: qualquer pessoa com acesso à internet pode consultar os dados publicados.
- O importador apenas gera um arquivo no computador; não possui credenciais para gravar no GitHub ou no Supabase.
- Somente quem tem acesso à conta/repositório GitHub pode substituir a base que aparece no painel.
- Não há login de vendedor nem autenticação do Supabase no painel público.
- Não inserir senhas, chaves administrativas ou dados pessoais desnecessários na planilha.

## Observações
- A primeira publicação foi preparada sem dados comerciais. O painel mostrará os indicadores após a Gerência publicar a primeira planilha.
- A coluna T de contato não é utilizada.
