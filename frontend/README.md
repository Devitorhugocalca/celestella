# 🌌 Celestella - Gamified RPG Hub

> **Projeto de Conclusão de Curso - Pós-Graduação em Desenvolvimento Full Stack**
> Desenvolvido por [Vitor Hugo Calça](https://github.com/devitorhugocalca)

O **Celestella** não é apenas uma aplicação web Full Stack; é um experimento sobre como as interações sociais na internet podem ser mais engajadoras. A plataforma resolve o problema da passividade nas redes tradicionais, injetando mecânicas de RPG (*Role-Playing Game*), minigames Arcade e um mercado virtual diretamente no feed de rolagem.

---

## 🛸 A Visão e a Estética (Lore)

O Celestella nasceu da vontade de unir desenvolvimento web robusto com a atmosfera imersiva da ficção científica clássica. Inspirado pelos anéis de Saturno, interfaces de terminais antigos e pela estética *noir* de caçadores de recompensa espaciais cruzando a galáxia em naves ágeis, o projeto foge intencionalmente do design "limpo e corporativo" das redes atuais. 

Aqui, os usuários não são apenas perfis; são *Agentes* com Codinomes, atributos dinâmicos (Força, Inteligência, Agilidade) e inventários reais. A rede é escura, iluminada a neon, projetada para quem vive e respira tecnologia e cultura geek.

---

## ✨ Arsenal de Funcionalidades

* **Onboarding Imersivo (Terminal):** Autenticação baseada em Codinomes. Coleta mínima de dados reais para garantir a imersão e a privacidade do jogador.
* **Feed Assíncrono (WebSockets):** Sincronização de transmissões, curtidas e comentários em tempo real, sem a necessidade de recarregar a interface.
* **Contratos de Caçada (Bounty System):** Agentes podem colocar recompensas em "Fragas" (moeda virtual) na cabeça de outros usuários diretamente no feed, iniciando duelos PvP.
* **Optimistic UI:** Resposta visual no milissegundo seguinte ao clique. Ações como compras no Mercado Negro ou resgate de missões acontecem instantaneamente na tela, mascarando totalmente a latência da rede.
* **Compressão Nativa de Mídia:** Algoritmo construído em *Vanilla JavaScript* que intercepta, processa e reduz o peso de imagens enviadas pelos usuários em até 90% direto no navegador cliente.
* **Economia & Forja 2.0:** Sistema completo de *crafting*, onde materiais extraídos em minigames são usados para aprimorar equipamentos que afetam o poder do jogador.
* **Hologame Arcade:** Minigames integrados (como o *Data Crash* e o *Space Run*) que afetam o saldo da economia global do usuário.

---

## 🛠️ Arquitetura e Engenharia

O projeto foi arquitetado sob o modelo **Client-Server**, com foco estrito em separação de responsabilidades e prevenção de *Race Conditions* na economia virtual.

### 💻 Front-end (Interface e Reatividade)
A fundação visual e responsiva (*Mobile First*) foi prototipada no ecossistema WordPress/Elementor, enquanto **100% da lógica de negócios do cliente** foi escrita em **Vanilla JavaScript**. Os scripts foram modularizados para isolar requisições assíncronas do gerenciamento de estado do DOM.
* HTML5 / CSS3 (Custom Properties para Theming)
* Vanilla JavaScript (ES6+)
* Socket.io Client

### ⚙️ Back-end (Regras de Negócio)
Servidor desenvolvido para suportar alta concorrência de acessos e garantir que ações matemáticas complexas (como cálculo de dano, XP e forja) ocorram em ambiente seguro.
* **Node.js** com **Express.js** (API RESTful)
* **Socket.io** (Comunicação bidirecional contínua)
* Criptografia JWT (JSON Web Tokens)

### 🗄️ Persistência de Dados
* **MongoDB** (NoSQL) - A natureza documental do MongoDB foi escolhida propositalmente para suportar arrays variáveis de insígnias, inventários dinâmicos e árvores de atributos sem a rigidez de tabelas relacionais.

---

## 🚀 Como Lançar a Aplicação (Localhost)

Para engenheiros e avaliadores que desejam rodar o Celestella em ambiente de desenvolvimento:

**1. Clone os arquivos da nave:**
```bash
git clone [https://github.com/devitorhugocalca/celestella.git](https://github.com/devitorhugocalca/celestella.git)
cd celestella# 🌌 Celestella - Gamified RPG Hub

> **Projeto de Conclusão de Curso - Pós-Graduação em Desenvolvimento Full Stack**
> Desenvolvido por [Vitor Hugo Calça](https://github.com/devitorhugocalca)

O **Celestella** não é apenas uma aplicação web Full Stack; é um experimento sobre como as interações sociais na internet podem ser mais engajadoras. A plataforma resolve o problema da passividade nas redes tradicionais, injetando mecânicas de RPG (*Role-Playing Game*), minigames Arcade e um mercado virtual diretamente no feed de rolagem.

---

## 🛸 A Visão e a Estética (Lore)

O Celestella nasceu da vontade de unir desenvolvimento web robusto com a atmosfera imersiva da ficção científica clássica. Inspirado pelos anéis de Saturno, interfaces de terminais antigos e pela estética *noir* de caçadores de recompensa espaciais cruzando a galáxia em naves ágeis, o projeto foge intencionalmente do design "limpo e corporativo" das redes atuais. 

Aqui, os usuários não são apenas perfis; são *Agentes* com Codinomes, atributos dinâmicos (Força, Inteligência, Agilidade) e inventários reais. A rede é escura, iluminada a neon, projetada para quem vive e respira tecnologia e cultura geek.

---

## ✨ Arsenal de Funcionalidades

* **Onboarding Imersivo (Terminal):** Autenticação baseada em Codinomes. Coleta mínima de dados reais para garantir a imersão e a privacidade do jogador.
* **Feed Assíncrono (WebSockets):** Sincronização de transmissões, curtidas e comentários em tempo real, sem a necessidade de recarregar a interface.
* **Contratos de Caçada (Bounty System):** Agentes podem colocar recompensas em "Fragas" (moeda virtual) na cabeça de outros usuários diretamente no feed, iniciando duelos PvP.
* **Optimistic UI:** Resposta visual no milissegundo seguinte ao clique. Ações como compras no Mercado Negro ou resgate de missões acontecem instantaneamente na tela, mascarando totalmente a latência da rede.
* **Compressão Nativa de Mídia:** Algoritmo construído em *Vanilla JavaScript* que intercepta, processa e reduz o peso de imagens enviadas pelos usuários em até 90% direto no navegador cliente.
* **Economia & Forja 2.0:** Sistema completo de *crafting*, onde materiais extraídos em minigames são usados para aprimorar equipamentos que afetam o poder do jogador.
* **Hologame Arcade:** Minigames integrados (como o *Data Crash* e o *Space Run*) que afetam o saldo da economia global do usuário.

---

## 🛠️ Arquitetura e Engenharia

O projeto foi arquitetado sob o modelo **Client-Server**, com foco estrito em separação de responsabilidades e prevenção de *Race Conditions* na economia virtual.

### 💻 Front-end (Interface e Reatividade)
A fundação visual e responsiva (*Mobile First*) foi prototipada no ecossistema WordPress/Elementor, enquanto **100% da lógica de negócios do cliente** foi escrita em **Vanilla JavaScript**. Os scripts foram modularizados para isolar requisições assíncronas do gerenciamento de estado do DOM.
* HTML5 / CSS3 (Custom Properties para Theming)
* Vanilla JavaScript (ES6+)
* Socket.io Client

### ⚙️ Back-end (Regras de Negócio)
Servidor desenvolvido para suportar alta concorrência de acessos e garantir que ações matemáticas complexas (como cálculo de dano, XP e forja) ocorram em ambiente seguro.
* **Node.js** com **Express.js** (API RESTful)
* **Socket.io** (Comunicação bidirecional contínua)
* Criptografia JWT (JSON Web Tokens)

### 🗄️ Persistência de Dados
* **MongoDB** (NoSQL) - A natureza documental do MongoDB foi escolhida propositalmente para suportar arrays variáveis de insígnias, inventários dinâmicos e árvores de atributos sem a rigidez de tabelas relacionais.

---

## 🚀 Como Lançar a Aplicação (Localhost)

Para engenheiros e avaliadores que desejam rodar o Celestella em ambiente de desenvolvimento:

**1. Clone os arquivos da nave:**

git clone https://github.com/devitorhugocalca/celestella.git
cd celestella

**2. Instale os suprimentos do Servidor:**

cd backend
npm install

**3. Configure as Credenciais do Sistema:**
Crie um arquivo `.env` na raiz da pasta `backend` com as chaves de acesso:

PORT=3000
MONGO_URI=sua_string_de_conexao_mongodb
JWT_SECRET=sua_chave_secreta_jwt

**4. Inicie o Motor de Dobra:**

npm start

**5. Acesse o Terminal:**
No front-end, basta localizar o arquivo `js/api-core.js` e apontar a variável `API_URL` para o seu `localhost`. Em seguida, abra o arquivo `index.html` em qualquer navegador.


