<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\Shop;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class ReportController extends Controller
{
    /**
     * Lists reports with search support.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index_wp(Request $request)
    {
        $query = Report::query()
            ->with('sentBy', 'shop')
            ->leftJoin('users as u', 'reports.sent_by', '=', 'u.id') // Join users
            ->leftJoin('shops as s', 'reports.shop_id', '=', 's.id') // Join shops
            ->select([
                'reports.*',
                'u.email as sender', // Alias for wordpress
            's.id as shop_id', // Alias for wordpress
            's.name as shop_name', // Alias for wordpress
                's.status as shop_published' // Alias for wordpress
            ]); // Load owner and category relationships

        /** ------------------- TEXT FILTERS ---------------------------- */
        // Reason Filter
        if ($request->filled('reason')) { // <-- 'filled()' ensures 0 is not ignored
            $query->where('reason', $request->reason);
        }

        // Search Filter
        if (!empty($request->search)) {
            $query->where('name', 'LIKE', '%' . $request->search . '%');
        }
        /** ------------------------- END : TEXT FILTERS  --------------------------------- */

        // Join users table for sorting by sentBy.email
        if ($request->orderby === 'sent_by.email') {
            $query->join('users as u', 'reports.sent_by', '=', 'u.id')
                ->select('reports.*') // Ensure only Report fields are selected
                ->orderBy('u.email', $request->order ?? 'desc');
        }

        // Join shops table for sorting by shop.name
        elseif ($request->orderby === 'shop.name') {
            $query->join('shops as s', 'reports.shop_id', '=', 's.id')
                ->select('reports.*')
                ->orderBy('s.name', $request->order ?? 'desc');
        }

        // Apply normal ordering if not sorting by relationships
        else {
            $valid_columns = ['reason', 'comment', 'created_at', 'updated_at', 'sender', 'shop_name'];
            $orderBy = in_array($request->orderby, $valid_columns) ? $request->orderby : 'created_at';
            $order = in_array($request->order, ['asc', 'desc']) ? $request->order : 'desc';

            $query->orderBy($orderBy, $order);
        }
        $paginated = $query->paginate($request->per_page ?? 10);
        // Transform data to remove relationships
        $paginated->getCollection()->each->makeHidden(['sentBy', 'shop']);

        return $paginated;
    }

    /**
     * Send Shop Report.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function create($id, Request $request)
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|string|max:255',
            'comment' => 'nullable|string',
            'shop_id' => 'required|exists:shops,id'
        ]);

        if ($validator->fails()) {
            Log::error('Error in ReportController@create: ' . $validator->errors());
            return $this->sendError('Error validation:' . $validator->errors(), $validator->errors());
        }

        $user = $request->user();
        if (!$user || !$user->hasVerifiedEmail()) {
            return $this->sendError('Unauthorized', [], 403);
        }

        try {
            DB::beginTransaction();

            // find shop
            $shop = Shop::findOrFail($id);

            if (!$shop) {
                return $this->sendError('Shop not found', [], 404);
            }

            // Create report
            $report = new Report($request->only('reason', 'comment'));
            $report->created_at = now();

            // Handles associated Shop
            $report->shop()->associate($shop);

            // Handles creator
            $report->sentBy()->associate($request->user());

            $report->save();

            DB::commit();
            return $this->sendResponse($report, __('messages.report_create_success'), 201);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ReportController@create: ' . $e->getMessage());
            return $this->sendError('Error creating report', $e->getMessage(), 500);
        }
    }
}
