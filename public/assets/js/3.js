var app = angular.module("app", []);

app.config(function($httpProvider) {
    //Enable cross domain calls
    $httpProvider.defaults.useXDomain = true;
});


/* CONTROLLER FORMULARIO DE VENDAS */
app.controller( "controller",function($scope, $http){

  var depara = {
    de: ['codigo','nome','celular','telefone','email','valor','codigo_produto','status','emissao','qtde','bairro','endereco','numero','total','desconto','produto','preco_unitario','sabor','codigo_pedido','cpf',"displayProdutos",'cidade'],

    para: ['Cod','Nome','Celular','Telefone','Complemento','Valor','Cód. Produto','Status','Emissão','Qtd','Bairro','Endereço','Número','Valor Total','Desconto','Produto','Preço Unit','Sabor','Cód Pedido','Número',"Produto", "Cidade"]
  }

  function getDePara(de){

    if( depara.de.indexOf( de ) > -1 ){

      return depara.para[depara.de.indexOf( de )];
    }else{
      return de;
    }

  }

  function buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false){

      if( dados === undefined ){
        return;
      }

      var countVisible = 0;
      var columns = [];
      var newCol;

      $.each(dados[0],function( key, value ){

        var formatar = function(value) {return value; };
        var footer =  function(data){return undefined;};
        var formatarEstilo = function (row, index){
                              // Necessário retornar um objeto jSON
                              return {
                                css: { "font-weight": "bold" }
                              };
                            };
        var formatarCell = function cellStyle(value, row, index, field) {

                            if(field =="codigo" || field== "qtde" ){
                             var obj = {
                              classes: 'text-nowrap',
                              css: {"width": "10px", "padding-right": "1px", "margin-right": "1px"} };
                            }else{
                              var obj = {};
                            }
                            return obj;
                          };
        /*
         *  Carregar configuração para qualquer Coluna
        */

          newCol = {
                    field:  key,
                    title:  getDePara(key),
                    sortable: true,
                    formatter: formatar,
                    footerFormatter: footer,
                    footerStyle: formatarEstilo,
                    cellStyle: formatarCell,
                    visible: true,
                    checkbox: false,
                  };

        //if( key =="codigo" || key== "qtde" ) newCol['width'] = '10px';
        /*
         *  Verificar permissao para editar tabela
        */

        if( listEditar !== undefined  ){
          // Verificar se... o campo atual [key] NÃO está na lista então não permitir edição
          if( listEditar.indexOf( key ) > -1 ){

            newCol['editable'] = { type: 'text', mode: 'inline'};

          }
        }

        /*
         * Visibilidade e Check Box
         */
        // Se não houver uma lista Campos para Exibir, colocar como Visivel
        if( listShow === undefined  ){

          if(checkbox){
            // Add o checkbox na primeira coluna visivel
            if(countVisible === 0 ){  newCol.checkbox = true;  countVisible = 1;}
          }

        }else{

          // Verificar Visibilidade
          if( listShow.indexOf(key) == -1 ){

            // Se não está na lista então retirar visibilidade
            newCol.visible = false;

            if(checkbox){
              // Add o checkbox na primeira coluna visivel
              if(countVisible === 0 ){  newCol.checkbox = true;  countVisible = 1;}
            }

          }else{

            if(checkbox){
              // Add o checkbox na primeira coluna visivel
              if(countVisible === 0 ){  newCol.checkbox = true;  countVisible = 1;}
            }
          }

        }

        columns.push(newCol);

      });


    var configTable = {
        columns: columns,
        data: dados,
        formatNoMatches: function () {
                return 'Nenhuma Informação encontrada para o filtro selecionado';
                },
        search: true,
        pagination: true,
        queryParams: function queryParams() {
            return {
                type: 'owner',
                sort: 'updated',
                direction: 'desc',
                per_page: 100,
                page: 1
            };
        }
        ,clickToSelect : true
        ,detailView: details
        ,onExpandRow: function (index, row, $detail) {
            expandTable($detail);
          }
        ,showFooter: false
      };

    if(tableDetails){
      configTable.search = false;
      configTable.pagination = false;
    }

    $el.bootstrapTable(configTable);
    }


  function expandTable($detail) {

    // Retirar o campo check da visualização
    var arr = filtrarCheck(angular.copy($scope.arrPedido.itens), 'itens');
    var newarr = [];

    // Percorrendo Index dos Itens
      $.each(arr, function(index, value){
        // Para cada item pode ter um ou mais sabores
        // Porém como todos os sabores tem o mesmo codigo do produto, olhar apenas o 1º,
        // ou seja value
        if( value.codigo_produto == $detail.prevObject.prevObject[0].children[1].innerText ){
          newarr.push(value);
        }
      });
      //buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false)
      buildTable($detail.html('<table></table>').find('table'), newarr, undefined, undefined, false, false, tableDetails = true);
  }


  function clearTable( $el, idPrincipal, idTable){
    $el.bootstrapTable('removeAll');
    $("#" + idPrincipal + " #tableDataSource").html('<table id="' + idTable + '"></table>');
  }


/*
   * ##########################################
   *              FUNÇÕES DE SUPORTE
   * ##########################################
   */

  function createRequest(process, dados = 0)
{
  var dataRequest = {
        request: undefined,
        data: undefined
      };

  dataRequest.request = process;

  switch(process){
    case "get_produtos":
    case "get_sabores":
    case "get_clientes":
    case "get_pedidos":
    case "get_origem":
      dataRequest.data = 0;
      break;
    case "set_pedidos":
    case "update_pedidos":
    case "delete_pedidos":
    case "get_pedidos_imprimir":
    case "update_pedidos_imprimir":
    case "get_pesquisa_produto":
    case "get_produto_list":
    case "get_rotas_pesquisa":
    case "get_google_api":
      dataRequest.data = dados;
      break;
  }

  return dataRequest;
}

  function getData(obj){

    var requestJSON = "requestJSON="+ JSON.stringify(obj);
    var host = $('meta[name=ip-host]').attr("content");
    // Ira retornar o resultado das funcoes dentro de .then()
    $http({url: host+"Controller.php",
      method:'POST',
      withCredentials: true,
      data: requestJSON,
      headers:{'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8'} }
    ).then(function successCallback(response){
    // this callback will be called asynchronously
    // when the response is available

      if(obj.request === 'get_produtos'){
        carregarTabelaProdutos(response.data.response.valor);
      }else if(obj.request === 'get_sabores'){
        carregarTabelaSabores(response.data.response.valor);
      }else if(obj.request === 'get_clientes'){
        carregarTabelaClientes(response.data.response.valor);
      }else if(obj.request === 'get_pedidos'){
        carregarTabelaPedidos(response.data.response.valor);
      }else if(obj.request === 'get_pedidos_imprimir'){
        if($scope.isCupom ){  carregarImpressaoCupom(response.data.response.valor);
                      }else{  carregarImpressao(response.data.response.valor);}
      }else if(obj.request === 'get_pesquisa_produto'){
        carregarModalSabores(response.data.response.valor);
      }else if(obj.request === 'get_produto_list'){
        carregarPesquisaListProduto(response.data.response.valor);
      }else if(obj.request === 'get_origem'){
        $scope.cep_origem = response.data.response.valor;
      }else if(obj.request === 'get_rotas_pesquisa'){
        carregarRotasPesquisa(response.data.response.valor);
      }else if(obj.request === 'get_google_api'){
        carregarPesquisaGoogle(response.data.response.valor);
      }else if(obj.request === 'update_pedidos_imprimir'){
        //do nothing
      }else{
        // set, update e delete
        if(response.data.response.valor){
          alert('Atualizado com sucesso ! Recarregue a página');
        }else{
          alert('Falha ao atualizar. atualize a página e tente novamente!');
        }
        location.reload();
      }
    },
    function errorCallback(response) {
        // called asynchronously if an error occurs
        // or server returns response with an error status.

        } );

  }

  /*
   * ##########################################
   *    FUNÇÕES DE MANIPULAÇÃO DA BUILD TABLE
   * ##########################################
   */

  // Verificar Itens Selecionados na tabela

  function selecionados(divtable){

    var select = $("#"+divtable).bootstrapTable('getAllSelections');

    if( select.length === 0 ){return;}

    return select;
  }

  function getalltable(divtable){

    var dados = $("#"+divtable).bootstrapTable('getData');

    if( dados.length === 0 ){return;}

    return dados;

  }

  function action(processo){

      var idTable;

      idTable = "tablePedidos";

      switch(processo){
        case 'incluir':
            incluir();
          break;
        case 'excluir':
            excluir(idTable);
          break;
        case 'alterar':
            alterar(idTable);
          break;
        case 'novavenda':
          novavenda();
          update_valor_minimo();
          break;
        case 'novoproduto':
          novoproduto();
          break;
        case 'sabores':
          sabores();
          break;
        case 'carregarpedido':
          carregarpedido();
          break;
        case 'finalizar':
          finalizar();
          break;
        case 'cupom':
          $scope.isCupom = true;
        case 'imprimir':
          pedidos_status('Impresso');
          gerarImpressao();
          break;
      }

    }

  function pedidos_status(processo){

    var obj = $("#tablePedidos");
    var param;

    ///children[1] = tbody
    $.each( obj[0].children[1].children, function(index,objtr){

      // objtr.children[0] primeira td
      //objtr.children[0].children[0].checked = check box da tr
      if(objtr.children[0].children[0].checked){

        param = {
          index: index,//the row index.
          field: 'status',//the field name.
          value: processo,//the new field value.
        }
        obj.bootstrapTable('updateCell', param);

      }

    });

  }

  function gerarImpressao(){

    var select = selecionados('tablePedidos');

    if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

    getData(createRequest('update_pedidos_imprimir', select));
    getData(createRequest('get_pedidos_imprimir', select));

  }


  function clearnovopedido(){
    $("#frmnovopedido form input").each(function(index, obj){

      if(obj.type=='number'){
        $("#frmnovopedido form input#"+obj.id).val(0);
      }else if(obj.type=='text'){
        $("#frmnovopedido form input#"+obj.id).val('');
      }else if(obj.type=='checkbox'){
        $("#frmnovopedido form input#"+obj.id).prop("checked", false);
      }
    });

    $scope.totalproduto = 0;
    $scope.desconto = 0;
    $scope.valorfrete = 0;
  }
    function finalizar(){

      var objname;
      var data = {};
      $.each( $("#frmnovopedido form input"), function(index, obj){

        if( obj.value === "" ){
          objname = obj.id;
        }else{
          if(obj.id == 'frete'){
            data[obj.id] = $scope.valorfrete;
          }else{
            data[obj.id] = obj.value;
          }
        }

      });

      if(objname){
        alert("Campo " + getDePara(objname)+ " obrigatório!" );
        return;
      }

      if( $scope.arrPedido === undefined ||  $scope.arrPedido.itens === undefined || $scope.arrPedido.itens.length <= 0 ){
        alert("Adicionar ao mínimo um produto!");
        return;
      }

      data['tableItens'] = $scope.arrPedido;

      getData(createRequest('set_pedidos', data));

    }
    function carregarpedido(){

      // Carregar Todos os Sabores Selecionados
      var dados =getalltable('tableSabores');

      if(dados === undefined){
        alert("É necessário cadastrar Sabores para este produto!");
        return;
      }

      var select = dados.filter(function(elem, index, array){
          return elem.qtde > 0;
        });

      if(select.length === 0){
        alert("Adicionar Quantidade aos Sabores!");
        return;
      }

      var sabores = select;

      // Carregar Primeiro Produto Selecionado - Um produto por vez
      select = selecionados("tableProdutos");
      var produto = select[0];

      var prodvalor = produto.valor
      // Total do Produto versus a quantidade
      var qtde = sabores.reduce(function(prevVal, elem, index, array){

        //Somar Resultado
        prevVal += Number(elem.qtde);

        // Retorno do prevVal é indispensavel para o funcionamento
        return prevVal;

      },0);

      var soma = qtde * prodvalor;

      $scope.arrPedido.produtos.push(produto);
      $scope.arrPedido.itens.push(sabores);

      // Fazer o processo de voltar para a tela de pedidos
      $scope.voltar('sabores');
      $scope.voltar('produto');

      // Limpar Tabela Para Carregar os Novos Dados
      clearTable( $("#tableProdutosSelect"), 'tbprodutoselect', 'tableProdutosSelect');

      // Retirar a Coluna Check dos Campos
      var arr = filtrarCheck(angular.copy($scope.arrPedido.produtos));

      // Colocar Valor Total de Soma
      var valoratual = $("#frmnovopedido #total").val();

      $scope.totalproduto = Number(valoratual)+soma;

      //buildTable($el, dados, listEditar, listShow, checkbox = false, details = false)
      buildTable($("#tableProdutosSelect"), arr, undefined, undefined, false, details = true);
    }

    function filtrarCheck(arrObjets,nivel = 'produto'){
      var arr = [];

      if(nivel === 'produto'){

        $.each(arrObjets, function(key,obj){

          var internal = {};

          $.each(obj,function(key,value){
            if(key !=='check'){
              internal[key] = value;
            }
          });

          arr.push(internal);

        });

      }else{

        $.each(arrObjets, function(key,subarrs){

          $.each(subarrs, function(index,obj){
            var internal = {};

            $.each(obj,function(chave,value){
              if(chave !=='check'){
                internal[chave] = value;
              }
            });

            arr.push(internal);

          });

        });
      }


      return arr;

    }

    function novoproduto(){

      // Rodar a lista de produtos
      getData(createRequest('get_produtos'));

      // Ocultar Tela de Nova Venda e Exibir Tela de Novo Produto
      toggleVendaToProdutos();

    }

    function novavenda(){

      var select = selecionados("tableClientes");

      if ( select === undefined ){ alert("Nenhum cliente selecionado!"); return; }

      var cliente = select[0];

      // Limpar Tabela de Produtos Selecionados
      clearTable( $("#tableProdutosSelect"), "tbprodutoselect", "tableProdutosSelect");

      // Limpar Valor Total de Soma
      clearnovopedido();

      //Limpar dados históricos do scope
      $scope.arrPedido = {
        produtos: [],
        itens: []
      };

      // Ocultar Lista de Clientes e Exibir Tela de Nova Venda
      toggleVendaToClientes();

      $.each(cliente, function(key,value){

        $("#frmnovopedido form input#"+key).val(value);

      });

      // Já Inserir a Data de Emisão como dia atual

      $("#frmnovopedido form input#emissao").val(getDataHora());

      //Novo
      clearForm();
      $("#novopedido table tbody").keydown( movimentosCadastro );
    }

    function getDataHora(DateObject = undefined){
      var d=new Date();

      if(DateObject !== undefined){
        d= new Date(DateObject);
      }

      var dat=d.getDate();
      var mon=d.getMonth()+1;
      var year=d.getFullYear();

      if( dat.toString().length === 1 ){
        dat= '0' + dat.toString();
      }

      if( mon.toString().length === 1 ){
        mon = '0' + mon.toString();
      }

      var todayDate = year+"-"+mon+"-"+dat;

      return todayDate;
    }

    function incluir(){
      // Rodar a lista de produtos
      getData(createRequest('get_clientes'));

        toggleClientesToPedidos();

    }

    function toggleClientesToPedidos(){

        var displayPedido = $("div #tbpedidos").css("display");
        var displayCliente = $("div #tbclientes").css("display");

        // Ocultar Lista de Pedidos
        $("div #tbpedidos").css("display",displayCliente);
        $("div #frmaction").css("display",displayCliente);

        // Exibir Lista de Clientes para Selecionar
        $("div #tbclientes").css("display",displayPedido);
        $("div #frmactioncliente").css("display",displayPedido);
    }

    function toggleVendaToClientes(){

        var displayVenda = $("#frmnovopedido").css("display");
        var displayCliente = $("div #tbclientes").css("display");

        // Ocultar Lista de Pedidos
        $("div #frmnovopedido").css("display",displayCliente);

        // Exibir Lista de Clientes para Selecionar
        $("div #tbclientes").css("display",displayVenda);
        $("div #frmactioncliente").css("display",displayVenda);
    }

    function toggleVendaToProdutos(){

        var displayVenda = $("#frmnovopedido").css("display");
        var displayCliente = $("div #tbproduto").css("display");

        // Ocultar Lista de Pedidos
        $("div #frmnovopedido").css("display",displayCliente);

        // Exibir Lista de Clientes para Selecionar
        $("div #tbproduto").css("display",displayVenda);
        $("div #frmactionproduto").css("display",displayVenda);
    }

    function toggleProdutoToSabores(){

        var displaySabores = $("#sabores").css("display");
        var displayProduto = $("div #tbproduto").css("display");

        // Ocultar Lista de Pedidos
        $("#sabores").css("display",displayProduto);

        // Exibir Lista de Clientes para Selecionar
        $("div #tbproduto").css("display",displaySabores);
        $("div #frmactionproduto").css("display",displaySabores);
    }


    function excluir(idTable){
        // Buscando linhas selecinadas na tabela
        var select = selecionados(idTable);

        if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

        getData(createRequest('delete_pedidos', select));
    }

    function alterar(idTable){
        // Buscando linhas selecinadas na tabela
        var select = selecionados(idTable);

        if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

        //console.log(select);
        getData(createRequest('update_pedidos', select));
    }

    function update(){
        alert("Update Acontecendo");
        dialog.dialog( "close" );
    }

    // Carregar lista de Sabores de Acordo com o Produto selecionado
    function sabores(){

      // Limpar dados da Tabela para atualizar
      clearTable( $("#tableSabores"), "tbsabores", "tableSabores");

      // Buscando linhas selecinadas na tabela
      var select = selecionados("tableProdutos");

      if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

      // Carregar Codigo e Nome do Produto
      var codProduto = select[0].codigo;
      var nomeProduto = select[0].nome;

      /* Display do Codigo e Nome do Produto */
      $scope.select.codigo = codProduto;
      $scope.select.nome = nomeProduto;

      // Carregando base de sabores
      getData(createRequest('get_sabores'));

      // Rodar Visibilidade para os Sabores
      toggleProdutoToSabores();

    }

  /*
   * ##########################################
   *              FUNÇÕES De RETORNO DOS POSTS
   * ##########################################
   */
  function carregarTabelaProdutos(data){
      // Add novos
      var listEditar;
      var listShow = ["check","codigo","nome","valor"]  ;

      buildTable($("#tableProdutos"), data, listEditar, listShow, checkbox = true);

}

  function carregarTabelaSabores(data){
    // Carregando base de sabores

    // Filtrando por Produto
      var dataFilter = data.filter( function(elem, index, array){
        return elem.codigo_produto == $scope.select.codigo;
      });

      // Add Coluna de Quantidade
      $.each(dataFilter,function(index,obj){
        dataFilter[index]['qtde'] = 0;
      });

      // Add novos
      var listEditar = ["qtde"];
      var listShow = ["codigo","nome","status","qtde"];

      //buildTable($el, dados, listEditar, listShow, checkbox = false, details = false)
      buildTable($("#tableSabores"), dataFilter, listEditar, listShow, checkbox = false, details = false, tableDetails = true);
  }

    function carregarTabelaClientes(data){

    // Add novos
    var listEditar;
    var listShow = ["check","codigo","nome","celular","telefone",'cidade',"bairro","endereco","cpf", "email", 'cep'];

    //buildTable($el, dados, listEditar, listShow, checkbox = false, details = false)

    buildTable($("#tableClientes"), data, listEditar, listShow, true);
}

  function carregarTabelaPedidos(data){
      // Add novos
    var listEditar = ["valor","desconto","total"];
    var listShow = ["check","codigo","nome","emissao","valor","desconto","total","status"];

    buildTable($("#tablePedidos"), data, listEditar, listShow, true,false,true);
  }

  function carregarImpressaoCupom(data){
    // Ocultar divs para deixar apenas a folha de impressão
    $("#tbpedidos").css("display", 'none');
    $("#frmaction").css("display", 'none');
    $('header').css("display", 'none');
    $('#imprimir').css("display", 'none');

    $("#imprimir_cupom").css('display', 'block');
    $scope.isCupom = false;

    var createRowTable = function(el, row){
      var html = '<tr>';
      html +='<td>' + row.codigo + '</td>';
      html +='<td>' + row.displayProdutos + '</td>';
      html +='<td>' + row.qtde + '</td>';
      html +='<td>' + row.preco_unitario + '</td>';
      html +='<td>' + row.total + '</td>';
      html +='</tr>';
      console.log(html);
      console.log($(el+' #cp_tableImprimir tbody'));
      $(el+' #cp_tableImprimir tbody').append(html);
    };

    var createTable = function(el, dados){
      for(var k = 0, length3 = dados.length; k < length3; k++){
        console.log($(el));
        console.log( dados[k]);
        createRowTable(el, dados[k] );
      }
    };

    var pages = 1;
    var el;
    var htmlModelo = $("#imprimir_cupom #modelo").html();

    // Cada Objeto um pedido e uma nova pagina
    $.each(data,function(index, obj){

      if(pages > 1){

        $("#imprimir_cupom").append( "<div id='modelo"+pages+"'>" + htmlModelo + "</div>");
        el = "#imprimir_cupom #modelo"+pages;

      }else{
        el = "#imprimir_cupom #modelo";
      }

      // Cada Objeto um grupo de informações com objetos dentro (pedido, item, cliente)
      $.each(obj,function(nomegrupo, grupo){

        // Cada Objeto os valores do grupo de informações. Pedido sempre é um objeto mas itens pode ser mais de um
        $.each(grupo, function(indexItem, objitens){

          if(nomegrupo == 'pedido' ){

            $.each(objitens, function(nomeitem, item){

                if(nomeitem == "valor" || nomeitem == "desconto" || nomeitem == "total" ){
                  $(el + " #cp_"+nomegrupo+"_"+nomeitem).text("R$ "+ Number(item).toFixed(2) );
                }
            });
          }
        });

      });

      var dados_itens = [];

      $.each(obj.item, function(indexItens, objItens){
        var iguais = false;

        for(var ind =0, maxArrDados = dados_itens.length; ind<maxArrDados;ind++){
          if(dados_itens[ind].id_produto == objItens.id_produto){
            iguais = true;
            break;
          }
        }

        if(iguais){
          dados_itens[ind].qtde += objItens.qtde;
          dados_itens[ind].total += objItens.total;

          if(objItens.sabor !== undefined &&  String(objItens.sabor).length > 0 ){
            dados_itens[ind].displayProdutos += " ;"+objItens.sabor+"= "+objItens.qtde;
          }
        }else{
          var displaySabor;
          if(objItens.sabor !== undefined && String(objItens.sabor).length > 0){
            displaySabor = " "+objItens.sabor+"= "+objItens.qtde;
          }else{ displaySabor = "";}

          dados_itens.push({
            codigo: objItens.codigo_produto,
            displayProdutos: objItens.produto + displaySabor,
            preco_unitario: 'R$ '+ parseFloat(objItens.preco_unitario).toFixed(2),
            qtde: objItens.qtde,
            total: objItens.total,
            id_produto:  objItens.id_produto
          });
        }

      });

      for(var k = 0, length3 = dados_itens.length; k < length3; k++){
          dados_itens[k].total = 'R$ ' + parseFloat(dados_itens[k].total).toFixed(2);
      }

      var listEditar;
      var listShow = ["codigo","displayProdutos",'preco_unitario','qtde',"total"];
      console.log(dados_itens);
      //function buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false)
      //buildTable($(el+ " #cp_tableImprimir"), dados_itens,listEditar,listShow, false, false,  true);
      createTable(el, dados_itens);
      //Add contador para duplicar paginas
      pages++;

    });

    window.print();

  }


  function carregarImpressao(data){
    // Ocultar divs para deixar apenas a folha de impressão
    $("#tbpedidos").css("display", 'none');
    $("#frmaction").css("display", 'none');
    $('header').css("display", 'none');
    $('#imprimir_cupom').css("display", 'none');

    $("#imprimir").css('display', 'block');

    var pages = 1;
    var el;
    var htmlModelo = $("#imprimir #modelo").html();

    // Cada Objeto um pedido e uma nova pagina
    $.each(data,function(index, obj){

      if(pages > 1){

        $("#imprimir").append( "<div id='modelo"+pages+"'>" + htmlModelo + "</div>");
        el = "#imprimir #modelo"+pages;

      }else{
        el = "#imprimir #modelo";
      }

      // Cada Objeto um grupo de informações com objetos dentro (pedido, item, cliente)
      $.each(obj,function(nomegrupo, grupo){

        // Cada Objeto os valores do grupo de informações. Pedido sempre é um objeto mas itens pode ser mais de um
        $.each(grupo, function(indexItem, objitens){

          if(nomegrupo == 'pedido' || nomegrupo == 'cliente'){

            $.each(objitens, function(nomeitem, item){

                if(nomeitem === 'emissao'){
                  $(el + " #"+nomegrupo+"_"+nomeitem).text(getDataHora(item.date));
                }else if(nomeitem == "valor" || nomeitem == "desconto" || nomeitem == "total" || nomeitem == "frete"){
                  $(el + " #"+nomegrupo+"_"+nomeitem).text("R$ "+ Number(item).toFixed(2) );
                }else{
                  $(el + " #"+nomegrupo+"_"+nomeitem).text(item);
                }
            });
          }
        });

      });

      var dados_itens = [];

      $.each(obj.item, function(indexItens, objItens){
        var iguais = false;

        for(var ind =0, maxArrDados = dados_itens.length; ind<maxArrDados;ind++){
          if(dados_itens[ind].id_produto == objItens.id_produto){
            iguais = true;
            break;
          }
        }

        if(iguais){
          dados_itens[ind].qtde += objItens.qtde;
          dados_itens[ind].total += objItens.total;

          if(objItens.sabor !== undefined &&  String(objItens.sabor).length > 0 ){
            dados_itens[ind].displayProdutos += " ;"+objItens.sabor+"= "+objItens.qtde;
          }
        }else{
          var displaySabor;
          if(objItens.sabor !== undefined && String(objItens.sabor).length > 0){
            displaySabor = " "+objItens.sabor+"= "+objItens.qtde;
          }else{ displaySabor = "";}

          dados_itens.push({
            codigo: objItens.codigo_produto,
            displayProdutos: objItens.produto + displaySabor,
            preco_unitario: 'R$ '+ parseFloat(objItens.preco_unitario).toFixed(2),
            qtde: objItens.qtde,
            total: objItens.total,
            id_produto:  objItens.id_produto
          });
        }

      });

      for(var k = 0, length3 = dados_itens.length; k < length3; k++){
          dados_itens[k].total = 'R$ ' + parseFloat(dados_itens[k].total).toFixed(2);
      }

      var listEditar;
      var listShow = ["codigo","displayProdutos",'preco_unitario','qtde',"total"];

      //function buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false)
      buildTable($(el+ " #tableImprimir"), dados_itens,listEditar,listShow, false, false,  true);

      //Add contador para duplicar paginas
      pages++;
    });

    // OCultar caixas de pesquisa
    $("input.form-control").css('display','none');
    window.print();
  }




  /*
   * ##########################################
   *              FUNÇÕES DO SCOPE
   * ##########################################
   */

  $scope.action = action;
  $scope.voltar = function(event){

    switch(event){
      case 'cliente':
      toggleClientesToPedidos();
        break;

      case 'produto':
      toggleVendaToProdutos();
        break;

      case 'sabores':
        toggleProdutoToSabores();
        break;

      case 'pedido':
        toggleVendaToClientes();
        break;
    }
  };

  $scope.select = {
      codigo: undefined,
      nome: undefined
  };

  $scope.arrPedido = {
    produtos: [],
    itens: []
  };

  $scope.totalproduto = 0;
  $scope.desconto = 0;
  $scope.valorfrete = 0;
  $scope.isCupom = false;

  $scope.addfrete = function(){
      if($scope.frete){
        $scope.valorfrete = 3;
      }else{
        $scope.valorfrete = 0;
      }
  }

  $scope.load = function(){

    getData(createRequest('get_pedidos'));
    getData(createRequest('get_origem'));

  };

  $(document).ready(function(){

      // Carregar dados Default
      $scope.load();

      $("#ctrl_novopedido #novopedido #codigo").change( buscarProduto );
      $("#ctrl_novopedido #novopedido #codigo").keydown( buscarProdutoList );
      $("input:text").focus(function(){  this.select(); } )
      $("#frmnovopedido #bloco2 #desconto_percentual").change( carregarDescontoByPercentual );

    });

  function buscarProdutoList(){
    var objTypes = eventType(handlerEvent());
    //console.log(event);
    // Clear If Necessario

    if( objTypes.string || objTypes.number || objTypes.backspace || objTypes.delete ){
      if( $("#ctrl_novopedido #novopedido #produto").val().length > 1 ){
          $scope.objetoSetado = [];
          clearForm();
      }
    }

    if( objTypes.string ){
      getListProdutosByTexto( $(this).val() );
    }
  }

  function buscarProduto(event){

      var pesquisar = $(this).val() ;
      var isNumberOnly = function(value){ return !isNaN(value); };

      if( pesquisar.length < 1 ) return;

      if( isNumberOnly(pesquisar) ){
        getProdutos( pesquisar );
      }else{
        buscaCodigoProdutoByTexto(pesquisar);
      }
  }

  function getProdutos( id ){
    getData(createRequest('get_pesquisa_produto', {idProduto: id} ));
  }

  function setFocusModal(){
    $(".modal-body table tbody tr:eq(0)").children("td").eq(1).children("input").focus();
    $(".modal-body table tbody tr:eq(0)").children("td").eq(1).children("input").select();
  }

 function carregarModalSabores(data, request){
    var html = "";
    var count = 0;

    if(data.produto[0].length < 1 ) {
      alert("Nenhum produto encontrado para o Código informado");
      $("#novopedido input").each(function(i, elemento){ $(elemento).val("");  });
      return;
    }

    var preco = parseFloat(data.produto[0].valor);
    
    $("#novopedido #preco").val(preco);
    $("#novopedido #produto").val(data.produto[0].produto);
    $("#novopedido #desconto").val(0);
	
		data.sabores.sort(function(a, b) {
  var nameA = a.nome.toUpperCase(); // ignore upper and lowercase
  var nameB = b.nome.toUpperCase(); // ignore upper and lowercase
  if (nameA < nameB) {
    return -1;
  }
  if (nameA > nameB) {
    return 1;
  }

  // names must be equal
  return 0;
});
		
					
		
	
    
	// Carregar Sabores no modal
	
    $.each(data.sabores, function(index, obj){

      if(obj.length !== 0 ){
        count++;
        html += "<tr>";
        html += '<td id="'+ obj.codigo_produto+"_"+obj.codigo+'" >'+obj.nome+"</td>";
        html += '<td><input type="text" value="0"/></td>';
        html += "</tr>";
      }

    });

    if(count === 0){

     // alert("Nenhum sabor cadastrado para o código informado.");

      $("#novopedido #qtde").removeAttr("disabled");
      $("#novopedido #qtde").val(1);
      addTotal(1,preco);

    }else{

      $("#novopedido #qtde").attr("disabled","true");


      $(".modal-body table tbody").empty();
      $(".modal-body table tbody").append(html);
      $(".modal-body table tbody").keydown( movimentosModal );
      $("#myModal").modal("show");
      setTimeout(function(){ setFocusModal(); }, 1000);

    }
  }


  function carregarModalAlterar(sabores, index_lista_produtos){
    var html = "";

    // Carregar Sabores no modal
    $.each(sabores, function(index, obj){

      if(obj.length !== 0 ){
        html += '<tr data-index-sabores="'+index_lista_produtos+'">';
        html += '<td id="'+ obj.id_produto+"_"+obj.id_sabor+'" >'+obj.nome+"</td>";
        html += '<td><input type="text" value="'+obj.qtde+'"/></td>';
        html += "</tr>";
      }

    });

    $(".modal-body table tbody").empty();
    $(".modal-body table tbody").append(html);
    $(".modal-body table tbody").keydown( movimentosModal );
    $("#myModal").modal("show");
    setTimeout(function(){ setFocusModal(); }, 1000);
  }


  function clearForm(){
    $("#novopedido input").each(function(index, elemento){
      $(elemento).val(0);
    });

    $("#novopedido #codigo").focus();
  }

  $scope.objetoSetado = [];
  $scope.objetoEnvio = [];

  $scope.cadastrarSabores = function(){
    var arrSabores = [];
    var qtde_total = 0;

    $(".modal-body table tbody tr").each(function(i, elemento){

      var qtde = $(elemento).children("td:eq(1)").children("input").val();

      qtde = parseInt(qtde);
      qtde_total += qtde;

      var str_id = $(elemento).children("td")[0].id;
      var arr_ids = str_id.split("_");

      var index_lista_envio = $(elemento).attr("data-index-sabores");

      if( index_lista_envio ){

        $.each($scope.objetoEnvio[index_lista_envio], function(index,obj){

          if( arr_ids[0] == obj.id_produto && arr_ids[1] == obj.id_sabor){
            $scope.objetoEnvio[index_lista_envio][index].qtde = qtde;
          }

        });

        var preco = $('#listprodutos table tbody tr[data-index-sabores="'+index_lista_envio+'"] td[data-content="preco"]').text();
        preco = String(preco).replace(",",".");
        preco = parseFloat(preco);

        var total = (parseInt(qtde_total)*preco).toFixed(2);

        $('#listprodutos table tbody tr[data-index-sabores="'+index_lista_envio+'"] td[data-content="qtde"]').text(qtde_total);
        $('#listprodutos table tbody tr[data-index-sabores="'+index_lista_envio+'"] td[data-content="total"]').text(total);

        carregarTotais();

      }else{

        arrSabores.push(
          { id_produto: arr_ids[0],
            id_sabor: arr_ids[1],
            nome: $(elemento).children("td")[0].innerText,
            qtde: qtde
        });

        var valor = $("#novopedido #preco").val();
        valor = parseFloat(valor);

        $scope.objetoSetado = arrSabores;

        $("#novopedido #qtde").val(qtde_total);
        $("#novopedido #total").val(valor*qtde_total);

      }

    });

  };

  $scope.calcularTotal = function(){

    var desconto = $("#novopedido #desconto").val();
    var qtde = $("#novopedido #qtde").val();
    var preco = $("#novopedido #preco").val();

    addTotal(qtde,preco,desconto);

  };

  function addTotal(qtde,preco,desconto ){

    if (desconto === undefined) desconto=0;
    var total = 0;

    desconto = String(desconto).replace(",",".");
    desconto = parseFloat(desconto);

    qtde = String(qtde).replace(",",".");
    qtde = parseInt(qtde);

    preco = String(preco).replace(",",".");
    preco = parseFloat(preco);

    if( desconto > 0 && qtde > 0 && preco > 0){
      total  = ((qtde*preco)-desconto);
    }else if( qtde > 0 && preco > 0){
      total  = (qtde*preco);
    }

    if( total > 0 ){

      $("#novopedido #total").val(total.toFixed(2));
    }else{
      $("#novopedido #total").val(0);
    }
  }

  $scope.addProduto = function(){
    var total = parseFloat( $("#novopedido #total").val() );

    if( total > 0 ){
      console.log($scope.objetoSetado);
      var html = '<tr data-index-sabores="'+$scope.objetoEnvio.length+'"><td><input type="checkbox" /></td>';

      $("#novopedido table tbody tr input").each(function(index, elemento){

        var info = $(elemento).val();
        info = info.replace(",",".");

        html += '<td data-content="'+ elemento.id +'" > ' + info + ' </td>';

      });

      html += "</tr>";

      $("#listprodutos table tbody").prepend(html);

      $scope.objetoEnvio.push($scope.objetoSetado);
      $scope.objetoSetado = [];
      carregarTotais();
      clearForm();

    }else{

      $scope.objetoSetado = [];
     // alert("Valores incompletos.");
      return;
    }

  }

  $scope.alterarProduto = function(){

    var index_1 = getSelect()[0];
    var sabores = $scope.objetoEnvio[index_1];

    if(sabores.length){
      carregarModalAlterar(sabores, index_1);
    }else{
      alert("Nenhum sabor cadastrado para o código informado.");
    }
  }

  $scope.excluirProduto = function(){

    $.each(getSelect(),function(i, value){

      $scope.objetoEnvio[value] = [];
      $('#listprodutos table tbody tr[data-index-sabores="'+value+'"]').remove();

    });
    carregarTotais();
  }

  function getSelect(){
    var indexs = [];

    $("#listprodutos table tbody tr").each(function(i, elemento){

      if( $(elemento).children("td:eq(0)").children("input:eq(0)")[0].checked === true ){
        var index = parseInt( $(elemento).attr("data-index-sabores") );
        indexs.push(index);
      }
    });

    return indexs;
  }

  function getAllProdutos(){
    var arrProdutos = [];

    $("#listprodutos table tbody tr").each(function(i, elemento){

        var dados = {index: parseInt( $(elemento).attr("data-index-sabores") ) };

        $(elemento).children("td").each(function(i_td, elemento_td){

          var contentName = $(elemento_td).attr("data-content");

          if(contentName){
            dados[contentName] =  String($(elemento_td).text()).trim();
          }

        });

        arrProdutos.push(dados);

    });

    return arrProdutos;
  }

//  function carregarTotais(){

//    var total = 0;
//    var desconto = 0;

//    $("#listprodutos table tbody tr").each(function(i, elemento){

//      total += parseFloat( $(elemento).children('td[data-content="total"]').text() );
//      desconto += parseFloat( $(elemento).children('td[data-content="desconto"]').text() );

//    });

//    $scope.totalproduto = total;
//    $scope.totaldesconto = desconto;
//  }

  function carregarDescontoByPercentual(){

    var total = $("#frmnovopedido #bloco2 #total").val();
    var perDesconto = $("#frmnovopedido #bloco2 #desconto_percentual").val();
    var desconto = parseFloat((perDesconto/100)*total).toFixed(2);

    $("#frmnovopedido #bloco2 #desconto").val(desconto);
    $("#frmnovopedido #bloco2 #totalapagar").val(parseFloat( total - desconto ).toFixed(2));
    //carregarTotais();
  }

  function carregarTotais(){

    var total = 0;
    var desconto = 0;
    var perDesconto = 0;
    var p = function(value){ return parseFloat(value); };
    var calcTotal = function($preco, $qtde  ){ return p( p( $preco.text() ) * p( $qtde.text() ) ); };

    $("#listprodutos table tbody tr").each(function(i, elemento){

        total += calcTotal( $(elemento).children('td[data-content="preco"]'),  $(elemento).children('td[data-content="qtde"]') );
        desconto += parseFloat( $(elemento).children('td[data-content="desconto"]').text() );

    });

    total = parseFloat(total).toFixed(2);
    desconto  = parseFloat(desconto).toFixed(2);
    perDesconto = parseFloat((desconto/total)*100).toFixed(2);

    //alert("Total: "+total);
    $scope.totalproduto = total;
    $scope.totaldesconto = desconto;
    $("#frmnovopedido #bloco2 #total").val(total);
    $("#frmnovopedido #bloco2 #desconto").val(desconto);
    $("#frmnovopedido #bloco2 #totalapagar").val(parseFloat(total-desconto).toFixed(2));
    $("#frmnovopedido #bloco2 #desconto_percentual").val(perDesconto);
  }

  $scope.finalizarPedido = function(){

    var idValorVazio;
    var data = {};
    $.each( $("#frmnovopedido form input"), function(index, obj){

      if( obj.value === "" ){
        idValorVazio = obj.id;
      }else{
        if(obj.id == 'frete'){
          data[obj.id] = $scope.valorfrete;
        }else if(obj.id == 'cpf'){
          data['numero'] = obj.value;
        }else{
          data[obj.id] = obj.value;
        }
      }

    });

    if( idValorVazio ){
      alert("Campo " + getDePara(idValorVazio)+ " obrigatório!" );
      return;
    }

    if( $scope.objetoEnvio === undefined || $scope.objetoEnvio.length <= 0 ){
      alert("Adicionar ao mínimo um produto!");
      return;
    }

    data['produtos'] = getAllProdutos();
    data['tableItens'] = [];

    // Filtrando Produtos sem Itens
    var arrItens = $scope.objetoEnvio.filter( function(item, index, array){ return item.length > 0; });

    var findIndexRed = function(idProduto){
      var idRetorno;
      $.each(data['produtos'], function(index, obj){
        if( parseInt(obj.codigo) == parseInt(idProduto) ){
          idRetorno = obj.index;
        }
      });

      return idRetorno;
    };

    // Filtrando Itens com Qtde Zerada
    $.each(arrItens, function(indexArr, arr){
      data.tableItens.push([]);
      var counter = 0;
      $.each(arr,function(i, ObjItem){

        if(ObjItem.qtde > 0){
          ObjItem['index_ref'] = findIndexRed(ObjItem.id_produto);
          data.tableItens[(data.tableItens.length-1)][counter] = ObjItem;
          counter++;
        }
      });
    });

    if(data.produtos.length < 1 ){
      alert("Por favor, informe no mínimo um produto!" );
      return;
    }

    $.each(data.produtos, function(indexArr, objProdutos){
      data.produtos[indexArr]['temItens'] = procurarProduto(arrItens, objProdutos.codigo);
    });

    //console.log(data);
    getData(createRequest('set_pedidos', data));
    resetAll();

  }

  function procurarProduto(arrItens, codigo){
    var check = false;

    $.each(arrItens, function(indexArr, arr){
      $.each(arr,function(i, ObjItem){
        if(parseInt(ObjItem.id_produto) == parseInt(codigo) ){
          check = true;
        }
      });
    });

    return check;
  }

  function resetAll(){
    $scope.objetoSetado = [];
    $scope.objetoEnvio = [];
  }

  // Funcao Seta
	function movimentosModal() {

		 var objTypes = eventType(handlerEvent());
		 var inputTR = event.target.parentElement.parentElement;

		  if ( objTypes.down ) {
				  
		   var next = $(inputTR).next().children("td").eq(1).children("input");

		   if(next.length){
			  selectAllText( $(inputTR).next().children("td").eq(1).children("input") );
		   }else{
			 selectAllText( $( inputTR.parentElement ).children("tr").eq(0).children("td").eq(1).children("input") );
		   }

		 } else if ( objTypes.up ){

		   var prev = $(inputTR).prev().children("td").eq(1).children("input");
		   if(prev.length){
			   selectAllText( $(inputTR).prev().children("td").eq(1).children("input") );
		   }else{
			  selectAllText( $( inputTR.parentElement ).children("tr").last().children("td").eq(1).children("input") );
		   }

		 }else if ( objTypes.enter ) {
		   $scope.cadastrarSabores();
		   $("#myModal .close").click();
		   $("#novopedido #codigo").focus();
		   $("#novopedido #codigo").select();
		}

	}

  function selectAllText($elemento){
    $($elemento).focus();
    $($elemento).select();
    event.preventDefault();
  }

  function handlerEvent(){

    if (window.event) { var keynum = event.keyCode; } /* IE */
     else if (event.which) { var keynum = event.which; } /* Netscape/Firefox/Opera */
    return keynum;
  }

  function eventType(keynum){
    //https://odesenvolvedor.andafter.org/publicacoes/tabela-de-key-codes-para-javascript_1464.html
    var objType = {
      backspace: (keynum == 8),
      tab: (keynum == 9),
      enter: (keynum == 13),
      shift: (keynum == 16),
      ctrl: (keynum == 17),
      alt: (keynum == 18),
      break: (keynum == 19),
      capslock: (keynum == 20),
      escape: (keynum == 27),
      pageup: (keynum == 33),
      pagedown: (keynum == 34),
      end: (keynum == 35),
      home: (keynum == 36),
      left: (keynum == 37),
      up: (keynum == 38),
      right: (keynum == 39),
      down: (keynum == 40),
      insert: (keynum == 45),
      delete: (keynum == 46),
      windows: (keynum == 91),
      controles: ( (keynum >= 8 && keynum <= 46 ) || keynum == 91 ),
      next: (keynum == 39 || keynum == 40 ), //Direita e Para Baixo
      prev: (keynum == 37 || keynum == 38 ), //Esquerda e Para Cima
      number: ( (keynum >= 48 && keynum <= 57) || (keynum >= 96 && keynum <= 105) ),
      string: ( (keynum >= 65 && keynum <= 90) || (keynum >= 186 && keynum <= 222) )

    };

    return objType;
  }

  function movimentosCadastro() {

      var objTypes = eventType(handlerEvent());

      if ( objTypes.next ) {

        var next = $(event.path[1]).nextAll();

        if(next.length){
            var focusNoSet = true;
           for(var k =0, maxTamanho = next.length; k<maxTamanho; k++){
             if( !$(next[k]).children("input").prop("disabled") ){

               if( $(next[k]).children("div").children("button").length === 0 ){

                 selectAllText($(next[k]).children("input"));

               }else{
                $(next[k]).children("div").children("button").focus();
                event.preventDefault();
               }

               focusNoSet = false;
               break;
             }
           }

          if(focusNoSet){
            $("#novopedido #sinalMaisAzul button").focus();
            event.preventDefault();
          }

       }else{
         selectAllText( $("#novopedido #codigo") );
       }

     } else if (objTypes.prev) {

       var prev = $(event.path[1]).prevAll();

        if(prev.length){

           for(var k =0, maxTamanho = prev.length; k<maxTamanho; k++){
             if( !$(prev[k]).children("input").prop("disabled") ){
               selectAllText( $(prev[k]).children("input") );
               break;
             }
           }

       }else{
         selectAllText( $("#novopedido #desconto") );
       }
     }else if (objTypes.enter) {
       $scope.addProduto();
    }

  }

  function buscaCodigoProdutoByTexto(textoSelect){

    var codigo;

    $("#produtoList").children("option").each(function(index, option){
      if( $(option).attr("value") === textoSelect ){
        codigo = $(option).attr("codigo");
      }
    });

    if(codigo === undefined || codigo == false || String(codigo).length === 0 ) return;

    $("#novopedido #codigo").val(codigo);
    $("#novopedido #produto").val(textoSelect);
    getProdutos( codigo );

  }

  function getListProdutosByTexto(texto){
    getData(createRequest('get_produto_list', {textoDigitado: texto  } ));
  }

  function carregarPesquisaListProduto(data){

        $("#produtoList").html("");

        $.each(data,function(i, objData){
          $("#produtoList").append('<option codigo="'+objData.codigo+'" value="'+objData.nome+'">');
        });
  }

  // Google API

  function isNumberNull(number){ return ( number == undefined || isNaN(number) ); }

  function update_valor_minimo(){

    var destino = Number( $("#cep").val().replace("-","").replace(".","") );

    if( isNumberNull(destino) ) { $("#valor_minimo").val("CEP Destino é obrigatório!"); return; }
    if( destino < 10000000 ) { $("#valor_minimo").val("CEP Destino não tem 8 dígitos!"); return obj; }

    if($scope.cep_origem.length)
      getData( createRequest('get_rotas_pesquisa', { origem: $scope.cep_origem[0].cep_origem, destino: destino }) );
  }
  
  $scope.update_valor_minimo = update_valor_minimo;

  function carregarRotasPesquisa(dados){

    if( dados.length ){
      if( !isNumberNull(dados[0].valor_minimo) ){
          $("#valor_minimo").val(dados[0].valor_minimo);
          if( dados[0].error_msg != undefined ) $("#valor_minimo").val(dados[0].error_msg);
          return;
      }
    }

    console.log("Pesquisa Google Realizada");
    var destino = Number( $("#cep").val().replace("-","").replace(".","") );

    if( isNumberNull(destino) ) { $("#valor_minimo").val("CEP Destino é obrigatório!"); return; }
    if( destino < 10000000 ) { $("#valor_minimo").val("CEP Destino não tem 8 dígitos!"); return obj; }
    getData( createRequest('get_google_api', { origem: $scope.cep_origem[0].cep_origem, destino: destino }) );
    
  }
 
  function carregarPesquisaGoogle(dados){

    if( dados.length ){
        if( !isNumberNull(dados[0].valor_minimo) ){
            $("#valor_minimo").val(dados[0].valor_minimo);
            if( dados[0].error_msg != undefined ) $("#valor_minimo").val(dados[0].error_msg);
            return;
        }
    }

    $("#valor_minimo").text("Nenhuma referência encontrada para o CEP Destino. Verificar se está correto!");
            
}
 

});
