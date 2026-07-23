import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // External PostgreSQL without SSL — required so module migrations do not hang
    // when host is not localhost (Medusa otherwise forces SSL). See medusajs/medusa#15658
    databaseDriverOptions: {
      connection: {
        ssl: false,
      },
    },
    // Cookie Secure: only when COOKIE_SECURE=true (HTTPS). Staging/test on HTTP must stay false
    // or Admin login loops (session 200 → /admin/users/me 401).
    cookieOptions: {
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
    },
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  }
})
