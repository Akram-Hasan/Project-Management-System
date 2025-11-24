"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Head from "next/head";
import Image from "next/image";
import BrandLogo from "../../../components/UI/BrandLogo";
import { authAPI } from "../../../utils/api";
import { validateField } from "../../../utils/validationHelpers";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

function ResetPasswordForm() {
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [formErrors, setFormErrors] = useState({
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setError("Invalid or missing reset token");
      return;
    }
    setToken(tokenParam);
  }, [searchParams]);

  const validateForm = () => {
    const errors = {
      password: validateField("password", formData.password, formData),
      confirmPassword: validateField("confirmPassword", formData.confirmPassword, formData),
    };

    setFormErrors(errors);
    return !Object.values(errors).some((e) => e !== "");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (name === "password") {
      setFormErrors({ ...formErrors, password: validateField("password", value, { ...formData, [name]: value }) });
    } else if (name === "confirmPassword") {
      setFormErrors({ ...formErrors, confirmPassword: validateField("confirmPassword", value, { ...formData, [name]: value }) });
    }
    
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!token) {
      setError("Invalid or missing reset token");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await authAPI.resetPassword(token, formData.password);
      
      if (response.success) {
        setIsSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push("/auth/login");
        }, 3000);
      } else {
        setError(response.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Reset password error:", error);
      setError(error.response?.data?.message || "Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <>
        <Head>
          <title>Password Reset Success - PMS</title>
          <meta name="description" content="Password reset successful" />
        </Head>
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
                    <h2 className="text-2xl font-semibold text-secondary-900 mb-2">Password reset successful!</h2>
                    <p className="text-sm text-secondary-600 mb-6">
                      Your password has been updated successfully. You can now log in with your new password.
                    </p>
                    <p className="text-xs text-secondary-500 mb-6">
                      Redirecting to login page in 3 seconds...
                    </p>
                    
                    <Link
                      href="/auth/login"
                      className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      Go to login
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!token && !error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner h-8 w-8"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Reset Password - PMS</title>
        <meta name="description" content="Reset your password" />
      </Head>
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
                  <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Reset your password</h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Enter your new password below.
                  </p>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div>
                    <label htmlFor="password" className="form-label">New password</label>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        className={`form-input pr-10 ${formErrors.password ? 'border-red-500' : 'border-gray-300'} transition-all focus:border-blue-500 focus:ring-blue-200`}
                        placeholder="Enter new password"
                        value={formData.password}
                        onChange={handleChange}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-secondary-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-secondary-400" />
                        )}
                      </button>
                    </div>
                    {formErrors.password && <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>}
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="form-label">Confirm new password</label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        className={`form-input pr-10 ${formErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'} transition-all focus:border-blue-500 focus:ring-blue-200`}
                        placeholder="Confirm new password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-secondary-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-secondary-400" />
                        )}
                      </button>
                    </div>
                    {formErrors.confirmPassword && <p className="mt-1 text-sm text-red-600">{formErrors.confirmPassword}</p>}
                  </div>

                  {error && (
                    <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0 shadow-md shadow-blue-600/30 hover:shadow-lg transition-all"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="spinner h-4 w-4 mr-2"></div>
                        Resetting password...
                      </div>
                    ) : (
                      "Reset password"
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
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner h-8 w-8"></div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
