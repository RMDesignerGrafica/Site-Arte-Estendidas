// SCRIPT: filtros, favoritos, carrinho, slider e pedidos
// Botões de coleção do topo. O grupo precisa ser igual ao data-grupo das artes no HTML.
var colecoes = [
  { grupo: "30anos", nome: "30 Anos" },
  { grupo: "reinadodelta", nome: "Reinado Delta" },
  { grupo: "heroisexcelsos", nome: "Heróis Excelsos" },
  { grupo: "caosascendente", nome: "Caos Ascendente" },
  { grupo: "Equilíbrio perfeito", nome: "Equilíbrio perfeito" },
  { grupo: "capasmasterset", nome: "Capas Master Set" },
  { grupo: "variadas", nome: "Variadas" }
];

// As artes ficam escritas no HTML (dentro do <main>). Aqui o site só lê o que está lá.
var produtos = [];

function lerProdutos() {
  var cartas = document.querySelectorAll("#grade .carta");
  var usados = [];
  for (var i = 0; i < cartas.length; i++) {
    var c = cartas[i];
    var id = Number(c.getAttribute("data-id"));
    // se o data-id estiver faltando ou repetido, usa um número próprio para esta carta
    if (!id || usados.indexOf(id) !== -1) {
      id = 1000 + i;
    }
    usados.push(id);
    produtos.push({
      id: id,
      grupo: c.getAttribute("data-grupo"),
      nome: c.querySelector("h3").textContent,
      colecao: c.querySelector(".colecao").textContent,
      imagem: c.querySelector("img").getAttribute("src"),
      elemento: c
    });
  }
}

function idDaCarta(botao) {
  var carta = botao.closest(".carta");
  for (var i = 0; i < produtos.length; i++) {
    if (produtos[i].elemento === carta) {
      return produtos[i].id;
    }
  }
}

function favoritarCarta(botao) {
  favoritar(idDaCarta(botao));
}

function adicionarCarta(botao) {
  mudarQuantidade(idDaCarta(botao), 1);
}

var favoritos = carregar("favoritos", []); // lista de ids
var carrinho = carregar("carrinho", {});   // id: quantidade
var painelAberto = "";
var filtro = ""; // vazio mostra todas

function carregar(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) || padrao;
  } catch (erro) {
    return padrao;
  }
}

function salvar() {
  try {
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  } catch (erro) {}
}

function dinheiro(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

function totalItens() {
  var total = 0;
  for (var id in carrinho) {
    total = total + carrinho[id];
  }
  return total;
}

// 5 artes ou mais: todas saem por 9
function precoUnitario(quantidade) {
  if (quantidade >= 5) {
    return 9;
  }
  return 10;
}

function favoritar(id) {
  var posicao = favoritos.indexOf(id);
  if (posicao === -1) {
    favoritos.push(id);
  } else {
    favoritos.splice(posicao, 1);
  }
  atualizar();
}

function mudarQuantidade(id, valor) {
  carrinho[id] = (carrinho[id] || 0) + valor;
  if (carrinho[id] <= 0) {
    delete carrinho[id];
  }
  atualizar();
}

// clicar de novo no mesmo botão volta a mostrar todas
function filtrar(grupo) {
  if (filtro === grupo) {
    filtro = "";
  } else {
    filtro = grupo;
  }
  atualizar();
}

function mostrarTodas() {
  filtro = "";
  fecharPainel();
  rolarParaArtes();
}

function rolarParaArtes(grupo) {
  var alvo = grupo ? document.querySelector('#grade .carta[data-grupo="' + grupo + '"]') : document.getElementById("grade");
  if (!alvo) {
    alvo = document.getElementById("grade");
  }
  alvo.scrollIntoView({ block: "start" });
}

function abrirPainel(nome) {
  painelAberto = nome;
  atualizar();
}

function fecharPainel() {
  abrirPainel("");
}

function mostrarGrade() {
  var temAlguma = false;
  for (var i = 0; i < produtos.length; i++) {
    var p = produtos[i];
    if (filtro === "" || p.grupo === filtro) {
      p.elemento.style.display = "";
      temAlguma = true;
    } else {
      p.elemento.style.display = "none";
    }
    var coracao = p.elemento.querySelector(".coracao");
    if (favoritos.indexOf(p.id) !== -1) {
      coracao.className = "coracao ativo";
    } else {
      coracao.className = "coracao";
    }
  }
  document.getElementById("vazio").hidden = temAlguma;

  var botoes = document.querySelectorAll(".filtros button");
  for (var j = 0; j < botoes.length; j++) {
    botoes[j].className = botoes[j].id === "f-" + filtro ? "ativo" : "";
  }
}

function criarFiltros() {
  var html = "";
  for (var i = 0; i < colecoes.length; i++) {
    var c = colecoes[i];
    html += '<button id="f-' + c.grupo + '" onclick="filtrar(\'' + c.grupo + '\')">' + c.nome + '</button>';
  }
  document.getElementById("filtros").innerHTML = html;
}

function escolherColecao(grupo) {
  filtro = grupo;
  fecharPainel();
  rolarParaArtes(grupo);
}

// o desconto de R$ 9,00 conta só as artes (os Michi’s e Proxys não entram na contagem)
function quantidadeArtes() {
  var total = 0;
  for (var i = 0; i < produtos.length; i++) {
    if (carrinho[produtos[i].id]) {
      total = total + carrinho[produtos[i].id];
    }
  }
  return total;
}

function valorAcessorios() {
  var total = 0;
  for (var i = 0; i < acessorios.length; i++) {
    if (carrinho[acessorios[i].id]) {
      total = total + carrinho[acessorios[i].id] * acessorios[i].preco;
    }
  }
  return total;
}

function calcularPedido() {
  var artes = quantidadeArtes();
  var preco = precoUnitario(artes);
  var valor = artes * 10 + valorAcessorios();
  var desconto = artes * 10 - artes * preco;
  return { artes: artes, preco: preco, valor: valor, desconto: desconto, total: valor - desconto };
}

function textoId(id) {
  if (typeof id === "number") {
    return id;
  }
  return "'" + id + "'";
}

function vezes(quantidade) {
  if (quantidade > 1) {
    return " x" + quantidade;
  }
  return "";
}

function linhaProduto(p, tipo) {
  var idTxt = textoId(p.id);
  var detalhe = p.detalhe || p.colecao;
  var imagemHtml = p.imagem
    ? '<img src="' + p.imagem + '" alt="" onerror="this.style.visibility=\'hidden\'">'
    : '<div class="item-imagem-placeholder" aria-hidden="true"></div>';
  var html = '<div class="item">' +
    imagemHtml +
    '<div class="info"><strong>' + p.nome + '</strong><small>' + detalhe + '</small>';
  if (tipo === "carrinho") {
    html += '<div class="qtd"><button onclick="mudarQuantidade(' + idTxt + ', -1)">−</button>' +
      '<b>' + carrinho[p.id] + '</b>' +
      '<button onclick="mudarQuantidade(' + idTxt + ', 1)">+</button></div>';
  } else {
    html += '<div class="qtd"><button onclick="mudarQuantidade(' + idTxt + ', 1)">🛒 Adicionar</button></div>';
  }
  html += '</div>';
  if (tipo === "carrinho") {
    var valorLinha = carrinho[p.id] * p.preco;
    if (p.elemento) {
      valorLinha = carrinho[p.id] * precoUnitario(quantidadeArtes());
    }
    html += '<span class="preco-item">' + dinheiro(valorLinha) + '</span>';
  } else {
    html += '<button class="remover" onclick="favoritar(' + idTxt + ')" aria-label="Remover">✕</button>';
  }
  return html + '</div>';
}

function finalizar() {
  var pedido = calcularPedido();
  var texto = "Novo Pedido\n";
  for (var i = 0; i < produtos.length; i++) {
    if (carrinho[produtos[i].id]) {
      texto += produtos[i].nome + vezes(carrinho[produtos[i].id]) + "\n";
    }
  }
  for (var j = 0; j < acessorios.length; j++) {
    if (carrinho[acessorios[j].id]) {
      texto += acessorios[j].nome + " - " + acessorios[j].detalhe + vezes(carrinho[acessorios[j].id]) + "\n";
    }
  }
  texto += "\nValor: " + dinheiro(pedido.valor) +
    "\nDesconto: " + dinheiro(pedido.desconto) +
    "\nValor Total: " + dinheiro(pedido.total);
  window.open("https://wa.me/5585996669678?text=" + encodeURIComponent(texto), "_blank");
}

function mostrarPainel() {
  var painel = document.getElementById("painel");
  painel.hidden = painelAberto === "";
  var titulo = "";
  var html = "";

  if (painelAberto === "menu") {
    titulo = "Menu";
    html = '<p class="rotulo">Coleções</p>' +
      '<button class="menu-item" onclick="mostrarTodas()">✦ Todas as artes</button>';
    for (var c = 0; c < colecoes.length; c++) {
      html += '<button class="menu-item" onclick="escolherColecao(\'' + colecoes[c].grupo + '\')">' + colecoes[c].nome + '</button>';
    }
    html += '<p class="rotulo">Sua conta</p>' +
      '<button class="menu-item" onclick="abrirPainel(\'favoritos\')">♥ Favoritos (' + favoritos.length + ')</button>' +
      '<button class="menu-item" onclick="abrirPainel(\'carrinho\')">🛒 Carrinho (' + totalItens() + ')</button>';
  }

  if (painelAberto === "favoritos") {
    titulo = "♥ Favoritos";
    for (var i = 0; i < produtos.length; i++) {
      if (favoritos.indexOf(produtos[i].id) !== -1) {
        html += linhaProduto(produtos[i], "favoritos");
      }
    }
    html = html || '<p class="vazio-painel">Toque no ♥ de uma arte para guardar aqui.</p>';
  }

  if (painelAberto === "carrinho") {
    titulo = "🛒 Carrinho";
    if (totalItens() === 0) {
      html = '<p class="vazio-painel">Seu carrinho está vazio.</p>';
    } else {
      for (var j = 0; j < produtos.length; j++) {
        if (carrinho[produtos[j].id]) {
          html += linhaProduto(produtos[j], "carrinho");
        }
      }
      for (var k = 0; k < acessorios.length; k++) {
        if (carrinho[acessorios[k].id]) {
          html += linhaProduto(acessorios[k], "carrinho");
        }
      }
      var pedido = calcularPedido();
      var largura = Math.min(pedido.artes / 5 * 100, 100);
      var aviso = "Faltam " + (5 - pedido.artes) + " artes para cada arte sair por R$ 9,00";
      if (pedido.artes >= 5) {
        aviso = "🎉 Desconto aplicado: R$ 9,00 cada arte";
      }
      var sinal = "";
      if (pedido.desconto > 0) {
        sinal = "- ";
      }
      html += '<div class="barra"><div style="width:' + largura + '%"></div></div>' +
        '<p class="aviso">' + aviso + '</p>' +
        '<div class="resumo">' +
        '<div><span>Valor</span><span>' + dinheiro(pedido.valor) + '</span></div>' +
        '<div class="economia"><span>Desconto</span><span>' + sinal + dinheiro(pedido.desconto) + '</span></div>' +
        '<div class="total"><span>Valor Total</span><span>' + dinheiro(pedido.total) + '</span></div></div>' +
        '<button class="finalizar" onclick="finalizar()">Finalizar pedido no WhatsApp</button>';
    }
  }

  document.getElementById("tituloPainel").textContent = titulo;
  document.getElementById("conteudo").innerHTML = html;
}

function atualizar() {
  salvar();
  mostrarGrade();
  mostrarPainel();
  document.getElementById("totalFav").textContent = favoritos.length;
  document.getElementById("totalCar").textContent = totalItens();
}

// Michi’s e Proxys: troque os valores (preco) quando quiser. O id não pode repetir.
var acessorios = [
  { id: "m1", nome: "Michi Tam. 10x14", detalhe: "2 slots paisagem", preco: 3, imagem: "" },
  { id: "m2", nome: "Michi 2 slots cortados", detalhe: "Tam. 6,4x17,6", preco: 3, imagem: "" },
  { id: "m3", nome: "Michi 1 slot 64x88", detalhe: "Tam. carta", preco: 1.50, imagem: "" },
  { id: "p1", nome: "Proxy", detalhe: "Tam. 64x88", preco: 4, imagem: "" }
];

function mostrarFichario() {
  var html = "";
  for (var i = 0; i < acessorios.length; i++) {
    var a = acessorios[i];
    var imagemHtml = a.imagem
      ? '<img src="' + a.imagem + '" alt="' + a.nome + '">'
      : '<span class="foto-sem-imagem">Imagem não disponível</span>';
    html += '<div class="acessorio">' +
      '<div class="foto">' + imagemHtml + '<div class="umbreon"></div></div>' +
      '<h3>' + a.nome + '</h3>' +
      '<p class="colecao">' + a.detalhe + '</p>' +
      '<p class="valor">' + dinheiro(a.preco) + '</p>' +
      '<button class="comprar" onclick="mudarQuantidade(\'' + a.id + '\', 1)">Adicionar</button>' +
      '</div>';
  }
  document.getElementById("fichario").innerHTML = html;
}

// slider: troca sozinho a cada 5 segundos
var slideAtual = 0;
var totalSlides = 3;

function mostrarSlide(numero) {
  slideAtual = (numero + totalSlides) % totalSlides;
  document.getElementById("slides").style.transform = "translateX(-" + (slideAtual * 100) + "%)";
  var pontos = document.querySelectorAll(".pontos button");
  for (var i = 0; i < pontos.length; i++) {
    pontos[i].className = i === slideAtual ? "ativo" : "";
  }
}

setInterval(function () {
  mostrarSlide(slideAtual + 1);
}, 5000);

var emailJsConfig = {
  serviceId: "service_y6tkwdo",
  templateId: "template_gkr6e16",
  publicKey: "AcAhSiEQh96L9n67c"
};

async function enviarPedido(event) {
  event.preventDefault();
  var formulario = document.getElementById("pedidoForm");
  var aviso = document.getElementById("msgPedido");
  var botao = formulario.querySelector('button[type="submit"]');

  if (!formulario.reportValidity()) {
    return;
  }

  if (!window.emailjs || !emailJsConfig.serviceId || !emailJsConfig.templateId || !emailJsConfig.publicKey) {
    aviso.textContent = "O envio por email ainda não foi configurado. O administrador precisa completar a configuração do EmailJS.";
    return;
  }

  botao.disabled = true;
  aviso.textContent = "Enviando seu pedido...";
  try {
    await window.emailjs.sendForm(
      emailJsConfig.serviceId,
      emailJsConfig.templateId,
      formulario,
      { publicKey: emailJsConfig.publicKey }
    );
    aviso.textContent = "Pedido enviado! Obrigado.";
    formulario.reset();
  } catch (erro) {
    console.error("Falha ao enviar pedido pelo EmailJS:", erro);
    aviso.textContent = "Não foi possível enviar seu pedido agora. Tente novamente mais tarde.";
  } finally {
    botao.disabled = false;
  }
}

var molduraAmpliada = null;

function abrirImagemAmpliada(imagem, moldura) {
  var lightbox = document.getElementById("clienteLightbox");
  var imagemAmpliada = document.getElementById("clienteLightboxImagem");
  imagemAmpliada.src = imagem.src;
  imagemAmpliada.alt = imagem.alt;
  molduraAmpliada = moldura || null;
  lightbox.showModal();
}

function abrirImagemCliente(botao) {
  abrirImagemAmpliada(botao.querySelector("img"));
}

function alternarArteCarta(moldura) {
  var arteEstendida = moldura.querySelector(".extra");
  if (arteEstendida && !moldura.classList.contains("virada")) {
    moldura.classList.add("virada");
    return;
  }
  abrirImagemAmpliada(arteEstendida || moldura.querySelector("img:not(.extra)"), moldura);
}

var lightboxClientes = document.getElementById("clienteLightbox");
lightboxClientes.addEventListener("click", function (event) {
  if (event.target === lightboxClientes || event.target.id === "clienteLightboxImagem") {
    lightboxClientes.close();
  }
});
lightboxClientes.addEventListener("close", function () {
  if (molduraAmpliada) {
    molduraAmpliada.classList.remove("virada");
    molduraAmpliada = null;
  }
  document.getElementById("clienteLightboxImagem").removeAttribute("src");
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && lightboxClientes.open) {
    lightboxClientes.close();
  }
});

lerProdutos();
criarFiltros();
mostrarFichario();
atualizar();
mostrarSlide(0);
  
