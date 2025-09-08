<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <!-- CSRF Token -->
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ config('app.name', 'Laravel') }}</title>

    <!-- Fonts -->
    <link rel="dns-prefetch" href="//fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=Nunito" rel="stylesheet">

    <!--  INICIO CODIGO LEGADO  -->

    <meta name="ip-host" content="<?php echo(env("APP_URL") . "/")?>"> <!-- No antigo tinha uma barra no final -->

    <link href="assets/css/pages.css" rel="stylesheet"  type="text/css"/>
    <link href="style.css?v152563525415" rel="stylesheet"  type="text/css"/>

    @stack("PAGE_CSS")

    <link href="assets/lib/bootstrap/css/bootstrap.min.css" rel="stylesheet" type="text/css"/>
    <link href="assets/lib/bootstrap/table-master/src/bootstrap-table.css" rel="stylesheet" type="text/css"/>
    <!--  JS  -->
    <script type="text/javascript" src="assets/js/jquery.min.js"></script>
    <!--  Angular -->
    <script src="assets/lib/angular/angular.min.js" type="text/javascript"></script>
    <!--  DIALOG  -->
    <link rel="stylesheet" href="assets/css/jquery-ui.css">
    <script src="assets/js/jquery-ui.js"></script>

    <!--  Bootstrap & strap-table  -->
    <script src="assets/lib/bootstrap/js/bootstrap.min.js" type="text/javascript"></script>
    <script src="assets/lib/bootstrap/table-master/src/bootstrap-table.js" type="text/javascript"></script>
    <script src="assets/js/bootstrap-editable.js" type="text/javascript" ></script>
    <script src="assets/lib/bootstrap/table-master/dist/extensions/editable/bootstrap-table-editable.js" type="text/javascript" ></script>
    <!--  Demais -->
    @stack("PAGE_JS")
    <script type="text/javascript" src="assets/js/script.js?v152563525415"></script>

    <!--  FIM CODIGO LEGADO  -->

    <!-- Scripts -->
    {{-- @vite(['resources/sass/app.scss', 'resources/js/app.js']) --}}
</head>
<body>
    @yield('content')
</body>
</html>
