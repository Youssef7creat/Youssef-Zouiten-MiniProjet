<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

try {
    $users = User::all(['id', 'name', 'email', 'role']);
    foreach ($users as $u) {
        echo $u->id . ' | ' . $u->name . ' | ' . $u->email . ' | ' . $u->role . PHP_EOL;
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage();
}
