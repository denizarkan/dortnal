"use client";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { changePasswordAction, resetPasswordAction, signInAction, type AuthState } from "@/lib/admin/auth-actions";
import styles from "./admin.module.css";

type LoginProps = { locale: string; mode: string; setup: boolean; expired?: boolean; changePassword?: boolean; attachEmail?: boolean; passwordChanged?: boolean };

export function LoginForm(props: LoginProps) {
  const t = useTranslations("Admin");
  const [reset, setReset] = useState(false);
  const { mode, setup, changePassword, attachEmail, expired, passwordChanged } = props;
  const signIn = !changePassword && !reset && !setup && !attachEmail;
  if (mode === "unconfigured") return <section className={styles.authCard}><LockKeyhole /><h1>{t("setupNeeded")}</h1><p>{t("setupNeededBody")}</p></section>;
  return <section className={styles.authCard}>
    <span className={styles.authIcon}><LockKeyhole size={23} /></span>
    {signIn ? <h1 className={styles.authTitle}>{t("panel")}</h1> : <>
      <p className={styles.eyebrow}>{t("panel")}</p>
      <h1>{t(changePassword ? "newPassword" : reset ? "resetTitle" : setup ? "setupTitle" : "attachEmailTitle")}</h1>
      <p>{t(changePassword ? "newPasswordIntro" : reset ? "resetIntro" : setup ? "setupIntro" : "attachEmailIntro")}</p>
    </>}
    {expired && !reset && <p className={styles.error} role="alert">{t("expired")}</p>}
    {passwordChanged && !reset && <p className={styles.success}>{t("passwordChanged")}</p>}
    <AuthFields key={reset ? "reset" : "login"} {...props} reset={reset} />
    {!setup && !changePassword && <button type="button" className={styles.textButton} onClick={() => setReset(!reset)}>{t(reset ? "returnLogin" : "forgot")}</button>}
  </section>;
}

function AuthFields({ locale, setup, changePassword, reset }: LoginProps & { reset: boolean }) {
  const t = useTranslations("Admin");
  const action = changePassword ? changePasswordAction : reset ? resetPasswordAction : signInAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action.bind(null, locale), {});
  return <form action={formAction}>
      <input type="hidden" name="setup" value={setup ? "yes" : "no"} />
      {!changePassword && <label className={styles.field}>{t("email")}<input name="email" type="email" required autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} /></label>}
      {!reset && <label className={styles.field}>{t("password")}<input name="password" type="password" required minLength={setup || changePassword ? 10 : 1} maxLength={128} autoComplete={setup || changePassword ? "new-password" : "current-password"} />{(setup || changePassword) && <small>{t("passwordHint")}</small>}</label>}
      {(setup || changePassword) && <label className={styles.field}>{t("confirmPassword")}<input name="confirm" type="password" required minLength={10} maxLength={128} autoComplete="new-password" /></label>}
      <div aria-live="polite">{state.error && <p className={styles.error} role="alert">{t(`errors.${state.error}`)}</p>}{state.sent && <p className={styles.success}>{t("resetSent")}</p>}</div>
      <button className={styles.primary} disabled={pending}>{t(pending ? "working" : changePassword ? "changePassword" : reset ? "sendReset" : setup ? "setup" : "signIn")}<ArrowRight size={17} /></button>
    </form>;
}
