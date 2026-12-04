<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Type;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TypeController extends Controller
{

    public function __invoke()
    {
        $types = Type::all();
        return $this->sendResponse($types, 'types Fetched');
    }
}
