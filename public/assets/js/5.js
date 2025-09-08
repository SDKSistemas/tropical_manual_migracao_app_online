var app = angular.module("app", []);

app.config(function($httpProvider) {
    //Enable cross domain calls
    $httpProvider.defaults.useXDomain = true;
});


/* CONTROLLER FORMULARIO ORIGEM */
app.controller( "controller",function($scope, $http){
  
    function getObjOrigemDestino()
    {
        var origem = Number($("#origem").val());
        var destino = Number($("#destino").val());
        var obj = { origem: 0, destino: 0, error: true};

        if( isNumberNull(origem) ) { alert("CEP Origem é obrigatório!"); return obj; }
        if( origem < 10000000 ) { alert("CEP Origem  não tem 8 dígitos!"); return obj; }

        if( isNumberNull(destino) ) { alert("CEP Destino é obrigatório!"); return obj; }
        if( destino < 10000000 ) { alert("CEP Destino não tem 8 dígitos!"); return obj; }

        return { origem: origem, destino: destino, error: false };
    }

    function consultar_valor(){

        var obj = getObjOrigemDestino();
        if( obj.error ) return;
        getData( createRequest('get_rotas_pesquisa', { origem: obj.origem, destino: obj.destino }) );
        get_endereco_destino(obj.destino);
    }

    function carregar_origem(dados){
        $("#origem").val(dados[0].cep_origem);
        $("#origem_nome").text(dados[0].nome_origem);
    }

    function carregar_pesquisa(dados){

        // Dados Locais Banco
        if( dados.length ){
            if( !isNumberNull(dados[0].valor_minimo) ){
                $("#valor_minimo").val(dados[0].valor_minimo);
                if( dados[0].error_msg != undefined ) $("#valor_minimo_msg").text(dados[0].error_msg);
                return;
            }
        }
        console.log("Pesquisa Google Realizada");
        var obj = getObjOrigemDestino();
        if( obj.error ) return;
        getData( createRequest('get_google_api', { origem: obj.origem, destino: obj.destino }) );

    }

    function carregar_pesquisa_google(dados){

        if( dados.length ){
            if( !isNumberNull(dados[0].valor_minimo) ){
                $("#valor_minimo").val(dados[0].valor_minimo);
                if( dados[0].error_msg != undefined ) $("#valor_minimo_msg").text(dados[0].error_msg);
                return;
            }
        }

        $("#valor_minimo_msg").text("Nenhuma referência encontrada para o CEP Destino. Verificar se está correto!");
                
    }

    //Quando o campo cep perde o foco.
    var get_endereco_destino = function (cep_destino){

        //Nova variável "cep" somente com dígitos.
        var cep = cep_destino;
 
        //Verifica se campo cep possui valor informado.
        if (cep != "") {

            //Expressão regular para validar o CEP.
            var validacep = /^[0-9]{8}$/;

            //Valida o formato do CEP.
            if(validacep.test(cep)) {

                //Preenche os campos com "..." enquanto consulta webservice.
                $("#endereco_cep_destino").val("...");
                
                //Consulta o webservice viacep.com.br/
                $.getJSON("https://viacep.com.br/ws/"+ cep +"/json/?callback=?", function(dados) {

                    if (!("erro" in dados)) {
                        //Atualiza os campos com os valores da consulta.
                        var endereco = dados.logradouro + " - "+ dados.bairro + " - "+ dados.localidade + " - "+ dados.uf;
                        $("#endereco_cep_destino").text( endereco );
                        $("#map_google").attr("src","https://www.google.com/maps/embed/v1/search?key=AIzaSyA3xZGYDCIX3l1IjsIC4RYGTePh2e0BJOM&q="+cep);
                        
                    } //end if.
                    else {
                        //CEP pesquisado não foi encontrado.
                        var endereco = "CEP não encontrado.";
                    }

                    $("#endereco_cep_destino").html( '<strong>Destino: </strong><span>' + endereco + '</span>');
                });
            } //end if.
            else {
                var endereco = "CEP não encontrado.";
                $("#endereco_cep_destino").text( endereco );
            }
        }
    };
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
            case "get_rotas_pesquisa":
            case "get_google_api":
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
        }else if(obj.request === 'get_rotas_pesquisa'){
            carregar_pesquisa(response.data.response.valor);
        }else if(obj.request === 'get_google_api'){
            carregar_pesquisa_google(response.data.response.valor);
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

    $scope.consultar_valor = consultar_valor;
    $scope.load = function(){
        getData(createRequest('get_origem'));
    };

    $(document).ready(function(){

            // Carregar dados Default
            $scope.load();
        });


});