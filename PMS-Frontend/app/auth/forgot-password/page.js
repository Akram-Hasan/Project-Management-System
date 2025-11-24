"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import BrandLogo from "../../../components/UI/BrandLogo";
import { authAPI } from "../../../utils/api";
import { useFormValidation } from "../../../hooks/useFormValidation";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  // Use the form validation hook
  const {
    formData,
    formErrors,
    handleChange,
    handleFocus,
    handleBlur,
    validateAllFields,
    isFormValid
  } = useFormValidation(
    { email: "" },
    { email: "" }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate email field and only proceed if valid
    const isValid = validateAllFields(['email']);
    
    if (!isValid) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await authAPI.forgotPassword(formData.email);
      
      if (response.success) {
        setIsSubmitted(true);
      } else {
        setError(response.message || "Failed to send reset email");
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      setError(error.response?.data?.message || "Failed to send reset email. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="relative min-h-screen overflow-hidden flex items-center justify-center bg-gradient-to-b from-white via-secondary-50 to-secondary-100">
          {/* Decorative background */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary-200/40 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
          </div>

          <div className="relative mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
            <div className="w-full max-w-md mx-auto">
              <div className="rounded-2xl border border-secondary-200 bg-white/80 shadow-xl backdrop-blur">
                <div className="px-6 py-7 sm:px-8 sm:py-8">
                  {/* Success state */}
                  <div className="text-center">
                    <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-green-600 shadow-md shadow-green-600/30">
                      <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-semibold text-secondary-900 mb-2">Check your email</h2>
                    <p className="text-sm text-secondary-600 mb-6">
                      We've sent a password reset link to <strong>{formData.email}</strong>
                    </p>
                    <p className="text-xs text-secondary-500 mb-6">
                      Didn't receive the email? Check your spam folder or try again.
                    </p>
                    
                    <div className="space-y-3">
                      <button
                        onClick={() => setIsSubmitted(false)}
                        className="w-full px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 border border-primary-200 rounded-lg hover:bg-primary-100 transition-colors"
                      >
                        Try different email
                      </button>
                      <Link
                        href="/auth/login"
                        className="block w-full px-4 py-2 text-sm font-medium text-secondary-600 bg-secondary-50 border border-secondary-200 rounded-lg hover:bg-secondary-100 transition-colors text-center"
                      >
                        Back to login
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/assets/PMS login background.jpg"
            alt="Background"
            fill
            className="object-cover"
            priority
          />
          {/* Dark overlay for better text readability */}
          <div className="absolute inset-0 bg-black/40" />
        </div>

        <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="w-full max-w-md mx-auto">
            <div className="rounded-2xl border border-white/30 bg-gradient-to-br from-blue-50 via-cyan-50 to-white shadow-2xl backdrop-blur-sm">
              <div className="px-6 py-7 sm:px-8 sm:py-8">
                {/* Brand and header */}
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-5 inline-flex h-20 w-48 items-center justify-center rounded-xl overflow-hidden shadow-primary-600/30">
                    <BrandLogo size="lg" />
                  </div>
                  <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Forgot your password?</h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Enter your email address and we'll send you a link to reset your password.
                  </p>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div>
                    <label htmlFor="email" className="form-label">Email address</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      className={`form-input ${formErrors.email ? 'border-red-500' : 'border-gray-300'} transition-all focus:border-blue-500 focus:ring-blue-200`}
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => handleFocus('email')}
                      onBlur={() => handleBlur('email')}
                    />
                    {formErrors.email && <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>}
                  </div>

                  {error && (
                    <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading || !isFormValid(['email'])}
                    className={`btn w-full shadow-md hover:shadow-lg transition-all ${
                      isLoading || !isFormValid(['email'])
                        ? 'btn-disabled bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0 shadow-blue-600/30'
                    }`}
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="spinner h-4 w-4 mr-2"></div>
                        Sending reset link...
                      </div>
                    ) : (
                      "Send reset link"
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <Link
                    href="/auth/login"
                    className="text-sm font-medium text-blue-600 hover:text-cyan-600 transition-colors"
                  >
                    ← Back to login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}



