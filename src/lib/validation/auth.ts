import * as z from "zod";

export const LoginFormSchema = z.object({
  email: z.email({ error: "请输入有效的邮箱地址" }).trim(),
  password: z.string().min(1, { error: "请输入密码" }),
});

export type LoginFormState =
  | {
      errors?: {
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export const RegisterFormSchema = z
  .object({
    name: z.string().trim().max(50, { error: "姓名不能超过 50 个字符" }).optional().or(z.literal("")),
    email: z.email({ error: "请输入有效的邮箱地址" }).trim(),
    password: z.string().min(8, { error: "密码至少需要 8 个字符" }),
    confirmPassword: z.string().min(1, { error: "请再次输入密码" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

export type RegisterFormState =
  | {
      errors?: {
        name?: string[];
        email?: string[];
        password?: string[];
        confirmPassword?: string[];
      };
      message?: string;
    }
  | undefined;
