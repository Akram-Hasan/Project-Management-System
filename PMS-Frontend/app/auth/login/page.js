"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../contexts/AuthContext";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { useFormValidation } from "../../../hooks/useFormValidation";
import Head from "next/head";
import Image from "next/image";
import BrandLogo from "../../../components/UI/BrandLogo";

export default function LoginPage() {
	const [showPassword, setShowPassword] = useState(false);
	const { login, isLoading, error, isAuthenticated } = useAuth();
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
		{ email: "", password: "" },
		{ email: "", password: "" }
	);

	useEffect(() => {
		if (isAuthenticated) {
			router.push("/dashboard");
		}
	}, [isAuthenticated, router]);

	const handleSubmit = async (e) => {
		e.preventDefault();
		
		// Validate all fields and only proceed if valid
		const isValid = validateAllFields(['email', 'password']);
		
		if (isValid) {
			await login(formData);
		}
	};

	if (isAuthenticated) return null;

	return (
		<>
			<Head>
				<title>Login - PMS</title>
				<meta name="description" content="Login to Project Management System" />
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
									<div className="mx-auto mb-5 inline-flex h-20 w-48 items-center justify-center rounded-xl overflow-hidden">
                    <BrandLogo size="lg" />
                  </div>
									<h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Welcome back</h2>
									<p className="mt-2 text-sm text-gray-600">Sign in to your PMS account</p>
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
											maxLength={100}
											className={`form-input ${formErrors.email ? 'border-red-500' : 'border-gray-300'} transition-all focus:border-blue-500 focus:ring-blue-200`} 
											placeholder="Enter your email" 
											value={formData.email} 
											onChange={handleChange}
											onFocus={() => handleFocus('email')}
											onBlur={() => handleBlur('email')}
										/>
									{formErrors.email && <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>}
								</div>
								<div>
									<label htmlFor="password" className="form-label">Password</label>
									<div className="relative">
											<input 
												id="password" 
												name="password" 
												type={showPassword ? "text" : "password"} 
												autoComplete="current-password" 
												required 
												maxLength={50}
												className={`form-input pr-20 ${formErrors.password ? 'border-red-500' : 'border-gray-300'} transition-all focus:border-blue-500 focus:ring-blue-200`} 
												placeholder="Enter your password" 
												value={formData.password} 
												onChange={handleChange}
												onFocus={() => handleFocus('password')}
												onBlur={() => handleBlur('password')}
											/>
										<button 
											type="button" 
											className="absolute top-1/2 right-2 transform -translate-y-1/2 flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors" 
											onClick={() => setShowPassword(!showPassword)}
											aria-label={showPassword ? "Hide password" : "Show password"}
										>
											{showPassword ? (
												<EyeIcon className="h-5 w-5" />
											) : (
												<EyeSlashIcon className="h-5 w-5" />
											)}
										</button>
									</div>
									{formErrors.password && <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>}
								</div>
								<div className="flex items-center justify-end">
									<div className="text-sm">
										<Link href="/auth/forgot-password" className="font-medium text-blue-600 hover:text-cyan-600 transition-colors">Forgot your password?</Link>
									</div>
								</div>
									{error && <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
									<button 
										type="submit" 
										disabled={isLoading || !isFormValid(['email', 'password'])} 
										className={`btn w-full shadow-md hover:shadow-lg transition-all ${
											isLoading || !isFormValid(['email', 'password']) 
												? 'btn-disabled bg-gray-400 cursor-not-allowed' 
												: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0 shadow-blue-600/30'
										}`}
									>
									{isLoading ? (
										<div className="flex items-center justify-center">
											<div className="spinner h-4 w-4 mr-2"></div>
											Signing in...
										</div>
									) : (
										"Sign in"
									)}
								</button>
								</form>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
