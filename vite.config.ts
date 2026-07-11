import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],test:{include:['tests/**/*.test.ts','tests/**/*.test.tsx'],environment:'jsdom',setupFiles:'./tests/setup.ts',globals:true}});
