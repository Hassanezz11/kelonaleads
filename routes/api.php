<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DealController;
use App\Http\Controllers\Api\EmailSendController;
use App\Http\Controllers\Api\EmailSequenceController;
use App\Http\Controllers\Api\EmailTemplateController;
use App\Http\Controllers\Api\EmailTrackingController;
use App\Http\Controllers\Api\MfaController;
use App\Http\Controllers\Api\PipelineController;
use App\Http\Controllers\Api\ProspectController;
use App\Http\Controllers\Api\ProspectImportController;
use App\Http\Controllers\Api\ScrapingController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\UserApiKeyController;
use App\Http\Controllers\Api\UserManagementController;
use Illuminate\Support\Facades\Route;

// Public routes — throttled to slow down credential-stuffing/brute-force attempts.
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/mfa/challenge', [AuthController::class, 'mfaChallenge']);
});

// Public email tracking (hit by email clients loading images / clicking links — no auth)
Route::get('/track/open/{token}', [EmailTrackingController::class, 'open'])->name('email-tracking.open');
Route::get('/track/click/{token}', [EmailTrackingController::class, 'click'])->name('email-tracking.click');

// Protected routes
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::prefix('prospects')->group(function () {
        Route::get('/export', [ProspectController::class, 'export']);
        Route::post('/bulk-delete', [ProspectController::class, 'bulkDestroy']);
        Route::post('/bulk-stage', [ProspectController::class, 'bulkUpdateStage']);
        Route::post('/import/preview', [ProspectImportController::class, 'preview']);
        Route::post('/import', [ProspectImportController::class, 'import']);
        Route::post('/scrape', [ScrapingController::class, 'run']);
    });
    Route::apiResource('prospects', ProspectController::class);

    Route::get('/tags', [TagController::class, 'index']);

    Route::apiResource('companies', CompanyController::class)->except(['show'])->parameters(['companies' => 'company']);
    Route::get('/companies/{company}', [CompanyController::class, 'show']);

    Route::prefix('pipelines')->group(function () {
        Route::get('/', [PipelineController::class, 'index']);
        Route::post('/', [PipelineController::class, 'store']);
        Route::put('/{pipeline}', [PipelineController::class, 'update']);
        Route::delete('/{pipeline}', [PipelineController::class, 'destroy']);
        Route::post('/{pipeline}/stages', [PipelineController::class, 'storeStage']);
        Route::put('/{pipeline}/stages/{stage}', [PipelineController::class, 'updateStage']);
        Route::delete('/{pipeline}/stages/{stage}', [PipelineController::class, 'destroyStage']);
        Route::post('/{pipeline}/stages/reorder', [PipelineController::class, 'reorderStages']);
    });

    Route::prefix('deals')->group(function () {
        Route::get('/forecast', [DealController::class, 'forecast']);
        Route::get('/stale', [DealController::class, 'markStale']);
        Route::post('/{deal}/move', [DealController::class, 'move']);
    });
    Route::apiResource('deals', DealController::class);

    Route::prefix('email')->group(function () {
        Route::get('/templates', [EmailTemplateController::class, 'index']);
        Route::post('/templates', [EmailTemplateController::class, 'store']);
        Route::put('/templates/{template}', [EmailTemplateController::class, 'update']);
        Route::delete('/templates/{template}', [EmailTemplateController::class, 'destroy']);
        Route::post('/templates/generate-draft', [EmailTemplateController::class, 'generateDraft']);

        Route::get('/sequences', [EmailSequenceController::class, 'index']);
        Route::post('/sequences', [EmailSequenceController::class, 'store']);
        Route::get('/sequences/{sequence}', [EmailSequenceController::class, 'show']);
        Route::put('/sequences/{sequence}', [EmailSequenceController::class, 'update']);
        Route::delete('/sequences/{sequence}', [EmailSequenceController::class, 'destroy']);
        Route::post('/sequences/{sequence}/steps', [EmailSequenceController::class, 'storeStep']);
        Route::put('/sequences/{sequence}/steps/{step}', [EmailSequenceController::class, 'updateStep']);
        Route::delete('/sequences/{sequence}/steps/{step}', [EmailSequenceController::class, 'destroyStep']);
        Route::post('/sequences/{sequence}/enroll', [EmailSequenceController::class, 'enroll']);

        Route::post('/enrollments/{enrollment}/pause', [EmailSequenceController::class, 'pauseEnrollment']);
        Route::post('/enrollments/{enrollment}/resume', [EmailSequenceController::class, 'resumeEnrollment']);
        Route::post('/enrollments/{enrollment}/mark-replied', [EmailSequenceController::class, 'markReplied']);

        Route::get('/sends', [EmailSendController::class, 'index']);
        Route::post('/sends', [EmailSendController::class, 'store']);
        Route::get('/sends/stats', [EmailSendController::class, 'stats']);
    });

    Route::prefix('mfa')->group(function () {
        Route::get('/status', [MfaController::class, 'status']);
        Route::post('/setup', [MfaController::class, 'setup']);
        Route::post('/confirm', [MfaController::class, 'confirm']);
        Route::post('/disable', [MfaController::class, 'disable']);
    });

    Route::prefix('api-keys')->group(function () {
        Route::get('/', [UserApiKeyController::class, 'index']);
        Route::post('/', [UserApiKeyController::class, 'store']);
        Route::delete('/{tokenId}', [UserApiKeyController::class, 'destroy']);
    });

    // Team management — Owner/Admin only (see EnsureRole middleware).
    Route::middleware(['role:owner,admin'])->prefix('users')->group(function () {
        Route::get('/', [UserManagementController::class, 'index']);
        Route::get('/pending', [UserManagementController::class, 'pending']);
        Route::post('/', [UserManagementController::class, 'store']);
        Route::put('/{user}', [UserManagementController::class, 'update']);
        Route::delete('/{user}', [UserManagementController::class, 'destroy']);
        Route::post('/{user}/approve', [UserManagementController::class, 'approve']);
        Route::post('/{user}/reactivate', [UserManagementController::class, 'reactivate']);
    });
});
