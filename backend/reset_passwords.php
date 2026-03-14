<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

try {
    $users = User::all();
    foreach ($users as $u) {
        $u->password = Hash::make('password');
        $u->save();
    }
    echo "All passwords reset to 'password'" . PHP_EOL;
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage();
}
