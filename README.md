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
- **Impressão / PDF** em A4 com cabeçalho repetido e “Folha X de Y”, funcionando offline.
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
| `icon-*.png`, `apple-touch-icon.png` | Ícones |

## Importante

- **Dados locais:** cada navegador/dispositivo guarda a sua própria base (procedimentos, formulários, funcionários e senhas). Use *Backup e dados → Exportar/Importar* para levar os dados a outro dispositivo, e faça backups com frequência.
- **Segurança:** as senhas são gravadas com SHA-256 + salt, e a matriz controla o que cada nível vê e faz na tela. Como não há servidor, quem tiver acesso ao dispositivo e conhecimento técnico consegue ler os dados locais. Para uma base única compartilhada e controle de acesso rigoroso, é preciso uma versão com servidor e banco de dados.

## Direitos autorais

© 2026 **Partner Sistemas Modulares**. Todos os direitos reservados.
Uso, cópia, modificação ou distribuição somente com autorização por escrito. Veja [LICENSE](LICENSE).

### Componentes de terceiros

- [Paged.js](https://pagedjs.org) v0.4.3, licença MIT, incorporado ao `index.html` para paginar a impressão.
