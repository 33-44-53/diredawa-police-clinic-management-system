<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class ProfileController extends Controller
{
    public function update(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'current_password' => 'required_with:password',
            'password' => 'nullable|min:6',
        ], [
            'name.required' => 'Name is required',
            'current_password.required_with' => 'Current password is required to change password',
            'password.min' => 'New password must be at least 6 characters',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // If password change is requested, verify current password
        if ($request->filled('password')) {
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'message' => 'Current password is incorrect',
                    'errors' => ['currentPassword' => ['Current password is incorrect. Please enter the correct password.']]
                ], 422);
            }
            $user->password = Hash::make($request->password);
        }

        $user->name = $request->name;
        $user->save();

        return response()->json([
            'message' => 'Profile updated successfully',
            'name' => $user->name
        ]);
    }
}
