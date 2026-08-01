<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCompanyRequest;
use App\Http\Requests\UpdateCompanyRequest;
use App\Http\Resources\CompanyResource;
use App\Models\Company;
use App\Services\DuplicateDetectionService;
use Illuminate\Http\Request;

class CompanyController extends Controller
{
    public function __construct(private readonly DuplicateDetectionService $duplicates)
    {
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Company::class);

        $query = Company::query()->visibleTo($request->user())
            ->withCount(['prospects', 'deals']);

        $query->search($request->string('q')->toString() ?: null);

        if ($request->filled('sector')) {
            $query->where('sector', $request->input('sector'));
        }

        if ($request->filled('size')) {
            $query->where('size', $request->input('size'));
        }

        $sortBy = in_array($request->input('sort_by'), ['created_at', 'name']) ? $request->input('sort_by') : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';

        $companies = $query->orderBy($sortBy, $sortDir)
            ->paginate($request->integer('per_page', 25))
            ->withQueryString();

        return CompanyResource::collection($companies);
    }

    public function store(StoreCompanyRequest $request)
    {
        $data = $request->validated();
        unset($data['force']);

        if (! $request->boolean('force')) {
            $existing = Company::query()->visibleTo($request->user())->get();
            $matches = $this->duplicates->matchCompanies($existing, $data);

            if ($matches->isNotEmpty()) {
                return response()->json([
                    'message' => 'Possible duplicate compan(y/ies) found.',
                    'duplicates' => CompanyResource::collection($matches),
                ], 409);
            }
        }

        $company = Company::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return (new CompanyResource($company))->response()->setStatusCode(201);
    }

    public function show(Request $request, Company $company)
    {
        $this->authorize('view', $company);

        return new CompanyResource(
            $company->load(['prospects', 'deals.stage'])->loadCount(['prospects', 'deals'])
        );
    }

    public function update(UpdateCompanyRequest $request, Company $company)
    {
        $company->update($request->validated());

        return new CompanyResource($company);
    }

    public function destroy(Request $request, Company $company)
    {
        $this->authorize('delete', $company);

        $company->delete();

        return response()->json(['message' => 'Company deleted.']);
    }
}
