
var app = angular.module("app", []);

app.config(function($httpProvider) {
    //Enable cross domain calls
    $httpProvider.defaults.useXDomain = true;
});


/* CONTROLLER FORMULARIO ORIGEM */
app.controller( "controller",function($scope, $http){


    var id_origem = $("#id_origem"),
    nome_origem = $("#nome_origem"),
    cep_origem = $("#cep_origem");

    var depara = {
        de: ['id', 'km_start','km_end', 'valor_minimo'],
        para: ['Cod','KM Início','KM Fim', 'Valor Mínimo']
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
    
    function selecionados(divtable){

		var select = $("#"+divtable).bootstrapTable('getAllSelections');

		if( select.length === 0 ){return;}

		return select;
	}

    function action(processo){

        var idTable;

        idTable = "tableValores";

        switch(processo){
            case 'incluir':
                    toggleIncluirValor();
                break;
            case 'excluir':
                    excluir(idTable);
                break;
            case 'alterar':
                    alterar(idTable);
                break;
        }

    }
    
    function alterar(idTable){
        // Buscando linhas selecinadas na tabela
        var select = selecionados(idTable);

        if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

        getData(createRequest('update_rotas_valor', select));
    }

    function excluir(idTable){
        // Buscando linhas selecinadas na tabela
        var select = selecionados(idTable);

        if ( select === undefined ){ alert("Nenhuma linha selecionada!"); return; }

        getData(createRequest('delete_rotas_valor', select));
    }
        
    // ORIGEM

    function carregar_origem(dados){
        id_origem.val(dados[0].id_origem);
        nome_origem.val(dados[0].nome_origem);
        cep_origem.val(dados[0].cep_origem);
    }

    function update_origem(){
        
        var dados = [{
            id_origem: id_origem.val(),
            nome_origem: nome_origem.val(),
            cep_origem: cep_origem.val()
        }];

        if( isNumberNull(dados[0].cep_origem) ) { alert("CEP é obrigatório!"); return; }
        if( dados[0].cep_origem < 10000000 ) { alert("CEP não tem 8 dígitos!"); return; }

        getData(createRequest('update_origem', dados));
    
    }

    // VALORES
  
    function carregarTabelaValores(data){
            // Add novos
            var listEditar = ["km_start","km_end", 'valor_minimo'];
            var listShow = ["check","id","km_start","km_end", 'valor_minimo'];
    
            buildTable($("#tableValores"), data, listEditar, listShow, checkbox = true);
    
    }

    function incluir_valor_minimo(){

        var dados = {
            km_start: Number($("#km_start").val()),
            km_end: Number($("#km_end").val()),
            valor_minimo: Number($("#valor_minimo").val())
        };
        
        if( isNumberNull( dados.km_start ) ) { alert("KM Início é obrigatório!"); return; }
        if( isNumberNull( dados.km_end ) ) { alert("KM Fim é obrigatório!"); return; }
        if( isNumberNull( dados.valor_minimo ) ) { alert("Valor Mínimo é obrigatório!"); return; }
        if( dados.km_end < dados.km_start ) { alert("KM Fim precisa ser maior que Início!"); return; }
        if( isRangeConflito(dados.km_start , dados.km_end ) ) { alert("Este Range Inicio e Fim já existe! Você pode editá-lo"); location.reload(); return; }

        getData(createRequest('set_rotas_valor', dados));
    
    }

    function isRangeConflito(start, end)
    {
        var dados = $("#tableValores").bootstrapTable('getData');
        
        for (let index = 0; index < dados.length; index++) {
            if( dados[index].km_start <= start && dados[index].km_end >= end ) return true;
            if( dados[index].km_start <= start && dados[index].km_end >= start ) return true;
            if( dados[index].km_start <= end && dados[index].km_end >= end ) return true;
        }
        
        return false;
    }

    function toggleIncluirValor(){

        var displayIncluir = $("#box-rotas_valor-incluir").css("display");
        var displayTable = $("#box-rotas_valor").css("display");
        
        $("#box-rotas_valor-incluir").css("display",displayTable);
        $("#box-rotas_valor").css("display",displayIncluir);
    }


    /*
	 * ##########################################
	 *              FUNÇÕES DE SUPORTE
	 * ##########################################
	 */

        function isNumberNull(number){ return ( number == undefined || isNaN(number) ); }

		function createRequest(process, dados=undefined)
		{
			var dataRequest = {
						request: undefined,
						data: undefined
					};

			dataRequest.request = process;

			switch(process){
				case "update_origem":
                case "set_rotas_valor":
                case "update_rotas_valor":
                case "delete_rotas_valor":
					    dataRequest.data = dados;
                        break;
                default:
                    dataRequest.data = 0;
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

        if(obj.request === 'get_origem'){
            carregar_origem(response.data.response.valor);
        }else if(obj.request === 'get_rotas_valor'){
            carregarTabelaValores(response.data.response.valor);
        }else{
        // set, update e delete
					if(response.data.response.valor){
						alert('Atualizado com sucesso !');
						location.reload();
					}else{
						alert('Falha ao atualizar. Tente novamente!');
						location.reload();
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
	 *              FUNÇÕES DO SCOPE
	 * ##########################################
	 */

    $scope.update_origem = update_origem;
    $scope.incluir_valor_minimo = incluir_valor_minimo;

    $scope.action = action;

	$scope.select = {
			codigo: undefined,
			nome: undefined
	};

	$scope.load = function(){

        getData(createRequest('get_origem'));
        
		getData(createRequest('get_rotas_valor'));
	};

	$(document).ready(function(){

			// Carregar dados Default
			$scope.load();
		});


});