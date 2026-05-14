"use server";
import { auth } from "@/lib/auth"
import { signInValidator, signUpValidator } from "@/lib/validators";
import z from "zod";

export const signIn = async (data: z.infer<typeof signInValidator>) => {
    await auth.api.signInEmail({
        body: {
            email: data.email,
            password: data.password,
        }
    })
}

export const signUp = async (data: z.infer<typeof signUpValidator>) => {
    await auth.api.signUpEmail({
        body: {
            email: data.email,
            password: data.password,
            name: data.name
        }
    })
}