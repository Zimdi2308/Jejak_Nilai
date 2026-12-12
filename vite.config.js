import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // sesuaikan plugin yang dipakai

export default defineConfig({
  base: '/Jejak_Nilai/',
  plugins: [react()],
})