<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{

    public function __invoke()
    {
        $categories = DB::table('categories')->get();
        return $this->sendResponse($categories, 'categories Fetched');
    }
}
