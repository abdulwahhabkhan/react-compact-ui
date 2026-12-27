import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import ExpiredPasswordController from '@/actions/App/Http/Controllers/Auth/ExpiredPasswordController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';

type Props = {
    passwordRules: string;
    expiresAfterDays: number;
};

export default function ExpiredPassword({
    passwordRules,
    expiresAfterDays,
}: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Password expired" />

            <div className="mb-6 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-center text-sm text-amber-700 dark:text-amber-400">
                Passwords expire every {expiresAfterDays} days. Choose a new
                password to continue.
            </div>

            <Form
                {...ExpiredPasswordController.update.form()}
                resetOnError={[
                    'password',
                    'password_confirmation',
                    'current_password',
                ]}
                onError={(errors) => {
                    if (errors.current_password) {
                        currentPasswordInput.current?.focus();
                    } else if (errors.password) {
                        passwordInput.current?.focus();
                    }
                }}
            >
                {({ errors, processing }) => (
                    <div className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="current_password">
                                Current password
                            </Label>
                            <PasswordInput
                                id="current_password"
                                ref={currentPasswordInput}
                                name="current_password"
                                autoComplete="current-password"
                                placeholder="Current password"
                                autoFocus
                            />
                            <InputError message={errors.current_password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">New password</Label>
                            <PasswordInput
                                id="password"
                                ref={passwordInput}
                                name="password"
                                autoComplete="new-password"
                                placeholder="New password"
                                passwordrules={passwordRules}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                Confirm new password
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                autoComplete="new-password"
                                placeholder="Confirm new password"
                                passwordrules={passwordRules}
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <Button
                            className="w-full"
                            disabled={processing}
                            data-test="update-expired-password-button"
                        >
                            {processing && <Spinner />}
                            Change password
                        </Button>

                        <TextLink
                            href={logout()}
                            className="mx-auto block text-center text-sm"
                        >
                            Log out
                        </TextLink>
                    </div>
                )}
            </Form>
        </>
    );
}

ExpiredPassword.layout = {
    title: 'Your password has expired',
    description:
        'For your security, you need to change your password before continuing.',
};
