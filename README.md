# 1. Create the Next.js Application

Initialize a new Next.js project:

```bash
npx create-next-app@latest
```

Install Better Auth:

```bash
npm install better-auth
```

---

# 2. Environment Variables

Add the following variables to your `.env` or `.env.local` file:

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

DATABASE_URL=NEON_DATABASE_CONNECTION_STRING
```

---

# 3. Initialize Better Auth

Create a file named `auth.ts` in one of the following locations:

* Project root
* `lib/`
* `utils/`

Example: `lib/auth.ts`

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  // authentication configuration
});
```

---

# 4. Configure the Database

Install Drizzle ORM and related dependencies:

```bash
npm install drizzle-orm
npm install -D drizzle-kit
npm install @neondatabase/serverless
npm install dotenv
```

---

# 5. Create Drizzle Database Instance

Create:

```
db/drizzle.ts
```

```ts
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";

config({ path: ".env" });

export const db = drizzle(process.env.DATABASE_URL!);
```

---

# 6. Configure Drizzle

Create:

```
drizzle.config.ts
```

```ts
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env" });

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

---

# 7. Connect Better Auth with Drizzle

Update `auth.ts`:

```ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db/drizzle";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
});
```

---

# 8. Generate Authentication Schema

Run:

```bash
npx auth@latest generate
```

This generates a file:

```
auth-schema.ts
```

Copy its contents into:

```
db/schema.ts
```

---

# 9. Run Database Migration

Push schema to the database:

```bash
npx drizzle-kit push
```

---

# 10. Enable Email and Password Authentication

Update `auth.ts`:

```ts
emailAndPassword: {
  enabled: true,
},
```

---

# 11. Create API Route

Create the route:

```
app/api/auth/[...all]/route.ts
```

```ts
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

---

# 12. Create Auth Client

Create:

```
lib/auth-client.ts
```

```ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: "http://localhost:3000",
});
```

---

# 13. Enable Cookies Plugin

Update `auth.ts`:

```ts
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  // existing configuration
  plugins: [nextCookies()],
});
```

Ensure **this plugin is the last item in the array**.

---

# 14. Protect Routes with Middleware

Create:

```
proxy.ts
```

```ts
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard"],
};
```

---

# 15. Server Actions for Authentication

Create:

```
server/users.ts
```

```ts
"use server";

import { auth } from "@/lib/auth";

export const signIn = async () => {
  await auth.api.signInEmail({
    body: {
      email: "user@email.com",
      password: "password",
    },
  });
};

export const signUp = async () => {
  await auth.api.signUpEmail({
    body: {
      email: "user@email.com",
      password: "password",
      name: "user name",
    },
  });
};
```

---

# 16. Define Drizzle Schema Export

Inside:

```
db/schema.ts
```

Add:

```ts
export const schema = {
  user,
  session,
  account,
  verification,
};
```

Update `auth.ts`:

```ts
database: drizzleAdapter(db, {
  provider: "pg",
  schema: schema,
}),
```

---

# 17. Setup UI with ShadCN

Initialize ShadCN UI:

```bash
npx shadcn@latest init --template next
```

Add login UI:

```bash
npx shadcn@latest add login-04
```

Created files:

```
components/ui/card.tsx
components/ui/input.tsx
components/ui/label.tsx
components/ui/separator.tsx
components/ui/field.tsx
app/login/page.tsx
components/login-form.tsx
```

Add signup UI:

```bash
npx shadcn@latest add signup-04
```

Created files:

```
app/signup/page.tsx
components/signup-form.tsx
```

---

# 18. Form Validation

Install required packages:

```bash
npm install zod
npm install react-hook-form
npm install @hookform/resolvers
```

Use these libraries to:

* Validate form inputs
* Connect forms with authentication server actions

---

# 19. Forgot Password Implementation

Install Resend:

```bash
npm install resend
```

Environment variables:

```env
RESEND_API_KEY=
EMAIL_SENDER_NAME=
EMAIL_SENDER_ADDRESS=onboarding@resend.dev
```

---

# 20. Create Email Template

Install email utilities:

```bash
npm install @react-email/components
npm install @react-email/render
```

Create template:

```
components/emails/reset-password.tsx
```

---

# 21. Configure Password Reset Email

Update `auth.ts`:

```ts
sendResetPassword: async ({ user, url, token }, request) => {
  await resend.emails.send({
    from: `${process.env.EMAIL_SENDER_NAME} <${process.env.EMAIL_SENDER_ADDRESS}>`,
    to: user.email,
    subject: "Reset your password",
    react: ForgotPasswordEmail({
      username: user.name,
      resetUrl: url,
      userEmail: user.email,
    }),
  });
},
```

---

# 22. Email Verification

Add the following configuration to `auth.ts`:

```ts
emailVerification: {
  sendVerificationEmail: async ({ user, url, token }, request) => {
    void sendEmail({
      to: user.email,
      subject: "Verify your email address",
      text: `Click the link to verify your email: ${url}`,
    });
  },
},
```

Enable required verification:

```ts
emailAndPassword: {
  enabled: true,
  requireEmailVerification: true,
},
```

Enable verification on signup:

```ts
emailVerification: {
  sendOnSignUp: true,
},
```

---