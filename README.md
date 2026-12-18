# SGI – Procedimentos e Formulários

Sistema web para controle de informação documentada (ABNT NBR ISO 9001:2015, requisito 7.5): cadastro de **procedimentos** e **formulários** no modelo da empresa, fluxo de **aprovação**, cadastro de **funcionários** e **matriz de acesso** por nível.

Funciona inteiro no navegador e pode ser **instalado como aplicativo** (PWA) em Windows, Linux, Android, iPhone e iPad.

## Funcionalidades

- **Procedimentos** no layout padrão: cabeçalho com logo, Número/Rev./Data/Folha, Documentos Relacionados, Aplicação, Registros, Sugestor, E.P.I., Aprovação, Objetivo e Descrição com seções numeradas automaticamente.
- **Fluxo de aprovação**: Em elaboração → Enviar para aprovação → o aprovador designado aprova ou devolve com o motivo. Um procedimento vigente só pode ser alterado por **Nova revisão**, que fica registrada no histórico.
- **Formulários** vinculados a um procedimento. O código do formulário aparece automaticamente em “Registros” do procedimento. Já vem com a **PTE-APR (PTO-ST-09-IMP-01)** em branco.
- **Funcionários**, com login, senha e nível de acesso.
- **Matriz de acesso** com três níveis:
  - **Administrador**: acesso total; altera a matriz de Master e Usuário.
  - **Master**: altera somente a matriz de Usuário.
  - **Usuário**: o que a matriz liberar.
- **Impressão / PDF** em A4 com cabeçalho repetido e “Folha X de Y”, funcionando offline; tabelas nunca são divididas entre páginas (só as maiores que uma página inteira) e o histórico de revisões fica sempre na parte de baixo da última folha.
- **Infográfico**: botão nas ações de cada procedimento para anexar, ver, baixar ou trocar uma imagem-resumo (reduzida automaticamente para caber no banco).
- **Interface**: menu lateral retrátil, tema claro/escuro, tela cheia, botão de instalar, backup e restauração em JSON.

## Como usar

**Online / instalável:** abra https://eguilherme88-wq.github.io/sgi-procedimentos-formularios/ e clique em **Instalar app**. O botão some depois que o app é instalado.

- **Windows / Linux:** Chrome ou Edge → ícone de instalar na barra de endereço.
- **Android:** Chrome → menu ⋮ → *Instalar app*.
- **iPhone / iPad:** Safari → *Compartilhar* → *Adicionar à Tela de Início*.

**Local:** baixe o `index.html` e abra no navegador. Nesse modo o sistema funciona normalmente, mas não pode ser instalado como app.

No primeiro acesso o sistema pede para criar o usuário **Administrador**.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | O sistema completo (HTML + CSS + JS; inclui o Paged.js para a impressão) |
| `manifest.webmanifest` | Dados do aplicativo instalável |
| `sw.js` | Service worker: instalação e uso offline |
| `nuvem.js` | Modo nuvem (Firebase) das empresas |
| `essencis/` | Endereço da Essencis |
| `firestore.rules` | Regras de segurança do banco |
| `icon-*.png`, `apple-touch-icon.png` | Ícones |

## Importante

- **Dados locais:** cada navegador/dispositivo guarda a sua própria base (procedimentos, formulários, funcionários e senhas). Use *Backup e dados → Exportar/Importar* para levar os dados a outro dispositivo, e faça backups com frequência.
- **Segurança:** as senhas são gravadas com SHA-256 + salt, e a matriz controla o que cada nível vê e faz na tela. Como não há servidor, quem tiver acesso ao dispositivo e conhecimento técnico consegue ler os dados locais. Para uma base única compartilhada e controle de acesso rigoroso, é preciso uma versão com servidor e banco de dados.

## Empresas (dados na nuvem — Firebase)

| Endereço | Empresa | Dados |
|---|---|---|
| `/sgi-procedimentos-formularios/` | — (versão de **testes**) | só no navegador (modo local) |
| `/sgi-procedimentos-formularios/essencis/` | Catarinense Engenharia Ambiental (Essencis) | Firebase `partner-sgi-essencis` (conta essencisjoinville@gmail.com) |

Pelo endereço da empresa, todos os computadores e celulares usam **a mesma base** (Firestore, em São Paulo) e as alterações aparecem para todos em tempo real.

- **Primeiro acesso:** cria o usuário Administrador (só funciona enquanto o banco está vazio).
- **Login:** o mesmo usuário e senha cadastrados em *Funcionários*; as senhas ficam no Firebase Authentication.
- **Esqueceu a senha:** o administrador (ou quem tiver a permissão “Gerenciar login/senha”) define uma nova senha no cadastro do funcionário.
- **Levar dados da versão de testes:** na versão de testes, *Backup e dados → Exportar*; na versão da empresa, *Importar*. Funcionários vindos do backup entram sem acesso — defina login e senha de cada um.
- **Regras de segurança:** `firestore.rules` (publicadas no console do Firebase).
- Arquivos: `nuvem.js` (modo nuvem) e a pasta `essencis/` (página que carrega o sistema principal e manifesto do app instalável próprio).

Para uma nova empresa: criar o projeto (Firestore + Authentication por e-mail/senha + domínio `eguilherme88-wq.github.io` autorizado), publicar `firestore.rules`, adicionar a entrada em `EMPRESAS` (início do script do `index.html`) e copiar a pasta `essencis/` com o novo nome.

## Direitos autorais

© 2026 **Partner Sistemas Modulares**. Todos os direitos reservados.
Uso, cópia, modificação ou distribuição somente com autorização por escrito. Veja [LICENSE](LICENSE).

### Componentes de terceiros

- [Paged.js](https://pagedjs.org) v0.4.3, licença MIT, incorporado ao `index.html` para paginar a impressão.
