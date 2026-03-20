import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
    const code = url.searchParams.get('code');
    const next = url.searchParams.get('next') ?? '/private/dashboard';

    if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
            console.error('Error exchanging code for session:', error);
            throw redirect(303, `/auth?error=${encodeURIComponent(error.message)}`);
        }
    }

    throw redirect(303, next);
};
