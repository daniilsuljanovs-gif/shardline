import type { AuthLayoutProps } from '@/types';

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: AuthLayoutProps) {
    return (
        <div className="flex justify-center border-b border-seam px-4 py-12 storm-sky sm:py-16">
            <div className="w-full max-w-md border border-t-2 border-seam border-t-amber bg-basalt-raise p-6 shadow-2xl shadow-black/30 md:p-8">
                <div className="mb-6 space-y-1 text-center">
                    <h1 className="text-4xl uppercase">{title}</h1>
                    {description && <p className="text-haze">{description}</p>}
                </div>
                {children}
            </div>
        </div>
    );
}
