
/* 
 * ################################
 *   Funções de Interface com HTML
 * ################################
 */

function logar(){
    

	// Criar o Objeto para Request com as configurações para Login
	var objRequest = createRequest("login");
	
	// Fazer o Request de Login no Sistema
	requestPost(objRequest);
	
}

function clearForm(){
	
	 $('#username').val("");
	 $('#pwd').val("")
}

/* 
 * #######################
 *   Funções de Conexão 
 * #######################
 */

// Funções de Suporte
function createRequest(process)
{
	var dataRequest = {
				request: undefined,
				data: undefined
			};

	switch(process){
		case "login":
			dataRequest.request = 'acesso';			
			dataRequest.data = {username: $('#username').val(), password: $('#pwd').val() };	
			break;
	}
		
	return dataRequest;
}

var errorFunction = function(resposta){
	//console.log(resposta);
	alert(resposta.responseJSON.response);
	clearForm();
};

var sucessFunction = function(resposta){
	//console.log(resposta);
	window.location.replace(resposta.response.redirecturl);			
};

function requestPost(dataRequest)
{
	var host = $('meta[name=ip-host]').attr("content");
//console.log(dataRequest);
	$.ajax({
		url: host+"Controller.php",
		async: true,
		data: dataRequest,
		dataType: "json",
		method: "POST",
		success: sucessFunction,
		error: errorFunction
	});
	
}
