@extends('layouts.app')

@push("PAGE_CSS")
    <link href="assets/css/0.css?v152563525415" rel="stylesheet" type="text/css"/>
@endpush


@section('content')
<div id="page">
    <header>
        <div id="title"> Sorveteria Tropical </div>
    </header>
    <div id="form">
        <form id="login">
            <label for="username">Usuário</label>
            <input type="text" id="username" name="username"/>
            <label>Senha</label>
            <input type="password" id="pwd" name="pwd"/>
            <button type="button" id="login" onclick="logar()">
                Entrar
            </button>
        </form>
    </div>
</div>
@endsection
