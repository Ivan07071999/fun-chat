import { defineConfig } from 'vite';

export default defineConfig({
  // Указываем базовый путь, если нужно, например, чтобы сайт работал не с корня
  base: 'https://yourdomain.com/',

  server: {
    host: '0.0.0.0', // чтобы доступ был с внешней сети
    port: 3000, // ваш порт
  },
});
