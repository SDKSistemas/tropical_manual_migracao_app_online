var app = angular.module("app", []);

app.config(function($httpProvider) {
		//Enable cross domain calls
		$httpProvider.defaults.useXDomain = true;
});

/* CONTROLLER FORMULARIO DE VENDAS */
app.controller( "controller",function($scope, $http){
    var depara = {
        de: ['codigo','nome','celular','telefone','email','valor','codigo_produto','status','emissao','qtde','bairro','endereco','numero','cpf','cep','cidade'],

        para: ['Código','Nome','Celular','Telefone','Complemento','Valor','Cód. Produto','Status','Emissão','Quantidade','Bairro','Endereço','Número','Número', 'Cep', 'Cidade']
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
	var dialog, form,
      tips = $( ".validateTips" ),
			nomecliente = $("#nomecliente"),
			telefone = $("#telefone"),
			cpf = $("#cpf"),
			email = $("#email"),
			celular = $("#celular"),
			cep = $("#cep"),
			cidade = $("#cidade"),
			uf = $("#uf"),
			endereco = $("#endereco"),
			bairro = $("#bairro"),
			allFields = $( [] ).add(nomecliente).add(telefone).add(email).add(celular).add(cep).add(cidade).add(uf).add(endereco).add(cpf).add(bairro);
// 	add(cpf).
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

	// Configuraçao do Dialog para os clientes
   dialog = $( "#dialog-form-cliente" ).dialog({
      autoOpen: false,
      height: 400,
      width: 350,
      modal: true,
      buttons: {
        "Salvar": update,
        Cancel: function() {
          dialog.dialog( "close" );
        }
      },
      close: function() {
        form[ 0 ].reset();
        allFields.removeClass( "ui-state-error" );
      }
    });



	// Produtos -- Click no formulario para enviar os dados para o banco
    form = dialog.find( "form" ).on( "submit", function( event ) {
      event.preventDefault();
      update();
    });

/*
	 * ##########################################
	 *              FUNÇÕES DE SUPORTE
	 * ##########################################
	 */

		function createRequest(process, dados=undefined, pageNumber=1)
		{
			var dataRequest = {
						request: undefined,
						data: undefined,
						pageNumber: pageNumber
					};

			dataRequest.request = process;

			switch(process){
				case "get_clientes":
					dataRequest.data = 0;
					break;
				case "set_clientes":
					dataRequest.data = {
							nomecliente: nomecliente.val(),
							telefone: telefone.val(),
 							cpf: cpf.val(),
							email: email.val(),
							celular: celular.val(),
							cep: cep.val(),
							cidade: cidade.val(),
							uf: uf.val(),
							endereco: endereco.val(),
							bairro: bairro.val()
					};
					break;
				case 'update_clientes':
				case 'delete_clientes':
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

				if(obj.request === 'get_clientes'){
					carregarTabelaClientes(response.data.response.valor, obj.pageNumber);
				}else{
					// set, update e delete
					if(response.data.response.valor){
						alert('Atualizado com sucesso !');
						getData(createRequest('get_clientes', undefined, obj.pageNumber));
						//location.reload();
					}else{
						alert('Falha ao atualizar. Tente novamente!');
						getData(createRequest('get_clientes', undefined, obj.pageNumber));
						//location.reload();
					}
			}

			}, function errorCallback(response) {
			// called asynchronously if an error occurs
			// or server returns response with an error status.

			}
		);

	}

	/*
	 * ##########################################
	 *              FUNÇÕES DE BUILD TABLE
	 * ##########################################
	 */


	function buildTable($el, dados, listEditar, listShow, checkbox = false, details = false, tableDetails = false, pageNumber=1){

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
				paginationSuccessivelySize: 5,
				paginationPagesBySide: 1,
				paginationUseIntermediate: true,
				pageNumber: pageNumber,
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

		var options = $("#"+divtable).bootstrapTable('getOptions');
		select.pageNumber = options.pageNumber;
		
		return select;
	}


	function action(processo){

			var idTable;

			idTable = "tableClientes";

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
				case 'pageNumber':
						updatePageNumber(idTable);
					break;
			}

		}

		function incluir(){
			dialog.dialog( "open" );

		}

		function excluir(idTable){
			// Buscando linhas selecinadas na tabela
			var select = selecionados(idTable);

			if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

			getData(createRequest('delete_clientes', select, select.pageNumber));
		}

		function alterar(idTable){
			// Buscando linhas selecinadas na tabela
			var select = selecionados(idTable);

			if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }
			
			getData(createRequest('update_clientes', select, select.pageNumber));
		}

		function update(){

			getData(createRequest('set_clientes'));
			dialog.dialog( "close" );

		}

	/*
	 * ##########################################
	 *              FUNÇÕES De RETORNO DOS POSTS
	 * ##########################################
	 */
	function carregarTabelaClientes(data, pageNumber=1){		
		// Add novos
		var listEditar = ["nome","celular","telefone","email",'cidade','endereco','bairro','cpf','cep'];
		var listShow = ["check","codigo","nome","celular","telefone","email",'cidade','endereco','bairro','cpf','cep'];

		if( pageNumber > 1 ){
			clearTable($("#tableClientes"), "tbclientes", "tableClientes");
		}
		
		setPageNumberOnHtml(pageNumber);	
		buildTable($("#tableClientes"), data, listEditar, listShow, true, false, false, pageNumber);
	}

	function updatePageNumber(idTable){
		var pageNumber = $("#input-page-number").val().replace(/\D/g, '');
		if (pageNumber != "")
			$("#"+idTable).bootstrapTable('refreshOptions', {pageNumber: pageNumber});
	}

	function setPageNumberOnHtml(pageNumber)
	{
		$("#input-page-number").val(pageNumber);
	}

/* 
 * ################################
 *   Pesquisa CEP 
 * ################################
 */
	var limpa_formulario_cep = function(){
		endereco.val("");
		bairro.val("");
		cidade.val("");
		uf.val("");
	}
    //Quando o campo cep perde o foco.
	var carregar_cep = function (event){

        //Nova variável "cep" somente com dígitos.
        var cep = $(event.target).val().replace(/\D/g, '');
		console.log('cep');
		console.log(cep);
		
        //Verifica se campo cep possui valor informado.
        if (cep != "") {

            //Expressão regular para validar o CEP.
            var validacep = /^[0-9]{8}$/;

            //Valida o formato do CEP.
            if(validacep.test(cep)) {

				//Preenche os campos com "..." enquanto consulta webservice.
                endereco.val("...");
                bairro.val("...");
                cidade.val("...");
                uf.val("...");
  
                //Consulta o webservice viacep.com.br/
                $.getJSON("https://viacep.com.br/ws/"+ cep +"/json/?callback=?", function(dados) {

                    if (!("erro" in dados)) {
                        //Atualiza os campos com os valores da consulta.
                        endereco.val(dados.logradouro);
                        bairro.val(dados.bairro);
                        cidade.val(dados.localidade);
                        uf.val(dados.uf);
                        
                    } //end if.
                    else {
                        //CEP pesquisado não foi encontrado.
                        limpa_formulario_cep();
                        alert("CEP não encontrado.");
                    }
                });
            } //end if.
            else {
                //cep é inválido.
                limpa_formulario_cep();
                alert("Formato de CEP inválido.");
            }
        } //end if.
        else {
            //cep sem valor, limpa formulário.
            limpa_formulario_cep();
        }
    };
  /*
	 * ##########################################
	 *              FUNÇÕES DO SCOPE
	 * ##########################################
	 */

	$scope.action = action;

	$scope.select = {
			codigo: undefined,
			nome: undefined
	};

	$scope.load = function(){

		// Rodar a Busca dos dados de Clientes
		getData(createRequest('get_clientes'));
	};

	$(document).ready(function(){

			// Carregar dados Default
			$scope.load();

			$("#cep").change( carregar_cep );
		});




});
