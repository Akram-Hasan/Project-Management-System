import Image from "next/image";

export default function BrandLogo({ size = "lg" }) {
  const sizeClasses =
    size === "lg"
      ? "h-16 w-auto"
      : size === "xl"
      ? "h-20 w-auto"
      : "h-12 w-auto";

  return (
    <div className={`flex items-center justify-center ${sizeClasses}`}>
      <Image
        src="/assets/PMS Logo.jpg"
        alt="PMS Logo"
        width={size === "lg" ? 200 : size === "xl" ? 250 : 150}
        height={size === "lg" ? 64 : size === "xl" ? 80 : 48}
        className="object-contain"
        priority
      />
    </div>
  );
}
