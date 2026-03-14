<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json(['message' => 'Academic Management Platform API', 'version' => '1.0']);
});
