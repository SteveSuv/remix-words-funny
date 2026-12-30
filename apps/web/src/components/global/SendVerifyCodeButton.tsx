import { Button, toast } from "@heroui/react";
import { email as emailSchema, type VerifyCodeScene } from "@packages/shared";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";

import { orpc } from "~/common/orpcClient";

export function SendVerifyCodeButton({
  form,
  scene,
}: {
  form: UseFormReturn<any>;
  scene: VerifyCodeScene;
}) {
  const email = useWatch({ control: form.control, name: "email" }) as string | undefined;
  const [secondsLeft, setSecondsLeft] = useState(0);

  const sendVerifyCodeMutation = useMutation(orpc.action.sendVerifyCode.mutationOptions());

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = window.setTimeout(() => {
      setSecondsLeft((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  if (secondsLeft > 0) {
    return (
      <Button variant="outline" fullWidth isDisabled>
        {secondsLeft}秒后可重新发送
      </Button>
    );
  }

  if (sendVerifyCodeMutation.isPending) {
    return (
      <Button variant="outline" fullWidth isDisabled>
        发送中…
      </Button>
    );
  }

  const parsedEmail = emailSchema.safeParse(email);

  return (
    <Button
      variant="outline"
      fullWidth
      isDisabled={!parsedEmail.success}
      onPress={async () => {
        if (!parsedEmail.success) return;
        await sendVerifyCodeMutation.mutateAsync({ email: parsedEmail.data, scene });
        setSecondsLeft(60);
        toast.success("验证码已发送至邮箱");
      }}
    >
      发送邮箱验证码
    </Button>
  );
}
