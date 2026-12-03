"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import {
  LoginFormSchema,
  RegisterFormSchema,
  type LoginFormState,
  type RegisterFormState,
} from "@/lib/validation/auth";
import type { Role } from "@/types";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "P2002"
  );
}

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const validatedFields = LoginFormSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { email, password } = validatedFields.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { message: "邮箱或密码不正确" };
  }

  await createSession({ userId: user.id, role: user.role as Role, email: user.email });
  redirect(user.role === "ADMIN" ? "/admin" : "/");
}

export async function registerAction(
  _prevState: RegisterFormState,
  formData: FormData
): Promise<RegisterFormState> {
  const validatedFields = RegisterFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, email, password } = validatedFields.data;
  const passwordHash = await hashPassword(password);

  let user;
  try {
    user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { email, passwordHash, name: name || null },
      });
      await tx.cart.create({ data: { userId: created.id } });
      return created;
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "该邮箱已被注册，请直接登录" };
    }
    throw error;
  }

  await createSession({ userId: user.id, role: user.role as Role, email: user.email });
  redirect("/");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
