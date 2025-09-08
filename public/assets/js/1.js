var app = angular.module("app", []);

app.config(function($httpProvider) {
		//Enable cross domain calls
		$httpProvider.defaults.useXDomain = true;
});

/* CONTROLLER FORMULARIO DE VENDAS */
app.controller( "controller",function($scope, $http){

	var depara = {
		de: ['codigo','nome','celular','telefone','email','valor','codigo_produto','status','emissao','qtde','bairro','endereco','numero'],

		para: ['Código','Nome','Celular','Telefone','Complemento','Valor','Cód. Produto','Status','Emissão','Quantidade','Bairro','Endereço','Número']
	}

	function getDePara(de){

		if( depara.de.indexOf( de ) > -1 ){

			return depara.para[depara.de.indexOf( de )];
		}else{
			return de;
		}

	}

	/*
	 * ##########################################
	 *              FUNÇÕES DO DIALOG
	 * ##########################################
	 */

	// Declarando objetos no scope global
	var dialog_prod, dialog_sabor, form, form_sabor,
      name = $( "#name" ),
      valor = $( "#valor" ),
			sabor = $( "#sabor" ),
      status = $( "#status" ),
      allFields = $( [] ).add( name ).add( valor ),
			allFieldsabor = $( [] ).add( sabor ).add( status ),
      tips = $( ".validateTips" );

    function updateTips( t ) {
      tips
        .text( t )
        .addClass( "ui-state-highlight" );
      setTimeout(function() {
        tips.removeClass( "ui-state-highlight", 1500 );
      }, 500 );
    }

    function checkLength( o, n, min, max ) {
      if ( o.val().length > max || o.val().length < min ) {
        o.addClass( "ui-state-error" );
        updateTips( "Tamanho de " + n + " precisa ser entre " +
          min + " e " + max + "." );
        return false;
      } else {
        return true;
      }
    }

	// Configuraçao do Dialog para os Produtos
   dialog_prod = $( "#dialog-form-produto" ).dialog({
      autoOpen: false,
      height: 400,
      width: 350,
      modal: true,
      buttons: {
        "Salvar": update,
        Cancel: function() {
          dialog_prod.dialog( "close" );
        }
      },
      close: function() {
        form[ 0 ].reset();
        allFields.removeClass( "ui-state-error" );
      }
    });

	// Configuraçao do Dialog para os Sabores
	  dialog_sabor = $( "#dialog-form-sabores" ).dialog({
      autoOpen: false,
      height: 400,
      width: 350,
      modal: true,
      buttons: {
        "Salvar": update_sabor_elementos,
        Cancel: function() {
          dialog_sabor.dialog( "close" );
        }
      },
      close: function() {
        form_sabor[ 0 ].reset();
        allFieldsabor.removeClass( "ui-state-error" );
      }
    });


	// Produtos -- Click no formulario para enviar os dados para o banco
    form = dialog_prod.find( "form" ).on( "submit", function( event ) {
      event.preventDefault();
      update();
    });

		// Sabores -- Click no formulario para enviar os dados para o banco
    form_sabor = dialog_sabor.find( "form" ).on( "submit", function( event ) {
      event.preventDefault();
      update_sabor_elementos();
    });

	/*
	 * ##########################################
	 *              FUNÇÕES DE SUPORTE
	 * ##########################################
	 */
	function createRequest(process, dados=undefined)
{
	var dataRequest = {
				request: undefined,
				data: undefined
			};

	dataRequest.request = process;

	switch(process){
		case "get_produtos":
		case "get_sabores":
		case "get_sabores_elementos":
			dataRequest.data = 0;
			break;

		case "set_produtos":
			dataRequest.data = {
				produto:name.val(),
				valor:valor.val()
			};
			break;

		case "set_sabores_elementos":
			console.log(sabor.val());
			dataRequest.data = {
				sabor:  sabor.val(),
				status: status.val()
			};
			break;

		case "set_sabores":
		case "update_produtos":
		case "update_sabores":
		case "delete_produtos":
		case "delete_sabores":
		case "delete_elementos":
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
			headers:{'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8'}	}
		).then(function successCallback(response) {
		// this callback will be called asynchronously
		// when the response is available


			if(obj.request === 'get_produtos'){
				carregarTabelaProdutos(response.data.response.valor);
			}else if(obj.request === 'get_sabores'){
				carregarTabelaSabores(response.data.response.valor);
			}else if(obj.request === 'get_sabores_elementos'){
				carregarTabelaSaboresElementos(response.data.response.valor);
			}else{

				// sets, updates e deletes
				if(response.data.response.valor){
					alert('Atualizado com sucesso ! Recarregue a página');
				}else{
					alert('Falha ao atualizar. atualize a página e tente novamente!');
				}

			}

		},
		function errorCallback(response) {
				// called asynchronously if an error occurs
				// or server returns response with an error status.
					alert('[ERROR] Falha ao tentar carregar os dados. atualize a página e tente novamente!');
				} );

	}

	/*
	 * ##########################################
	 *              FUNÇÕES DE BUILD TABLE
	 * ##########################################
	 */


	function buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false){

			if( dados === undefined ){
				console.log("Sem dados para buildTable");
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

				/*
				 *	Carregar configuração para qualquer Coluna
				*/

					newCol = {
										field:	key,
										title:	getDePara(key),
										sortable: true,
										formatter: formatar,
										footerFormatter: footer,
										footerStyle: formatarEstilo,
										visible: true,
										checkbox: false
									};
				/*
				 *	Verificar permissao para editar tabela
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

	// Incluir Produto
	function incluir(){

		dialog_prod.dialog( "open" );

	}

	function incluir_sabor(){

		$('div #sabores').css("display", "none");
		$('div #produtos').css("display", "none");
		$('div #sabores_elementos').css("display", "block");

		getData(createRequest('get_sabores_elementos'));

	}

	function incluir_sabor_elementos(){

		dialog_sabor.dialog( "open" );

	}

	function update(){

		getData(createRequest('set_produtos'));
		dialog_prod.dialog( "close" );

	}

	function update_sabor(){

		// Buscando linhas selecinadas na tabela
		var select = selecionados('tableSabores_elementos');

		if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

		var dados = {
			codigo_produto : $scope.select.codigo,
			sabores : select
		};

		getData(createRequest('set_sabores', dados));
	}

	function update_sabor_elementos(){

		getData(createRequest('set_sabores_elementos'));
		dialog_sabor.dialog( "close" );

	}

	function action(item, processo){

		var idTable;

		switch(item){
			case 'produtos':
				idTable = "tableProdutos";
				break;
			case 'sabores':
				idTable = "tableSabores";
				break;
			case 'elementos':
				idTable = "tableSabores_elementos";
				break;
		}

		switch(processo){
			case 'incluir':

				if( item == 'produtos' ){
					incluir();
				}else if(item == 'sabores'){
					incluir_sabor();
				}else{
					incluir_sabor_elementos();
				}

				break;
			case 'excluir':

				excluir(idTable, item);
				break;
			case 'alterar':

				alterar(idTable, item);
				break;

			case 'sabores':
				sabores();
				break;

			case 'Ativo':
			case 'Desativado':
				sabores_status(processo);
				break;

			case 'adicionar':
				update_sabor();
				break;
		}

	}

	function sabores_status(processo){

		var obj = $("#tableSabores");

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

	// Alterar Produto
	function alterar(idTable, table){

		// Buscando linhas selecinadas na tabela
		var select = selecionados(idTable);

		if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

		getData(createRequest('update_' + table, select));

	}

	// Excluir Produto
	function excluir(idTable, table){

		// Buscando linhas selecinadas na tabela
		var select = selecionados(idTable);

		if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

		getData(createRequest('delete_' + table, select));

	}

	// Carregar lista de Sabores de Acordo com o Produto selecionado
	function sabores(){

		// Limpar dados da Tabela para atualizar
		clearTable( $("#tableSabores"), "tbsabores", "tableSabores");

		// Post para carregar tabela
		getData(createRequest('get_sabores'));

		// Buscando linhas selecinadas na tabela
		var select = selecionados("tableProdutos");

		if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

		// Carregar Codigo e Nome do Produto
		var codProduto = select[0].codigo;
		var nomeProduto = select[0].nome;

		// Display do Codigo e Nome do Produto
		$scope.select.codigo = codProduto;
		$scope.select.nome = nomeProduto;

		// Rodar Visibilidade para os Sabores
		showSabores();

	}

	function showProduto(){

			$("#produtos").css("display","block");
			$("#sabores").css("display","none");
		  $("#sabores_elementos").css("display","none");

	}

	function showSabores(){

			$("#produtos").css("display","none");
		  $("#sabores_elementos").css("display","none");
			$("#sabores").css("display","block");

	}

	/*
	 * ##########################################
	 *              FUNÇÕES De RETORNO DOS POSTS
	 * ##########################################
	 */
	function carregarTabelaProdutos(data){

		// Add novos
		var listEditar = ["nome","valor"];
		var listShow = ["check","codigo","nome","valor"]	;

		//buildTable($el, dados, listEditar, listShow)
		//buildTable( $("#tableProdutos"), data, listEditar , listShow, true);
		buildTable($("#tableProdutos"), data, listEditar, listShow, true);
}

	function carregarTabelaSabores(data){
		// Carregando base de sabores

		// Filtrando por Produto
		var dataFilter = data.filter( function(elem, index, array){
			return elem.codigo_produto == $scope.select.codigo
		});

		// Add novos
		var listEditar = ["nome"];
		var listShow = ["check","codigo","nome","status"]	;

		//buildTable($el, dados, listEditar, listShow)
		//buildTable( $("#tableSabores"), dataFilter, listEditar , listShow, true);
		//buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false)
		buildTable($("#tableSabores"), dataFilter, listEditar, listShow, true,false,true);

	}

	function carregarTabelaSaboresElementos(data){
		// Carregando base de sabores da base completa

		// Add novos
		var listEditar;
		var listShow = ["check","codigo","nome","status"]	;

		//buildTable($el, dados, listEditar, listShow)
		//buildTable( $("#tableSabores"), dataFilter, listEditar , listShow, true);
		//buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false)
		buildTable($("#tableSabores_elementos"), data, listEditar, listShow, true,false,true);

	}

	/*
	 * ##########################################
	 *              FUNÇÕES DO SCOPE
	 * ##########################################
	 */
	$scope.voltar = function(toback){

		switch(toback){

			case 'produto':
				showProduto();
				break;
			case 'sabores':
				showSabores();
				break;
		}

	}


	$scope.action = action;

	$scope.select = {
			codigo: undefined,
			nome: undefined
	};


	$scope.load = function(){

		// Rodar a Busca dos dados de Produtos
		getData(createRequest('get_produtos'));

	};

	$(document).ready(function(){

			// Carregar dados Default
			$scope.load();
		});



});
