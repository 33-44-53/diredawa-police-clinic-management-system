<?php
header('Content-Type: application/json');
echo json_encode([
    'pdo_sqlite' => extension_loaded('pdo_sqlite'),
    'sqlite3' => extension_loaded('sqlite3'),
    'loaded_extensions' => get_loaded_extensions()
]);
