import { defineConfig, loadEnv } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    // Local: "public". cPanel: VITE_PUBLIC_DIR=../public_html en .env
    const publicDirectory = env.VITE_PUBLIC_DIR || 'public';

    return {
        plugins: [
            laravel({
                input: ['resources/js/app.js'],
            publicDirectory,
            refresh: publicDirectory === 'public',
        }),
    ],
    };
});
